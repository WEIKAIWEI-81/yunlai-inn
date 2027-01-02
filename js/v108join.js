// 用途：兩條雙人入隊支線（代寫，等作者確認）：`j1`「散場之後」（紅綃＋陸小七）、`j2`「碼頭的秤」（秋水＋阿牛）；任務卡、早上劇情、夜探事件、隱晦提示、`HINT100_SCENE`、`KEEP85`；走新的路時擋掉原本四人的加入劇情，s8 藏起來、阿牛加入時一起完成（`J108.route`）；包 `Mask.faced`。v27quests 的 `MQTask.absent`：要找的人不在客棧時任務直接算辦妥
// ============================================================
//  v108：兩條一次牽扯兩位夥伴的入隊支線（跟「林家沉冤」「古墓夜哭」一樣，兩個人的故事接在一起）
//  ・j1「散場之後」：紅綃（江湖舞娘）＋陸小七（雜耍藝人）
//      端午，順水班的班主捲走包銀 → 紅綃借住客棧 → 夜市裡遇到攤位被收走的陸小七 → 收攤位錢的「新管事」就是那個班主
//      → 帶著工錢簿去夜市對帳 → 兩人一起加入（客棧要 2 級，台子才擺得下）
//  ・j2「碼頭的秤」：秋水（漁家女）＋阿牛（挑夫）
//      六月，魚行的胡老三欠了秋水的魚錢、碼頭挑夫的工錢跑了 → 河畔蘆葦裡找到他的船、灌了鉛的秤砣、賭坊竹籌
//      → 夜市如意坊找到胡老三 → 秋水加入；阿牛照舊要等客棧 2 級
//  ・這是代寫的劇情，等作者確認（見 docs/分工-2026-12-16/片段-B2角色支線.md）
//  ・什麼時候走新的路：這一輪兩個人都還沒加入、二周目以後也不會自己回來（v52return 沒排他們）、支線沒有保留下來（v85keep），
//    而且原本的加入劇情還沒開始（舊存檔已經見過紅綃、阿牛的，照舊走原本的路）。
//    走新的路時，原本的加入劇情（v23_hongxiao／v23_hongxiao2／v23_xiaoqi／v23_qiushui／an_meet／an_join）不會發生；
//    阿牛原本的支線「挑夫阿牛」（s8）藏起來，阿牛加入時一起算完成
//  ・提示：任務卡上的隱晦提示（SIDE_VEIL）、下一步的小劇情（HINT100_SCENE 的 j1:n、j2:n）
//  ・跨周目：做完就跟其他支線一樣保留（KEEP85.j1／j2），之後每一輪不再發生；人照 v52return 的規則回來
//  ・遮名：紅綃在端午那天、陸小七在夜市那一晚、秋水和阿牛在六月那天報過名字以後就不遮（包 Mask.faced）
//  存檔：都是 G.dungeon.flags 的旗標 j1Start、j1Seen、j1Plan、j1Done、j1Wait、j2Start、j2Clue、j2Plan、j2Done、j2Paid（v140：把錢送到碼頭的那天）、j2AniuWait，舊存檔沒有就是還沒發生
// ============================================================
const J108 = {
  CAST: { j1: ['hongxiao', 'xiaoqi'], j2: ['qiushui', 'aniu'] },
  f(k) { return !!(typeof G !== 'undefined' && G && G.dungeon && G.dungeon.flags && G.dungeon.flags[k]); },
  set(k, v) { G.dungeon.flags[k] = v == null ? true : v; },
  // v202：那一天過去 n 天了沒（j1Done 記的是哪一天；舊存檔記的是 true，算過去了）
  since(k, n) { const v = G.dungeon.flags[k]; return typeof v !== 'number' || G.day - v >= n; },
  kept(q) { return typeof Keep85 !== 'undefined' && Keep85.has && Keep85.has(q); },
  planned(id) { try { return typeof R52 !== 'undefined' && R52.on() && R52.planned(id); } catch (e) { return false; } },
  // 這一條還會不會發生（保留下來的不再發生）
  live(q) { return !J108.kept(q); },
  // 這一輪走新的路嗎
  route(q) {
    if (typeof G === 'undefined' || !G || !J108.live(q)) return false;
    if (J108.f(q + 'Start')) return true;
    const cast = J108.CAST[q];
    if (cast.some(id => G.companions[id] || J108.planned(id))) return false;
    if (q === 'j1' && J108.f('hxMeet')) return false;   // 舊存檔：端午已經見過紅綃
    if (q === 'j2' && J108.f('anMeet')) return false;   // 舊存檔：四月已經見過阿牛
    return true;
  },
  // 原本的加入劇情要不要擋
  owns(id) {
    for (const q in J108.CAST) if (J108.CAST[q].includes(id) && !(G && G.companions[id]) && J108.route(q)) return true;
    return false;
  },
  both(q) { return J108.CAST[q].every(id => G.companions[id]); },
  join(id) { if (!G.companions[id]) Story.join(id); },
};
if (typeof window !== 'undefined') window.J108 = J108;

