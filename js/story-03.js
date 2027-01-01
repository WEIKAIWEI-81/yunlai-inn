// 劇情第 3 包：原本的 3 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v29rivals、v30bonds、v30lovers

;
// ===== [v29rivals.js] 慧明、血手勁敵與多周目替補 =====
// ============================================================
//  v29：踢館勁敵的多周目
//  ・二周目起多兩位可以加入的勁敵：慧明禪師（六月・料理踢館）、血手廚魔（十月・比武）
//  ・加入過的勁敵，下一輪不必再打：一、二月的某個晚上會自己找上門（特別的劇情）
//  ・加入過的勁敵，那個月的踢館換成別人來（四位替補：蜜三刀、一粒、浪七娘、剔骨娘）
//  （載入順序：… → v27quests → v28cycle → v29rivals → …；ui／main 在更後面）
// ============================================================

// ---------- 兩位新的勁敵夥伴 ----------
RIVALS.push(
  { id: 'huiming', m: 6, kind: '料理踢館', min: 2 },
  { id: 'xueshou', m: 10, kind: '戰鬥系踢館', min: 2 },
);
const RIVAL29_NEW = ['huiming', 'xueshou'];
RIVAL_IDS.push(...RIVAL29_NEW);

Object.assign(LOOKS, {
  huiming: { skin: '#efc39f', hair: '#efc39f', style: ['bald'], cloth: '#d8a040', clothS: '#b88030', accent: '#8a2a2a', pants: '#5a3a20' },
  xueshou: { skin: '#e8d0c8', hair: '#8a1a1a', style: ['long', 'headband'], acc: '#1a1a1a', cloth: '#2a1a2a', clothS: '#1a0a1a', accent: '#c82a2a', pants: '#1a1a1a' },
});
Object.assign(COMPANIONS, {
  huiming: {
    name: '慧明禪師', title: '素齋大師', lv: 30, attr: { cook: 70, speed: 36, charm: 58, str: 30 }, salary: 60, likes: ['清', '補'], spec: { cu: ['雲澤'], cat: ['湯羹'] },
    bio: '雲遊四方的素齋和尚，一手「以素仿葷」出神入化：豆腐做的東坡肉，香菇做的鱔絲，連老饕都嚐不出來。他八歲就進了寺，肉是什麼味道早就忘了，做得像不像，只能去問別人。踢館輸給雲來客棧之後，他合十一笑，說要「在紅塵裡掛單一陣子」。',
    chat: ['阿彌陀佛。施主今日的眉頭，皺得像一塊沒泡開的腐竹。', '貧僧做了三十年的素東坡肉，真的東坡肉是什麼味道，貧僧早就不記得了。施主說，這算不算一件怪事？', '菜沒有葷素，心才有葷素。……不過阿蓮姑娘的紅燒肉，聞起來確實很葷。', '出家人不打誑語。施主今天的湯，鹽放多了。', '掛單的規矩，是不能超過三宿。貧僧在這裡住了多久了？……算了，不數了。'],
  },
  xueshou: {
    name: '血手廚魔', title: '魔教御廚', lv: 58, attr: { cook: 66, speed: 44, charm: 20, str: 72 }, salary: 170, likes: ['辣', '醇'], spec: { cu: ['赤霞'], cat: ['燒烤'] },
    bio: '魔教總壇的御廚，一雙手終年通紅。江湖上都說那是殺人太多洗不掉，其實是被紅麴、辣椒和甜菜根染了三十年。他說的話聽起來句句像威脅，其實都只是字面上的意思。比武輸給雲來客棧之後，他丟下一句「本座要親眼看看你們的灶」，就再也沒回總壇。',
    chat: ['本座做的菜，吃過的人都說好。說不好的，本座就再做一道，做到他說好為止。……江湖上管這叫「回不去」。', '這雙手是紅麴染的，洗了三十年都洗不掉。本座懶得解釋，江湖上的人就替本座編了故事，一個比一個嚇人。', '宗主吃了本座二十年的菜，沒說過一句好，也沒說過一句不好。本座寧可他把碗摔了，那樣本座至少知道他不愛吃。', '少掌櫃，你們後院的蔥本座替你們剁了。……剁，是切碎的意思。別那樣看本座。', '那個和尚說本座「殺氣即是火候」。本座聽不懂，不過聽起來還挺順耳的。'],
  },
});
COMPANION_ORDER.push(...RIVAL29_NEW);
Object.assign(OUTING_TALK, {
  huiming: ['施主請走前面。貧僧走在最後，順便念經。', '阿彌陀佛。貧僧帶了素包子，路上遇到誰餓了，就分給誰吃。', '施主走慢一點，貧僧還有半卷經沒念完。'],
  xueshou: ['夜裡出門正好。天黑了，本座這雙手看起來比較不嚇人。', '有妖物？留活口。本座想知道牠是什麼味道。……用聞的，只是聞一聞。', '跟緊本座，跟丟了就別回來。……意思是，不要跟丟。'],
});
Object.assign(EX_ROLES, {
  huiming: { skill: { name: '甘露齋湯', type: 'heal', base: 20, k: 'cook', mul: 0.45, once: true, desc: '回復生命（每場一次）' }, passive: '', tags: ['cook'] },
  xueshou: { skill: { name: '血手印', type: 'atk', mul: 2.0, sure: true, cost: 7, desc: '攻擊 ×2.0，必定命中' }, passive: '', tags: ['strong'] },
});
Object.assign(CHAR_SKILLS, {
  huiming: { school: 'biz', skills: [
    { name: '以素仿葷', kind: 'passive', lv: 1, biz: { job: 'cook', attr: { cook: 7 } }, desc: '掌勺時廚藝 +7' },
    { name: '甘露齋湯', kind: 'active', rk: 'aff', req: SKQ.aff('huiming', 40), reqText: '慧明禪師好感 40（他開始替大家熬齋湯）', type: 'heal', base: 20, k: 'cook', mul: 0.45, once: true, vfx: 'soup', desc: '一缽清湯，喝下去心就定了：回復生命（每場一次）' },
    { name: '一缽千家', kind: 'passive', rk: 'aff', req: SKQ.bond('huiming', 3), reqText: '慧明禪師好感 90 的羈絆事件（那一塊肉）', biz: { job: 'waiter', attr: { charm: 8 } }, duelCook: { n: 8 }, fx: { ward: { undead: 0.85, spirit: 0.85 } }, desc: '跑堂時口才 +8；料理踢館掌勺評分 +8；受到亡者、鬼魅的傷害 -15%' },
  ] },
  xueshou: { school: 'fight', skills: [
    { name: '血手印', kind: 'active', lv: 1, type: 'atk', mul: 2.0, sure: true, cost: 7, vfx: 'fist', desc: '一掌按下去，五指印是紅的：攻擊 ×2.0，必定命中' },
    { name: '紅麴潑墨', kind: 'active', rk: 'aff', req: SKQ.aff('xueshou', 60), reqText: '血手廚魔好感 60（他肯把灶上的手法用在拳腳上）', type: 'atk', mul: 1.3, aoe: true, cost: 10, vfx: 'starfall', desc: '掌風潑出一片紅霧：攻擊 ×1.3，打中所有敵人' },
    { name: '血煞護體', kind: 'passive', rk: 'aff', req: SKQ.bond('xueshou', 3), reqText: '血手廚魔好感 90 的羈絆事件（第一句好吃）', fx: { ward: { all: 0.92 }, duelWard: 0.9 }, desc: '全隊受到的傷害 -8%；比武時受到的傷害再 -10%' },
  ] },
});
Object.assign(BOND_EVENTS, {
  huiming: [
    { lines: [['narr', '打烊以後，灶房裡還有木魚聲。慧明禪師一邊敲，一邊盯著鍋裡的豆腐。'], ['huiming', '施主還沒睡啊。貧僧正在超渡這塊豆腐，它明天就要變成東坡肉了。'], ['player', '豆腐也要超渡？'], ['huiming', '它本來可以清清白白地做一塊豆腐，是貧僧硬要它去學別人的樣子，總得跟它說一聲對不住。'], ['narr', '你想起今天中午的事。客人一共點了三盤素東坡肉，禪師走到每一桌，問的都是同一句話：「像嗎？」']], reward: { attr: ['cook', 3] } },
    { lines: [['narr', '夜裡，慧明禪師坐在後院，面前擺著一碗阿蓮沒賣完的紅燒肉。筷子橫在碗上，他一口也沒動，只是俯下身，湊近了聞。'], ['huiming', '貧僧出家前，俗家姓屠。先父是鎮上的屠戶，燒得一手好肉。'], ['huiming', '七歲那年鬧饑荒，他把家裡最後一塊肉燒給了我，自己只喝湯。隔年他就走了，我也進了寺門。'], ['huiming', '貧僧做了三十年的素肉，就是想把那一塊肉的味道找回來。'], ['player', '那這一碗，像嗎？'], ['huiming', '……很像。阿彌陀佛，聞一聞不算破戒。'], ['huiming', '施主，貧僧進寺門三十年了，有時候還是會想家。'], ['player', '以後紅燒肉沒賣完，我都替{你}留一碗。先說好，只准聞。']], reward: { attr: ['charm', 3] } },
    { lines: [['narr', '那天傍晚，慧明禪師煮了一大鍋粥，又端出一盤素東坡肉，放在桌上，自己也坐下了。這一回，他沒有問任何人「像不像」。'], ['huiming', '貧僧想通了。那年家裡就剩那一塊肉，先父自己喝湯，把肉留給了我。有人這樣疼我，那塊肉怎麼會不好吃。'], ['huiming', '既然是這樣，用豆腐也做得出這個味道。'], ['huiming', '所以從今天起，這道菜不叫素東坡肉了，就叫「留一塊」。'], ['narr', '他把盤子裡最大的那一塊夾到你碗裡，自己舀了一碗湯。'], ['huiming', '掛單不過三宿的規矩，貧僧早就破了。阿彌陀佛，這一條佛祖想必不會跟貧僧計較。']], reward: { attr: ['cook', 4] } },
  ],
  xueshou: [
    { lines: [['narr', '打烊以後，灶房裡忽然傳來一聲慘叫。你跑進去一看，血手廚魔雙手通紅，正把一顆甜菜根按在砧板上。'], ['xueshou', '吵什麼。本座在處理它。'], ['player', '那個小二以為你在殺人，才會叫得那麼大聲。'], ['xueshou', '本座只跟他說了「誰敢踏進灶房半步，就別想輕易走脫」。意思是，進來的人都要幫本座端菜，端完才准走。'], ['narr', '那天的宵夜是紅麴燒肉，紅得發亮。小二端了十二趟，一口都不敢偷吃。血手廚魔從此就叫他「十二」。']], reward: { attr: ['str', 3] } },
    { lines: [['narr', '深夜，血手廚魔一個人對著一桌菜，一道一道嚐過去。嚐到最後一道，他啪地把筷子放了下來。'], ['xueshou', '本座替宗主做了二十年的飯。他每一頓都吃完，可是從來不說一個字。'], ['xueshou', '總壇的人都怕本座。菜做得好，沒有人敢說。做得不好，更沒有人敢說。'], ['xueshou', '一個廚子煮了二十年，一句話都聽不到。煮到後來，連本座自己都不知道好不好吃了。本座寧可有人來掀桌子。'], ['player', '我來嚐嚐。……這道太鹹。那道煮過頭了。這一道……好吃。'], ['xueshou', '……最後那一句，你再說一次。'], ['narr', '他瞪著你，瞪得你把筷子都放下了。你又說了一次好吃，他才把「太鹹」的那一道端回灶房，重做了三次。']], reward: { attr: ['cook', 3] } },
    { lines: [['narr', '那天傍晚，一個戴斗笠的人走進客棧，點了一碗紅麴燒肉，吃完放下一錠金子，轉身就走。'], ['narr', '碗底壓著一張紙條，上面只有兩個字：「好吃。」'], ['xueshou', '……是宗主的字。'], ['xueshou', '本座替他做了二十年的飯。要等到本座走了，他才肯寫這兩個字。'], ['player', '要追上去嗎？'], ['xueshou', '不追。本座現在知道了，他是那張嘴不會說話，跟本座一樣。'], ['narr', '他把紙條摺好收進懷裡，又小聲補了一句。灶上的水正滾著，你差一點沒聽見。'], ['xueshou', '……少掌櫃。好不好吃，你們每天都會跟本座說。本座聽得很清楚。']], reward: { attr: ['str', 4] } },
  ],
});
Object.assign(ROMANCE, {
  huiming: { famTag: '方外之交', family: [['narr', '慧明禪師把櫃檯上那只磨得發亮的舊缽捧過來，放在你面前。'], ['huiming', '這只缽跟了貧僧三十年，化過千家的飯。'], ['huiming', '出家人沒有家。可是這些日子，貧僧每次從外頭回來，總有人問一句「吃了沒」。貧僧到處掛單這麼多年，頭一回有人這樣問。'], ['huiming', '貧僧不能認親，也不能結義，那就叫「方外之交」吧。施主在紅塵裡面，貧僧在紅塵邊上，中間隔著一張飯桌。'], ['huiming', '往後施主要是累了，就來這張桌子坐坐。貧僧不講經，替施主盛一碗熱飯。'], ['narr', '慧明禪師成了你的方外之交。（那只舊缽又放回了櫃檯上）']] },
  xueshou: {
    ask: [['narr', '打烊以後，血手廚魔把你堵在灶房門口，臉色比平常還要難看。'], ['xueshou', '本座有話要說。你聽完要是敢笑，本座就……本座就再說一次。'], ['xueshou', '本座這雙手，江湖上人人都怕。只有你天天從本座手裡接碗，連眼皮都不抬一下。……本座每天都在等這個時候。'], ['xueshou', '本座想替你做一輩子的飯。這句話沒有別的意思，就是字面上的意思。你答不答應？']],
    yes: [['xueshou', '……好。很好。'], ['xueshou', '從今天起，誰敢讓你餓著，本座就讓他——吃到撐。'], ['narr', '他轉身回灶房，鍋鏟掉了兩次。']],
    no: [['xueshou', '……嗯。本座知道了。'], ['xueshou', '飯，本座會照樣做給你吃。本座說過「不會放過你」，意思是，你的三餐一頓都不會少。']],
  },
});
Object.assign(EPILOGUES, {
  huiming: '雲來客棧的菜單上，大概會多一道「留一塊」。點這道菜的人，筷子伸到最大的那一塊，說不定會拐個彎，夾進旁邊人的碗裡。',
  xueshou: '江湖上遲早會傳開，說魔教御廚被雲來客棧「扣下了」。往後的十二月初十，也許會有個戴斗笠的人冒著雪來吃一碗紅麴燒肉，走的時候在碗底壓一張紙條，上頭寫著「好吃」。',
});
Object.assign(EPI_TIERS, {
  huiming: { low: '開春以後，慧明禪師應該會背起行囊，繼續去雲遊。臨走以前，他大概會在灶上留一張方子，上面寫著「留一塊」。',
    mid: '慧明禪師想在後院搭一間小小的齋堂。到了初一、十五，鎮上的人說不定會捧著碗來排隊，等他的粥煮好。',
    high: '慧明禪師的素齋，往後大概會在桃溪鎮出名，也許連鄰縣的大寺都會派人來學。人家帶著紙筆來，他應該只會教一句：「先想好要給誰吃。」',
    family: '慧明禪師說他不去雲遊了。千家的飯他都吃過了，往後就守著客棧這張飯桌。桌子的另一頭，應該還是坐著他的方外之交。' },
  xueshou: { low: '說不定哪天清晨，血手廚魔會留下一罈紅麴，回總壇去。那天宗主吃完飯，也許會把筷子放下，頭一回說一個「好」字。',
    mid: '血手廚魔往後就是客棧的掌灶之一了。新來的客人看到他的手，大概會嚇一跳。老客人都知道：紅的那幾道，千萬別錯過。',
    love: '血手廚魔說，總壇他不回去了。他說話大概一輩子都改不過來，只有少掌櫃聽得懂。「你今晚別想走」，意思是湯還沒燉好，再等一下。' },
});

