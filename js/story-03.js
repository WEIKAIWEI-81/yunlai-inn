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
    bio: '雲遊四方的素齋和尚，一手「以素仿葷」出神入化：豆腐做的東坡肉、香菇做的鱔絲，連老饕都分不出來。可是他八歲入寺，肉是什麼味道早就忘了，做得像不像，全憑別人一句話。踢館輸給雲來客棧之後，他合十一笑，說要「在紅塵裡掛單一陣子」。',
    chat: ['阿彌陀佛。施主今日的眉頭，皺得像一塊沒泡開的腐竹。', '貧僧做了三十年的素東坡肉，真的東坡肉什麼味道，早記不得了。施主說，這算不算一樁公案？', '菜無葷素，心有葷素。……不過阿蓮姑娘的紅燒肉，聞起來確實很葷。', '出家人不打誑語。施主今天的湯，鹽放多了。', '掛單的規矩，是不過三宿。貧僧在這裡住了多久了？……罷了，不數了。'],
  },
  xueshou: {
    name: '血手廚魔', title: '魔教御廚', lv: 58, attr: { cook: 66, speed: 44, charm: 20, str: 72 }, salary: 170, likes: ['辣', '醇'], spec: { cu: ['赤霞'], cat: ['燒烤'] },
    bio: '魔教總壇的御廚，一雙手終年通紅，江湖傳言是殺人太多洗不掉。其實那是三十年紅麴、辣椒和甜菜根染出來的。他說話句句像威脅，其實句句是字面上的意思。比武輸給雲來客棧之後，他丟下一句「本座要親眼看看你們的灶」，就再也沒回總壇。',
    chat: ['本座的菜，吃過的人都說好。說不好的，本座就再做一道，做到他說好為止。……他們管這叫「回不去」。', '這雙手？紅麴染的。洗了三十年，洗不掉。本座懶得解釋，江湖就替本座編了故事。', '宗主吃了本座二十年的菜，沒說過一句好，也沒說過一句不好。本座寧可他把碗摔了。', '少掌櫃，你們後院的蔥，本座替你們剁了。……剁，是切碎的意思。別那樣看本座。', '那個和尚說本座「殺氣即是火候」。本座聽不懂，但是聽著順耳。'],
  },
});
COMPANION_ORDER.push(...RIVAL29_NEW);
Object.assign(OUTING_TALK, {
  huiming: ['夜路也是路。施主請，貧僧斷後，順便念經。', '阿彌陀佛，前面陰氣重。貧僧帶了素包子，分給它們也沒關係。', '走慢些。菜要慢火，路也要慢走。'],
  xueshou: ['夜裡正好。本座的手，在暗處比較不嚇人。', '有妖物？留活口。本座想知道牠是什麼味道。聞的，只是聞。', '跟緊本座。本座說「跟丟了就別回來」，意思是：別跟丟。'],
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
    { lines: [['narr', '天還沒亮，灶房裡已經有木魚聲。慧明禪師一邊敲，一邊盯著鍋裡的豆腐。'], ['huiming', '施主早。貧僧正在超渡這塊豆腐，因為它等一下就要變成東坡肉了。'], ['player', '……豆腐也要超渡？'], ['huiming', '它本來可以清清白白地做一塊豆腐，是貧僧硬要它去像別人。所以貧僧總得跟它說一聲對不住。'], ['narr', '那天的素東坡肉，客人一共吃了三盤。禪師走到每一桌，都問了同一句話：「像嗎？」']], reward: { attr: ['cook', 3] } },
    { lines: [['narr', '夜裡，慧明禪師坐在後院，面前擺著一碗阿蓮沒賣完的紅燒肉。他沒有動筷子，只是湊近聞著。'], ['huiming', '貧僧出家前，俗家姓屠。家父是鎮上的屠戶，燒得一手好肉。'], ['huiming', '七歲那年鬧饑荒，他把家裡最後一塊肉燒給了我，自己只喝湯。隔年他就走了，我也進了寺門。'], ['huiming', '貧僧做了三十年的素肉，就是想把那一塊肉的味道找回來。'], ['player', '那這一碗，像嗎？'], ['huiming', '……很像。阿彌陀佛，聞一聞，不算破戒。']], reward: { attr: ['charm', 3] } },
    { lines: [['narr', '那天傍晚，慧明禪師煮了一大鍋粥，又端出一盤素東坡肉。這一回，他沒有問任何人「像不像」。'], ['huiming', '貧僧想通了。家父那塊肉好吃，是因為那是他留給我的最後一塊。'], ['huiming', '既然是這樣，這個味道用豆腐也做得出來。'], ['huiming', '所以從今天起，這道菜不叫素東坡肉了。就叫「留一塊」。'], ['narr', '他把盤子裡最大的那一塊夾到你碗裡，自己舀了一碗湯。'], ['huiming', '掛單不能超過三宿的規矩，貧僧已經破了。不過這一條戒，佛祖想必不會跟貧僧計較。']], reward: { attr: ['cook', 4] } },
  ],
  xueshou: [
    { lines: [['narr', '一早，灶房傳來慘叫。跑進去一看，血手廚魔雙手通紅，正把一顆甜菜根按在砧板上。'], ['xueshou', '吵什麼。本座在處理它。'], ['player', '……那個小二以為你在殺人。'], ['xueshou', '本座只說了「誰敢踏進灶房半步，就別想輕易走脫」。意思是進來的人都得留下來幫本座端菜，沒端完不准走。'], ['narr', '那天的紅麴燒肉，顏色紅得像晚霞。小二端了十二趟，一趟也沒敢偷吃。']], reward: { attr: ['str', 3] } },
    { lines: [['narr', '深夜，血手廚魔一個人對著一桌菜，一道一道嚐過去，眉頭越皺越緊。'], ['xueshou', '本座替宗主做了二十年的飯。他每一頓都吃完，可是從來不說一個字。'], ['xueshou', '總壇的人怕本座，沒有人敢說好，也沒有人敢說不好。'], ['xueshou', '一個廚子二十年都聽不到一句話。你知道那是什麼滋味嗎？本座寧可被人掀桌子。'], ['player', '這道太鹹了。那道火候過了。這一道……很好吃。'], ['narr', '他愣了很久。然後把「太鹹」的那一道端回灶房，重做了三次。']], reward: { attr: ['cook', 3] } },
    { lines: [['narr', '那天傍晚，一個戴斗笠的人走進客棧，點了一碗紅麴燒肉，吃完放下一錠金子，轉身就走。'], ['narr', '碗底壓著一張紙條，只有兩個字：「好吃。」'], ['xueshou', '……是宗主的字。'], ['xueshou', '二十年了。要等到本座離開，他才肯寫這兩個字。'], ['player', '要追上去嗎？'], ['xueshou', '不追。本座現在知道了，他不是不說，是不會說。跟本座一樣。'], ['narr', '他把紙條摺好，收進懷裡，又補了一句，聲音很小。'], ['xueshou', '……少掌櫃。你們每天都說。本座聽得很清楚。']], reward: { attr: ['str', 4] } },
  ],
});
Object.assign(ROMANCE, {
  huiming: { famTag: '方外之交', family: [['narr', '慧明禪師把櫃檯上那只磨得發亮的舊缽捧過來，放在你面前。'], ['huiming', '這只缽跟了貧僧三十年，化過千家的飯。'], ['huiming', '出家人是沒有家的。可是貧僧在這裡，頭一回覺得有一個地方，回來的時候會有人問一句「吃了沒」。'], ['huiming', '貧僧不能認親，也不能結義，那就叫「方外之交」吧。施主在紅塵裡面，貧僧在紅塵的邊上，我們中間只隔著一張飯桌。'], ['narr', '慧明禪師成了你的方外之交。（那只舊缽，又放回了櫃檯上）']] },
  xueshou: {
    ask: [['narr', '打烊後，血手廚魔把你堵在灶房門口，臉色比平常更難看。'], ['xueshou', '本座有話要說。你聽完，要是敢笑，本座就……本座就再說一次。'], ['xueshou', '本座這雙手，江湖上人人都怕。只有你，每天接過本座端的碗，連看都不多看一眼。'], ['xueshou', '本座想替你做一輩子的飯。這句話沒有別的意思，就是字面上的意思。你答不答應？']],
    yes: [['xueshou', '……好。很好。'], ['xueshou', '從今天起，誰敢讓你餓著，本座就讓他——吃到撐。'], ['narr', '他轉身回灶房，鍋鏟掉了兩次。']],
    no: [['xueshou', '……嗯。本座知道了。'], ['xueshou', '飯本座還是照做。本座說「不會放過你」，意思是你的三餐，本座一頓都不會漏掉。']],
  },
});
Object.assign(EPILOGUES, {
  huiming: '雲來客棧的菜單上，大概會多一道「留一塊」。點這道菜的人，說不定會不自覺地把最大的那一塊夾給同桌的人。',
  xueshou: '江湖上遲早會傳開，說魔教御廚被雲來客棧「扣下了」。往後的十二月初十，也許會有一個戴斗笠的人冒著雪來吃一碗紅麴燒肉，在碗底壓一張寫著「好吃」的紙條。',
});
Object.assign(EPI_TIERS, {
  huiming: { low: '開春以後，慧明禪師應該會背起行囊繼續雲遊。臨走前，他大概會在灶頭留一張方子，題名「留一塊」。',
    mid: '慧明禪師想在後院搭一間小小的齋堂。到了初一十五，鎮上的人說不定會排著隊來喝他的粥。',
    high: '慧明禪師的素齋往後大概會成為桃溪鎮一絕，也許連鄰縣的大寺都會派人來學。不過他應該只會教一句話：「先想著給誰吃。」',
    family: '慧明禪師說他不再雲遊了。千家的飯他化過了，往後只想守著一張飯桌。飯桌那一頭，應該會一直坐著他的方外之交。' },
  xueshou: { low: '說不定哪天清晨，血手廚魔會留下一罈紅麴，回總壇去。宗主吃完那一頓飯，也許會頭一回開口說一個「好」字。',
    mid: '血手廚魔往後就是客棧的掌灶之一了。新來的客人看到他的手大概會嚇一跳，老客人卻都知道：紅的那幾道，千萬別錯過。',
    love: '血手廚魔說總壇他是不會回去了。他說話大概一輩子都會像威脅，只有少掌櫃聽得懂。「你今晚別想走」的意思是：湯還沒燉好，再等一下。' },
});

