// ============================================================
//  v52saga：v52 劇情改稿進遊戲——主線「仙脈暴走」、臘月初八、主結局、評價後的話、最終主線的真假結局
//  ・仙脈暴走（x2）：四根鎮脈釘＝地火（熔岩石魔）、青丘（玄尾妖狐）、劍心（無名劍魄）、摘星（天狼星獸）。
//      主線開始幾天後的早上，客人說起後山的傳聞 → 打倒熔岩石魔、插緊第一根 → 隔天早上得知一共四根
//      → 另外三根順序不拘 → 四根都插緊的隔天早上靈脈恢復（svVein）。釘子只看頭目有沒有倒（舊存檔打倒過的照算）。
//  ・臘月初八：靈脈沒恢復只能封脈或開脈（匾額亮過／沒亮過各一段）；匾額沒亮過卻走第三條路 → 「守井一生」的前段。
//  ・年底：主結局接在雲伯說完臘月初八的感想之後；封脈、開脈、守井一生在評價後面多一句；封脈、開脈最後再收一段旁白。
//  ・最終主線：沒有仙勺打倒守護靈＝假結局「輪迴終結？」（這一年照常過完；年底結算畫面按「回到標題」時播拾光的獨白；
//      下一輪一月初一拾光上門）。
//      假結局之後每一輪，沙漏之心換成蝕歲龍（v52boss.js 定義；這裡負責召喚與打倒之後的劇情：V52_DRAGON_REWARD）。
//      有仙勺：拾光問「真的要結束嗎」→ 結束＝真結局「輪迴終結！」（播完問一次要不要重新開始）／再過一輪＝等同假結局。
//  旗標：G.dungeon.flags 的 svDay svRumor svFour svVein svNail_* sv52；
//        G.final 的 fake（假結局次數）fakeNow（這一輪的假結局：sisui／dragon／again）n（拾光上門第幾次）dragon dragonSeen
//  （載入順序：… → v52events → v52saga → v52bell → v52boss）
// ============================================================
// ---- gen52_saga：資料開始（docs/story-tool/build/gen52_saga.js 從 story.json 產生，請勿手改）----
const SAGA52_TXT = {
  "nd-5-3": [
    ["narr","這幾天，店裡的客人都在講後山的事。"],
    [{"name":"老礦工"},"礦坑最底下那條熔岩河，這個月漲了兩次。我挖了四十年的礦，從來沒有見過它漲。"],
    [{"name":"老礦工"},"還有人說，河邊那個石頭堆成的大傢伙比去年大了一圈，整天靠著一根石柱不動。"],
    ["player","石柱？礦坑底下怎麼會有石柱？"],
    [{"name":"老礦工"},"這我也不知道啊。聽說石柱上面刻滿了字，可是沒有人敢走近去看。"],
    ["miao","{P}，我說的那個熱熱的塞子，應該就在那裡。"],
    ["player","（頭又暈了一下，掌心跟著燙起來，像握了塊燒紅的炭。）"],
    ["narr","礦坑最底下的那一層，鎮上的人叫它熔岩深淵。"],
  ],
  "nd-5-4": [
    ["narr","熔岩石魔倒下以後，牠一直靠著的那根石柱露了出來。石柱歪向一邊，有半截已經被頂出了地面。"],
    ["narr","柱身上刻滿符文，中間是「地火」兩個字。柱腳有一行小字，寫著「雲來客棧掌櫃立」。"],
    ["player","（雲來客棧掌櫃……是以前的哪一位掌櫃，把它插在這種地方？）"],
    ["narr","淡青色的氣正從柱腳的縫裡往外冒。你一走近，手心就燙得握不住拳頭。"],
    ["player","這根石柱就是青苗說的塞子。大家一起搭把手把它推正，再用力往下壓！"],
    ["narr","石柱一寸一寸地沉回地裡。最後「喀」的一聲，縫裡的青氣停了。"],
    ["player","（掌心沒剛才那麼燙了。）"],
    ["narr","石柱的背面還刻著四個名字，由上到下是「地火」「青丘」「劍心」「摘星」。"],
  ],
  "nd-5-5": [
    ["miao","熱熱的那個塞子已經不漏了。可是我仔細聽了一個晚上，發現還有三個地方在漏。"],
    ["player","柱子背面刻了四個名字。地火是後山這一根，另外三個是青丘、劍心和摘星。"],
    ["miao","這種柱子叫鎮脈釘，是有人釘在仙脈上，不讓它的靈氣到處亂跑的。"],
    ["lian","青丘是狐仙古林最裡面的祭壇，劍心崖在孤峰劍冢上面。可是摘星……阿蓮沒聽過這個地方。"],
    ["player","柱腳寫著這是以前的掌櫃立的。可是釘子看起來沒有壞，怎麼會鬆掉呢？"],
    ["miao","是那隻石魔害的。牠天天靠著釘子吸仙脈的氣，吸了很多年，就把釘子吸鬆了。"],
    ["miao","我猜另外三根釘子的旁邊，大概也盤著很厲害的東西。"],
    ["player","那我們就一根一根去把它插緊。妳說的我身上那條靈脈，是不是也要等四根都插緊了才會順回去？"],
    ["miao","嗯。只要仙脈不再亂沖，你的靈脈自己就會順回去了。"],
  ],
  "nd-5-6": [
    ["narr","玄尾妖狐倒下以後，神木的樹根底下露出了半截石柱，上面纏滿褪色的紅繩。"],
    ["narr","柱身上刻著「青丘」，柱腳同樣是那一行「雲來客棧掌櫃立」。"],
    ["player","樹根都被牠的尾巴磨光了，看來牠就是一直盤在這裡吸仙脈的氣。"],
    ["narr","你們把石柱扶正，壓回樹根底下。神木上的燈籠晃了一下，又靜了下來。"],
    ["player","（頭沒有之前那麼暈了。）"],
  ],
  "nd-5-7": [
    ["narr","無名劍魄散去以後，崖邊那柄巨劍的影子底下露出了一根石柱，只比劍柄矮一點。"],
    ["narr","柱身上刻著「劍心」。石柱被劍氣削得坑坑疤疤，整根往崖外歪了過去。"],
    ["player","原來那個劍魄一直貼著這根釘子，在吸底下冒出來的氣。"],
    ["narr","你們頂著崖上的風把石柱推正，再壓回石縫裡。山道上斜插的古劍同時輕輕響了一聲。"],
    ["player","（掌心的燙又退了一些。當年插這根釘子的人，是怎麼一個人爬到這裡來的呢？）"],
  ],
  "nd-5-8": [
    ["narr","天狼星獸倒下以後，渾天儀的底座下露出了一根石柱，柱身上刻著「摘星」。"],
    ["player","這座台子是流星掉下來以後才出現的，釘子怎麼會比它還早？"],
    ["narr","台階縫裡的青苔很厚。這座高台本來就在雪頂峰的後面，只是長年被雲霧遮住。"],
    ["narr","流星只是砸開了遮住高台的那片雲。在那以前，只要是知道路的人，一樣可以爬上來。"],
    ["narr","星獸的爪子把柱腳的土刨開了一圈。你們把石柱壓回去，頭頂的銀河流得慢了一點。"],
    ["player","（石柱背面刻的四個名字裡，位置最高的那一根鎮脈釘，就是插在這裡。）"],
  ],
  "nd-5-9": [
    ["narr","第四根鎮脈釘插緊的隔天，你一早醒來，發現頭不暈了。"],
    ["narr","你攤開手掌看了看。手心是涼的，握起拳頭也不再發麻。"],
    ["miao","{P}！小河的聲音回來了，嘩啦嘩啦的，沒有再亂沖了！"],
    ["narr","後院的田裡，新冒出來的菜苗只有一指高。青苗拔起一棵，根是白的。"],
    ["miao","你身上那條靈脈也順回去了。我現在看你身上的靈脈，就跟看那口井一樣清楚。"],
    ["player","這樣就沒事了嗎？"],
    ["miao","現在只是暫時穩住而已。鎮脈釘只能把仙脈釘在原地，客棧的那口井還是要有人接下來顧著才行。"],
    ["lian","少掌櫃，今天的井水是甜的！阿蓮這就去重熬一鍋湯。"],
    ["narr","【主線・仙脈暴走】四根鎮脈釘都插緊了。仙脈暫時穩住，你的靈脈恢復了。"],
  ],
  "nd-5-10": [
    ["player","（釘子上寫的「雲來客棧掌櫃」就是爹。叔父信裡說，四根都是他二十年前親手插的。）"],
    ["player","（後山、青丘、劍心崖、摘星台，這四個地方爹當年一個人全都走過了。）"],
    ["miao","{P}，你在笑什麼？"],
    ["player","沒什麼。我只是覺得，我們這一年走過的路，原來我爹以前也走過一遍。"],
    ["miao","那個人把釘子插得很深喔。要不是有妖物天天靠著去吸仙脈的氣，這些釘子再過二十年也不會鬆。"],
  ],
  "nd-5-11": [
    ["narr","你往前站了一步，剛想開口說這口井由你來守，話還沒說出口，手心就猛地發燙。"],
    ["narr","地窖裡的井水跟著往上衝了一截。你越想穩住它，它翻得越厲害。"],
    ["narr","匾額裡傳來那個很輕的聲音：「{P}，別硬扛這口井。你的靈脈現在還是亂的，硬撐著去鎮它，只會傷到你自己。」"],
    ["player","可是我答應過你，不會讓燈滅掉，也不會把門關上。"],
    ["narr","「山裡的鎮脈釘還鬆著，這不是你的錯。從仙盟和玄冥宗裡選一邊吧，不管你怎麼選，爹都不會怪你。」"],
    ["narr","匾額上的暖光慢慢散了下去。門外的兩個人還在等你開口。"],
    ["player","（我知道第三條路在哪裡，可是現在的我走不上去。）"],
  ],
  "nd-5-12": [
    ["narr","你站在門檻上，手心燙得發麻，頭一陣一陣地暈。"],
    ["wei","掌櫃，請你決定吧。"],
    ["yin","天門已經開了，我們沒有多少時間可以等，請你快一點決定。"],
    ["player","（兩邊都在等我。可是除了把井交給其中一邊，我想不出別的話可以說。）"],
    ["narr","山裡的釘子還鬆著，老匾額也一直沒起過反應。從頭到尾，都沒有人告訴過你，這口井其實還有第三條路可走。"],
  ],
  "nd-5-13": [
    ["player","山裡的四根鎮脈釘，我都插緊了。我身上有跟這口井相通的靈脈，這口井由我來守。"],
    ["narr","你走下地窖，把手按在井欄上。翻湧的井水慢慢平了下來。"],
    ["narr","門楣上的老匾額一點反應也沒有。現在壓住這口井的並不是客棧的護陣，而是你自己的靈脈。"],
    ["wei","……井是穩住了。可是掌櫃，你的手一離開井欄，水面就開始晃，你注意到了嗎？"],
    ["yin","他說得沒錯。你人在這間店裡，仙脈就安分，可你要是離開了，又會怎麼樣呢？"],
    ["player","那我就不離開這裡。這口仙脈由我來顧，至少能再續二十年。"],
    ["wei","……仙盟沒有理由反對。只是這二十年，掌櫃恐怕出不了桃溪了。"],
    ["yin","只要這口井沒有被封死，歸墟就還有指望。……這是你拿自己的二十年換來的，我會一直記得。"],
    ["narr","兩邊的人收起刀劍走了，沒有人留下來吃麵。天門在正午合了起來。"],
    ["narr","【主線「仙魔之約」——雲來續約】你扛下了守井的擔子，只是這樣真的值得嗎？"],
  ],
  "nd-5-14": [
    ["narr","老匾額還掛在門楣上，只是裡頭的靈光已經散了，往後再也不會顯靈了。"],
    ["uncle","你聽到你爹的聲音了吧？老匾額顯靈的那一晚，我人在西邊都感應到了。"],
    ["player","聽到了。他把這口井託付給我，我也答應他了。可是到了臘月初八那一天，我還是鎮不住它。"],
    ["uncle","那不是你的錯。仙脈漏了一整年，你的靈脈一直是亂的；釘子也沒全部插緊，換成誰站在那裡都一樣鎮不住。"],
    ["player","我知道該怎麼做，可是就是做不到。最後只能在仙盟和玄冥宗裡面選一邊，把井交出去。"],
    ["uncle","井已經不在我們手上了。以前的客人都是被那口井引過來的，往後怕是不會再有人沒事就想往桃溪走了。"],
    ["uncle","{P}，等過了年看看吧。雲家守這口井守了二十七代，要是真撐不下去，把灶熄了也沒什麼好丟臉的。"],
    ["player","……如果真有那一天，門上那塊匾額我要帶走。"],
    ["narr","我想，等明年開春以後，上門的客人大概會一天比一天少吧。說不定熬不到夏天，雲來客棧就得上門板，叔姪倆抬著那塊舊匾額，慢慢走出桃溪鎮了。"],
  ],
  "nd-5-15": [
    ["narr","叔父抬頭看了門楣很久。那塊老匾額安安靜靜的，這一年從頭到尾都沒顯過靈。"],
    ["uncle","臘月初八那一天的事，我在路上就聽說了。……你是在什麼都不知道的情況下，選了要把井交給哪一邊的吧。"],
    ["player","我只知道二十年的約滿了，井一定要交給其中一邊。至於別的事，從來沒有人告訴過我。"],
    ["uncle","是叔父不好。我以為你爹留下的話會自己傳到你耳朵裡，可店裡還不夠熱鬧，老匾額一直沒起反應。"],
    ["player","我爹本來要跟我說什麼？"],
    ["uncle","我只知道其中一半。另外一半，你爹說要自己跟你講，可是現在已經沒辦法講了。"],
    ["narr","井已經交出去了，原本就不多的客人，等明年開春以後，大概會來得更少吧。"],
    ["narr","我想，到時候叔姪倆八成會把剩下的米煮成最後一鍋粥，分給街坊，再把門板一塊一塊合上。"],
    ["narr","那塊「客似雲來」的舊匾額，大概也會被叔父仔細擦乾淨，用布包好，收進箱底吧。"],
  ],
  "nz-4-2": [
    ["narr","叔父沒有先坐下。他走到地窖口往下看了一眼，井裡只剩下井底的一小灘水。"],
    ["uncle","四根釘子你都插緊了，你的靈脈也順了。這口井你明明鎮得住，為什麼最後沒自己守下來呢？"],
    ["player","我是鎮得住。可是只要井還開著，每隔二十年就會有人到門口來搶。"],
    ["player","我想讓鎮上的人以後不用再怕，所以請仙盟把它封了。這是我自己選的。"],
    ["uncle","叔父不怪你。我只問一句，你想清楚了沒有？"],
    ["player","我想清楚了。我也知道井封了以後，客棧會開不下去。"],
    ["uncle","……好。那剩下的日子，叔父陪你把店顧到最後一天。"],
    ["narr","我想，等明年開春以後，往桃溪來的客人大概會一天比一天少吧。過沒多久，雲來客棧怕是要上了門板，再也不會卸下來了。"],
  ],
  "nz-4-3": [
    ["narr","叔父放下行囊，先到後院站了一會兒。菜圃裡的菜才幾天沒人管，已經長到了膝蓋。"],
    ["uncle","四根釘子你都插緊了，你的靈脈也順了。這口井你明明鎮得住，為什麼最後沒自己守下來呢？"],
    ["player","我是鎮得住。可是如果由我來守，井水就只能慢慢放，歸墟那邊的孩子等不了那麼久。"],
    ["player","所以我把整口井都給了他們。這是我自己選的，沒有人逼我。"],
    ["uncle","叔父不怪你。我只問一句，你想清楚了沒有？"],
    ["player","我想清楚了。我也知道以後晚上沒有人敢出門，客棧會開不下去。"],
    ["uncle","……好。那剩下的日子，叔父陪你把店顧到最後一天。"],
    ["narr","我想，等明年入春以後，鎮上的人大概會開始一戶一戶搬走吧。過不了多久，雲來客棧怕也只能上門板歇業了。"],
  ],
  "nz-4-4": [
    ["narr","仙脈封死之後，往後這一帶的花草大概會慢慢枯萎，肥沃的田地也會漸漸變成荒地吧。"],
    ["narr","再過幾十年，桃溪鎮說不定也會慢慢沒有人住了。"],
    ["narr","只是往後的風雪，恐怕再也吹不到那盞熄了的燈籠上了吧。"],
  ],
  "nz-4-5": [
    ["narr","仙脈完全敞開之後，往後這一帶恐怕會變成適合妖物盤踞的地方吧。"],
    ["narr","住在鎮上的人，大概也會開始一戶一戶搬走。"],
    ["narr","只是往後的風雪，恐怕再也吹不到那盞熄了的燈籠上了吧。"],
  ],
  "nd-6-16": [
    ["narr","司歲的長杖斷成兩截，砂色的長袍塌了下去。歲簿掉在地上，翻開的那一頁只劃到一半。"],
    ["shiguang","它不會再站起來了。沙漏的守護靈只有這一個，沙漏沒辦法再生出第二個。"],
    ["narr","沙漏還立在原地。你伸手敲了敲琉璃，上面連一道痕都沒有。裡面的砂照樣一粒一粒往下落。"],
    ["player","守護靈是打倒了。……可是，這樣輪迴就算結束了嗎？"],
    ["haire","我的燈也照不出答案。砂是還在往下流，可是它本來就一直在流，所以我看不出沙漏會不會停。"],
    ["shiguang","以前都是守護靈動手把沙漏翻過來的。現在沒有人翻它了，說不定沙漏就會停下來。……我希望是這樣。"],
    ["player","那我們就等到十二月初十，看它會不會翻。在那之前，客棧還是照常開門。"],
    ["shiguang","你們先回去吧。我留在這裡看著沙漏，如果它動了，我會第一個知道。"],
    ["narr","你們沿著迴廊走了出去。拾光在沙漏前面坐了下來，這一次，已經沒有人會把他壓回沙漏底下了。"],
  ],
  "nd-6-17": [
    ["narr","十二月初十，子時。沙漏之心只剩下拾光一個人。歲簿還攤在地上，再也沒有人往上面劃記。"],
    ["shiguang","最後一粒砂落下來了。……這一次沒有人去翻它。"],
    ["shiguang","沙漏是不是停下來了？"],
    ["narr","琉璃輕輕響了一聲。整座沙漏晃了一下，自己慢慢倒了過來。"],
    ["shiguang","不……沙漏又……又自己動起來了……難道這一年又要重來了嗎？"],
    ["narr","砂開始往回流。山腰上的雪往天上飄，桃樹把花一朵一朵收回了枝頭。"],
    ["shiguang","……沙漏又翻過去了。他們又要把這一年的事全忘了。"],
    ["shiguang","可是這一次，我沒有被壓在沙漏底下。那我就自己走到客棧去找他們吧。"],
    ["narr","——　假結局・輪迴終結？　——"],
  ],
  "nd-6-18": [
    ["narr","十二月初十，子時。最後一粒砂落下來，沙漏又自己倒了過來。"],
    ["shiguang","沙漏又自己動了。不過這一次，我已經不覺得意外了。"],
    ["shiguang","沒關係。等到一月初一，我再去敲客棧的門就好了。"],
    ["narr","——　假結局・輪迴終結？　——"],
  ],
  "nd-6-19": [
    ["narr","一月初一。你剛掛好招牌，門口站著一個砂金色頭髮的人，看不出年紀，腳邊沒有影子。他扶著門框，站得不太穩。"],
    ["shiguang","……總算走到了。原來從山腰走到這間客棧，要走這麼久啊。"],
    ["player","客官是要住店嗎？"],
    ["shiguang","我不是來住店的。{P}，我叫拾光。你已經不記得我了，可是你聽過我的聲音。"],
    ["player","（我明明沒見過這個人。可是這個聲音，我好像真的在哪裡聽過。）"],
    ["shiguang","以前有一個東西一直壓著我，是你們替我打倒了它，所以我才走得出來。可是沙漏還在轉，那件事還沒有做完。"],
    ["shiguang","這一輪我不用在底下喊你們了，我想跟你們一起把它做完。擦桌子、端菜、算帳、打架，我都會一點。"],
    ["lian","少掌櫃，他的手好冰喔。……要不要先進來喝杯茶？外面冷。"],
    ["shiguang","要，謝謝妳。這杯茶我在底下看了一千多次，今天是頭一回真的喝得到。"],
    ["narr","沙漏之心「拾光」加入了！（品級：絕世）"],
  ],
  "nd-6-20": [
    ["narr","沙漏前面沒有人當值。歲簿還攤在地上，上面的字被啃掉了一大半。"],
    ["narr","一條灰金色的龍把整座沙漏盤住了。牠的鱗片像一張一張的曆紙，跟著呼吸翻動，嘴邊還漏著細砂。"],
    ["shiguang","那是蝕歲龍。牠專門吃「已經過去的日子」。"],
    ["shiguang","牠原本很小，躲在漏刻長廊的銅壺裡。守護靈還在的時候，一看到牠就會把牠趕走。"],
    ["shiguang","守護靈倒了以後，牠順著漏出來的砂一路爬到這裡。一千多輪被翻掉的日子，全都被牠吃了，所以牠長成了這樣。"],
    ["haire","我在歸墟的舊冊子上看過牠。上面畫的只有手指那麼長，我還以為是畫的人沒見過龍。"],
    ["player","牠吃掉的那些日子，還拿得回來嗎？"],
    ["shiguang","每一輪重來的時候，牠吃下去的日子也會跟著回來。所以不管到了哪一輪，牠都在這裡，都是吃飽的樣子。"],
    ["narr","蝕歲龍睜開一隻眼睛看了看你們，打了一個飽嗝。吐出來的砂裡，有半個不知道哪一年的中秋。"],
    ["shiguang","牠不會自己讓開的。沙漏被牠抱在懷裡，我們如果要碰沙漏，就得先打贏牠。"],
  ],
  "nd-6-21": [
    ["narr","蝕歲龍鬆開了沙漏，身子一節一節縮小，最後只剩手指那麼長，鑽進砂堆裡不見了。"],
    ["narr","地上留著一堆牠吐出來的日子，一粒一粒亮著，慢慢滲回沙漏裡。"],
    ["shiguang","牠沒有死。只要沙漏再翻一次，牠又會盤在這裡，一樣是吃飽的樣子。"],
    ["haire","不過至少在這一年裡，牠不會再擋我們的路了。"],
  ],
  "nd-6-22": [
    ["shiguang","可是沒有那把湯勺，我們還是敲不碎它。等這一年過完，沙漏又會翻過去。"],
    ["player","那我們就先回去把這一年過完吧。湯勺的事情，我會再想辦法。"],
    ["shiguang","嗯。這一次我跟你們一起回去，因為剩下的日子，我想在店裡跟大家一起過。"],
  ],
  "nd-6-23": [
    ["narr","除夕。雪停了，客棧提早打烊，幾張桌子併成了一張長桌。阿蓮擺碗筷的時候，照舊多擺了一副。"],
    ["lian","少掌櫃，這副碗筷……今年是不是有人坐了呀？"],
    ["shiguang","有，今年由我來坐。這個位子我看了一千多年，今天是頭一回坐下來。"],
    ["uncle","我走的時候只希望你別把本錢賠光，結果你把三張桌子開成這樣。早知道我就早幾年出門。"],
    ["lubu","哈哈哈！這隻雞腿是吾的！年夜飯搶菜，吾也是天下無雙！"],
    ["yan","……你們太吵了。不過這鍋湯還不錯。"],
    ["mo","在下算過了，今晚這一桌就不記進帳裡了，因為過年的飯本來就是算不清楚的。"],
    ["aniu","俺、俺可以添第六碗嗎？俺娘說過年不算碗數！"],
    ["mohui","我剛才用鏡子照了一下。鏡子裡已經照不到別的時候的我們了，只照得到今天這一桌人。"],
    ["narr","飯吃完了，碗盤疊得老高。大堂慢慢安靜下來，雲伯端著半杯酒，抬頭看了匾額一會。"],
    ["uncle","要是你爹也在這一桌，他一定是第一個喊著要添飯的人。"],
    ["uncle","我這一年出門，其實是去西邊的雪山找你爹。他在那裡的消息，是季冬那孩子告訴我的。你爹見到我的第一句話，就是問店裡的灶還熱不熱。"],
    ["player","灶還熱著，明年也一樣會熱著。"],
    ["narr","快到子時的時候，鍾晚走到門邊，把她那枚小銅鈴敲了一下。鈴聲很輕，可是整個大堂的人都抬起了頭。"],
    ["zhongwan","子時到了。我替雲來客棧報這一年的最後一更。"],
    ["zhongwan","以前我報完更就回去睡了。可是今晚我不睡，我要等到明天，因為明天就是初一了。"],
    ["haire","門口的燈我添過油了。今晚的事我大概記不了三百年，所以我想趁現在多看幾眼。"],
    ["shiguang","明年阿蓮會煮什麼菜，我不知道。能夠說出這一句「不知道」，我已經等了一千多年了。"],
    ["narr","子時過了，日子來到一月初一，沒有任何人忘記昨天的事。"],
    ["narr","——　真結局・輪迴終結！　——"],
  ],
};
const SAGA52_ONE = {
  "60c4e09-2": "你懷裡那把湯勺，微微地熱了起來。",
  "60c4e09-3": "然後他拉了拉你的袖子，聲音壓得很低：「你沒有帶那把湯勺。現在打倒它，我們也敲不碎沙漏。等這一年過完，它還是會自己翻過來。」",
  "60c4e09-4": "「沙漏就翻到今天為止了。」（迎戰；打贏之後就能敲碎沙漏）",
  "60c4e09-5": "還是要打（沒有仙勺：打贏了也敲不碎沙漏，這一年過完還是會重來）",
  "60c4e09-7": "先撤退，養足精神再來",
  "60c4e09-8": "先回去（贏過雲中食仙，拿到仙勺再來）",
  "92a219c-2": "不久，門口飄來一股燈油的味道。",
  "92a219c-3": "{P}，以前的事你都忘了，可是我還記得。所以這一次，我比以前早一點來找你們。",
  "92a219c-4": "守燈人海若加入了！",
};
const SAGA52_SAD = {
  xian: {
    "天下第一樓": {"heard":"你替父親和叔父把雲來客棧做成了天下第一樓。可是井封了以後，過沒幾年，大概也沒什麼人會特地往這裡走了吧？","not":"你把叔父交給你的客棧做成了天下第一樓。可是井封了以後，過沒幾年，大概也沒什麼人會特地往這裡走了吧？"},
    "名動天下": {"heard":"你讓天下人都知道了父親守過的這間客棧。只是往後要是有人慕名找來，恐怕只會看到上了門板的門吧。","not":"天下人都聽過雲來客棧的名字了。只是往後要是有人慕名找來，恐怕只會看到上了門板的門吧。"},
    "遠近馳名": {"heard":"鄰鎮的人現在還在誇桃溪有一間好客棧。你答應過父親不會把門關上，只是往後這句話，恐怕很難做到了吧。","not":"鄰鎮的人現在還在誇桃溪有一間好客棧。只怕等他們哪天想起來要來吃一頓，這裡早就沒有人了吧。"},
    "小有名氣": {"heard":"鎮上的人才剛記住這塊招牌，父親的話你也只聽了一次。要是井沒封，這間客棧本來還可以更熱鬧的吧。","not":"鎮上的人才剛記住這塊招牌。要不是這口井封了，再給你幾年，這間客棧本來可以更熱鬧的吧。"},
    "原地踏步": {"heard":"桌子還是那幾張。父親要你把燈點著，你點了一年，只是往後，恐怕再也沒有多少客人需要這盞燈了吧。","not":"桌子還是那幾張，招牌還是那塊。你原本以為明年可以從頭來過，只是這間客棧，恐怕撐不到明年了吧。"},
  },
  mo: {
    "天下第一樓": {"heard":"你替父親和叔父把雲來客棧做成了天下第一樓。可是往後山裡的東西變多了，大概沒幾個人敢走夜路來吃飯了吧？","not":"你把叔父交給你的客棧做成了天下第一樓。可是往後山裡的東西變多了，大概沒幾個人敢走夜路來吃飯了吧？"},
    "名動天下": {"heard":"天下人都聽過父親守過的這間客棧了。只是往後傳出去的，大概會變成桃溪晚上不能出門這件事吧。","not":"天下人都聽過雲來客棧的名字了。只是往後傳出去的，大概會變成桃溪晚上不能出門這件事吧。"},
    "遠近馳名": {"heard":"鄰鎮的客人要是聽說路上不太平，往後恐怕也不敢再來了。你答應過父親不會把門關上，只是門就算開著，大概也等不到多少客人了吧。","not":"鄰鎮的客人要是聽說路上不太平，往後恐怕也不敢再來了。客棧的門就算開著，大概也很難再等到客人了吧。"},
    "小有名氣": {"heard":"鎮上的人才剛記住這塊招牌，往後恐怕就要一戶一戶搬走了吧。父親想看到的熱鬧，怕是來不及做給他看了。","not":"鎮上的人才剛記住這塊招牌，往後恐怕就要一戶一戶搬走了吧。記得這間客棧的人，以後大概只會越來越少。"},
    "原地踏步": {"heard":"桌子還是那幾張。父親要你把燈點著，可是往後會被這盞燈引過來的，恐怕就不再是客人了吧。","not":"桌子還是那幾張，招牌還是那塊。客人本來就不多，往後怕是連鎮上的人都要陸續搬走了吧。"},
  },
  well: {
    "天下第一樓": "天下的客人大概都會慕名往這裡來，你卻連鎮口都走不出去。往後客人說起的那些遠方，你恐怕一輩子都只能聽他們說了吧。",
    "名動天下": "你的名字大概會傳到很遠的地方，你自己卻到不了那裡。這塊招牌往後不管多響，你恐怕都只能一直守在它底下了吧。",
    "遠近馳名": "鄰鎮的人大概都知道桃溪有一位好掌櫃。只是他們大概不會知道，這位掌櫃往後一輩子都去不了鄰鎮吧。",
    "小有名氣": "鎮上的人都認得你了，你也只認得這個鎮。往後的幾十年裡，你每天看到的，大概都會是同一條街吧。",
    "原地踏步": "桌子還是那幾張，招牌還是那塊，你也還站在原來的地方。往後的日子，你大概是真的哪裡都去不了了吧。",
  },
};
// ---- gen52_saga：資料結束 ----