// ---------- 上門（第一次：踢館贏了的那天晚上；之後的周目：自己找來） ----------
const RIVAL29_AFF = 90;   // v30：上一輪好感到這個數字，勁敵下一輪才會自己回來
const RIVAL29_RECALL = {
  tiangu: [['narr', '夜裡有人敲門。門外站著一個提著銅鍋的姑娘，抬頭看看招牌，又低頭看看自己的腳。'], ['tiangu', '那個……我是要去渡口開鋪子的耶。走著走著，腳就自己拐到這裡來了。'], ['tiangu', '好奇怪喔，我明明沒來過這間客棧，怎麼會知道灶房在左邊？連糖罐放在第二層都知道！'], ['tiangu', '少掌櫃，我們……是不是在哪裡見過？我一看到你，就想往你嘴裡塞糖。'], ['player', '……歡迎回來。'], ['tiangu', '回來？嘻嘻，這兩個字聽起來好順耳喔。那我就不客氣了！'], ['narr', '甜姑又一次留在了雲來客棧。這一次，她不是因為輸了踢館才來的。']],
  hailao: [['narr', '半夜，有人把門板敲得震天響。門一開，一個大漢抱著一罈海酒站在那裡，拳頭還舉著，自己卻先愣住了。'], ['hailao', '怪了！老子的船是往南開的，一覺醒來，人怎麼站在這間客棧門口？'], ['hailao', '老子聽見有人喊「開飯了」。誰喊的？'], ['hailao', '少掌櫃，我沒見過你。可是不知道為什麼，我這雙拳頭一點都不想跟你打。'], ['player', '那就進來喝酒吧。'], ['hailao', '哈哈哈！老子等的就是這句話！船讓大副開走，老子不走了！'], ['narr', '海老大又一次留了下來。你問他為什麼，他抓抓後腦勺，只說這裡的床不會搖，躺上去卻比在海上還踏實。']],
  huiming: [['narr', '深夜，門外傳來木魚聲。你開門一看，一個和尚站在月光下，手裡托著一只空缽。'], ['huiming', '阿彌陀佛。貧僧本來要往北邊去，走到岔路口的時候，木魚自己響了起來。貧僧跟著木魚聲走，就走到了這裡。'], ['huiming', '說來奇怪。貧僧明明是第一次來到這裡，卻知道灶房的柴放在哪裡，還記得這裡有人會問貧僧一句話，只是想不起來是哪一句。'], ['huiming', '施主，貧僧相信凡事都有前因。可是貧僧什麼時候跟這裡結過緣，想破了頭也想不起來。'], ['player', '禪師，吃了沒？'], ['huiming', '……就是這一句。阿彌陀佛，貧僧還沒吃。'], ['narr', '慧明禪師又一次在雲來客棧住了下來。當天晚上，他那只空缽裡就盛滿了熱湯。']],
  xueshou: [['narr', '半夜，灶房裡有動靜。一個雙手通紅的人站在灶前，手裡捏著勺子，瞪著一口不是他的鍋。'], ['xueshou', '……本座為什麼會在這裡？'], ['xueshou', '本座明明在總壇的灶房裡做菜。可是一轉身，手裡的勺子就伸進了你這口鍋裡。'], ['xueshou', '有個聲音一直在叫本座。是鍋鏟刮鍋底的聲音。灶房可以這麼吵，本座二十年沒聽過了。'], ['xueshou', '你就是這裡的掌櫃？本座不認得你。可是本座一看到你，就想問你一句，今天的菜鹹不鹹？'], ['player', '剛剛好。'], ['xueshou', '哼。本座不走了。這句話沒有別的意思。'], ['narr', '血手廚魔又一次留了下來。他自己也不知道是誰把他叫來的，只說這裡的灶房很吵，他喜歡。']],
};
const RIVAL29_YES = {
  huiming: [['narr', '夜裡，慧明禪師托著空缽，規規矩矩站在門檻外，一步也沒有往裡踏。'], ['huiming', '阿彌陀佛。貧僧白天輸得心服口服。'], ['huiming', '貧僧做菜的時候，一心只想著做得像不像；施主想的，卻是這道菜要給誰吃。光是這一點，貧僧就差得遠了。'], ['huiming', '貧僧想在這裡掛單，借住幾晚，看看施主這口灶是怎麼燒的。按規矩，掛單不能超過三宿，施主不必為難。'], ['player', '禪師請進，站在門檻外頭吹風做什麼。想住多久都行。'], ['narr', '三個晚上過去了，誰也沒有提起要他走的事。從那以後，客棧每天清早都是被木魚聲敲醒的，連最愛賴床的夥計都沒有再遲到過。']],
  xueshou: [['narr', '夜深了，客棧大門無聲無息地開了。血手廚魔站在大堂中央，一雙手在月光下紅得發亮。你想也沒想，就抄起了門邊的雞毛撢子。'], ['xueshou', '把撢子放下。本座今晚是來取你們的東西，意思是來取經。'], ['narr', '他從懷裡抽出一疊寫得密密麻麻的紙，拍在櫃檯上。你們白天做的每一道菜都寫在上面，哪裡火太大、哪裡火太小，全都有註解。'], ['xueshou', '你們的身手，本座見識過了。你們招待客人的菜，本座也嚐過了。有三個地方，本座怎麼想都想不通。'], ['xueshou', '本座要留下來，直到想通為止。誰敢攔本座，本座就——做飯給他吃。'], ['player', '沒人攔你。灶房在左邊，請便。'], ['narr', '血手廚魔就這樣住了下來。魔教總壇派人來催過三次，每一次來的人都吃了他一桌菜，撐到要扶著牆才回得去。']],
};
Object.assign(LEGENDS, {
  huiming: { arrive: 0, rival: true, need: () => true, needText: '二周目起：料理踢館贏過慧明禪師的那天晚上', intro: [], yes: RIVAL29_YES.huiming,
    no: [['huiming', '阿彌陀佛，看來緣分還沒有到。'], ['narr', '（慧明禪師想再多看看這間客棧）']] },
  xueshou: { arrive: 0, rival: true, need: () => true, needText: '二周目起：戰鬥系踢館贏過血手廚魔的那天晚上', intro: [], yes: RIVAL29_YES.xueshou,
    no: [['xueshou', '本座改日再來。這不是威脅。'], ['narr', '（血手廚魔想再多看看這間客棧）']] },
});
if (typeof FIRST_TALK !== 'undefined') Object.assign(FIRST_TALK, {
  huiming: { market: '夜市的煙聞起來這麼香，也算是一種香火。貧僧多聞兩口，佛祖應該不會怪罪。', river: '河水不急，也流得到海裡。施主，燉湯也是同一個道理。', quarry: '這些石頭一千年都不說話，比貧僧還會打坐。', tomb: '阿彌陀佛。貧僧帶了素包子，見者有份。' },
  xueshou: { market: '這麼多攤子。本座要一家一家「收拾」過去。意思是每家都買一點。', river: '這條河的魚太瘦。本座看不上。', quarry: '這裡的岩鹽不錯。本座要帶一塊走。', tomb: '陰氣重的地方，醃東西入味。……本座是說醬菜。' },
});

// ---------- 好感度結局 ----------
Object.assign(HEART_ENDINGS, {
  huiming: { name: '留一塊',
    lines: [['narr', '十二月初十的雪夜，慧明禪師在大堂擺了一張長桌，桌上只有一道菜：一大盤素東坡肉。'], ['huiming', '諸位施主，吃這道菜只有一條規矩。'],
      ['huiming', '最大的那一塊，不可以自己吃。覺得今年誰最辛苦，就夾給誰。'], ['narr', '盤子在桌上傳了一圈又一圈。最大的那一塊從這個碗夾到那個碗，醬汁滴了一桌子，就是沒有人肯吃。'],
      ['huiming', '……就是這個味道。阿彌陀佛，貧僧找了三十年，原來要有人捨不得自己吃，才會有這個味道。'], ['narr', '那塊豆腐放到涼透了，還擺在桌子中央。誰敢伸筷子夾來自己吃，一桌人就把他瞪回去。']],
    fam: [['huiming', '施主，這一塊是貧僧留給你的。'], ['player', '禪師自己呢？'],
      ['huiming', '貧僧喝湯就好。當年也有一個人這樣，把大的留給貧僧，自己喝湯。現在輪到貧僧了。'], ['narr', '後來有人在櫃檯上的舊缽裡放了一塊糖，留給只喝湯的禪師。是誰放的，沒有人肯承認。']] },
  xueshou: { name: '字面上的意思',
    lines: [['narr', '十二月初十的雪夜，血手廚魔在灶房門口貼了一張告示，字跡殺氣騰騰：「今晚誰都別想走。」'], ['narr', '夥伴們誰也不敢先坐下，直到他端出第一道菜。'],
      ['xueshou', '看什麼。團圓飯一共十八道，本座一道一道上。沒吃完的人，本座不放他走。'], ['xueshou', '本座離開總壇那天，沒想過這輩子還聽得到有人說「好吃」。'],
      ['xueshou', '你們每天都說，說得本座耳朵都起繭了。今晚再說一次。'], ['narr', '那天晚上，每上一道菜，大堂裡就響起一次「好吃」，一共響了十八次。血手廚魔背過身去擦手，手早就擦乾了，他還是不肯回頭。']],
    love: [['xueshou', '少掌櫃。最後一道只有你有。'], ['player', '這是……一碗白粥？'],
      ['xueshou', '紅的，本座一樣都沒放。這雙手也做得出不嚇人的東西。你看清楚了。'], ['xueshou', '你要是敢剩下一口，本座就——明天再煮一碗。後天也煮。煮一輩子。'],
      ['player', '那我每天都剩一口。'], ['narr', '他張著嘴，狠話還沒說出來，自己就先笑出了聲。他平常難得笑一次，笑得很難聽，連灶房的貓都嚇跑了。']] },
});
for (const cid of RIVAL29_NEW) {
  const H = HEART_ENDINGS[cid];
  const e = { id: 'h_' + cid, cat: 'heart', cid, name: H.name, icon: '♥', desc: '',
    hint: `${COMPANIONS[cid].name}（二周目起，${RIVALS.find(r => r.id === cid).kind}贏過之後加入）在客棧，好感 ${END_HEART_AFF} 以上迎來年底`,
    cond: () => !!(G.companions[cid] && G.companions[cid].aff >= END_HEART_AFF),
    lines: (r) => [...H.lines, ...(r && r.love && H.love ? H.love : []), ...(r && r.fam && H.fam ? H.fam : [])].map(l => [...l]) };
  ENDINGS.push(e); ENDING[e.id] = e;
}
// 「不打不相識」仍然只看甜姑與海老大
if (ENDING.rivals) ENDING.rivals.cond = () => !!(G.companions.tiangu && G.companions.hailao);

