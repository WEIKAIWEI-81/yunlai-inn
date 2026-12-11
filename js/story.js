// ============================================================
//  雲來客棧 — 劇情：功能解鎖、主線／支線、固定天數劇情、新夥伴、感情線與結局
//  （載入順序：data → … → dungeon → explore → story → ui → main）
// ============================================================

// 日期換算：第 m 月第 dom 天 → G.day（G.day 從 0 開始，0 = 一月初一）
const SD = (m, dom) => (m - 1) * DAYS_PER_MONTH + dom - 1;
// 蘇嵐：三十天還清住宿錢（三月初十）；前 5~10 天獨白、前 1~5 天深夜猶豫
const QING_DAY = SD(3, 10), QING_MONO_FROM = QING_DAY - 10, QING_STAY_AFF = 50;

// ---------------- 新夥伴 ----------------
Object.assign(LOOKS, {
  jinling: { skin: '#f6d3b3', hair: '#1a1418', style: ['long', 'flower'], acc: '#f0c060', cloth: '#d04a3a', clothS: '#a03428', accent: '#f0c060', pants: '#5a2a20' },
  shenyan: { skin: '#efc39f', hair: '#1a1418', style: ['hat'], acc: '#1a1a24', cloth: '#2e3448', clothS: '#1e2234', accent: '#b8322a', pants: '#1a1a1a' },
  ruyan:   { skin: '#f6d3b3', hair: '#2b2230', style: ['long', 'flower'], acc: '#b080e0', cloth: '#7a5aa0', clothS: '#5a3a80', accent: '#f0e0a0', pants: '#4a3a5a' },
  aishan:  { skin: '#d39a72', hair: '#3b2a22', style: ['short', 'beard'], acc: '#3b2a22', cloth: '#3a7a8a', clothS: '#2a5a6a', accent: '#e0b040', pants: '#5a3a2a' },
});

Object.assign(COMPANIONS, {
  jinling: {
    name: '金鈴', title: '天才廚娘', lv: 27, attr: { cook: 56, speed: 34, charm: 30, str: 22 }, salary: 120, likes: ['鮮', '香'], spec: { cu: ['南溟'], cat: ['點心'] },
    bio: '縣城「金鼎樓」的少東家，十六歲掌勺、二十二歲名震一方的天才廚娘。嘴硬心軟，最受不了別人說她的菜「只有技巧，沒有味道」。',
    chat: ['哼，這道菜我只是隨手做做，別以為是特地做給你吃的。', '阿蓮的刀工……我承認，比我好那麼一點點。', '金鼎樓的菜要擺盤三刻鐘，在這裡端上去三口就沒了。……不過，盤子都是空著回來的。', '今天的蝦餃皮我多擀了三遍。不准說不好吃。', '少掌櫃，你嚐嚐這個——喂，至少說句好吃吧！'],
  },
  shenyan: {
    name: '沈硯', title: '捕快', lv: 22, attr: { cook: 16, speed: 50, charm: 28, str: 50 }, salary: 60, likes: ['醇', '辣'], spec: { cu: ['赤霞'], cat: ['飯麵'] },
    bio: '縣衙派駐桃溪鎮的捕快，為了查荒山古墓一帶的失蹤案住進客棧。不苟言笑、一板一眼，吃麵一定要加兩勺辣油。',
    chat: ['本捕快在此，誰敢吃霸王餐？', '案子沒破之前，我吃不下……再來一碗。', '跑堂？……也算是巡街吧。', '少掌櫃，夜裡別一個人往荒山走。要去，叫上我。', '這碗麵的辣油是誰調的？明日起，我每天都要。'],
  },
  ruyan: {
    name: '柳如煙', title: '說書人', lv: 16, attr: { cook: 18, speed: 30, charm: 66, str: 18 }, salary: 90, likes: ['甜', '清'], spec: { cu: ['雲澤'], cat: ['茶酒'] },
    bio: '走南闖北的女說書人，一把摺扇、一塊驚堂木，說到精彩處能讓滿堂客人忘了動筷子。專門收集各地奇聞，最愛刨根問底。',
    chat: ['話說那天夜裡，月黑風高——少掌櫃，你怎麼先嚇到了？', '好故事跟好菜一樣，火候到了，自然有人捧場。', '今天那桌客人聽到入迷，連點了三壺茶呢。', '你們夜裡出門遇到的事，我都記在本子上了。', '說書人最怕什麼？台下有人比我先說出結局。'],
  },
  aishan: {
    name: '艾山', title: '沙海廚子', lv: 27, attr: { cook: 44, speed: 30, charm: 38, str: 46 }, salary: 90, likes: ['香', '辣'], spec: { cu: ['沙海'], cat: ['燒烤'] },
    bio: '跟著駝隊走過駝道的沙海廚子，烤得一手好羊肉，會唱好幾種語言的歌。為了找回母親留下的香料袋，在桃溪鎮停下了腳步。',
    chat: ['孜然要最後撒，香氣才會跳起來！', '我們那裡說：有饢有茶，哪裡都是家。', '駝鈴一響，我就想起沙漠的星星。這裡的星星也很亮。', '少掌櫃，今晚烤羊腿，大家一起吃！', '辣？這不叫辣。我們那裡的辣，會讓人唱歌。'],
  },
});
// 讓年紀一目了然（感情線只開放給成年角色）
COMPANIONS.tie.bio = COMPANIONS.tie.bio.replace('鑄劍世家的女兒', '鑄劍世家的女兒，今年十九');
COMPANIONS.xuan.bio = COMPANIONS.xuan.bio.replace('從山上道觀', '二十歲，從山上道觀');
COMPANION_ORDER.push('jinling', 'shenyan', 'ruyan', 'aishan');

Object.assign(OUTING_TALK, {
  jinling: ['夜裡出來找食材？哼，我只是剛好也想散步。', '這種地方會有好食材嗎……咦，這是野生的松茸！'],
  shenyan: ['跟在我後面，別亂走。', '這裡的腳印……不像是野獸的。'],
  ruyan: ['夜路最適合說鬼故事了——要聽嗎？', '這一段，回去一定要寫進書裡。'],
  aishan: ['沙漠的夜比這裡冷多了，這點風不算什麼！', '看那顆星星，駝隊都靠它認路。'],
});

Object.assign(EX_ROLES, {
  jinling: { skill: { name: '金鈴快刀', type: 'atk', mul: 2.2, cost: 8, desc: '攻擊 ×2.2' }, passive: '隨身小點：每場戰鬥後回復戰鬥體力 3', tags: ['cook'], snack: 3 },
  shenyan: { skill: { name: '鐵尺鎖拿', type: 'atk', mul: 1.7, vs: { beast: 1.3, undead: 1.3 }, cost: 6, desc: '攻擊 ×1.7，對野獸殭屍再 ×1.3' }, passive: '捕快直覺：遭到埋伏的機率減半', tags: ['agile'] },
  ruyan:   { skill: { name: '驚堂木', type: 'mag', mul: 1.1, stun: true, stunText: '被唬得愣在原地', stunFail: '沒被唬住', cost: 5, desc: '術法 ×1.1，敵人下回合無法行動' }, passive: '見多識廣：經驗 +15%', tags: ['scholar'] },
  aishan:  { skill: { name: '彎刀旋舞', type: 'atk', mul: 1.9, cost: 7, desc: '攻擊 ×1.9' }, passive: '駝隊老手：移動消耗體力 -15%', tags: ['strong'], moveLess: true },
});
EX_ROLES.lian.snack = 4;
EX_ROLES.shan.moveLess = true;

// 蘇嵐離開時留下的劍穗
Object.assign(TOOLS, {
  qingtassel: { name: '青嵐劍穗', job: 'waiter', price: 0, unique: true, attr: { speed: 8, charm: 4 }, desc: '身法 +80、口才 +40（蘇嵐的贈禮）' },
});

// 三月踢館：金鼎樓少東・金鈴
Object.assign(CHALLENGERS[2], {
  name: '金鈴', title: '金鼎樓少東',
  look: { ...LOOKS.jinling },
  intro: '我是金鼎樓的金鈴。聽說這間破客棧最近很囂張？讓我看看你們有幾斤幾兩。',
  winLine: '怎麼可能？我竟然輸給一間小客棧……',
  loseLine: '哼，只有這點程度？金鼎樓的門檻，你們摸都摸不到。',
});

// 劇情對話用的配角
const NPCS = {
  qian: { name: '金大福', look: { skin: '#efc39f', hair: '#3b2a22', style: ['topknot', 'beard'], cloth: '#c89030', clothS: '#a07020', accent: '#8a2a2a', pants: '#4a3020' } },
  judge2: { name: '知縣', look: { skin: '#efc39f', hair: '#2b2230', style: ['scholarcap', 'beard'], acc: '#1a1a24', cloth: '#8a2a2a', clothS: '#6a1a1a', accent: '#f0c060', pants: '#2a1a1a' } },
};

