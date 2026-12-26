// 用途：甜姑、海老大踢館入夥與特殊結局
// ============================================================
//  v20：踢館輸給客棧的對手，當天晚上會上門——甜姑（二月・料理踢館）、海老大（七月・戰鬥系踢館）
//  ・踢館贏了的那一晚，對手出現在夜晚畫面的「來訪的人」，花 1 行動點交談就會加入（之後的晚上也還在）
//  ・兩人都是一般夥伴：有羈絆事件、三個技能、告白、結局；每一輪都請得到
//  ・收集冊的「夥伴」也算這兩位（踢館輸了就請不到——可以用後悔寶物重來）
//  ・新結局：兩位的好感度結局＋五個特殊結局（雷息之後、十方歸寂、不打不相識、雲上仙樓、千錘百鍊）
//  （載入順序：… → endings → ascend → soul → heaven → rivals → ui → main）
// ============================================================

const RIVALS = [
  { id: 'tiangu', m: 2, kind: '料理踢館' },
  { id: 'hailao', m: 7, kind: '戰鬥系踢館' },
];
const RIVAL_IDS = RIVALS.map(r => r.id);

Object.assign(LOOKS, {
  tiangu: { skin: '#f6d3b3', hair: '#5a3a28', style: ['bun', 'flower'], acc: '#f0a0c0', cloth: '#f0b0c0', clothS: '#d090a0', accent: '#ffffff', pants: '#a06070' },
  hailao: { skin: '#d39a72', hair: '#3b2a22', style: ['headband', 'beard'], acc: '#3a6aa0', cloth: '#3a6aa0', clothS: '#2a4a80', accent: '#f0f0f0', pants: '#2a3a5a' },
});
Object.assign(COMPANIONS, {
  tiangu: {
    name: '甜姑', title: '糖水鋪老闆娘', lv: 14, attr: { cook: 64, speed: 40, charm: 60, str: 18 }, salary: 90, likes: ['甜', '香'], spec: { cu: ['南溟'], cat: ['甜品'] },
    bio: '渡口邊「甜姑糖水」的老闆娘，熬了十年紅豆沙，嘴巴比糖還甜，脾氣比辣椒還衝。踢館輸給雲來客棧之後，她說要「近距離研究你們到底贏在哪裡」，扛著一口銅鍋就搬了進來。',
    chat: ['喝碗甜的，煩惱先擱著嘛。擱到明天，明天再煩！', '少掌櫃，你今天的臉好苦。來，張嘴——桂花糖！', '我娘說，紅豆要熬到「起沙」才算好。她自己熬了一輩子，脾氣倒是一直沒起沙。', '輸給你們那天，我回去哭了一下午……然後熬了一大鍋糖水，自己全喝光了。', '別跟阿蓮說喔，我偷偷在學她的刀工。'],
  },
  hailao: {
    name: '海老大', title: '東海船老大', lv: 48, attr: { cook: 30, speed: 46, charm: 38, str: 80 }, salary: 160, likes: ['鮮', '醇'], spec: { cu: ['蓬海'], cat: ['燒烤'] },
    bio: '東海「破浪號」的船老大，一雙拳頭在海上跟鯊魚打過架，嗓門比浪頭還大。比武輸給雲來客棧之後，他把船交給大副，說要「上岸學學旱鴨子的本事」，抱著一罈海酒住了下來。',
    chat: ['海上的飯，吃了這頓，誰曉得還有沒有下頓！每一口都給老子吃得痛快！', '少掌櫃，你這算盤打得比我們船上的帳房還快。', '旱鴨子……咳，我是說，岸上的朋友們人都挺好的。', '颳大風的晚上我睡不著，總覺得船在晃。爬起來一看，是床在晃。這床該修了！', '海酒鹹鹹的，像眼淚——呸，誰哭了！'],
  },
});
COMPANION_ORDER.push(...RIVAL_IDS);
Object.assign(OUTING_TALK, {
  tiangu: ['我帶了一包糖葫蘆！等一下走累了，一人一串！', '這風吹得人直縮脖子。來碗熱甜湯就好了嘛。', '走夜路的時候含一顆糖，就不怕了。……我才沒有怕！'],
  hailao: ['夜裡看星星認路，是船老大的本事！跟我走！', '這條路沒浪，走起來真不習慣，哈哈哈！', '有妖怪？正好，老子的拳頭癢了！'],
});
Object.assign(EX_ROLES, {
  tiangu: { skill: { name: '桂花糖水', type: 'heal', base: 18, k: 'cook', mul: 0.45, once: true, desc: '回復生命（每場一次）' }, passive: '', tags: ['cook'] },
  hailao: { skill: { name: '左右開弓', type: 'atk', mul: 2.0, sure: true, cost: 7, desc: '攻擊 ×2.0，必定命中' }, passive: '', tags: ['strong'] },
});
Object.assign(CHAR_SKILLS, {
  tiangu: { school: 'biz', skills: [
    { name: '十年糖水', kind: 'passive', lv: 1, biz: { job: 'cook', attr: { cook: 7 } }, desc: '掌勺時廚藝 +7' },
    { name: '桂花糖水', kind: 'active', rk: 'aff', req: SKQ.aff('tiangu', 40), reqText: '甜姑好感 40（她開始替大家熬甜湯）', type: 'heal', base: 18, k: 'cook', mul: 0.45, once: true, vfx: 'soup', desc: '一碗溫熱的桂花糖水，回復生命（每場一次）' },
    { name: '甜言蜜語', kind: 'passive', rk: 'aff', req: SKQ.bond('tiangu', 3), reqText: '甜姑好感 90 的羈絆事件（雲來分號）', biz: { job: 'waiter', attr: { charm: 10 } }, duelCook: { n: 8 }, desc: '跑堂時口才 +10；料理踢館掌勺評分 +8' },
  ] },
  hailao: { school: 'fight', skills: [
    { name: '左右開弓', kind: 'active', lv: 1, type: 'atk', mul: 2.0, sure: true, cost: 7, vfx: 'fist', desc: '兩隻拳頭像船槳一樣停不下來：攻擊 ×2.0，必定命中' },
    { name: '翻江倒海', kind: 'active', rk: 'aff', req: SKQ.aff('hailao', 60), reqText: '海老大好感 60（願意使出壓箱底的絕招）', type: 'atk', mul: 1.35, aoe: true, cost: 10, vfx: 'starfall', desc: '一拳掀起浪頭：攻擊 ×1.35，打中所有敵人' },
    { name: '定海神樁', kind: 'passive', rk: 'aff', req: SKQ.bond('hailao', 3), reqText: '海老大好感 90 的羈絆事件（新的船）', fx: { moveLess: 0.88, crit: 0.08, duelWard: 0.9 }, desc: '移動消耗體力 -12%；全隊會心率 +8%；比武時受到的傷害 -10%' },
  ] },
});
Object.assign(BOND_EVENTS, {
  tiangu: [
    { lines: [['narr', '打烊以後，客棧角落支起了一個糖水攤。招牌上四個字寫得東倒西歪：「甜姑特製」。'], ['tiangu', '少掌櫃，快來快來！明天要賣的新口味，桂花芋泥甜湯！'], ['player', '……甜。牙都要酸倒了。'], ['tiangu', '咦？敢嫌我糖水太甜的，你還是頭一個呢！'], ['tiangu', '嘻嘻，好嘛！那我以後少放一點糖。只為你一個人少放喔！'], ['narr', '她又重新煮了一鍋。幾位還沒睡的住客聞到香味下樓，喝完都探頭來問，這碗甜湯怎麼甜得剛剛好。']], reward: { attr: ['cook', 3] } },
    { lines: [['narr', '夜深了，甜姑還坐在灶前，抱著那口舊銅鍋，拿指甲一下一下刮著鍋沿的焦印。'], ['tiangu', '這口鍋是我娘留下來的。她說甜姑不准哭，一哭糖水就鹹了。'], ['tiangu', '那我就笑嘛，天天笑……她走的那天，我也在笑。'], ['player', '在這裡，妳想哭就哭。糖水要是真哭鹹了，我來喝，喝到見底。'], ['narr', '甜姑嘴一扁，「哇」地一聲哭了出來，懷裡的銅鍋都跟著嗡嗡響。'], ['tiangu', '……傻掌櫃。哪有人搶著喝鹹糖水的啦。']], reward: { attr: ['charm', 3] } },
    { lines: [['narr', '甜姑從渡口搬來一塊舊招牌，掛在灶房門口。「甜姑糖水」四個字底下，新刻了一行小字。'], ['tiangu', '「雲來分號」！嘻嘻，我昨晚自己刻的！'], ['tiangu', '以前我覺得渡口那間小鋪子就是全天下。現在嘛，分號比總店大多了耶！'], ['tiangu', '少掌櫃，往後客棧的甜品，每一道都歸我管！'], ['narr', '沒過多久，桃溪鎮的人都曉得了，要吃甜的就上雲來客棧。']], reward: { attr: ['cook', 4] } },
  ],
  hailao: [
    { lines: [['narr', '夜深了，有人把房門拍得震天響。'], ['hailao', '起來起來！少掌櫃，你們灶房的魚不新鮮！'], ['player', '……現在都這麼晚了。'], ['hailao', '就是這麼晚的魚才鮮！走，跟老子上河邊去！'], ['narr', '那天夜裡，你們抓了滿滿一簍魚。海老大在河灘上生起火，魚皮烤得滋滋冒油。'], ['hailao', '怎麼樣？這才叫「鮮」！哈哈哈！']], reward: { attr: ['str', 3] } },
    { lines: [['narr', '夜裡，海老大拎著一罈酒坐在屋頂上。酒下去小半罈，一聲都沒笑。'], ['hailao', '教我打拳的是個老船長。他說，船老大這雙拳頭是拿來護一船人的。'], ['hailao', '後來打著打著，光想著贏了。輸給你們那天，我才想起他這話。'], ['player', '那現在呢？'], ['hailao', '現在？那一船人換成這一屋子人了。'], ['narr', '他把酒罈遞給你。海酒鹹得發苦，你喝了一口就嗆著了。他拍著瓦片大笑，差點滾下屋頂。']], reward: { attr: ['speed', 3] } },
    { lines: [['narr', '東海來了一封信，信封讓海水泡得發皺。「破浪號」的大副問，船老大什麼時候回去。'], ['hailao', '少掌櫃，借你的筆用用。'], ['narr', '海老大趴在櫃檯上，一筆一畫寫了半個時辰，寫完往你面前一推。'], ['hailao', '「破浪號交給你了。老子在岸上找到一條新船，船名叫雲來。」……字醜，不准笑！'], ['narr', '信寄出去了。海老大在門口站到日頭曬上門檻，才轉過身，扯開嗓門喊了一聲：「開店囉——！」']], reward: { attr: ['str', 4] } },
  ],
});
Object.assign(ROMANCE, {
  tiangu: {
    ask: [['narr', '打烊後，甜姑端著兩碗糖水坐到你身邊，勺子在碗裡攪來攪去，一口都沒喝。'], ['tiangu', '少掌櫃，我熬了十年糖水，手從來沒抖過。'], ['tiangu', '今天頭一回，只熬給一個人喝。你看，抖成這樣。'], ['tiangu', '我喜歡你。不是你的客棧，也不是你的菜，是你這個人。你……願意嗎？']],
    yes: [['tiangu', '真、真的？嘻嘻……嘻嘻嘻！那這兩碗都給你喝！'], ['narr', '那天晚上，兩碗糖水都見了底。甜得剛剛好。']],
    no: [['tiangu', '……嗯，我就知道。沒關係！'], ['tiangu', '一次沒人喝，糖水也不會變酸嘛。明天我照樣熬，熬給大家喝！']],
  },
  hailao: {
    ask: [['narr', '滿天星斗。海老大把你拉上屋頂，指著天邊最亮的那一顆。'], ['hailao', '在海上，我們管那顆叫「回家星」。盯著它走，準丟不了。'], ['hailao', '少掌櫃……我海老大這輩子沒怕過什麼。你摸摸，手心全是汗。'], ['hailao', '我想留在你身邊。夥計誰都能當，我想當的是你的人。行不行？']],
    yes: [['hailao', '哈……哈哈哈！好！好！這是老子這輩子最大的一場勝仗！'], ['narr', '屋頂上的笑聲，把整條街的燈都吵亮了。']],
    no: [['hailao', '……哈。叫浪頭拍了一下，不要緊。船老大嘛，爬起來就是。'], ['hailao', '往後你照樣是我最敬重的船長！店裡有什麼粗活，儘管喊我！']],
  },
});
Object.assign(EPILOGUES, {
  tiangu: '甜姑想把渡口那間「甜姑糖水」重新開起來，招牌底下多寫一行小字：「雲來分號」。照她的手藝，過不了多久，隊伍怕要排過半個桃溪鎮。',
  hailao: '等開春了，東海的「破浪號」也許會靠岸，送來一船最鮮的海貨。海老大準是頭一個迎上去的，人還沒到，整條街先聽見他的嗓門。',
});
Object.assign(EPI_TIERS, {
  tiangu: { low: '開春以後，甜姑大概會回到渡口，把糖水鋪重新開起來。她也許會託人送一罐桂花糖到客棧，罐底壓著一張紙條：「別太苦了」。',
    mid: '甜姑想在客棧角落擺一個小小的糖水攤。生意要是好起來，鄰鎮的人說不定也要趕早來佔位子。',
    love: '甜姑把渡口的糖水鋪交給徒弟，自己留在了雲來客棧。每天打烊後，灶上總溫著一碗糖水。夥計們都曉得，那碗是少掌櫃的，誰也不許動。' },
  hailao: { low: '也許哪天清晨，海老大會留下一罈海酒，扛著行李回東海去。到時候「破浪號」的船頭，說不定會多一面寫著「雲來」的小旗。',
    mid: '海老大往後多半就是客棧的護院兼跑堂。誰敢在店裡鬧事，他清一清嗓子，對方就得乖乖放下飯錢走人。',
    love: '海老大沒有再回海上。問他，他說船靠岸了。每年年底的雪夜，他都要爬上屋頂唱那首漁歌，年年走調，唱給他的船長聽。' },
});
// 上門：用傳說夥伴的「來訪的人」機制（夜晚交談 1 行動點、沒有條件）
Object.assign(LEGENDS, {
  tiangu: { arrive: 0, rival: true, need: () => true, needText: '料理踢館贏過甜姑的那天晚上',
    intro: [],
    yes: [['narr', '夜裡，甜姑笑吟吟站在客棧門口，手上提著一口銅鍋，鍋蓋縫裡直冒熱氣。'], ['tiangu', '嘻嘻，別緊張！不是來砸場子的，是來賄賂掌櫃的。喏，宵夜！'], ['tiangu', '今天輸給你們，我回去想了一整個下午。我的糖水甜了十年，可是你們的菜……吃完了還想再來。'], ['tiangu', '少掌櫃，讓我留下來嘛！我要看看你們到底贏在哪裡。我會的甜品，也全教給你們喔！'], ['player', '賄賂收下了。宵夜先放桌上吧，後頭那幾個，眼睛都黏在妳鍋上了。'], ['narr', '糖水鋪老闆娘甜姑加入了！']],
    no: [['tiangu', '嘻嘻，今天先不說這個～'], ['narr', '（甜姑想再多看看這間客棧）']] },
  hailao: { arrive: 0, rival: true, need: () => true, needText: '戰鬥系踢館贏過海老大的那天晚上',
    intro: [],
    yes: [['narr', '夜深了。「咚、咚、咚」，客棧大門挨了三下，門栓都在抖。'], ['hailao', '哈哈哈！別怕別怕，是我，海老大！'], ['hailao', '白天那一架打得真痛快！老子在海上橫行二十年，頭一回被旱鴨子打趴下。'], ['hailao', '輸了就得認！船我交給大副了。從今往後，我海老大就在你這兒當夥計！'], ['player', '……門板都快給你拍散了。大副真答應了？'], ['hailao', '他敢不答應？……咳，是抱著舵哭著答應的。'], ['narr', '東海船老大海老大加入了！']],
    no: [['hailao', '哈哈，今晚先喝酒，正事明天再說！'], ['narr', '（海老大想再多看看這間客棧）']] },
});
if (typeof FIRST_TALK !== 'undefined') Object.assign(FIRST_TALK, {
  tiangu: { market: '這攤的糖葫蘆，糖衣太厚了。……再買一串。', river: '這水聲跟渡口的一樣耶。順著河往下游走，就是我的糖水鋪。', quarry: '石頭縫裡有野蜂蜜！少掌櫃，幫我抓著繩子！', tomb: '我、我才不怕！我只是……手裡的糖掉了。' },
  hailao: { market: '岸上的夜市也不錯嘛！可惜沒有賣海膽的。', river: '這也叫河？在東海，這種水連小舢板都嫌淺！', quarry: '地底下悶得慌……老子還是喜歡有風的地方。', tomb: '死人有什麼好怕的？海上的鬼船，老子見過三艘！' },
});