// ---------- 稀有度、職責、能力、專屬道具、專屬支線 ----------
if (typeof MATE_RARITY !== 'undefined') Object.assign(MATE_RARITY, { huiming: 'epic', xueshou: 'epic' });
if (typeof MATE_ROLE !== 'undefined') Object.assign(MATE_ROLE, { huiming: '素齋', xueshou: '血煞掌' });
if (typeof STAT_RAW !== 'undefined') {
  //            武   靈   防   矯   迅   洞 ｜ 廚   口   身   體   藝
  STAT_RAW.huiming = [240, 620, 420, 300, 300, 640, 940, 760, 420, 360, 500];
  STAT_RAW.xueshou = [880, 380, 820, 400, 460, 560, 760, 160, 440, 620, 220];
  if (typeof Caps !== 'undefined' && Caps.table) for (const id of RIVAL29_NEW) Caps.table(id);
}
if (typeof SIGNATURE !== 'undefined') Object.assign(SIGNATURE, {
  huiming: { name: '千家舊缽', tier: 4, icon: 'sig_bell', cook: 8, charm: 5, ling: 60, lore: '化過千家飯的缽。現在只盛一家的湯。' },
  xueshou: { name: '碗底的字條', tier: 4, icon: 'sig_box', wu: 120, def: 110, cook: 4, lore: '「好吃。」等了二十年的兩個字，貼在灶頭上。' },
});
if (typeof MATE_QUESTS !== 'undefined') Object.assign(MATE_QUESTS, {
  huiming: {
    title: '留一塊', teaser: '他做了三十年的素肉，卻早就忘了真的肉是什麼味道。',
    start: { aff: 40 },
    steps: [
      { hint: '每做完一道仿葷的菜，他都要問人一句話', aff: 40,
        lines: [['narr', '慧明禪師端著一盤素鱔絲，很認真地一桌一桌問客人：「施主，像嗎？」問到第七桌，有一對小夫妻正在吃麵，被他問得把碗裡的麵翻來翻去，還以為自己點錯了菜。他這才雙手合十，回到灶房。'], ['huiming', '貧僧八歲就進了寺門，三十年沒有沾過葷腥。肉是什麼味道，貧僧早就忘了。'], ['huiming', '做得像不像，貧僧自己不知道，只能去問別人。這一問就問了三十年。'], ['huiming', '施主說說看，一個廚子連自己的菜做得對不對都不知道，算不算一種報應？'],
        ['player', '禪師問了七桌，盤子都是空的。我看不像報應。'], ['huiming', '哈哈哈。施主這麼一說，貧僧今晚可以睡個好覺了。']],
        reward: { aff: 4 } },
      { hint: '他想把最難仿的那道菜，從頭再做一次', aff: 55, need: { item: { tofu: 4, mushroom: 4 } },
        lines: [['narr', '慧明禪師把豆腐壓了一夜，炸了三遍，再用香菇汁小火煨透。出鍋的時候，皮和肉一層一層的，顏色和紋理都和東坡肉一模一樣。'], ['huiming', '這是先父的拿手菜。他是屠戶，貧僧是和尚。父子兩個人隔著一道戒律，做的卻是同一道菜。'], ['huiming', '鬧饑荒那年，他把家裡最後一塊肉燒給了貧僧，就是這道東坡肉。那是貧僧這輩子最後一口葷。'], ['player', '原來禪師一直在找的，就是那個味道。'], ['huiming', '貧僧找了三十年，做得像的有不少，做對的一道也沒有。'], ['huiming', '說出來不怕施主笑話，貧僧其實很怕。怕哪一天真的做對了，貧僧自己卻認不出來。'], ['narr', '他把那盤素肉分給了全客棧的人，自己一口也沒留。大家都說好吃，就是沒有人能告訴他，做得對不對。']],
        reward: { aff: 6, attr: ['cook', 3] } },
      { hint: '他想回一趟俗家的舊屋', aff: 70,
        lines: [['narr', '打烊以後，慧明禪師一個人出了門，要回俗家的舊屋看一看。'],
          ['narr', '到了半夜，他還沒有回來，你也還在大堂裡等。後來，大門被人輕輕推開了。'],
          ['narr', '慧明禪師回來的時候，僧袍下襬全是泥，手裡捧著一只缺了口的粗碗。'],
          ['player', '禪師，舊屋還在嗎？怎麼弄得一身都是泥？'],
          ['huiming', '舊屋早就塌了。貧僧在原本是灶台的地方挖了半天，挖到指甲縫裡全是土，只挖出這一只碗。'], ['huiming', '貧僧捧著它坐在那裡，忽然想起一件事。那天先父把肉夾給我的時候，還說了一句話。'], ['huiming', '他說：「大的給{你}。」……貧僧在灶上找了三十年，找的都是那塊肉的味道，卻把這句話給忘了。'], ['huiming', '他自己也餓著肚子，碗裡就只有湯。這麼要緊的一句話，我怎麼會忘了呢。……施主，貧僧心裡很難受。'],
          ['narr', '碗是空的。他低頭看著碗底，好像那塊肉還在裡面。'], ['player', '他把那塊肉給{你}，就是要{你}好好長大。{你}長大了，還煮飯給這麼多人吃，他不會怪{你}的。'],
          ['narr', '他把粗碗洗乾淨，放在灶房的架子上，和客棧的碗擺在一起。'], ['huiming', '往後，貧僧不問「像不像」了。那塊肉為什麼那麼好吃，貧僧已經知道了。']],
        reward: { aff: 8, rep: 60, attr: ['cook', 4] } },
    ],
    backstory: [
      '慧明禪師俗家姓屠，父親是鎮上的屠戶。七歲那年大饑荒，父親把家裡最後一塊肉燒給了他。隔年父親生病過世，他就被送進了寺裡。',
      '他在寺裡學的是齋菜，心裡記的卻是那塊肉。三十年來，他用素菜仿葷菜，練到誰都嚐不出來。可是守戒的人一口真肉也不能吃，自己到底做得像不像，他沒有辦法知道。',
      '他四處找人切磋，嘴上說是比廚藝，心裡其實是想找一個人告訴他，那個味道到底對不對。',
    ],
  },
  xueshou: {
    title: '字面上的意思', teaser: '他放的那些狠話，沒有一句是你想的那個意思。',
    start: { aff: 40 },
    steps: [
      { hint: '他一開口，新來的客人就嚇得往門外跑', aff: 40,
        lines: [['narr', '一位客人說菜太淡。血手廚魔提著鍋鏟走到桌邊，低聲說：「{你}今天別想走出這扇門。」客人嚇得當場翻窗跑了，掉了一隻鞋子也不敢回來撿。'], ['xueshou', '本座的意思是，本座重做一道給他，他吃滿意了再走。'], ['xueshou', '在總壇的時候，本座說什麼都沒有人敢回話。日子一久，本座忘了話該怎麼說，別人聽了才不會怕。'], ['xueshou', '江湖上都說，嫌本座的菜不好吃的人，全都回不去了。哼。那些人是吃得太撐，在總壇的客房裡躺了三天。'],
        ['player', '下次先把鍋鏟放下。第一句就說「我幫你重做一道」，其他的後面再說。'],
        ['xueshou', '本座記下了。下次本座空著手過去，輕聲細語地跟他們說，別想走。'],
        ['player', '後半句也省了吧。']],
        reward: { aff: 4 } },
      { hint: '他想做一道「不嚇人」的菜', aff: 55, need: { item: { rice: 4, chicken: 3 } },
        lines: [['narr', '血手廚魔熬了一鍋雞粥，雪白的，一點紅都沒有。他用那雙通紅的大手端著一碗粥，往大堂中央一站。滿堂的客人都以為粥裡下了無色無味的毒，沒有一個人敢接。'], ['xueshou', '本座的菜向來是紅的，紅麴、辣椒、甜菜根，什麼夠紅就放什麼。紅的夠狠，吃過的人才記得住。'], ['xueshou', '那個翻窗跑掉的客人，一定不記得本座的菜是什麼味道。他記住了本座的手。'], ['xueshou', '……今天這一碗，本座一點紅的都沒有放。他們還是不敢接。'], ['player', '給我，我嚐嚐。……很好吃。就是有點燙。'], ['xueshou', '……燙？本座這就去重做——'], ['player', '不用重做。吹一吹就好了。'], ['narr', '他站在原地，低頭看看那碗粥，鼓起腮幫子，很小心地吹了一口。'], ['xueshou', '……吹好了。再吃一口，吃完說實話。']],
        reward: { aff: 6, attr: ['cook', 3] } },
      { hint: '總壇派了人來，說宗主要請他回去', aff: 70,
        lines: [['narr', '兩個黑衣人站在客棧門口，說宗主三天沒有吃東西了。除了血手廚魔做的菜，別人端什麼上去，他都原封不動退回來。'], ['xueshou', '本座不回去。……這樣吧，本座做一桌，你們帶走。'], ['narr', '他做到半夜。十二道菜裝了三層食盒，最上面一層放的是那碗雪白的雞粥。做完的時候，灶裡的火都快滅了。'], ['xueshou', '替本座帶一句話給宗主。「好不好吃，要說一聲。不說的話，下次就沒有了。」'],
          ['narr', '黑衣人走後，他還杵在門口。'],
          ['narr', '巷子裡早沒了人影。'], ['xueshou', '三天沒有吃東西。……以前二十年，他一頓都沒有漏掉過。'],
          ['xueshou', '別的菜涼了都還可以吃。只有那碗粥，涼了就不好喝了。'],
          ['player', '宗主要是嫌粥涼了，就得自己開口說。這不就是{你}一直在等的嗎？'],
          ['xueshou', '少掌櫃，本座剛才要他們帶的那句話，算不算威脅？'], ['player', '算。不過是好的那種。'],
          ['xueshou', '……那就好。本座再站一會兒。'], ['player', '好。早上的粥換我來煮。煮得好不好吃，{你}也要說一聲。']],
        reward: { aff: 8, rep: 60, attr: ['str', 4] } },
    ],
    backstory: [
      '血手廚魔本名洪麴，從小就被賣進魔教總壇的伙房。他一雙手長年跟紅麴、辣椒和甜菜根打交道，染得終年通紅。教裡的人都說那是殺人染的，他懶得解釋。',
      '他替宗主做了二十年的飯。宗主每一頓都吃完，卻從來不說一句話。總壇的人都怕他，更沒有人敢說他的菜好不好吃。七千多頓飯做下來，他一句評語都沒聽過。',
      '後來他開始到處踢館，放狠話、下戰書。說到底，他只是想找一個不怕他的人，對他的菜說一句真話，說好吃、說難吃都可以。',
    ],
  },
});
if (typeof CHAT_MORE !== 'undefined') Object.assign(CHAT_MORE, {
  huiming: ['今日齋湯賣了八十碗。貧僧一碗也沒問「像不像」。', '那位血手施主，看起來殺氣很重，切菜的時候心卻很靜。真是難得。', '甜姑施主往貧僧的粥裡加了三勺糖。阿彌陀佛，貧僧喝完了。', '阿蓮姑娘問貧僧要不要嚐一口肉。貧僧說，聞過了就算嚐過了。', '施主，木魚借你敲一敲？煩的時候敲三下，比嘆氣管用。'],
  xueshou: ['今天有個孩子拉著本座的手，問是不是塗了胭脂。本座說是。他說好看。', '那個和尚做的素肉，本座嚐過了。……很像肉。這個「像」字本座沒說出口，他不想聽這個字了。', '海老大說本座的辣「還行」。本座明天要讓他知道什麼叫「不行」。', '本座今天一句狠話都沒說。客人反而更怕了。為什麼？', '灶頭那張字條誰敢碰，本座就——請他吃飯，吃到他說出是誰指使的。'],
});
if (typeof MQ26_STEPS !== 'undefined') Object.assign(MQ26_STEPS, {
  huiming: [
    { hint: '他想煮一鍋給全鎮喝的粥', aff: 80, need: { item: { rice: 8, redbean: 4 } }, reward: { aff: 4 }, lines: [
      ['huiming', '八斤米，外加四斤紅豆。貧僧這一回化緣，化到自家掌櫃頭上來了。阿彌陀佛，這叫肥水不流外人田……啊，失言，這叫廣結善緣。'],
      ['narr', '那鍋粥一直分到半夜。每一個來喝粥的人，他都多舀了半勺。'],
      ['huiming', '多舀的那半勺，是貧僧替先父給的。'],
      ['huiming', '他那個人，自己只喝湯，也要往別人碗裡多添一點。貧僧今晚一勺一勺舀到現在，才知道他那時候心裡是高興的。'], ['player', '鍋底還有一碗，我替{你}留的。也多舀了半勺。'], ['huiming', '……多謝施主。貧僧替別人添了一個晚上，倒沒想過會有人替貧僧留一碗。']] },
    { hint: '等這間客棧的名聲，傳到千家萬戶（客棧 5 級）', aff: 90, cond: () => G.innLevel >= 5, reward: { aff: 6, attr: ['cook', 3] }, lines: [
      ['narr', '南來北往的客人，都說雲來客棧是「天下名樓」。這天打烊以後，慧明禪師把那只化了三十年緣的舊缽擦乾淨，放在了櫃檯上。'],
      ['huiming', '這三十年，貧僧一家一家去敲門，千家的飯都吃過了。'],
      ['huiming', '現在遠方的客人都走到這裡來吃飯，往後貧僧就不出門化緣了。這只缽，就留在客棧裡盛湯吧。']] }],
  xueshou: [
    { hint: '他要再備一桌菜，送回總壇', aff: 80, need: { money: 600, item: { chicken: 4 } }, reward: { aff: 4 }, lines: [
      ['xueshou', '六百文、四隻雞。本座會還，而且是加倍奉還。……少掌櫃，你別退後啊。意思是還你一千二百文和八隻雞，沒有要把你劈成兩半。'],
      ['narr', '食盒送出去的第七天，總壇送回來一只空碗，碗底壓著一張字條。'],
      ['xueshou', '……「好吃。」']],
      // 宗主已經親自來過（羈絆三）
      alt: [{ when: () => Story.bonds('xueshou') >= 3, lines: [
        ['xueshou', '六百文、四隻雞。本座會還，而且是加倍奉還。……少掌櫃，你別退後啊。意思是還你一千二百文和八隻雞，沒有要把你劈成兩半。'],
        ['narr', '食盒送出去的第七天，總壇送回來一只空碗，碗底又壓著一張字條。'],
        ['xueshou', '……「還是好吃。」'],
        ['xueshou', '比上次多了兩個字。照這樣寫下去，再過幾年，他就會寫一整句了。']] }] },
    { hint: '跟他並肩打過足夠多的硬仗（累計擊退 300 隻妖物）', aff: 90, cond: () => ((G.stats && G.stats.kills) || 0) >= 300, reward: { aff: 6, attr: ['wu', 30] }, lines: [
      ['xueshou', '本座數過了。這間客棧的人打倒的妖物，已經有三百隻了。'],
      ['xueshou', '以前在總壇，只要本座一出手，旁邊的人都會退開三丈。'],
      ['xueshou', '你們倒好，不但不退，還有人對著本座喊，叫本座「別把菜湯濺到妖物臉上」。沒有一個人怕本座這雙血手。'],
      ['narr', '他把那張字條從懷裡拿出來，用掌心把摺痕抹平，端端正正貼在了灶頭上。'],
      ['xueshou', '就貼在這裡。本座不藏了，誰想看就看。']] }],
});
if (typeof MQ27_TASKS !== 'undefined') Object.assign(MQ27_TASKS, {
  huiming: { 2: { type: 'sell', cat: '湯羹', n: 25, text: '動身之前，他想先把齋湯送到夠多客人的碗裡' } },
  xueshou: { 2: { type: 'hunt', n: 8, text: '巷口有人在盯著：帶他夜探，看看是誰' } },
});
// 2026-12-24：story-02 接步驟、掛任務的時候這兩位還沒登記，兩個人的支線一直停在第三步、第三步的任務也沒有寫在提示裡。這裡再接一次
if (typeof MQ26 !== 'undefined') MQ26.addSteps();
if (typeof MQTask !== 'undefined') MQTask.addHints();

// ---------- 四位替補的踢館對手 ----------
const RIVAL29_SUBS = {
  2: { name: '蜜三刀', title: '糖畫挑子', look: { skin: '#efc39f', hair: '#4a3a2a', style: ['topknot'], acc: '#e0b040', cloth: '#b08a40', clothS: '#8a6a30', accent: '#fff0c0', pants: '#5a4a30' },
    intro: '渡口的糖水鋪關了門，街坊都說老闆娘是被你們拐走的。在下蜜三刀，靠一手糖畫走遍四方！今天就替渡口的街坊來討個公道！',
    winLine: '甜，可是一點都不膩，是在下輸了。這張方子本來就是甜姑留下來的，現在物歸原主。', loseLine: '糖要趁熱畫，菜也要趁熱上。你們慢了一步。' },
  6: { name: '一粒', title: '找師父的小沙彌', look: { skin: '#f3cba8', hair: '#f3cba8', style: ['bald'], cloth: '#c8b070', clothS: '#a89050', accent: '#8a2a2a', pants: '#5a4a30' },
    intro: '阿、阿彌陀佛！小僧一粒，是慧明師父的徒弟。師父說下山三天就會回去，可是現在已經三個月了！一定是你們用好吃的把師父騙走的！小僧要用師父教的齋菜，把師父贏回去！',
    winLine: '嗚……好好吃。難怪師父不回來了。這張方子是師父留在寺裡的，還、還給你們……小僧可以也留下來吃晚飯嗎？', loseLine: '小僧贏了！師父——咦，師父怎麼不在？' },
  7: { name: '浪七娘', title: '逐浪號船主', look: { skin: '#c8926a', hair: '#1a1a2a', style: ['long', 'headband'], acc: '#c83a2a', cloth: '#2a5a6a', clothS: '#1a3a4a', accent: '#f0e0b0', pants: '#2a2a3a' },
    intro: '東海的人都在傳，破浪號的船老大上了岸就不回來了。我浪七娘跟他爭了十年碼頭，倒要看看，是什麼地方拴得住那頭蠻牛！',
    winLine: '……行。你們有這種身手，難怪拴得住他。這張方子是我在碼頭上贏來的，歸你們了。', loseLine: '就這點本事？那頭蠻牛真是越活越回去了！',
    fight: { aura: '#30b0a0',
      mi: { name: '雙槳連環', tip: '兩支短槳輪流出手，每回合會攻擊兩次。' },
      talk: { enc: ['讓我看看岸上人的本事！', '逐浪號的人，從不走回頭路！'], hurt: ['有意思！'], low: ['呵……你們比東海的暗流還難纏。'], charge: ['雙槳——破浪！'], stun: ['嘖，纏得比海草還緊！'], die: ['好，我認了！'] } },
    partners: {
      tiemao: { name: '石墩', title: '逐浪號舵手', tip: '擋在船主身前的舵手，皮粗肉厚，刀劍拳腳很難打傷。', enter: '石墩：「船主，前面有我擋著。」', down: '石墩一屁股坐在地上：「……船主，擋不住了。」' },
      haiyan: { name: '飛魚', title: '逐浪號瞭望手', tip: '在桅杆上長大的瞭望手，身手很輕，攻擊常常會被閃開。', enter: '飛魚：「嘿，看得見我嗎？」', down: '飛魚從半空摔了下來：「哎喲！」' } } },
  10: { name: '剔骨娘', title: '魔教刑堂主', look: { skin: '#f0e4e0', hair: '#e8e8f0', style: ['long'], acc: '#8a1a3a', cloth: '#3a2a4a', clothS: '#2a1a3a', accent: '#e0e0f0', pants: '#1a1a2a' },
    intro: '宗主三個月沒有吃過一頓像樣的飯，人都瘦了一圈。奴家奉命來請御廚回去。他要是不肯走，奴家只好先把留住他的人，骨頭一根一根拆下來看看。',
    winLine: '……罷了。連那個啞巴廚子都肯在這裡開口說話，這個地方，奴家是拆不動了。這張方子，就當是替宗主賞給你們的。', loseLine: '就憑這樣，也想留住玄冥宗的人？奴家的刀都還沒拿穩呢。',
    fight: { aura: '#c0c0e0',
      mi: { name: '白骨罡氣', tip: '身上罩著一層慘白的罡氣，刀劍拳腳很難打穿。罡氣被打散後，過幾回合會重新凝聚。',
        brk: '，白骨罡氣被打散了', re: '慘白的罡氣重新凝聚，%s又罩上了護體！' },
      talk: { enc: ['讓奴家看看，你們的骨頭有幾兩重。', '放心，奴家下刀很準。'], hurt: ['哎呀，會疼呢。'], low: ['呵……有幾根硬骨頭。'], charge: ['剔骨——三十六刀！'], stun: ['這點把戲困不住奴家多久。'], die: ['好，奴家認輸。人，你們留著吧。'] } },
    partners: {
      xuegu: { enter: '血鼓使：「咚——咚——為刑堂主助威！」' } } },
};