// ---------------- 新夥伴的羈絆事件（好感 30／60／90） ----------------
Object.assign(BOND_EVENTS, {
  jinling: [
    { lines: [['narr', '打烊後，廚房裡傳來剁剁剁的聲音。金鈴正對著一條魚，一遍又一遍地練片法。'],
      ['jinling', '……看什麼看？我只是睡不著。'],
      ['jinling', '我爹從小只教我一件事：贏。菜要贏、刀工要贏、擺盤要贏。'],
      ['jinling', '可是今天那個挑夫吃完你們的陽春麵，說了聲「好吃」，眼睛都紅了。我做了十年菜，沒人那樣跟我說過。'],
      ['player', '那妳明天也煮一碗陽春麵試試？'],
      ['jinling', '……哼，陽春麵有什麼難的。'],], reward: { attr: ['cook', 3] } },
    { lines: [['narr', '一個衣衫襤褸的小乞兒蹲在後門口。金鈴二話不說，端出一籠熱騰騰的蝦餃。'],
      ['jinling', '吃吧，不要錢。……喂，慢點吃，沒人跟你搶。'],
      ['narr', '小乞兒吃完，對她鞠了個躬才跑走。金鈴在門口站了好一會兒。'],
      ['jinling', '金鼎樓的客人吃完，只會挑毛病。……他連蒸籠紙都想舔。'],
      ['jinling', '少掌櫃，這道「水晶蝦餃」的做法寫給你。不是金鼎樓的菜，是我自己的。'],], reward: { recipe: 'hargow', attr: ['cook', 4], spec: '煙水' } },
    { lines: [['jinling', '金鼎樓派人來了，說只要我回去，整間酒樓都是我的。'],
      ['jinling', '我拒絕了。'],
      ['jinling', '那裡的灶台又大又亮，可是菜做好了，連個搶著試吃的人都沒有。'],
      ['jinling', '所以，以後雲來客棧的灶，我跟阿蓮一人一半！說好了！'],], reward: { attr: ['cook', 6], rep: 80 } },
  ],
  shenyan: [
    { lines: [['narr', '深夜，沈硯坐在院子裡擦鐵尺。那把鐵尺早就亮得能照人了，{她|他}還在擦。'],
      ['shenyan', '少掌櫃。……我睡不著。'],
      ['shenyan', '七年前，我弟弟上荒山砍柴，再也沒回來。衙門說是被狼叼了，草草結案。'],
      ['shenyan', '我當捕快，就是為了有一天能自己查清楚。'],
      ['player', '我們陪{妳|你}查。'],
      ['shenyan', '……多謝。'],], reward: { attr: ['speed', 3] } },
    { lines: [['shenyan', '少掌櫃，今天鎮上有個扒手，被我追了三條街。'],
      ['shenyan', '追到第三條街，他跑不動了，肚子叫得比我還響。'],
      ['shenyan', '我請他吃了一碗你們的麵，再送他去衙門。他邊吃邊哭。'],
      ['shenyan', '……麵錢記在衙門帳上。知縣問起，就說是審訊用的。'],], reward: { attr: ['str', 4], spec: '烈陽' } },
    { lines: [['shenyan', '知縣大人要調我回縣城，升捕頭。'],
      ['shenyan', '我推了。'],
      ['shenyan', '弟弟是在這附近的山裡不見的。我不想離這裡太遠。'],
      ['shenyan', '桃溪鎮還需要一個守夜的捕快。而且……這裡的辣油，縣城買不到。'],
      ['narr', '沈硯把一塊磨得發亮的腰牌掛在櫃檯上：「有事，喊一聲。」從那天起，鎮上連偷雞的都少了。'],], reward: { attr: ['speed', 4], rep: 80 } },
  ],
  ruyan: [
    { lines: [['narr', '柳如煙坐在窗邊，在小本子上寫寫畫畫。'],
      ['ruyan', '少掌櫃，我說了十年別人的故事。前幾天有個茶客問起我自己的，我竟答不上來。'],
      ['ruyan', '我在戲班長大。戲班散了以後，我就一個人到處走，收集別人的故事。'],
      ['ruyan', '可是我自己的故事……好像一直停在戲班散掉的那天。'],
      ['player', '那就從雲來客棧這一回接著寫。'],
      ['ruyan', '……少掌櫃，這句台詞，我記下了。'],], reward: { attr: ['charm', 3] } },
    { lines: [['ruyan', '我寫了一段新書，叫《雲來客棧夜話》，今晚在大堂說第一回，你一定要來聽。'],
      ['narr', '那一夜，大堂擠得水洩不通。柳如煙一拍驚堂木，從少掌櫃接手客棧說起，一路說到夜裡進山的那些奇聞……滿堂喝采。'],
      ['ruyan', '怎麼樣？主角是你。……我把你寫高了半個頭。'],], reward: { rep: 60, spec: '蒼嶺' } },
    { lines: [['ruyan', '我本來打算，等故事收集夠了就離開。'],
      ['ruyan', '可是收著收著，本子裡寫得最多的，是這間客棧。'],
      ['ruyan', '所以我不走了。書還沒寫完，說書人哪有說到一半就散場的道理。'],], reward: { attr: ['charm', 6], rep: 80 } },
  ],
  aishan: [
    { lines: [['narr', '後院飄來一陣奇異的香氣。艾山蹲在火堆旁往烤肉上撒香料，嘴裡哼著聽不懂的歌。'],
      ['aishan', '這是我母親的歌。她說，迷路的時候唱這首，駱駝就會帶你回家。'],
      ['aishan', '那個香料袋，是她留給我的最後一樣東西。謝謝你們幫我找回來。'],
      ['aishan', '來，第一串給你。'],], reward: { attr: ['cook', 3] } },
    { lines: [['aishan', '少掌櫃，今天我教你做「大盤雞」！'],
      ['narr', '雞肉、辣椒在大鍋裡翻滾，最後鋪上寬麵，香辣撲鼻。'],
      ['aishan', '在沙漠裡，一大盤雞，十個人分。分著吃，才香。'],], reward: { recipe: 'bigplate', attr: ['cook', 4], spec: '赤霞' } },
    { lines: [['aishan', '駝隊明天要出發去下一個城了。'],
      ['aishan', '我想了一整夜，還是不跟了。駝隊少個廚子，頂多大家瘦一圈。'],
      ['narr', '駝隊走的那天早上，艾山站在鎮口揮手，直到駝鈴聲聽不見為止。然後他轉身回到廚房，生起了火。'],], reward: { attr: ['str', 5], rep: 80 } },
  ],
});

// ---------------- 感情線：好感 95 的「心意」事件 ----------------
// family：不以戀愛發展的角色（外表像孩子的青苗），改為家人線
const ROMANCE = {
  lian: { ask: [['narr', '某個深夜，阿蓮端來一碗湯圓，在你身邊坐下。'], ['lian', '少掌櫃……阿蓮有一句話，藏了好久。'], ['lian', '阿蓮想做的，不只是客棧的廚娘……是你一個人的廚娘。']],
    yes: [['player', '我也一樣。往後的每一頓飯，我都想跟妳一起吃。'], ['lian', '……！'], ['narr', '阿蓮低著頭，把自己碗裡的湯圓全撥給了你。']],
    no: [['player', '阿蓮，妳是我最重要的家人。'], ['lian', '……嗯。那少掌櫃明天也要好好吃飯喔。']] },
  qing: { ask: [['narr', '屋頂上，蘇嵐抱著劍，望著青嵐山的方向。'], ['qing', '少掌櫃，師父說，劍修心中不能有掛礙。'], ['qing', '可是我……我心裡已經有掛礙了。那個掛礙，就是你！']],
    yes: [['player', '那就讓我一直當{妳|你}的掛礙吧。'], ['qing', '真、真的？……那你可不能反悔！我的劍很快的！']],
    no: [['player', '蘇嵐，{妳|你}是我最可靠的夥伴。'], ['qing', '……嗯！那我就當你一輩子的護店劍仙！']] },
  mo: { ask: [['mo', '掌櫃，在下讀了半輩子聖賢書，自以為什麼字都會寫。'], ['mo', '可是有一個名字，在下寫了一夜，總是寫不好。'], ['narr', '白墨攤開紙，上面密密麻麻寫滿了你的名字。']],
    yes: [['player', '那就別寫了。往後，我天天站在{妳|你}面前。'], ['mo', '……這疊紙，在下要收起來。誰也不准看。']],
    no: [['player', '白墨，{妳|你}是我最信任的帳房，也是最好的朋友。'], ['mo', '……也好。朋友的帳，在下一樣記得清清楚楚。']] },
  shan: { ask: [['shan', '小掌櫃，俺嘴笨，不會說話。'], ['shan', '俺走鏢二十年，從沒怕過誰。可現在俺怕一件事——怕哪天你不需要俺了。'], ['shan', '俺想一直陪著你。不只是當夥計。']],
    yes: [['player', '那就一直陪著吧，鐵山。'], ['shan', '……好！俺這條命，以後就是你的了！'], ['narr', '鐵山笑得像個孩子，把那壺藏了半年的好酒都拿了出來。']],
    no: [['player', '鐵山，你就像我的大哥。'], ['shan', '大哥……哈哈，好！那俺這個大哥，護你一輩子！']] },
  jiu: { ask: [['jiu', '小掌櫃，我活了五百年，見過很多人來，很多人走。'], ['jiu', '我以為我等的，一直是那個請我吃麵的人。'], ['jiu', '可是這一年……我每天在等的，是你打烊後回頭對我笑的那一下。']],
    yes: [['player', '那往後的日子，我陪妳看月亮。'], ['jiu', '傻瓜……人哪有五百年。'], ['jiu', '……不過，你說的，我記住了。']],
    no: [['player', '九娘，妳是我最重要的家人。'], ['jiu', '呵……家人嗎。這兩個字，我也等了很久呢。']] },
  tie: { ask: [['tie', '少掌櫃！我、我打了一個東西給你！'], ['narr', '那是一枚小小的鐵戒指，打磨得閃閃發亮，內側刻著一朵歪歪扭扭的雲。'], ['tie', '我爹說，鑄劍師這輩子，只把最好的作品送給最重要的人……']],
    yes: [['player', '我會一直戴著。'], ['tie', '真的？嘿嘿……那、那下次我打一對！']],
    no: [['player', '謝謝妳，鐵兒。妳是我最好的夥伴。'], ['tie', '……嗯！那這枚就當我們的夥伴信物！不准弄丟喔！']] },
  xuan: { ask: [['xuan', '少掌櫃，貧道替你算了一卦。'], ['xuan', '卦象說……你的姻緣，就在眼前。'], ['xuan', '……其實貧道沒有算，是貧道自己這麼希望的。']],
    yes: [['player', '那這一卦，就讓它靈驗吧。'], ['xuan', '！……師父，弟子這下真的回不了山了。']],
    no: [['player', '玄塵，{妳|你}是我最好的朋友。'], ['xuan', '嘿嘿……那貧道就當你一輩子的護身符！']] },
  jinling: { ask: [['jinling', '少掌櫃，你過來，嚐嚐這個。'], ['narr', '是一碗再普通不過的陽春麵——和雲來客棧招牌上的那碗，一模一樣。'], ['jinling', '我從小只為了贏而做菜。可是現在……我只想做給你一個人吃。']],
    yes: [['player', '那往後每天，我都要吃妳做的麵。'], ['jinling', '……哼，這可是你說的。不准吃膩！']],
    no: [['player', '金鈴，妳是我最驕傲的夥伴。'], ['jinling', '……夥伴就夥伴。哼，便宜你了。']] },
  shenyan: { ask: [['shenyan', '少掌櫃，我查了這麼多案子，從沒失手過。'], ['shenyan', '可有一樁，我怎麼也查不明白——為什麼每次看到你，心就跳得這麼快。'], ['shenyan', '……這種事，我不擅長。你給我一句話吧。']],
    yes: [['player', '這案子，就由我來結吧。'], ['shenyan', '……結案。'], ['narr', '沈硯難得地笑了，笑得連自己都有點不好意思。']],
    no: [['player', '沈硯，{妳|你}是我最信得過的人。'], ['shenyan', '……嗯。那我就守著這間客棧，守著你。']] },
  ruyan: { ask: [['ruyan', '少掌櫃，我新寫的那段書，結局還沒寫。'], ['ruyan', '書裡的說書人，喜歡上了客棧的掌櫃。可她不知道……掌櫃喜不喜歡她。'], ['ruyan', '你說，這個結局該怎麼寫？']],
    yes: [['player', '寫「從此以後，兩人一起說完了這個故事」。'], ['ruyan', '……好俗的結局。'], ['ruyan', '可是，我好喜歡。']],
    no: [['player', '寫「說書人成了掌櫃最好的朋友，每天都有新故事」。'], ['ruyan', '……嗯，也是個好結局。那就這麼寫吧。']] },
  aishan: { ask: [['aishan', '少掌櫃，在我們家鄉，喜歡一個人，就把最好的饢分他一半。'], ['narr', '艾山掰開一個剛出爐的饢，把大的那一半遞給你。'], ['aishan', '你……願意收下嗎？']],
    yes: [['player', '我收下。另一半，我們一起吃。'], ['aishan', '哈哈！今晚，我要唱一整夜的歌！']],
    no: [['player', '謝謝你，艾山。你是我最好的兄弟。'], ['aishan', '兄弟！好！兄弟也分一半饢，一輩子都分！']] },
  miao: { family: [['narr', '青苗抱著一顆圓滾滾的仙桃，躡手躡腳地爬到你身邊。'], ['miao', '吶，我想了很久。三百年來，我一直都是一個人。'], ['miao', '可是現在，我有大家，還有你。你們就是我的家人！'], ['miao', '這顆桃子給你，是老桃樹結的第一顆「家人桃」喔！']] },
};

