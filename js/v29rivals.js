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
    bio: '雲遊四方的素齋和尚，一手「以素仿葷」出神入化：豆腐做的東坡肉、香菇做的鱔絲，連老饕都分不出來。可是他七歲入寺，肉是什麼味道早就忘了，做得像不像，全憑別人一句話。踢館輸給雲來客棧之後，他合十一笑，說要「在紅塵裡掛單一陣子」。',
    chat: ['阿彌陀佛。施主今日的眉頭，皺得像一塊沒泡開的腐竹。', '貧僧做了三十年的素東坡肉，真的東坡肉什麼味道，早記不得了。施主說，這算不算一樁公案？', '菜無葷素，心有葷素。……不過阿蓮姑娘的紅燒肉，聞起來確實很葷。', '出家人不打誑語。少掌櫃今天的湯，鹽放多了。', '掛單的規矩，是不過三宿。貧僧在這裡住了多久了？……罷了，不數了。'],
  },
  xueshou: {
    name: '血手廚魔', title: '魔教御廚', lv: 58, attr: { cook: 66, speed: 44, charm: 20, str: 72 }, salary: 170, likes: ['辣', '醇'], spec: { cu: ['赤霞'], cat: ['燒烤'] },
    bio: '魔教總壇的御廚，一雙手終年通紅，江湖傳言是殺人太多洗不掉。其實那是三十年紅麴、辣椒和甜菜根染出來的。他說話句句像威脅，其實句句是字面上的意思。比武輸給雲來客棧之後，他丟下一句「本座要親眼看看你們的灶」，就再也沒回總壇。',
    chat: ['本座的菜，吃過的人都說好。說不好的，本座就再做一道，做到他說好為止。……他們管這叫「回不去」。', '這雙手？紅麴染的。洗了三十年，洗不掉。本座懶得解釋，江湖就替本座編了故事。', '教主吃了本座二十年的菜，沒說過一句好，也沒說過一句不好。本座寧可他把碗摔了。', '少掌櫃，你們後院的蔥，本座替你們剁了。……剁，是切碎的意思。別那樣看本座。', '那個和尚說本座「殺氣即是火候」。本座聽不懂，但是聽著順耳。'],
  },
});
COMPANION_ORDER.push(...RIVAL29_NEW);
Object.assign(OUTING_TALK, {
  huiming: ['夜路也是路。施主請，貧僧斷後——順便念經。', '阿彌陀佛，前面陰氣重。貧僧帶了素包子，分給它們也無妨。', '走慢些。菜要慢火，路也要慢走。'],
  xueshou: ['夜裡正好。本座的手，在暗處比較不嚇人。', '有妖物？留活口。本座想知道牠是什麼味道——聞的，只是聞。', '跟緊本座。本座說「跟丟了就別回來」，意思是：別跟丟。'],
});
Object.assign(EX_ROLES, {
  huiming: { skill: { name: '甘露齋湯', type: 'heal', base: 20, k: 'cook', mul: 0.45, once: true, desc: '回復戰鬥體力（每場一次）' }, passive: '', tags: ['cook'] },
  xueshou: { skill: { name: '血手印', type: 'atk', mul: 2.0, sure: true, cost: 7, desc: '攻擊 ×2.0，必定命中' }, passive: '', tags: ['strong'] },
});
Object.assign(CHAR_SKILLS, {
  huiming: { school: 'biz', skills: [
    { name: '以素仿葷', kind: 'passive', lv: 1, biz: { job: 'cook', attr: { cook: 7 } }, desc: '掌勺時廚藝 +7' },
    { name: '甘露齋湯', kind: 'active', rk: 'aff', req: SKQ.aff('huiming', 40), reqText: '慧明禪師好感 40（他開始替大家熬齋湯）', type: 'heal', base: 20, k: 'cook', mul: 0.45, once: true, vfx: 'soup', desc: '一缽清湯，喝下去心就定了：回復戰鬥體力（每場一次）' },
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
    { lines: [['narr', '深夜，血手廚魔一個人對著一桌菜，一道一道嚐過去，眉頭越皺越緊。'], ['xueshou', '本座替教主做了二十年的飯。他每一頓都吃完，可是從來不說一個字。'], ['xueshou', '總壇的人怕本座，沒有人敢說好，也沒有人敢說不好。'], ['xueshou', '一個廚子二十年都聽不到一句話。你知道那是什麼滋味嗎？本座寧可被人掀桌子。'], ['player', '這道太鹹了。那道火候過了。這一道……很好吃。'], ['narr', '他愣了很久。然後把「太鹹」的那一道端回灶房，重做了三次。']], reward: { attr: ['cook', 3] } },
    { lines: [['narr', '那天傍晚，一個戴斗笠的人走進客棧，點了一碗紅麴燒肉，吃完放下一錠金子，轉身就走。'], ['narr', '碗底壓著一張紙條，只有兩個字：「好吃。」'], ['xueshou', '……是教主的字。'], ['xueshou', '二十年了。要等到本座離開，他才肯寫這兩個字。'], ['player', '要追上去嗎？'], ['xueshou', '不追。本座現在知道了，他不是不說，是不會說。跟本座一樣。'], ['narr', '他把紙條摺好，收進懷裡，又補了一句，聲音很小。'], ['xueshou', '……少掌櫃。你們每天都說。本座聽得很清楚。']], reward: { attr: ['str', 4] } },
  ],
});
Object.assign(ROMANCE, {
  huiming: { famTag: '方外之交', family: [['narr', '慧明禪師把一只磨得發亮的舊缽放在你面前。'], ['huiming', '這只缽跟了貧僧三十年，化過千家的飯。'], ['huiming', '出家人是沒有家的。可是貧僧在這裡，頭一回覺得有一個地方，回來的時候會有人問一句「吃了沒」。'], ['huiming', '貧僧不能認親，也不能結義，那就叫「方外之交」吧。施主在紅塵裡面，貧僧在紅塵的邊上，我們中間只隔著一張飯桌。'], ['narr', '慧明禪師成了你的方外之交。（那只舊缽，從此放在櫃檯上）']] },
  xueshou: {
    ask: [['narr', '打烊後，血手廚魔把你堵在灶房門口，臉色比平常更難看。'], ['xueshou', '本座有話要說。你聽完，要是敢笑，本座就……本座就再說一次。'], ['xueshou', '本座這雙手，江湖上人人都怕。只有你，每天接過本座端的碗，連看都不多看一眼。'], ['xueshou', '本座想替你做一輩子的飯。這句話沒有別的意思，就是字面上的意思。你答不答應？']],
    yes: [['xueshou', '……好。很好。'], ['xueshou', '從今天起，誰敢讓你餓著，本座就讓他——吃到撐。'], ['narr', '他轉身回灶房，鍋鏟掉了兩次。']],
    no: [['xueshou', '……嗯。本座知道了。'], ['xueshou', '飯本座還是照做。本座說「不會放過你」，意思是你的三餐，本座一頓都不會漏掉。']],
  },
});
Object.assign(EPILOGUES, {
  huiming: '雲來客棧的菜單上多了一道「留一塊」。點這道菜的人，總會不自覺地把最大的那一塊夾給同桌的人。',
  xueshou: '江湖上傳言，魔教御廚被雲來客棧「扣下了」。後來每年十二月初十雪夜，都有一個戴斗笠的人來吃一碗紅麴燒肉，碗底壓著同樣的兩個字。',
});
Object.assign(EPI_TIERS, {
  huiming: { low: '開春後，慧明禪師背起行囊繼續雲遊。臨走前他在灶頭留了一張方子，題名「留一塊」。',
    mid: '慧明禪師在客棧後院搭了一間小小的齋堂。初一十五，鎮上的人排著隊來喝他的臘八粥。',
    high: '慧明禪師的素齋成了桃溪鎮一絕，連鄰縣的大寺都派人來學。他只教一句話：「先想著給誰吃。」',
    family: '慧明禪師終究沒有再去雲遊。他說，千家的飯他化過了，如今只想守著一張飯桌——飯桌那一頭，坐著他的方外之交。' },
  xueshou: { low: '某天清晨，血手廚魔留下一罈紅麴，回了總壇。據說教主那一頓飯吃完，頭一回開口說了一個「好」字。',
    mid: '血手廚魔成了客棧的掌灶之一。新來的客人看到他的手會嚇一跳，老客人卻都知道：紅的那幾道，千萬別錯過。',
    love: '血手廚魔再也沒有回總壇。他說話還是句句像威脅，只有少掌櫃聽得懂——「你今晚別想走」的意思是：湯還沒燉好，再等一下。' },
});

// ---------- 上門（第一次：踢館贏了的那天晚上；之後的周目：自己找來） ----------
const RIVAL29_AFF = 90;   // v30：上一輪好感到這個數字，勁敵下一輪才會自己回來
const RIVAL29_RECALL = {
  tiangu: [['narr', '夜裡有人敲門。門外站著一個提著銅鍋的姑娘，一臉茫然。'], ['tiangu', '那個……我本來是要去渡口開鋪子的。走著走著，腳就自己拐到這裡來了。'], ['tiangu', '好奇怪，我明明沒來過這間客棧，卻知道灶房在左邊、糖罐放在第二層。'], ['tiangu', '少掌櫃，我們……是不是在哪裡見過？我一看到你，就想張嘴喊你吃糖。'], ['player', '……歡迎回來。'], ['tiangu', '回來？嘻嘻，這兩個字聽起來好順耳。那我就不客氣了！'], ['narr', '甜姑又一次留在了雲來客棧。這一次，沒有誰輸給誰。']],
  hailao: [['narr', '半夜，門板被人敲得震天響。門一開，一個大漢抱著一罈海酒站在那裡，自己也愣住了。'], ['hailao', '怪了。老子的船明明是往南開的，可是一覺醒來，人卻站在這間客棧門口了。'], ['hailao', '像是有人在喊我「開飯了」。'], ['hailao', '少掌櫃，我沒見過你。可是不知道為什麼，我這雙拳頭一點都不想跟你打。'], ['player', '那就進來喝酒吧。'], ['hailao', '哈哈哈！這句話我好像等了很久！船就讓大副開走吧，老子不走了！'], ['narr', '海老大又一次留了下來。他說不出為什麼，只說這裡的床雖不像船艙那樣搖晃，躺上去卻比海上還踏實。']],
  huiming: [['narr', '深夜，門外傳來木魚聲。開門一看，一個和尚站在月光下，手裡的缽還是空的。'], ['huiming', '阿彌陀佛。貧僧本來要往北邊去，可是走到岔路口的時候，木魚自己響了起來，一聲一聲地把貧僧引到了這裡。'], ['huiming', '說來奇怪。貧僧明明是第一次到這個地方，卻記得這間灶房的柴放在哪裡，還記得這裡有人會問貧僧一句話，只是想不起來是哪一句。'], ['huiming', '施主，貧僧不問前塵，只信因果。可是這一樁因，貧僧實在想不起來是什麼時候種下的。'], ['player', '禪師，吃了沒？'], ['huiming', '……就是這一句。阿彌陀佛，貧僧還沒吃。'], ['narr', '慧明禪師又一次在雲來客棧掛了單。那只空缽，當晚就盛滿了熱湯。']],
  xueshou: [['narr', '半夜，灶房裡有動靜。一個雙手通紅的人站在灶前，正對著一口不是他的鍋發愣。'], ['xueshou', '……本座為什麼會在這裡？'], ['xueshou', '本座明明在總壇準備膳食。可是一轉身，手裡的勺子就伸進了這口鍋裡。'], ['xueshou', '有東西在叫本座。是鍋鏟刮鍋底的聲音。本座二十年沒聽過這麼吵的灶房。'], ['xueshou', '你就是這裡的掌櫃？本座不認得你。可是本座一看到你，就想問你一句，今天的菜鹹不鹹？'], ['player', '剛剛好。'], ['xueshou', '……哼。本座不走了。這句話沒有別的意思。'], ['narr', '血手廚魔又一次留了下來。他說不清楚是誰把他叫來的，只說這裡的人話很多。']],
};
const RIVAL29_YES = {
  huiming: [['narr', '夜裡，慧明禪師托著空缽，規規矩矩站在門檻外，一步也沒有往裡踏。'], ['huiming', '阿彌陀佛。貧僧白天輸得心服口服。'], ['huiming', '貧僧做菜，一心只想著做得像不像，施主做菜想的卻是要給誰吃。光是這一點，貧僧就差得遠了。'], ['huiming', '貧僧想在這裡掛單，看看施主這口灶是怎麼燒的。按規矩掛單不得超過三宿，施主不必為難。'], ['player', '禪師請進，想住多久都行。'], ['narr', '三宿過去了，誰也沒提這茬。從那以後，客棧每天清早都是被木魚聲敲醒的——連最愛賴床的夥計都從此沒遲到過。']],
  xueshou: [['narr', '夜深了，客棧大門無聲無息地開了。血手廚魔幽靈般站在大堂中央，一雙手在月光下紅得發亮，你下意識抄起了門邊的雞毛撢子。'], ['xueshou', '把撢子放下。本座白天說「今晚取你們的東西」，指的是這個。'], ['narr', '他從懷裡抽出一疊寫得密密麻麻的紙拍在櫃檯上——上頭列著你們白天那一桌的每一道菜，旁邊全是批註與火候改良意見。'], ['xueshou', '本座見識了你們的身手，又嚐了你們待客的菜。其中有三個地方，本座怎麼也想不通。'], ['xueshou', '本座要留下來，直到想通為止。誰敢攔本座，本座就——做飯給他吃。'], ['player', '……沒人攔你。灶房在左邊，請便。'], ['narr', '血手廚魔就這樣住了下來。魔教總壇派人來催過三次，每次都被他用一桌菜餵得飽飽的打發回去了。']],
};
Object.assign(LEGENDS, {
  huiming: { arrive: 0, rival: true, need: () => true, needText: '二周目起：料理踢館贏過慧明禪師的那天晚上', intro: [], yes: RIVAL29_YES.huiming,
    no: [['huiming', '阿彌陀佛，看來緣分還沒有到。'], ['narr', '（慧明禪師想再多看看這間客棧）']] },
  xueshou: { arrive: 0, rival: true, need: () => true, needText: '二周目起：戰鬥系踢館贏過血手廚魔的那天晚上', intro: [], yes: RIVAL29_YES.xueshou,
    no: [['xueshou', '本座改日再來。這不是威脅。'], ['narr', '（血手廚魔想再多看看這間客棧）']] },
});
if (typeof FIRST_TALK !== 'undefined') Object.assign(FIRST_TALK, {
  huiming: { market: '夜市的煙火氣，也是一種香火。貧僧聞得很歡喜。', river: '水流不爭先。施主，這句話拿來燉湯也合用。', quarry: '石頭千年不語，比貧僧會參禪。', tomb: '阿彌陀佛。貧僧帶了素包子，見者有份。' },
  xueshou: { market: '這麼多攤子。本座要一家一家「收拾」過去——意思是，每家都買一點。', river: '這條河的魚太瘦。本座看不上。', quarry: '這裡的岩鹽不錯。本座要帶一塊走。', tomb: '陰氣重的地方，醃東西入味。……本座是說醬菜。' },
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
  huiming: { name: '千家舊缽', tier: 4, icon: 'sig_bell', cook: 8, charm: 5, ling: 60, lore: '化過千家飯的缽。如今只盛一家的湯。' },
  xueshou: { name: '碗底的字條', tier: 4, icon: 'sig_box', wu: 120, def: 110, cook: 4, lore: '「好吃。」——等了二十年的兩個字，貼在灶頭上。' },
});
if (typeof MATE_QUESTS !== 'undefined') Object.assign(MATE_QUESTS, {
  huiming: {
    title: '留一塊', teaser: '他做了三十年的素肉，卻早已忘了那一口真肉的滋味。',
    start: { aff: 40 },
    steps: [
      { hint: '每做完一道仿葷的菜，他都要問人一句話', aff: 40,
        lines: [['narr', '慧明禪師端著一盤素鱔絲，一臉肅穆地挨桌問客人：「施主，像嗎？」問到第七桌，把一對正吃麵的小夫妻問得差點以為自己點錯了菜，這才雙手合十回到灶房。'], ['huiming', '貧僧七歲就進了寺門，三十年沒有沾過葷腥。肉到底是什麼味道，貧僧早就忘了。'], ['huiming', '所以貧僧做的菜到底像不像，貧僧自己並不知道，只能去問別人。這一問就問了三十年。'], ['huiming', '施主說，一個廚子不知道自己的菜做得對不對，算不算一種報應？'],
        ['player', '禪師問了七桌，盤子都是空的。我看不像報應。']],
        reward: { aff: 4 } },
      { hint: '他想做一道最難仿的菜', aff: 55, need: { item: { tofu: 4, mushroom: 4 } },
        lines: [['narr', '慧明禪師把豆腐壓了一夜、炸了三遍，再用香菇汁慢慢煨。出鍋的時候，顏色、紋理都和東坡肉一模一樣。'], ['huiming', '這是家父的拿手菜。他是屠戶，貧僧是和尚。父子兩個人隔著一道戒律，做的卻是同一道菜。'], ['huiming', '鬧饑荒那年，他把最後一塊肉燒給了貧僧。那是貧僧這輩子最後一口葷。'], ['player', '所以禪師一直在找那個味道。'], ['huiming', '貧僧找了三十年。做得像的有很多，可是對的一道也沒有。'], ['narr', '他把那盤素肉分給了全客棧的人，自己一口也沒留。']],
        reward: { aff: 6, attr: ['cook', 3] } },
      { hint: '他想回一趟俗家的舊屋', aff: 70,
        lines: [['narr', '慧明禪師告了三天假。回來的時候，僧袍上沾著泥，手裡捧著一只缺了口的粗碗。'], ['huiming', '舊屋早就塌了。貧僧在原本是灶台的地方挖了半天，只挖出這一只碗。'], ['huiming', '貧僧捧著它坐了一夜，忽然想起一件事。那天家父把肉夾給我的時候，還說了一句話。'], ['huiming', '他說：「大的給你。」……三十年了，貧僧一直在灶上找那塊肉，卻忘了要找的是這句話。'], ['narr', '他把粗碗洗乾淨，放在灶房的架子上，和客棧的碗擺在一起。'], ['huiming', '從今以後，貧僧不會再問「像不像」了。']],
        reward: { aff: 8, rep: 60, attr: ['cook', 4] } },
    ],
    backstory: [
      '慧明禪師俗家姓屠，父親是鎮上的屠戶。七歲那年大饑荒，父親把家裡最後一塊肉燒給他，隔年病故，他被送進了寺門。',
      '他在寺裡學的是齋菜，心裡記的卻是那塊肉。三十年間，他把「以素仿葷」練到出神入化，卻因為持戒，永遠無法親口確認自己做得對不對。',
      '他四處找人切磋，名為論廚，其實是想找個人告訴他：那個味道，到底對不對。',
    ],
  },
  xueshou: {
    title: '字面上的意思', teaser: '他說的每一句狠話，好像都不是那個意思。',
    start: { aff: 40 },
    steps: [
      { hint: '他說話，總讓新來的客人奪門而出', aff: 40,
        lines: [['narr', '一位客人說菜太淡。血手廚魔提著鍋鏟走到桌邊，低聲道：「你今天別想走出這扇門。」客人嚇得連鞋都掉了一隻，當場翻窗狂奔而去。'], ['xueshou', '……本座的意思是，本座會重做一道，等他吃到滿意了再走。'], ['xueshou', '在總壇，不管本座說什麼都沒有人敢回話。時間一久，本座就忘了話該怎麼說。'], ['xueshou', '江湖上都說，吃過本座的菜又說不好吃的人，全都回不去。其實那些人只是吃撐了，在總壇的客房躺了三天。'],
        ['player', '下次先把鍋鏟放下，先說「我重做一道」，再說別的。'],
        ['xueshou', '……本座記下了。下次空手過去，溫聲細語地讓他們別想走。'],
        ['player', '後半句也省了吧。']],
        reward: { aff: 4 } },
      { hint: '他想做一道「不嚇人」的菜', aff: 55, need: { item: { rice: 4, chicken: 3 } },
        lines: [['narr', '血手廚魔熬了一鍋雞粥，雪白的，一點紅都沒有。他用那雙通紅的大手端著碗站在大堂中央，滿堂客人全都以為碗裡下了無色奇毒，沒一個敢接。'], ['xueshou', '本座的菜向來是紅的。用的是紅麴、辣椒、甜菜根。因為紅的夠狠，能讓人記住。'], ['xueshou', '可是那個翻窗的客人，連本座的菜是什麼味道都沒記住，只記住了本座的手。'], ['player', '我嚐嚐。……很好吃。就是有點燙。'], ['xueshou', '……燙？本座這就去——'], ['player', '不用重做。吹一吹就好。'], ['narr', '他站在原地，像是頭一回聽說粥可以吹一吹。']],
        reward: { aff: 6, attr: ['cook', 3] } },
      { hint: '總壇來了人，說教主有請', aff: 70,
        lines: [['narr', '兩個黑衣人站在客棧門口，說教主已經三天沒有吃東西，除了血手廚魔做的菜，別的都不肯吃。'], ['xueshou', '本座不回去。但是本座可以做一桌，你們帶走。'], ['narr', '他做了一整夜。十二道菜，裝了三層食盒。最上面一層，是那碗白粥。'], ['xueshou', '替本座帶一句話給教主。「好不好吃，要說一聲。不說的話，下次就沒有了。」'], ['narr', '黑衣人走後，他在門口站了很久。'], ['xueshou', '少掌櫃，本座剛才那句話，算不算威脅？'], ['player', '算。不過是很好的那一種。']],
        reward: { aff: 8, rep: 60, attr: ['str', 4] } },
    ],
    backstory: [
      '血手廚魔本名洪麴，自幼被賣進魔教總壇的伙房。他的雙手因為長年處理紅麴、辣椒和甜菜根而終年通紅，教中人卻傳說那是殺人染的，他懶得辯解。',
      '他替教主掌勺二十年。教主每頓都吃完，從不置一詞；教眾畏他如虎，更沒有人敢評他的菜。一個廚子，就這樣在沉默裡做了七千多頓飯。',
      '他開始四處踢館，放狠話、下戰書，其實只是想找一個不怕他的人，對他的菜說一句真話——好或不好都行。',
    ],
  },
});
if (typeof CHAT_MORE !== 'undefined') Object.assign(CHAT_MORE, {
  huiming: ['今日齋湯賣了八十碗。貧僧一碗也沒問「像不像」。', '那位血手施主，殺氣雖重，切菜的時候心卻很靜。難得。', '甜姑施主往貧僧的粥裡加了三勺糖。阿彌陀佛，貧僧喝完了。', '阿蓮姑娘問貧僧要不要嚐一口肉。貧僧說，聞過了，就算嚐過了。', '少掌櫃，木魚借你敲一敲？煩的時候，敲三下，比嘆氣管用。'],
  xueshou: ['今天有個孩子拉著本座的手，問是不是塗了胭脂。本座說是。他說好看。', '那和尚的素肉，本座嚐了。……像。本座沒告訴他，他不想聽這個字了。', '海老大說本座的辣「還行」。本座明天要讓他知道什麼叫「不行」。', '本座今天一句狠話都沒說。客人反而更怕了。為什麼？', '灶頭那張字條，誰敢碰，本座就——請他吃飯，吃到他說出是誰指使的。'],
});
if (typeof MQ26_STEPS !== 'undefined') Object.assign(MQ26_STEPS, {
  huiming: [
    { hint: '他想在臘八煮一鍋給全鎮喝的粥', aff: 80, need: { item: { rice: 8, redbean: 4 } }, reward: { aff: 4 }, lines: [
      ['huiming', '八斤米，外加四斤紅豆。貧僧這一回化緣，化到自家掌櫃頭上來了。阿彌陀佛，這叫肥水不流外人田……啊，失言，這叫廣結善緣。'],
      ['narr', '那鍋粥從清晨分到黃昏。來喝粥的人，每個都被他多舀了半勺。'],
      ['huiming', '多舀的那半勺，是貧僧替家父給的。'],
      ['huiming', '他那個人，自己只喝湯，也要讓別人碗裡多一點。']] },
    { hint: '等這間客棧的名聲，傳到千家萬戶（客棧 5 級）', aff: 90, cond: () => G.innLevel >= 5, reward: { aff: 6, attr: ['cook', 3] }, lines: [
      ['narr', '天下名樓的匾額掛上去那天，慧明禪師把那只化了三十年緣的舊缽放在了櫃檯上。'],
      ['huiming', '千家的飯，貧僧已經化過了。'],
      ['huiming', '從今以後，這只缽就只盛這一家的湯。']] }],
  xueshou: [
    { hint: '他要備一桌送回總壇的年菜', aff: 80, need: { money: 600, item: { chicken: 4 } }, reward: { aff: 4 }, lines: [
      ['xueshou', '六百文、四隻雞。本座會還。本座說「加倍奉還」，是真的還你一千二百文和八隻雞，不是把你劈成兩半的意思。……少掌櫃，你別退後啊。'],
      ['narr', '食盒送出去的第七天，回來了一只空碗，碗底壓著一張字條。'],
      ['xueshou', '……「好吃。」']] },
    { hint: '跟他並肩打過足夠多的硬仗（累計擊退 300 隻妖物）', aff: 90, cond: () => ((G.stats && G.stats.kills) || 0) >= 300, reward: { aff: 6, attr: ['wu', 30] }, lines: [
      ['xueshou', '三百隻。在總壇，只要本座一出手，旁邊的人都會退開三丈。'],
      ['xueshou', '你們非但不退，剛才阿蓮還喊著叫本座「別把菜湯濺到妖物臉上」，一點都不怕本座這雙血手。'],
      ['narr', '他把那張字條從懷裡拿出來，端端正正貼在了灶頭上。'],
      ['xueshou', '貼在這裡。本座不藏了。']] }],
});
if (typeof MQ27_TASKS !== 'undefined') Object.assign(MQ27_TASKS, {
  huiming: { 2: { type: 'sell', cat: '湯羹', n: 25, text: '動身之前，他想先把齋湯送到夠多客人的碗裡' } },
  xueshou: { 2: { type: 'hunt', n: 8, text: '總壇的人在暗處盯著：帶他夜探，把尾巴甩掉' } },
});

// ---------- 四位替補的踢館對手 ----------
const RIVAL29_SUBS = {
  2: { name: '蜜三刀', title: '糖畫挑子', look: { skin: '#efc39f', hair: '#4a3a2a', style: ['topknot'], acc: '#e0b040', cloth: '#b08a40', clothS: '#8a6a30', accent: '#fff0c0', pants: '#5a4a30' },
    intro: '渡口的糖水鋪關了門，街坊都說老闆娘被你們拐走了。在下蜜三刀，一勺糖畫走四方——今天替渡口的甜，討個公道！',
    winLine: '甜而不膩，是在下輸了。這張方子本是甜姑留下的，物歸原主。', loseLine: '糖要趁熱畫，菜也一樣。你們慢了。' },
  6: { name: '一粒', title: '找師父的小沙彌', look: { skin: '#f3cba8', hair: '#f3cba8', style: ['bald'], cloth: '#c8b070', clothS: '#a89050', accent: '#8a2a2a', pants: '#5a4a30' },
    intro: '阿、阿彌陀佛！小僧一粒，是慧明師父的徒弟。師父說下山三天就回，已經三個月了！一定是你們用好吃的把師父騙走的——小僧要用師父教的齋菜，把師父贏回去！',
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
    intro: '教主三個月沒吃過一頓像樣的飯，瘦了一圈。奴家奉命來請御廚回去——他不肯走，奴家只好先把留他的人，一根一根拆開來看看。',
    winLine: '……罷了。能讓那個啞巴廚子開口說話的地方，奴家拆不動。這張方子，替教主賞你們的。', loseLine: '就憑這樣，也想留住魔教的人？奴家連刀都還沒拿穩呢。',
    fight: { aura: '#c0c0e0',
      mi: { name: '白骨罡氣', tip: '身上罩著一層慘白的罡氣，刀劍拳腳很難打穿。罡氣被打散後，過幾回合會重新凝聚。',
        brk: '，白骨罡氣被打散了', re: '慘白的罡氣重新凝聚——%s又罩上了護體！' },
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
    const p0 = Arena.partners;
    Arena.partners = function (m = Arena.m) {
      const out = p0.apply(this, arguments);
      const S = RIVAL29_SUBS[m];
      if (!S || !S.partners || !Rival29.subOn(m)) return out;
      return out.map(p => S.partners[p.key] ? Object.assign({}, p, S.partners[p.key]) : p);
    };
  }
})();

// 上門的邏輯
(function () {
  const c0 = Rivals.check;
  Rivals.check = function () {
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
  };
  const n0 = Rivals.note;
  Rivals.note = function (ids) {
    const rc = (ids || []).filter(id => Rival29.recalled(id) && !G.companions[id]);
    if (rc.length && typeof UI !== 'undefined' && UI.toast) for (const id of rc) UI.toast(`今晚有人不請自來——${COMPANIONS[id].name}站在門外，自己也說不出為什麼……（夜晚的「來訪的人」）`, 'good');
    return n0.call(this, (ids || []).filter(id => !rc.includes(id)));
  };
  // 交談的內容：自己找來的，說的是另一番話
  for (const id of Object.keys(RIVAL29_RECALL)) {
    const L = LEGENDS[id]; if (!L) continue;
    const yes0 = L.yes;
    Object.defineProperty(L, 'yes', { configurable: true, enumerable: true, get() { return Rival29.recalled(id) ? RIVAL29_RECALL[id] : yes0; } });
  }
  // 記下「加入過的勁敵」，帶到下一輪
  if (typeof Cycle !== 'undefined' && Cycle.recordClear) {
    const rec0 = Cycle.recordClear;
    Cycle.recordClear = function () {
      const r = rec0.apply(this, arguments);
      if (r && r.carry) {
        const C0 = (Cycle.carry && Cycle.carry()) || {};
        r.carry.rivalEver = [...new Set([...(C0.rivalEver || []), ...RIVAL_IDS.filter(id => G.companions[id])])];
        // v30：記下這一輪結束時的好感（這一輪沒加入的，沿用之前的紀錄）
        r.carry.rivalAff = Object.assign({}, C0.rivalAff || {});
        for (const id of RIVAL_IDS) if (G.companions[id]) r.carry.rivalAff[id] = Math.round(G.companions[id].aff || 0);
        try { localStorage.setItem(CLEAR_KEY, JSON.stringify(r)); } catch (e) { }
      }
      return r;
    };
    const ap0 = Cycle.apply;
    Cycle.apply = function (g, rec) {
      const out = ap0.apply(this, arguments);
      if (g && g.ngCarry) g.ngCarry.rivalEver = [...((rec && rec.carry && rec.carry.rivalEver) || [])];
      if (g && g.ngCarry) g.ngCarry.rivalAff = Object.assign({}, (rec && rec.carry && rec.carry.rivalAff) || {});
      if (g) { g.rivalRecall = {}; g.rivalRecalled = {}; }
      return out;
    };
  }
})();

// 每天早上也看一次（不必等到打開夜晚畫面）
if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof State === 'undefined' || !State.advanceDay) return;
  const a0 = State.advanceDay;
  State.advanceDay = function () { const out = a0.apply(this, arguments); try { if (G) Rivals.note(Rivals.check()); } catch (e) { } return out; };
});