const Rival29 = {
  n() { try { return typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : ((G && G.cycle) || 1); } catch (e) { return 1; } },
  // 以前的周目加入過，而且上一輪結束時好感夠高
  met(id) {
    try {
      if (typeof G === 'undefined' || !G || Rival29.n() < 2) return false;
      const C = (typeof Cycle !== 'undefined' && Cycle.carry && Cycle.carry()) || {};
      // v30：上一輪結束時好感要有 90 以上才會自己回來；否則照舊當對手
      const ever = (C.met || []).includes(id) || (C.rivalEver || []).includes(id);
      return ever && ((C.rivalAff || {})[id] || 0) >= RIVAL29_AFF;
    } catch (e) { return false; }
  },
  // 這個月的踢館換人了嗎
  subOn(m) { const r = RIVALS.find(x => x.m === m); return !!(r && RIVAL29_SUBS[m] && Rival29.met(r.id)); },
  // 一、二月的哪一天上門（每一輪不同；兩個人不同天）
  day(id) {
    G.rivalRecall = G.rivalRecall || {};
    if (G.rivalRecall[id] == null) {
      const used = Object.values(G.rivalRecall);
      let d = 0;
      for (let k = 0; k < 40; k++) { d = 3 + Math.floor(Math.random() * 16); if (!used.includes(d)) break; }   // 第 4～19 天（一月初四～二月初九）
      G.rivalRecall[id] = d;
    }
    return G.rivalRecall[id];
  },
  recalled(id) { return !!(G && G.rivalRecalled && G.rivalRecalled[id]); },
};

// ---------- 第一輪的六月、十月：換成別人上門（作者 2027-01-01「血手廚魔跟慧明禪師只出現在二周目跟之後」） ----------
// ・六月是船菜阮三娘、十月是雁門老校尉程鐵衣，強弱、獎勵和招式的種類跟原本那一格一樣，只換人、換台詞
// ・跟四位替補一樣有強弱兩版（Duel31.cast 先看這裡的 cast）；這個月已經跟原本那位比過的舊存檔照原本的（G.first245 記著換過人的月份）
const First245 = {
  T: {
    6: { name: '阮三娘', title: '荷塘船菜', look: { skin: '#e6b88e', hair: '#2b2230', style: ['bun', 'kerchief'], acc: '#e88aa8', cloth: '#4a8a78', clothS: '#346456', accent: '#f4dce0', pants: '#2e4a50' },
      team: ['阮三娘', '撐船的大妞', '挖藕的二妞'],
      intro: '我叫阮三娘。每年荷花一開，我的船就順著水下來做生意。今年船到了桃溪，客人全下船去吃你們的菜，吃飽了才回船上。這口氣，我可嚥不下去。',
      winLine: '難怪他們不回船上吃飯。這張方子給你們。這道湯煮好了，碗底有幾條花紋都看得見。',
      loseLine: '客人我帶走了。吃慣了水上的東西，他們還是會回來的。',
      cast: {
        low: { same: true,
          pre: [
            ['narr', '六月雨下得少，溪水淺了。一條賣船菜的烏篷船擱在桃溪的淺灘上，動也動不了。'],
            ['narr', '船主阮三娘索性捲起褲腳上了岸，跟街坊打聽哪裡有灶可以借。街坊指了指雲來客棧。'],
            ['narr', '她站在灶房門口看了一會兒，把手上的一束蓮蓬往桌上一放：「水要到明天才漲。反正閒著，我們來比一場。」'],
            ['player', '灶可以借。可是比輸的人，要留下來洗鍋子喔。'],
          ],
          intro: '我叫阮三娘，在荷塘上賣了二十年的船菜。船上那口灶只有臉盆那麼大，你們這一口，我一進門就羨慕了。來，比比看。',
          winLine: '輸給一間不靠水的客棧，大妞會笑我一整個夏天。……方子拿去，是我娘留下來的。鍋子我也會洗乾淨。',
          loseLine: '灶大沒有用，要看鍋子裡的東西新不新鮮。明天水一漲我就走了，你們慢慢練。' },
        high: { same: true,
          pre: [
            ['narr', '雲來客棧的名聲，順著水路一直傳下去。荷塘兩岸的船家靠了岸，第一件事就是問客棧怎麼走。'],
            ['narr', '阮三娘今年沒有出去做生意。她在荷塘裡待了整整一個月，天還沒亮就起來收荷葉上的露水。'],
            ['narr', '這一天，她挑著兩擔還帶著水氣的蓮蓬和蓮藕進門，身後跟著兩個曬得黑黑的姑娘：「今年第一批荷塘貨，本來要留給老客人的。今天全部拿來跟你們比。」'],
          ],
          intro: '我叫阮三娘。荷塘邊的人都說，水上吃飯找我，岸上吃飯找你們。今天就來分一分，哪一邊比較好吃。',
          winLine: '岸上贏了。回去我得把船上那口灶重新砌過。方子收好，用的水要乾淨，別的都好說。',
          loseLine: '還是水上的比較好吃。想學的話，明年荷花開的時候，到我船上來。' },
      } },
    10: { name: '程鐵衣', title: '雁門老校尉', look: { skin: '#d0a07a', hair: '#9a948c', style: ['topknot', 'beard'], acc: '#8a6a3a', cloth: '#5a6068', clothS: '#3e444c', accent: '#c8a050', pants: '#34302c' },
      intro: '老夫程鐵衣，在雁門守了三十年的關，腿傷了才退下來。每年入冬以前，關上都要補一批人。聽說這間客棧的人夜裡敢往山裡走，來，讓老夫掂掂你們的斤兩。',
      winLine: '好！這塊木牌你們拿著，雁門的門隨時給你們開。……放心，不是要你們去守關，是請你們去喝酒。方子和這口爐子也留下，風再大都點得著。',
      loseLine: '這樣的身手，在雁門得先去餵馬。別灰心，老夫當年也是從餵馬開始的。',
      fight: { aura: '#c8b890',
        mi: { name: '三十年鐵甲', tip: '身上穿著一副跟了他三十年的鐵甲，刀劍拳腳很難打穿。甲帶被打鬆以後，過幾回合他會重新勒緊。',
          brk: '，鐵甲的甲帶被打鬆了', re: '%s把甲帶重新勒緊，又是一身鐵甲！', st: (b) => (b.broken ? '甲帶鬆了！' : '鐵甲護身') },
        talk: {
          enc: ['先說好，哪裡受傷就喊出來。在關上，硬撐的人最先倒。', '別看老夫腿不好，站著不動就夠了。', '這副鐵甲比你們年紀還大，儘管敲！'],
          hurt: ['這一下，夠格站城牆了。', '甲片響了一聲，不錯。', '再用力一點，老夫在關上挨的可是石頭！'], low: ['老夫這條腿，今天又開始痛了。……再來。', '（喘了一口氣，把背挺直了）', '關還沒破，人就不能退。'],
          charge: ['擂鼓！全隊往前——', '擋在前面的，腳步站穩了！'], stun: ['守了三十年的門，今天倒是自己被關在門外了。'],
          evade: ['退半步，不丟臉。', '這種箭，老夫一天要躲三百支。'], ko: ['躺著別動，大夫就在旁邊。', '拿個包袱給他墊著，地上涼。'], die: ['好，好。收兵！'],
        } },
      partners: {
        xuegu: { name: '卜叔', title: '雁門老鼓手', look: { skin: '#d8a888', hair: '#c8c2b8', style: ['topknot', 'beard'], acc: '#8a5a2a', cloth: '#6a5a4a', clothS: '#4c4034', accent: '#d0a050', pants: '#2e2822' },
          tip: '腰間掛著一面舊戰鼓。只要鼓聲不停，他們出手就一回合比一回合重。', enter: '卜叔：「咚、咚、咚——老校尉，這張鼓皮我昨天才換的！」', down: '卜叔的鼓槌斷了一支，抱著鼓坐到旁邊去了。' },
        shiqi: { name: '宋三針', base31: '宋三針', title: '雁門軍醫', look: { skin: '#f0d0b0', hair: '#3a3038', style: ['bun'], acc: '#d8d8e0', cloth: '#a8b0a0', clothS: '#808a78', accent: '#e8e8dc', pants: '#4a4a44' },
          tip: '誰的招式出得最勤，她就盯著誰。被她的針扎一下，丹田裡的真氣就少了一截。', enter: '宋三針：「別怕，扎三針就好。只是等一下會提不起勁。」', down: '宋三針把針一根一根收回布包：「……我得先替自己扎一針。」' } },
      cast: {
        low: { same: true,
          pre: [
            ['narr', '一輛舊馬車停在客棧門口，車上坐著三個老兵。領頭的程鐵衣在雁門守了三十年的關，今年退了下來，正要回老家。'],
            ['narr', '他下車要水喝，看到後院有人在練拳，水也不喝了，站在旁邊看了好一會兒。'],
            ['narr', '他把身上的鐵甲拍得匡噹響：「老夫退下來三個月，手腳都快生鏽了。各位陪老夫活動活動，茶錢加倍。」'],
            ['player', '茶錢照舊就好。老人家，您的腿上有傷，真的要打嗎？'],
          ],
          intro: '腿是傷了，槍可沒有傷。老夫程鐵衣，請指教！',
          winLine: '好！這一身汗，出得舒服。方子和爐子留給你們，老夫回老家，用不著燒這麼大的火了。',
          loseLine: '底子不差，就是太急。在關上，急的人最先掛彩。',
          talk: { enc: ['來，讓老夫的骨頭也響一響！', '先說好，打完要給老夫留碗熱茶。'], hurt: ['哈，這一下把鐵鏽都震掉了！'], low: ['三個月沒練，喘成這樣，像什麼話。'], charge: ['看槍！腳下別亂！'], stun: ['嘿，老夫自己站住不動，可不算你們贏。'], die: ['服了。……扶老夫一把，腿麻了。'] } },
        high: { same: true,
          pre: [
            ['narr', '雲來客棧的名聲，連雁門關上的守軍都聽說了。他們輪休的時候圍著火堆聊天，聊的就是這裡的人怎麼打妖物。'],
            ['narr', '退下來的老校尉程鐵衣不相信。他穿上收在箱子裡的鐵甲，帶著老鼓手和軍醫，騎了二十天的馬，趕到桃溪鎮來。'],
            ['narr', '他在前院站定，先把每個人的手看了一遍，看到有繭的就點一下頭：「傳聞老夫聽多了。是真是假，打過才曉得。」'],
          ],
          intro: '雁門老校尉，程鐵衣。老夫要親眼看看，關上那些小子到底有沒有吹牛。',
          winLine: '他們沒有吹牛。老夫回去，每個人請一碗酒。方子和爐子收下，都是關上用慣的好東西。',
          loseLine: '那些小子果然在吹牛。……算了，能讓他們在關上笑一個晚上，也是功勞。',
          talk: { enc: ['二十天的路，老夫可不是來喝茶的。', '老夫的槍，只跟站得住的人打。'], hurt: ['好！這才像傳聞裡的人！'], low: ['三十年了，沒幾個人能讓老夫退到這裡。'], charge: ['鼓再快一點！老夫要衝了！'], stun: ['好手法。雁門的絆馬索，也就是這樣了。'], die: ['好啊……那些小子，說的都是真的。'] } },
      } },
  },
  on(m) {
    const S = First245.T[m];
    if (!S || typeof G === 'undefined' || !G || !G.duelResults || Rival29.n() >= 2) return false;
    return G.duelResults[m] == null || !!(G.first245 && G.first245[m]);
  },
  cast(m) { return First245.on(m) ? First245.T[m].cast : null; },
};

// 替補對手：把 CHALLENGERS 的那一格換成「看情況」的
(function () {
  for (const mk in RIVAL29_SUBS) {
    const m = +mk, i = m - 1, orig = CHALLENGERS[i], S = RIVAL29_SUBS[m];
    const sub = Object.assign({}, orig, { name: S.name, title: S.title, look: S.look, intro: S.intro, winLine: S.winLine, loseLine: S.loseLine, _sub29: true });
    if (orig.fight) { sub.fight = Object.assign({}, orig.fight, S.fight || {}); if (S.fight && S.fight.mi) sub.fight.mi = Object.assign({}, orig.fight.mi, S.fight.mi); }
    S.ch = sub; S.orig = orig;
    // v245：第一輪的六月、十月是另外兩個人（First245）
    const F = First245.T[m], first = F && Object.assign({}, orig, { name: F.name, title: F.title, look: F.look, intro: F.intro, winLine: F.winLine, loseLine: F.loseLine });
    if (F && F.team) first.team = F.team;
    if (F && orig.fight) first.fight = Object.assign({}, orig.fight, F.fight);
    Object.defineProperty(CHALLENGERS, i, { configurable: true, enumerable: true, get() { return F && First245.on(m) ? first : Rival29.subOn(m) ? sub : orig; }, set() { } });
  }
  // 比武的同伴也跟著換
  if (typeof Arena !== 'undefined' && Arena.partners) {
    const p0 = Layers.below('Arena.partners', 'v29rivals', Arena);
    Layers.add('Arena.partners', 'v29rivals', function (m = Arena.m) {
      const out = p0.apply(this, arguments);
      const S = First245.on(m) ? First245.T[m] : Rival29.subOn(m) ? RIVAL29_SUBS[m] : null;
      if (!S || !S.partners) return out;
      return out.map(p => S.partners[p.key] ? Object.assign({}, p, S.partners[p.key]) : p);
    }, Arena);
  }
})();

// 上門的邏輯
(function () {
  const c0 = Layers.below('Rivals.check', 'v29rivals', Rivals);
  Layers.add('Rivals.check', 'v29rivals', function () {
    if (typeof G === 'undefined' || !G || !G.duelResults) return [];
    G.rivalCame = G.rivalCame || {}; G.visitors = G.visitors || [];
    const came = [], mask = [];
    for (const r of RIVALS) {
      if (G.companions[r.id] || G.rivalCame[r.id] != null) continue;
      if (Rival29.met(r.id)) {
        // 以前加入過：不看踢館，時候到了自己來
        if (G.day >= Rival29.day(r.id)) {
          G.rivalCame[r.id] = G.day;
          G.rivalRecalled = G.rivalRecalled || {}; G.rivalRecalled[r.id] = true;
          if (!G.visitors.some(v => v.id === r.id)) G.visitors.push({ id: r.id, since: G.day, rival: true, recall: true });
          came.push(r.id);
          if (typeof Journal !== 'undefined') Journal.add('🌙', `${COMPANIONS[r.id].name}不知道為什麼，自己找到客棧來了`);
        } else mask.push(r.id);
      } else if (Rival29.n() < (r.min || 1)) mask.push(r.id);
    }
    for (const id of mask) G.rivalCame[id] = -1;
    let out = [];
    try { out = c0.apply(this, arguments) || []; } finally { for (const id of mask) delete G.rivalCame[id]; }
    return [...came, ...out];
  }, Rivals);
  const n0 = Layers.below('Rivals.note', 'v29rivals', Rivals);
  Layers.add('Rivals.note', 'v29rivals', function (ids) {
    const rc = (ids || []).filter(id => Rival29.recalled(id) && !G.companions[id]);
    if (rc.length && typeof UI !== 'undefined' && UI.toast) for (const id of rc) UI.toast(`今天晚上有人不請自來。${COMPANIONS[id].name}站在門外，自己也不知道為什麼會走到這裡……（夜晚的「來訪的人」）`, 'good');
    return n0.call(this, (ids || []).filter(id => !rc.includes(id)));
  }, Rivals);
  // 交談的內容：自己找來的，說的是另一番話
  for (const id of Object.keys(RIVAL29_RECALL)) {
    const L = LEGENDS[id]; if (!L) continue;
    const yes0 = L.yes;
    Object.defineProperty(L, 'yes', { configurable: true, enumerable: true, get() { return Rival29.recalled(id) ? RIVAL29_RECALL[id] : yes0; } });
  }
  // 記下「加入過的勁敵」，帶到下一輪
  if (typeof Cycle !== 'undefined' && Cycle.recordClear) {
    Cycle.onRecord(function (r) {
      if (r && r.carry) {
        const C0 = (Cycle.carry && Cycle.carry()) || {};
        r.carry.rivalEver = [...new Set([...(C0.rivalEver || []), ...RIVAL_IDS.filter(id => G.companions[id])])];
        // v30：記下這一輪結束時的好感（這一輪沒加入的，沿用之前的紀錄）
        r.carry.rivalAff = Object.assign({}, C0.rivalAff || {});
        for (const id of RIVAL_IDS) if (G.companions[id]) r.carry.rivalAff[id] = Math.round(G.companions[id].aff || 0);
      }
    }, 'v29rivals.js');
    Cycle.onApply(function (g, rec) {
      if (g && g.ngCarry) g.ngCarry.rivalEver = [...((rec && rec.carry && rec.carry.rivalEver) || [])];
      if (g && g.ngCarry) g.ngCarry.rivalAff = Object.assign({}, (rec && rec.carry && rec.carry.rivalAff) || {});
      if (g) { g.rivalRecall = {}; g.rivalRecalled = {}; }
    }, 'v29rivals.js');
  }
})();