// ---------------- 後日談：依好感分級 ----------------
// low < 40 ≤ mid < 70 ≤ high（原本的後日談）；love：戀人；family：青苗的家人線；left：離開客棧
const EPI_TIERS = {
  lian: { low: '叔父回來後，阿蓮仍在廚房默默掌勺。只是偶爾，她會望著一本燒焦了一半的舊食譜發呆。', mid: '阿蓮成了桃溪鎮最有名的廚娘，鄰鎮的人都專程來喝她熬的湯。', love: '阿蓮與你在桃花樹下成了親。婚宴上的每一道菜都是她親手做的，最後一道，是你們一起吃過無數次的陽春麵。' },
  qing: { low: '蘇嵐回了青嵐山。據說{她|他}後來比武再也沒輸過，只是從不提起山下的事。', mid: '蘇嵐往返於青嵐山與桃溪鎮之間，每次下山，都先來客棧吃一碗麻辣豆腐。', love: '蘇嵐把劍穗繫在你腰間。從此「護店劍仙」多了一個身分——誰敢對掌櫃無禮，劍比話快。', left: '蘇嵐回到青嵐劍派，成了年輕一輩的第一高手。每年桃花開時，雲來客棧都會收到一封沒有署名的信，裡面夾著一片青竹葉。' },
  mo: { low: '白墨又回去準備科舉了，客棧的帳本換了人記，總是對不太上。', mid: '白墨在鎮上開了間私塾，白天教孩子讀書，晚上回客棧對帳。', love: '白墨在客棧門口重新題了匾額，落款處並排寫著兩個名字。據說那是{她|他}這輩子寫得最好的字。' },
  miao: { low: '青苗回到老桃樹下睡覺了，說等客棧更熱鬧的時候再醒來。', mid: '青苗把後院種得四季常青，鎮上的孩子都喜歡來找她玩。', family: '青苗在老桃樹上掛了一塊小木牌：「雲來客棧一家人」。三百年來，老桃樹第一次年年開花。' },
  shan: { low: '鐵山又背起刀走了，說是有個老兄弟需要幫忙。臨走前，他把醉雞的做法留在了廚房。', mid: '鐵山成了客棧的看門人兼總教頭，鎮上的年輕人都管他叫「鐵叔」。', love: '鐵山拿出走鏢攢下的全部積蓄，給客棧蓋了一座最結實的後院——他說，這是你們的家。' },
  jiu: { low: '某天清晨，胡九娘不辭而別，只在桌上留下一縷白色的狐毛。', mid: '胡九娘偶爾會消失幾天，回來時總帶著山裡的奇珍，還有說不完的故事。', love: '胡九娘不再對月獨飲。每到月圓，屋頂上總有兩個人影並肩而坐，一壺酒，兩隻杯。' },
  tie: { low: '姜鐵兒回了鑄劍山莊，繼續尋找能完成父親遺作的那塊隕鐵。', mid: '姜鐵兒在客棧後院開了間小鐵鋪，鎮上的菜刀鋤頭都出自她手。', love: '姜鐵兒打了一對隕鐵戒指，一枚戴在自己手上，一枚戴在你手上。她說，這是她這輩子最得意的作品。' },
  xuan: { low: '玄塵被師父抓回山上，據說從此每天都在抄經。', mid: '玄塵成了桃溪鎮的{鎮宅道姑|鎮宅道長}，誰家鬧鬼都找{她|他}——雖然大多只是野貓。', love: '玄塵向師父稟明心意。師父嘆了口氣：「罷了，在人間修行也是修行。」從此客棧裡多了一個會畫符、更會熬湯的另一半。' },
  jinling: { low: '金鈴回到了縣城。金鼎樓的菜依舊精緻，只是她再也沒來過桃溪鎮。', mid: '金鈴在縣城開了一間小館子，招牌菜是她在雲來客棧學會的陽春麵。', high: '金鈴與阿蓮合寫了一本《南北食經》，兩人至今仍在爭論誰的名字該放前面。', love: '金鈴把金字招牌摘了下來，換上一塊小小的木牌：「雲來分號」。每天打烊後，她都會留一碗只給你的麵。' },
  shenyan: { low: '沈硯被調回了縣城。走的那天，{她|他}在客棧門口站了很久。', mid: '沈硯一直留在桃溪鎮當捕快，每天巡完街，都會來吃一碗加兩勺辣油的麵。', high: '沈硯成了桃溪鎮最受敬重的捕頭。櫃檯上那塊腰牌，成了比門神還靈的護身符。', love: '沈硯脫下官服，換上客棧的圍裙。知縣來勸了三回，每回都被留下來吃麵，第四回就沒再來了。' },
  ruyan: { low: '柳如煙又上路了。多年後，有人在京城茶館聽到一段關於「雲來客棧」的書，說書人的扇子上繡著一朵雲。', mid: '柳如煙每月在客棧大堂開講《雲來客棧夜話》，場場爆滿。', high: '柳如煙的《雲來客棧夜話》傳遍天下，扉頁寫著：「本書所載，句句屬實。」', love: '柳如煙的書，最後一回叫《說書人與掌櫃》。她從不在台上說這一回，只在夜裡說給你一個人聽。' },
  aishan: { low: '艾山跟著下一支駝隊離開了。每年冬天，客棧都會收到一包從沙海寄來的香料。', mid: '艾山在鎮口開了間烤肉攤，孜然香飄滿整條街，成了桃溪鎮的新名物。', high: '艾山把沙海香料和東土手藝融在一起，創出一席「駝道宴」，成了雲來客棧的招牌。', love: '艾山在後院種了一棵沙棗樹。他說，等樹長大了，要帶你回家鄉看看真正的沙漠星空。' },
};

