// ============================================================
//  v32：每個人的作息、晚上在客棧的位置與動作、待機與戰鬥動作
//  ・sleep: [幾點睡, 幾點醒]，睡著的時段是「睡的那個鐘頭」到「醒的那個鐘頭之前」，會跨過子夜
//    例：[21, 1] = 21、22、23、0 點睡著，1 點醒著；null = 不睡
//  ・spot: 晚上在大堂的位置；act: 晚上的招牌動作（畫法見 v32anim.js 的 ACT32）；doing: 滑鼠移上去看到的那句
//  ・idle: 顧店時站著的樣子；battle: 戰鬥出手的樣子
// ============================================================
const LIFE = {
  // —— 早睡的 ——
  lian:     { sleep: [22, 5],  why: '天亮前要起來熬高湯',             spot: 'kitchen', act: 'wok',      doing: '翻鍋練手腕，菜在半空翻個身',   idle: 'bob',    battle: 'dash' },
  miao:     { sleep: [22, 6],  why: '草木跟著日頭作息，天黑就睏',     spot: 'window',  act: 'sprout',   doing: '捧著一株嫩芽，看它開花', idle: 'bounce', battle: 'cast' },
  laohuai:  { sleep: [22, 4],  why: '莊稼人雞叫就起，亥時就睡',       spot: 'door',    act: 'doze',     doing: '拄著鋤頭打盹，點一下頭又醒',   idle: 'nod',    battle: 'cast' },
  huiming:  { sleep: [22, 3],  why: '寅時要上早課，亥時就熄燈',       spot: 'corner',  act: 'beads',    doing: '閉目撥念珠', idle: 'nod',    battle: 'cast' },
  // —— 半夜才醒的 ——
  yan:      { sleep: [21, 1],  why: '劍冢裡沒日夜，睡兩個時辰就醒',   spot: 'corner',  act: 'cool',     doing: '閉著眼靠在柱邊，不知在想什麼',   idle: 'still',  battle: 'dash' },
  zhongwan: { sleep: [21, 0],  why: '更夫當久了，半夜總會醒來報更',   spot: 'window',  act: 'bell',     doing: '輕輕搖一下銅鈴，報一聲更',       idle: 'still',  battle: 'heavy' },
  baizhi:   { sleep: [23, 1],  why: '半夜總會醒一次，醒了就碾藥',     spot: 'corner',  act: 'pound',    doing: '搗藥',   idle: 'bob',    battle: 'throw' },
  // —— 亥時、子時睡的 ——
  qing:     { sleep: [23, 6],  why: '師門規矩，卯時要練劍',           spot: 'open',    act: 'sword',    doing: '在後院練劍，一招接一招', idle: 'fidget', battle: 'flurry' },
  lubu:     { sleep: [23, 5],  why: '軍中作息，五更就起來操練',       spot: 'counter', act: 'halberd',  doing: '耍一圈畫戟，往地上一頓',   idle: 'bounce', battle: 'leap' },
  moyu:     { sleep: [23, 4],  why: '寅時就要進山，睡得早',           spot: 'corner',  act: 'bow',      doing: '拉弓、瞄準，又慢慢放下',         idle: 'still',  battle: 'shoot' },
  aniu:     { sleep: [23, 5],  why: '碼頭天沒亮就開工，沾枕就睡',     spot: 'table',   act: 'gobble',   doing: '一碗接一碗扒飯',         idle: 'bob',    battle: 'heavy' },
  mohui:    { sleep: [23, 7],  why: '鏡子照不了黑處，熄燈就睡',       spot: 'desk',    act: 'mirror',   doing: '鏡子裡的影子走出來又走回去',   idle: 'float',  battle: 'cast' },
  qiushui:  { sleep: [23, 4],  why: '打魚的人要比魚早起',             spot: 'stairs',  act: 'net',      doing: '撒網、收網',     idle: 'still',  battle: 'throw' },
  shan:     { sleep: [0, 6],   why: '走鏢守夜慣了，子時前睡不著',     spot: 'door',    act: 'jar',      doing: '單手提起酒罈灌一口', idle: 'still',  battle: 'heavy' },
  tie:      { sleep: [0, 7],   why: '手一癢就睡不著，總要磨到半夜',   spot: 'table',   act: 'forge',    doing: '在鐵砧上敲打，火星四濺',       idle: 'bounce', battle: 'heavy' },
  xuan:     { sleep: [0, 6],   why: '子時前得畫完當天的符',           spot: 'table',   act: 'fu',       doing: '踏步畫符，符紙亮了一下',   idle: 'fidget', battle: 'cast' },
  shenyan:  { sleep: [0, 6],   why: '子時巡完最後一趟才睡',           spot: 'door',    act: 'ruler',    doing: '轉著鐵尺，四下打量',   idle: 'still',  battle: 'dash' },
  ruyan:    { sleep: [0, 8],   why: '白天說書，夜裡整理故事',         spot: 'table',   act: 'gavel',    doing: '搖扇，拍一下醒木',     idle: 'sway',   battle: 'cast' },
  aishan:   { sleep: [0, 7],   why: '烤爐的炭火要守到熄才睡',         spot: 'counter', act: 'spice',    doing: '往烤串上撒孜然，一邊哼歌',     idle: 'bob',    battle: 'spin' },
  sunpo:    { sleep: [0, 5],   why: '老人家覺淺，躺早了也睡不著',     spot: 'table',   act: 'brew',     doing: '搧著茶爐',   idle: 'nod',    battle: 'cast' },
  hailao:   { sleep: [0, 6],   why: '岸上的床不晃，總要喝到睏',       spot: 'open',    act: 'punch',    doing: '打一套空拳',   idle: 'sway',   battle: 'flurry' },
  guqu:     { sleep: [0, 9],   why: '黃昏彈了三百年，入夜才算下工',   spot: 'stairs',  act: 'pipa',     doing: '閉眼彈琵琶',   idle: 'nod',    battle: 'cast' },
  // —— 夜貓子 ——
  mo:       { sleep: [1, 8],   why: '挑燈夜讀的習慣，落榜了也改不掉', spot: 'desk',    act: 'abacus',   doing: '打算盤',   idle: 'nod',    battle: 'cast' },
  jinling:  { sleep: [1, 7],   why: '白天嘴硬，半夜偷偷在灶房練菜',   spot: 'kitchen', act: 'carve',    doing: '把蘿蔔刻成一朵花',       idle: 'bob',    battle: 'flurry' },
  tiangu:   { sleep: [1, 9],   why: '糖水鋪做宵夜生意，丑時才收攤',   spot: 'counter', act: 'stir',     doing: '攪著銅鍋裡的糖水',       idle: 'fidget', battle: 'cast' },
  hongxiao: { sleep: [1, 9],   why: '跑戲班的人，散了場才吃晚飯',     spot: 'open',    act: 'ribbon',   doing: '甩著彩帶轉圈',         idle: 'bounce', battle: 'spin' },
  xiaoqi:   { sleep: [2, 10],  why: '夜市的燈不熄，人就不睏',         spot: 'table',   act: 'juggle',   doing: '拋三顆球',   idle: 'fidget', battle: 'throw' },
  xueshou:  { sleep: [3, 10],  why: '魔教總壇的灶，向來半夜才開',     spot: 'kitchen', act: 'taste',    doing: '嚐一口湯，皺起眉頭', idle: 'still',  battle: 'dash' },
  haire:    { sleep: [4, 10],  why: '守了三百年燈，夜裡反而清醒',     spot: 'door',    act: 'lantern',  doing: '提著燈，輕輕唱歌', idle: 'sway',   battle: 'cast' },
  jiu:      { sleep: [5, 12],  why: '狐狸晝伏夜出，天亮才肯睡',       spot: 'window',  act: 'foxfire',  doing: '甩著尾巴，玩一團狐火', idle: 'sway', battle: 'cast' },
  yaoguang: { sleep: [5, 11],  why: '當了幾千年星星，天亮才睏',       spot: 'window',  act: 'stars',    doing: '數北斗的星，數到第六顆就發亮',   idle: 'float',  battle: 'cast' },
  // —— 不睡的 ——
  xiefu:    { sleep: null,     why: '機關人不用睡，只要換機油',       spot: 'kitchen', act: 'gear',     doing: '齒輪手臂轉個不停',       idle: 'still',  battle: 'dash' },
  shiguang: { sleep: null,     why: '一千多年沒睡過，不知道怎麼睡',   spot: 'desk',    act: 'hourglass', doing: '把沙漏翻過來',       idle: 'float',  battle: 'cast' },
};