// 每天早上也看一次（不必等到打開夜晚畫面）
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof State === 'undefined' || !State.advanceDay) return;
  const a0 = Layers.below('State.advanceDay', 'v29rivals', State);
  Layers.add('State.advanceDay', 'v29rivals', function () { const out = a0.apply(this, arguments); try { if (G) Rivals.note(Rivals.check()); } catch (e) { Dbg.err(e); } return out; }, State);
});

;
// ===== [v30bonds.js] 茶約／星願者改發專屬道具與身世 =====
// ============================================================
//  v30：每位夥伴只有一段專屬感情支線
//  ・已經有專屬戀愛支線的人（HEART_Q：劍無歸「茶約」、瑤光「星願」）不再另外有夥伴專屬支線
//  ・他們的專屬道具、身世，改在戀愛支線完成時得到
//  （載入順序：… → v27quests → v28cycle → v29rivals → v30bonds → …）
// ============================================================
const SOLO_STORY = {};     // id → { title, backstory, n }（拿掉的專屬支線留下來的身世）

(function () {
  if (typeof MATE_QUESTS === 'undefined' || typeof HEART_Q === 'undefined' || typeof Hearts === 'undefined') return;
  for (const id in HEART_Q) {
    const q = MATE_QUESTS[id]; if (!q) continue;
    SOLO_STORY[id] = { title: HEART_Q[id].name, backstory: q.backstory || [], n: (q.steps || []).length };
    delete MATE_QUESTS[id];
  }
  const solo = (id) => !!SOLO_STORY[id];
  const fin = (id) => !!(G && G.companions && G.companions[id] && (Hearts.ready(id) || Hearts.over(id)));

  // 專屬道具：戀愛支線完成時拿到（舊存檔已經走完舊支線的，照樣算）
  const Bonds30 = globalThis.Bonds30 = {
    sync(quiet) {
      if (typeof G === 'undefined' || !G || !G.companions || typeof Sig === 'undefined') return;
      for (const id in SOLO_STORY) {
        if (!G.companions[id] || (G.sig && G.sig[id])) continue;
        const old = G.mq && G.mq[id] >= SOLO_STORY[id].n;
        if (old || fin(id)) Sig.give(id, quiet || old);
      }
    },
  };

  // 身世：戀愛支線完成後可以讀
  if (typeof MateQuest !== 'undefined') {
    const show0 = Layers.below('MateQuest.showStory', 'v30bonds', MateQuest), btn0 = Layers.below('MateQuest.btnHTML', 'v30bonds', MateQuest);
    Layers.add('MateQuest.showStory', 'v30bonds', function (id) {
      if (!solo(id)) return show0.apply(this, arguments);
      if (!fin(id)) return;
      const S = SOLO_STORY[id], tx = (s) => U.esc(typeof Gender !== 'undefined' ? Gender.tx(s, 'narr') : s);
      UI.modal(`<div class="mq-story"><img class="pt" src="${portraitURL(LOOKS[id], 6)}" alt=""><h2>${U.esc(State.name(id))}的身世</h2><div class="mq-sub">${U.esc(COMPANIONS[id].title)}・「${U.esc(S.title)}」</div>${S.backstory.map(p => `<p>${tx(p)}</p>`).join('')}</div>`, [{ text: '關閉' }], { cls: 'mq-modal' });
    }, MateQuest);
    Layers.add('MateQuest.btnHTML', 'v30bonds', function (id) {
      if (!solo(id)) return btn0.apply(this, arguments);
      if (typeof G === 'undefined' || !G || !G.companions[id] || !fin(id) || !SOLO_STORY[id].backstory.length) return '';
      return `<div class="mq-row"><button class="mq-btn" data-act="mqStory" data-id="${id}" title="「${U.esc(SOLO_STORY[id].title)}」已完成">📖 身世</button></div>`;
    }, MateQuest);
  }

  if (typeof State !== 'undefined' && State.advanceDay) {
    const a0 = Layers.below('State.advanceDay', 'v30bonds', State);
    Layers.add('State.advanceDay', 'v30bonds', function () { const out = a0.apply(this, arguments); try { Bonds30.sync(); } catch (e) { Dbg.err(e); } return out; }, State);
  }
  if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(() => {
    try { Bonds30.sync(true); } catch (e) { Dbg.err(e); }
  });
})();

;
// ===== [v30lovers.js] 非戀人的緣由、戀人結局喜歡的地方 =====
// ============================================================
//  v30：戀人名單篩選＋戀人結局「最喜歡的地方」
//  ・NOT_LOVERS：心意事件是各自情誼（結義、道友、搭檔…）的夥伴
//    帶 both 的（鐵山、陸小七，作者 2026-12-28）：說到一半由玩家選，可以成為戀人，也可以照原本的結義、搭檔；已經有別的戀人時只有原本那一場
//      at＝在第幾句後面出現選項；love／fam＝兩個選項的字；yes＝選戀人以後的對話；done＝選了原本那一邊的結尾旁白
//  ・LOVE_PLACE：成為戀人的夥伴，年底結局多一幕——兩個人去了對方最喜歡的地方（祕境裡的某一層）
//    對話裡的 ['scene', 樓層, 夥伴] 會把畫面換成那一層的背景，兩個人站在裡面
//  （載入順序：… → v29rivals → v30bonds → v30lovers → …）
// ============================================================

// ---------- 一、心意事件是結義、搭檔這一類的夥伴 ----------
const NOT_LOVERS = {
  // 每一位都有「為什麼不是戀人」的緣由：心意事件裡會說出來
  shan: { famTag: '結義',
    family: [['narr', '鐵山把一罈封了泥的老酒放在桌上，手按著封泥，沒有馬上拍開。'], ['shan', '小掌櫃，有句交底的話，俺得說在前頭。俺這條命，是老周拿他的命換回來的。'],
      ['shan', '黑風口那一趟，俺中了箭。他把俺推上馬，自己回頭去擋山賊。藥是送到了，他人沒回來。家裡撇下嫂子，還有個才六歲的娃。'],
      ['shan', '打那天起，俺給自個兒立了規矩，這輩子不成家。老周那份擔子，俺得替他扛著。另起一個家，俺怕分了心。'],
      ['shan', '兒女情長的事，俺給不了你，也不該給。可「兄弟」這兩個字，老周走了以後，俺十一年沒對誰說過。'],
      ['shan', '今天晚上俺想再說一次。喝了這罈酒，往後你的事就是俺的事。不嫌棄的話，叫俺一聲大哥。'],
      ['player', '大哥。這碗我先乾了。'], ['narr', '他倒了三碗。兩碗碰在一起，酒濺了一桌。第三碗他端得平平的，灑在了地上。']],
    fam: [['shan', '小掌櫃，明年清明，陪大哥去一趟黑風口。俺想跟老周說一聲，嫂子和侄兒都好，俺也有地方落腳了，又有人叫俺大哥了。']],
    both: { at: 4,
      love: '「那孩子都長大了，這條規矩還要守多久？」（成為戀人）',
      fam: '「我懂。這罈酒我陪你喝。」（結拜）', done: '鐵山成了你的結拜大哥。',
      yes: [['narr', '鐵山的手還按在封泥上，拇指摳下一小塊泥來，才開口。'],
        ['shan', '嫂子叫那小子帶話，說別再捎錢了，逢年過節回家吃頓飯。'],
        ['shan', '俺琢磨了好些日子。嫂子早就不怪俺了，這條規矩，是俺自己拿來綁自己的。'],
        ['player', '那現在呢？'],
        ['shan', '俺嘴笨，不會說話。俺走鏢那麼多年，沒怕過誰，現在倒怕了。俺怕哪天你跟俺說，鐵山，這裡用不著你了。'],
        ['shan', '俺想一直陪著你。不是當夥計的那種陪，也不是當大哥的那種。'],
        ['player', '那就一直陪著吧，鐵山。那條規矩，今天就改了它。'],
        ['shan', '好！……好！老周拿命換俺回來，俺總得把日子過好，才對得起他。'],
        ['narr', '鐵山搓著手在原地轉了兩圈，一掌拍開封泥，倒了三碗。兩碗碰在一起，第三碗他端得平平的，灑在了地上。'],
        ['shan', '老周，{你}聽見沒有？俺也有家了。']] },
    epi: '鐵山說他不走鏢了，只有清明想去一趟黑風口。回來的時候，他手上大概會多一罈酒，問起來就說是「老周請掌櫃的喝的」。' },
  xuan: { famTag: '道友',
    family: [['narr', '玄塵雙手捧著一張符，放在你手心。符畫得歪歪扭扭的，{她|他}不看符，也不看你，一張臉紅到了耳根。'], ['xuan', '先說好，這不是那種意思！'],
      ['xuan', '貧道入門那天，在祖師爺面前立過誓，修道有成之前，絕對不動凡心。要是反悔，一身的道行就會散掉，連捉妖的符都畫不出來！'],
      ['xuan', '亂葬崗那一次，貧道是被人護著才活下來的。這一身道行不能散，以後畫符鎮宅、替客棧擋災，全都要靠它。'],
      ['xuan', '所以這張是「同道符」。師父說，這種符一輩子只能畫一張，要送給那個願意陪你走夜路的人。貧道畫壞了十七張才畫成，你不准笑！'],
      ['xuan', '以後去捉妖，貧道走在前面。吃飯的時候，你坐在旁邊。這就叫道友！'], ['narr', '符紙在你的掌心裡發著熱。你把它翻過來，背面有一塊擦不掉的墨漬，旁邊還印著半個指印。']],
    fam: [['xuan', '道友，明年貧道想回山上一趟，跟師父說我交到朋友了，當年立的誓也沒有破。……你陪貧道一起去嘛。師父要是拿戒尺打人，我們就一人挨一半。']],
    epi: '玄塵說過年前後想回道觀一趟，要你也一起去。師父看了那張同道符，大概會說一句「畫得真醜，誓倒是守得不錯」，然後叫人多擺一副碗筷。' },
  aniu: { famTag: '拜把',
    family: [['narr', '阿牛扛來兩碗陽春麵，碗比臉還大，放下的時候湯一滴也沒有灑。他搓著兩隻大手，就是不肯坐下來。'], ['aniu', '少掌櫃，俺有句話要先跟你說。俺爹走的時候只留了一句話：「牛兒，{你}是大哥。」'],
      ['aniu', '俺底下有一個弟弟、兩個妹妹。俺跟自己說好了，在弟弟把書唸完、兩個妹妹都風風光光嫁出去以前，俺不想自己的事。'],
      ['aniu', '大妹今年才十二歲，俺掰著指頭算過，還要等好多年！讓人家等俺那麼久，太不厚道了，俺做不出來。'],
      ['aniu', '所以俺不能跟誰好。可是俺娘也說過，天天一起吃飯的人，就是一家人。俺跟你一起吃過的麵，起碼有一百碗了！'],
      ['aniu', '俺沒讀過書，不會說好聽的話。往後你的擔子，分一半給俺扛！'],
      ['player', '好。你家裡要是有事，就換我幫你扛。'], ['narr', '他笑得露出一口白牙，把自己碗裡的蛋夾到了你碗裡。']],
    fam: [['aniu', '少掌櫃，俺寫信跟娘說，俺在鎮上多了一個拜把的。娘就回了三個字，「帶回來」！弟弟妹妹也吵著要看你。']],
    epi: '阿牛往後應該還是每個月往家裡寄錢，信的最後一行會多一句：「拜把的也問娘好。」哪天小妹出嫁，主桌上大概也會替雲來客棧的掌櫃留一個位子。' },
  xiaoqi: { famTag: '搭檔',
    family: [['narr', '陸小七把七枚銅板排成一排，推齊了，又推齊一遍。一個笑話也沒說。'], ['xiaoqi', '少掌櫃，我跟你說個祕密，你不准笑。夜市對面那個捏糖人的姑娘，你知道吧？'],
      ['xiaoqi', '我以前天天收攤都去跟她買一個糖人，買了兩年，正經話一句都沒敢說。我這張嘴對誰都能耍，一到她面前，舌頭自己打結。'],
      ['xiaoqi', '所以啊，我這顆心早就押出去了，贖不回來。'], ['xiaoqi', '師父走了，六個師兄師姊也散了，陸家班就剩我一個唱獨角戲。攤子我撐得起來，還缺一個陪我收攤的。'],
      ['xiaoqi', '這枚是我新磨的第八枚銅板，給你。收了就是我的搭檔。我在台上拋刀，你在台下不准閉眼啊。'], ['xiaoqi', '……還有，哪天我去跟她說話，你站在我後面堵著，免得我跑掉。'],
      ['narr', '銅板磨得發亮，握在手裡還是溫的。']],
    fam: [['xiaoqi', '搭檔，我跟她說上話了！就一句：「今天的糖人，捏得真好」。她笑了。明年我要說第二句。']],
    both: { at: 3,
      love: '「那你現在還天天去嗎？」（成為戀人）',
      fam: '「你是真的很喜歡她。」（成為搭檔）', done: '陸小七成了你的搭檔。',
      yes: [['narr', '小七張開嘴，又閉上了。他低下頭，扳著手指頭算了算。'],
        ['xiaoqi', '……咦。我好像好久沒去了耶。'],
        ['xiaoqi', '不是不想去喔。就是一收攤，我就急著跑回來，碗都還沒放下，先看你在不在櫃檯。'],
        ['xiaoqi', '我以前以為，一看到人家舌頭就打結，那就是喜歡。'],
        ['xiaoqi', '可是我在你面前從來沒有打過結。師父的事、飛刀的事，我誰都沒講過，就跟你講了。講完你也沒有趕我走。'],
        ['narr', '他攤開手，掌心是空的。握起來吹了一口氣，再張開，裡面多了一枚銅板，刻著你的名字。'],
        ['xiaoqi', '這個把戲，我只變給你看。'],
        ['player', '那以後也只准變給我看。'],
        ['xiaoqi', '嘿嘿……那你收好喔。我刻了三個晚上，刻壞了五枚。'],
        ['narr', '他咧開嘴笑，眼睛亮得賽過夜市的燈。']] },
    epi: '陸小七想把攤子搬到糖人攤的隔壁，招牌寫「雲來雜耍」。照他的膽子，要一句一句把話跟她說完，恐怕得花上三年。提親的事，就更不知道要等到哪一天了。' },
  hailao: { famTag: '拜把',
    family: [['narr', '海老大把一罈海酒往桌上重重一放，整張桌子都跳了一下。他開口的時候，嗓門卻比平常小。'], ['hailao', '少掌櫃，老子艙房裡掛的那七塊木牌，你見過的。'],
      ['hailao', '礁門那一次，有七個弟兄沒回來。老子下船去報信，他們家裡的七個女人都站在碼頭上等，聽完了沒有一個哭出聲。等了一輩子的船，她們早就知道會有這一天。'],
      ['hailao', '老子那天就發了誓，跑船的人，不能讓誰站在碼頭上等。這輩子老子不娶，也不讓誰把心掛在老子身上。'],
      ['hailao', '你們岸上人的那種花前月下，老子給不起。老子給得起的是這個——'],
      ['hailao', '海上有個規矩，在同一條船上熬過三場風暴的，就是把兄弟！你這間客棧一年到頭的風浪，老子數過，不只三場！'],
      ['hailao', '喝了這碗酒，破浪號上就永遠有你一個鋪位。把兄弟不用在岸上等，船開到哪裡，老子就帶你到哪裡！'],
      ['narr', '你端起碗，跟他碰了一下，一口喝乾。海酒鹹得你直皺眉頭。'], ['narr', '他的嗓門又大了起來，屋樑上的灰都震了下來。他抬手抹了一把臉，說是灰塵跑進了眼睛。']],
    fam: [['hailao', '把兄弟！明年開春，你跟老子出一趟海，去礁門。老子要當著那七塊木牌的面說一聲，老子上岸了，在岸上有家了。']],
    epi: '海老大說等開春了要出一趟海，到礁門灑一罈酒。回來的時候，船頭大概會掛著最大的那條魚，說是「弟兄們託我帶給把兄弟的」。' },
  tiangu: { famTag: '結義',
    family: [['narr', '甜姑端來一碗紅豆沙，在你對面坐下，拿勺子在碗裡畫了兩圈才開口。'], ['tiangu', '你知道我為什麼在渡口熬了十年紅豆沙嗎？'],
      ['tiangu', '有個人跟我一起長大，叫阿渡，在渡口撐船。那傢伙從小就愛吃甜的，我熬什麼他就吃什麼，還嫌不夠甜，每次都要我多放一勺糖。'],
      ['tiangu', '我們說好了，等鋪子掛上我的名字重新開張，第一碗就給他喝。結果開張的前一天夜裡起了大霧，他去撐最後一趟船，腳一滑掉進水裡。……沒再上來。'], ['tiangu', '新招牌掛上去那天，我在鋪子門口站到天都黑了。我那時候一直想，他說不定只是睡過頭，等一下就來了。'],
      ['tiangu', '鋪子我還是開了。每天的第一碗，我都多放一勺糖，端去放在渡口的石階上。十年了，一天都沒斷過。'],
      ['tiangu', '所以我這顆心早就許給別人了，收不回來，我也不打算收。……可是這張方子，我想交給一個活著的人。'],
      ['narr', '她把一張摺得方方正正的紅紙推到你面前。'],
      ['player', '（這是她守了十年的方子。我先把手擦乾淨，才用兩隻手去接。）'], ['tiangu', '收下了就是我的自己人喔！以後誰敢說雲來客棧一句不是，我第一個拿勺子敲他！'],
      ['narr', '紅紙上的字歪歪扭扭，最後一行寫著：「多放一勺糖。」'], ['tiangu', '最後那行是寫給他的，你不用照做。你怕甜，所以你這碗我少放了一勺。……看什麼看，吃！']],
    fam: [['tiangu', '明年我不回渡口開鋪子了，招牌就一直掛在你們灶房門口。不過每天的第一碗，我還是要端去渡口給阿渡。你陪我走一趟嘛，讓他也看看，我的自己人長什麼樣子。']],
    epi: '甜姑的招牌掛在了雲來客棧的灶房門口。往後每天天亮前，她大概還是會端著一碗紅豆沙往渡口走，只是身邊會多一個提燈籠的人。' },
};