// ---------------- 劇情改寫（配合新的加入時間） ----------------
STORY.join_shan = [
  ['narr', '一月初三，一個身形魁梧的漢子推門進來，往櫃檯上放了一把舊刀。'],
  ['shan', '俺叫鐵山，走了二十年鏢，如今金盆洗手了。路過桃溪鎮，聽說這兒換了個年輕掌櫃。'],
  ['shan', '缺不缺個幹粗活的？俺力氣大、不怕累。還有——這方圓百里的山路，俺閉著眼都走得到。'],
  ['shan', '哪座山長香菇、哪條溪的魚最肥，俺都知道。白天派人去採，能省下不少買菜錢！'],
  ['narr', '鐵山加入了！「外出」解鎖：派夥計去採集食材。'],
];
STORY.join_miao = [
  ['narr', '一月初五。一夜春雨過後，後院那棵快枯死的老桃樹下，冒出了一個綠油油的小傢伙。'],
  ['miao', '哈啊——睡得好飽。你們好吵喔，叮叮噹噹的……'],
  ['player', '你、你是……？'],
  ['miao', '我是青苗！在這棵桃樹下睡了三百年。聽到好熱鬧的聲音，就醒過來了。'],
  ['miao', '吶吶，後院那片荒地好可惜喔！讓我來種菜吧，我種什麼都長得很快！'],
  ['narr', '青苗加入了！「田園」解鎖：在後院種作物。'],
];
STORY.join_mo = [
  ['narr', '一月初八。{一個面黃肌瘦、作書生打扮的姑娘|一個面黃肌瘦的書生}倒在客棧門口，懷裡還緊緊抱著一疊書。'],
  ['mo', '在、在下白墨……三日未曾進食……'],
  ['lian', '快，先喝碗熱湯！'],
  ['mo', '……活過來了。大恩不言謝！在下身無長物，只有這幾本古籍食譜。'],
  ['mo', '書裡有不少失傳的菜，可惜配方都缺了幾味。掌櫃若不嫌棄，在下陪阿蓮姑娘一道一道試出來。'],
  ['narr', '白墨加入了！「製作」解鎖：試做食材組合學新菜，也能配藥。'],
];
STORY.letter2 = [
  ['narr', '八月初一，叔父又捎來一封信。'],
  ['uncle', '「{P}，故人已見著了。二十年前的舊事，我們正設法了結。」'],
  ['uncle', '「客棧名聲「{REP}」，{COMMENT}」'],
  ['uncle', '「年底我就回去。我託故人在十二月替我來嚐嚐你的手藝——他自己不方便下山，說會派個人來。好好準備吧。」'],
];

// ---------------- 主線與支線 ----------------
// kind：main 影響結局｜side 影響寶物、菜譜、夥伴
// v25：m1～m3 改列為角色支線（v25saga.js 把 kind 改成 side），真正的主線是 v25saga.js 的 x1～x4
// steps[].done() 判斷完成；hint 是未完成時的提示
const QUESTS = [
  { id: 'm1', kind: 'main', name: '林家沉冤', cast: ['lian', 'jinling'],
    teaser: '二月，有人會上門打雲來客棧的主意……',
    desc: '二十年前，御廚林家因一道壽宴菜被抄家。阿蓮是林家僅存的血脈，而縣城金鼎樓的金大福，似乎知道些什麼。',
    started: () => Story.f('m1Start'),
    steps: [
      { text: '金鼎樓東家金大福上門，想買下雲來客棧', done: () => Story.f('m1Start') },
      { text: '三月踢館：與金鼎樓少東・金鈴交手', done: () => Story.f('m1Duel'), hint: '三月的踢館日' },
      { text: '證據一：阿蓮的林家殘譜', done: () => Story.bonds('lian') >= 2, hint: '阿蓮好感達到 60 時的羈絆事件' },
      { text: '證據二：金家舊帳', done: () => Story.f('m1Ledger'), hint: '六月，有人會帶著它來' },
      { text: '證據三：御膳房存檔', done: () => Story.f('m1File'), hint: '八月踢館獲勝，或夜裡到桃溪夜市打聽（需要白墨、柳如煙或沈硯同行，或 300 文）' },
      { text: '十月初五・公堂對質', done: () => Story.f('m1Trial'), hint: '證據越齊全，結果越好' },
    ],
    result: () => Story.f('m1Trial') ? Story.f('m1Result') : null,
    endText: {
      best: '林家冤案平反，金大福認罪伏法。阿蓮用林家的刀法，做出了一道又一道乾乾淨淨的菜。',
      good: '金大福雖未定罪，卻在全縣人面前抬不起頭。林家的名字，總算不再背負汙名。',
      fail: '林家的冤屈仍未洗清。阿蓮把那半本殘譜收進了箱底。',
    } },
  { id: 'm2', kind: 'main', name: '古墓夜哭', cast: ['shenyan', 'xuan'],
    teaser: '荒山那頭，夜裡似乎有綠色的火光……',
    desc: '荒山古墓一帶接連有人失蹤，夜裡傳來哭聲。縣衙捕快沈硯為此住進客棧，而古墓深處沉睡著前朝的鎮北將軍。',
    started: () => Story.f('m2Start'),
    steps: [
      { text: '捕快沈硯住進客棧查案', done: () => Story.f('m2Start') },
      { text: '在荒山古墓聽守墓人講古', done: () => Story.f('keeperTold'), hint: '夜間探索・荒山古墓，聽守墓人把故事說完' },
      { text: '救出被困的{小道姑|小道士}玄塵', done: () => !!G.companions.xuan, hint: '古墓的亂葬崗；七月前沒救出的話，沈硯會帶{她|他}回來' },
      { text: '找到將軍家書', done: () => Story.f('generalLetter'), hint: '聽過守墓人講古後，在古墓第 3 層「墓園深處」或第 4 層「亂葬崗」尋找' },
      { text: '讓殭屍王安息', done: () => Story.boss('zombieking'), hint: '古墓最深處「將軍墳堂」；陵墓石門的封印要等七月中元過後（八月起）才會鬆動。先念出將軍家書再迎戰，結果最好' },
    ],
    result: () => Story.boss('zombieking') ? (Story.f('letterRead') ? 'best' : 'good') : null,
    endText: {
      best: '將軍聽完家書，終於闔上了眼。墓中的亡魂隨他一同安息——其中，也有沈硯失蹤多年的弟弟。',
      good: '殭屍王被降伏，荒山不再傳出哭聲。只是將軍至死都沒能等到家書。',
      fail: '荒山古墓的夜哭聲依舊。鎮上的人天一黑就緊閉門窗。',
    } },
  { id: 'm3', kind: 'main', name: '狐仙舊約', cast: ['jiu'],
    teaser: '四月，一陣香風會吹進客棧……',
    desc: '神祕的狐仙胡九娘似乎認得這間客棧，也認得叔父。叔父口中的「舊事」，與狐仙古林深處的封印有關。',
    started: () => Story.f('m3Start'),
    steps: [
      { text: '狐仙胡九娘來到客棧', done: () => Story.f('m3Start') },
      { text: '九娘的心事', done: () => Story.bonds('jiu') >= 2, hint: '九娘好感達到 60 時的羈絆事件' },
      { text: '在狐仙古林找到小狐冢', done: () => Story.f('foxGraveJiu'), hint: '帶九娘到狐仙古林，找到那座小小的狐冢' },
      { text: '九月初五・二十年前的舊事', done: () => Story.f('m3Truth') },
      { text: '降伏玄尾妖狐', done: () => Story.boss('blackfox'), hint: '狐仙古林最深處的青丘祭壇；帶九娘同行結果最好（若先前已降伏，完成小狐冢後再帶九娘重訪祭壇亦可圓滿）' },
    ],
    result: () => Story.boss('blackfox') ? (Story.f('foxJiu') ? 'best' : 'good') : null,
    endText: {
      best: '九娘親手了結了同族的叛徒。叔父不必再冒險重封玄尾，二十年的舊約，終於圓滿。',
      good: '玄尾妖狐被降伏，青丘重歸平靜。叔父聽說後，愣了好一會兒，然後大笑了起來。',
      fail: '叔父一個人重新封印了玄尾，卻也為此受了重傷。舊事，還沒有真正了結。',
    } },
  { id: 's1', kind: 'side', name: '蘇嵐的去留', cast: ['qing'], reward: '夥伴或寶物（依好感而不同）',
    teaser: '蘇嵐的欠款，好像快還清了……', desc: '下山歷練的劍修蘇嵐，用跑堂一天抵一文住宿錢。三十天的債還清之後，{她|他}會留下來嗎？',
    started: () => !!(Story.f('qingMono') || Story.f('qingChoice')),
    steps: [
      { text: '蘇嵐快還清住宿錢了', done: () => !!(Story.f('qingMono') || Story.f('qingChoice')) },
      { text: '深夜，蘇嵐的心事', done: () => !!Story.f('qingTalk'), hint: '三月初五～初九的夜晚，找蘇嵐閒聊', show: () => !!Story.f('qingTalk') || !Story.f('qingChoice') },
      { text: '三月初十：還清欠款的那天', done: () => !!Story.f('qingChoice'), hint: '開口挽留、且蘇嵐好感達到 50，她才會留下；離開時留下的寶物也看好感' },
      { text: '師兄上門', done: () => Story.f('qingChoice') === 'stay' && Story.bonds('qing') >= 2, hint: '蘇嵐好感達到 60 時的羈絆事件', show: () => Story.f('qingChoice') === 'stay' },
      { text: '八月初三：來自青嵐山的信', done: () => Story.f('qingLetter'), show: () => Story.f('qingChoice') === 'leave' },
    ],
    result: () => Story.f('qingChoice') === 'leave' ? (Story.f('qingLetter') ? '離開・收到來信' : '離開') : Story.f('qingChoice') === 'stay' ? (Story.bonds('qing') >= 2 ? '留下' : null) : null },
  { id: 's2', kind: 'side', name: '天外隕鐵', cast: ['tie'], reward: '夥伴、傳家道具',
    teaser: '後山礦坑的深處，傳來叮叮噹噹的聲音……', desc: '鑄劍世家的女兒為了尋找天外隕鐵，獨自闖進了後山礦坑。',
    started: () => (G.dungeon.reach.quarry || 0) >= 1,
    steps: [
      { text: '在礦坑撿到礦工日誌', done: () => Story.f('tieHint') || !!G.companions.tie, hint: '夜間探索・後山礦坑' },
      { text: '救出被困的姜鐵兒', done: () => !!G.companions.tie, hint: '礦坑第 3 層「地底暗河」' },
      { text: '取得天外隕鐵', done: () => Story.f('meteorTaken'), hint: '帶姜鐵兒到礦坑的水晶石窟' },
      { text: '姜家祖傳鍛鎚', done: () => G.tools.includes('forgehammer'), hint: '取得隕鐵後，帶姜鐵兒到礦坑第 4 層「水晶石窟」' },
      { text: '降伏熔岩石魔', done: () => Story.boss('lavagolem'), hint: '礦坑最深處「熔岩深淵」' },
    ],
    result: () => Story.boss('lavagolem') && G.companions.tie ? '完成' : null },
  { id: 's3', kind: 'side', name: '說書人柳如煙', cast: ['ruyan'], reward: '夥伴',
    teaser: '三月，有位說書人會來到客棧。', desc: '走南闖北的說書人柳如煙，老段子說膩了，想用說書錢跟你換新奇的故事。',
    started: () => Story.f('ruyanStart'),
    steps: [
      { text: '茶客打呵欠的說書場', done: () => Story.f('ruyanStart') },
      { text: () => `帶回四段新的夜間奇聞（${Math.min(4, Story.newTales())}/4）`, done: () => Story.newTales() >= 4 || !!G.companions.ruyan, hint: '夜間探索時遇到沒見過的事件' },
      { text: '柳如煙加入客棧', done: () => !!G.companions.ruyan },
    ],
    result: () => G.companions.ruyan ? '完成' : null },
  { id: 's4', kind: 'side', name: '沙海駝隊', cast: ['aishan'], reward: '夥伴、沙海菜譜',
    teaser: '五月，駝鈴聲會傳到桃溪鎮。', desc: '借宿的沙海駝隊裡，廚子艾山弄丟了母親留給他的香料袋。駝隊只會在鎮上待到八月底。',
    started: () => Story.f('spiceQuest'),
    steps: [
      { text: '駝隊借宿雲來客棧', done: () => Story.f('spiceQuest') },
      { text: '找回艾山的香料袋（八月底前）', done: () => Story.f('spiceFound'), hint: '夜間探索・桃溪河畔或後山礦坑的淺層' },
      { text: '艾山加入客棧', done: () => !!G.companions.aishan },
    ],
    result: () => G.companions.aishan ? '完成' : Story.f('spiceFail') ? '駝隊已離開' : null },
  { id: 's5', kind: 'side', name: '白墨的功名', cast: ['mo'], reward: '名聲',
    teaser: '七月，城裡會貼出秋闈的告示。', desc: '{女扮男裝赴考、|}屢試不第的書生白墨，在客棧待了半年，又想起了考場。',
    started: () => Story.f('moExam') || (G.day >= SD(7, 3) && G.companions.mo),
    steps: [
      { text: '七月初三：秋闈告示', done: () => !!Story.f('moExam') },
      { text: '七月初九：放榜', done: () => Story.f('moExamDone'), show: () => Story.f('moExam') === 'go' },
    ],
    result: () => Story.f('moExam') === 'stay' ? '留在客棧' : Story.f('moExamDone') ? '金榜題名' : null },
];
const QUEST = {}; QUESTS.forEach(q => QUEST[q.id] = q);
const RESULT_NAME = { best: '圓滿', good: '了結', fail: '未竟' };