// ---------- 好感度結局 ----------
Object.assign(HEART_ENDINGS, {
  tiangu: { name: '起沙',
    lines: [['narr', '臘月的夜裡，甜姑守著灶上那鍋紅豆沙，勺子一圈一圈地攪，整間客棧都是甜味。'], ['tiangu', '少掌櫃，紅豆要熬多久才會「起沙」，你猜！'],
      ['tiangu', '熬到你手痠，熬到你想罵它，它還是硬邦邦的。然後勺子一壓，咦，化了！'], ['tiangu', '我在這裡一年，大概也起沙了。以前我只會笑，現在……也會哭了。哭完了，糖水也沒變鹹嘛。'],
      ['narr', '甜姑嚐了一勺，又嚐了一勺。她熬過那麼多紅豆沙，就數這一鍋最好。']],
    love: [['tiangu', '少掌櫃……這碗給你。'], ['player', '這碗怎麼特別滿？'],
      ['tiangu', '因為……糖放了雙倍，紅豆也放了雙倍，還有……'], ['tiangu', '還有一輩子的份！以後每年冬天，第一碗都是你的，不准給別人喝！'],
      ['player', '好。每年冬天的第一碗都歸我，說定了。'], ['narr', '甜姑把臉埋進圍裙裡，肩膀笑得一抖一抖。窗外下著雪，碗口的熱氣還在往上冒。']] },
  hailao: { name: '新的船',
    lines: [['narr', '十二月初十的雪夜，海老大把客棧的大門擦得發亮，邊邊角角都沒放過，跟擦船頭一個擦法。'], ['hailao', '少掌櫃，船老大最怕什麼，你知道不？風浪？風浪算個屁！怕的是船靠不了岸。'],
      ['hailao', '我在海上漂了二十年，哪個港口都只待三天。這還是頭一回待了這麼久還不想走。'], ['hailao', '這間客棧就是我的新船！你當船長，我當水手，嗓門最大的那個！'],
      ['narr', '那一夜，客棧屋頂上傳來粗啞的漁歌，唱得整條街的狗都跟著嚎。']],
    love: [['hailao', '咳、咳……少掌櫃，我、我有話要說。'], ['player', '嗓門呢？平常不是挺大的？'],
      ['hailao', '叫你偷走了！……在海上，船老大一輩子只認一顆星。盯住它就曉得該往哪裡划。'], ['hailao', '我那顆星就是你。往後風再大，我都往你這邊划。'],
      ['player', '那我就一直亮著，亮到你划過來。'], ['narr', '海老大張著嘴，半個字都沒擠出來。接著放聲大笑，把你扛上肩頭，在雪地裡轉了好幾圈。']] },
});
for (const cid of RIVAL_IDS) {
  const H = HEART_ENDINGS[cid];
  const e = { id: 'h_' + cid, cat: 'heart', cid, name: H.name, icon: '♥', desc: '',
    hint: `${COMPANIONS[cid].name}（${RIVALS.find(r => r.id === cid).kind}贏過之後加入）在客棧，好感 ${END_HEART_AFF} 以上迎來年底`,
    cond: () => !!(G.companions[cid] && G.companions[cid].aff >= END_HEART_AFF),
    lines: (r) => [...H.lines, ...(r && r.love && H.love ? H.love : []), ...(r && r.fam && H.fam ? H.fam : [])].map(l => [...l]) };
  ENDINGS.push(e); ENDING[e.id] = e;
}