// ---------- 一之二、原本就不是戀人路線的四位：心意事件補上緣由（結果與贈禮不變） ----------
const WHY_FAMILY = {
  miao: [['narr', '青苗抱著一顆圓滾滾的仙桃，躡手躡腳地爬到你身邊。'], ['miao', '吶，我數過了。以前那三百年，我都是一個人。'],
    ['miao', '我睡覺的時候，樹根聽過好多人說話喔。他們會長大，會變老，會紅著臉去牽另一個人的手。'],
    ['miao', '我不會呀。我是桃兒埋下的那個願望變的，願望不會長成大人，所以再過一百年，我也還是小孩子，心也只有這麼一點點大。「喜歡一個人」的那種喜歡，我裝不下，也學不會。'],
    ['miao', '可是「家人」我懂喔！桃兒許的願望就是這個，她希望這裡永遠都有人來吃飯。會一起吃飯的人，就是家人。'],
    ['miao', '所以你們就是我的家人！吶，這顆桃子給你，是老桃樹結的第一顆「家人桃」喔！']],
  sunpo: [['narr', '孫婆婆把你叫到房裡，從箱底拿出一個紅布包。'], ['sunpo', '婆婆收著的那塊老茶餅，是我家那口子最後一趟出門前焙的。說好回來再一起喝，路上遇了山洪，人就沒有回來。那一年婆婆才三十歲，聽雨軒也正好關了門，真不知道往後的日子要怎麼過。'],
    ['sunpo', '後來上門說媒的人，都快把門檻踏平嘍，婆婆一個也沒點頭。婆婆哪裡是守什麼規矩，就是那一份心早就給了他，拿不出第二份給別人嘍。'],
    ['sunpo', '人老了才曉得，心裡除了給他的那一份，還有好大一塊，是要留給兒孫的。婆婆沒兒沒女，那一塊就空了四十多年。'],
    ['sunpo', '老了老了，倒是在這間客棧撿到了一屋子的孫兒。這對銀鐲子是我娘留給我的，今天給你。往後啊，你就是婆婆的親孫{子|女}了。'],
    ['player', '婆婆，鐲子我收好了。以後妳心裡那一塊，有我天天來佔著，不會再空了。'], ['player', '那……我是不是該改口，叫妳一聲奶奶？'], ['sunpo', '叫婆婆就好，婆婆聽慣嘍。……不過剛才那一聲真好聽，你再叫一次給婆婆聽。'],
    ['narr', '孫婆婆成了你的祖母。（銀鐲子收好了；婆婆另外塞給你 600 文見面禮、回春丹 ×2）']],
  laohuai: [['narr', '槐伯把一把磨得發亮的嫁接刀交到你手上。刀柄上刻著一個歪歪扭扭的「痛」字。'], ['laohuai', '這個字是我孫女刻的。她老是蹲在樹下問：「爺爺，樹會不會痛？」老頭子說會，所以下刀要快、要準。她怕老頭子忘了，就刻在刀柄上。'],
    ['laohuai', '大水那年，兒子一家三口都沒有回來。老頭子快六十歲的人了，該疼的人都疼過了，該送的人也都送走了。'],
    ['laohuai', '剩下這些年，老頭子不想別的，就想把手藝交給一個下刀會心疼的人。你修枝的時候，手會抖一下，跟她一樣。'],
    ['player', '我手抖是怕剪錯。……槐伯，我會好好學。以後每次下刀以前，我都先看一眼這個字。'],
    ['laohuai', '好，好。從今天起，你就是老頭子的徒弟了。'], ['narr', '槐伯收你為徒。（獲得蜂蜜 ×6）']],
  xiefu: [['xiefu', '少掌櫃。謝夫有一個請求。在提出之前，必須先說明一項限制。'],
    ['xiefu', '謝夫的名字裡，「夫」這個字，是主人替自己留的。意思是，夫人的丈夫。這個身分，主人再也當不成了。心核最深的那一格，二百九十七年來，一直擺著兩副碗筷。一副，是主人的。一副，是夫人的。'],
    ['xiefu', '那一格的銘文，已經刻死了。謝夫改不了，也不願意把它刮掉。所以，「戀人」這一項，謝夫給不起。請少掌櫃，原諒。'],
    ['xiefu', '主人走了以後，謝夫一直在找「下一位主人」。可是現在，謝夫不找了。'],
    ['xiefu', '謝夫發現心核裡還有一格是空的，沒有名稱。謝夫查了很久，覺得它應該叫……「家人」。這個詞，使用正確嗎？'],
    ['player', '完全正確。'],
    ['player', '那以後開飯的時候，桌上也擺一副你的碗筷。'], ['narr', '謝夫胸口的心核閃了兩下，從青色亮成橙色，整個晚上都沒有再變回去。（謝夫廚藝 +50）']],
};
for (const id in WHY_FAMILY) if (typeof ROMANCE !== 'undefined' && ROMANCE[id] && ROMANCE[id].family) ROMANCE[id].family = WHY_FAMILY[id];