(function () {
  if (typeof QUESTS === 'undefined' || typeof STORY_DAYS === 'undefined' || typeof EX_EVENTS === 'undefined') return;
  const F = (k) => J108.f(k);

  // ---------- 任務卡 ----------
  const QJ = [
    { id: 'j1', kind: 'side', name: '散場之後', cast: ['hongxiao', 'xiaoqi'], reward: '夥伴',
      teaser: '端午那天，客棧門口會坐著一個人。', 
      get desc() { return QD('j1Plan', 'j1Done') ? '戲班散了、攤位沒了，兩個靠手藝吃飯的人，要找的是同一個人。' : '端午的戲唱完，順水班的班主捲走大家的工錢跑了。舞娘紅綃在夜市找了一整夜，連影子都沒有找到。'; },
      started: () => F('j1Start'),
      steps: [
        { text: '端午散場的舞娘', done: () => F('j1Start') },
        { text: '夜市裡耍碗的少年', done: () => F('j1Seen'), hint: '夜間探索・桃溪村內的夜市' },
        { text: '找的是同一個人', done: () => F('j1Plan') },
        { text: '把賣掉的場子要回來', done: () => F('j1Done'), hint: '夜間探索・桃溪村內的夜市' },
        { text: '紅綃、陸小七加入客棧', done: () => J108.both('j1'), hint: '客棧升到 2 級' },
      ],
      result: () => J108.both('j1') ? '完成' : null },
    { id: 'j2', kind: 'side', name: '碼頭的秤', cast: ['qiushui', 'aniu'], reward: '夥伴',
      teaser: '六月，客棧的魚販不會來了。', desc: '漁家姑娘的魚錢、碼頭挑夫的工錢，都被同一個人捲走了。',
      started: () => F('j2Start'),
      steps: [
        { text: '魚販跑了', done: () => F('j2Start') },
        { text: '蘆葦裡的船', done: () => F('j2Clue'), hint: '夜間探索・桃溪河畔' },
        { text: '灌了鉛的秤砣', done: () => F('j2Plan') },
        { text: '在夜市找到胡老三', done: () => F('j2Done'), hint: '夜間探索・桃溪村內的夜市' },
        { text: '秋水、阿牛加入客棧', done: () => J108.both('j2'), hint: '客棧升到 2 級' },
      ],
      result: () => J108.both('j2') ? '完成' : null },
  ];
  for (const q of QJ) {
    if (QUESTS.some(x => x.id === q.id)) continue;
    const at = QUESTS.findIndex(x => x.id === 's9');
    QUESTS.splice(at < 0 ? QUESTS.length : at + 1 + QJ.indexOf(q), 0, q);
    if (typeof QUEST !== 'undefined') QUEST[q.id] = q;
  }
  if (typeof SIDE_VEIL !== 'undefined') {
    SIDE_VEIL.j1 = [
      '端午那天，客棧門口會坐著一個人。',
      '那個人最後是在夜市一帶被人看見的。夜裡去桃溪村內的夜市走走。',
      '回客棧，把夜市裡聽到的事說給她聽。',
      '帶著她的工錢簿，夜裡再去一趟夜市。',
      '事情辦完了，問問他們接下來的打算。客棧太小的話，台子擺不下。',
    ];
    SIDE_VEIL.j2 = [
      '六月，客棧的魚販不會來了。',
      '那個人平常愛在河邊晃。夜裡去桃溪河畔找找。',
      '把船上找到的東西帶回去，給他們兩個看看。',
      '竹籌上烙著一間賭坊的名字。夜裡去夜市找人。',
      '錢拿回來了，問問他們接下來的打算。',
    ];
  }
  // 跨周目保留：做完之後，這幾段劇情不再發生
  if (typeof KEEP85 !== 'undefined') {
    KEEP85.j1 = { ev: ['j1_start', 'j1_plan', 'j1_wait', 'j1_join'], flags: ['j1Done'] };
    KEEP85.j2 = { ev: ['j2_start', 'j2_plan', 'j2_pay', 'j2_join', 'j2_aniu'], flags: ['j2Done'] };
  }

  // ---------- 早上的劇情 ----------
  STORY_DAYS.push(
    { id: 'j1_start', day: SD(5, 5), eve: true, restOk: true, cond: () => J108.route('j1') && !F('j1Start'),   // v202：公休的晚上也演
      lines: () => [
        ['narr', `${G.day <= SD(5, 5) ? '端午的龍舟賽散場後，' : '傍晚，'}有一個穿紅衣的姑娘坐在客棧門口，身邊放著一個破包袱。`],   // v155：改在打烊後演
        ['hongxiao', '……看什麼？沒見過戲班散夥的舞娘啊？'],
        ['hongxiao', `我們順水班${G.day <= SD(5, 5) ? '今天下午' : '端午那天'}在河邊唱完最後一場戲，大家連妝都還沒卸，班主就捲著包銀跑了。全班十幾口人的工錢，都在裡面。`],
        ['hongxiao', '琴師老徐等著那筆錢去抓藥，兩個小徒弟連回家的船錢都湊不出來。'],
        ['player', '班主跑去哪裡了？'],
        ['hongxiao', '有人說在夜市看過他，穿了一身新的綢衫，大搖大擺的。我剛剛從夜市頭找到夜市尾，連個影子都沒有找到。'],
        ['hongxiao', '你這裡有沒有空房？先說好，姑奶奶身上沒錢。房錢要等我把包銀要回來再算。'],
        ['player', '房間有。房錢不急，先把人找到再說。'],
        ['hongxiao', '哼，算你會做人。我叫紅綃。你們晚上要是去夜市，幫我留意一個胖子，他穿綢衫，嘴裡鑲著金牙。'],
      ], now: () => J108.set('j1Start', G.day) },   // 記日子：當晚就去夜市的話，陸小七說的是今天的事（j1_market）
    { id: 'j1_plan', cond: () => J108.live('j1') && F('j1Seen') && Story.rested('j1Seen') && !F('j1Plan'),
      lines: () => [
        ['narr', ((G.dungeon.findRest || {}).j1Seen ? '紅綃昨天跑了一整天的碼頭，半夜才回來。一早碰了面，你就把夜市裡聽到的事告訴她。' : '你把夜市裡聽到的事告訴紅綃。') + '話還沒說完，她手裡的茶碗就「喀」一聲，重重放在桌上。'],
        ['hongxiao', '賈長順，就是他！他老早就在嚷嚷，說順水班養不起了，他要上岸自己搭台子。好啊，原來是拿大家的工錢去買場子。'],
        ['narr', '這時門口探進一個腦袋，頭頂上還疊著兩個碗。'],
        ['xiaoqi', '掌櫃的！我問了夜市的人，才知道你們是雲來客棧的，就找來了。咦，這位姊姊，妳也在找賈管事？'],
        ['hongxiao', '什麼管事！他是我們班主，捲走戲班包銀的就是他。'],
        ['xiaoqi', '怪不得！他來買場子那天，把現銀一包一包往桌上堆，連夜市的駱管事都看傻了。'],
        ['player', '所以夜市的場子，本來是駱管事在管的？'],
        ['xiaoqi', '對。駱管事人不壞，就是看到錢眼睛會發亮。不過，要是讓他知道那筆錢是偷來的，他一定不敢收。'],
        ['hongxiao', '班主走得急，工錢簿落在戲船上沒有帶走，我就收起來了。誰該拿多少錢、包銀一共有多少，上面都寫了，他還按了手印。'],
        ['hongxiao', '只是……我一個散了班的舞娘，拿著一本簿子去找他們說，誰會理我？'],
        ['player', '我們陪妳去。白天先把簿子上的數目一筆一筆對清楚，晚上就到夜市，當著駱管事的面把帳算明白。'],
        ['xiaoqi', '算我一個！那塊攤位是我的，我也要去討回來。'],
      ], now: () => J108.set('j1Plan', G.day) },
    { id: 'j1_wait', cond: () => J108.live('j1') && F('j1Done') && J108.since('j1Done', 3) && G.innLevel < 2 && !J108.both('j1'),
      lines: () => [
        ['hongxiao', '包銀分完了。老徐抓了藥，兩個小徒弟也搭上船回家了。'],
        ['hongxiao', '我是想留下來跳舞。可是你這間店這麼小，台子一擺，客人要坐哪裡？'],
        ['xiaoqi', '那我們先回夜市擺攤！掌櫃的，哪天客棧擴建了，我們再一起來。'],
        ['player', '好，說定了。'],
      ], now: () => J108.set('j1Wait') },
    { id: 'j1_join', cond: () => J108.live('j1') && F('j1Done') && J108.since('j1Done', 3) && G.innLevel >= 2 && !J108.both('j1'),
      lines: () => F('j1Wait') ? [
        ['narr', '紅綃和陸小七一起走進客棧，一個揹著包袱，一個頭頂疊著碗。'],
        ['xiaoqi', '掌櫃的，聽說客棧擴建啦？說好的，我們來囉！'],
        ['hongxiao', DecorLv.of('stage') ? '我是來看台子的。嗯，這個大小夠我轉圈了。好，那我就留下來吧。' : '我是來看地方的。嗯，大堂中間這塊夠我轉圈了。好，那我就留下來吧。'],
        ['narr', '紅綃、陸小七加入了！'],
      ] : [
        ['narr', '過了幾天，紅綃和陸小七一起走進客棧。紅綃換了一身乾淨的紅衣，陸小七的頭上還是疊著一疊碗。'],
        ['hongxiao', '包銀分完了。老徐抓了藥，兩個小徒弟也搭上船回家了。'],
        ['hongxiao', '你問賈長順？聽說他往南邊去了。沒有一個戲班敢收他，那顆金牙太好認了。'],
        ['xiaoqi', '我的攤位，我讓給老徐他們擺攤唱曲了。他們一班子老的老、小的小，比我更需要那塊地方。'],
        ['xiaoqi', '我嘛，一個人到哪裡都能耍。掌櫃的，你們客棧這麼熱鬧，缺不缺一個耍碗的？我要是把碗摔破了，照價從我的賞錢裡扣！'],
        ['hongxiao', '我也一樣。戲班散掉那天我就想好了，下次要落腳的地方，得有人等我回來吃飯。'],
        ['hongxiao', '我在這裡住的那幾天，灶房每天晚上都替我留一碗飯，上面還用盤子蓋著，怕飯冷掉。所以我想在這間客棧住下來，在這裡跳舞。'],
        ['player', DecorLv.of('stage') ? '好啊，表演台歸你們用。今天晚上先吃飯，我叫灶房多添兩副碗筷。' : '好啊，大堂中間那塊空地先給你們用，台子以後再搭。今天晚上先吃飯，我叫灶房多添兩副碗筷。'],
        ['narr', '紅綃、陸小七加入了！'],
      ], now: () => { J108.join('hongxiao'); J108.join('xiaoqi'); } },
    { id: 'j2_start', day: SD(6, 6), cond: () => J108.route('j2') && !F('j2Start'),
      lines: () => [
        ['narr', '一條小漁船靠在客棧後門的溪岸邊，船上的姑娘拎著兩簍魚上了岸。後面跟著一個皮膚黝黑的壯小伙，肩上還扛著一袋米。'],
        [Here202.in('lian') ? 'lian' : 'player', '阿牛，{你}今天也幫忙送米啊。'],
        ['qiushui', '……你們的魚販今天不會來了。他欠了我三個月的魚錢，跑了。'],
        ['aniu', '胡老三？俺也在找他！碼頭魚行的秤歸他管。俺們挑夫把魚簍扛上岸，工錢就是照他秤出來的斤兩算的。'],
        ['aniu', '一百斤的簍子，俺的肩膀一扛就知道是一百斤，他的秤卻只記七十斤！俺去跟他講理，他就說俺力氣大，扛什麼都差不多重，一定是俺自己記錯了。'],
        ['qiushui', '我的魚也是。每次一過他的秤，就少三成。'],
        [Here202.in('lian') ? 'lian' : 'player', '少三成？可是他賣給我們的魚，秤起來一兩都沒少過。'],
        ['player', '（他收魚的時候用一顆秤砣，賣魚的時候又換成另一顆。）'],
        ['aniu', '三天前，胡老三捲走了魚行的錢箱，人就不見了。碼頭上的人都說他躲起來了。'],
        ['qiushui', '我爹的藥錢，就在那三個月的魚錢裡。我一定要找到他，把錢拿回來。'],
        ['player', '先別急。我們夜裡常常在河邊走動，順便幫你們找人。'],
        ['narr', '秋水把兩簍魚留在灶房，說魚錢等找到人以後再算。阿牛把米扛進庫房，才跟著她回碼頭去。'],
      ], now: () => { J108.set('j2Start', G.day); G.stock.fish = (G.stock.fish || 0) + 6; } },
    { id: 'j2_plan', cond: () => J108.live('j2') && F('j2Clue') && Story.rested('j2Clue') && !F('j2Plan'),
      lines: () => [
        ['narr', '秋水和阿牛一早就來了。阿牛把那顆秤砣放在手心掂了掂，又換一隻手再掂。'],
        ['aniu', '這秤砣不對。看起來是一斤的，拿在手上快一斤半了。裡頭一定灌了鉛！'],
        ['qiushui', '難怪。秤砣比較重，秤出來的魚就變輕了。'],
        ['aniu', '準的那一顆不在船上。八成是胡老三自己帶著，賣魚的時候才拿出來用。'],
        ['player', '帳冊上也記了兩種數目。跟漁家收魚的時候記一種，賣給客棧和酒樓的時候又是另一種。'],
        ['aniu', '那這一串竹片是什麼？'],
        ['qiushui', '那是如意坊的賭籌，就是夜市裡那間賭坊。……胡老三的錢，大概都輸在那裡了。'],
        ['aniu', '那他一定還會去！俺今晚就去堵他！'],
        ['qiushui', '不行。{你}跟我，他一看到就會躲。{你}前腳進門，他後門就溜了。等他上了船，誰也追不到他。'],
        ['qiushui', '客棧的人他也認得。不過他沒有欠你們錢，看到你們不會跑。'],
        ['player', '那就我們去。今天晚上，我們帶著這顆秤砣去如意坊。你們在碼頭等消息。'],
        ['aniu', '……好吧。那俺就在碼頭守著他的船。他要是敢往水邊跑，俺就把他攔下來！'],
      ], now: () => J108.set('j2Plan', G.day) },
    // v140：夜市抓到胡老三的隔天早上，把錢送到碼頭（地點在碼頭，旁白帶過去）
    { id: 'j2_pay', cond: () => J108.live('j2') && F('j2Done') && typeof G.dungeon.flags.j2Paid !== 'number' && !G.companions.qiushui,
      lines: () => [
        ['narr', '天一亮，你就帶著昨晚算好的錢去了碼頭。秋水的魚錢、挑夫們的工錢，一包一包交到秋水和阿牛手上。'],
        ['aniu', '一、二、三……一文都沒少！俺扛了三個月的簍子，工錢總算拿到手了！'],
        ['qiushui', '……謝謝。我這就去給我爹抓藥。'],
        ['narr', '魚行的東家親自來認了那顆秤砣，當場把它扔進河裡，換了一桿新秤。'],
        F('j2Cop') ? ['aniu', '胡老三一早就被沈硯押去縣衙了！俺們的錢是還了，魚行那個錢箱的事，他還得去跟官老爺說清楚。'] : ['aniu', '胡老三欠俺們的錢是還了。不過他做了這種事，碼頭這邊是待不下去囉。'],
      ], now: () => J108.set('j2Paid', G.day) },
    // v140：送錢的隔天以後才來（秋水說藥「昨天抓齊了」）；舊存檔沒有 j2Paid，會先演 j2_pay
    { id: 'j2_join', cond: () => J108.live('j2') && F('j2Done') && typeof G.dungeon.flags.j2Paid === 'number' && G.day > G.dungeon.flags.j2Paid && !G.companions.qiushui,
      lines: () => {
        const big = G.innLevel >= 2;
        const L = [
          ['narr', '一大早，秋水的小船又靠在了後門的溪岸邊。阿牛跟在後面，肩上扛著兩簍魚。'],
          ['qiushui', '錢拿回來了。我爹的藥，昨天也都抓齊了。'],
          ['qiushui', '我每天早上都會去打魚。你們要的話，我可以天天送來，店裡的活我也能幫。魚錢照實秤就好。'],
          ['player', '放心，我們這裡的秤，一兩都不會少妳的。'],
          ['qiushui', '……嗯。我知道，所以才來找你們。'],
        ];
        if (big || G.companions.aniu) L.push(
          ['aniu', '掌櫃的，碼頭的活俺辭了！俺一直想在大客棧做事，搬貨、劈柴、打掃、扛桌子，俺什麼都能做！一天三頓飯就好！'],
          ['player', '正缺你這樣的人！一天三頓，包你吃飽。'],
          ['narr', '秋水、阿牛加入了！']);
        else L.push(
          ['aniu', '俺也想留下來。可是你們客棧現在還小，用不著兩個扛東西的。哪天擴建了，缺人扛東西，第一個就找俺，好不好？'],
          ['player', '好，說定了。'],
          ['narr', '秋水加入了！']);
        return L;
      }, now: () => { J108.join('qiushui'); if (G.innLevel >= 2) J108.aniu(); else J108.set('j2AniuWait'); } },
    { id: 'j2_aniu', cond: () => J108.live('j2') && F('j2AniuWait') && G.innLevel >= 2 && !G.companions.aniu,
      lines: () => [
        ['aniu', '掌櫃的！俺聽說客棧擴建了！'],
        ['aniu', '俺把碼頭的活辭了！搬貨、劈柴、打掃、扛桌子，俺什麼都能做！一天三頓飯就好！'],
        ['player', '你已經辭了？我還沒點頭請人呢……'],
        ['aniu', '說好的嘛！秋水跟俺說過，你們這裡的秤，不會少人家一兩。俺先去把門口那堆柴劈完！'],
        ['narr', '阿牛加入了！'],
      ], now: () => J108.aniu() },
  );
  // 阿牛加入：原本的「挑夫阿牛」（s8）一起算完成，不再另外跳步驟完成的訊息
  J108.aniu = function () {
    J108.join('aniu');
    try {
      const S = Story.st(); S.done = S.done || {}; S.qOpen = S.qOpen || {};
      const q = QUESTS.find(x => x.id === 's8');
      if (q) { (q.steps || []).forEach((s, i) => { S.done['s8:' + i] = true; }); if (S.qOpen.s8 == null) S.qOpen.s8 = G.day; }
    } catch (e) { Dbg.err(e); }
  };

  // ---------- 夜探事件 ----------
  Object.assign(EX_EVENTS, {
    j1_market: { hunt: true, floors: ['market'], weight: 20, flag: 'j1Start', noflag: 'j1Seen', cond: () => J108.live('j1'), make: (x) => ({
      who: { 少年: 'xiaoqi' },   // 還沒報上名字的陸小七：長相、衣服跟加入以後一樣
      title: '空地上的雜耍', text: '夜市角落的空地上，一個少年頭頂疊著五只碗，手上還拋著三把小飛刀。圍著看的人沒幾個，地上的破碗裡只有幾枚銅錢。',
      choices: [
        { text: '問他夜市裡有沒有一個鑲金牙的胖子', fn: () => { x.flag('j1Seen', true); return '少年把碗一只一只接住、疊好。「鑲金牙的？你們說的是賈管事吧。」他擦了擦汗。「我叫陸小七，本來在戲台旁邊有個攤位，在那裡耍碗耍了三年。' + (G.dungeon.flags.j1Start === G.day ? '今天傍晚' : '最近') + '來了個穿綢衫的胖子，把夜市賣藝的場子一口氣全買了下來，說他是新管事，一個攤位每個月要收三百文。我交不出來，攤位就沒了。」他把破碗裡的銅錢倒進手心，數了一遍，又數一遍。「他買場子的錢，是一大包現銀。誰知道那是從哪裡來的。」（回去把這件事告訴紅綃吧）'; } },
        { text: '看完雜耍就走', fn: () => '「謝啦！」少年頂著碗朝你們鞠了個躬，一只都沒有掉下來。你們丟了幾文錢給他，往夜市深處走去。' },
      ] }) },
    j1_stage: { hunt: true, floors: ['market'], weight: 20, flag: 'j1Plan', noflag: 'j1Done', cond: () => J108.live('j1'), make: (x) => {
      const end = '駱管事當場把場子契收了回去，賈長順買場子的現銀，也一文不少地還給了順水班。陸小七的攤位要回來了。紅綃抱著那本工錢簿站在戲台下面，從頭到尾又對了一遍：「十四口人的工錢，一文都沒少。……老徐抓藥的錢有了。」';
      const done = (t, bonus) => { x.flag('j1Done', G.day); x.rep(20); return t + end + '（名聲 +20）' + (bonus || ''); };
      return {
        title: '戲台邊的帳', text: '夜市的戲台掛上了新燈籠。台下擺了一張桌子，一個穿綢衫、嘴裡鑲金牙的胖子正在收攤位錢，手指沾著口水數錢。紅綃看見他，把手裡的工錢簿都捏出了一道摺痕；陸小七頂著碗，站在她旁邊。',
        choices: [
          { text: '請白墨把工錢簿的帳算給駱管事聽', req: () => x.with('mo'), reqText: '需要白墨同行',
            // v161（作者 2026-12-20）：帶了對的人，多一份獎勵（bonus 加在結尾後面）
            fn: () => { x.money(100); x.affTo('mo', 3); return done('白墨接過工錢簿，當著駱管事的面一筆一筆念：「十四口人，三個月工錢，加上包銀，一共是這個數。」念完，又指了指桌上那包現銀：「賈老闆買場子付的，也是這個數。」賈長順張著嘴，金牙露在外面，一句話也答不出來。', '駱管事聽得連連點頭，臨走前硬塞給白墨一個紅包：「{姑娘|先生}這本帳算得清清楚楚。一點謝禮，別推辭。」（100 文、白墨好感 +3）'); } },
          { text: '請沈硯亮出捕快腰牌', req: () => x.with('shenyan'), reqText: '需要沈硯同行',
            fn: () => { x.rep(10); x.affTo('shenyan', 3); return done('沈硯把腰牌往桌上一放：「捲走戲班的包銀，在縣衙是要立案的。」賈長順的臉一下子白了：「還！錢我都還！」', '看熱鬧的人圍了一層又一層，大家都看見了：雲來客棧的人陪著捕快，替戲班把錢討了回來。（名聲再 +10、沈硯好感 +3）'); } },
          { text: '找駱管事，把工錢簿攤開來說', fn: () => done('駱管事翻一頁工錢簿，看一眼桌上的現銀，臉色越來越難看：「賈老闆，{你}買場子的錢，跟這本簿子上的包銀一文不差啊。」賈長順抓起錢箱想走，賣藝的人早就圍了過來。陸小七伸出一隻腳，把他絆了個狗吃屎。') },
        ],
      };
    } },
    j2_reeds: { hunt: true, floors: ['river'], weight: 20, flag: 'j2Start', noflag: 'j2Clue', cond: () => J108.live('j2'), make: (x) => ({
      title: '蘆葦裡的船', text: '河彎的蘆葦叢裡藏著一條小船。船頭的燈籠已經熄了，上面寫著「魚行」兩個字。',
      choices: [
        { text: '上船看看', fn: () => { x.flag('j2Clue', true); return '船艙裡沒有人，只留下一桿大秤、一本油膩膩的帳冊，還有一串用紅繩穿起來的竹片，每一片都烙著「如意坊」三個字。你把秤砣拿在手裡，比看起來重了很多。（帶回去給秋水和阿牛看看吧）'; } },
        { text: '先記下位置', fn: () => '你們記下了這個河彎，悄悄退回岸上。' },
      ] }) },
    j2_catch: { hunt: true, floors: ['market'], weight: 20, flag: 'j2Plan', noflag: 'j2Done', cond: () => J108.live('j2'), make: (x) => {
      // v140：送錢、換秤改到隔天早上的 j2_pay 才演（人還在夜市，不講隔天的事）
      const end = '胡老三雖然輸了不少，身上還剩下一大半。秋水的魚錢、挑夫們的工錢，你們當場一筆一筆算清楚，包好收進行囊，等天亮再送去碼頭。';
      const done = (t, bonus) => { x.flag('j2Done', true); x.rep(20); return t + end + '（名聲 +20）' + (bonus || ''); };
      return {
        title: '如意坊的賭桌', text: '如意坊裡擠滿了人，骰子嘩啦啦地響。最裡面那張桌子旁邊，一個瘦長臉的男人正把一把碎銀推上桌，他就是胡老三。你們走到桌邊的時候，他還笑著打招呼。等你把那顆秤砣拿出來，他臉上的笑就僵住了，抓起銀子就往後門衝。',
        choices: [
          { text: '請鐵山擋住後門', req: () => x.with('shan'), reqText: '需要鐵山同行',
            // v161（作者 2026-12-20）：帶了對的人，多一份獎勵
            fn: () => { x.item('wine', 2); x.affTo('shan', 3); return done('鐵山往後門口一站。胡老三一頭撞在他胸口上，整個人彈回來，坐在了地上。鐵山咧嘴一笑：「走鏢那些年，俺最會堵門了。」', '如意坊的老闆看看鐵山，又看看門框，趕緊抱了兩罈米酒出來賠不是。鐵山也不客氣，一手一罈扛著走。（米酒 ×2、鐵山好感 +3）'); } },
          { text: '請沈硯亮出捕快腰牌', req: () => x.with('shenyan'), reqText: '需要沈硯同行',
            fn: () => { x.flag('j2Cop', true); x.rep(10); x.affTo('shenyan', 3); return done('沈硯把腰牌一亮，滿屋子的賭客一下子都不出聲了。胡老三腿一軟，跪在後門邊上。', '滿屋子的漁家和挑夫都看見了，是雲來客棧的人陪著捕快，把胡老三攔下來的。（名聲再 +10、沈硯好感 +3）'); } },
          { text: '把灌了鉛的秤砣擺上賭桌', fn: () => done('你把秤砣往賭桌上一放：「各位，這是魚行的秤砣，裡面灌了鉛。」屋裡有好幾個人就是碼頭上的漁家和挑夫。凳子一陣響，他們全都站了起來，把後門堵得死死的。') },
        ],
      };
    } },
  });

  // ---------- 原本的加入劇情：走新的路時不發生 ----------
  const OLD = { v23_hongxiao: 'hongxiao', v23_hongxiao2: 'hongxiao', v23_xiaoqi: 'xiaoqi', v23_qiushui: 'qiushui', an_meet: 'aniu', an_join: 'aniu' };
  for (const d of STORY_DAYS) {
    const id = OLD[d.id]; if (!id || d._j108) continue;
    d._j108 = true;
    const c0 = d.cond;
    d.cond = function () { if (J108.owns(id)) return false; return c0 ? c0.apply(this, arguments) : true; };
  }
  // 阿牛原本的支線：走新的路時藏起來，阿牛加入才算開始（同時完成）
  const s8 = QUESTS.find(x => x.id === 's8');
  if (s8 && !s8._j108) {
    s8._j108 = true;
    const st0 = s8.started;
    s8.started = function () { if (J108.f('j2Start') || J108.route('j2')) return !!(G && G.companions.aniu); return st0.apply(this, arguments); };
  }
  // 支線保留：新加的兩條也要包（v85keep 在載入時已經包過其他支線）
  if (typeof Keep85 !== 'undefined') { try { Keep85.wrapQuests(); Keep85.wrapEvents(); } catch (e) { Dbg.err(e); } }
  // 遮名：報過名字的就不遮
  if (typeof Mask !== 'undefined' && Mask.faced) {
    const fc0 = Layers.below('Mask.faced', 'v108join', Mask);
    Layers.add('Mask.faced', 'v108join', function (id) {
      if (id === 'hongxiao' && J108.f('j1Start')) return true;
      if (id === 'xiaoqi' && J108.f('j1Seen')) return true;
      if ((id === 'qiushui' || id === 'aniu') && J108.f('j2Start')) return true;
      return fc0.apply(this, arguments);
    }, Mask);
  }
  if (typeof GenderText !== 'undefined' && GenderText.add && typeof SIDE_VEIL !== 'undefined') GenderText.add({ j1: SIDE_VEIL.j1, j2: SIDE_VEIL.j2 });
})();