// ---------------- 固定天數劇情 ----------------
// day：從這天（含）起觸發｜cond：額外條件｜lines()：對話（可含選項）｜after()：播完後執行
// 選項的 fn 回傳追加的對話
const C = (text, fn) => ({ text, fn });
const STORY_DAYS = [
  // —— 一月：夥伴陸續到來，功能逐步開放 ——
  { id: 'join_shan', day: SD(1, 3), cond: () => !G.companions.shan,
    lines: () => STORY.join_shan, now: () => { Story.join('shan'); Story.unlock('explore'); } },
  { id: 'join_miao', day: SD(1, 5), cond: () => !G.companions.miao,
    lines: () => STORY.join_miao, now: () => { Story.join('miao'); Story.unlock('farm'); } },
  { id: 'join_mo', day: SD(1, 8), cond: () => !G.companions.mo,
    lines: () => STORY.join_mo, now: () => { Story.join('mo'); Story.unlock('research'); } },
  { id: 'qing_mono', day: QING_MONO_FROM, cond: () => !!G.companions.qing && !Story.f('qingChoice') && G.day >= Story.qingMonoDay(),
    lines: () => [
      ['narr', '昨晚打烊後，你一個人在櫃檯對帳。'],
      ['narr', '帳本最後一頁，夾著蘇嵐自己記的小冊子：「欠住宿錢三十文，跑堂一天抵一文。」底下畫滿了歪歪扭扭的正字。'],
      ['player', '（二十幾個了。再過幾天，{她|他}就還清了。）'],
      ['player', '（還清之後，大概就要回青嵐山了吧。）'],
      ['narr', '窗外，蘇嵐還在院子裡練劍。你把小冊子夾回帳本，那一頁的帳，算了三遍都沒算對。'],
    ], now: () => Story.set('qingMono', G.day) },
  { id: 'qing_decide', day: QING_DAY, cond: () => !!G.companions.qing && !Story.f('qingChoice'),
    lines: () => Story.qingDecide() },
  // —— 主線一 ——
  { id: 'm1_start', day: SD(2, 3),
    lines: () => [
      ['narr', '二月初三，一頂華麗的轎子停在客棧門口。一個滿身綾羅的胖商人搖著金扇走了進來。'],
      ['qian', '在下縣城金鼎樓東家，金大福。聽說雲伯出遠門了？'],
      ['qian', '雲來客棧這塊地，風水好。兩千文，賣給金鼎樓，如何？'],
      ['narr', '阿蓮手中的湯勺「噹」地一聲掉在地上。她臉色蒼白，緊緊咬著嘴唇。'],
      ['player', '客棧不賣。請回吧。'],
      ['qian', '呵呵，{年輕人|小姑娘}，話別說得太滿。這一年，長得很呢。'],
      ['narr', '金大福走後，阿蓮在廚房裡待到灶上的湯都燒乾了。'],
      ['lian', '少掌櫃……那個人，二十年前，我在爺爺的壽宴上見過他。'],
      ['lian', '那天之後，林家就……'],
    ], now: () => Story.set('m1Start') },
  { id: 'm1_duel', cond: () => !!G.duelResults[3],
    lines: () => [
      ['narr', '踢館的隔天清晨，金鈴又出現在客棧門口。'],
      G.duelResults[3] === 'win' ? ['jinling', '……昨天是我大意了。我不是來討教的，只是想問一件事。'] : ['jinling', '昨天，是我贏了。不過……我想問一件事。'],
      ['jinling', '你們那個廚娘的刀法——那是林家的「游龍片」吧？'],
      ['jinling', '我爹的書房裡有一本冊子，畫的就是這套刀法。他說，林家二十年前就絕後了……'],
      ['lian', '……我就是林家的人。'],
      ['narr', '金鈴什麼也沒說，轉身就走。走到門口，又回頭看了阿蓮一眼。'],
    ], now: () => Story.set('m1Duel') },
  { id: 'm1_join', day: SD(6, 4), cond: () => Story.f('m1Start'),
    lines: () => [
      ['narr', '六月初四，深夜。有人用力拍著客棧的後門。'],
      ['narr', '門一開，金鈴跌了進來，髮髻散亂，懷裡死死抱著一本泛黃的帳冊。'],
      ['jinling', '……我從我爹的密室裡偷出來的。'],
      ['jinling', '二十年前，林老御廚的壽宴菜……是我爹買通了幫廚，在湯裡下了藥。貴人中毒，林家被抄。御膳房的差事，就這樣落到了金鼎樓手裡。'],
      ['lian', '……爺爺……'],
      ['jinling', '我不知道該怎麼面對妳。金鼎樓那塊金字招牌……是偷來的。'],
      ['jinling', '我不回金鼎樓了。如果你們不嫌棄……讓我留下來。我要用自己的手，做一道乾乾淨淨的菜。'],
      ['narr', '金鈴加入了！獲得證據「金家舊帳」。'],
    ], now: () => { Story.join('jinling'); Story.set('m1Ledger'); Story.set('m1Hunt'); } },
  { id: 'm1_file', cond: () => !!G.duelResults[8] && Story.f('m1Start'),
    lines: () => G.duelResults[8] === 'win' && !Story.f('m1File') ? [
      ['narr', '御膳房總管臨走前，悄悄塞給你一個油紙包。'],
      ['narr', '「咱家當年在御膳房當差，林老御廚待咱家不薄。這是那年壽宴的御膳房存檔，記著每道菜經手的人……咱家一直不敢拿出來。」'],
      ['narr', '獲得證據「御膳房存檔」。'],
    ] : Story.f('m1File') ? [['narr', '御膳房總管臨走前看著阿蓮的刀工，點了點頭：「林家的手藝，後繼有人了。」']] : [
      ['narr', '御膳房總管臨走前看了阿蓮一眼：「林家的刀法……可惜，可惜。」他欲言又止地走了。'],
      ['narr', '（聽說夜裡的桃溪夜市有個舊書攤，偶爾會流出宮裡的舊檔案……）'],
    ], now: () => { if (G.duelResults[8] === 'win') Story.set('m1File'); } },
  { id: 'm1_trial', day: SD(10, 5), cond: () => Story.f('m1Start'),
    lines: () => {
      const ev = [Story.bonds('lian') >= 2, !!Story.f('m1Ledger'), !!Story.f('m1File')];
      const n = ev.filter(Boolean).length;
      const L = [
        ['narr', '十月初五，縣衙公堂。'],
        ['narr', '沈硯一紙狀書，把金鼎樓東家金大福告上公堂，告的是二十年前林家御膳投毒一案。'],
        ['qian', '大人明鑑！什麼林家，草民聽都沒聽過！一間小客棧，也想汙衊金鼎樓？'],
      ];
      if (ev[0]) L.push(['lian', '這是林家殘譜。爺爺那道湯用的全是溫補的食材，絕不可能有毒。']);
      if (ev[1] && G.companions.jinling) L.push(['jinling', '爹……這本帳冊，是從書房密室裡拿出來的。上面記著，給了幫廚五十兩銀子。'], ['qian', '鈴兒，妳……！']);
      if (ev[2]) L.push(['shenyan', '御膳房存檔在此。那道湯經手的最後一人，正是金家安插的幫廚。']);
      if (n >= 3) L.push(['narr', '鐵證如山，金大福癱倒在地。'], ['qian', '……是我。是我嫉妒林老頭……我認罪。'],
        ['judge2', '林家冤案，今日平反！金大福收押候審！'], ['lian', '爺爺……您聽到了嗎？林家的菜，是乾淨的。'],
        ['narr', '阿蓮哭了，哭完又笑了。那天晚上，她做了一桌林家的家傳菜。'], ['narr', '【支線「林家沉冤」圓滿】學會林家秘傳「百鳥朝鳳」、名聲 +300、阿蓮好感 +10。']);
      else if (n === 2) L.push(['narr', '證據雖然有力，卻還差最後一環。金大福矢口否認，知縣只得判他賠償林家、閉門思過。'],
        ['narr', '但公堂上的一切早已傳遍全縣。金鼎樓的客人，一夜之間少了一大半。'], ['lian', '……雖然還不夠，但至少大家都知道，林家是被冤枉的了。'], ['narr', '【支線「林家沉冤」了結】名聲 +120。']);
      else L.push(['narr', '證據不足，金大福反咬一口，說雲來客棧誣告。知縣不耐煩地揮了揮手：「退堂！」'],
        ['lian', '……沒關係的，少掌櫃。爺爺的冤，阿蓮會一直記著。'], ['narr', '【支線「林家沉冤」未竟】']);
      Story._trial = n;
      return L;
    },
    now: () => {}, after: () => {
      const n = Story._trial;
      Story.set('m1Trial'); Story.set('m1Result', n >= 3 ? 'best' : n === 2 ? 'good' : 'fail');
      if (n >= 3) { State.learn('hundredbirds'); G.rep += 300; Story.aff('lian', 10); }
      else if (n === 2) G.rep += 120;
    } },
  // —— 主線二 ——
  { id: 'm2_start', day: SD(2, 8),
    lines: () => [
      ['narr', '二月初八，一名佩刀的捕快走進客棧，把一張告示拍在櫃檯上。'],
      ['shenyan', '縣衙捕快，沈硯。荒山古墓一帶，三個月內失蹤了五個樵夫。'],
      ['shenyan', '我奉命駐守桃溪鎮查案，要在這裡住下。房錢照付——另外，我可以幫忙跑堂抵飯錢。'],
      ['shenyan', '夜裡若有人看見荒山那邊有綠色的火光，立刻告訴我。'],
      ['narr', '沈硯加入了！'],
    ], now: () => { Story.join('shenyan'); Story.set('m2Start'); } },
  { id: 'm2_xuan', day: SD(7, 1), cond: () => !G.companions.xuan && Story.f('m2Start'),
    lines: () => [
      ['narr', '七月初一，沈硯揹著一個人回到客棧——是個渾身泥濘、道袍破爛的{年輕道姑|年輕道士}。'],
      ['shenyan', '在古墓外的亂葬崗撿到的。{她|他}一個人在那裡畫了三天三夜的符，擋著殭屍不讓牠們下山。'],
      ['xuan', '……貧、貧道玄塵……殭屍……還有好多……'],
      ['xuan', '（咕嚕——）……請問，有吃的嗎？'],
      ['narr', '玄塵加入了！'],
    ], now: () => Story.join('xuan') },
  // —— 主線三 ——
  { id: 'm3_start', day: SD(4, 6),
    lines: () => [
      ['narr', '四月初六，入夜。一陣香風拂過，一位美艷女子倚在門邊，身後似有白尾一閃而過。'],
      ['jiu', '呵呵，這就是雲來客棧？……一點都沒變呢。'],
      ['jiu', '我叫胡九娘，是從山上下來遊玩的……狐仙。小掌櫃，收留我一陣子如何？'],
      ['jiu', '放心，我不白吃白住。招呼客人，我可是很在行的。'],
      ['narr', '她望著門口那塊「客似雲來」的舊匾額，看了很久。'],
      ['narr', '胡九娘加入了！'],
    ], now: () => { Story.join('jiu'); Story.set('m3Start'); } },
  { id: 'm3_truth', day: SD(9, 5), cond: () => !!G.companions.jiu,
    lines: () => [
      ['narr', '九月初五，月圓之夜。胡九娘把你叫到屋頂上，手中的酒一口也沒喝。'],
      ['jiu', '小掌櫃，有件事，該告訴你了。'],
      ['jiu', '二十年前，青丘出了一隻吞食生靈的妖狐——玄尾。牠是我們狐族的叛徒。'],
      ['jiu', '那一回，我被牠咬得半死。是一個年輕的廚子救了我，餵了我一碗麵。'],
      ['jiu', '後來，那個廚子和他的朋友，一位白衣仙人，一起把玄尾封在了青丘祭壇。'],
      ['player', '那個廚子……是叔父？'],
      ['jiu', '嗯。那道封印，只撐得了二十年。你叔父說的「了結舊事」，就是去找那位仙人，回來重新封印玄尾。'],
      ['jiu', '可他已經老了。再來一次，他未必回得來。'],
      ['jiu', '所以……在他回來之前，我想親手了結玄尾。小掌櫃，你願意陪我嗎？'],
      Story.boss('blackfox') ? ['narr', '你告訴九娘，玄尾早就被你們收拾了。九娘愣了半晌，又哭又笑：「……白操心了。」'] : ['narr', '九娘望著古林的方向，很久都沒有說話。'],
    ], now: () => Story.set('m3Truth') },
  // —— 支線 ——
  { id: 's3_start', day: SD(3, 6),
    lines: () => [
      ['narr', '三月初六，一位手持摺扇的女子在大堂擺開桌子，驚堂木一拍——'],
      ['ruyan', '話說那天外飛仙……'],
      ['narr', '……客人們打著呵欠，有的乾脆埋頭吃飯。'],
      ['ruyan', '唉，老段子說了八百遍，連我自己都膩了。'],
      ['ruyan', '掌櫃的，聽說你們夜裡常往山裡跑？若碰上什麼奇聞怪事，說給我聽聽，我用說書錢跟你換！'],
    ], now: () => { Story.set('ruyanStart'); Story.set('ruyanBase', Story.seenCount()); } },
  { id: 's3_join', cond: () => Story.f('ruyanStart') && !G.companions.ruyan && Story.newTales() >= 4,
    lines: () => [
      ['ruyan', '掌櫃的！你們說的那些故事，我改成了新段子，昨晚一開講，整條街的人都擠來聽了！'],
      ['ruyan', '我決定了——我要留在雲來客棧當駐店說書人！招呼客人、站櫃檯，我也很拿手喔。'],
      ['narr', '柳如煙加入了！（名聲 +50）'],
    ], now: () => { Story.join('ruyan'); G.rep += 50; } },
  { id: 's4_start', day: SD(5, 2),
    lines: () => [
      ['narr', '五月初二，駝鈴叮噹，一支沙海駝隊在客棧門口停下借宿。'],
      ['aishan', '掌櫃的，打擾了！我是駝隊的廚子，艾山。'],
      ['aishan', '前幾晚我們在桃溪河畔紮營，我母親留給我的香料袋……不見了。也可能是掉在後山的石場。'],
      ['aishan', '那袋子對我很重要。駝隊會在鎮上休整到八月底——若你們夜裡出門，能不能幫我留意？'],
    ], now: () => Story.set('spiceQuest') },
  { id: 's4_join', cond: () => Story.f('spiceFound') && !G.companions.aishan,
    lines: () => [
      ['aishan', '我的香料袋！你們真的找到了！'],
      ['narr', '艾山緊緊抱著那個褪色的小布袋，眼眶泛紅。'],
      ['aishan', '掌櫃的……駝隊還沒走，可是我想好了：我不走了！讓我留在這裡當廚子吧！'],
      ['aishan', '烤羊腿、手抓飯……保證讓雲來客棧多一道沙海風味！'],
      ['narr', '艾山加入了！學會沙海菜「烤全羊腿」、「手抓飯」，獲得孜然 ×4、羊肉 ×3。'],
    ], now: () => { Story.join('aishan'); State.learn('roastleg'); State.learn('pilaf'); G.stock.cumin = (G.stock.cumin || 0) + 4; G.stock.lamb = (G.stock.lamb || 0) + 3; } },
  { id: 's4_fail', day: SD(9, 1), cond: () => Story.f('spiceQuest') && !Story.f('spiceFound'),
    lines: () => [['narr', '沙海駝隊離開了桃溪鎮。艾山的香料袋，到底沒能找回來。'], ['narr', '【支線「沙海駝隊」結束】']],
    now: () => Story.set('spiceFail') },
  { id: 's5_exam', day: SD(7, 3), until: SD(7, 3) + 3, cond: () => !!G.companions.mo,
    lines: () => [
      ['narr', '七月初三，城裡貼出了秋闈的告示。白墨在告示前站了很久。{她摸了摸束起的髮髻——女扮男裝進考場，被識破可是大罪。|}'],
      ['mo', '掌櫃，在下……想再考一次。這回不抄聖賢書了，想寫寫在客棧裡看到的東西。'],
      ['mo', '只是考期要離開六天，櫃檯……', [
        C('「去吧，客棧有我們。」（白墨離開 6 天）', () => { Story.set('moExam', 'go'); G.away = G.away || {}; G.away.mo = G.day + 6; if (G.companions.mo) G.companions.mo.job = 'rest';
          return [['mo', '掌櫃……多謝！在下一定不負所託！'], ['narr', '白墨背起書箱出發了。']]; }),
        C('「都考那麼多回了，再考一回就會中？」（白墨離開 6 天）', () => { Story.set('moExam', 'go'); G.away = G.away || {}; G.away.mo = G.day + 6; if (G.companions.mo) G.companions.mo.job = 'rest'; Story.aff('mo', -5);
          return [['mo', '……掌櫃這張嘴，考官要是有一半毒，在下早就中了。'], ['mo', '在下偏要去。'], ['narr', '白墨背起書箱，頭也不回地出發了。（白墨好感 -5）']]; }),
        C('「客棧少不了{妳|你}，明年再考吧。」', () => { Story.set('moExam', 'stay'); Story.aff('mo', 6); G.rep += 40;
          return [['mo', '……也是。帳本可離不開在下。'], ['mo', '那在下就把這篇文章，寫成客棧的對聯吧！'], ['narr', '白墨在門口貼了一副新對聯，路過的書生都忍不住駐足。（名聲 +40、白墨好感 +6）']]; }),
      ]],
    ] },
  { id: 's5_back', cond: () => Story.f('moExam') === 'go' && !Story.f('moExamDone') && G.away && G.day >= (G.away.mo || 0),
    lines: () => [
      ['narr', '白墨回來了，手裡還拿著一張大紅榜單。'],
      ['mo', '掌櫃！在下……中了！第三名舉人！'],
      ['mo', '考題是「論民生」。在下寫的全是客棧裡的事：一碗麵賣幾文、米價漲了多少。考官說，總算有人寫了他看得懂的東西。'],
      ['mo', '{……不過在下還是回來當帳房。女扮男裝考上的舉人記帳，說出去也挺風光的，不是嗎？|……不過在下還是回來當帳房。舉人老爺記帳，說出去也挺風光的，不是嗎？}'],
      ['narr', '白墨中舉的消息傳遍了桃溪鎮，客棧也跟著沾光。（名聲 +150、白墨口才 +50）'],
    ], now: () => { Story.set('moExamDone'); delete G.away.mo; G.rep += 150; const c = G.companions.mo; if (c) c.attr.charm = Math.min(100, c.attr.charm + 5); } },
  { id: 's1_letter', day: SD(8, 3), cond: () => Story.f('qingChoice') === 'leave',
    lines: () => {
      const r = Story.learnRandom(rid => ['烈陽', '赤霞'].includes(RECIPE[rid].cuisine) && RECIPE[rid].tier <= 3);
      return [
        ['narr', '八月初三，一隻白鴿落在窗台，腳上綁著一封信。'],
        ['narr', '「少掌櫃：我在山上一切都好，上個月門派大比，我拿了第一！師父說我的劍穩了很多——大概是跑堂練出來的吧。」'],
        ['narr', '「附上一張青嵐山的家常菜方子，請阿蓮做給大家吃。代我向大家問好。——蘇嵐」'],
        ['narr', r ? `學會了「${RECIPE[r].name}」！` : '（方子上的菜，客棧早就會做了。蘇嵐還在信末畫了一把歪歪的小劍。）'],
      ];
    }, now: () => Story.set('qingLetter') },
  // —— 叔父來信 ——
  { id: 'letter1', day: SD(4, 1), lines: () => State.letterLines(STORY.letter1, 500) },
  { id: 'letter2', day: SD(8, 1), lines: () => State.letterLines(STORY.letter2, 2000) },
];