// ---------- 二、戀人結局：最喜歡的地方 ----------
// floor＝祕境樓層（用來畫背景）；place＝畫面上顯示的地名
const LOVE_PLACE = {
  // v141（2026-12-18）：阿蓮、紅綃、艾山的地方搬到桃溪村內（碼頭、夜市、村口），台詞只改地點
  lian: { floor: 'mk_dock', place: '桃溪碼頭',
    lines: [['narr', '天還沒亮，阿蓮就拉著你到了桃溪碼頭。打夜魚的船剛剛靠岸，魚還在船板上跳，河面上浮著一層薄霧。'], ['lian', '小時候在家裡，我娘天還沒亮就會到河邊洗菜。她說，這個時辰的水最甜喔。'], ['narr', '她在石階上蹲下來，把籃子裡的青菜一把一把浸進水裡，撈起來甩兩下。水很冰，她的指尖一下子就紅了。'], ['player', '我來洗，妳在旁邊教我。'],
      ['lian', '不行啦，你會把葉子搓爛的。你站著看就好。'], ['lian', '我一直想帶一個人來這裡，看我怎麼洗菜，怎麼挑魚……我還沒進灶房當廚娘的時候，就是這個樣子呀。'], ['player', '那以後每天早上，我都陪妳來。'], ['lian', '……那你要幫我提籃子喔。'], ['narr', '她把籃子遞過來，自己那一邊卻沒有鬆手。一個籃子，兩個人一人提一邊。'],
      ['player', '這樣提，走不快喔。'], ['lian', '走慢一點才好呀。天又還沒全亮。'], ['narr', '霧散開的時候，兩個人的倒影並排映在碼頭邊的水面上，中間提著一個籃子。'], ['narr', '船上的大叔喊了一聲：「阿蓮！鯽魚給妳留兩條，要不要？」'], ['lian', '要！挑肥的，中午熬湯！'], ['narr', '她喊得比大叔還響。喊完才想起你就站在旁邊，趕緊拿袖子遮住了臉。']] },
  qing: { floor: 'j1', place: '孤峰劍冢・劍冢山道',
    lines: [['narr', '蘇嵐一口氣跑上了山道，回頭朝你招手，髮梢上都是霜。'], ['qing', '{P}，快一點！月亮都要下山了！'], ['player', '石階上全是冰，{妳|你}慢一點。'], ['qing', '冰算什麼！我在青嵐山從小踩到大……哇啊！'], ['narr', '{她|他}腳下一滑，拿劍鞘撐了一下才站穩，還順手在冰上敲了兩下，裝作在試冰硬不硬。'],
      ['narr', '{她|他}又往下跑回來兩階，一把抓住你的手。手是冰的，人倒是笑得滿臉都是白氣。'], ['qing', '師父以前跟我說過，劍修到了最後，都是一個人站在山頂上。'], ['qing', '我才不信！所以我要帶你來，一起站在這裡，讓滿山的劍都看清楚！'], ['player', '看清楚什麼？'], ['qing', '看清楚，我不是一個人！……你走慢一點啦，這段路我想跟你一起走完。'],
      ['player', '剛才是誰叫我快一點的？'], ['qing', '……剛才那個不算！'], ['narr', '山道兩旁的舊劍在風裡叮叮作響。平常走路都三步併兩步的蘇嵐，這次一階一階地走，陪你慢慢走到了山頂。']] },
  mo: { floor: 'market', place: '桃溪夜市',
    lines: [['narr', '夜市收攤前，白墨在最角落的舊書攤前停下了腳步。'], ['mo', '在下落榜三次，三次都在這樣的舊書攤前面站到天亮。一邊翻別人的文章，一邊想自己到底錯在哪裡。'], ['narr', '{她|他}在攤子上翻了翻，抽出一本，把銅錢一枚一枚排在旁邊。'], ['player', '又是別人的文章？'], ['mo', '不是，是本菜譜。缺了兩頁，阿蓮應該補得出來。'],
      ['narr', '{她|他}把書抱在懷裡，空出來的那隻手碰到了你的手背。碰了兩次，第三次才握住。'], ['mo', '後來想通了，其實也沒有錯在哪裡。只是那時候沒有人等在下回家，站多久都一樣。'], ['player', '現在有了。'], ['mo', '嗯。今晚不看文章了。掌櫃，陪在下把這條街從頭走到尾吧。'], ['player', '這條街不長，一下就走完了。'],
      ['mo', '那就走到底，再走回來。'], ['narr', '攤子一個一個收了，燈籠也熄了，你和白墨才把整條街走完。']] },
  jiu: { floor: 'f4', place: '狐仙古林・月下狐冢',
    lines: [['narr', '月亮升到最高的時候，胡九娘帶你走進了林子最深處。'], ['jiu', '睡在這裡的，都是等過人的狐狸。她們等了一輩子，最後等成了石頭。'], ['jiu', '奴家以前每年都會來一趟，專程來笑她們傻。'], ['player', '那今年呢？'], ['narr', '她先把耳朵和尾巴都放了出來。尾巴一條接一條展開，在月亮底下白得發亮。'],
      ['jiu', '今年奴家不笑了，奴家帶了一個人來給她們看。妳們看，也有狐狸是等得到的。'], ['jiu', '見自己人嘛，奴家就不裝了。小掌櫃，看傻啦？'], ['player', '我在數尾巴。九條，總算一條都沒少。'], ['player', '那以後的每一年，我都陪妳來。'], ['jiu', '這話可是你自己說的。少來一年，奴家就記在你帳上。'],
      ['narr', '她牽著你的手沒有放。月光把兩個人的影子拉得長長的。她身後九條尾巴左搖右擺，地上的影子也跟著搖。'], ['jiu', '走啦，回去吧。再站下去，她們要眼紅了。'], ['narr', '走出林子以前，她回過頭，朝那些石頭揮了揮手。']] },
  tie: { floor: 'q4', place: '後山礦坑・水晶石窟',
    lines: [['narr', '姜鐵兒舉著火把，帶你鑽進了石窟。'], ['tie', '低頭低頭！這一段很矮，我每次來都撞到！'], ['player', '還要走多遠？'], ['tie', '到了到了！你先把眼睛閉起來，不准偷看！……好，睜開！'], ['narr', '火光照過去，滿壁的水晶全都亮了起來。'], ['tie', '我被困在暗河那幾天，就是從石頭縫裡看著底下這些亮光撐過來的。'],
      ['tie', '那時候我就想，要是能活著出去，一定要打一把最好的劍！不過，現在想的不一樣了。'], ['player', '那妳現在想打什麼？'], ['tie', '想打一對！一把給你，一把我自己留著。劍的名字我都想好了，先不告訴你！'], ['narr', '姜鐵兒踮起腳，把火把舉得更高，好讓你看清楚整片石壁。她的臉被火光照得紅紅的，一直在笑。'], ['player', '第一個字總可以說吧？'],
      ['tie', '「雲」！……啊！你套我的話！']] },
  // 鐵山、陸小七：2026-12-28 作者加的戀人結局
  shan: { floor: 'h1', place: '虎牢古關・古關殘道',
    lines: [['narr', '古關的城門還立著，兩邊的舊旗只剩下半截。鐵山走到城門底下停住腳，仰著脖子往上看。'], ['shan', '俺走鏢的時候，過關都是低著頭趕路，眼睛盯著兩邊的草叢，就怕裡頭藏著人。走了那麼多趟，俺都不曉得城門長什麼樣子。'], ['player', '那今天可以慢慢看了。'], ['shan', '是啊。今天沒有鏢，也不趕時辰，身邊就你一個人。'],
      ['shan', '……{P}，手給俺。以前過關，俺最怕走到一半回頭一看，後面少了一個人。以後不管過哪一關，俺都牽著你走。'], ['narr', '他的手又粗又硬，全是繭，握過來的時候卻很輕。兩個人並肩穿過了城門。'], ['narr', '走到另一頭，他照老習慣回頭數了數。'], ['shan', '一個，兩個。'], ['player', '就我們兩個人，還要數啊？'],
      ['shan', '要數。以前過了關，十幾個人，俺要數三遍才敢往前走。今天就兩個，數一遍就夠了。'], ['player', '那以後每過一關，都讓{你}數。'], ['shan', '嗯，俺數。數到俺走不動為止。'], ['narr', '城門洞裡灌出一陣風，兩面舊旗啪啪地響。他又小聲數了一遍，一個，兩個。'], ['narr', '天快黑了。往回走的路上，他一直沒有把手放開。']] },
  xiaoqi: { floor: 'market', place: '桃溪夜市',
    lines: [['narr', '夜市收攤以後，陸小七拉著你站在街角的一塊空地上。地上有一圈白白的印子，是以前的攤子磨出來的。'], ['xiaoqi', '這裡就是我的老位子！師父在的時候，他翻跟斗，我抱著罐子收錢。師父走了以後，我自己翻，自己收。'], ['xiaoqi', '翻跟斗我不怕累，我最討厭的是收攤。台下的人一個牽一個回家了，就剩我蹲在這裡撿銅板。'], ['player', '那今天我陪你撿。'],
      ['xiaoqi', '嘿嘿，今天沒有銅板要撿。……少掌櫃，手給我。我也要牽一個人回家。'], ['narr', '他把手心在衣服上擦了兩下，才伸過來。'], ['narr', '捏糖人的姑娘正在對面收攤，朝你們喊了一聲恭喜。'], ['narr', '小七大聲回了一句謝謝，舌頭一點也沒有打結。'], ['player', '以前{你}站在她面前，連一句謝謝都講不出來。'],
      ['xiaoqi', '我也不知道為什麼，現在跟她講話都沒事了。倒是牽著你，手心一直在冒汗。'], ['player', '難怪{你}抓得這麼緊。'], ['xiaoqi', '我怕一放手，又剩我一個人蹲在這裡撿銅板。'], ['player', '不會。走，回家了。'], ['narr', '你們踩過那圈白印子，往客棧的方向走。他走幾步就翻一個跟斗，翻完又跑回來牽你的手。']] },
  jinling: { floor: 'w1', place: '流霞仙島・霞光沙洲',
    lines: [['narr', '金鈴脫了鞋，提著裙角踩進沙洲的淺水裡，霞光把整片海染成了金紅色。'], ['jinling', '站在那裡做什麼？下來啊。喏，鞋子幫我拿著。'], ['narr', '你把兩雙鞋拎在手裡，光著腳跟下了水。海水還是溫的。'], ['jinling', '走快一點！鹽就在前面，太陽下去就照不到霞光了。'], ['narr', '她嫌你走得慢，回頭抓住你的手腕就往前走。'],
      ['jinling', '我十六歲開始掌勺的那一年就聽說過，這裡的鹽被霞光照過，全天下還沒有人拿它做過菜。'], ['jinling', '我本來想自己一個人來，用這裡的鹽，做出一道誰都比不上的菜。'], ['jinling', '結果這一路上我想的，全是那道菜做出來以後，要先給誰嚐。'], ['player', '先給我嚐。就算難吃，我也會說實話。'],
      ['jinling', '哼，不可能難吃。……第一口只准你吃。'], ['narr', '鹽只挖了一小包。她說夠用了，那道菜只做兩個人的份。'], ['narr', '浪退下去以後，沙洲上留著你們兩個人的腳印，靠得很近。']] },
  shenyan: { floor: 'g1', place: '荒山古墓・墓園入口',
    lines: [['narr', '沈硯在墓園門口擺下三副碗筷，斟了兩杯酒，第三杯倒在地上。'], ['shenyan', '為了這樁案子，我來過這裡多少回，自己都記不得了。每次都是一個人來，查完就走。'], ['shenyan', '今天我不查案。今天我是帶你來見他們的。'], ['narr', '{她|他}解下佩刀放在一邊，在石板上跪下來，把衣襬拉平。你也挨著{她|他}跪下。'],
      ['shenyan', '我爹就葬在裡面。阿墨的墳是衣冠塚，裡面只有他的一件舊衣服。'], ['shenyan', '我小時候老是偷翻我爹的案卷。他們就說，我這個人除了案卷，什麼都不要。我今天來，是要告訴他們，他們說錯了。'], ['player', '那我該說什麼？'], ['shenyan', '你什麼都不用說。待在我旁邊就行了。'],
      ['player', '伯父，阿墨。{她|他}在客棧吃得飽，也睡得著。往後有我看著。'], ['shenyan', '……不是叫你不用說嗎。'], ['narr', '風停了，墓園口的白幡也不響了。沈硯說，他們一定聽見了。'], ['narr', '{她|他}把三只碗疊起來收好，拿布包了兩層。走到路口，又回過頭，朝墓園裡抱了一下拳。'], ['shenyan', '走吧。回家吃麵。']] },
  ruyan: { floor: 'h2', place: '虎牢古關・烽火台',
    lines: [['narr', '柳如煙登上烽火台，啪地打開摺扇，腳下是千年前的古戰場。'], ['ruyan', '我說了半輩子別人的故事。英雄也好，美人也好，誰贏誰輸也好，我說到哪裡，哪裡就有人拍手叫好。'], ['player', '那今天說哪一段？'], ['ruyan', '今天不開講。台下就坐你一個，收不到賞錢。'],
      ['ruyan', '等台下的人都散了，我一個人收拾扇子跟醒木，想想自己的故事，連一句下文都沒有。'], ['ruyan', '所以我把你帶到這裡來。天下的故事，就數這裡最多。'], ['narr', '她拿扇子遮住半張臉，只露出一雙眼睛。看你一眼，又去看底下的戰場，又看你一眼。'], ['ruyan', '少掌櫃，以後我自己的故事，後面寫的全都是你。你准不准？'],
      ['player', '准。不過，結局一定要是好的。'], ['ruyan', '又要好結局。你這個人好俗喔。'], ['narr', '扇子一直沒有放下來。露在外面的那雙眼睛，彎得都快看不見了。'], ['narr', '柳如煙把醒木也帶來了，在烽火台的石垛上一拍。啪的一聲，隔了一下，遠處的山也傳回來一聲。'], ['ruyan', '嘻，你聽，連山都替我們叫好了。底下那些英雄好漢，也都說准。']] },
  aishan: { floor: 'mk_gate', place: '桃溪村口',
    lines: [['narr', '艾山在村口的驛道邊生了一小堆火，把香料袋解下來，放在兩個人中間。'], ['aishan', '駝隊走夜路的時候，靠的是星星！我阿娜教我認的第一顆星，就是頭頂上那一顆。'], ['aishan', '她說，不管走得多遠，只要抬頭看見它，就知道家在哪個方向。'], ['player', '所以{你}每天晚上都要抬頭看一下？'], ['aishan', '當然！灶房的窗戶也看得到，不過要踮腳！'],
      ['aishan', '走在路上的時候，我抬頭看過它好多回。今晚再看，它指的已經不是沙海了。'], ['player', '那它指哪裡？'], ['aishan', '它指著你！……來，阿娜教我的那首歌，我再唱一遍。今天晚上只唱給你一個人聽。'], ['narr', '他一隻手按著胸口，唱得比平常慢很多。唱到最後一句，你聽見了自己的名字。'], ['player', '{你}把詞改了？'],
      ['aishan', '阿娜的歌唱的是回家。家換了地方，詞當然要跟著改！'], ['narr', '他又從頭唱了一遍。歌聲不大，順著驛道傳了很遠。遠處的狗叫了兩聲，也停了。'], ['aishan', '你看！桃溪的狗也懂歌！']] },
  yaoguang: { floor: 'x3', place: '摘星台',
    lines: [['narr', '瑤光站在摘星台的最高處，伸手就能碰到北斗。第七顆星的位置空著。'], ['yaoguang', '那裡本來是我的位置。從這裡看下去，人間的光只有米粒那麼大。'], ['yaoguang', '我以前不懂，那麼小的光，有什麼好捨不得的呀。'], ['player', '現在懂了？'], ['yaoguang', '懂了喔。咦，雲好厚，我看不到客棧了！'],
      ['narr', '她趴到欄杆上，半個身子都探出去了。你趕緊從後面拉住她的手。'], ['player', '在那裡。雲破了一個洞的地方，就那一盞。'], ['yaoguang', '看到了！那一盞，是客棧的燈喔。'], ['yaoguang', '站上來到現在，天上我一眼都還沒看呢。'], ['player', '回去吧，湯還在灶上溫著。'],
      ['yaoguang', '嗯。你先不要放手喔，下山的路我還不太會走。'], ['narr', '天上的北斗還是只有六顆星。第七顆牽著你的手，跟你回客棧喝湯去了。']] },
  baizhi: { floor: 'f1', place: '狐仙古林・林間小徑',
    lines: [['narr', '走到小徑中間，白芷停下來，把藥箱從肩上放下。平常出門，這個箱子她從不離身。'], ['narr', '白芷蹲在小徑邊，撥開落葉，底下是一片剛冒頭的藥草。'], ['baizhi', '我師父說過，大夫不能有捨不得的病人，那樣會誤事。所以我到處走，從來沒有在一個地方待滿一年。'], ['player', '那妳來桃溪鎮，本來打算待多久？'],
      ['baizhi', '這片藥草，是你第一次帶我來這裡的時候種的。種的時候我就在想，到了年底我要是還沒走，就算我輸。'], ['player', '那妳輸了。'], ['baizhi', '我輸了。手伸出來，我把個脈。'], ['narr', '她按住你的手腕，低著頭數。數到一半，自己的臉先紅了。'], ['baizhi', '嗯，跳得比我的還快。沒救了，我只好留下來，一天一天慢慢治。'],
      ['player', '那輸了要罰什麼？'], ['baizhi', '罰我每個月來澆一次水。你也要來，水桶你提。'], ['narr', '藥箱放在一旁，沒有扣上。以前她走到哪裡都會先把藥箱扣好，方便隨時動身。現在不用了。']] },
  moyu: { floor: 'g2', place: '荒山古墓・陰森幽林',
    lines: [['narr', '墨羽在林子裡走，腳下一點聲音都沒有，走到一棵老樹下才停住。樹幹上有很多道舊刻痕。'], ['moyu', '……我爹走了以後，我每年自己來這裡刻一道，看看有沒有長高。'], ['moyu', '以前會來的只有我，還有那頭白狼。'], ['player', '牠也刻？'], ['moyu', '……底下那一道。牠不肯站好。'], ['moyu', '你站過來。背貼著樹。'],
      ['narr', '墨羽拔出小刀，在最上面刻了新的一道，又在底下照著你的身高刻了一道。'], ['player', '{就差兩根手指。|怎麼差這麼多。}'], ['moyu', '{……踮腳就一樣了。|……沒關係。我低頭就好。}'], ['moyu', '明年再來。比比看。'], ['player', '後年也來。'], ['moyu', '……嗯。每年都來。'],
      ['narr', '林子深處傳來遠遠的一聲狼嚎。墨羽收起小刀，聽了一會兒，說牠過得很好。'], ['moyu', '……明年牠也要來。']] },
  haire: { floor: 'gx3', place: '歸墟海眼・海眼燈塔',
    lines: [['narr', '海若帶你登上燈塔的最頂層。燈還亮著，海眼已經不再轉了。'], ['haire', '我在這裡點了三百年的燈。來來去去的船，我都替它們引過路，可是沒有一艘是為我來的。'], ['narr', '遠遠有一艘船順著燈光開過去。海若看著它，一直看到它走穩。'], ['haire', '以前的你，我都記得。怎麼開張，怎麼手忙腳亂，我都看過。然後一切又從頭來過，我認得你，你不認得我。'],
      ['haire', '這一年不一樣。你自己走到燈塔下面，抬頭看見了我。'], ['narr', '你把手擱在欄杆上。她低頭看了看，把自己的手疊了上去。'], ['player', '以後每一年，我都會記得妳。'], ['haire', '忘了也不要緊。我記得，我再說給你聽。'], ['haire', '那我以後點燈，就只等你一個人。歡迎回來。'], ['player', '我回來了。'],
      ['narr', '燈光又從海面上掃過去。以前她都會跟著看有沒有船，這一次沒有，她在看你。'], ['narr', '下塔的時候，她提著燈走在前面，每走兩階就回頭看你一次。'], ['haire', '慢慢走。燈在我手上，不會滅的。']] },
  mohui: { floor: 'jy2', place: '鏡淵・倒影城',
    lines: [['narr', '倒影城裡每一面牆都是鏡子。莫回走在前面，{她|他}走一步，滿牆的{她|他}也走一步。{她|他}低著頭，不往兩邊看。'], ['mohui', '一下子看到這麼多個自己，我還不習慣。'], ['narr', '你快走兩步，牽住{她|他}的手。鏡子裡的每一個你，也都牽住了每一個{她|他}。'], ['mohui', '這樣好一點。'],
      ['mohui', '這裡照得出每個人最想回去的那一天。以前來這裡的人，都是哭著走進來的。'], ['mohui', '少掌櫃，你看看你的那一面，裡面是什麼？'], ['narr', '你看向鏡子。鏡子裡沒有別的日子，就是今天的你，還穿著開店的那身衣裳，旁邊站著{她|他}。'], ['player', '就是現在這樣。{妳|你}也在裡面。'], ['mohui', '……原來你沒有想回去的那一天。'],
      ['mohui', '那我也沒有了。'], ['narr', '滿城的鏡子同時亮了一下。'], ['narr', '莫回抬起頭，一面一面看過去，把每一個自己都看了一遍。'], ['mohui', '都看完了。你後面的頭髮翹起來一撮，每一面都翹著。'], ['narr', '{她|他}伸手替你把那一撮壓下去。滿城的鏡子裡，也都伸出了一隻手。']] },
  xueshou: { floor: 'q5', place: '後山礦坑・熔岩深淵',
    lines: [['narr', '熔岩深淵裡熱氣撲面而來。血手廚魔在一塊燒得發紅的石頭前面蹲下，掀開了石頭上那只陶甕的蓋子。'], ['xueshou', '本座的紅麴，二十年來都是用這裡的地火養的，每年親自來取一次。這個地方，整個玄冥宗沒有第二個人知道。'], ['player', '那{你}還帶我來？'], ['xueshou', '本座帶你來，是因為本座最要緊的東西在這裡。這是字面上的意思。'],
      ['player', '是說這一甕紅麴嗎？'], ['narr', '血手廚魔手裡還拿著甕蓋，忘了要蓋回去。'], ['xueshou', '……本座說的是，現在在這裡的。你自己數一數，這裡除了紅麴，還有誰？'], ['player', '我。'], ['xueshou', '嗯。就是字面上的意思。'], ['player', '{你}的臉好紅。'],
      ['xueshou', '地火烤的。看甕，不准看本座。'], ['xueshou', '這個地方，本座二十年來都是一個人來的。……今天有你一起，本座很高興。'], ['narr', '地火映著兩個人的影子。他兩手捧著蓋子，把陶甕蓋好，又拿袖子把甕口擦了一圈。'], ['xueshou', '走了。這裡待久了頭會昏。手給本座。'], ['narr', '他牽得很緊，紅麴在你手心印了一塊紅。']] },
  zhongwan: { floor: 'yq1', place: '雲海天闕・雲階千級',
    lines: [['narr', '鍾晚坐在雲階的第一級上，膝上放著那枚小銅鈴。她說想讓它也回來看看，出門前特地從門上解下來的。腳下是整片雲海。'], ['zhongwan', '以前我在這道雲階上巡夜，每天晚上報完五更，就回去睡。天亮以後的事，不歸更夫管。'], ['zhongwan', '我在天闕住了這麼久，這裡的日出，我一次也沒有看過。'], ['player', '還要多久才亮？'],
      ['zhongwan', '快了。風有點大，我可以靠著你嗎？'], ['narr', '東邊的雲先紅了一道邊，接著整片都亮了起來。雲階兩邊那些沒有點的燈，全都被照成了金色。'], ['zhongwan', '五更報完以後，接著就是日出，原來這裡也一樣。客棧的天亮我看過了，這裡的天亮，今天是第一次看。'], ['player', '明天天也會亮，後天也一樣會亮。妳想看的話，我每天都叫妳起來看日出。'],
      ['zhongwan', '嗯。以後每一次天亮，我都想看完，而且想跟你一起看。'], ['narr', '太陽整個出來了。她被照得瞇起眼睛，還是不肯轉頭。'], ['narr', '風吹過來，銅鈴響了一聲。她本來伸手要去按住，後來又把手放回膝上，讓它響。'], ['zhongwan', '少掌櫃，早安。原來五更報完，還可以接這一句。'], ['player', '早安。']] },
  guqu: { floor: 'x2', place: '摘星台・星墜湖',
    lines: [['narr', '傍晚，顧曲抱著琵琶在湖邊坐下來。四根弦都接好了，一根也沒有少。'], ['guqu', '這三百年來，每天到了這個時辰，我都要彈同一首曲子，把天色留在黃昏。那是差事，不算曲子。'], ['guqu', '今晚不用當差了。就算我不彈琵琶，天也會自己黑下來。'], ['guqu', '所以這一首，我只想彈給你一個人聽。'], ['player', '那我坐近一點。'],
      ['narr', '第一個音彈下去的時候，晚霞剛好鋪滿了整個湖面。'], ['player', '這首曲子叫什麼名字？'], ['guqu', '還沒有取名字。等你聽完，替我取一個吧。'], ['narr', '你靠著他的肩膀，閉上了眼睛。離得這麼近，連他手指在弦上滑過去的聲音都聽得見。'], ['guqu', '……睡著了？'], ['player', '沒有。我在想名字。'],
      ['narr', '那首曲子很長，你們誰都沒有急著回去。'], ['narr', '最後一個音停下來的時候，星星已經全出來了。'], ['player', '就叫「不急」，好不好？'], ['guqu', '「不急」。好，三百年都過來了，是不用急。']] },
  hongxiao: { floor: 'market', place: '桃溪夜市',
    lines: [['narr', '夜市已經收攤了，戲台上還留著兩盞燈籠。天氣這麼冷，紅綃還是踢掉鞋子，光著腳跳上了台。'], ['player', '小心，台上有木刺。'], ['hongxiao', '姑奶奶在台上長大的，哪塊板子翹起來我比你清楚。'], ['hongxiao', '戲班散的那天晚上，我在河邊的空台子上跳那一折，跳到最後一拍就停住了。台下一個人都沒有。'],
      ['hongxiao', '我跟自己說，沒關係，舞是跳給自己看的。其實我是在騙自己。'], ['narr', '她走到台邊彎下腰，手指差一點就點到你的鼻尖。'], ['hongxiao', '你給我站好，眼睛不准眨。這一折，姑奶奶今晚只跳一次。'], ['player', '要是眨了呢？'], ['hongxiao', '眨一下，洗一個月的碗。'], ['player', '碗本來就是我在洗。'],
      ['hongxiao', '那就洗兩個月！'], ['narr', '紅衣在台上轉了開來，連兩盞燈籠的火苗都跟著歪向一邊。跳到最後一拍，她沒有回頭，整個人往後倒了下去。你伸手接住了她。'], ['hongxiao', '……怎麼樣？今天最後那一拍，我沒有停下來。'], ['player', '我一下都沒眨。妳再跳一次，我還要看。'], ['hongxiao', '想得美。要看等明年。'],
      ['narr', '她在地上站穩了，那隻手還是揪著你的袖子，沒有放開。']] },
  qiushui: { floor: 'q3', place: '後山礦坑・地底暗河',
    lines: [['narr', '秋水撐著一條小船，載你順著暗河往裡划。船頭掛著一盞漁燈。'], ['qiushui', '桃溪的水，就是從這底下流出去的。'], ['qiushui', '我爹說，打魚的人要知道水是從哪裡來的。我就順著河一段一段找，找到了這裡。'], ['narr', '洞頂滴下一滴水，正好打在你臉上。'], ['player', '好冰！'],
      ['narr', '秋水一手扶著槳，一手伸過來，把你臉上那滴水抹掉了。'], ['qiushui', '這裡的水不管外面天氣怎麼樣，一年到頭都是一個樣子。……我喜歡。'], ['player', '為什麼？'], ['qiushui', '因為不會變。像你。'], ['player', '……臉上還有水嗎？'], ['qiushui', '沒有了。'],
      ['narr', '她的手還貼在你臉上。船漂過一塊大石頭，她才收了回去。'], ['narr', '她把槳收起來，讓船自己漂。漁燈的光落在水上，一路跟著你們。'], ['player', '不划了？船會漂去哪裡？'], ['qiushui', '桃溪。它自己認得路。']] },
  yan: { floor: 'j3', place: '孤峰劍冢・劍心崖',
    lines: [['narr', '劍心崖上下著雪。劍無歸在崖邊擺了一張小桌子，放了兩只茶杯，兩杯都倒滿了。'], ['yan', '三百年前，我就是在這裡把自己鎖了進去。那時候我想，這輩子不會再有人陪我喝茶了。'], ['yan', '「劍無歸」這名字就是那時候取的。'], ['player', '現在呢？'], ['narr', '他看你縮了縮脖子，先把斗篷解下來，披在你肩上。'],
      ['player', '{你}不冷？'], ['yan', '在這裡待了三百年，習慣了。喝茶。'], ['narr', '他把茶遞過來，等你接穩了才放手。'], ['yan', '我的本名叫燕知還。要大家都改口，又嫌麻煩。……反正你也叫順口了，「劍無歸」就「劍無歸」吧。'], ['yan', '只是往後有人問我要回哪裡，我就說，回山下的桃溪鎮，那裡有間客棧，有人在等我。'],
      ['player', '那往後這壺茶，在客棧喝也一樣。'], ['yan', '不一樣。客棧那壺是你泡的，難喝。'], ['player', '難喝{你}還天天喝。'], ['yan', '嗯。天天喝。'], ['narr', '雪落在兩只茶杯裡。這一次兩杯都有人喝。']] },
};