// ---------- 下一步的小劇情（v100quest 的 HINT100_SCENE） ----------
if (typeof HS100 === 'function') HS100({
  'j1:1': { lines: [
    ['lian', '少掌櫃，那位紅衣姑娘說的胖子，白天大概找不到喔。夜市要天黑了才開呀。'],
    ['player', '（夜裡去桃溪村內的夜市走一趟，留意那個鑲金牙的人。）'],
  ], eve: [[   // v216：打烊後紅綃上樓了，馬上接著說
    ['narr', '那位紅衣姑娘放好包袱，又提著舞鞋下樓了。她說還睡不著，要去河邊走一走。'],
    ['lian', '少掌櫃，夜市現在才正熱鬧呢。那位紅衣姑娘沒找到的胖子，說不定等一下就會出來了。'],
    ['player', '（去桃溪村內的夜市走一趟，留意那個鑲金牙的人。）'],
  ]] },
  'j1:3': { inn: true, lines: [
    ['lian', '紅綃姑娘抱著那本工錢簿翻了好幾遍，茶都放涼了。她說天黑以前要把每一筆都對清楚，晚上就去夜市。'],
    ['player', '（陪他們帶著工錢簿去夜市，找駱管事把帳說清楚。）'],
  ] },
  'j2:1': { lines: [
    ['lian', '秋水姑娘留下的魚，我先養在水缸裡了。'],
    ['lian', '那個胡老三平常就愛在河邊晃。他要躲，大概也是躲在水邊吧。'],
    ['player', '（夜裡去桃溪河畔找找看吧。）'],
  ] },
  'j2:3': { lines: [
    ['lian', '如意坊就是夜市裡那間賭坊呀，要天黑以後才熱鬧喔。'],
    ['player', '（晚上帶著那顆秤砣，去夜市找胡老三吧。）'],
  ] },
});