// ---------- 新的特殊結局 ----------
const MASTER_N = 5;   // 「千錘百鍊」：練到 Lv5 的技能數
const NEW_SPECIALS = [
  { at: 'collect', e: { id: 'bell', cat: 'special', name: '雷息之後', icon: '⚡', desc: '雲上打了很多年的雷，終於停了。',
    hint: '三周目：登上雲海天闕，打倒雷閣舊主',
    cond: () => !!Story.f('bellStopped'),
    lines: () => [['narr', '十二月初十的雪夜。往年這時候，桃溪鎮的人躺在被窩裡，總聽得見雲上悶悶地打雷，一打就是一整夜。'], ['narr', '今年一聲也沒有。雷閣舊主倒下以後，天闕就沒了動靜。'],
      ['uncle', '{P}，我小時候聽老人說，那片雲上頭住過仙人。後來仙人搬了家，就剩一頭看門的雷獸，在上頭鬧。'], ['uncle', '今年沒打雷，鎮上的人都說，總算睡了個安穩覺。你上去的時候，那座空城裡頭，還有人沒有？'],
      ['player', G.companions.zhongwan ? '本來有一位更夫，天天替搬走的仙人報更。現在她住咱們二樓，等一下就下來報更了。' : '有一位更夫。仙人早搬走了，她還每一夜在雲階上替他們報更。'],
      ['narr', '雪停了。月光落在雲來客棧的招牌上。雲縫裡露出那座空城的一角，也是亮的。']] } },
  { at: 'mirror', e: { id: 'deep', cat: 'special', name: '十方歸寂', icon: '🌀', desc: '十座祕境的最深處，同一夜安靜了下來。',
    hint: '三周目：打倒十座祕境「底層」的頭目',
    cond: () => typeof Heaven !== 'undefined' && Heaven.allDeep(),
    lines: () => [['narr', '十座祕境的最深處，在同一夜亮起了微光。'], ['narr', '熔爐冷了，渡船靠了岸，雪停了，機巢靜了，斷劍入了鞘；天河平了，古陣散了，瑤闕開了門，海眼閉上了，鏡子也不再映出別人。'],
      ['uncle', '雲家這麼多代掌櫃，沒一個走得有你深，有你遠。'], ['uncle', '可你給我記住，走得再深，也得回家吃飯。'],
      ['narr', '那一夜叔父捲起袖子親自下廚，煮了一大鍋麵，說是給你接風。']] } },
  { at: 'rich', e: { id: 'rivals', cat: 'special', name: '不打不相識', icon: '🥊', desc: '來踢館的人，最後都留了下來。',
    hint: '料理踢館的甜姑、戰鬥系踢館的海老大，都加入客棧',
    cond: () => RIVAL_IDS.every(id => G.companions[id]),
    lines: () => [['narr', '十二月初十的雪夜，客棧大堂吵得快把屋頂掀了。'], ['tiangu', '海老大！{你}的烤魚又焦了啦！'], ['hailao', '焦的才香！妳那糖水才甜得膩死人！'],
      // v202：第二輪起自己跟來的（夜市賣紅豆湯的甜姑、把船開進河裡的海老大），沒有踢過館
      ['player', R52.joined52('tiangu') || R52.joined52('hailao') ? '……你們兩個，當初誰也沒打算住下來吧，還記得嗎？' : '……你們兩個，今年是來踢館的，沒忘吧？'],
      ['tiangu', R52.joined52('tiangu') ? '嘻嘻，對呀！我本來是要去渡口的，走著走著就走進來了！' : '嘻嘻，對呀！館沒踢成，倒把自己「踢」進來了！'],
      ['hailao', R52.joined52('hailao') ? '哈哈哈！老子的船到現在還停在河口！不開了！來，乾了這杯！' : '哈哈哈！不打不相識！來，乾了這杯！'],
      ['narr', R52.joined52('tiangu') || R52.joined52('hailao') ? '這一年還沒過完，桃溪鎮上就傳開了：進雲來客棧可得當心，坐下喝一碗湯，就捨不得走嘍。' : '這一年還沒過完，桃溪鎮上就傳開了：上雲來客棧踢館可得當心，輸了怕是要被留下來打雜。']] } },
  { at: 'rich', e: { id: 'skyinn', cat: 'special', name: '雲上仙樓', icon: '🏯', desc: '客棧高到快碰到雲了。',
    hint: '二周目：客棧擴建到第六級「雲來仙樓」',
    cond: () => G.innLevel >= 6,
    lines: () => [['narr', '年底，叔父站在客棧門口，仰著頭往上看。看得脖子酸了，拿手揉一揉接著看。'], ['uncle', '二樓……還有雅座……樓頂上那是雲嗎？'],
      ['uncle', '{P}，二十年前仙脈暴走，鎮上病倒了一片，客人也散光了。叔父接手那會兒，店裡就剩三張桌子、一口灶。'],
      ['player', '現在有十二張桌子、一座二樓，還有一屋子的人，吵得很。'],
      ['uncle', '哈哈哈……好，好！「雲來」這塊招牌掛了這麼多年，到你手上，總算真把雲招來了。'], ['narr', '那一夜，二樓雅座的琉璃燈全點上了。雲氣繞著屋簷，遠遠看去，分不清是客棧還是仙樓。']] } },
  { at: 'rich', e: { id: 'master', cat: 'special', name: '千錘百鍊', icon: '✨', desc: '連妖怪都成了客棧的教頭。',
    hint: `用「魄」把 ${MASTER_N} 個技能練到 Lv5`,
    cond: () => Rivals.maxed() >= MASTER_N,
    lines: () => [['narr', '叔父回來的那一夜，夥伴們把這一年練的招式，在後院一樣一樣比劃給他看。劍光才收，拳風又起，符火竄得比牆高，中間還混著一陣湯香。'], ['uncle', '好傢伙……我年輕時走江湖見過的，都沒這麼精純。'],
      ['uncle', '{P}，你是怎麼教的？'], ['player', '沒怎麼教。妖怪打得多，「魄」也收得多。'],
      ['uncle', '……哈哈，好你個掌櫃，拿妖怪給客棧當教頭！'], ['narr', '往後桃溪鎮方圓百里，怕是沒有哪隻妖物敢隨便靠近了。']] } },
];
for (const { at, e } of NEW_SPECIALS) {
  const i = ENDINGS.findIndex(x => x.id === at);
  ENDINGS.splice(i < 0 ? ENDINGS.length : i, 0, e);
  ENDING[e.id] = e;
}
// 年底只播符合的第一個特殊結局：照畫廊的順序重排
SPECIAL_ORDER.length = 0;
SPECIAL_ORDER.push(...ENDINGS.filter(e => e.cat === 'special').map(e => e.id));

