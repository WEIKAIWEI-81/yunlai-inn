// ============================================================
//  v32：每個人的作息、晚上在客棧的位置與動作、待機與戰鬥動作
//  ・sleep: [幾點睡, 幾點醒]，睡著的時段是「睡的那個鐘頭」到「醒的那個鐘頭之前」，會跨過子夜
//    例：[21, 1] = 21、22、23、0 點睡著，1 點醒著；null = 不睡
//  ・spot: 晚上在大堂的位置；act: 身旁的小動作；doing: 滑鼠移上去看到的那句
//  ・idle: 顧店時站著的樣子；battle: 戰鬥出手的樣子
// ============================================================
const LIFE = {
  // —— 早睡的 ——
  lian:     { sleep: [22, 5],  why: '天亮前要起來熬高湯',             spot: 'kitchen', act: 'knife',    doing: '把明天要用的豆腐先切好',   idle: 'bob',    battle: 'dash' },
  miao:     { sleep: [22, 6],  why: '草木跟著日頭作息，天黑就睏',     spot: 'window',  act: 'doze',     doing: '趴在窗邊看桃樹，眼皮直打架', idle: 'bounce', battle: 'cast' },
  laohuai:  { sleep: [22, 4],  why: '莊稼人雞叫就起，亥時就睡',       spot: 'door',    act: 'pipe',     doing: '抽袋旱菸，看明天的天色',   idle: 'nod',    battle: 'cast' },
  huiming:  { sleep: [22, 3],  why: '寅時要上早課，亥時就熄燈',       spot: 'corner',  act: 'pet',      doing: '餵野貓吃豆腐，貓不太賞臉', idle: 'nod',    battle: 'cast' },
  // —— 半夜才醒的 ——
  yan:      { sleep: [21, 1],  why: '劍冢裡沒日夜，睡兩個時辰就醒',   spot: 'corner',  act: 'tea',      doing: '溫杯燙壺，嫌水還差三息',   idle: 'still',  battle: 'dash' },
  zhongwan: { sleep: [21, 0],  why: '半夜醒來，總覺得少了一聲鐘',     spot: 'window',  act: 'meditate', doing: '閉著眼，等外頭打更',       idle: 'still',  battle: 'heavy' },
  baizhi:   { sleep: [23, 1],  why: '半夜總會醒一次，醒了就碾藥',     spot: 'corner',  act: 'herb',     doing: '碾藥，順便盯誰還在熬夜',   idle: 'bob',    battle: 'throw' },
  // —— 亥時、子時睡的 ——
  qing:     { sleep: [23, 6],  why: '師門規矩，卯時要練劍',           spot: 'counter', act: 'count',    doing: '數今天的賞錢，算還欠多少', idle: 'fidget', battle: 'flurry' },
  lubu:     { sleep: [23, 5],  why: '軍中作息，五更就起來操練',       spot: 'counter', act: 'sword',    doing: '擦方天畫戟，邊擦邊誇它',   idle: 'bounce', battle: 'leap' },
  moyu:     { sleep: [23, 4],  why: '寅時就要進山，睡得早',           spot: 'corner',  act: 'carve',    doing: '削明天要用的箭桿',         idle: 'still',  battle: 'shoot' },
  aniu:     { sleep: [23, 5],  why: '碼頭天沒亮就開工，沾枕就睡',     spot: 'table',   act: 'eat',      doing: '扒今天的第五碗飯',         idle: 'bob',    battle: 'heavy' },
  mohui:    { sleep: [23, 7],  why: '鏡子照不了黑處，熄燈就睡',       spot: 'desk',    act: 'read',     doing: '翻住客名冊，記新來的臉',   idle: 'float',  battle: 'cast' },
  qiushui:  { sleep: [23, 4],  why: '打魚的人要比魚早起',             spot: 'stairs',  act: 'sew',      doing: '補漁網，補到哪算到哪',     idle: 'still',  battle: 'throw' },
  shan:     { sleep: [0, 6],   why: '走鏢守夜慣了，子時前睡不著',     spot: 'door',    act: 'wine',     doing: '守著門口，順便替酒窖試酒', idle: 'still',  battle: 'heavy' },
  tie:      { sleep: [0, 7],   why: '手一癢就睡不著，總要磨到半夜',   spot: 'table',   act: 'sword',    doing: '拿磨刀石給新劍開鋒',       idle: 'bounce', battle: 'heavy' },
  xuan:     { sleep: [0, 6],   why: '子時前得畫完當天的符',           spot: 'table',   act: 'write',    doing: '畫符，畫歪了就揉掉重畫',   idle: 'fidget', battle: 'cast' },
  shenyan:  { sleep: [0, 6],   why: '子時巡完最後一趟才睡',           spot: 'door',    act: 'read',     doing: '翻案子的卷宗，一頁頁對',   idle: 'still',  battle: 'dash' },
  ruyan:    { sleep: [0, 8],   why: '白天說書，夜裡整理故事',         spot: 'table',   act: 'fan',      doing: '搖著扇子，套客人的話',     idle: 'sway',   battle: 'cast' },
  aishan:   { sleep: [0, 7],   why: '烤爐的炭火要守到熄才睡',         spot: 'counter', act: 'herb',     doing: '磨孜然，磨得滿堂都香',     idle: 'bob',    battle: 'spin' },
  sunpo:    { sleep: [0, 5],   why: '老人家覺淺，躺早了也睡不著',     spot: 'table',   act: 'tea',      doing: '泡一壺老茶，等人來聊天',   idle: 'nod',    battle: 'cast' },
  hailao:   { sleep: [0, 6],   why: '岸上的床不晃，總要喝到睏',       spot: 'table',   act: 'wine',     doing: '抱著海酒，講打鯊魚那回',   idle: 'sway',   battle: 'flurry' },
  guqu:     { sleep: [0, 9],   why: '黃昏彈了三百年，入夜才算下工',   spot: 'stairs',  act: 'music',    doing: '試新曲，彈錯就回頭重來',   idle: 'nod',    battle: 'cast' },
  // —— 夜貓子 ——
  mo:       { sleep: [1, 8],   why: '挑燈夜讀的習慣，落榜了也改不掉', spot: 'desk',    act: 'abacus',   doing: '對今天的帳，一文一文對',   idle: 'nod',    battle: 'cast' },
  jinling:  { sleep: [1, 7],   why: '白天嘴硬，半夜偷偷在灶房練菜',   spot: 'kitchen', act: 'knife',    doing: '練雕花，不准別人看',       idle: 'bob',    battle: 'flurry' },
  tiangu:   { sleep: [1, 9],   why: '糖水鋪做宵夜生意，丑時才收攤',   spot: 'counter', act: 'count',    doing: '數今天賣糖水的銅板',       idle: 'fidget', battle: 'cast' },
  hongxiao: { sleep: [1, 9],   why: '跑戲班的人，散了場才吃晚飯',     spot: 'stairs',  act: 'stretch',  doing: '扶著樓梯扶手壓腿',         idle: 'bounce', battle: 'spin' },
  xiaoqi:   { sleep: [2, 10],  why: '夜市的燈不熄，人就不睏',         spot: 'table',   act: 'dice',     doing: '擲骰子，跟人賭一顆花生',   idle: 'fidget', battle: 'throw' },
  xueshou:  { sleep: [3, 10],  why: '魔教總壇的灶，向來半夜才開',     spot: 'kitchen', act: 'eat',      doing: '一道道試菜，眉頭越皺越緊', idle: 'still',  battle: 'dash' },
  haire:    { sleep: [4, 10],  why: '守了三百年燈，夜裡反而清醒',     spot: 'door',    act: 'music',    doing: '替門口的燈添油，低聲哼歌', idle: 'sway',   battle: 'cast' },
  jiu:      { sleep: [5, 12],  why: '狐狸晝伏夜出，天亮才肯睡',       spot: 'window',  act: 'stargaze', doing: '倚窗賞月，偶爾朝客人笑一下', idle: 'sway', battle: 'cast' },
  yaoguang: { sleep: [5, 11],  why: '當了幾千年星星，天亮才睏',       spot: 'window',  act: 'stargaze', doing: '數北斗，每次都只數到六',   idle: 'float',  battle: 'cast' },
  // —— 不睡的 ——
  xiefu:    { sleep: null,     why: '機關人不用睡，只要換機油',       spot: 'kitchen', act: 'stretch',  doing: '替手肘的關節上機油',       idle: 'still',  battle: 'dash' },
  shiguang: { sleep: null,     why: '一千多年沒睡過，不知道怎麼睡',   spot: 'desk',    act: 'write',    doing: '在冊子上記今天的事',       idle: 'float',  battle: 'cast' },
};