// ---------------- 劇情引擎 ----------------
const Story = {
  f(k) { return G.dungeon.flags[k]; },
  set(k, v = true) { G.dungeon.flags[k] = v; },
  boss(id) { return !!G.dungeon.bosses[id]; },
  bonds(id) { const c = G.companions[id]; return c ? c.bonds : 0; },
  aff(id, n) { const c = G.companions[id]; if (c && id !== 'player') Aff.add(c, n); },
  st() { return G.story || (G.story = { seen: {}, done: {}, newTab: {}, news: 0 }); },
  seenCount() { return Object.keys(G.dungeon.seen || {}).length; },
  newTales() { return Story.seenCount() - (Story.f('ruyanBase') || 0); },
  // —— 功能解鎖 ——
  TAB_UNLOCK: { explore: '隨劇情開放', farm: '隨劇情開放', research: '隨劇情開放' },
  unlocked(tab) { return !G.unlocks || G.unlocks[tab] !== false; },
  unlock(tab) { if (!G.unlocks) G.unlocks = {}; G.unlocks[tab] = true; Story.st().newTab[tab] = true; },
  join(id) { if (!G.companions[id]) State.addCompanion(G, id); },
  leave(id) {
    if (!G.companions[id]) return;
    delete G.companions[id];
    G.left = G.left || {}; G.left[id] = G.day;
    G.expeditions = G.expeditions.filter(e => e.who !== id);
  },
  learnRandom(filter) {
    const pool = RECIPES.filter(r => !G.recipes[r.id] && filter(r.id)).map(r => r.id);
    if (!pool.length) return null;
    const id = U.pick(pool); State.learn(id); return id;
  },
  // —— 蘇嵐的去留 ——
  qingMonoDay() { const S = Story.st(); if (S.qingMonoDay == null) S.qingMonoDay = U.randInt(QING_MONO_FROM, QING_DAY - 5); return S.qingMonoDay; },
  // 還債前 1~5 天的夜晚，找蘇嵐閒聊會觸發
  qingHesitate() { return !!G.companions.qing && !!Story.f('qingMono') && !Story.f('qingTalk') && !Story.f('qingChoice') && G.day >= QING_DAY - 5 && G.day < QING_DAY; },
  qingTalkLines() {
    return [
      ['narr', '夜深了。蘇嵐一個人坐在後院的石階上，手裡捏著那本記帳的小冊子。'],
      ['qing', '啊，少掌櫃……你也還沒睡啊。'],
      ['qing', '再過幾天，我欠的三十文就還清了。'],
      ['qing', '師父說，下山歷練不能欠人情，也不能在一個地方待太久……'],
      ['qing', '可是我……好像有點不想走。'],
      ['qing', '少掌櫃，你覺得我該留下來嗎？', [
        C('「留下來吧，雲來客棧需要{妳|你}。」', () => { Story.set('qingTalk', 'stay'); Story.aff('qing', 5);
          return [['qing', '……嗯！我、我會好好想一想的！'], ['narr', '蘇嵐把小冊子抱在胸前，笑得有點傻。（蘇嵐好感 +5）']]; }),
        C('「去吧，去追尋{妳|你}的劍道。」', () => { Story.set('qingTalk', 'go');
          return [['qing', '……也是呢。劍修就該四處闖蕩才對！'], ['qing', '謝謝你，少掌櫃。還清的那天，我會好好跟大家道別的。']]; }),
        C('「劍修嘛，本來就該四處闖。錢還清就好，別的隨{妳|你}。」', () => { Story.set('qingTalk', 'go'); Story.aff('qing', -5);
          return [['qing', '……喔。也對，我本來就只是來抵債的嘛。'], ['narr', '蘇嵐把小冊子塞回懷裡，起身回房了。（蘇嵐好感 -5）']]; }),
      ]],
    ];
  },
  // 三月初十：依深夜的對話與好感決定去留
  qingDecide() {
    const aff = G.companions.qing.aff, talk = Story.f('qingTalk');
    const L = [['narr', '三月初十的清晨，蘇嵐把最後一文錢放在櫃檯上，數了又數。'], ['qing', '三十文……整整三十文！少掌櫃，我的住宿錢還清了！']];
    if (talk === 'stay' && aff >= QING_STAY_AFF) {
      Story.set('qingChoice', 'stay'); Story.aff('qing', 10);
      return [...L, ['qing', '那天晚上，你說雲來客棧需要我。'], ['qing', '我想了好幾天……決定了！我要留下來！'], ['qing', '反正跑堂也是修行嘛！而且青嵐山上，可吃不到阿蓮的麻辣豆腐！'], ['narr', '蘇嵐決定留在雲來客棧了。（蘇嵐好感 +10）']];
    }
    Story.set('qingChoice', 'leave');
    if (!talk) L.push(['qing', '這幾天你好像很忙，我一直找不到機會跟你說……'], ['qing', '師父說，歷練不能在一個地方待太久。所以——我該回山了。']);
    else if (talk === 'go') L.push(['qing', '你說得對，劍修就該四處闖蕩。我想了好幾天，決定回山了。']);
    else L.push(['qing', '那天晚上你要我留下來，我真的很開心。'], ['qing', '可是……我還是覺得，現在的我還不夠格留在這裡。等我的劍再穩一點，我會再回來的。']);
    const tier = aff >= 60 ? 3 : aff >= 30 ? 2 : 1;
    if (tier === 3) {
      State.gainTool('qingtassel'); Story.set('qingSkill'); G.money += 500; G.rep += 60;
      L.push(Story.bonds('qing') >= 3 ? ['qing', '那條劍穗，你要一直帶在身上喔。'] : ['qing', '這個給你。是我的劍穗。師父說要送給最想守護的人……'], ['qing', '還有這個！青嵐劍訣的入門心法，我偷偷抄了一份。本來不能外傳的，不過——你是例外！'],
        ['qing', '師門的謝禮，我也請師兄送來了。少掌櫃……保重！'],
        ['narr', '獲得「青嵐劍穗」（跑堂道具：身法 +80、口才 +40）、少掌櫃學會主動技能「青嵐劍訣」、青嵐劍派謝禮 500 文、名聲 +60。']);
    } else if (tier === 2) {
      State.gainTool('qingtassel'); G.money += 300; G.rep += 40;
      L.push(['qing', '這個給你，是我的劍穗。就當作……謝謝你收留我。'], ['qing', '青嵐劍派欠雲來客棧一份人情，師門的謝禮我已經請師兄送來了！'],
        ['narr', '獲得「青嵐劍穗」（跑堂道具：身法 +80、口才 +40）、青嵐劍派謝禮 300 文、名聲 +40。']);
    } else {
      G.potions.pill = (G.potions.pill || 0) + 2; G.money += 100;
      L.push(['qing', '這兩顆回春丹是師門給的，送你吧。還有一百文，算是多住這些天的利息！'],
        ['narr', '獲得回春丹 ×2、100 文。']);
    }
    L.push(['narr', '蘇嵐背起長劍，在門口回頭揮了揮手，走了。']);
    Story.leave('qing');
    return L;
  },
  // —— 劇情／祕境解鎖提示 ——
  newlyOpened() {
    const S = Story.st(); S.qOpen = S.qOpen || {};
    const out = [];
    for (const q of QUESTS) { if (S.qOpen[q.id] != null || !q.started()) continue; S.qOpen[q.id] = G.day; out.push(q); }
    return out;
  },
  unlockNotes() {
    const out = Story.newlyOpened().map(q => ({ kind: q.kind, text: `「${q.name}」${q.kind === 'main' ? '主線' : '支線'}劇情已解鎖！` }));
    if (typeof Secrets !== 'undefined') for (const x of Secrets.newlyOpen()) out.push({ kind: 'map', text: `新祕境「${x.name}」已解鎖！` });
    return out;
  },
  // —— 每天早上：回傳要播放的劇情 ——
  today() {
    const S = Story.st(), out = [];
    for (const def of STORY_DAYS) {
      if (S.seen[def.id]) continue;
      if (def.day != null && G.day < def.day) continue;
      if (def.until != null && G.day > def.until) { S.seen[def.id] = true; continue; }
      if (def.cond && !def.cond()) continue;
      S.seen[def.id] = true;
      const lines = def.lines();
      if (def.now) def.now();
      out.push({ lines, after: def.after, id: def.id });
      S.news++;
      const un = Story.unlockNotes();
      if (un.length) out.push({ unlock: un });
    }
    const prog = Story.progress();
    if (prog.length) out.push({ lines: prog.map(t => ['narr', t]) });
    return out;
  },
  // 新完成的主線／支線步驟
  progress() {
    const S = Story.st(), msg = [];
    for (const q of QUESTS) {
      if (!q.started()) continue;
      q.steps.forEach((s, i) => {
        const k = q.id + ':' + i;
        if (S.done[k] || !s.done()) return;
        S.done[k] = true;
        if (i === 0) return; // 開頭的步驟由劇情本身交代
        msg.push(`【${q.kind === 'main' ? '主線' : '支線'}・${q.name}】${Story.stepText(s)} ✓`);
      });
    }
    if (msg.length) S.news++;
    return msg;
  },
  stepText(s) { return typeof s.text === 'function' ? s.text() : s.text; },
  questState(q) {
    if (!q.started()) return 'locked';
    const r = q.result();
    if (r) return 'done';
    if (q.kind === 'main' && G.day >= TOTAL_DAYS) return 'fail';
    return 'active';
  },
  // 年底結算主線
  mainResults() {
    const res = {};
    for (const q of QUESTS.filter(x => x.kind === 'main')) res[q.id] = q.result() || 'fail';
    return res;
  },
  // —— 感情線：好感 95 的心意事件 ——
  heartEvent(id) {
    const R = ROMANCE[id];
    if (!R) return null;
    const c = G.companions[id];
    if (R.family) return { lines: R.family, after: () => { G.family = G.family || {}; G.family[id] = true; if (R.gift) R.gift(); else G.stock.peach = (G.stock.peach || 0) + 5; }, note: `${R.famTag || '家人'}【${State.name(id)}】${R.gift ? '' : '：仙桃 ×5'}` };
    if (G.partner && G.partner !== id) {
      return { lines: [[id, `……少掌櫃，你心裡已經有人了吧？`], [id, '沒關係。能在你身邊當最可靠的夥伴，我也很開心。'], ['narr', `${State.name(id)}成了你最信賴的知己。`]],
        after: () => { G.confidant = G.confidant || {}; G.confidant[id] = true; }, note: `知己【${State.name(id)}】` };
    }
    const lines = R.ask.map(l => [...l]);
    lines[lines.length - 1] = [...lines[lines.length - 1], [
      C('回應這份心意（成為戀人）', () => { G.partner = id; c.aff = 100; for (const k in c.attr) c.attr[k] = Math.min(100, c.attr[k] + 3); G.rep += 50;
        return [...R.yes, ['narr', `你與${State.name(id)}成為了戀人。（${State.name(id)}全能力 +3、名聲 +50）`]]; }),
      C('珍惜彼此，維持現在的關係', () => { G.confidant = G.confidant || {}; G.confidant[id] = true;
        return [...R.no, ['narr', `${State.name(id)}成了你最信賴的知己。`]]; }),
    ]];
    return { lines, note: '心意事件' };
  },
  canHeart(id) { return !!ROMANCE[id]; },
  // —— 後日談 ——
  epilogue(id) {
    const T = EPI_TIERS[id] || {}, c = G.companions[id];
    if (!c) return G.left && G.left[id] != null && T.left ? { tier: '離開', text: T.left } : null;
    if (G.partner === id && T.love) return { tier: '戀人', text: T.love };
    if (G.family && G.family[id] && T.family) return { tier: (ROMANCE[id] && ROMANCE[id].famTag) || '家人', text: T.family };
    if (c.aff >= 70) return { tier: G.confidant && G.confidant[id] ? '知己' : '摯友', text: T.high || EPILOGUES[id] };
    if (c.aff >= 40) return { tier: '夥伴', text: T.mid };
    return { tier: '疏遠', text: T.low };
  },
};