// ---------- 邏輯 ----------
const Rivals = {
  // 贏了踢館、還沒加入、還沒來過 → 當晚上門
  check() {
    if (typeof G === 'undefined' || !G || !G.duelResults) return [];
    const came = [];
    G.rivalCame = G.rivalCame || {};
    G.visitors = G.visitors || [];
    for (const r of RIVALS) {
      if (G.duelResults[r.m] !== 'win' || G.companions[r.id] || G.rivalCame[r.id] != null) continue;
      G.rivalCame[r.id] = G.day;
      if (!G.visitors.some(v => v.id === r.id)) G.visitors.push({ id: r.id, since: G.day, rival: true });
      came.push(r.id);
    }
    return came;
  },
  maxed() {
    let n = 0;
    const m = (G && G.skLv) || {};
    for (const id in m) { if (id !== 'player' && !G.companions[id]) continue; for (const k in m[id]) if (m[id][k] >= (typeof SOUL !== 'undefined' ? SOUL.max : 5)) n++; }
    return n;
  },
  note(ids) {
    if (!ids.length || typeof UI === 'undefined' || !UI.toast) return;
    // 作者 2026-12-21：踢館結算當下跳的通知會被後面的對話蓋掉，改成進到夜晚才通知（ui.js 的 UI.visitNote）
  },
};

// 踢館結算後：輸掉的對手當晚上門
(function () {
  if (typeof Duel !== 'undefined' && Duel.settle) {
    const s0 = Layers.below('Duel.settle', 'rivals', Duel);
    Layers.add('Duel.settle', 'rivals', function () { const out = s0.apply(this, arguments); Rivals.note(Rivals.check()); return out; }, Duel);
  }
  if (typeof Arena !== 'undefined' && Arena.end) {
    const e0 = Layers.below('Arena.end', 'rivals', Arena);
    Layers.add('Arena.end', 'rivals', function () { const out = e0.apply(this, arguments); Rivals.note(Rivals.check()); return out; }, Arena);
  }
})();

// 介面：夜晚畫面打開前先檢查（舊存檔已經贏過踢館的，也會在晚上出現）
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined' || !UI.renderNight) return;
  const rn = Layers.below('UI.renderNight', 'rivals', UI);
  Layers.add('UI.renderNight', 'rivals', function () { if (G) Rivals.check(); return rn.apply(this, arguments); }, UI);
});