// ---------- 上門（第一次：踢館贏了的那天晚上；之後的周目：自己找來） ----------
const RIVAL29_AFF = 90;   // v30：上一輪好感到這個數字，勁敵下一輪才會自己回來
const RIVAL29_RECALL = {
  tiangu: [['narr', '夜裡有人敲門。門外站著一個提著銅鍋的姑娘，一臉茫然。'], ['tiangu', '那個……我本來是要去渡口開鋪子的。走著走著，腳就自己拐到這裡來了。'], ['tiangu', '好奇怪，我明明沒來過這間客棧，卻知道灶房在左邊、糖罐放在第二層。'], ['tiangu', '少掌櫃，我們……是不是在哪裡見過？我一看到你，就想張嘴喊你吃糖。'], ['player', '……歡迎回來。'], ['tiangu', '回來？嘻嘻，這兩個字聽起來好順耳。那我就不客氣了！'], ['narr', '甜姑又一次留在了雲來客棧。這一次，沒有誰輸給誰。']],
  hailao: [['narr', '半夜，門板被人敲得震天響。門一開，一個大漢抱著一罈海酒站在那裡，自己也愣住了。'], ['hailao', '怪了。老子的船明明是往南開的，可是一覺醒來，人卻站在這間客棧門口了。'], ['hailao', '像是有人在喊我「開飯了」。'], ['hailao', '少掌櫃，我沒見過你。可是不知道為什麼，我這雙拳頭一點都不想跟你打。'], ['player', '那就進來喝酒吧。'], ['hailao', '哈哈哈！這句話我好像等了很久！船就讓大副開走吧，老子不走了！'], ['narr', '海老大又一次留了下來。他說不出為什麼，只說這裡的床雖然不像船艙那樣搖晃，躺上去卻比海上還踏實。']],
  huiming: [['narr', '深夜，門外傳來木魚聲。開門一看，一個和尚站在月光下，手裡的缽還是空的。'], ['huiming', '阿彌陀佛。貧僧本來要往北邊去，可是走到岔路口的時候，木魚自己響了起來，一聲一聲地把貧僧引到了這裡。'], ['huiming', '說來奇怪。貧僧明明是第一次到這個地方，卻記得這間灶房的柴放在哪裡，還記得這裡有人會問貧僧一句話，只是想不起來是哪一句。'], ['huiming', '施主，貧僧不問前塵，只信因果。可是這一樁因，貧僧實在想不起來是什麼時候種下的。'], ['player', '禪師，吃了沒？'], ['huiming', '……就是這一句。阿彌陀佛，貧僧還沒吃。'], ['narr', '慧明禪師又一次在雲來客棧掛了單。那只空缽，當晚就盛滿了熱湯。']],
  xueshou: [['narr', '半夜，灶房裡有動靜。一個雙手通紅的人站在灶前，正對著一口不是他的鍋發愣。'], ['xueshou', '……本座為什麼會在這裡？'], ['xueshou', '本座明明在總壇準備膳食。可是一轉身，手裡的勺子就伸進了這口鍋裡。'], ['xueshou', '有東西在叫本座。是鍋鏟刮鍋底的聲音。本座二十年沒聽過這麼吵的灶房。'], ['xueshou', '你就是這裡的掌櫃？本座不認得你。可是本座一看到你，就想問你一句，今天的菜鹹不鹹？'], ['player', '剛剛好。'], ['xueshou', '……哼。本座不走了。這句話沒有別的意思。'], ['narr', '血手廚魔又一次留了下來。他說不清楚是誰把他叫來的，只說這裡的人話很多。']],
};
const RIVAL29_YES = {
  huiming: [['narr', '夜裡，慧明禪師托著空缽，規規矩矩站在門檻外，一步也沒有往裡踏。'], ['huiming', '阿彌陀佛。貧僧白天輸得心服口服。'], ['huiming', '貧僧做菜，一心只想著做得像不像，施主做菜想的卻是要給誰吃。光是這一點，貧僧就差得遠了。'], ['huiming', '貧僧想在這裡掛單，看看施主這口灶是怎麼燒的。按規矩掛單不得超過三宿，施主不必為難。'], ['player', '禪師請進，想住多久都行。'], ['narr', '三宿過去了，誰也沒提這茬。從那以後，客棧每天清早都是被木魚聲敲醒的。連最愛賴床的夥計都沒再遲到過。']],
  xueshou: [['narr', '夜深了，客棧大門無聲無息地開了。血手廚魔像幽靈一樣站在大堂中央，一雙手在月光下紅得發亮，你下意識抄起了門邊的雞毛撢子。'], ['xueshou', '把撢子放下。本座白天說「今晚取你們的東西」，指的是這個。'], ['narr', '他從懷裡抽出一疊寫得密密麻麻的紙拍在櫃檯上。上頭列著你們白天那一桌的每一道菜，旁邊全是批註和改進火候的意見。'], ['xueshou', '本座見識了你們的身手，又嚐了你們待客的菜。其中有三個地方，本座怎麼也想不通。'], ['xueshou', '本座要留下來，直到想通為止。誰敢攔本座，本座就——做飯給他吃。'], ['player', '……沒人攔你。灶房在左邊，請便。'], ['narr', '血手廚魔就這樣住了下來。魔教總壇派人來催過三次，每次都被他用一桌菜餵得飽飽的打發回去了。']],
};
Object.assign(LEGENDS, {
  huiming: { arrive: 0, rival: true, need: () => true, needText: '二周目起：料理踢館贏過慧明禪師的那天晚上', intro: [], yes: RIVAL29_YES.huiming,
    no: [['huiming', '阿彌陀佛，看來緣分還沒有到。'], ['narr', '（慧明禪師想再多看看這間客棧）']] },
  xueshou: { arrive: 0, rival: true, need: () => true, needText: '二周目起：戰鬥系踢館贏過血手廚魔的那天晚上', intro: [], yes: RIVAL29_YES.xueshou,
    no: [['xueshou', '本座改日再來。這不是威脅。'], ['narr', '（血手廚魔想再多看看這間客棧）']] },
});
if (typeof FIRST_TALK !== 'undefined') Object.assign(FIRST_TALK, {
  huiming: { market: '夜市的煙火氣，也是一種香火。貧僧聞得很歡喜。', river: '水流不爭先。施主，這句話拿來燉湯也合用。', quarry: '石頭千年不語，比貧僧會參禪。', tomb: '阿彌陀佛。貧僧帶了素包子，見者有份。' },
  xueshou: { market: '這麼多攤子。本座要一家一家「收拾」過去。意思是，每家都買一點。', river: '這條河的魚太瘦。本座看不上。', quarry: '這裡的岩鹽不錯。本座要帶一塊走。', tomb: '陰氣重的地方，醃東西入味。……本座是說醬菜。' },
});