// ---------------- 探索中的新事件（支線／主線證據） ----------------
Object.assign(EX_EVENTS, {
  s_spicebag: { floors: ['river', 'q1', 'q2'], flag: 'spiceQuest', noflag: 'spiceFound', weight: 4, cond: () => !Story.f('spiceFail') && G.day < SD(9, 1), make: (x) => ({
    title: '繡花布袋', text: '草叢裡卡著一個繡著異國花紋的小布袋，一股濃烈的孜然香撲鼻而來。',
    choices: [
      { text: '收起來帶回去', fn: () => { x.flag('spiceFound', true); x.exp(10); return '是艾山的香料袋！明天一早就拿去還給他。（經驗 +10）'; } },
    ] }) },
  p_palacefile: { floors: ['market'], flag: 'm1Hunt', noflag: 'm1File', weight: 3, cond: (x) => State.month() >= 7, make: (x) => ({
    title: '舊書攤', text: '夜市角落的舊書攤上，壓著一疊蓋有朱紅官印的泛黃紙張。攤主瞇著眼：「宮裡流出來的，識貨的拿去。」',
    choices: [
      { text: '讓懂行的同伴辨認', req: () => x.has('scholar'), reqText: '需要白墨或柳如煙同行',
        fn: () => { x.flag('m1File', true); return '「這是御膳房的存檔！年份……正是林家出事那年！」攤主沒看出門道，三文錢就賣了。（獲得證據「御膳房存檔」）'; } },
      { text: '讓沈硯亮出腰牌', req: () => x.with('shenyan'), reqText: '需要沈硯同行',
        fn: () => { x.flag('m1File', true); return '攤主一見腰牌，臉都白了，乖乖把整疊檔案交了出來。（獲得證據「御膳房存檔」）'; } },
      { text: '花 300 文買下', req: () => G.money >= 300, reqText: '需要 300 文',
        fn: () => { x.money(-300); x.flag('m1File', true); return '你咬咬牙買下了整疊紙。回去一翻——是御膳房的存檔！（獲得證據「御膳房存檔」）'; } },
      { text: '算了', fn: () => '你們搖搖頭走開了。' },
    ] }) },
});
// 殭屍王：記錄是否念過家書
EX_EVENTS.boss_g6.make = (x) => ({
  title: '殭屍王', text: '墳堂正中，青銅巨棺的棺蓋一寸一寸挪開。一具身披殘甲的殭屍坐了起來，額上的符紙無風自燃——前朝鎮北將軍，殭屍王！',
  choices: [
    { text: '念出將軍家書，再迎戰', req: () => x.flag('generalLetter'), reqText: '需要「將軍家書」',
      fn: () => { x.flag('letterRead', true); x.fight('zombieking', { weak: 0.7 }); return '你展開家書，一字一句念了出來。殭屍王的動作停住了，眼中的血光黯淡了幾分……（殭屍王的體力 -30%）'; } },
    { text: '迎戰！', fn: () => { x.flag('letterRead', false); x.fight('zombieking'); return '「上吧！」'; } },
    { text: '先撤退，養足精神再來', fn: () => '你們悄悄退了回來。' },
  ] });
