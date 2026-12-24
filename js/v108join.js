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
  // v138：旗標記的是哪一天（j1Start、j1Plan、j2Start、j2Plan），那一天過去了沒；舊存檔記的是 true，算過去了
  after(k) { const v = G.dungeon.flags[k]; return typeof v !== 'number' || G.day > v; },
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
      get desc() { return QD('j1Plan', 'j1Done') ? '戲班散了、攤位沒了，兩個靠手藝吃飯的人，找的是同一個人。' : '端午的戲唱完，順水班的班主捲著大家的工錢跑了。舞娘紅綃在夜市找了一整夜，連影子都沒找著。'; },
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
      teaser: '六月，客棧的魚販不會來了。', desc: '漁家姑娘的魚錢、碼頭挑夫的工錢，被同一個人捲走了。',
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
      '那個人最後是在夜市一帶被看見的。夜裡去桃溪村內的夜市走走。',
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
        ['narr', `${G.day <= SD(5, 5) ? '端午的龍舟賽散場後，' : '傍晚，'}一個穿紅衣的姑娘坐在客棧門口，身邊放著一個破包袱。`],   // v155：改在打烊後演
        ['hongxiao', '……看什麼？沒見過戲班散夥的舞娘啊？'],
        ['hongxiao', `我們順水班${G.day <= SD(5, 5) ? '今天下午' : '端午那天'}在河邊唱完最後一場，班主就捲著包銀跑了。一班子十幾口人的工錢，全在那筆包銀裡。`],
        ['hongxiao', '琴師老徐等著那筆錢抓藥，兩個小徒弟連回家的船錢都沒有。'],
        ['player', '班主跑去哪裡了？'],
        ['hongxiao', '有人說前幾天在夜市看見過他，穿了一身新綢衫，大搖大擺的。我剛剛從夜市頭找到夜市尾，連影子都沒找著。'],
        ['hongxiao', '……你這裡有空房嗎？先說好，姑奶奶現在身上沒錢，等我把包銀要回來再算房錢。'],
        ['player', '房間有。房錢的事，等妳把人找到再說。'],
        ['hongxiao', '哼，算你會做人。我叫紅綃。你們晚上要是去夜市，幫我留意一個穿綢衫、嘴裡鑲金牙的胖子。'],
      ], now: () => J108.set('j1Start', G.day) },   // v138：記日子，夜市的金牙胖子隔天以後才遇得到
    { id: 'j1_plan', cond: () => J108.live('j1') && F('j1Seen') && !F('j1Plan'),
      lines: () => [
        ['narr', '你把夜市裡聽到的事告訴紅綃。她手裡的茶碗「喀」一聲擱在桌上。'],
        ['hongxiao', '賈長順……就是他。他老早就說順水班養不起了，想上岸自己搭台子。原來是拿大家的工錢去買場子。'],
        ['narr', '這時門口探進一個腦袋，頭頂還疊著兩只碗。'],
        ['xiaoqi', '掌櫃的，昨晚那幾位客人說住這裡，我就找來了。……這位姊姊，妳也在找賈管事？'],
        ['hongxiao', '他不是什麼管事，是我們班主。捲走戲班包銀的就是他。'],
        ['xiaoqi', '怪不得！他買場子的時候，現銀是一包一包拿出來的，連夜市的駱管事都嚇了一跳。'],
        ['player', '夜市的場子，本來是駱管事在管？'],
        ['xiaoqi', '對。駱管事人不壞，就是看到錢眼睛會發亮。要是讓他知道那筆錢是偷來的，他不敢收。'],
        ['hongxiao', '班主走得急，工錢簿落在戲船上，被我收起來了。每個人該拿多少、包銀一共多少，上面都有他按的手印。'],
        ['hongxiao', '只是……一個散了班的舞娘，拿著一本簿子去說，誰會聽？'],
        ['player', '那就一起去。今天先把簿子上的數目一筆一筆對清楚，明天晚上我們陪妳到夜市，當面跟駱管事把帳算明白。'],
        ['xiaoqi', '算我一個！那塊攤位是我的，我也要去討回來。'],
      ], now: () => J108.set('j1Plan', G.day) },
    { id: 'j1_wait', cond: () => J108.live('j1') && F('j1Done') && J108.since('j1Done', 3) && G.innLevel < 2 && !J108.both('j1'),
      lines: () => [
        ['hongxiao', '包銀分完了。老徐抓了藥，兩個小徒弟也搭上回家的船了。'],
        ['hongxiao', '我是想留下來跳舞，可是你這間店實在太小，台子擺下去，客人就沒地方坐了。'],
        ['xiaoqi', '那我們先回夜市擺攤吧！掌櫃的，等客棧擴建了，我們再一起來。'],
        ['player', '好，說定了。'],
      ], now: () => J108.set('j1Wait') },
    { id: 'j1_join', cond: () => J108.live('j1') && F('j1Done') && J108.since('j1Done', 3) && G.innLevel >= 2 && !J108.both('j1'),
      lines: () => F('j1Wait') ? [
        ['narr', '紅綃和陸小七一起走進客棧，一個揹著包袱，一個頭頂疊著碗。'],
        ['xiaoqi', '掌櫃的，聽說客棧擴建了！說好的，我們來了。'],
        ['hongxiao', '我是來看看台子的。這座台子夠我跳了，那我就留下來吧。'],
        ['narr', '紅綃、陸小七加入了！'],
      ] : [
        ['narr', '過了幾天，紅綃和陸小七一起走進客棧。紅綃換了一身乾淨的紅衣，陸小七頭頂照例疊著碗。'],
        ['hongxiao', '包銀分完了。老徐抓了藥，兩個小徒弟也搭上回家的船了。'],
        ['hongxiao', '賈長順？聽說往南邊去了。沒有哪個戲班敢收他，他那顆金牙太好認。'],
        ['xiaoqi', '我的攤位，我讓給老徐他們擺攤唱曲了。他們一班子老的老、小的小，比我更需要那塊地方。'],
        ['xiaoqi', '我一個人，到哪裡都能耍碗。掌櫃的，你們客棧這麼熱鬧，缺不缺一個耍碗的？碗摔了，照價從賞錢裡扣！'],
        ['hongxiao', '……我也一樣。戲班散掉那天我就打定主意，下次落腳的地方，一定要有人等我回來吃飯。'],
        ['hongxiao', '這幾天住在這裡，灶房每天晚上都替我留一碗飯。我想在這間客棧住下來，在這裡跳舞。'],
        ['player', '歡迎你們來。表演台隨時給你們用，今晚就一起吃飯吧。'],
        ['narr', '紅綃、陸小七加入了！'],
      ], now: () => { J108.join('hongxiao'); J108.join('xiaoqi'); } },
    { id: 'j2_start', day: SD(6, 6), cond: () => J108.route('j2') && !F('j2Start'),
      lines: () => [
        ['narr', '一條小漁船靠在客棧後門的溪岸邊，船上的姑娘拎著兩簍魚上了岸。後面跟著一個皮膚黝黑的壯小伙，肩上還扛著一袋米。'],
        [Here202.in('lian') ? 'lian' : 'player', '阿牛，{你}今天也幫忙送米啊。'],
        ['qiushui', '……你們的魚販今天不會來了。他欠了我三個月的魚錢，跑了。'],
        ['aniu', '胡老三？俺也在找他！碼頭魚行的秤是他管的，俺們挑夫把魚簍扛上岸，工錢照秤上的斤兩算。'],
        ['aniu', '俺扛一百斤的簍子，肩膀知道是一百斤，他的秤只記七十斤。跟他講，他就說俺力氣大，扛輕的也覺得重。'],
        ['qiushui', '……我的魚也是。秤一過，總是少三成。'],
        [Here202.in('lian') ? 'lian' : 'player', '少三成？可是他賣給我們的魚，秤上可是一兩都沒少過。'],
        ['player', '（收魚用一顆秤砣，賣魚換另一顆。）'],
        ['aniu', '胡老三三天前把魚行的錢箱一捲，人就不見了。碼頭的人都說他躲起來了。'],
        ['qiushui', '我爹的藥錢，就在那三個月的魚錢裡。……我得把錢找回來。'],
        ['player', '你們先別急。我們夜裡常在河邊走，順便幫你們找找。'],
        ['narr', '秋水把兩簍魚留在灶房，說魚錢等事情了了再算。阿牛把米扛進庫房，才跟著她回碼頭去。'],
      ], now: () => { J108.set('j2Start', G.day); G.stock.fish = (G.stock.fish || 0) + 6; } },
    { id: 'j2_plan', cond: () => J108.live('j2') && F('j2Clue') && !F('j2Plan'),
      lines: () => [
        ['narr', '秋水和阿牛一早就來了。阿牛把那顆秤砣放在手心掂了掂，眉頭皺了起來。'],
        ['aniu', '這秤砣不對。看起來是一斤的，拿起來快一斤半。裡面灌了鉛。'],
        ['qiushui', '……難怪。秤砣一重，秤出來的魚就輕了。'],
        ['aniu', '正的那一顆不在船上，八成是胡老三帶著走了，賣魚的時候才拿出來。'],
        ['player', '帳冊上記了兩種數目。跟漁家收魚是一個價，賣給客棧和酒樓又是另一個價。'],
        ['aniu', '那這一串竹片是什麼？'],
        ['qiushui', '如意坊的賭籌。夜市裡那間賭坊。……胡老三的錢，原來都送進那裡了。'],
        ['aniu', '那他一定還會去！俺今晚就去堵他！'],
        ['qiushui', '……不行。碼頭的人他都認得，{你}一進門，他就從後門跑了。他在水上比誰都滑。'],
        ['qiushui', '客棧的人他也認得，可是他欠的不是你們的錢，不會一看到就跑。'],
        ['player', '我們才翻過他的船，他這一兩天一定躲著不敢露面。明天晚上我們再去，把這顆秤砣帶上，你們在碼頭等消息。'],
        ['aniu', '……好吧。那俺在碼頭守著他的船，他要是往水邊跑，俺就攔下來。'],
      ], now: () => J108.set('j2Plan', G.day) },
    // v140：夜市抓到胡老三的隔天早上，把錢送到碼頭（地點在碼頭，旁白帶過去）
    { id: 'j2_pay', cond: () => J108.live('j2') && F('j2Done') && typeof G.dungeon.flags.j2Paid !== 'number' && !G.companions.qiushui,
      lines: () => [
        ['narr', '天一亮，你就帶著昨晚算好的錢去了碼頭。秋水的魚錢、挑夫們的工錢，一包一包交到秋水和阿牛手上。'],
        ['aniu', '一、二、三……一文都沒少！俺扛了三個月的簍子，總算拿到該拿的工錢了。'],
        ['qiushui', '……謝謝。我這就去給我爹抓藥。'],
        ['narr', '魚行的東家親自來認了那顆秤砣，當場把它扔進河裡，換了一桿新秤。'],
        F('j2Cop') ? ['aniu', '胡老三一早就被沈硯押去縣衙了！欠俺們的錢雖然還了，魚行的錢箱他也得交代清楚。'] : ['aniu', '胡老三欠俺們的錢是還了，可是碼頭這邊，他是待不下去嘍。'],
      ], now: () => J108.set('j2Paid', G.day) },
    // v140：送錢的隔天以後才來（秋水說藥「昨天抓齊了」）；舊存檔沒有 j2Paid，會先演 j2_pay
    { id: 'j2_join', cond: () => J108.live('j2') && F('j2Done') && typeof G.dungeon.flags.j2Paid === 'number' && G.day > G.dungeon.flags.j2Paid && !G.companions.qiushui,
      lines: () => {
        const big = G.innLevel >= 2;
        const L = [
          ['narr', '一大早，秋水的小船又靠在了後門的溪岸邊。阿牛跟在後面，肩上扛著兩簍魚。'],
          ['qiushui', '錢拿回來了。我爹的藥，昨天抓齊了。'],
          ['qiushui', '……我每天早上都會去打魚。你們要的話，我天天送來，順便幫忙。魚錢照實秤就好。'],
          ['player', '這裡的秤，不會少妳一兩。'],
          ['qiushui', '……嗯。我知道。'],
        ];
        if (big || G.companions.aniu) L.push(
          ['aniu', '掌櫃的，碼頭的活俺辭了！俺一直想在大客棧做事，搬貨、劈柴、打掃、扛桌子，俺什麼都能做！一天三頓飯就好！'],
          ['player', '正缺你這樣的好幫手，歡迎！'],
          ['narr', '秋水、阿牛加入了！']);
        else L.push(
          ['aniu', '俺也想留下來……可是你們客棧還小，用不著兩個扛東西的。等客棧擴建了，缺人扛東西，第一個找俺好不好？'],
          ['player', '說定了。'],
          ['narr', '秋水加入了！']);
        return L;
      }, now: () => { J108.join('qiushui'); if (G.innLevel >= 2) J108.aniu(); else J108.set('j2AniuWait'); } },
    { id: 'j2_aniu', cond: () => J108.live('j2') && F('j2AniuWait') && G.innLevel >= 2 && !G.companions.aniu,
      lines: () => [
        ['aniu', '掌櫃的！聽說客棧擴建了！'],
        ['aniu', '俺把碼頭的活辭了！搬貨、劈柴、打掃、扛桌子，俺什麼都能做！一天三頓飯就好！'],
        ['player', '你已經辭了？我還沒點頭請人呢……'],
        ['aniu', '說好的嘛！秋水說，你們這裡的秤不會少人一兩。俺先去把門口那堆柴劈完！'],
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
    j1_market: { floors: ['market'], weight: 20, flag: 'j1Start', noflag: 'j1Seen', cond: () => J108.live('j1') && J108.after('j1Start'), make: (x) => ({
      title: '空地上的雜耍', text: '夜市角落有一塊空地，一個少年頭頂疊著五只碗，手上還拋著三把小飛刀。圍著看的人不多，地上的破碗裡只有幾枚銅錢。',
      choices: [
        { text: '問他夜市裡有沒有一個鑲金牙的胖子', fn: () => { x.flag('j1Seen', true); return '少年把碗一只一只接住、疊好。「鑲金牙的？你們說賈管事啊。」他擦了把汗。「我叫陸小七，本來在戲台旁邊有個攤位，耍碗耍了三年。最近來了個穿綢衫的胖子，一口氣把夜市賣藝的場子全買下來，說他是新管事，一個攤位每個月收三百文。我交不出來，攤位就被收走了。」他把破碗裡的銅錢倒進手心數了數。「他買場子的錢，是一大包現銀。那麼多錢，誰知道是哪裡來的。」（回去把這件事告訴紅綃吧）'; } },
        { text: '看完雜耍就走', fn: () => '少年朝你們鞠了個躬。你們丟了幾文錢，往夜市深處走去。' },
      ] }) },
    j1_stage: { floors: ['market'], weight: 20, flag: 'j1Plan', noflag: 'j1Done', cond: () => J108.live('j1') && J108.after('j1Plan'), make: (x) => {
      const end = '駱管事當場把場子契收了回去，賈長順買場子的現銀，一文一文還給了順水班。陸小七的攤位也要回來了。紅綃抱著那本工錢簿，站在戲台下面，很久都沒說話。';
      const done = (t, bonus) => { x.flag('j1Done', G.day); x.rep(20); return t + end + '（名聲 +20）' + (bonus || ''); };
      return {
        title: '戲台邊的帳', text: '夜市的戲台掛上了新燈籠，台下擺著一張桌子，一個穿綢衫、嘴裡鑲金牙的胖子正在收攤位錢。紅綃一看見他，臉就沉了下來；陸小七頂著碗，站在她旁邊。',
        choices: [
          { text: '請白墨把工錢簿的帳算給駱管事聽', req: () => x.with('mo'), reqText: '需要白墨同行',
            // v161（作者 2026-12-20）：帶了對的人，多一份獎勵（bonus 加在結尾後面）
            fn: () => { x.money(100); x.affTo('mo', 3); return done('白墨接過工錢簿，當著駱管事的面一筆一筆念出來：「十四口人，三個月工錢，加上包銀，一共是這個數。」念完又指了指桌上那包現銀：「賈老闆買場子付的，正好是這個數。」賈長順張著嘴，一句話也接不上。', '駱管事聽完直點頭，臨走前硬塞給白墨一個紅包：「{姑娘|先生}這本帳算得真清楚，一點謝禮，別推。」（100 文、白墨好感 +3）'); } },
          { text: '請沈硯亮出捕快腰牌', req: () => x.with('shenyan'), reqText: '需要沈硯同行',
            fn: () => { x.rep(10); x.affTo('shenyan', 3); return done('沈硯把腰牌往桌上一放：「捲走戲班的包銀，在縣衙是要立案的。」賈長順的臉一下子白了，連聲說錢都還、錢都還。', '圍過來看熱鬧的人越聚越多，大家都看見了，是雲來客棧的人陪著捕快替戲班討回了錢。（名聲再 +10、沈硯好感 +3）'); } },
          { text: '找駱管事，把工錢簿攤開來說', fn: () => done('駱管事把工錢簿翻了一遍，又看了看包銀的數目，臉色越來越難看：「賈老闆，{你}買場子的錢，跟這簿子上的包銀一文不差啊。」賈長順抓起錢箱想走，圍過來看熱鬧的賣藝人越來越多，陸小七一伸腳就把他絆倒了。') },
        ],
      };
    } },
    j2_reeds: { floors: ['river'], weight: 20, flag: 'j2Start', noflag: 'j2Clue', cond: () => J108.live('j2') && J108.after('j2Start'), make: (x) => ({
      title: '蘆葦裡的船', text: '月光下，河彎的蘆葦叢裡藏著一條小船。船頭掛著一盞熄掉的燈籠，燈籠上寫著「魚行」兩個字。',
      choices: [
        { text: '上船看看', fn: () => { x.flag('j2Clue', true); return '船艙裡沒有人，只有一桿大秤、一本油膩膩的帳冊，還有一串用紅繩串起來的竹片，竹片上烙著「如意坊」三個字。秤砣拿在手裡，比看起來重得多。（帶回去給秋水和阿牛看看吧）'; } },
        { text: '先記下位置', fn: () => '你們記下了這個河彎，悄悄退回岸上。' },
      ] }) },
    j2_catch: { floors: ['market'], weight: 20, flag: 'j2Plan', noflag: 'j2Done', cond: () => J108.live('j2') && J108.after('j2Plan'), make: (x) => {
      // v140：送錢、換秤改到隔天早上的 j2_pay 才演（人還在夜市，不講隔天的事）
      const end = '胡老三身上還剩一大半沒輸掉的錢。秋水的魚錢、挑夫們的工錢，你們當場一筆一筆算清楚，包好收進行囊，等天亮再送去碼頭。';
      const done = (t, bonus) => { x.flag('j2Done', true); x.rep(20); return t + end + '（名聲 +20）' + (bonus || ''); };
      return {
        title: '如意坊的賭桌', text: '如意坊裡擠滿了人，骰子聲響成一片。最裡面那張桌子邊，一個瘦長臉的男人正把一把碎銀推上桌，就是胡老三。你們走到桌邊，他還笑著跟你們打招呼；等你把那顆秤砣掏出來，他的臉一下子就變了，抓起銀子就往後門鑽。',
        choices: [
          { text: '請鐵山擋住後門', req: () => x.with('shan'), reqText: '需要鐵山同行',
            // v161（作者 2026-12-20）：帶了對的人，多一份獎勵
            fn: () => { x.item('wine', 2); x.affTo('shan', 3); return done('鐵山往後門一站，胡老三一頭撞在他胸口上，彈回來坐在地上。「走鏢的時候，俺最會的就是堵門。」', '如意坊的老闆怕鐵山把門框撞壞，抱了兩罈米酒出來賠不是，鐵山也不客氣，一手一罈扛著走。（米酒 ×2、鐵山好感 +3）'); } },
          { text: '請沈硯亮出捕快腰牌', req: () => x.with('shenyan'), reqText: '需要沈硯同行',
            fn: () => { x.flag('j2Cop', true); x.rep(10); x.affTo('shenyan', 3); return done('沈硯把腰牌一亮，滿屋子的賭客一下子都不出聲了。胡老三腿一軟，跪在後門邊上。', '滿屋子的漁家和挑夫都看見了，是雲來客棧的人陪著捕快把胡老三攔下來的。（名聲再 +10、沈硯好感 +3）'); } },
          { text: '把灌了鉛的秤砣擺上賭桌', fn: () => done('你把秤砣往賭桌上一放：「各位，這是魚行的秤砣，裡面灌了鉛。」屋裡好幾個人都是碼頭上的漁家和挑夫，一聽就圍了過來，把後門堵得嚴嚴實實。') },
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
    ['lian', '少掌櫃，那位紅衣姑娘說的胖子，在夜市那種地方，白天大概是找不到的。'],
    ['player', '（夜裡去桃溪村內的夜市走一趟，留意那個鑲金牙的人。）'],
  ] },
  'j1:3': { inn: true, lines: [
    ['lian', '紅綃姑娘把那本工錢簿翻了好幾遍，說要先把每一筆都對清楚，明天晚上再去。'],
    ['player', '（陪他們帶著工錢簿去夜市，找駱管事把帳說清楚。）'],
  ] },
  'j2:1': { lines: [
    ['lian', '秋水姑娘留下的魚，我先養在水缸裡了。'],
    ['lian', '那個胡老三，平常就愛在河邊晃。躲起來的話，大概也離不開水。'],
    ['player', '（夜裡去桃溪河畔找找看吧。）'],
  ] },
  'j2:3': { lines: [
    ['lian', '如意坊啊……那間賭坊天黑以後最熱鬧。'],
    ['player', '（等胡老三放下戒心，晚上帶著那顆秤砣，去夜市找他吧。）'],
  ] },
});