// nd-5-5 的另一種說法（v53）：left＝還沒插緊的釘子數
const SAGA52_FOUR = {
  first: {
    2: '熱熱的那個塞子已經不漏了。可是我仔細聽了一個晚上，發現還有兩個地方在漏。',
    1: '熱熱的那個塞子已經不漏了。可是我仔細聽了一個晚上，發現還有一個地方在漏。',
    0: '熱熱的那個塞子已經不漏了。我仔細聽了一個晚上，其他地方好像也都沒有在漏了。',
  },
  seen: {
    blackfox: '（狐仙古林神木底下，那根纏著紅繩的符柱……那時打退妖狐，看它歪著往外冒青氣，怕壓壞老樹根才合力推正，原來那就是鎮脈釘！）',
    swordsoul: '（劍心崖上，那根被劍氣削得坑坑疤疤的石柱……當時看它快滾下山崖，大夥兒就順手合力把它抵回石縫裡了，沒想到那就是鎮脈釘！）',
    skywolf: '（摘星台渾天儀底下那根石柱……當時還以為是星獸刨鬆了台基，順手壓回土裡，原來就是最後這一根！）',
  },
  rest: {
    2: '還在漏的那兩個地方，釘子旁邊大概也盤著很厲害的東西。',
    1: '還在漏的那個地方，釘子旁邊大概也盤著很厲害的東西。',
    0: '',
  },
  ask: {
    1: '那我們就去把最後那一根插緊。妳說的我身上那條靈脈，是不是也要等四根都插緊了才會順回去？',
    0: '這麼說，四根釘子都已經插緊了。妳說的我身上那條靈脈，是不是就會順回去了？',
  },
};
// 守井一生（nd-5-13）的雪夜（v53）：鶴使那一段換掉「沒有人留下來吃麵」那一句；二周目起接雪裡的鐘聲
const SAGA52_WELLSNOW = {
  envoy: [
    ['heshi', '掌櫃。你身上也有那條靈脈，照規矩我得問你一句：天門還開著，你要不要跟我走？'],
    ['player', '我的手一離開井欄，井水就會晃。我哪裡也去不了。'],
    ['heshi', '……二十年前，他跟我說的是鍋還熱著。今天你跟我說的，是走不了。'],
  ],
  leave: ['narr', '兩邊的人收起刀劍走了，沒有人留下來吃麵。鶴使在門口站了很久，才一步踏上屋脊。天門在他身後合了起來。'],
  snow: [['narr', '那天夜裡下起了雪。你沒有回房，一個人坐在地窖口，一隻手還按在井欄上。']],
  echo: [['narr', '雪落下來的時候，你聽見很遠的地方傳來一聲鐘響。'], ['player', '（這一幕……我是不是已經經歷過一次了？）']],
};