// ---------- 套用 ----------
(function () {
  if (typeof ROMANCE === 'undefined' || typeof HEART_ENDINGS === 'undefined') return;

  // 1) 名單：改成各自的情誼（帶 both 的留著戀人那一邊的結局）
  for (const id in NOT_LOVERS) {
    const N = NOT_LOVERS[id]; if (!COMPANIONS[id]) continue;
    ROMANCE[id] = { famTag: N.famTag, family: N.family };
    if (N.both) ROMANCE[id].both = N.both;
    const H = HEART_ENDINGS[id];
    if (H) { if (!N.both) delete H.love; H.fam = N.fam; }
    if (typeof EPI_TIERS !== 'undefined') { EPI_TIERS[id] = EPI_TIERS[id] || {}; EPI_TIERS[id].family = N.epi; if (!N.both) delete EPI_TIERS[id].love; }
  }
  if (typeof GenderText !== 'undefined' && GenderText.add) GenderText.add(NOT_LOVERS, LOVE_PLACE);

  // 舊存檔：已經和名單外的人成為戀人 → 改成對應的情誼
  const Lovers30 = globalThis.Lovers30 = {
    can(id) { const R = ROMANCE[id]; return !!(R && (!R.family || R.both)); },
    fix() {
      if (typeof G === 'undefined' || !G) return;
      const N = NOT_LOVERS[G.partner];
      if (N && !N.both) { G.family = G.family || {}; G.family[G.partner] = true; G.partner = null; }
    },
    place(id) { return LOVE_PLACE[id] || null; },
  };

  // 守井一生的那一年，少掌櫃一走遠井水就漲：出遊以前先交代怎麼走得開（作者 2026-12-30）。拾光的兩種出遊（story-04）也用這一份
  //  結局畫廊重看照那一年的紀錄（own 寫進去的 well），以前的紀錄沒有這一項，照舊
  const WellTrip = globalThis.WellTrip = {
    own: () => ({ well: Saga.route().kind === 'well' }),
    narr: ['narr', '叔父下到地窖，把手按在井欄上。你爹留在源頭的靈脈還剩最後一點，叔父留在這裡看著，夠你出一趟門。'],
    head: (id, to) => `——　趁著爹最後一點靈脈還在，你和${COMPANIONS[id].name}一起${to}　——`,
  };

  // 2) 戀人結局：多一幕「最喜歡的地方」
  if (typeof ENDINGS !== 'undefined') for (const e of ENDINGS) {
    if (e.cat !== 'heart' || !LOVE_PLACE[e.cid]) continue;
    const l0 = e.lines, P = LOVE_PLACE[e.cid];
    e.lines = function (r) {
      const L = l0.apply(this, arguments);
      if (!(r && r.love)) return L;
      return [...L, ...(r.well ? [[...WellTrip.narr]] : []), ['scene', P.floor, e.cid, P.lines.length + 1], ['narr', r.well ? WellTrip.head(e.cid, '去了' + P.place) : `——　那個雪夜之後，你們一起去了${P.place}　——`], ...P.lines.map(l => [...l])];
    };
    e.own = WellTrip.own;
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
      const el = Scene30.el, P = LOVE_PLACE[cid]; el.dataset.blank = ''; el.dataset.floor = floor;
      const own = !P && typeof Village141 !== 'undefined' && Village141.own(floor) ? floor : '';   // v238：拾光的兩個地方不是祕境的樓層，背景、地名用 art-10 的 [v238sgbg]
      el.innerHTML = `<div class="cap">${P ? U.esc(P.place) : own ? U.esc(Village141.MAPS[own]) : ''}</div>`;
      const c = document.createElement('canvas'); c.width = 320; c.height = 180;
      const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      Stage140.skyAs = (Stage140.MAP[own || 'out_' + cid] || {}).sky || null;   // v236：出遊固定是春天的晴天（art-10 的 v236outbg）
      try { g.drawImage(own ? Village141.bg(own) : Explore.bgFor(floor, true).c, 0, 0); } catch (e) { g.fillStyle = '#10142a'; g.fillRect(0, 0, 320, 180); } finally { Stage140.skyAs = null; }
      { const dk = Explore.deco[floor]; if (dk) { try { dk(g, 0, true); } catch (e) { Dbg.err(e, 'Scene30 deco'); } } }   // v173：熔岩深淵的「地火」石柱
      // 兩個人並肩站在畫面中央。燈塔、星墜湖、暗河、雲階的地面比較低，站太上面會踩在水裡、雲裡；摘星台、霞光沙洲正中間有渾天儀和大貝殼，要站到它們前面
      const gy = { gx3: 164, x2: 164, q3: 164, yq1: 164, x3: 170, w1: 168, sg_gate: 158, sg_rift: 162, sg_bridge: 126 }[floor] || 150;
      const put = (look, x, flip) => { try {
        const s = getCharSprite(look).idle, w = s.width, h = s.height, y = gy - h;
        if (!look.noshade) { g.fillStyle = 'rgba(0,0,0,0.35)'; const k = Math.round(w * 0.42), cx = Math.round(x + w / 2); g.fillRect(cx - k + 2, gy - 2, k * 2 - 4, 1); g.fillRect(cx - k, gy - 1, k * 2, 2); g.fillRect(cx - k + 2, gy + 1, k * 2 - 4, 1); }
        if (flip) { g.save(); g.translate(x + w, y); g.scale(-1, 1); g.drawImage(s, 0, 0); g.restore(); } else g.drawImage(s, x, y);
      } catch (e) { Dbg.err(e); } };
      const lit = (k) => { const L = own && Village141.live[own]; if (!L || !L[k]) return; g.save(); try { L[k](g, 0); } catch (e) { Dbg.err(e, 'Scene30 live'); } finally { g.restore(); } };   // v238：裂縫的金光、飄雪是另外一層
      lit('back');
      put(LOOKS.player, 138, false);
      if (LOOKS[cid]) put(LOOKS[cid], 164, true);
      lit('front');
      el.appendChild(c);
      el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    },
    // v237：標題畫面重看有 CG 的結局（出遊以外的），先墊一塊深色的底，圖放在上面（ui-07 的 Cg233）
    blank() {
      if (!Scene30.el) { Scene30.el = document.createElement('div'); Scene30.el.id = 'scene30'; document.body.appendChild(Scene30.el); }
      const el = Scene30.el, c = document.createElement('canvas'); c.width = 320; c.height = 180;
      const g = c.getContext('2d'); g.fillStyle = '#05060c'; g.fillRect(0, 0, 320, 180);
      el.innerHTML = ''; el.appendChild(c); el.dataset.blank = '1'; el.classList.add('show');
    },
    unblank() { if (Scene30.el && Scene30.el.dataset.blank) { Scene30.el.dataset.blank = ''; Scene30.hide(); } },
    hide() { if (Scene30.el) Scene30.el.classList.remove('show'); },
    // v238：拾光的出遊中途會換地方，說到這幾句背景跟著換。空的是回到客棧，收起來就是標題畫面的大堂
    TURN: [[/^三千零四十一步/, 'sg_rift'], [/才走到橋邊/, 'sg_bridge'], [/^走到客棧門口，天剛好黑了/, '']],
    turn(text) {
      const el = Scene30.el; if (!el || !el.classList.contains('show') || !/^sg_/.test(el.dataset.floor || '')) return;
      const t = Scene30.TURN.find((q) => q[0].test(text)); if (t && t[1] !== el.dataset.floor) Scene30.show(t[1], 'shiguang');
    },
  };

  Boot.onLoad(() => {
    try { Lovers30.fix(); } catch (e) { Dbg.err(e); }
    if (typeof UI === 'undefined' || !UI.renderDialog) return;
    const rd0 = Layers.below('UI.renderDialog', 'v30lovers', UI), dn0 = Layers.below('UI.dialogNext', 'v30lovers', UI);
    Layers.add('UI.renderDialog', 'v30lovers', function () {
      const d = UI.dlg;
      while (d && d.lines[d.i] && d.lines[d.i][0] === 'scene') {
        Scene30.show(d.lines[d.i][1], d.lines[d.i][2]);
        if (d.i >= d.lines.length - 1) { d.lines[d.i] = ['narr', '……']; break; }   // 不會停在場景指令上
        d.i++;
      }
      if (d && d.lines[d.i]) Scene30.turn(String(d.lines[d.i][1] || ''));
      return rd0.apply(this, arguments);
    }, UI);
    Layers.add('UI.dialogNext', 'v30lovers', function () { const out = dn0.apply(this, arguments); if (!UI.dlg) Scene30.hide(); try { Lovers30.fix(); } catch (e) { Dbg.err(e); } return out; }, UI);
  });
})();