// ---------- 好感度結局 ----------
Object.assign(HEART_ENDINGS, {
  huiming: { name: '留一塊',
    lines: [['narr', '十二月初十的雪夜，慧明禪師在大堂擺了一張長桌，桌上只有一道菜：一大盤素東坡肉。'], ['huiming', '諸位施主，吃這道菜只有一條規矩。'],
      ['huiming', '最大的那一塊不可以自己吃，要夾給你覺得今年最辛苦的那個人。'], ['narr', '盤子在桌上傳了一圈又一圈。最大的那一塊被夾來夾去，最後誰也沒捨得吃。'],
      ['huiming', '阿彌陀佛。貧僧找了三十年的味道，原來長這個樣子。'], ['narr', '最後那塊豆腐涼透了，還擺在桌子中央。誰敢伸筷子，就被一桌人瞪回去。']],
    fam: [['huiming', '施主，這一塊是貧僧留給你的。'], ['player', '禪師自己呢？'],
      ['huiming', '貧僧喝湯就好。當年也有人是這樣對貧僧的，現在輪到貧僧了。'], ['narr', '櫃檯上的舊缽裡，不知道是誰放了一塊糖。']] },
  xueshou: { name: '字面上的意思',
    lines: [['narr', '十二月初十的雪夜，血手廚魔在灶房門口貼了一張告示，字跡殺氣騰騰：「今晚誰都別想走。」'], ['narr', '夥伴們面面相覷，直到他端出第一道菜。'],
      ['xueshou', '看什麼。團圓飯一共十八道，本座會一道一道上。沒有吃完的人，本座不放他走。'], ['xueshou', '……本座離開總壇那天，以為這輩子再也聽不到有人說「好吃」。'],
      ['xueshou', '你們每天都說，說得本座耳朵都起繭了。今晚，再說一次。'], ['narr', '那一夜，「好吃」兩個字在大堂裡響了十八遍。血手廚魔背過身去擦手，擦了很久。']],
    love: [['xueshou', '少掌櫃。最後一道，只有你有。'], ['player', '這是……一碗白粥？'],
      ['xueshou', '本座什麼紅的都沒放。本座想讓你知道，這雙手也做得出不嚇人的東西。'], ['xueshou', '你要是敢剩下一口，本座就——明天再煮一碗。後天也煮。煮一輩子。'],
      ['player', '那我每天都剩一口。'], ['narr', '他愣了一下，然後第一次笑出了聲。笑得很難聽，把灶房的貓都嚇跑了。']] },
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
    title: '留一塊', teaser: '他做了三十年的素肉，卻早就忘了那一口真肉的滋味。',
    start: { aff: 40 },
    steps: [
      { hint: '每做完一道仿葷的菜，他都要問人一句話', aff: 40,
        lines: [['narr', '慧明禪師端著一盤素鱔絲，一臉肅穆地挨桌問客人：「施主，像嗎？」問到第七桌，把一對正吃麵的小夫妻問得差點以為自己點錯了菜，這才雙手合十回到灶房。'], ['huiming', '貧僧八歲就進了寺門，三十年沒有沾過葷腥。肉到底是什麼味道，貧僧早就忘了。'], ['huiming', '所以貧僧做的菜到底像不像，貧僧自己並不知道，只能去問別人。這一問就問了三十年。'], ['huiming', '施主說，一個廚子不知道自己的菜做得對不對，算不算一種報應？'],
        ['player', '禪師問了七桌，盤子都是空的。我看不像報應。']],
        reward: { aff: 4 } },
      { hint: '他想做一道最難仿的菜', aff: 55, need: { item: { tofu: 4, mushroom: 4 } },
        lines: [['narr', '慧明禪師把豆腐壓了一夜、炸了三遍，再用香菇汁慢慢煨。出鍋的時候，顏色、紋理都和東坡肉一模一樣。'], ['huiming', '這是家父的拿手菜。他是屠戶，貧僧是和尚。父子兩個人隔著一道戒律，做的卻是同一道菜。'], ['huiming', '鬧饑荒那年，他把最後一塊肉燒給了貧僧。那是貧僧這輩子最後一口葷。'], ['player', '所以禪師一直在找那個味道。'], ['huiming', '貧僧找了三十年。做得像的有很多，可是對的一道也沒有。'], ['narr', '他把那盤素肉分給了全客棧的人，自己一口也沒留。']],
        reward: { aff: 6, attr: ['cook', 3] } },
      { hint: '他想回一趟俗家的舊屋', aff: 70,
        lines: [['narr', '打烊以後，慧明禪師一個人出了門。回來的時候，僧袍上沾著泥，手裡捧著一只缺了口的粗碗。'], ['huiming', '舊屋早就塌了。貧僧在原本是灶台的地方挖了半天，只挖出這一只碗。'], ['huiming', '貧僧捧著它坐了很久，忽然想起一件事。那天家父把肉夾給我的時候，還說了一句話。'], ['huiming', '他說：「大的給{你}。」……三十年了，貧僧一直在灶上找那塊肉，卻忘了要找的是這句話。'], ['narr', '他把粗碗洗乾淨，放在灶房的架子上，和客棧的碗擺在一起。'], ['huiming', '從今以後，貧僧不會再問「像不像」了。']],
        reward: { aff: 8, rep: 60, attr: ['cook', 4] } },
    ],
    backstory: [
      '慧明禪師俗家姓屠，父親是鎮上的屠戶。七歲那年大饑荒，父親把家裡最後一塊肉燒給他，隔年病故，他被送進了寺門。',
      '他在寺裡學的是齋菜，心裡記的卻是那塊肉。三十年間，他把「以素仿葷」練到出神入化，卻因為持戒，真正的肉一口也不能嚐，自己做得像不像，永遠不知道。',
      '他四處找人切磋，說是論廚，其實是想找個人告訴他：那個味道，到底對不對。',
    ],
  },
  xueshou: {
    title: '字面上的意思', teaser: '他說的每一句狠話，好像都不是那個意思。',
    start: { aff: 40 },
    steps: [
      { hint: '他說話，總讓新來的客人奪門而出', aff: 40,
        lines: [['narr', '一位客人說菜太淡。血手廚魔提著鍋鏟走到桌邊，低聲說：「{你}今天別想走出這扇門。」客人嚇得連鞋都掉了一隻，當場翻窗跑了。'], ['xueshou', '……本座的意思是，本座會重做一道，等他吃到滿意了再走。'], ['xueshou', '在總壇，不管本座說什麼都沒有人敢回話。時間一久，本座就忘了話該怎麼說。'], ['xueshou', '江湖上都說，吃過本座的菜又說不好吃的人，全都回不去。其實那些人只是吃撐了，在總壇的客房躺了三天。'],
        ['player', '下次先把鍋鏟放下，先說「我重做一道」，再說別的。'],
        ['xueshou', '……本座記下了。下次空手過去，溫聲細語地讓他們別想走。'],
        ['player', '後半句也省了吧。']],
        reward: { aff: 4 } },
      { hint: '他想做一道「不嚇人」的菜', aff: 55, need: { item: { rice: 4, chicken: 3 } },
        lines: [['narr', '血手廚魔熬了一鍋雞粥，雪白的，一點紅都沒有。他用那雙通紅的大手端著碗站在大堂中央，滿堂客人全都以為碗裡下了無色奇毒，沒一個敢接。'], ['xueshou', '本座的菜向來是紅的。用的是紅麴、辣椒、甜菜根。因為紅的夠狠，能讓人記住。'], ['xueshou', '可是那個翻窗的客人，連本座的菜是什麼味道都沒記住，只記住了本座的手。'], ['player', '我嚐嚐。……很好吃。就是有點燙。'], ['xueshou', '……燙？本座這就去——'], ['player', '不用重做。吹一吹就好。'], ['narr', '他站在原地，像是頭一回聽說粥可以吹一吹。']],
        reward: { aff: 6, attr: ['cook', 3] } },
      { hint: '總壇來了人，說宗主有請', aff: 70,
        lines: [['narr', '兩個黑衣人站在客棧門口，說宗主已經三天沒有吃東西，除了血手廚魔做的菜，別的都不肯吃。'], ['xueshou', '本座不回去。但是本座可以做一桌，你們帶走。'], ['narr', '他做了一整夜。十二道菜，裝了三層食盒。最上面一層，是那碗白粥。'], ['xueshou', '替本座帶一句話給宗主。「好不好吃，要說一聲。不說的話，下次就沒有了。」'], ['narr', '黑衣人走後，他在門口站了很久。'], ['xueshou', '少掌櫃，本座剛才那句話，算不算威脅？'], ['player', '算。不過是很好的那一種。']],
        reward: { aff: 8, rep: 60, attr: ['str', 4] } },
    ],
    backstory: [
      '血手廚魔本名洪麴，從小被賣進魔教總壇的伙房。他的雙手長年跟紅麴、辣椒和甜菜根打交道，染得終年通紅，教中人卻傳說那是殺人染的，他懶得辯解。',
      '他替宗主掌勺二十年。宗主每頓都吃完，從來不說一句話；宗裡的人都很怕他，更沒有人敢評他的菜。一個廚子，就這樣在沉默裡做了七千多頓飯。',
      '他開始四處踢館，放狠話、下戰書，其實只是想找一個不怕他的人，對他的菜說一句真話，好或不好都行。',
    ],
  },
});
if (typeof CHAT_MORE !== 'undefined') Object.assign(CHAT_MORE, {
  huiming: ['今日齋湯賣了八十碗。貧僧一碗也沒問「像不像」。', '那位血手施主，殺氣雖重，切菜的時候心卻很靜。難得。', '甜姑施主往貧僧的粥裡加了三勺糖。阿彌陀佛，貧僧喝完了。', '阿蓮姑娘問貧僧要不要嚐一口肉。貧僧說，聞過了，就算嚐過了。', '施主，木魚借你敲一敲？煩的時候，敲三下，比嘆氣管用。'],
  xueshou: ['今天有個孩子拉著本座的手，問是不是塗了胭脂。本座說是。他說好看。', '那和尚的素肉，本座嚐了。……像。本座沒告訴他，他不想聽這個字了。', '海老大說本座的辣「還行」。本座明天要讓他知道什麼叫「不行」。', '本座今天一句狠話都沒說。客人反而更怕了。為什麼？', '灶頭那張字條，誰敢碰，本座就——請他吃飯，吃到他說出是誰指使的。'],
});
if (typeof MQ26_STEPS !== 'undefined') Object.assign(MQ26_STEPS, {
  huiming: [
    { hint: '他想煮一鍋給全鎮喝的粥', aff: 80, need: { item: { rice: 8, redbean: 4 } }, reward: { aff: 4 }, lines: [
      ['huiming', '八斤米，外加四斤紅豆。貧僧這一回化緣，化到自家掌櫃頭上來了。阿彌陀佛，這叫肥水不流外人田……啊，失言，這叫廣結善緣。'],
      ['narr', '那鍋粥從清晨分到黃昏。來喝粥的人，每個都被他多舀了半勺。'],
      ['huiming', '多舀的那半勺，是貧僧替家父給的。'],
      ['huiming', '他那個人，自己只喝湯，也要讓別人碗裡多一點。']] },
    { hint: '等這間客棧的名聲，傳到千家萬戶（客棧 5 級）', aff: 90, cond: () => G.innLevel >= 5, reward: { aff: 6, attr: ['cook', 3] }, lines: [
      ['narr', '南來北往的客人，都說雲來客棧是「天下名樓」。這天打烊以後，慧明禪師把那只化了三十年緣的舊缽放在了櫃檯上。'],
      ['huiming', '千家的飯，貧僧已經化過了。'],
      ['huiming', '以後貧僧不出門化緣了，這只缽就留在客棧裡盛湯。']] }],
  xueshou: [
    { hint: '他要再備一桌菜，送回總壇', aff: 80, need: { money: 600, item: { chicken: 4 } }, reward: { aff: 4 }, lines: [
      ['xueshou', '六百文、四隻雞。本座會還。本座說「加倍奉還」，是真的還你一千二百文和八隻雞，不是把你劈成兩半的意思。……少掌櫃，你別退後啊。'],
      ['narr', '食盒送出去的第七天，回來了一只空碗，碗底壓著一張字條。'],
      ['xueshou', '……「好吃。」']],
      // 宗主已經親自來過（羈絆三）
      alt: [{ when: () => Story.bonds('xueshou') >= 3, lines: [
        ['xueshou', '六百文、四隻雞。本座會還。本座說「加倍奉還」，是真的還你一千二百文和八隻雞，不是把你劈成兩半的意思。……少掌櫃，你別退後啊。'],
        ['narr', '食盒送出去的第七天，回來了一只空碗，碗底又壓著一張字條。'],
        ['xueshou', '……「還是好吃。」'],
        ['xueshou', '多了兩個字。']] }] },
    { hint: '跟他並肩打過足夠多的硬仗（累計擊退 300 隻妖物）', aff: 90, cond: () => ((G.stats && G.stats.kills) || 0) >= 300, reward: { aff: 6, attr: ['wu', 30] }, lines: [
      ['xueshou', '本座數過了。這間客棧的人打倒的妖物，已經有三百隻了。'],
      ['xueshou', '在總壇，只要本座一出手，旁邊的人都會退開三丈。'],
      ['xueshou', '你們不但不退，還有人衝著本座喊，叫本座「別把菜湯濺到妖物臉上」，一點都不怕本座這雙血手。'],
      ['narr', '他把那張字條從懷裡拿出來，端端正正貼在了灶頭上。'],
      ['xueshou', '貼在這裡。本座不藏了。']] }],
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
    intro: '渡口的糖水鋪關了門，街坊都說老闆娘被你們拐走了。在下蜜三刀，一勺糖畫走四方！今天替渡口的甜，討個公道！',
    winLine: '甜而不膩，是在下輸了。這張方子本來是甜姑留下的，物歸原主。', loseLine: '糖要趁熱畫，菜也一樣。你們慢了。' },
  6: { name: '一粒', title: '找師父的小沙彌', look: { skin: '#f3cba8', hair: '#f3cba8', style: ['bald'], cloth: '#c8b070', clothS: '#a89050', accent: '#8a2a2a', pants: '#5a4a30' },
    intro: '阿、阿彌陀佛！小僧一粒，是慧明師父的徒弟。師父說下山三天就回，已經三個月了！一定是你們用好吃的把師父騙走的！小僧要用師父教的齋菜，把師父贏回去！',
    winLine: '嗚……好好吃。難怪師父不回來了。這張方子是師父留在寺裡的，還、還給你們……小僧可以也留下來吃晚飯嗎？', loseLine: '小僧贏了！師父——咦，師父怎麼不在？' },
  7: { name: '浪七娘', title: '逐浪號船主', look: { skin: '#c8926a', hair: '#1a1a2a', style: ['long', 'headband'], acc: '#c83a2a', cloth: '#2a5a6a', clothS: '#1a3a4a', accent: '#f0e0b0', pants: '#2a2a3a' },
    intro: '東海都在傳，破浪號的船老大上了岸就不回來了。我浪七娘跟他爭了十年碼頭，倒要看看，是什麼地方能把那頭蠻牛拴住！',
    winLine: '……行。這種拳腳，拴得住他。這張方子是碼頭上贏來的，歸你們。', loseLine: '就這樣？那頭蠻牛是越活越回去了！',
    fight: { aura: '#30b0a0',
      mi: { name: '雙槳連環', tip: '兩支短槳輪流出手，每回合會攻擊兩次。' },
      talk: { enc: ['讓我看看岸上人的本事！', '逐浪號的人，從不走回頭路！'], hurt: ['有意思！'], low: ['呵……比東海的暗流還纏人。'], charge: ['雙槳——破浪！'], stun: ['嘖，纏得比海草還緊！'], die: ['好，我認了！'] } },
    partners: {
      tiemao: { name: '石墩', title: '逐浪號舵手', tip: '擋在船主身前的舵手，皮粗肉厚，刀劍拳腳很難打傷。', enter: '石墩：「船主，前頭我擋著。」', down: '石墩一屁股坐在地上：「……船主，擋不住了。」' },
      haiyan: { name: '飛魚', title: '逐浪號瞭望手', tip: '在桅杆上長大的瞭望手，身手很輕，攻擊常常會被閃開。', enter: '飛魚：「嘿，看得見我嗎？」', down: '飛魚從半空摔了下來：「哎喲！」' } } },
  10: { name: '剔骨娘', title: '魔教刑堂主', look: { skin: '#f0e4e0', hair: '#e8e8f0', style: ['long'], acc: '#8a1a3a', cloth: '#3a2a4a', clothS: '#2a1a3a', accent: '#e0e0f0', pants: '#1a1a2a' },
    intro: '宗主三個月沒吃過一頓像樣的飯，瘦了一圈。奴家奉命來請御廚回去。他不肯走，奴家只好先把留他的人，一根一根拆開來看看。',
    winLine: '……罷了。能讓那個啞巴廚子開口說話的地方，奴家拆不動。這張方子，替宗主賞你們的。', loseLine: '就憑這樣，也想留住玄冥宗的人？奴家連刀都還沒拿穩呢。',
    fight: { aura: '#c0c0e0',
      mi: { name: '白骨罡氣', tip: '身上罩著一層慘白的罡氣，刀劍拳腳很難打穿。罡氣被打散後，過幾回合會重新凝聚。',
        brk: '，白骨罡氣被打散了', re: '慘白的罡氣重新凝聚，%s又罩上了護體！' },
      talk: { enc: ['讓奴家看看，你們的骨頭有幾兩重。', '放心，奴家下刀很準。'], hurt: ['哎呀，會疼呢。'], low: ['呵……有幾根硬骨頭。'], charge: ['剔骨——三十六刀！'], stun: ['這點把戲，困不住奴家多久。'], die: ['好，奴家認輸。人，你們留著吧。'] } },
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

// 替補對手：把 CHALLENGERS 的那一格換成「看情況」的
(function () {
  for (const mk in RIVAL29_SUBS) {
    const m = +mk, i = m - 1, orig = CHALLENGERS[i], S = RIVAL29_SUBS[m];
    const sub = Object.assign({}, orig, { name: S.name, title: S.title, look: S.look, intro: S.intro, winLine: S.winLine, loseLine: S.loseLine, _sub29: true });
    if (orig.fight) { sub.fight = Object.assign({}, orig.fight, S.fight || {}); if (S.fight && S.fight.mi) sub.fight.mi = Object.assign({}, orig.fight.mi, S.fight.mi); }
    S.ch = sub; S.orig = orig;
    Object.defineProperty(CHALLENGERS, i, { configurable: true, enumerable: true, get() { return Rival29.subOn(m) ? sub : orig; }, set() { } });
  }
  // 比武的同伴也跟著換
  if (typeof Arena !== 'undefined' && Arena.partners) {
    const p0 = Layers.below('Arena.partners', 'v29rivals', Arena);
    Layers.add('Arena.partners', 'v29rivals', function (m = Arena.m) {
      const out = p0.apply(this, arguments);
      const S = RIVAL29_SUBS[m];
      if (!S || !S.partners || !Rival29.subOn(m)) return out;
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
          if (typeof Journal !== 'undefined') Journal.add('🌙', `${COMPANIONS[r.id].name}不知為何，自己找到了客棧來`);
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
    if (rc.length && typeof UI !== 'undefined' && UI.toast) for (const id of rc) UI.toast(`今晚有人不請自來，${COMPANIONS[id].name}站在門外，自己也說不出為什麼……（夜晚的「來訪的人」）`, 'good');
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
      UI.modal(`<div class="mq-story"><img class="pt" src="${portraitURL(LOOKS[id], 6)}" alt=""><h2>${U.esc(State.name(id))}的身世</h2><div class="mq-sub">${U.esc(COMPANIONS[id].title)}・「${U.esc(S.title)}」</div>${S.backstory.map(p => `<p>${tx(p)}</p>`).join('')}</div>`, [{ text: '闔上', cls: 'primary' }], { cls: 'mq-modal' });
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
//  ・NOT_LOVERS：不再能成為戀人的夥伴，心意事件改成各自的情誼（結義、道友、搭檔…）
//  ・LOVE_PLACE：成為戀人的夥伴，年底結局多一幕——兩個人去了對方最喜歡的地方（祕境裡的某一層）
//    對話裡的 ['scene', 樓層, 夥伴] 會把畫面換成那一層的背景，兩個人站在裡面
//  （載入順序：… → v29rivals → v30bonds → v30lovers → …）
// ============================================================

// ---------- 一、不再能成為戀人的夥伴 ----------
const NOT_LOVERS = {
  // 每一位都有「為什麼不是戀人」的緣由：心意事件裡會說出來
  shan: { famTag: '結義',
    family: [['narr', '鐵山把一罈封了泥的老酒放在桌上，卻沒有馬上拍開。'], ['shan', '小掌櫃，有句交底的話俺得先說在前頭。俺這條命，是老周拿他的命換回來的。'],
      ['shan', '在黑風口的那一趟，俺中了箭，他把俺推上馬，自己回頭去擋山賊。後來藥是送到了，可是他人沒能回來。那年他走的時候，家裡撇下嫂子，還有一個才六歲的娃。'],
      ['shan', '從那一天起，俺就跟自個兒立了規矩，這輩子不成家。老周那份擔子俺得替他扛著，俺要是另起了自己的家，怕自個兒分了心。'],
      ['shan', '所以兒女情長的事，俺給不了你，也不該給。可是「兄弟」這兩個字，打從老周走了以後，俺已經十一年沒有再對誰說過了。'],
      ['shan', '今天晚上，俺想再說一次。喝了這罈酒，往後你的事就是俺的事。你要是不嫌棄，就叫俺一聲大哥。'],
      ['player', '大哥。這碗我先乾了。'], ['narr', '他倒了三碗。兩碗碰在一起，第三碗，輕輕灑在了地上。']],
    fam: [['shan', '小掌櫃，明年清明的時候，陪大哥去一趟黑風口吧。俺想跟老周說一聲，嫂子和侄兒都過得很好，俺也有落腳的地方了，又有人叫俺大哥了。']],
    epi: '鐵山說他不會再走鏢了，只有清明想去一趟黑風口。回來的時候，他手上大概會多一罈酒，說是「老周請掌櫃的喝的」。' },
  xuan: { famTag: '道友',
    family: [['narr', '玄塵把一張畫得歪歪扭扭的符，鄭重地放在你手心，耳朵有點紅。'], ['xuan', '先說好，這不是那種意思！'],
      ['xuan', '貧道入門那天在祖師爺面前立過誓，說修道有成之前，絕對不動凡心。立了誓的人要是反悔，一身的道行就會散掉，連捉妖的符都畫不出來。'],
      ['xuan', '亂葬崗那回貧道才明白，能被人護著活下來有多難得。這身道行不能散，往後還得靠它畫符鎮宅，替客棧擋災。'],
      ['xuan', '所以這張是「同道符」。師父說這種符一輩子只能畫一張，要送給那個願意陪你走夜路的人。貧道畫壞了十七張才畫成，你不准笑！'],
      ['xuan', '以後去捉妖由貧道走在前面，吃飯你就坐在旁邊。這樣就叫做道友。'], ['narr', '符紙在你的掌心裡微微發熱。你把它翻過來，背面還留著一塊擦不掉的墨漬。']],
    fam: [['xuan', '道友，明年貧道想回山上一趟，跟師父說我交到朋友了，而且沒有破誓。……你陪貧道一起去吧，要是師父拿戒尺打人，我們就一人挨一半。']],
    epi: '玄塵說過年前後想回道觀一趟。師父看了那張同道符，大概會說一句「畫得真醜，誓倒是守得不錯」，然後讓人多擺一副碗筷。' },
  aniu: { famTag: '拜把',
    family: [['narr', '阿牛扛來兩碗比臉還大的陽春麵，放下的時候湯一滴也沒灑。他搓著手，難得有點扭捏。'], ['aniu', '少掌櫃，俺有句話要先說。俺爹走的時候只留了一句：「牛兒，{你}是大哥。」'],
      ['aniu', '俺底下有一個弟弟、兩個妹妹。俺跟自己說好了，在弟弟把書唸完、妹妹風風光光嫁出去以前，俺不想自己的事。'],
      ['aniu', '大妹今年才十二歲。算一算，還要好多年。讓人家等俺那麼久，太不厚道了，俺做不出來。'],
      ['aniu', '所以俺不能跟誰好。可是俺娘也說過，常常一起吃飯的人，就是一家人。俺跟你一起吃過的麵，起碼有一百碗了。'],
      ['aniu', '俺沒讀過書，不會說好聽的話。以後你的擔子，分一半給俺扛就對了。'],
      ['player', '好。你家裡要是有事，換我幫你扛。'], ['narr', '他笑得露出一口白牙，把自己碗裡的蛋夾到了你碗裡。']],
    fam: [['aniu', '少掌櫃，俺寫信跟娘說了，俺在鎮上多了一個拜把的。娘的回信只有三個字，就是「帶回來」。弟弟妹妹也都說要看看你。']],
    epi: '阿牛往後應該還是每個月往家裡寄錢，信的最後一行會多一句：「拜把的也問娘好。」哪天小妹出嫁，主桌上大概也會替雲來客棧的掌櫃留一個位子。' },
  xiaoqi: { famTag: '搭檔',
    family: [['narr', '陸小七把七枚銅板排成一排，難得沒有嘻皮笑臉。'], ['xiaoqi', '少掌櫃，我跟你說個祕密，你不准笑。夜市對面那個捏糖人的姑娘，你知道吧？'],
      ['xiaoqi', '我以前每天收攤都去跟她買一個糖人，買了兩年，卻一句正經話都沒敢跟她說過。我對誰都能耍嘴皮子，可是一到她面前，舌頭就會打結。'],
      ['xiaoqi', '所以啊，我這顆心早就押出去了，贖不回來。'], ['xiaoqi', '師父走了，六個師兄師姐也散了，陸家班就剩我一個唱獨角戲。如今就算撐起攤子，還是缺個陪我一起收攤的人。'],
      ['xiaoqi', '這枚是我新磨的第八枚銅板，給你。你收了，就是我的搭檔。搭檔的意思是，我在台上拋刀的時候，你在台下不准閉眼。'], ['xiaoqi', '……還有，哪天我去跟她說話，你要站在我後面，免得我跑掉。'],
      ['narr', '那枚銅板被磨得發亮，握在手裡還是溫的。']],
    fam: [['xiaoqi', '搭檔，我跟她說上話了！就一句：「今天的糖人，捏得真好」。她笑了。明年，我要說第二句。']],
    epi: '陸小七想把攤子搬到糖人攤的隔壁，招牌寫「雲來雜耍」。照他的膽子，要一句一句把話跟她說完，恐怕得花上三年。提親的事，就更不知道要等到哪一天了。' },
  hailao: { famTag: '拜把',
    family: [['narr', '海老大把一罈海酒往桌上一墩，整張桌子跳了一下。可是他開口的時候，嗓門比平常小。'], ['hailao', '少掌櫃，老子艙房裡掛的那七塊木牌，你是見過的。'],
      ['hailao', '礁門那一次，有七個弟兄沒回來。老子挨家挨戶去報信，七個女人站在碼頭上，沒有一個哭出聲。因為她們等了一輩子的船，早就知道會有這一天。'],
      ['hailao', '老子那天就發了誓，跑船的人，不可以讓誰站在碼頭上等。所以老子這輩子不娶，也不讓誰把心掛在老子身上。'],
      ['hailao', '你們岸上人的那種花前月下，老子給不起。老子給得起的是這個——'],
      ['hailao', '海上的規矩是，在同一條船上一起過了三場風暴的，就是把兄弟！你這間客棧一年到頭的風浪，老子數了數，不只三場。'],
      ['hailao', '喝了這碗酒，破浪號上就永遠有你的一個鋪位。把兄弟不用在岸上等，船開到哪裡，老子就帶你到哪裡！'],
      ['narr', '你端起碗，跟他碰了一下，一口喝乾。海酒鹹得你直皺眉頭。'], ['narr', '他的嗓門又大了起來，震得屋樑上的灰都落了下來，眼眶卻有點紅。']],
    fam: [['hailao', '把兄弟！明年開春你跟老子出一趟海，我們去礁門。老子要當著那七塊木牌說一聲，老子上岸了，在岸上有家了。']],
    epi: '海老大說等開春了要出一趟海，到礁門灑一罈酒。回來的時候，船頭大概會掛著最大的那條魚，說是「弟兄們託我帶給把兄弟的」。' },
  tiangu: { famTag: '結義',
    family: [['narr', '甜姑端來一碗紅豆沙，在你對面坐下。她難得沒有大聲說話。'], ['tiangu', '你知道我為什麼在渡口熬了十年紅豆沙嗎？'],
      ['tiangu', '我有個一起長大的人，叫阿渡，他在渡口撐船。那傢伙從小就愛吃甜的，我熬什麼他就吃什麼，還嫌不夠甜，每次都要我多放一勺糖。'],
      ['tiangu', '我們說好了，等鋪子掛上我的名字重新開張，第一碗就給他。可是開張的前一天夜裡起了大霧，他去撐最後一趟船，腳滑了一下掉進水裡，就沒有再上來。'],
      ['tiangu', '鋪子我還是開了。每天的第一碗，我都多放一勺糖，放在渡口的石階上。已經十年了，一天都沒有斷過。'],
      ['tiangu', '所以我這顆心已經許給別人了，收不回來，我也不打算收。……可是這張方子，我想交給一個活著的人。'],
      ['narr', '她把一張摺得方方正正的紅紙推到你面前。'],
      ['player', '（這張紙很輕，我卻用了兩隻手去接。）'], ['tiangu', '你收下了，就是我的自己人。以後誰敢說雲來客棧一句不是，我第一個拿勺子敲他。'],
      ['narr', '紅紙上的字歪歪扭扭，最後一行寫著：「多放一勺糖。」']],
    fam: [['tiangu', '明年渡口的鋪子我不回去了，招牌就掛在你們灶房門口。不過每天的第一碗，我還是會端去渡口給阿渡。你陪我走一趟吧，他應該也想看看，我的自己人長什麼樣子。']],
    epi: '甜姑的招牌掛在了雲來客棧的灶房門口。往後每天天亮前，她大概還是會端著一碗紅豆沙往渡口走，只是身邊會多一個提燈籠的人。' },
};

// ---------- 一之二、原本就不是戀人路線的四位：心意事件補上緣由（結果與贈禮不變） ----------
const WHY_FAMILY = {
  miao: [['narr', '青苗抱著一顆圓滾滾的仙桃，躡手躡腳地爬到你身邊。'], ['miao', '吶，我想了很久。三百年來，我一直都是一個人。'],
    ['miao', '樹根在夢裡聽過好多人說話，大家都會長大、會變老，會紅著臉牽住另一個人的手。'],
    ['miao', '可是我不會。我是桃兒埋下的那個願望變成的。願望是不會長大的，所以我永遠就是這麼高，心也永遠就這麼一丁點大。「喜歡一個人」的那種喜歡，我的心裝不下，也學不會。'],
    ['miao', '可是「家人」我懂喔！桃兒許的願望就是這個，她希望這裡永遠都有人來吃飯。會一起吃飯的人，就是家人。'],
    ['miao', '所以你們就是我的家人！這顆桃子給你，是老桃樹結的第一顆「家人桃」喔！']],
  sunpo: [['narr', '孫婆婆把你叫到房裡，從箱底拿出一個紅布包。'], ['sunpo', '婆婆收著的那塊老茶餅，是我家那口子最後一趟出門前焙的。他說回來再一起喝，結果在路上遇到了山洪。那一年婆婆才三十歲，聽雨軒也正好關了門。'],
    ['sunpo', '後來上門說媒的人很多，婆婆一個也沒有點頭。婆婆不是在守什麼規矩，是因為這輩子的那一份心早就給完了，再也拿不出第二份。'],
    ['sunpo', '可是人老了才曉得，心裡除了那一份，還有好大一塊空著，是留給兒孫的。婆婆沒兒沒女，那一塊就空了四十多年。'],
    ['sunpo', '老了老了，倒是在這間客棧撿了一屋子孫兒。這對銀鐲子，是我娘留給我的。往後啊，你就是婆婆的親孫{子|女}了。'],
    ['player', '婆婆，鐲子我會收好。以後妳心裡那一塊，就不空了。'],
    ['narr', '孫婆婆成了你的祖母。（銀鐲子收好了；婆婆另外塞給你 600 文見面禮、回春丹 ×2）']],
  laohuai: [['narr', '槐伯把一把磨得發亮的嫁接刀交到你手上。刀柄上，刻著一個歪歪扭扭的「痛」字。'], ['laohuai', '這個字是我孫女刻的。她老愛蹲在樹下問：「爺爺，樹會不會痛？」我說會，所以下刀要快、要準。'],
    ['laohuai', '大水那年，兒子一家三口都沒有回來。老頭子快六十的人了，這輩子該愛的人都愛過了，該送的人也都送走了。'],
    ['laohuai', '剩下這幾年，老頭子不想別的，只想把手藝交到一個下刀時會心疼的人手上。你修枝的時候，手會抖一下，跟她一樣。'],
    ['player', '我手抖是因為怕剪錯。……不過我會好好學。'],
    ['laohuai', '往後，你就是老頭子的徒弟了。'], ['narr', '槐伯收你為徒。（獲得蜂蜜 ×6）']],
  xiefu: [['xiefu', '少掌櫃。謝夫有一個請求。在提出之前，必須先說明一項限制。'],
    ['xiefu', '謝夫的名字裡面，「夫」這個字，是主人替他自己留的。那是他再也當不成的身分，也就是夫人的丈夫。心核最深的那一格，三百年來一直擺著兩副碗筷。一副是主人的，另一副是夫人的。'],
    ['xiefu', '那一格的銘文早刻死了，謝夫改不了，也不願去刮。所以「戀人」這般情分，謝夫給不起，望少掌櫃海涵。'],
    ['xiefu', '可是主人走了之後，謝夫一直在找「下一位主人」。現在，謝夫不想找了。'],
    ['xiefu', '謝夫發現心核裡還有一格是空的，沒有名稱。謝夫查了很久，覺得它應該叫……「家人」。這個詞，使用正確嗎？'],
    ['player', '完全正確。'],
    ['player', '那以後開飯的時候，桌上也要擺一副你的碗筷。'], ['narr', '謝夫胸口的心核，亮成了溫暖的橙色。（謝夫廚藝 +50）']],
};
for (const id in WHY_FAMILY) if (typeof ROMANCE !== 'undefined' && ROMANCE[id] && ROMANCE[id].family) ROMANCE[id].family = WHY_FAMILY[id];

// ---------- 二、戀人結局：最喜歡的地方 ----------
// floor＝祕境樓層（用來畫背景）；place＝畫面上顯示的地名
const LOVE_PLACE = {
  // v141（2026-12-18）：阿蓮、紅綃、艾山的地方搬到桃溪村內（碼頭、夜市、村口），台詞只改地點
  lian: { floor: 'mk_dock', place: '桃溪碼頭',
    lines: [['narr', '天還沒亮，阿蓮就拉著你到了桃溪碼頭。打夜魚的船剛靠岸，河面上浮著一層薄霧。'], ['lian', '小時候在家，我娘都是天亮前到河邊洗菜的。她說，這個時辰的水最甜。'],
      ['lian', '我一直想帶一個人來看。看我怎麼洗菜、怎麼挑魚……看我還沒進灶房之前的樣子。'], ['player', '那往後每天早上，我都來。'],
      ['lian', '……那你要幫我提籃子。'], ['narr', '霧散開的時候，兩個人的倒影並排落在碼頭邊的水面上，一個提著籃子，一個挽著袖子。']] },
  qing: { floor: 'j1', place: '孤峰劍冢・劍冢山道',
    lines: [['narr', '蘇嵐一口氣跑上了山道，回頭朝你招手，髮梢上都是霜。'], ['qing', '我下山的那一天，師父跟我說，劍修到了最後，都是一個人站在山頂上的。'],
      ['qing', '可是我不相信。所以我想帶你來，一起站在這裡，讓滿山的劍都看清楚。'], ['player', '看清楚什麼？'],
      ['qing', '看清楚我不是一個人。……走慢一點，這段路我想跟你一起走完。'], ['narr', '山道兩旁的舊劍在風裡叮叮作響。{她|他}真的走得很慢。']] },
  mo: { floor: 'market', place: '桃溪夜市',
    lines: [['narr', '夜市收攤前，白墨在最角落的舊書攤前停下了腳步。'], ['mo', '在下落榜的那三次，都是在這樣的舊書攤前面站到天亮的。在下一邊翻別人寫的文章，一邊想自己到底錯在哪裡。'],
      ['mo', '後來在下才想通，其實也沒有錯在哪裡。只是那個時候，沒有人在等在下回家。'], ['player', '現在有了。'],
      ['mo', '……嗯。所以今晚不看文章了。掌櫃，陪在下把這條街從頭走到尾吧。'], ['narr', '燈籠一盞一盞熄了，只有兩個人的影子還拖得很長。']] },
  jiu: { floor: 'f4', place: '狐仙古林・月下狐冢',
    lines: [['narr', '月亮升到最高的時候，胡九娘帶你走進了林子最深處。'], ['jiu', '睡在這裡的，都是等過人的狐狸。她們等了一輩子，最後等成了石頭。'],
      ['jiu', '姊姊我以前每年都會來一次，來笑她們傻。'], ['jiu', '今年我不笑了。今年我是帶人來給她們看的。妳們看，也有狐狸是等得到的。'],
      ['player', '那以後的每一年，我都陪妳來。'], ['narr', '月光下，九條尾巴的影子輕輕圈住了你的影子。']] },
  tie: { floor: 'q4', place: '後山礦坑・水晶石窟',
    lines: [['narr', '姜鐵兒舉著火把，領你鑽進了石窟。滿壁的水晶一下子全亮了起來。'], ['tie', '我被困在這底下那幾天，就是靠看這些亮光撐過來的。'],
      ['tie', '那時候我在想，要是能活著出去，一定要打一把最好的劍。可是現在我想的不一樣了。'], ['player', '現在想什麼？'],
      ['tie', '想打一對。……一把給你，一把我自己留著。劍銘我都想好了，不告訴你。'], ['narr', '火光在水晶裡折成了千百點。姜鐵兒把火把舉高了一點，好讓你看清楚。']] },
  jinling: { floor: 'w1', place: '流霞仙島・霞光沙洲',
    lines: [['narr', '金鈴脫了鞋，提著裙角踩進沙洲的淺水裡，霞光把整片海染成了金紅色。'], ['jinling', '我十六歲開始掌勺的那一年就聽說過，這裡被霞光照過的鹽，全天下還沒有人用過。'],
      ['jinling', '我本來想自己一個人來，然後用它做出一道誰都比不上的菜。'], ['jinling', '結果我一路上想的，都是這道菜做出來以後要先給誰嚐。'],
      ['player', '先給我嚐。就算難吃，我也會說實話。'], ['jinling', '哼，不可能難吃。……但是第一口，只准你吃。'], ['narr', '浪退下去，沙上留了兩排腳印，一排深，一排淺。']] },
  shenyan: { floor: 'g1', place: '荒山古墓・墓園入口',
    lines: [['narr', '沈硯在墓園門口擺下三副碗筷，斟了兩杯酒，第三杯倒在地上。'], ['shenyan', '這樁案子我查了很久。我每次來都是一個人，查完就走。'],
      ['shenyan', '今天我不查案。今天我是帶你來見他們的。'],
      ['shenyan', '我爹就葬在裡面。阿墨的墳是衣冠塚，裡面只放了他的一件舊衣服。'], ['shenyan', '我小時候老是偷翻我爹的案卷。他們就說我這個人，除了案卷以外什麼都不要。我想讓他們知道，他們說錯了。'],
      ['player', '那我該說什麼？'], ['shenyan', '你什麼都不用說。只要站在我旁邊就行了。'], ['narr', '風停了。墓園口的白幡，第一次沒有響。']] },
  ruyan: { floor: 'h2', place: '虎牢古關・烽火台',
    lines: [['narr', '柳如煙登上烽火台，啪地打開摺扇，腳下是千年前的古戰場。'], ['ruyan', '我說了半輩子別人的故事。不管是英雄、美人，還是誰贏誰輸的故事，我說到哪裡，哪裡就是滿堂彩。'],
      ['ruyan', '可是每次說完，台下的人都散了以後，我連一句自己的下文都沒有。'], ['ruyan', '所以我把你帶到這裡來。這裡是天下故事最多的地方。'],
      ['ruyan', '少掌櫃，以後我的故事，下文全部都寫你。你准不准？'], ['player', '准。但是結局一定要是好的。'], ['narr', '柳如煙拿起醒木，在烽火台的石垛上一拍，回聲傳得很遠很遠。']] },
  aishan: { floor: 'mk_gate', place: '桃溪村口',
    lines: [['narr', '艾山在村口的驛道邊生了一小堆火，把香料袋解下來，放在兩個人中間。'], ['aishan', '駝隊走夜路的時候，靠的是星星。我阿娜教我認的第一顆星，就是頭頂上的那一顆。'],
      ['aishan', '她說，不管走得多遠，只要抬頭看見它，就知道家在哪一個方向。'], ['aishan', '我在這條路上看過它很多次。可是今天晚上我才發現，它指的已經不是沙海了。'],
      ['player', '那它指哪裡？'], ['aishan', '它指著你。……來，我再替你哼一遍我娘教的那首歸家調，今夜只唱給你一個人聽。'], ['narr', '歌聲不高，順著驛道傳了很遠。']] },
  yaoguang: { floor: 'x3', place: '摘星台',
    lines: [['narr', '瑤光站在摘星台的最高處，伸手就能碰到北斗。第七顆星的位置空著。'], ['yaoguang', '那裡原本是我的位置。從這裡看下去，人間只有很小很小的光。'],
      ['yaoguang', '我以前不懂，為什麼那麼小的光，會讓人捨不得。'], ['yaoguang', '現在我站在這裡，看的不是天上。我看的是山下的那一盞燈，那是客棧的燈。'],
      ['player', '回去吧，湯還在灶上溫著。'], ['yaoguang', '嗯。……你牽著我好不好，下山的路我還不太會走。'], ['narr', '北斗少了一顆星。山下的燈火裡，多了一盞。']] },
  baizhi: { floor: 'f1', place: '狐仙古林・林間小徑',
    lines: [['narr', '白芷蹲在小徑邊，撥開落葉，底下是一片剛冒頭的藥草。'], ['baizhi', '我師父說過，大夫不能有捨不得的病人，因為那樣會誤事。所以我一直走，從來不在一個地方待滿一年。'],
      ['baizhi', '這片藥草是我剛來的那陣子種的。種的時候我就在想，要是到了年底我還在這裡，那就算我輸了。'], ['player', '那妳輸了。'],
      ['baizhi', '我輸了。……手伸出來，我把個脈。嗯，跳得比我的還快，這沒救了，我只能留下來慢慢治。'], ['narr', '藥箱就放在一邊，她第一次沒有把它扣上。']] },
  moyu: { floor: 'g2', place: '荒山古墓・陰森幽林',
    lines: [['narr', '墨羽在林子裡走得很輕，走到一棵老樹下才停住。樹幹上有很多道舊刻痕。'], ['moyu', '……我每年長高一點，就在這裡刻一道。'],
      ['moyu', '以前只有我。還有那頭白狼。'], ['narr', '墨羽拔出小刀，在最上面刻了新的一道，又在旁邊，照著你的身高刻了一道。'],
      ['moyu', '明年再來。比比看。'], ['player', '後年也來。'], ['moyu', '……嗯。每年。'], ['narr', '林子深處傳來一聲很遠的狼嚎，像是答應了。']] },
  haire: { floor: 'gx3', place: '歸墟海眼・海眼燈塔',
    lines: [['narr', '海若帶你登上燈塔的最頂層。燈還亮著，海眼已經不再轉了。'], ['haire', '我在這裡點了三百年的燈，替每一艘船引路，卻沒有一艘是為我來的。'],
      ['haire', '以前的你，我都記得。我記得你怎麼開張、怎麼手忙腳亂。然後一切從頭來過，你又把我忘了。'], ['haire', '可是這一年不一樣。你自己走到燈塔下面，抬頭看見了我。'],
      ['player', '以後每一年，我都記得。'], ['haire', '那我以後點燈，就只為了等你一個人。歡迎回來。'], ['narr', '燈光照例掃過海面。這一次，她沒有跟著去看。']] },
  mohui: { floor: 'jy2', place: '鏡淵・倒影城',
    lines: [['narr', '倒影城裡，每一面牆都是鏡子。莫回走在前面，每一面鏡子裡都照得出他。他一直低著頭，不太往兩邊看。'],
    ['mohui', '一下子看到這麼多個自己，我還不習慣。'], ['mohui', '這裡照得出每個人最想回去的那一天。從前的客人，都是哭著進來的。'],
      ['mohui', '少掌櫃，你看看，你的那一面裡是什麼。'], ['narr', '你看向鏡子。鏡子裡沒有過去，只有現在的你，和站在你身邊的他。'],
      ['mohui', '……原來如此。你沒有想回去的那一天。'], ['mohui', '那我也沒有了。'], ['narr', '滿城的鏡子同時亮了一下。莫回抬起頭，第一次把每一面鏡子裡的自己都好好看了一遍。']] },
  xueshou: { floor: 'q5', place: '後山礦坑・熔岩深淵',
    lines: [['narr', '熔岩深淵的熱氣撲面而來。血手廚魔在一塊燒得發紅的石頭前蹲下，掀開上面的陶甕。'], ['xueshou', '本座的紅麴，二十年來都是用地火養的。這個地方，玄冥宗上下沒有第二個人知道。'],
      ['xueshou', '本座帶你來，就是字面上的意思。本座最要緊的東西在這裡。'], ['player', '是說紅麴？'],
      ['narr', '那雙通紅的手停了一下。'], ['xueshou', '……本座說的是「現在在這裡的」。你自己數，這裡除了紅麴還有誰。'],
      ['player', '我。'], ['xueshou', '嗯。字面上的意思。'], ['narr', '地火映著兩個人的影子。他把陶甕的蓋子蓋回去，動作比平常輕了很多。']] },
  zhongwan: { floor: 'yq1', place: '雲海天闕・雲階千級',
    lines: [['narr', '鍾晚坐在雲階的第一級上，膝上放著那枚小銅鈴。腳下是整片雲海。'], ['zhongwan', '我在這道雲階上巡了很久的夜。每一夜報完五更，我就回去睡，天亮以後的事不歸更夫管。'],
      ['zhongwan', '所以我在天闕住了這麼久，一次也沒有看過這裡的日出。'], ['narr', '東邊的雲慢慢亮了起來。雲階上那一盞一盞沒有點的燈，都被照成了金色。'],
      ['zhongwan', '原來在這裡，五更報完以後，接著來的也是日出。我在客棧看過天亮了，可是在這裡看，今天是第一次。'], ['player', '明天天也會亮，後天也一樣會亮。如果妳想看的話，我每天都叫妳起來看日出。'], ['zhongwan', '嗯。以後每一個天亮，我都想看完，而且想和你一起看。'], ['narr', '風吹過來，銅鈴響了一聲。雲階上沒有別人，她這一次沒有伸手把它按住。']] },
  guqu: { floor: 'x2', place: '摘星台・星墜湖',
    lines: [['narr', '傍晚，顧曲抱著琵琶在湖邊坐下。四根弦，一根不少。'], ['guqu', '這三百年，我每天到了這個時辰都要彈同一首曲子，天才會變成黃昏。那是差事，不算是曲子。'],
      ['guqu', '今晚不用當差了。就算我不彈琵琶，天還是會自己黑下來。'], ['guqu', '所以這一首，是我第一次只彈給一個人聽。'],
      ['narr', '第一個音落下的時候，晚霞剛好鋪滿了湖面。'], ['player', '這首叫什麼？'], ['guqu', '還沒有取名。等你聽完，替我取一個。'], ['narr', '曲子很長。你們誰也沒有急著回去。']] },
  hongxiao: { floor: 'market', place: '桃溪夜市',
    lines: [['narr', '夜市收攤了，戲台上還留著兩盞燈籠。紅綃踢掉鞋子，光著腳跳上了台。'], ['hongxiao', '戲班散的那天，我在空台子上把那一折跳到最後一拍，就停在那裡，台下一個人都沒有。'],
      ['hongxiao', '我跟自己說沒關係，舞是跳給自己看的。那是騙人的。'], ['hongxiao', '所以你給我站好，眼睛不准眨。這一折，姑奶奶只跳一次。'],
      ['narr', '紅衣在台上轉開，像一團火落進了燈影裡。跳到最後一拍，她整個人往後倒了下去。你伸手接住了她。'], ['hongxiao', '……怎麼樣？'], ['player', '再跳一次，我還看。'], ['hongxiao', '想得美。明年。'], ['narr', '台邊的燈籠被風吹得一晃一晃，很久才靜下來。']] },
  qiushui: { floor: 'q3', place: '後山礦坑・地底暗河',
    lines: [['narr', '秋水撐著一條小船，載你順著暗河往裡划。船頭掛著一盞漁燈。'], ['qiushui', '桃溪的水，是從這底下流出去的。'],
      ['qiushui', '我爹說，打魚的人要知道水從哪裡來。我找了很久，才找到這裡。'], ['qiushui', '這裡的水不看天色，一年到頭都是一個樣子。……我喜歡。'],
      ['player', '為什麼？'], ['qiushui', '因為不會變。像你。'], ['narr', '她把槳收起來，讓船自己漂。漁燈的光落在水上，一路跟著你們。']] },
  yan: { floor: 'j3', place: '孤峰劍冢・劍心崖',
    lines: [['narr', '劍心崖上落著雪。劍無歸在崖邊擺了一張小几，兩只茶杯，都斟滿了。'], ['yan', '三百年前，我就是在這裡把自己鎖了進去。那時候我想，這輩子不會再有人陪我喝茶了。'],
      ['yan', '「劍無歸」這個名字，就是那個時候取的。'], ['player', '現在呢？'],
      ['yan', '我的本名叫燕知還，可真要大夥兒改口又嫌麻煩。……反正你也叫順口了，「劍無歸」就「劍無歸」吧。'], ['yan', '只是以後如果有人問我要回哪裡，我會說，回山下桃溪鎮的一間客棧。'],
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
      return [...L, ['scene', P.floor, e.cid], ['narr', `——　那個雪夜之後，你們一起去了${P.place}　——`], ...P.lines.map(l => [...l])];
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
      { const dk = Explore.deco[floor]; if (dk) { try { dk(g, 0, true); } catch (e) { Dbg.err(e, 'Scene30 deco'); } } }   // v173：熔岩深淵的「地火」石柱
      // 兩個人並肩站在畫面中央。燈塔、星墜湖、暗河、雲階的地面比較低，站太上面會踩在水裡、雲裡
      const gy = { gx3: 164, x2: 164, q3: 164, yq1: 164 }[floor] || 150;
      const put = (look, x, flip) => { try {
        const s = getCharSprite(look).idle, w = s.width, h = s.height, y = gy - h;
        g.fillStyle = 'rgba(0,0,0,0.35)'; const k = Math.round(w * 0.42), cx = Math.round(x + w / 2); g.fillRect(cx - k + 2, gy - 2, k * 2 - 4, 1); g.fillRect(cx - k, gy - 1, k * 2, 2); g.fillRect(cx - k + 2, gy + 1, k * 2 - 4, 1);
        if (flip) { g.save(); g.translate(x + w, y); g.scale(-1, 1); g.drawImage(s, 0, 0); g.restore(); } else g.drawImage(s, x, y);
      } catch (e) { Dbg.err(e); } };
      put(LOOKS.player, 138, false);
      if (LOOKS[cid]) put(LOOKS[cid], 164, true);
      el.appendChild(c);
      el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    },
    hide() { if (Scene30.el) Scene30.el.classList.remove('show'); },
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
      return rd0.apply(this, arguments);
    }, UI);
    Layers.add('UI.dialogNext', 'v30lovers', function () { const out = dn0.apply(this, arguments); if (!UI.dlg) Scene30.hide(); try { Lovers30.fix(); } catch (e) { Dbg.err(e); } return out; }, UI);
  });
})();