const Saga52 = {
  rich: null, after: null, inWin: false, inEnding: false, lastTrue: null, mono: null, _ui: false, _day: false,
  OLDZ: ['lian', 'xuan', 'jiu'],   // 舊三條支線（林家沉冤、古墓夜哭、狐仙舊約）做完時，「客似雲來」裡各多說一句的人
  // 一段台詞（複製一份，免得被改到）
  L(id) { return (SAGA52_TXT[id] || []).map((l) => [l[0] && typeof l[0] === 'object' ? { ...l[0] } : l[0], l[1]]); },
  T(id) { return SAGA52_ONE[id] || ''; },
  fin() { return typeof Final !== 'undefined' && Final.started && Final.started() ? G.final : null; },
  // 戰鬥紀錄用的純文字
  plain(l) {
    const w = l[0];
    let s = l[1];
    if (w !== 'narr') {
      const nm = w === 'player' ? G.playerName : w === 'uncle' ? '雲伯' : typeof w === 'object' ? w.name
        : (COMPANIONS[w] && COMPANIONS[w].name) || (typeof NPCS !== 'undefined' && NPCS[w] && NPCS[w].name) || w;
      s = `${nm}：「${s}」`;
    }
    try { if (typeof Gender !== 'undefined' && Gender.tx) s = Gender.tx(s, typeof w === 'string' ? w : 'npc'); } catch (e) { }
    return s.replace(/\{P\}/g, G.playerName);
  },
  // 頭目倒下之後的劇情：Explore.win 只會把獎勵句當旁白播，這裡記下帶說話人的版本，播的時候換上去
  richOut(L) { Saga52.rich = L; return L.map(Saga52.plain); },

  // ---------- 主線「仙脈暴走」 ----------
  NAIL: { lavagolem: 'nd-5-4', blackfox: 'nd-5-6', swordsoul: 'nd-5-7', skywolf: 'nd-5-8' },
  startDay() { const d = Story.f('svDay'); return typeof d === 'number' ? d : SD(2, 2); },
  on() { return !!Story.f('svStart') && !Story.f('sagaFinale') && G.day < SAGA_FINALE; },
  veinLines() { const L = Saga52.L('nd-5-9'); if (Story.f('sgTruth')) L.push(...Saga52.L('nd-5-10')); return L; },
  // 第一次打倒守釘的頭目：插緊那一根的場景（第一根還沒找到的話，釘子照算，場景不播）
  nailScene(id) {
    const sc = Saga52.NAIL[id];
    if (!sc || !Saga52.on()) return null;
    if (id !== 'lavagolem' && !Story.boss('lavagolem')) return null;
    Story.set('svNail_' + id);
    return Saga52.L(sc);
  },
  // nd-5-5：熔岩石魔以前就打倒了別的守釘頭目時，照實際還在漏的地方改說法（那時沒播插釘場景的，補一句回想）
  fourLines() {
    const L = Saga52.L('nd-5-5'), T = SAGA52_FOUR;
    const left = SAGA_NAILS.length - Saga.nails();
    if (left >= 3 || left < 0) return L;
    // 用句子開頭找要換的三句（在劇情工具裡增刪別句也不會換錯；這三句被改寫了就照原文演）
    const at = (s) => L.findIndex((l) => typeof l[1] === 'string' && l[1].startsWith(s));
    const iFirst = at('熱熱的那個塞子已經不漏了。'), iGuess = at('我猜另外三根釘子的旁邊'), iAsk = at('那我們就一根一根去把它插緊。');
    if (iFirst < 0 || iGuess < 0 || iAsk < 0) return L;
    const early = ['blackfox', 'swordsoul', 'skywolf'].filter((k) => G.dungeon.bosses[k] && !Story.f('svNail_' + k));
    L[iFirst] = [L[iFirst][0], T.first[left]];
    if (T.ask[left]) L[iAsk] = [L[iAsk][0], T.ask[left]];
    L.splice(iGuess, 1, ...early.map((k) => ['player', T.seen[k]]), ...(T.rest[left] ? [['miao', T.rest[left]]] : []));
    return L;
  },
  // 舊存檔：步驟換過編號，已經做到的步驟當成報過了，免得隔天早上重報
  migrate() {
    const S = Story.st();
    if (S.x2v52) return;
    S.x2v52 = true;
    const q = QUEST.x2;
    if (!q || !q.started()) return;
    for (const k in S.done) if (k.startsWith('x2:')) delete S.done[k];
    q.steps.forEach((s, i) => { try { if (s.done()) S.done['x2:' + i] = true; } catch (e) { } });
  },

  // ---------- 臘月初八 ----------
  // 第四根插緊後還沒過夜就到了臘月初八：靈脈恢復那一段先播
  finalePre() {
    Story.set('sv52');
    if (Story.f('svStart') && !Story.f('svVein') && Saga.nails() >= SAGA_NAILS.length) {
      Story.set('svVein'); Story.st().seen.sv52_vein = true;
      return Saga52.veinLines();
    }
    return [];
  },
  // 靈脈沒恢復：最後那句換成接不住的那一段，封脈／開脈的選項接在這一段的最後一句
  finaleTail(L) {
    if (Saga.vein()) return L;
    const i = L.length - 1, last = L[i];
    if (!last || !Array.isArray(last[2])) return L;
    const X = Saga52.L(Story.f('sgWard') ? 'nd-5-11' : 'nd-5-12'), j = X.length - 1;
    X[j] = [X[j][0], X[j][1], last[2].filter((o) => !/先進來吃飯/.test(o.text))];
    return [...L.slice(0, i), ...X];
  },
  // 走第三條路，匾額卻沒亮過：客棧壓不住井，只能用自己的靈脈去壓（沒有謝禮，年底接守井一生）
  renWell() {
    Saga.set('sxChoice', 'ren');
    try { localStorage.setItem(SAGA_KEY, 'ren'); } catch (e) { }
    if (typeof Journal !== 'undefined' && Journal.add) Journal.add('✦', '臘月初八的抉擇：續雲來之約');
    Saga.set('sagaFinale');
    const L = Saga52.L('nd-5-13'), W = SAGA52_WELLSNOW, cp = (a) => a.map((l) => l.slice());
    const tail = L.length && /^【/.test(L[L.length - 1][1]) ? L.pop() : null;
    const pass = Saga.f('stEnvoy') === 'pass', ng = Saga.ng();
    if (pass) { const i = L.findIndex((l) => l[0] === 'narr' && /沒有人留下來吃麵/.test(l[1])); if (i >= 0) L.splice(i, 1, ...cp(W.envoy), W.leave.slice()); }
    if (pass || Saga.f('stStart') || ng) L.push(...cp(W.snow));
    if (ng) { Saga.set('stEcho'); L.push(...cp(W.echo)); }
    if (tail) L.push(tail);
    return L;
  },

  // ---------- 年底 ----------
  oldDone(id) { try { const r = QUEST[id] && QUEST[id].result(); return !!r && r !== 'fail'; } catch (e) { return false; } },
  // 客似雲來裡多說一句的三個人：支線做完、人也在客棧（重看時用當時記下來的；v52 以前的紀錄照舊全播）
  oldMates(r) {
    if (r && r.s52 && Array.isArray(r.s52.m)) return r.s52.m;
    if (r && r.n) return [true, true, true];
    return SAGA_OLD.map((id, i) => Saga52.oldDone(id) && !!(G.companions && G.companions[Saga52.OLDZ[i]]));
  },
  mainEnd(R) {
    if (R.kind === 'good') return ENDING.true ? ENDING.true.lines() : [];
    if (R.kind === 'well') return ENDING.three ? ENDING.three.lines() : [];
    if (R.kind === 'chose') return Saga52.L(R.k === 'xian' ? 'nz-4-2' : 'nz-4-3');
    if (R.kind === 'lost') return Saga52.L('nd-5-14');
    if (R.kind === 'none') {
      const L = Saga52.L('nd-5-15');
      // 讀過八月那封信：不說「什麼都不知道」，改成知道該做什麼卻來不及（作者 2026-12-13 第 51 題）
      if (Saga.f('sgTruth')) {
        const i = L.findIndex((l) => /你是在什麼都不知道的情況下/.test(l[1]));
        if (i >= 0 && L.length > i + 2) L.splice(i, 3,
          ['uncle', '臘月初八那一天的事，我在路上就聽說了。你讀過我的信，知道四根釘子和那口井的事，可是到了那一天，還是只能選一邊。'],
          ['player', '信上的事我都知道了。可是釘子沒插齊，靈脈也一直是亂的，我鎮不住它，只能把井交給其中一邊。'],
          ['uncle', '是叔父不好。信裡寫不下的話，你爹留在了老匾額裡，想親口告訴你。可是店裡還不夠熱鬧，匾額一直沒起反應。']);
      }
      return L;
    }
    return [];
  },
  // 評價後的話：封脈／開脈分有沒有聽過父親的聲音；守井一生只有一種
  sad(R, rank) {
    const key = R.kind === 'well' ? 'well' : (R.k === 'xian' || R.k === 'mo') && R.kind ? R.k : null;
    if (!key || !rank) return null;
    const T = SAGA52_SAD[key], names = Object.keys(T);
    const e = T[rank.name] || T[names[Math.max(0, Math.min(names.length - 1, (rank.r || names.length) - 1))]];
    if (!e) return null;
    return key === 'well' ? e : (R.ward ? e.heard : e.not);
  },
  // 年底開始：這一輪有假結局就記一次，結算畫面之後的獨白先準備好
  yearEndPrep() {
    Saga52.convert();
    const F = Saga52.fin();
    Saga52.mono = null;
    if (F && F.fakeNow && !F.done) {
      if (!F.fakeCounted) { F.fake = (F.fake || 0) + 1; F.fakeCounted = true; }
      Saga52.mono = Saga52.L(F.fake === 1 && F.fakeNow !== 'again' ? 'nd-6-17' : 'nd-6-18');
    }
    Saga52.lastTrue = Saga.route().kind === 'good';
  },
  // 年底那一整段對話：評價後面接一句、拿掉 main.js 重複的兩句、封脈／開脈最後收一段旁白
  yearEnd(lines, EV) {
    const R = Saga.route(), out = lines.slice();
    let ri = -1;
    if (EV && EV.rank && Array.isArray(EV.rank.lines)) for (const l of EV.rank.lines) { const j = out.lastIndexOf(l); if (j > ri) ri = j; }
    if (ri >= 0) {
      // main.js 在評價後面固定加的兩句（真結局時）：客似雲來那一段已經說過了
      const dup = new Set((ENDING.true ? ENDING.true.lines() : []).slice(0, 2).map((l) => l[1]));
      for (let j = out.length - 1; j > ri; j--) if (out[j] && out[j][0] === 'uncle' && dup.has(out[j][1])) out.splice(j, 1);
      const s = Saga52.sad(R, EV.rank);
      if (s) out.splice(ri + 1, 0, ['narr', s]);
    }
    if ((R.k === 'xian' || R.k === 'mo') && R.kind) out.push(...Saga52.L(R.k === 'xian' ? 'nz-4-4' : 'nz-4-5'));
    return out;
  },

  // ---------- 最終主線 ----------
  // 這一輪沙漏之心是不是蝕歲龍（假結局之後的每一輪）；sync＝召喚前先讓 v52boss 把牠接上
  dragonOn(sync) {
    const F = Saga52.fin();
    if (!F || !((F.fake || 0) > 0) || !Final.open()) return false;
    if (sync) { try { if (typeof V52Boss !== 'undefined' && V52Boss.sync) V52Boss.sync(); } catch (e) { } }
    return !!ENEMIES.shisuilong;
  },
  // 假結局之後的輪迴狀態（時砂、線索、仙勺都在，迴廊開著）
  fakeState(fake) {
    const keys = {}, clues = {};
    FINAL_KEYS.forEach((e) => { keys[e.k] = true; });
    for (const c of ['c1', 'c2', 'c3', 'c4']) clues[c] = true;
    return { spared: false, shown: false, spareShown: false, choose: null, done: false, bad: false, fake, stage: 'open', keys, clues, reach: FINAL_AREA.floors.length };
  },
  // 舊存檔：沒播的壞結局改成假結局；v52 以前選了「不敲碎」的改成假結局之後的輪迴（以前敲碎過沙漏的，當成真結局之後的新的一年）
  convert() {
    const F = Saga52.fin();
    if (!F || F.v52) return;
    F.v52 = true;
    if (F.bad && !F.done && !F.spared && !F.badShown) { F.bad = false; F.badShown = true; F.fakeNow = F.fakeNow || 'sisui'; }
    if (F.spared && !F.broken) {
      if (Final.rec()) { F.broken = true; return; }
      const now = !F.spareShown, n = F.n || 0;
      Object.assign(F, Saga52.fakeState(now ? n : Math.max(1, n)), { carried: true, told: true });
      F.n = now ? n : Math.max(1, n);
      if (now) F.fakeNow = 'again';
    }
  },
  // 拾光上門：第一次走出沙漏是新的那一段，之後照「第幾次初次見面」
  joinLines() {
    const n = (G.final && G.final.n) || 1;
    return n <= 1 ? Saga52.sgDate(Saga52.L('nd-6-19')) : Final.joinLines().map((l) => l.slice());
  },
  // 拾光上門的日子（v53）：等一月自己上門的夥伴和一月初五的青苗都到了，隔天才來
  sgDay() {
    let d = SD(1, 5);
    const P = typeof R52 !== 'undefined' && R52.P ? R52.P() : null;
    if (P && P.self && typeof R52_SELF !== 'undefined') for (const id of R52_SELF) if (P.self[id] != null) d = Math.max(d, P.self[id]);
    return d + 1;
  },
  // 台詞開頭的「一月初一。」換成上門的那一天
  sgDate(L) {
    if (G.day === SD(1, 1)) return L;
    const s = State.dateStr(G.day);
    return L.map((l) => (l[0] === 'narr' && typeof l[1] === 'string' && l[1].startsWith('一月初一。')) ? ['narr', s + l[1].slice(4), ...l.slice(2)] : l);
  },
  // 假結局之後的輪迴：拾光還沒上門以前，迴廊不開（由他來說）
  sgWait() { const F = Saga52.fin(); return !!(F && (F.fake || 0) > 0 && F.carried && !F.told && !F.done && !F.broken); },
  // 除夕夜：不在客棧的夥伴不出場（旁白裡提到他們的句子也拿掉）
  newYear() {
    const away = (id) => typeof id === 'string' && COMPANIONS[id] && !['player', FINAL_MATE, FINAL_HR].includes(id) && !G.companions[id];
    const names = Object.keys(COMPANIONS).filter(away).map((id) => COMPANIONS[id].name).filter(Boolean);
    return Saga52.L('nd-6-23').filter((l) => !away(l[0]) && !(l[0] === 'narr' && names.some((n) => l[1].includes(n))));
  },
  // 結局畫廊：不經過年底結算的結局（真結局）自己記
  record(id) {
    try {
      if (!ENDING[id]) return;
      const st = Endings.load(), cy = typeof Cycle !== 'undefined' ? Cycle.n() : 1;
      const r = st.got[id] || { n: 0, cy, t: Date.now() };
      r.n++; r.g = G.gender === 'f' ? 'f' : 'm'; r.name = G.playerName; r.last = cy;
      st.got[id] = r; Endings.save(st);
    } catch (e) { }
  },
  // 真結局播完：問一次要不要重新開始（重新開始才刪多周目的存檔）
  askRestart(cb) {
    if (typeof UI === 'undefined' || !UI.modal) return cb(false);
    UI.modal('<h2>要重新開始嗎？</h2><p>重新開始的話，第一格的多周目存檔會刪除，從第一輪重新開始。</p><p class="hint">第二到第五格的手動存檔、結局畫廊、成就和這次的真結局紀錄都會留著。</p>', [
      { text: '不用了', fn: () => cb(false) },
      { text: '重新開始', cls: 'primary', fn: () => { try { Final.wipe(); } catch (e) { } cb(true); } },
    ], { noClose: true });
  },
  // 任務卡最後一步（v39hint 的 HINT39_FINAL[10]）
  finalStep() {
    const F = typeof G !== 'undefined' && G && G.final;
    if (F && (F.fake || 0) > 0) return F.dragonSeen ? ['帶著仙勺打倒盤住沙漏的蝕歲龍，敲碎沙漏', '牠盤在迴廊的最深處。'] : ['帶著仙勺走到迴廊的最深處，敲碎沙漏', '沙漏在迴廊的最深處。'];
    return ['帶著仙勺打倒守護靈「司歲」，敲碎沙漏', '守護靈在迴廊的最深處等著。'];
  },
};