// 玄尾妖狐：九娘同行時多一個選項
EX_EVENTS.boss_f5.make = (x) => ({
  title: ENEMIES.blackfox.name, text: '祭壇上的神木無風自動，紅繩上的鈴鐺一齊響起。一隻通體漆黑、身後拖著數條尾巴的巨狐從樹影中走出——「人類……也敢踏進青丘？」',
  choices: [
    { text: '讓胡九娘出面', req: () => x.with('jiu'), reqText: '需要胡九娘同行',
      fn: () => { x.fight('blackfox', { weak: 0.8 }); return '「玄尾，二十年了。」胡九娘踏前一步，身後的白尾一條條展開。「這一次，由我來了結你。」巨狐發出一聲怒嚎，身上的妖氣竟弱了幾分。（玄尾妖狐的體力 -20%）'; } },
    { text: '迎戰！', fn: () => { x.fight('blackfox'); return '「上吧！」'; } },
    { text: '先撤退，養足精神再來', fn: () => '你們悄悄退了回來。' },
  ] });

// 將軍陵封印：七月中元未過，陰氣正盛，石門打不開（八月起才能破除）
(function () {
  const base = EX_EVENTS.g_gate.make;
  EX_EVENTS.g_gate.make = (x) => {
    if (State.month() >= 8) return base(x);
    return {
      title: '封印石門', text: '一扇巨大的石門擋住了去路。門上的符紙泛著暗紅的光，門縫裡不斷滲出刺骨的陰氣——封印正盛，連手都按不上去。',
      choices: [
        { text: '先記下來，改天再來', fn: () => { x.flag('gateSeen', true); return '「七月鬼門開，陰氣最重……」看來得等中元過後再來。（八月起才能破除封印）'; } },
      ],
    };
  };
})();