// 蝕歲龍倒下之後（v52boss.js 的 ENEMIES.shisuilong.reward 會呼叫這裡）：
// 回傳跟 ENEMIES.sisui.reward 一樣的句子陣列；有仙勺接拾光的最後一問，沒有就是假結局
function V52_DRAGON_REWARD(x) {
  try { x.rep(500); } catch (e) { G.rep += 500; }
  const F = G.final || (G.final = {});
  const L = Saga52.L('nd-6-21');
  if (typeof Final !== 'undefined' && Final.key('k4')) F.choose = 'pending';
  else { F.fakeNow = 'dragon'; L.push(...Saga52.L('nd-6-22')); }
  L.push(['narr', '（名聲 +500）']);
  return Saga52.richOut(L);
}

// ============================================================
//  接上舊系統
// ============================================================
(function () {
  // ---------- 鎮脈釘：四根，只看頭目（守脈三人不再多算一根） ----------
  Saga.nails = function () { return SAGA_NAILS.filter((k) => G.dungeon.bosses[k]).length; };

  // ---------- 早上的劇情 ----------
  const sv = STORY_DAYS.find((d) => d.id === 'sv_start');
  if (sv) { const n0 = sv.now; sv.now = function () { if (Story.f('svDay') == null) Story.set('svDay', G.day); return n0 && n0.apply(this, arguments); }; }
  STORY_DAYS.push(
    { id: 'sv52_rumor', cond: () => Saga52.on() && !Story.boss('lavagolem') && G.day >= Saga52.startDay() + 3,
      lines: () => Saga52.L('nd-5-3'), now: () => Story.set('svRumor') },
    { id: 'sv52_four', cond: () => Saga52.on() && Story.boss('lavagolem') && !Story.f('svFour') && G.day > Saga52.startDay(),
      lines: () => Saga52.fourLines(), now: () => Story.set('svFour') },
    { id: 'sv52_vein', cond: () => Saga52.on() && !Story.f('svVein') && Saga.nails() >= SAGA_NAILS.length && G.day > Saga52.startDay(),
      lines: () => Saga52.veinLines(), now: () => Story.set('svVein') },
  );
  const td0 = Story.today;
  Story.today = function () { try { Saga52.migrate(); } catch (e) { } return td0.apply(this, arguments); };

  // ---------- 頭目倒下：插緊鎮脈釘的場景、帶說話人的劇情 ----------
  if (typeof Explore !== 'undefined') {
    const w0 = Explore.win;
    Explore.win = function () {
      const r = Explore.run, b = r && r.battle;
      Saga52.rich = null; Saga52.after = null;
      try { if (b && b.boss && !r.arena && !G.dungeon.bosses[b.id]) Saga52.after = Saga52.nailScene(b.id); } catch (e) { }
      Saga52.inWin = true;
      try { return w0.apply(this, arguments); } finally { Saga52.inWin = false; Saga52.rich = null; Saga52.after = null; }
    };
    const say0 = Explore.say;
    Explore.say = function (lines, done) {
      if (Saga52.inWin && (Saga52.rich || Saga52.after)) {
        let L = Saga52.rich || lines || [];
        if (Saga52.after) L = [...L, ...Saga52.after];
        Saga52.rich = null; Saga52.after = null;
        return say0.call(this, L, done);
      }
      return say0.apply(this, arguments);
    };
  }

  // ---------- 臘月初八 ----------
  const fl0 = Saga.finaleLines;
  Saga.finaleLines = function () {
    const pre = Saga52.finalePre();
    return [...pre, ...Saga52.finaleTail(fl0.apply(this, arguments))];
  };
  const ch0 = Saga.choose;
  Saga.choose = function (k) {
    if (k === 'ren' && !Saga.f('sgWard')) return Saga52.renWell();
    return ch0.apply(this, arguments);
  };

  // ---------- 年底：雲伯說完臘月初八的感想，接著是主結局 ----------
  const el0 = Saga.endingLines;
  Saga.endingLines = function () {
    let L = el0.apply(this, arguments);
    try {
      const R = Saga.route();
      // 守井一生：老匾額沒喚醒，「護陣已經喚醒了」那三句不說
      if (R.kind === 'well') { const i = L.findIndex((l) => /老匾額裡的護陣已經喚醒了/.test(l[1])); if (i >= 0) L = L.slice(0, i); }
      // 封脈、開脈的三種主結局：叔父的反應都寫在主結局裡，前面「換成我也會這樣選」那段不說（作者 2026-12-13 第 50 題）
      if (R.kind === 'chose' || R.kind === 'lost' || R.kind === 'none') { const i = L.findIndex((l) => /封脈的事，我在回來的路上|回來的路上，我看到西北邊那條乾掉的河/.test(l[1])); if (i >= 0) L = L.slice(0, i); }
      return [...L, ...Saga52.mainEnd(R)];
    } catch (e) { return L; }
  };
  // 圓滿（客似雲來）改看路線：靈脈恢復、匾額亮過、接下了井（評價紀錄、通關點數、結算畫面都照這個）
  if (typeof Endings !== 'undefined') {
    const ev0 = Endings.evaluate;
    Endings.evaluate = function (EV, MR, trueEnd) {
      const out = ev0.call(this, EV, MR, Saga52.inEnding ? Saga52.lastTrue : trueEnd);
      try {
        // 重看結局時照當時的路線播
        const R = Saga.route(), m = Saga52.oldMates(), st = Endings.load();
        let ch = false;
        for (const id of ['true', 'three', 'sx_xian', 'sx_mo']) if (out && out.got.includes(id) && st.got[id]) { st.got[id].s52 = { kind: R.kind, ward: R.ward, m }; ch = true; }
        if (ch) Endings.save(st);
      } catch (e) { }
      return out;
    };
  }

  // ---------- 結局畫廊、成就 ----------
  if (typeof ENDINGS !== 'undefined') {
    const cat = END_CATS.find((c) => c.id === 'main'); if (cat) cat.sub = '主線的結果、臘月初八的抉擇，與沙漏的結局';
    // 客似雲來：阿蓮、玄塵、胡九娘那三句，看支線有沒有做完
    if (ENDING.true) {
      const t0 = ENDING.true.lines;
      ENDING.true.lines = function (r) { const m = Saga52.oldMates(r); return t0.apply(this, arguments).filter((l) => { const i = Saga52.OLDZ.indexOf(l[0]); return i < 0 || m[i]; }); };
    }
    // 封脈／開脈：重看時把那一輪的主結局和最後的旁白一起播
    for (const id of ['sx_xian', 'sx_mo']) {
      const e = ENDING[id]; if (!e) continue;
      const l0 = e.lines, k = id === 'sx_xian' ? 'xian' : 'mo';
      e.lines = function (r) {
        const L = l0.apply(this, arguments);
        if (!(r && r.s52 && r.s52.kind)) return L;
        return [...Saga52.mainEnd({ k, kind: r.s52.kind }), ...L, ...Saga52.L(k === 'xian' ? 'nz-4-4' : 'nz-4-5')];
      };
    }
    const fin = [
      { id: 'fin_fake', cat: 'main', name: '輪迴終結？', icon: '◇', desc: '守護靈倒下了，沙漏還是自己翻了過來。', hint: '最終主線：沒有仙勺就打倒沙漏前的守護者',
        cond: () => !!(G.final && G.final.fakeNow && !G.final.done),
        lines: () => [...Saga52.L('nd-6-16'), ...Saga52.L('nd-6-17')] },
      { id: 'fin_true', cat: 'main', name: '輪迴終結！', icon: '◆', desc: '沙漏碎了，日子走到了一月初一。', hint: '最終主線：帶著仙勺敲碎沙漏',
        cond: () => false,
        lines: () => Saga52.L('nd-6-23') },
    ];
    let at = ENDINGS.findIndex((e) => e.id === 'sx_ren'); if (at < 0) at = ENDINGS.findIndex((e) => e.cat === 'main');
    fin.forEach((e, i) => { if (!ENDING[e.id]) { ENDINGS.splice(at + 1 + i, 0, e); ENDING[e.id] = e; } });
    if (typeof ACHVS !== 'undefined' && typeof ACHV !== 'undefined') for (const e of fin) {
      if (ACHV[e.id]) continue;
      const a = { id: e.id, icon: e.icon, name: e.name, desc: e.desc, cat: 'cycle', secret: () => true, test: () => !!Endings.got(e.id) };
      ACHVS.push(a); ACHV[e.id] = a;
    }
  }

  // ---------- 最終主線 ----------
  if (typeof Final === 'undefined') return;
  if (typeof ORB39 !== 'undefined' && ORB39.skip && !ORB39.skip.includes('shisuilong')) ORB39.skip.push('shisuilong');   // 聚魄寶珠不能再叫出蝕歲龍
  // 拾光在迴廊第四層報過名字了：之後在祕境裡的對話不再把他遮成「？？」
  if (typeof Mask !== 'undefined' && Mask.known) { const k0 = Mask.known; Mask.known = function (id) { return (id === FINAL_MATE && Final.clue('c4')) || k0.apply(this, arguments); }; }
  // 沒有仙勺打倒司歲：守護靈不會再站起來，這一年照常過完（假結局）
  if (typeof FINAL_ENEMIES !== 'undefined' && FINAL_ENEMIES.sisui) {
    const r0 = FINAL_ENEMIES.sisui.reward;
    FINAL_ENEMIES.sisui.reward = function (x) {
      if (Final.key('k4')) return r0.apply(this, arguments);
      try { x.rep(500); } catch (e) { G.rep += 500; }
      if (G.final) G.final.fakeNow = 'sisui';
      return Saga52.richOut([...Saga52.L('nd-6-16'), ['narr', '（名聲 +500）']]);
    };
  }
  // 沙漏之心：假結局之後換成蝕歲龍；這一輪已經有了假結局就不會再出現
  const E5 = typeof EX_EVENTS !== 'undefined' && EX_EVENTS.boss_jl5;
  if (E5) {
    const c0 = E5.cond, m0 = E5.make;
    E5.cond = function (x) { return !(G.final && G.final.fakeNow) && (c0 ? c0.apply(this, arguments) : true); };
    Object.defineProperty(E5, 'boss', { configurable: true, enumerable: true, get: () => (Saga52.dragonOn(false) ? 'shisuilong' : 'sisui'), set() { } });
    E5.make = function (x) {
      if (!Saga52.dragonOn(true)) {
        const ev = m0.apply(this, arguments);
        // 沒帶湯勺的提醒：照作者的定稿
        if (ev && typeof ev.text === 'string') ev.text = ev.text.replace(/然後他拉了拉你的袖子，聲音壓得很低：「你沒有帶那把湯勺。[^」]*」/, Saga52.T('60c4e09-3'));
        return ev;
      }
      const has = Final.key('k4'), D = Saga52.L('nd-6-20');
      return {
        title: '蝕歲龍', text: D[1][1] + (has ? Saga52.T('60c4e09-2') : ''),
        choices: [
          { text: Saga52.T(has ? '60c4e09-4' : '60c4e09-5'), fn: () => { x.fight('shisuilong'); return D[8][1]; } },
          { text: Saga52.T(has ? '60c4e09-7' : '60c4e09-8'), fn: () => '你們退了出來。蝕歲龍把沙漏抱得更緊了。' },
        ] };
    };
    // 第一次看到蝕歲龍：先播那一段
    const ev0 = Explore.event;
    Explore.event = function (def, id) {
      const F = typeof G !== 'undefined' && G && G.final;
      if (id === 'boss_jl5' && F && !F.dragonSeen && Saga52.dragonOn(true)) {
        F.dragonSeen = true;
        const self = this, a = arguments;
        return Explore.say(Saga52.L('nd-6-20'), () => ev0.apply(self, a));
      }
      return ev0.apply(this, arguments);
    };
  }
  // 打倒守護者、有仙勺：拾光最後一問（不再有敲碎／不敲碎的視窗）。next＝「再過一輪」之後接著做的事
  Final.choose = function (next) {
    if (Final.choosing) return;
    const F = G.final; if (!F) return;
    Final.choosing = true;
    const L = Final.chooseLines().map((l) => l.slice()), i = L.length - 1;
    L[i] = [L[i][0], L[i][1], [
      C('結束', () => { F.choose = 'breaking'; return Final.smashLines(); }),
      // 再過一輪：這一年照常過完，沙漏到年底才會翻（「沙漏自己翻了過來」那句不在這裡說）
      C('再過一輪', () => { F.choose = 'again'; return Final.spareLines().filter((l) => !(l[0] === 'narr' && /沙漏自己翻了過來/.test(l[1]))); }),
    ]];
    UI.dialog(L, () => {
      Final.choosing = false;
      if (F.choose === 'breaking') { F.choose = 'break'; F.done = true; if (G.dungeon) G.dungeon.flags.hourglassBroken = true; return Final.after(); }
      // 再過一輪：等同假結局
      F.choose = null; F.fakeNow = 'again';
      if (typeof next === 'function') return next();
      Final.after();
    });
  };
  // 拾光晚一點才上門（v53）：迴廊等他來了才開；真結局之後的輪迴也一樣等大家到齊
  const op0 = Final.open;
  Final.open = function () { if (Saga52.sgWait()) return false; return op0.apply(this, arguments); };
  const jw0 = Final.joinWhenFree;
  Final.joinWhenFree = function () { if (typeof G !== 'undefined' && G && G.day < Saga52.sgDay()) return; return jw0.apply(this, arguments); };
  const jl0 = Final.joinLines;
  Final.joinLines = function () { return Saga52.sgDate(jl0.apply(this, arguments)); };
  // 舊存檔：還沒播的「壞結局」改成假結局（這一年照常過完）
  const fe0 = Final.ending;
  Final.ending = function () { try { Saga52.convert(); } catch (e) { } return fe0.apply(this, arguments); };
  // 真結局：雲伯回來、步千山退房之後，接除夕夜的年夜飯
  const end0 = Final.endLines;
  Final.endLines = function () {
    const L = end0.apply(this, arguments).slice();
    while (L.length && L[L.length - 1][0] === 'narr' && /^——　真結局/.test(L[L.length - 1][1])) L.pop();
    return [...L, ...Saga52.newYear()];
  };
  // 真結局之後：不再自動刪存檔，問一次要不要重新開始
  const fin0 = Final.finish;
  Final.finish = function (mode) {
    if (mode === true) mode = 'good';
    if (mode !== 'good') return fin0.apply(this, arguments);
    try { if (typeof Game !== 'undefined') Game.phase = 'ending'; } catch (e) { }
    G.final.broken = true;
    Saga52.record('fin_true');
    let html = '';
    try { html = Final.reportHTML(); } catch (e) { }
    try { if (typeof Achv !== 'undefined' && Achv.check) Achv.check(true); } catch (e) { }
    try { State.clearSave(); } catch (e) { }
    try { localStorage.setItem(FINAL_KEY, JSON.stringify({ v: 4, name: G.playerName, gender: G.gender, cycles: typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : 1, t: Date.now(), html })); } catch (e) { }
    // 不重新開始的話，下一輪接著玩（最終主線已經結束，拾光每一輪都會來）
    try { if (typeof Cycle !== 'undefined') Cycle.recordClear(Chronicle.evaluate(), Saga.route().kind === 'good'); } catch (e) { }
    try { if (typeof Regret !== 'undefined') Regret.clear(); } catch (e) { }
    Saga52.askRestart((wiped) => {
      Saga52.restarted = wiped;
      if (typeof document === 'undefined') return;
      Final.showReport(html, 'good');
      const foot = document.querySelector('#overlay .title-foot');
      if (foot) foot.textContent = wiped ? '第一格的多周目存檔已經刪除。回到主畫面後，從新遊戲重新開始。手動存檔、結局畫廊、成就和這份真結局紀錄都還在。' : '多周目的存檔都還在。回到主畫面後，可以接著開始下一輪。';
    });
  };
  const qh0 = Final.questHTML;
  Final.questHTML = function () { const h = qh0.apply(this, arguments); return typeof h === 'string' ? h.replace('<small>打倒守護靈之後，敲不敲碎沙漏由你決定</small>', '') : h; };
  const sy0 = Final.sync;
  Final.sync = function () {
    try { Saga52.convert(); } catch (e) { }
    const out = sy0.apply(this, arguments);
    if (out && typeof BOSS_LOOT !== 'undefined' && BOSS_LOOT.sisui && !BOSS_LOOT.sisui.v52) { const f = () => ['名聲 +500', '有仙勺：真結局', '沒有仙勺：假結局']; f.v52 = true; BOSS_LOOT.sisui = f; }
    return out;
  };
  // 任務卡最後一步：不再有「要不要敲碎」（v39hint 載入後會用 HINT39_FINAL 蓋過標題，兩邊都換）
  if (typeof HINT39_FINAL !== 'undefined' && HINT39_FINAL.length > 10) Object.defineProperty(HINT39_FINAL, 10, { configurable: true, enumerable: true, get: () => Saga52.finalStep() });
  const fs0 = Final.steps;
  Final.steps = function () {
    const L = fs0.apply(this, arguments), s = L[L.length - 1];
    if (s && s.vis) { const [t, h] = Saga52.finalStep(); s.t = t; if (s.h) s.h = h; }
    return L;
  };
  // 假結局之後的輪迴，海若加入的隔天早上，她認出了拾光
  const hs = STORY_DAYS.find((d) => d.id === 'fin_hr_sg');
  if (hs) { const hc0 = hs.cond; hs.cond = function () { return !!(hc0 && hc0.apply(this, arguments)) || !!(G.final && G.final.fake > 0 && !G.final.broken && G.companions[FINAL_HR] && G.companions[FINAL_MATE]); }; }

  // ---------- 帶到下一輪 ----------
  if (typeof Cycle !== 'undefined' && Cycle.recordClear) {
    // 年底結局由這裡判定真結局，換掉 main.js 傳進來的 trueEnd
    Cycle.onRecordArgs(function (a) { if (Saga52.inEnding) a[1] = Saga52.lastTrue; }, 'v52saga.js');
    Cycle.onRecord(function (r) {
      const F = typeof G !== 'undefined' && G && G.final, cf = r.carry.final;
      if (F && cf) {
        if (F.broken) cf.broken = true;
        else if ((F.fake || 0) > 0) { cf.fake = F.fake; cf.n = (F.n || 0) + 1; if (F.dragonSeen) cf.dragonSeen = true; }
      }
    }, 'v52saga.js');
    Cycle.onApply(function (g, rec) {
      try {
        const cf = rec && rec.carry && rec.carry.final;
        if (g && cf && g.final) {
          if (cf.broken || (cf.spared && !cf.fake && Final.rec())) g.final.broken = true;   // 真結局之後的新的一年
          else if (cf.spared) { const n = Math.max(1, cf.n || 1); g.final = Object.assign({ carried: true, q: [], day: 0 }, Saga52.fakeState(n), { n }); }   // v52 以前選了不敲碎
          if (cf.fake) { g.final.fake = cf.fake; g.final.n = cf.n || 1; if (cf.dragonSeen) g.final.dragonSeen = true; }
          g.final.v52 = true;
        }
      } catch (e) { }
    }, 'v52saga.js');
  }
})();

// ---------- 年底結局（main.js 的 Game.ending 只呼叫一次 UI.dialog，在那裡整理） ----------
Saga52.hookUI = function () {
  if (Saga52._ui || typeof Game === 'undefined' || !Game || typeof Game.ending !== 'function') return false;
  Saga52._ui = true;
  const ge0 = Game.ending;
  Game.ending = function () {
    try { Saga52.yearEndPrep(); } catch (e) { }
    const hasUI = typeof UI !== 'undefined' && UI && typeof UI.dialog === 'function';
    const d0 = hasUI ? UI.dialog : null, ce0 = Chronicle.evaluate;
    let EV = null;
    Chronicle.evaluate = function () { const r = ce0.apply(this, arguments); if (!EV) EV = r; return r; };
    if (hasUI) UI.dialog = function (lines, cb) {
      UI.dialog = d0; Chronicle.evaluate = ce0;
      let L = lines; try { L = Saga52.yearEnd(lines, EV); } catch (e) { }
      // 假結局：拾光的獨白接在年底結局的最後，結算畫面出來以前就播
      if (Saga52.mono) { L = [...L, ...Saga52.mono]; Saga52.mono = null; }
      return d0.call(this, L, cb);
    };
    Saga52.inEnding = true;
    try { return ge0.apply(this, arguments); }
    finally { Saga52.inEnding = false; Chronicle.evaluate = ce0; if (hasUI && UI.dialog !== d0) UI.dialog = d0; }
  };
  if (typeof Game.showEnding === 'function') {
    const se0 = Game.showEnding;
    Game.showEnding = function () { const a = [...arguments]; if (Saga52.lastTrue != null) a[1] = Saga52.lastTrue; return se0.apply(this, a); };
  }
  return true;
};
// 一月初一（假結局之後的輪迴）：拾光上門；打倒守護者後還沒回答拾光就重新整理的，先問
Saga52.hookDay = function () {
  if (Saga52._day || typeof Game === 'undefined' || !Game || typeof Game.beginDay !== 'function') return false;
  Saga52._day = true;
  const bd0 = Game.beginDay;
  Game.beginDay = function () {
    const self = this, a = arguments, go = () => bd0.apply(self, a);
    try {
      Saga52.convert();
      const F = Saga52.fin();
      if (F && !F.done && !F.broken) {
        if (F.choose) { F.choose = 'pending'; return Final.choose(go); }
        if ((F.fake || 0) > 0 && F.carried && !F.told && G.day >= Saga52.sgDay()) {
          F.told = true; F.day = G.day;
          const ks = FINAL_KEYS.filter((e) => Final.key(e.k)).map((e) => e.name);
          const sx = Final.clue('c4') && !Final.key('k4');
          if (sx) F.sxNext = G.day + 3;
          const lines = Saga52.joinLines();
          if (Final.hrNeed()) { lines.push(['narr', Saga52.T('92a219c-2')], [FINAL_HR, Saga52.T('92a219c-3')], ['narr', Saga52.T('92a219c-4')]); Final.hrJoin(); }
          lines.push(['narr', `【最終主線「${FINAL_NAME}」】夜間祕境「碎裂迴廊」已開放${ks.length ? `；上一輪拿到的${ks.join('、')}和線索都還在` : ''}${sx ? `。雲中食仙約在${State.dateStr(F.sxNext)}開店前上門比試料理` : ''}。`]);
          return UI.dialog(lines, () => { Final.join(); go(); });
        }
      }
    } catch (e) { if (typeof console !== 'undefined') console.error(e); }
    return go();
  };
  // 假結局：拾光的獨白平常已經接在年底結局後面播了；沒播到的話（例如舊的結算畫面），按「回到標題」時補播
  if (typeof UI !== 'undefined' && UI && typeof UI.act === 'function') {
    UI.onAct('toTitle', function (k, _ds, _el, next) {
      if (k === 'toTitle' && Saga52.mono) { const L = Saga52.mono, self = this, a = arguments; Saga52.mono = null; return UI.dialog(L, () => next()); }
      return next();
    }, 'v52saga.js');
  }
  return true;
};
Saga52.hookUI();
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => { Saga52.hookUI(); Saga52.hookDay(); });
