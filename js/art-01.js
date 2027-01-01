// 畫面第 1 包：原本的 3 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v30looks、v32anim、v26world

;
// ===== [v30looks.js] 長太像的夥伴重新設計髮型配件 =====
// ============================================================
//  v30：長得太像的夥伴重新設計
//  ・新的髮型／配件（HAIR_STYLES；小人和 Q 版頭像共用同一張格子圖）
//  ・改外觀的人：莫回、海老大、甜姑、金鈴、柳如煙、瑤光、姜鐵兒、鍾晚、顧曲、艾山、血手廚魔
//  （載入順序：… → v29rivals → v30bonds → v30lovers → v30looks → …）
// ============================================================
Object.assign(HAIR_STYLES, {
  // 眼罩（右眼）＋斜綁的帶子
  eyepatch: [[5, 9, 'o'], [6, 8, 'o'], [7, 6, 'ooo']],
  // 頭巾：包住頭頂，右邊垂下一截
  bandana: [[2, 0, '...oooooo...'], [3, 0, '..oaaaaaao..'], [4, 0, '.oaaaaaaaao.'], [5, 0, '.oAAAAAAAAo.'], [6, 10, 'aa'], [7, 11, 'a']],
  // 纏頭巾：比頭巾高一圈，正中一顆寶石
  turban: [[1, 0, '...oooooo...'], [2, 0, '..oaaaaaao..'], [3, 0, '.oaaAaaaaao.'], [4, 0, '.oaAabbaAao.'], [5, 0, '.oAaaaaaaAo.']],
  // 陰陽髮：左半邊換成另一個顏色（放在 long 後面，連垂下來的那一綹一起換）
  split: [[3, 3, 'aaa'], [4, 2, 'aaaa'], [5, 2, 'aAAa'], [6, 1, 'aaa'], [7, 1, 'a'], [8, 1, 'a'], [9, 1, 'a'], [10, 1, 'a'], [11, 1, 'a'], [12, 1, 'aa']],
  // 莫回女版：中分的長直髮，左邊黑、右邊白，一路垂到裙子上（放在 long 後面）
  splitF: [
    [3, 3, 'aAahHh'], [4, 2, 'aAaahHhZ'], [5, 1, 'aaA....hhh'], [6, 1, 'aa......hh'],
    [7, 1, 'a........h'], [8, 1, 'a........h'], [9, 1, 'a........h'], [10, 1, 'a........h'], [11, 1, 'a........h'],
    [12, 0, 'oas......sho'], [13, 0, 'oa........ho'], [14, 0, 'oa........Zo'], [15, 0, '.o........o.'],
  ],
  // 額頭一圈銀帶，正中嵌一面小圓鏡
  mirrorband: [[5, 2, 'VVVvvVVV'], [6, 5, 'VV']],
  // 及頸短髮：兩邊包住臉，髮尾往外翹一點
  bob: [
    [6, 0, 'oh........ho'], [7, 0, 'oh........ho'], [8, 0, 'oh........Zo'], [9, 0, 'ohh......hZo'], [10, 0, '.oo......oo.'],
  ],
  // 別在耳邊的小沙漏髮飾
  glasspin: [[3, 8, 'AAA'], [4, 8, 'hwh'], [5, 8, 'Zah'], [6, 8, 'AAA']],
  // 三角頭巾：只包頭頂，瀏海露在外面
  kerchief: [[2, 0, '...oooooo...'], [3, 0, '..oaaaaaao..'], [4, 0, '.oaaaaaaaao.']],
  // 側邊一條麻花辮，辮尾綁著髮繩
  sidebraid: [[6, 0, 'oh'], [7, 0, 'oh'], [8, 0, 'oh'], [9, 0, 'oh'], [10, 0, 'oH'], [11, 0, 'oh'], [12, 0, 'oH'], [13, 0, 'ob'], [14, 0, '.o']],
  // 雙馬尾：綁得高、垂到肩上，髮根各一顆鈴鐺
  twintails: [[3, 0, 'oo........oo'], [4, 0, 'oa........ao'], [5, 0, 'oh........ho'], [6, 0, 'oh........ho'], [7, 0, 'oh........ho'], [8, 0, 'oh........ho'], [9, 0, 'oh........ho'], [10, 0, '.o........o.']],
  // 橫插在髮髻上的長簪
  pin: [[1, 0, '..a......a..']],
  // 頭頂的一圈光環
  halo: [[0, 0, '....aaaa....'], [1, 0, '...a....a...']],
  // 推到額頭上的護目鏡
  goggles: [[4, 0, '.oAAAAAAAAo.'], [5, 0, '.oAaaAAaaAo.']],
  // 高高的廚師帽
  toque: [[0, 0, '..oooooooo..'], [1, 0, '..oaaaaaao..'], [2, 0, '..oaaaaaao..'], [3, 0, '..oAAAAAAo..']],
  // 雲生（男少掌櫃）專屬：高束少年髮髻＋亮金綁帶＋側飄小帶尾
  innknot: [
    [0, 0, '....oooo....'], [1, 0, '...oHhhHo...'], [2, 0, '...obbbbo...'],
    [3, 0, '..oBhhhhBo..'], [4, 9, 'bo'], [5, 10, 'bo'],
  ],
  // 白墨專屬：儒生青玉軟巾帽＋右側垂落巾帶
  scholarribbon: [
    [0, 0, '..oooooooo..'], [1, 0, '..oaaggaao..'], [2, 0, '.oaaaaaaaao.'],
    [3, 0, '.oAAbbbbAAo.'], [4, 9, 'ab'], [5, 10, 'ao'], [6, 10, 'Ao'],
  ],
  // 玄塵專屬：道家蓮花金玉小道冠＋橫插白玉簪
  daoguan: [
    [0, 0, '....oBbo....'], [1, 0, '..wwbBBbww..'], [2, 0, '...obbbbo...'], [3, 0, '..ohbBBbho..'],
  ],
  // 劍無歸專屬：白髮劍仙半束精鋼銀冠＋左側深藍飄帶
  swordhair: [
    [0, 0, '....oooo....'], [1, 0, '...oBvvBo...'], [2, 0, '..oHbbbbHo..'],
    [5, 0, 'bo'], [6, 0, 'Bo'], [7, 0, 'b'],
  ],
  // 衛清商（太清仙盟執律使）專屬：高聳仙盟青玉束髮冠＋銀藍飄帶
  xiangguan: [
    [0, 0, '...ooBboo...'], [1, 0, '...oaggAo...'], [2, 0, '..oaaBBaao..'],
    [3, 9, 'ag'], [4, 10, 'ao'], [5, 10, 'Ao'],
  ],
  // 艾山專屬：沙海纏頭巾＋醒目雪白翎羽＋紅寶石扣
  turbanfeather: [
    [0, 0, '....wwo.....'], [1, 0, '...owwooo...'], [2, 0, '..oaawwaao..'],
    [3, 0, '.oaaArrAaao.'], [4, 0, '.oaAabbaAao.'], [5, 0, '.oAaaaaaaAo.'],
  ],
  // 阿蓮專屬：廚娘白布束髮巾（襯在髮髻下緣）
  chefribbon: [[2, 0, '...owwwwo...'], [3, 0, '..owWwwWwo..']],
});

// 夥伴的髮型和帽子（形狀寫在上面的 HAIR 表）。衣服、髮色在下面的 LOOKS_CG，每個人的樣子以那邊為準
const LOOKS30 = {
  // 莫回的男女兩套長相都寫在 flip.js
  // 海老大：紅頭巾、獨眼罩（原本和鐵山一樣是頭帶加鬍子）
  hailao:   { style: ['bandana', 'beard', 'eyepatch'] },
  // 甜姑：白頭巾、側邊麻花辮（原本和阿蓮一樣是髮髻加花）
  tiangu:   { style: ['kerchief', 'sidebraid'] },
  // 金鈴：金衣、綁鈴鐺的雙馬尾（原本和柳如煙、瑤光一樣是長髮加花，又和紅綃一樣穿紅）
  jinling:  { style: ['twintails'] },
  // 柳如煙：長髮盤髻、橫插一支金簪
  ruyan:    { style: ['long', 'bun', 'pin'] },
  // 瑤光：頭頂一圈星環
  yaoguang: { style: ['long', 'halo'] },
  // 姜鐵兒：額頭上推著打鐵用的護目鏡（原本和蘇嵐一樣是馬尾加頭帶）
  tie:      { style: ['ponytail', 'goggles'] },
  // 鍾晚：長髮加兩個小髻（原本和顧曲、海若一樣只有長髮）
  zhongwan: { style: ['long', 'twinbuns'] },
  // 顧曲：束髮、金色抹額
  guqu:     { style: ['long', 'topknot', 'headband'] },
  // 艾山：插白羽的纏頭巾（和胡商客人拉開）
  aishan:   { style: ['turbanfeather', 'beard'] },
  // 血手廚魔：暗紅色的高帽
  xueshou:  { style: ['long', 'toque'] },
  // 雲生（男少掌櫃）：高束金帶的少年髮髻（和衛清商、路人拉開）
  player:   { style: ['innknot'] },
  // 白墨：竹青白儒袍、儒生青玉軟巾配垂帶（和玄塵、書生客人拉開）
  mo:       { style: ['scholarribbon'] },
  // 玄塵：金色小道冠，穿黑白太極袍（作者 2026-12-27：藍袍跟男女主角太像）
  xuan:     { style: ['daoguan'] },
  // 劍無歸：銀白長髮半束精鋼銀冠與深藍飄帶、霜白深墨藍交領劍仙袍（和白衣劍客、仙翁、食仙拉開）
  yan:      { style: ['long', 'swordhair'] },
  // 阿蓮：髮髻加雪白廚娘束髮巾（和千金客人拉開）
  lian:     { style: ['bun', 'chefribbon', 'flower'] },
  // 白芷：俐落側辮配翠綠抹額、草藥綠白大夫袍（和白墨女版、路人大夫拉開）
  baizhi:   { style: ['sidebraid', 'headband'] },
  // 孫婆婆：紫紅老茶婆棉襖配金簪（和槐伯、老奶奶客人拉開）
  sunpo:    { style: ['bun', 'pin'] },
  // 槐伯：農人青綠頭巾配長鬚（和叔父、孫婆婆、秦老拉開）
  laohuai:  { style: ['kerchief', 'beard'] },
  // 性別另一版的髮型
  qing_m:   { style: ['topknot', 'headband'] },
  mo_f:     { style: ['long', 'scholarribbon'] },
  xuan_f:   { style: ['sidebraid', 'daoguan'] },
  shenyan_f: { style: ['ponytail', 'hat'] },
  // 料理評審主審：戴烏紗官帽（和光頭慧明禪師拉開）
  judge:    { style: ['wusha', 'beard'], acc: '#6a1a1a' },
};
// 照概念圖定的顏色（2026-12-27）。spec：帽子、頭髮、衣服整張畫在 art-04.js 的 CHAR_ROWS，同一個代號。
// 上面 LOOKS30 的髮型還要留著：房裡摘下帽子、背影、頭髮飄動會用到。
// 性別跟著主角變的人，另一個性別寫成 代號_m／代號_f；最後五位是劇情人物。
const LOOKS_CG = {
/*COLORS*/
  player: { skin: '#f6d3b3', hair: '#2b2230', cloth: '#3e6896', clothS: '#2a4c74', accent: '#f0c448', acc: '#e8b848', pants: '#322620', spec: 'player' },   // 雲生（男主角）
  player_f: { skin: '#f6d3b3', hair: '#2b2230', cloth: '#4a6a8a', clothS: '#38506a', accent: '#c8a050', acc: '#f094a0', pants: '#3a2a20', spec: 'player_f' },   // 雲裳（女主角）
  lian: { skin: '#f6d3b3', hair: '#3b2a22', cloth: '#efe2c6', clothS: '#cbb896', accent: '#c84232', acc: '#f08c98', pants: '#6a4a3a', spec: 'lian' },   // 阿蓮
  qing: { skin: '#f3cba8', hair: '#2b2230', cloth: '#5aa08a', clothS: '#3a7a6a', accent: '#e0e0d0', acc: '#2a8a7a', pants: '#2a3a3a', spec: 'qing' },   // 蘇嵐（女）
  qing_m: { skin: '#e8b890', hair: '#2b2230', cloth: '#5aa08a', clothS: '#3a7a6a', accent: '#e0e0d0', acc: '#2a8a7a', pants: '#2a3a3a', spec: 'qing_m' },   // 蘇嵐（男）
  mo: { skin: '#f6d3b3', hair: '#222838', cloth: '#dce8dc', clothS: '#a6bca8', accent: '#3e6480', acc: '#3a5878', pants: '#3a4a58', spec: 'mo' },   // 白墨（男）
  mo_f: { skin: '#f8dcc0', hair: '#222838', cloth: '#dce8dc', clothS: '#a6bca8', accent: '#3e6480', acc: '#3a5878', pants: '#3a4a58', spec: 'mo_f' },   // 白墨（女）
  miao: { skin: '#f8e0c0', hair: '#5aa040', cloth: '#a8d070', clothS: '#7aa050', accent: '#f0a0b0', acc: '#3a8a2a', pants: '#5a7a3a', spec: 'miao' },   // 青苗
  shan: { skin: '#d39a72', hair: '#3b2a22', cloth: '#8a5a3a', clothS: '#6a4228', accent: '#c8a050', acc: '#8a2a2a', pants: '#3a2a20', spec: 'shan' },   // 鐵山
  jiu: { skin: '#f8e0d0', hair: '#f0eef8', cloth: '#b82e3e', clothS: '#881e2c', accent: '#f0c060', acc: '#f0eef8', pants: '#6e1c28', spec: 'jiu' },   // 胡九娘
  tie: { skin: '#f0c8a0', hair: '#5a2a1a', cloth: '#c86a3a', clothS: '#9a4a2a', accent: '#3a3a3a', acc: '#70c8e0', pants: '#4a3a2a', spec: 'tie' },   // 姜鐵兒
  xuan: { skin: '#f6d3b3', hair: '#2a2234', cloth: '#f4f1ea', clothS: '#c8c4bc', accent: '#f0cc48', acc: '#30303c', pants: '#242430', spec: 'xuan' },   // 玄塵（男）
  xuan_f: { skin: '#f8dcc0', hair: '#2a2234', cloth: '#f4f1ea', clothS: '#c8c4bc', accent: '#f0cc48', acc: '#30303c', pants: '#242430', spec: 'xuan_f' },   // 玄塵（女）
  jinling: { skin: '#f6d3b3', hair: '#1a1418', cloth: '#e8c040', clothS: '#b89020', accent: '#c03a2a', acc: '#f0c060', pants: '#7a2a20', spec: 'jinling' },   // 金鈴
  shenyan: { skin: '#efc39f', hair: '#1a1418', cloth: '#3a465c', clothS: '#263044', accent: '#c83630', acc: '#22222c', pants: '#1a1a1a', spec: 'shenyan' },   // 沈硯（男）
  shenyan_f: { skin: '#f3cba8', hair: '#1a1418', cloth: '#3a465c', clothS: '#263044', accent: '#c83630', acc: '#22222c', pants: '#1a1a1a', spec: 'shenyan_f' },   // 沈硯（女）
  ruyan: { skin: '#f6d3b3', hair: '#2b2230', cloth: '#7a5aa0', clothS: '#5a3a80', accent: '#f0e0a0', acc: '#f0d070', pants: '#4a3a5a', spec: 'ruyan' },   // 柳如煙
  aishan: { skin: '#d39a72', hair: '#3b2a22', cloth: '#b84030', clothS: '#88281c', accent: '#f0c040', acc: '#f8f0dc', pants: '#4a2820', spec: 'aishan' },   // 艾山
  baizhi: { skin: '#f6d8bc', hair: '#2b2230', cloth: '#d8eee2', clothS: '#a4cab6', accent: '#2e8858', acc: '#38a070', pants: '#3a5448', spec: 'baizhi' },   // 白芷
  moyu: { skin: '#e8b890', hair: '#1a1418', cloth: '#4a5a34', clothS: '#34401f', accent: '#a07040', acc: '#c8b290', pants: '#3a2a1a', spec: 'moyu' },   // 墨羽
  aniu: { skin: '#c8906a', hair: '#2a1a14', cloth: '#a08050', clothS: '#7a6038', accent: '#5a3a20', acc: '#e0e0d0', pants: '#4a3a28', spec: 'aniu' },   // 阿牛
  sunpo: { skin: '#efc8a8', hair: '#d8d4cc', cloth: '#8e4468', clothS: '#662c4a', accent: '#f0c868', acc: '#b87848', pants: '#564034', spec: 'sunpo' },   // 孫婆婆
  hongxiao: { skin: '#f8d8c0', hair: '#2a1018', cloth: '#d83a4a', clothS: '#a82838', accent: '#f0c040', acc: '#e04060', pants: '#b82838', spec: 'hongxiao' },   // 紅綃
  xiaoqi: { skin: '#e8b890', hair: '#1a1410', cloth: '#e0a030', clothS: '#b07a18', accent: '#3a6ab0', acc: '#f0a020', pants: '#3a2a20', spec: 'xiaoqi' },   // 陸小七
  qiushui: { skin: '#e8c0a0', hair: '#1a2028', cloth: '#5a8aa0', clothS: '#406878', accent: '#e0e0d0', acc: '#c8b070', pants: '#2a3a48', spec: 'qiushui' },   // 秋水
  laohuai: { skin: '#d8a880', hair: '#b8b0a0', cloth: '#687e3c', clothS: '#4a5e28', accent: '#d8b058', acc: '#88aa58', pants: '#6b533e', spec: 'laohuai' },   // 槐伯
  tiangu: { skin: '#f6d3b3', hair: '#7a4a2a', cloth: '#f0b0c0', clothS: '#d090a0', accent: '#e05080', acc: '#fff4f6', pants: '#c8b8a8', spec: 'tiangu' },   // 甜姑
  hailao: { skin: '#d39a72', hair: '#3b2a22', cloth: '#3a6aa0', clothS: '#2a4a80', accent: '#f0f0f0', acc: '#b83030', pants: '#2a3a5a', spec: 'hailao' },   // 海老大
  yan: { skin: '#f6dcc4', hair: '#eef2fa', cloth: '#e8eef8', clothS: '#b4c2d8', accent: '#34588a', acc: '#7098c8', pants: '#dce4f2', spec: 'yan' },   // 劍無歸
  yaoguang: { skin: '#f8e4d8', hair: '#3a3268', cloth: '#ece6fa', clothS: '#c4b8e8', accent: '#7a6ad0', acc: '#f0e080', pants: '#5a4a8a', spec: 'yaoguang' },   // 瑤光
  xiefu: { skin: '#b8c0c8', hair: '#6a7480', cloth: '#a07848', clothS: '#7a5830', accent: '#58d8e8', acc: '#4ab8c8', pants: '#4a3a28', spec: 'xiefu' },   // 謝夫
  lubu: { skin: '#e0b08a', hair: '#1a1418', cloth: '#a02a2a', clothS: '#7a1a1a', accent: '#e0b040', acc: '#c8382c', pants: '#3a2a20', spec: 'lubu' },   // 呂布
  haire: { skin: '#f0dcd0', hair: '#2a4a5a', cloth: '#3a6a7a', clothS: '#24485a', accent: '#e2be62', acc: '#8ecdc0', pants: '#1a3040', spec: 'haire' },   // 海若
  mohui: { skin: '#f4e4d8', hair: '#eef0fa', cloth: '#2c2646', clothS: '#1a1630', accent: '#c8d0e8', acc: '#221c34', pants: '#15122a', spec: 'mohui' },   // 莫回（男）
  mohui_f: { skin: '#f8e8de', hair: '#eef0fa', cloth: '#45407a', clothS: '#2e2a58', accent: '#c8d0e8', acc: '#2a2640', pants: '#2e2a58', spec: 'mohui_f' },   // 莫回（女）
  zhongwan: { skin: '#f6e6d6', hair: '#3a2a3a', cloth: '#f2e8d0', clothS: '#cbb88e', accent: '#c8861a', acc: '#e8b84a', pants: '#c4b094', spec: 'zhongwan' },   // 鍾晚
  guqu: { skin: '#f6e2d0', hair: '#1e1a2a', cloth: '#3a4a8a', clothS: '#283468', accent: '#f0d070', acc: '#7ad0f0', pants: '#1e2448', spec: 'guqu' },   // 顧曲
  huiming: { skin: '#efc39f', hair: '#efc39f', cloth: '#d8a040', clothS: '#b88030', accent: '#8a2a2a', acc: '#a8d8c0', pants: '#3a3634', spec: 'huiming' },   // 慧明禪師
  xueshou: { skin: '#e6bfa6', hand: '#b23428', hair: '#7c1c1e', cloth: '#342632', clothS: '#201620', accent: '#b82a2a', acc: '#682832', pants: '#1a1a1a', spec: 'xueshou' },   // 血手廚魔
  shiguang: { skin: '#fbead4', hair: '#f0d078', cloth: '#f6f0e0', clothS: '#d8c8a0', accent: '#e0be68', acc: '#c8d0d8', pants: '#dfd4bc', spec: 'shiguang' },   // 拾光（男）
  shiguang_f: { skin: '#fcecd8', hair: '#e8c06a', cloth: '#f8f2e4', clothS: '#dccca8', accent: '#e0b860', acc: '#78a4cc', pants: '#e0d4be', spec: 'shiguang_f' },   // 拾光（女）
  uncle: { skin: '#efc39f', hair: '#c8c4bc', cloth: '#826040', clothS: '#5c422a', accent: '#3a2a20', acc: '#567898', pants: '#3a2a20', spec: 'uncle' },   // 叔父雲伯
  wei: { skin: '#f6d3b3', hair: '#141824', cloth: '#f0f5ff', clothS: '#c0d0e8', accent: '#4a80c8', acc: '#88b8f0', pants: '#dce6f4', spec: 'wei' },   // 衛清商
  yin: { skin: '#f3cba8', hair: '#2a1018', cloth: '#7a1828', clothS: '#500e1a', accent: '#d8a848', acc: '#c42434', pants: '#2a1418', spec: 'yin' },   // 殷照夜
  heshi: { skin: '#f8f0e8', hair: '#f4f4fa', cloth: '#fafafa', clothS: '#d2d8e4', accent: '#d83030', acc: '#d83030', pants: '#2a2a34', spec: 'heshi' },   // 鶴使
  zongguan: { skin: '#f6d3b3', hair: '#9a9490', cloth: '#d0a030', clothS: '#a88020', accent: '#8a2a2a', acc: '#303038', pants: '#2a2a32', spec: 'zongguan' },   // 御膳房總管
  buqian: { skin: '#e8c8a0', hair: '#4a3a2a', cloth: '#5a7a6a', clothS: '#3e5a4c', accent: '#e8dcb0', acc: '#b89a5a', pants: '#4a4034', spec: 'buqian' },   // 步千山
  /*COLORS-END*/
};
for (const T of [LOOKS30, LOOKS_CG]) for (const id in T) if (LOOKS[id]) Object.assign(LOOKS[id], T[id]);
Object.assign(PLAYER_LOOKS.m, LOOKS30.player, LOOKS_CG.player);
Object.assign(PLAYER_LOOKS.f, LOOKS_CG.player_f);
// 性別會變的夥伴兩套都要換，換性別和各種動作才會一致
for (const id of FLIP_IDS) for (const x of ['m', 'f']) Object.assign(FLIP[id][x].look, LOOKS30[id], LOOKS30[id + '_' + x], LOOKS_CG[id + '_' + x] || LOOKS_CG[id]);
if (typeof EMPEROR !== 'undefined') Object.assign(EMPEROR.look, LOOKS_CG.zongguan);
// 同步踢館對手（甜姑、海老大、血手廚魔、慧明禪師、御膳房總管）的外觀，免得踢館時長得和夥伴版本不同
if (typeof CHALLENGERS !== 'undefined' && typeof LOOKS !== 'undefined') {
  const chSync = { '甜姑': 'tiangu', '海老大': 'hailao', '血手廚魔': 'xueshou', '慧明禪師': 'huiming' };
  for (const ch of CHALLENGERS) {
    const cid = ch && chSync[ch.name];
    if (cid && LOOKS[cid]) Object.assign(ch.look, LOOKS[cid]);
    if (ch.name === '御膳房總管') Object.assign(ch.look, LOOKS_CG.zongguan);
  }
}
// 劇情重要 NPC 補上專屬外觀與 fig（和少掌櫃、劍無歸、夥伴拉開辨識度）
if (typeof NPCS !== 'undefined') {
  if (NPCS.wei && NPCS.wei.look) {
    Object.assign(NPCS.wei.look, {
      hair: '#141824', style: ['long', 'xiangguan'], acc: '#88b8f0', cloth: '#f0f5ff', clothS: '#c0d0e8', accent: '#4a80c8', pants: '#5a6c88',
      fig: { outfit: 'daoist', bangs: 'swept', eye: 'cool', eyeCol: '#3868b0', trait: 'swordhilt' },
    });
  }
  if (NPCS.yin && NPCS.yin.look) {
    Object.assign(NPCS.yin.look, {
      style: ['long', 'pin', 'flower'], acc: '#d82838', cloth: '#7a1828', clothS: '#500e1a', accent: '#e8b850',
      fig: { outfit: 'dancer', bangs: 'sideL', eye: 'sharp', eyeCol: '#c82038', trait: 'shawl' },
    });
  }
  if (NPCS.shixian && NPCS.shixian.look) {
    Object.assign(NPCS.shixian.look, {
      style: ['toque', 'beard'], acc: '#f8f2e0', cloth: '#f4ead4', clothS: '#d4c4a4', accent: '#e0a838',
      fig: { outfit: 'elder', bangs: 'part', eye: 'smile', eyeCol: '#5a4420', trait: 'gourd' },
    });
  }
  if (NPCS.heshi && NPCS.heshi.look) {
    Object.assign(NPCS.heshi.look, {
      style: ['bun', 'pin'], acc: '#d83030', cloth: '#fafafa', clothS: '#d2d8e4', accent: '#d83030',
      fig: { outfit: 'daoist', bangs: 'neat', eye: 'mystic', eyeCol: '#c02828', trait: 'whisk' },
    });
  }
  for (const id of ['wei', 'yin', 'heshi']) if (NPCS[id]) Object.assign(NPCS[id].look, LOOKS_CG[id]);   // 照概念圖定的顏色和衣服
  if (NPCS.qinlao && NPCS.qinlao.look) {
    Object.assign(NPCS.qinlao.look, { fig: { outfit: 'elder', bangs: 'bald', eye: 'smile', eyeCol: '#3a2c1e', trait: 'cane' } });
  }
  if (NPCS.niumom && NPCS.niumom.look) {
    Object.assign(NPCS.niumom.look, { style: ['kerchief', 'bun'], acc: '#c87050', fig: { outfit: 'apron', bangs: 'soft', eye: 'smile', eyeCol: '#3a281c', trait: 'basket' } });
  }
  if (NPCS.qian && NPCS.qian.look) {
    Object.assign(NPCS.qian.look, { style: ['cap', 'beard'], acc: '#8a2a2a', fig: { outfit: 'stout', bangs: 'neat', eye: 'smile', eyeCol: '#3a2414', trait: 'ingot' } });
  }
  if (NPCS.judge2 && NPCS.judge2.look) {
    Object.assign(NPCS.judge2.look, { style: ['wusha', 'beard'], fig: { outfit: 'official', bangs: 'neat', eye: 'sharp', eyeCol: '#241818', trait: 'badge' } });
  }
  if (NPCS.leijiu && NPCS.leijiu.look) {
    Object.assign(NPCS.leijiu.look, { fig: { outfit: 'armor', bangs: 'bald', eye: 'sharp', eyeCol: '#3a1c1c', trait: 'saber' } });
  }
}

;
// ===== [v32anim.js] 客棧人物夜晚動作與戰鬥小特效 =====
// ============================================================
//  v32：每個人的待機動作、戰鬥動作，晚上在大堂的位置與小動作（資料在 v32life.js 的 LIFE）
//  v33：晚上的小動作改成「招牌動作」——身體會動（踏步、轉身、彎腰、點頭、閉眼），手上拿著道具
// ============================================================
// v55：手臂固定長度。從肩膀到手最多 ARM_MAX 格（Ｑ版 12×18 角色手短，4 格為自然伸展上限）
const ARM_MAX = 4;
function armReach(side, a, b) {
  const sx = side === 'L' ? -4 : 3, sy = -7, dx = a - sx, dy = b - sy, L = Math.hypot(dx, dy);
  if (L <= ARM_MAX) return [Math.round(a), Math.round(b)];
  return [Math.round(sx + dx / L * ARM_MAX), Math.round(sy + dy / L * ARM_MAX)];
}
// 晚上大堂的位置（場景座標，腳底那一點）
const NIGHT_SPOTS = {
  kitchen: [{ x: 270, y: 88 }, { x: 290, y: 122 }, { x: 270, y: 152 }, { x: 296, y: 154 }],
  counter: [{ x: 226, y: 70 }, { x: 226, y: 92 }, { x: 226, y: 114 }, { x: 226, y: 136 }],
  desk:    [{ x: 79, y: 153 }, { x: 106, y: 160 }],
  stairs:  [{ x: 30, y: 84 }, { x: 22, y: 64 }],
  window:  [{ x: 108, y: 56 }, { x: 166, y: 56 }, { x: 136, y: 58 }, { x: 196, y: 57 }],
  door:    [{ x: 46, y: 168 }, { x: 26, y: 150 }],
  corner:  [{ x: 152, y: 172 }, { x: 118, y: 172 }, { x: 204, y: 170 }, { x: 16, y: 124 }],
  open:    [{ x: 150, y: 96 }, { x: 110, y: 130 }, { x: 196, y: 132 }],   // v34：要空間的動作（練劍、彩帶、打拳）
};

// v34：夜裡不讓人疊在一起
//  ACT_BOX：每個動作含道具的範圍 [左, 右, 上]（腳底為原點；人本身是 -6..5、-18..0）
const ACT_BOX = {
  spice: [-12, 7, -24], gobble: [-5, 8, -17], pound: [-7, 5, -16], pipa: [-7, 10, -26], punch: [-12, 16, -16],
  lantern: [-10, 11, -26], ribbon: [-16, 13, -18], beads: [-5, 4, -16], carve: [-9, 6, -18], foxfire: [-10, 10, -18],
  doze: [-5, 10, -26], wok: [-5, 14, -18], halberd: [-10, 8, -19], sprout: [-6, 12, -19], abacus: [-6, 5, -18],
  mirror: [-6, 16, -19], bow: [-11, 5, -16], sword: [-20, 19, -20], net: [-7, 26, -17], gavel: [-10, 8, -18],
  jar: [-6, 11, -16], ruler: [-6, 10, -17], hourglass: [-6, 6, -21], brew: [-5, 14, -17], stir: [-7, 5, -16],
  forge: [-5, 13, -18], juggle: [-7, 6, -23], gear: [-6, 9, -17], fu: [-7, 11, -26], taste: [-9, 8, -20],
  cool: [-20, 16, -24], stars: [-8, 11, -34], bell: [-6, 15, -17],
};
const NightPlace = {
  box(act) { const b = ACT_BOX[act] || [-6, 5, -18]; return { l: Math.min(-6, b[0]), r: Math.max(5, b[1]), t: Math.min(-18, b[2]) }; },
  // 甲的整個範圍碰到乙的身體、或乙的範圍碰到甲的身體，就算疊到（道具和道具交錯不算）
  hit(a, b) {
    const body = e => ({ l: e.x - 6, r: e.x + 5, t: e.y - 18, b: e.y + 1 });
    const full = e => ({ l: e.x + e.bx.l, r: e.x + e.bx.r, t: e.y + e.bx.t, b: e.y + 2 });
    const ov = (p, q) => p.l <= q.r + 1 && q.l <= p.r + 1 && p.t <= q.b && q.t <= p.b;
    return ov(full(a), body(b)) || ov(body(a), full(b));
  },
  // 腳底站不站得下：牆、樓梯、櫃檯、櫃臺桌、門口、灶、桌椅
  free(x, y, tables, stoves) {
    if (y < 60 || y > 176 || x < 14 || x > 300) return false;
    if (x > 222 && x < 252) return false;                       // 出菜櫃檯
    if (x < 46 && y < 96) return false;                         // 樓梯
    if (x < 20 && y > 98 && y < 154) return false;              // 左邊的柱子
    if (x > 56 && x < 102 && y > 146 && y < 176) return false;  // 櫃臺桌
    if (x > 14 && x < 48 && y > 164) return false;              // 門口
    if (x >= 252) {                                             // 廚房：灶前不站人
      if (x > 290) return false;
      for (let i = 0; i < stoves; i++) { const sy = SCENE.stoves[i].y; if (x > 278 && y > sy - 6 && y < sy + 18) return false; }
      return true;
    }
    return !this.onTable(x, y, tables);
  },
  onTable(x, y, tables) {
    for (const t of tables) {
      const E = typeof Table35 !== 'undefined' ? Table35.ext(t) : t.seats >= 4 ? { hw: 23, top: -12, bot: 18 } : { hw: 20, top: -7, bot: 11 };
      if (Math.abs(x - t.x) <= E.hw && y >= t.y + E.top && y <= t.y + E.bot) return true;
    }
    return false;
  },
  grid(tables, stoves) {
    const out = [];
    for (let y = 60; y <= 176; y += 2) for (let x = 14; x <= 300; x += 3) if (this.free(x, y, tables, stoves)) out.push({ x, y });
    return out;
  },
  // people：[{ id, spot, act }]，照順序排；先讓每個人試自己那一區的位置，剩下的找最近的空地
  // v216：keep { 人: 剛才的位置 }：今晚已經站好的人不換位置（以前有一個人去睡，其他人全部重排，大家沒事也走來走去）；
  //   block [{ x, y }]：來訪的人站的地方，自己人不站在那裡
  place(people, tables, stoves, keep, block) {
    const seats = [];
    for (let k = 0; k < 8; k++) for (const t of tables) if (k < t.seats) seats.push(Seat214.table(t, k));   // v214：座位帶著坐法（art-09）
    const placed = [], pos = new Map();
    const ok = (e) => placed.every(o => !this.hit(e, o));
    // v214：坐在桌邊的是能坐著做的事；打鐵、踏步畫符這種站著做的，找大堂裡的空地，不站在凳子上
    const prefs = p => p.spot !== 'table' && NIGHT_SPOTS[p.spot] ? NIGHT_SPOTS[p.spot] : !p.act || Seat214.SITS[p.act] ? seats : NIGHT_SPOTS.open;
    for (const q of block || []) placed.push({ x: q.x, y: q.y, bx: this.box(null) });
    if (keep) for (const p of people) {
      const k = keep[p.id]; if (!k || k.act !== p.act) continue;
      const e = { x: k.x, y: k.y, bx: this.box(p.act), seat: k.seat }; if (ok(e)) { placed.push(e); pos.set(p, e); }
    }
    for (const p of people) {
      if (pos.has(p)) continue;
      const bx = this.box(p.act);
      for (const s of prefs(p)) { const e = { x: s.x, y: s.y, bx, seat: s.k ? s : null }; if (ok(e) && (prefs(p) === seats || !this.onTable(s.x, s.y, tables))) { placed.push(e); pos.set(p, e); break; } }
    }
    const grid = this.grid(tables, stoves);
    for (const p of people) {
      if (pos.has(p)) continue;
      const bx = this.box(p.act), pr = prefs(p);
      const near = s => Math.min(...pr.map(q => Math.hypot(s.x - q.x, (s.y - q.y) * 1.3)));
      const cand = grid.map(s => ({ s, d: near(s) })).sort((u, v) => u.d - v.d);
      let got = null;
      for (const { s } of cand) { const e = { x: s.x, y: s.y, bx }; if (ok(e)) { got = e; break; } }
      if (!got) continue;   // 真的站不下：先回房間
      placed.push(got); pos.set(p, got);
    }
    return pos;
  },
};

// ============================================================
//  招牌動作表
//  座標都以「腳底中心」為原點：a 往右、b 往上是負的。角色 12×18：
//    頭頂 b=-16、眼睛 (-2,-11)(1,-11) 兩格高、嘴 b=-9、肩膀 (-4,-7)(3,-7)、垂手 (-4,-6)(3,-6)、腰帶 b=-5
//  每個動作：P 一輪幾秒；body(k, t) 回傳姿勢；back / front 畫在人後面 / 前面；top 畫在最上層（不跟著翻面）
//  姿勢：x,y 整個人移動；lx,ly 上半身（頭＋身體）相對雙腳；hx,hy 頭相對身體；st 兩腳張開；
//        flip 轉身；shut 閉眼；hide 'L'/'R'/'LR' 把原本垂著的手藏起來（改由 arm() 畫）
//  繪圖：d.f 以腳底為準、d.u 以上半身為準、d.h 以頭為準；d.ln 畫線、d.ray 從一點朝某角度畫、d.arm 畫手臂
// ============================================================
const ACT32 = (() => {
  const R = Math.round, PI = Math.PI;
  const ease = (u) => u * u * (3 - 2 * u);
  const lerp = (a, b, u) => a + (b - a) * u;
  // 關鍵影格：keys = [[k, {...}], ...]，數字以 smoothstep 緩動內插，動作更流暢
  const kf = (keys, k) => {
    let i = 0;
    while (i < keys.length - 1 && keys[i + 1][0] <= k) i++;
    const A = keys[i][1], nx = keys[i + 1];
    if (!nx) return Object.assign({}, A);
    const raw = (k - keys[i][0]) / Math.max(1e-5, nx[0] - keys[i][0]);
    const u = ease(Math.max(0, Math.min(1, raw))), B = nx[1], o = {};
    for (const key in A) o[key] = typeof A[key] === 'number' && typeof B[key] === 'number' ? A[key] + (B[key] - A[key]) * u : A[key];
    return o;
  };
  const seg = (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));
  const wave = (k) => Math.sin(k * PI);   // 0→1→0
  // ♪
  const note = (d, c, a, b) => { d.f(c, a, b, 1, 3); d.f(c, a - 1, b + 2); d.f(c, a + 1, b); };
  // Z
  const zz = (d, c, a, b) => { d.f(c, a, b, 3, 1); d.f(c, a + 1, b + 1); d.f(c, a, b + 2, 3, 1); };
  // 四角星光
  const twinkle = (d, c, a, b, big) => { d.f(c, a, b); if (big) { d.f(c, a - 1, b); d.f(c, a + 1, b); d.f(c, a, b - 1); d.f(c, a, b + 1); } };

  const A = {
    // —— 蘇嵐：耍劍。起勢、舉劍、劈、弓步直刺；回身上撩再刺；收劍 ——
    sword: {
      P: 3.2,
      keys: [
        [0.00, { x: 0, lx: 0, st: 0, ra: 4, rb: -6, ang: 95, la: -4, lb: -6, flip: false }],
        [0.10, { x: 0, lx: 0, st: 0, ra: 4, rb: -10, ang: -100, la: -5, lb: -8, flip: false }],
        [0.19, { x: 1, lx: 1, st: 1, ra: 6, rb: -8, ang: 50, la: -6, lb: -9, flip: false }],
        [0.26, { x: 2, lx: 1, st: 1, ra: 7, rb: -8, ang: 0, la: -6, lb: -9, flip: false }],
        [0.40, { x: 2, lx: 1, st: 1, ra: 7, rb: -8, ang: 0, la: -6, lb: -9, flip: false }],
        [0.46, { x: 0, lx: 0, st: 0, ra: 4, rb: -10, ang: -80, la: -4, lb: -7, flip: true }],
        [0.56, { x: -1, lx: 1, st: 1, ra: 6, rb: -10, ang: -40, la: -6, lb: -6, flip: true }],
        [0.64, { x: -2, lx: 1, st: 1, ra: 7, rb: -8, ang: -8, la: -6, lb: -6, flip: true }],
        [0.76, { x: -2, lx: 1, st: 1, ra: 7, rb: -8, ang: -8, la: -6, lb: -6, flip: true }],
        [0.86, { x: 0, lx: 0, st: 0, ra: 4, rb: -6, ang: 95, la: -4, lb: -6, flip: false }],
        [1.00, { x: 0, lx: 0, st: 0, ra: 4, rb: -6, ang: 95, la: -4, lb: -6, flip: false }],
      ],
      body(k) { const o = kf(this.keys, k); o.hide = 'LR'; return o; },
      front(d) {
        const p = d.p;
        d.arm('L', p.la, p.lb);
        const [ra, rb] = d.arm('R', p.ra, p.rb);
        // 劍光殘影（對齊實際手部座標）
        for (const [dk, al] of [[0.03, 0.25], [0.015, 0.5]]) {
          const q = kf(this.keys, (d.k - dk + 1) % 1);
          if (!!q.flip !== !!p.flip || Math.abs(q.ang - p.ang) < 10) continue;
          d.al(al); d.ray('#bfe4ff', ra, rb, q.ang, 2, 8);
        }
        d.al(1);
        d.ray('#5a3a20', ra, rb, p.ang + 180, 1, 1);
        d.ray('#e8c050', ra, rb, p.ang, 1, 1);
        d.ray('#e4ecf4', ra, rb, p.ang, 2, 7);
        d.ray('#ffffff', ra, rb, p.ang, 8, 8);
        d.u(d.skin, ra, rb);
      },
    },

    // —— 阿蓮：翻鍋。手腕平滑一抖，菜在空中翻個身落回鍋裡 ——
    wok: {
      P: 1.5,
      body(k) { return { hide: 'R', lx: k > 0.14 && k < 0.3 ? 1 : 0, ly: k > 0.66 && k < 0.78 ? 1 : 0 }; },
      front(d) {
        const k = d.k;
        const lift = k > 0.08 && k < 0.34 ? wave(seg(k, 0.08, 0.34)) : 0;
        const dip = k > 0.64 && k < 0.80 ? wave(seg(k, 0.64, 0.80)) : 0;
        const up = lift > 0.55;
        const [ha, hb] = d.arm('R', R(4 + lift * 1.2), R(-8 - lift * 1.4 + dip * 1.1));
        const W = '#2a2a32', Wl = '#c0c0cc';
        d.u('#6a4a2a', ha + 1, hb);                                   // 鍋柄
        d.u(Wl, ha + 2, hb - 1); d.u(W, ha + 3, hb, 4, 1); d.u('#18181e', ha + 4, hb + 1, 2, 1); d.u(Wl, ha + 7, hb - (up ? 2 : 1));
        if (up) { d.u('#ffd060', ha + 7, hb - 4); d.u('#ff8030', ha + 8, hb - 3); d.u('#ff8030', ha + 6, hb - 3); }
        const F = ['#7ad050', '#f08a3a', '#fff4dc', '#e04a3a'];
        for (let i = 0; i < 4; i++) {
          const u = (k - 0.18 - i * 0.025) / 0.48;
          if (u > 0 && u < 1) d.u(F[i], ha + 3 + i + R((i - 1.5) * wave(u) * 1.4), hb - 1 - R(4 * u * (1 - u) * (7 + (i % 2) * 2)));
          else d.u(F[i], ha + 3 + i, hb - 1);
        }
        if (k > 0.74) { d.al(0.55); d.u('#ffffff', ha + 5 + (k > 0.87 ? 1 : 0), hb - 3 - R((k - 0.74) * 22)); d.al(1); }
      },
    },

    // —— 青苗：掌心催芽。種子冒芽、長葉、開花，花瓣飄走 ——
    sprout: {
      P: 3.4,
      body(k) { return { hide: 'R', y: k > 0.6 && k < 0.66 ? -1 : 0 }; },
      front(d) {
        // 手托到身側，芽從掌心往上長（避開綠衣服，長在背景上才看得清）
        const k = d.k, G = '#3a9a30', Lf = '#8ae060', Pk = '#ff9cc0', a = 5;
        d.arm('R', a, -8); d.u(d.skin, a + 1, -9);
        if (k < 0.16) d.u('#7a5030', a, -9);
        else {
          const n = Math.min(4, 1 + Math.floor((k - 0.16) / 0.07));
          d.u(G, a, -8 - n, 1, n);
          if (k > 0.34) { d.u(Lf, a - 1, -10); d.u(Lf, a + 1, -11); }
          if (k > 0.5 && k < 0.58) d.u(Pk, a, -13);
          if (k >= 0.58 && k < 0.84) { d.u(Pk, a - 1, -13); d.u(Pk, a + 1, -13); d.u(Pk, a, -14); d.u(Pk, a, -12); d.u('#fff070', a, -13); }
          if (k >= 0.84) {
            d.u('#fff070', a, -13);
            const u = seg(k, 0.84, 1);
            d.al(1 - u);
            for (let i = 0; i < 3; i++) d.u(Pk, R(a + u * (5 + i * 2)), R(-13 - u * (4 + i * 2) + Math.sin(u * 9 + i) * 1));
            d.al(1);
          }
          if (k < 0.58 && Math.floor(d.t * 6) % 2) { d.al(0.8); d.u('#e8ffc0', a - 2 + (Math.floor(d.t * 3) % 3) * 2, -10 - (Math.floor(d.t * 6) % 3)); d.al(1); }
        }
      },
    },

    // —— 槐伯：拄著鋤頭打盹。頭慢慢垂下去，猛一點頭醒來，又睡著 ——
    doze: {
      P: 4.4,
      body(k) { const awake = k > 0.74 && k < 0.84; return { hide: 'R', hy: !awake && k > 0.26 ? 1 : 0, ly: !awake && k > 0.5 ? 1 : 0, shut: !awake }; },
      front(d) {
        d.ln('#9a7a4a', 5, -12, 5, -1, 'f');                                   // 鋤柄拄地
        d.f('#8a8a92', 6, -12, 2, 1); d.f('#6a6a72', 7, -11, 1, 2);            // 鋤頭
        d.arm('R', 5, -8);
      },
      top(d) {
        if (!d.p.shut || d.k > 0.74) return;
        const q = (d.t * 0.7) % 2;
        d.al(Math.max(0, 0.9 - q * 0.35)); zz(d, '#c8d4ff', 4 + R(q * 2), -20 - R(q * 3));
        d.al(1);
      },
    },

    // —— 慧明禪師：閉目撥念珠。左手單掌立胸，右手一顆一顆撥 ——
    beads: {
      P: 2.4,
      body() { return { hide: 'LR', shut: true }; },
      front(d) {
        const tick = Math.floor(d.t * 2.5), jig = (d.t * 2.5) % 1 < 0.3 ? 1 : 0;
        d.arm('L', -2, -7); d.u(d.skin, -2, -8); d.u(d.skin, -2, -9);
        // 一串念珠掛在右手上，亮的那顆（母珠）一格一格往下走
        const ring = [[2, -6], [3, -5], [3, -4], [3, -3], [2, -2], [1, -2], [0, -3], [0, -4], [0, -5], [1, -6]];
        ring.forEach(([a, b], i) => d.u(i === (tick + jig) % ring.length ? '#fff0c8' : '#3a120c', a, b));
        d.u('#d84030', 1, -1);
        d.arm('R', 2, -7 + jig);
      },
    },

    // —— 劍無歸：閉眼耍酷。抱臂而立，白髮衣角被風吹著，偶爾一片花瓣飄過 ——
    cool: {
      P: 3.6,
      body() { return { hide: 'LR', shut: true }; },
      back(d) {
        d.u('#c8b070', -7, -13, 2, 1); d.u('#3a4a6a', -7, -16, 1, 3); d.u('#c8b070', -8, -17);   // 背上的劍柄
        const t = d.t;
        for (let i = 0; i < 3; i++) {                                      // 長髮往右飄
          const b0 = -13 + i * 3, n = 3 - (i === 2 ? 1 : 0);
          for (let j = 0; j < n; j++) d.h(d.hair, 5 + j, b0 + R(Math.sin(t * 4.2 - j * 1.3 + i) * 0.8) + (j === n - 1 ? 1 : 0));
        }
      },
      front(d) {
        const t = d.t, S = d.sleeve;
        d.u(S, -4, -6, 8, 1); d.u(PX.shade(S, -0.25), -3, -5, 6, 1);       // 雙臂交抱
        d.u(d.skin, -3, -7); d.u(d.skin, 2, -7);
        d.f(S, 4 + R(Math.sin(t * 5) * 0.6), -3); d.f(S, 5, -2 - (Math.floor(t * 3) % 2));   // 衣角
        // 風
        const w = (t % 3.6) / 0.7;
        if (w < 1) { d.al(0.45); d.f('#e8f0ff', R(-16 + w * 30), -15, 4, 1); d.f('#e8f0ff', R(-20 + w * 30), -4, 3, 1); d.al(1); }
        // 花瓣
        const u = (t % 3.6) / 3.6;
        d.al(Math.min(1, (1 - u) * 3)); d.f('#f4b0c4', R(10 - u * 20 + Math.sin(u * 12) * 2), R(-24 + u * 24)); d.al(1);
      },
    },

    // —— 鍾晚：平滑舉起搖銅鈴，閉眼聽鈴聲散開 ——
    bell: {
      P: 3,
      body(k) { return { hide: 'R', shut: k > 0.34 && k < 0.94 }; },
      front(d) {
        const k = d.k, ring = k < 0.32, sw = ring ? R(Math.sin(d.t * 20)) : 0;
        const u = k < 0.06 ? ease(seg(k, 0, 0.06)) : k < 0.30 ? 1 : k < 0.42 ? 1 - ease(seg(k, 0.30, 0.42)) : 0;
        const [ha, hb] = d.arm('R', 5, R(lerp(-8, -10, u)));
        d.u('#6a4a20', ha, hb + 1);
        d.u('#f0c45a', ha - 1, hb + 2, 3, 1); d.u('#c8861a', ha - 1 + sw, hb + 3, 3, 1);
        if (ring) d.u('#4a3010', ha + sw, hb + 4);
        if (k > 0.04 && k < 0.75) for (let j = 0; j < 3; j++) {
          const r = Math.floor((k - 0.04) * 20) - j * 4; if (r < 2 || r > 11) continue;
          const cb = hb + 2;
          d.al(Math.max(0.15, 0.85 - r * 0.07));
          d.u('#f8e0a0', ha + r, cb - 2); d.u('#f8e0a0', ha + r + 1, cb - 1, 1, 3); d.u('#f8e0a0', ha + r, cb + 2);
          d.u('#f8e0a0', ha - 1, cb - r - 1, 3, 1);
        }
        d.al(1);
      },
    },

    // —— 白芷：搗藥。藥杵平滑舉起、俐落落下，藥渣蹦出來 ——
    pound: {
      P: 1.1,
      body(k) { return { hide: 'R', ly: k > 0.50 && k < 0.64 ? 1 : 0 }; },
      front(d) {
        const k = d.k;
        const ph = k < 0.42 ? ease(seg(k, 0, 0.42)) * 2.2 : k < 0.50 ? (1 - seg(k, 0.42, 0.50)) * 2.2 : 0;
        const py = R(ph);
        d.u('#6a6a72', -2, -5); d.u('#6a6a72', 2, -5); d.u('#4a9a30', -1, -5, 3, 1);
        d.u('#55555e', -2, -4, 5, 1); d.u('#3e3e46', -1, -3, 3, 1);
        d.u('#8a5a30', 0, -8 - py, 1, 4); d.u('#a87a48', 0, -8 - py);
        d.arm('R', 1, -7 - py);
        if (k > 0.5 && k < 0.85) {
          const u = seg(k, 0.5, 0.85), h = Math.sin(u * PI);
          d.u('#8ad060', -2 - R(u * 3), -6 - R(h * 4)); d.u('#6ab040', 3 + R(u * 3), -6 - R(h * 3));
        }
      },
    },

    // —— 呂布：舞方天畫戟。胸前轉兩圈，平滑往身邊一插，挺胸亮相 ——
    halberd: {
      P: 3.4,
      body(k) { return { hide: 'LR', ly: k > 0.54 && k < 0.62 ? 1 : 0, y: k > 0.66 && k < 0.72 ? -1 : 0 }; },
      ji(d, ga, gb, ang) {
        const r = ang * PI / 180, c = Math.cos(r), s = Math.sin(r);
        const P = (l, w) => [ga + c * l - s * w, gb + s * l + c * w];
        d.ln('#7a3a1a', ...P(-7, 0), ...P(6, 0));
        d.ln('#eef2f6', ...P(7, 0), ...P(9, 0));
        d.u('#eef2f6', ...P(7, 1)); d.u('#eef2f6', ...P(6, 2)); d.u('#eef2f6', ...P(7, -1)); d.u('#eef2f6', ...P(6, -2));
        d.u('#e83a2a', ...P(5, 0)); d.u('#e83a2a', ...P(5, 1));
      },
      front(d) {
        const k = d.k;
        if (k < 0.5) {
          const ang = k / 0.5 * 720 - 90;
          for (const [da, al] of [[36, 0.15], [18, 0.32]]) { d.al(al); this.ji(d, -1, -8, ang - da); }
          d.al(1);
          d.arm('L', -2, -8); d.arm('R', 0, -8);
          this.ji(d, -1, -8, ang);
        } else {
          const u = ease(seg(k, 0.5, 0.58));
          d.arm('L', -4, -6);
          const gx = R(lerp(-1, 5, u));
          this.ji(d, gx, -8, -90);
          d.arm('R', gx, -9);
          if (k > 0.55 && k < 0.66) { d.f('#c8b8a0', 3, -1); d.f('#c8b8a0', 7, -1); d.f('#c8b8a0', 2, -2); d.f('#c8b8a0', 8, -2); }
        }
      },
    },

    // —— 墨羽：拉弓。舉弓、搭箭、滿弦、穩住，慢慢鬆回來（雙手自然比例不穿胸）——
    bow: {
      P: 3.2,
      keys: [[0, { r: 0, pull: 0 }], [0.16, { r: 1, pull: 0 }], [0.46, { r: 1, pull: 1 }], [0.74, { r: 1, pull: 1 }], [0.88, { r: 1, pull: 0 }], [1, { r: 0, pull: 0 }]],
      body(k) { const o = kf(this.keys, k); return { hide: 'LR', st: o.r > 0.5 ? 1 : 0, r: o.r, pull: o.pull }; },
      front(d) {
        const { r, pull } = d.p;
        const [ba, bb] = d.arm('L', R(-5 - r * 2), R(-6 - r * 2));
        const W = '#a8743e';
        d.ln(W, ba, bb - 4, ba, bb + 4); d.u(W, ba + 1, bb - 5); d.u(W, ba + 2, bb - 6); d.u(W, ba + 1, bb + 5); d.u(W, ba + 2, bb + 6);
        let da = ba + 2, db = bb;
        if (r > 0.45) {
          const [ra, rb] = d.arm('R', R(lerp(0, 3, pull)), bb);
          da = ra; db = rb;
        } else d.arm('R', 3, -6);
        d.al(0.8); d.ln('#f0e8d8', ba + 2, bb - 6, da, db); d.ln('#f0e8d8', da, db, ba + 2, bb + 6); d.al(1);
        if (r > 0.45) { d.ln('#d8b880', ba - 1, bb, da, db); d.u('#eef2f6', ba - 2, bb); d.u('#e04030', da - 1, db - 1); }
      },
    },

    // —— 阿牛：扒飯。捧碗流暢扒飯（筷隨手動、頭不閃爍），吃完把碗平順疊到腳邊 ——
    gobble: {
      P: 2.6,
      body(k, t) {
        const eat = k < 0.68;
        const scoop = eat && Math.sin(t * 14) > 0.2;
        return { hide: 'LR', hy: scoop ? 1 : 0, ly: k > 0.72 && k < 0.82 ? 1 : 0 };
      },
      front(d) {
        const k = d.k, eat = k < 0.68, place = k >= 0.68 && k < 0.84;
        const cyc = Math.floor(d.t / this.P) % 5;
        const n = cyc + (k >= 0.80 ? 1 : 0);
        for (let i = 0; i < n; i++) { d.f(i % 2 ? '#e0dccc' : '#f4f0e4', 5, -2 - i, 4, 1); }
        if (n) d.f('#5a7ab0', 5, -2 - (n - 1), 4, 1);
        if (place) {
          // 碗從手中平滑放到右側碗疊上
          const u = ease(seg(k, 0.68, 0.80));
          const bx = R(lerp(-3, 5, u)), by = R(lerp(-8, -2 - cyc, u));
          d.arm('L', -4, -6);
          d.arm('R', R(lerp(3, 5, u)), R(lerp(-7, -4, u)));
          if (k < 0.80) { d.u('#f4f0e4', bx, by, 4, 1); d.u('#5a7ab0', bx, by, 4, 1); }
        } else {
          const lift = k >= 0.84 ? ease(seg(k, 0.84, 0.96)) : 1;
          const bb = R(lerp(-6, -8, lift));
          d.arm('L', -4, bb + 1);
          d.u('#f4f0e4', -3, bb, 4, 1); d.u('#5a7ab0', -3, bb, 4, 1); d.u('#f4f0e4', -2, bb + 1, 2, 1);
          d.u('#ffffff', -2, bb - 1, 2, 1);
          if (eat) {
            const sc = (Math.sin(d.t * 14) + 1) * 0.5;
            const [ra, rb] = d.arm('R', R(lerp(3, 2, sc)), R(lerp(-6, -8, sc)));
            d.ln('#4a2a14', ra, rb, -1, R(lerp(-8, -10, sc)));
            d.ln('#4a2a14', ra, rb + 1, 0, R(lerp(-7, -9, sc)));
            if (sc > 0.72) d.u('#ffffff', -2 + (Math.floor(d.t * 4) % 3), -10);
          } else d.arm('R', 3, -6);
        }
      },
    },

    // —— 莫回：舉鏡，鏡中的自己走出來、又走回去 ——
    mirror: {
      P: 4,
      body(k, t) { return { hide: 'R', y: -1 + R(Math.sin(t * 2)) }; },
      back(d) {
        const k = d.k, u = k < 0.15 ? 0 : k < 0.4 ? seg(k, 0.15, 0.4) : k < 0.6 ? 1 : k < 0.85 ? 1 - seg(k, 0.6, 0.85) : 0;
        if (u <= 0) return;
        const g = d.g, off = R(u * 11), x0 = d.cx + off;
        g.save(); g.globalAlpha = 0.22 + 0.22 * u; g.translate(x0 * 2, 0); g.scale(-1, 1);
        g.drawImage(d.spr0, x0 - 6, d.fy - 18 + R(Math.sin(d.t * 2 + 1)));
        g.restore();
        if (Math.floor(d.t * 5) % 2) { d.al(0.7 * u); d.f('#d8e8ff', off + 5, -14 + (Math.floor(d.t * 3) % 3) * 4); d.f('#d8e8ff', off - 5, -8 - (Math.floor(d.t * 2) % 3) * 3); d.al(1); }
      },
      front(d) {
        const k = d.k, flash = k > 0.12 && k < 0.2;
        d.arm('R', 5, -9); d.u('#6a6488', 6, -10);
        d.u('#4a4068', 5, -14, 3, 1); d.u('#4a4068', 5, -12, 3, 1); d.u('#4a4068', 4, -13); d.u('#4a4068', 8, -13);
        d.u(flash ? '#ffffff' : '#c8d8f0', 5, -13, 3, 1);
        if (!flash && Math.floor(d.t * 2) % 3 === 0) d.u('#ffffff', 5 + Math.floor(d.t * 6) % 3, -13);
        if (flash) { d.al(0.7); d.u('#ffffff', 6, -16); d.u('#ffffff', 9, -13); d.u('#ffffff', 3, -13); d.al(1); }
      },
    },

    // —— 秋水：撒網。掄臂一甩，網在身前張開落地，再一把把收回來 ——
    net: {
      P: 3.2,
      keys: [
        [0, { ha: 4, hb: -6, lx: 0, st: 0 }], [0.22, { ha: 4, hb: -5, lx: -1, st: 0 }], [0.3, { ha: 6, hb: -9, lx: 1, st: 1 }],
        [0.62, { ha: 6, hb: -8, lx: 1, st: 1 }], [0.9, { ha: 4, hb: -7, lx: 0, st: 0 }], [1, { ha: 4, hb: -6, lx: 0, st: 0 }],
      ],
      body(k) { const o = kf(this.keys, k); o.hide = 'R'; return o; },
      front(d) {
        const k = d.k, p = d.p, N = '#e0d8b8';
        const r = k < 0.3 ? 0 : k < 0.46 ? ease(seg(k, 0.3, 0.46)) * 8 : k < 0.62 ? 8 : k < 0.9 ? 8 * (1 - ease(seg(k, 0.62, 0.9))) : 0;
        const [ha, hb] = d.arm('R', p.ha, p.hb);
        if (r < 1.5) { d.u('#b8b098', ha, hb + 1, 2, 2); return; }
        const drop = ease(seg(k, 0.36, 0.5)), ca = ha + 2 + r, cb = R((hb + 2) * (1 - drop) + (-1 - p.ly) * drop), rh = r * 0.7;
        d.al(0.9);
        for (let i = 0; i <= 8; i++) { const an = PI + i * PI / 8; d.u(N, R(ca + Math.cos(an) * r), R(cb + Math.sin(an) * rh)); }
        d.ln(N, R(ca), R(cb - rh), R(ca - r / 2), cb); d.ln(N, R(ca), R(cb - rh), R(ca + r / 2), cb);
        for (let a = -Math.floor(r); a <= r; a += 2) d.u('#5a5a60', R(ca + a), cb);
        d.ln('#c8b890', ha, hb, R(ca), R(cb - rh));
        d.al(1);
      },
    },

    // —— 鐵山：單手平滑拎起腳邊的大酒罈，湊到嘴邊灌一口，咚一聲放下，抹嘴 ——
    jar: {
      P: 3.8,
      body(k) { return { hide: 'R', shut: k > 0.34 && k < 0.64, ly: (k > 0.1 && k < 0.18) || (k > 0.68 && k < 0.76) ? 1 : 0 }; },
      front(d) {
        const k = d.k, B = '#9a6236', Bh = '#c08048', Bd = '#5a3a20', Rd = '#d03a2a';
        const lift = k < 0.14 ? 0 : k < 0.28 ? ease(seg(k, 0.14, 0.28)) : k < 0.64 ? 1 : k < 0.74 ? 1 - ease(seg(k, 0.64, 0.74)) : 0;
        if (lift > 0.78) {
          const [ha, hb] = d.arm('R', 5, -10);
          d.f(Bd, 5, -14, 2, 1); d.f(B, 4, -13, 4, 1); d.f(B, 3, -12, 4, 1); d.f(Bh, 3, -12); d.f(B, 2, -11, 4, 1); d.f(Bd, 1, -10, 2, 1);
          if (k > 0.32 && k < 0.60 && Math.floor(d.t * 6) % 2) d.f('#f0d070', 0, -9);
          d.u(d.skin, ha, hb);
        } else if (lift > 0.05) {
          const jy = R(lerp(-5, -10, lift)), jx = R(lerp(5, 4, lift));
          d.f(Rd, jx + 1, jy - 1, 3, 1); d.f(B, jx, jy, 5, 3); d.f(Bh, jx + 1, jy); d.f(Bd, jx + 1, jy + 3, 3, 1);
          d.arm('R', R(lerp(5, 5, lift)), R(lerp(-6, -10, lift)));
        } else {
          d.f(Rd, 6, -6, 3, 1); d.f(B, 5, -5, 5, 3); d.f(Bh, 6, -5); d.f(Bd, 6, -2, 3, 1);
          const wipe = k > 0.76 && k < 0.90 ? wave(seg(k, 0.76, 0.90)) : 0;
          d.arm('R', R(lerp(5, 1, wipe)), R(lerp(-6, -9, wipe)));
          if (k >= 0.72 && k < 0.78) { d.f('#c8b8a0', 4, -1); d.f('#c8b8a0', 10, -1); d.f('#c8b8a0', 3, -2); d.f('#c8b8a0', 11, -2); }
        }
        if (k > 0.86) { const u = seg(k, 0.86, 1); d.al(0.6 * (1 - u)); d.h('#ffffff', -3 - R(u * 4), -10 - R(u * 2), 2, 1); d.al(1); }
      },
    },

    // —— 姜鐵兒：掄錘打鐵。大錘高舉、砸在燒紅的鐵條上，火星四濺 ——
    forge: {
      P: 1.3,
      keys: [[0, { ang: 35, ha: 4, hb: -8 }], [0.48, { ang: -115, ha: 4, hb: -10 }], [0.58, { ang: 35, ha: 5, hb: -8 }], [1, { ang: 35, ha: 4, hb: -8 }]],
      body(k) { const o = kf(this.keys, k); o.hide = 'R'; o.ly = k > 0.56 && k < 0.7 ? 1 : 0; o.lx = k > 0.56 && k < 0.7 ? 1 : 0; return o; },
      front(d) {
        const k = d.k, p = d.p, hot = Math.floor(d.t * 4) % 2 ? '#ff8a3a' : '#ffb860';
        d.f('#70707a', 5, -5, 5, 1); d.f('#4a4a54', 6, -4, 3, 2); d.f('#5a5a64', 5, -2, 5, 1);
        d.f(hot, 6, -6, 3, 1);
        const [ha, hb] = d.arm('R', R(p.ha), R(p.hb));
        const r = p.ang * PI / 180, ea = R(ha + Math.cos(r) * 4), eb = R(hb + Math.sin(r) * 4);
        d.ln('#8a5a2a', ha, hb, R(ha + Math.cos(r) * 3), R(hb + Math.sin(r) * 3));
        d.u('#5a5a62', ea - 1, eb - 1, 2, 2); d.u('#9a9aa4', ea - 1, eb - 1);
        d.u(d.skin, ha, hb);
        if (k > 0.57 && k < 0.88) {
          const u = seg(k, 0.57, 0.88);
          d.al(1 - u * 0.7);
          [[-2, -5], [2, -6], [4, -3], [-3, -3], [1, -7]].forEach(([vx, vy], i) => d.f(i % 2 ? '#ff9a30' : '#fff2a0', R(7 + vx * u * 1.6), R(-7 + vy * u * 1.6 + 10 * u * u)));
          d.al(1);
        }
      },
    },

    // —— 玄塵：踏罡步斗、祭符。左右踏步，平滑舉符一亮，符紙飛起化成金光 ——
    fu: {
      P: 2.8,
      body(k) { const s = Math.floor(k / 0.1); return { hide: 'LR', x: k < 0.4 ? [-1, 0, 1, 0][s] : 0, y: k < 0.4 && k % 0.1 < 0.04 ? -1 : 0 }; },
      front(d) {
        const k = d.k, Y = '#f4e070', Rd = '#c83a2a';
        d.arm('L', -2, -8); d.u(d.skin, -2, -9);
        if (k < 0.4) { const [ha, hb] = d.arm('R', 3, -6); d.u(Y, ha, hb + 1, 2, 3); d.u(Rd, ha, hb + 2); }
        else if (k < 0.55) {
          const u = ease(seg(k, 0.4, 0.55));
          const [ha, hb] = d.arm('R', R(lerp(3, 5, u)), R(lerp(-6, -10, u)));
          d.u(Y, ha, hb - 3, 2, 3); d.u(Rd, ha, hb - 2);
          if (u > 0.6) { d.al(0.5); d.u('#fff8c0', ha - 1, hb - 4, 4, 5); d.al(1); }
        } else {
          const back = k > 0.86 ? ease(seg(k, 0.86, 1)) : 0;
          const [ha, hb] = d.arm('R', R(lerp(5, 3, back)), R(lerp(-10, -6, back)));
          const u = seg(k, 0.55, 1);
          if (u < 0.5) {
            const fb = R(-14 - u * 14);
            d.al(0.5); d.u('#fff8c0', 4, fb - 1, 4, 5); d.al(1);
            d.u(u < 0.25 ? Y : '#fff8d0', 5, fb, 2, 3); d.u(Rd, 5, fb + 1);
          } else {
            const v = (u - 0.5) * 2;
            d.al(1 - v);
            for (let i = 0; i < 6; i++) { const an = i * PI / 3 + 0.3; d.u('#ffe080', R(6 + Math.cos(an) * (1 + v * 5)), R(-21 + Math.sin(an) * (1 + v * 4))); }
            d.al(1);
          }
        }
      },
    },

    // —— 沈硯：轉鐵尺。鐵尺在手上轉三圈，一把握住，左右看一眼 ——
    ruler: {
      P: 3,
      body(k) { return { hide: 'R', flip: k > 0.66 && k < 0.82 }; },
      front(d) {
        const k = d.k, spin = k < 0.45;
        const ha = 4, hb = spin ? -8 : -6, ang = spin ? k / 0.45 * 1080 + 90 : 90;
        d.arm('R', ha, hb);
        d.ray('#3a2a20', ha, hb, ang + 180, 1, 1);
        d.ray('#a0aabb', ha, hb, ang, 1, 6); d.ray('#e8eef6', ha, hb, ang, 6, 6);
        const r = (ang + 90) * PI / 180; d.u('#a0aabb', R(ha + Math.cos(r) + Math.cos(ang * PI / 180)), R(hb + Math.sin(r) + Math.sin(ang * PI / 180)));   // 護手
      },
    },

    // —— 柳如煙：說書。搖扇子說著說著，醒木一拍，再攤手接著講（手部比例緊湊） ——
    gavel: {
      P: 3.6,
      body(k, t) { return { hide: 'LR', ly: k > 0.66 && k < 0.74 ? 1 : 0, hx: k < 0.55 ? R(Math.sin(t * 2)) : 0 }; },
      fan(d, ha, hb, w) {
        const P = '#f4e4a8', E = '#8a6a3a';
        d.u(P, ha - 2 + w, hb - 4, 5, 1); d.u(P, ha - 2 + w, hb - 3, 5, 1); d.u(P, ha - 1 + w, hb - 2, 3, 1);
        d.u(E, ha + w, hb - 4, 1, 3); d.u(E, ha, hb - 1);
      },
      front(d) {
        const k = d.k, Wd = '#4a2a18';
        if (k < 0.55) {
          d.arm('L', -4, -6);
          const w = R(Math.sin(d.t * 9) * 0.7);
          const [ra, rb] = d.arm('R', 5, -9);
          this.fan(d, ra, rb, w);
        } else if (k < 0.66) {
          const u = ease(seg(k, 0.55, 0.64));
          d.arm('R', 4, -7); d.u('#8a6a3a', 4, -11, 1, 4);
          const [la, lb] = d.arm('L', R(lerp(-4, -6, u)), R(lerp(-6, -10, u)));
          d.u(Wd, la - 1, lb - 2, 3, 2);
        } else {
          d.arm('R', 4, -7); d.u('#8a6a3a', 4, -11, 1, 4);
          if (k < 0.8) {
            const [la, lb] = d.arm('L', -5, -5);
            d.u(Wd, la - 1, lb, 3, 2);
            if (k < 0.74) { d.al(0.85); d.u('#ffffff', -9, -7); d.u('#ffffff', -10, -8); d.u('#ffffff', -2, -7); d.u('#ffffff', -1, -8); d.u('#ffffff', -5, -8); d.u('#ffffff', -5, -9); d.al(1); }
          } else {
            const u = ease(seg(k, 0.8, 0.92));
            d.u(Wd, -6, -3, 3, 2);
            d.arm('L', R(lerp(-5, -7, u)), R(lerp(-5, -8, u)));
          }
        }
      },
    },

    // —— 艾山：高抬手撒孜然。左手一把羊肉串，右手自然抬起撒香料，邊撒邊哼歌 ——
    spice: {
      P: 2.4,
      body(k, t) { return { hide: 'LR', x: R(Math.sin(t * 1.6) * 0.8) }; },
      front(d) {
        const k = d.k, t = d.t;
        const [la, lb] = d.arm('L', -6, -8);
        d.ln('#d8b880', la - 6, lb, la, lb);
        for (const a of [la - 5, la - 3, la - 1]) { d.u('#a04a20', a, lb - 1, 1, 2); d.u('#c87038', a, lb - 1); }
        const sp = k > 0.15 && k < 0.85;
        const u = k < 0.15 ? ease(seg(k, 0, 0.15)) : k < 0.85 ? 1 : 1 - ease(seg(k, 0.85, 1));
        const [ha, hb] = d.arm('R', R(lerp(4, 5, u)) + (sp ? R(Math.sin(t * 14) * 0.6) : 0), R(lerp(-7, -10, u)));
        if (sp) for (let i = 0; i < 5; i++) {
          const q = (t * 1.8 + i / 5) % 1;
          d.u(i % 2 ? '#c8602a' : '#e8c060', R(ha - 1 + (la - 3 - ha) * q), R(hb + 1 + (lb - 1 - hb) * q + Math.sin(q * PI) * -2));
        }
        if (Math.floor(t * 2) % 3 === 0) { d.al(0.5); d.u('#c8c8c8', la - 3 + (Math.floor(t * 4) % 2), lb - 3 - (Math.floor(t * 4) % 3)); d.al(1); }
      },
      top(d) { const q = (d.t * 0.5) % 1; if (q < 0.6) { d.al(1 - q / 0.6); note(d, '#f0d070', -6 - R(q * 3), -20 - R(q * 8)); d.al(1); } },
    },

    // —— 孫婆婆：搧爐煮茶。彎腰平滑搧小火爐，壺嘴冒煙 ——
    brew: {
      P: 2.4,
      body(k) { return { hide: 'R', ly: 1, hy: k > 0.7 && k < 0.8 ? 1 : 0 }; },
      front(d) {
        const t = d.t, fire = Math.floor(t * 6) % 2;
        d.f('#a04a30', 6, -5, 4, 4); d.f('#7a3020', 6, -1, 4, 1); d.f(fire ? '#ff9a30' : '#ffcc50', 7, -3, 2, 1);
        d.f('#4a4a50', 6, -7, 4, 2); d.f('#2a2a30', 7, -8, 2, 1); d.f('#4a4a50', 10, -8); d.f('#4a4a50', 11, -9);
        const sw = R(Math.sin(t * 10) * 0.8);
        const [ha, hb] = d.arm('R', 4, -4 + sw);
        d.u('#d8c080', ha + 1, hb - 2, 2, 3); d.u('#b8a060', ha, hb);
        const q = (t * 0.8) % 1;
        d.al(0.7 * (1 - q)); d.f('#ffffff', 11 + R(q * 2), -10 - R(q * 6)); d.f('#ffffff', 12 + R(q * 3), -12 - R(q * 6)); d.al(1);
        if (fire) { d.al(0.8); d.f('#ffb050', 8 + (Math.floor(t * 3) % 2), -6); d.al(1); }
      },
    },

    // —— 海老大：打空拳。右直拳、左直拳，蓄勁一記重拳（出拳比例緊實、拳頭緊接手腕） ——
    punch: {
      P: 2,
      keys: [
        [0.00, { x: 0, lx: 0, st: 0, ra: 1, rb: -8, la: -2, lb: -8 }],
        [0.08, { x: 1, lx: 1, st: 1, ra: 7, rb: -8, la: -2, lb: -8 }],
        [0.16, { x: 0, lx: 0, st: 0, ra: 1, rb: -8, la: -2, lb: -8 }],
        [0.30, { x: 0, lx: 0, st: 0, ra: 1, rb: -8, la: -2, lb: -8 }],
        [0.38, { x: -1, lx: -1, st: 1, ra: 1, rb: -8, la: -8, lb: -8 }],
        [0.46, { x: 0, lx: 0, st: 0, ra: 1, rb: -8, la: -2, lb: -8 }],
        [0.58, { x: -1, lx: -1, st: 1, ra: 2, rb: -7, la: -2, lb: -8 }],
        [0.66, { x: 2, lx: 1, st: 1, ra: 7, rb: -8, la: -3, lb: -7 }],
        [0.80, { x: 2, lx: 1, st: 1, ra: 7, rb: -8, la: -3, lb: -7 }],
        [0.90, { x: 0, lx: 0, st: 0, ra: 1, rb: -8, la: -2, lb: -8 }],
        [1.00, { x: 0, lx: 0, st: 0, ra: 1, rb: -8, la: -2, lb: -8 }],
      ],
      body(k) { const o = kf(this.keys, k); o.hide = 'LR'; return o; },
      front(d) {
        const k = d.k, p = d.p;
        const [la, lb] = d.arm('L', R(p.la), R(p.lb));
        d.u(d.skin, la - 1, lb);
        const [ra, rb] = d.arm('R', R(p.ra), R(p.rb));
        d.u(d.skin, ra + 1, rb); d.u(d.skin, ra, rb - 1);
        d.al(0.65);
        if (ra >= 6) d.u('#ffffff', ra - 4, rb + 1, 2, 1);
        if (la <= -7) d.u('#ffffff', la + 3, lb + 1, 2, 1);
        if (k > 0.66 && k < 0.76) { d.u('#ffffff', ra + 3, rb); d.u('#ffffff', ra + 2, rb - 2); d.u('#ffffff', ra + 2, rb + 2); d.u('#ffffff', ra + 4, rb - 1); d.u('#ffffff', ra + 4, rb + 1); }
        d.al(1);
      },
    },

    // —— 顧曲：抱琵琶閉眼輪指，音符一串串往上飄 ——
    pipa: {
      P: 2,
      body(k, t) { return { hide: 'LR', shut: true, hx: R(Math.sin(t * 2.2) * 0.7) }; },
      front(d) {
        const B = '#b0703a', F = '#e0aa66', N = '#5a3a20';
        d.ln(N, 0, -9, 3, -13); d.u(N, 4, -14); d.u('#f0e0c0', 2, -14); d.u('#f0e0c0', 4, -13);
        d.u(B, -2, -9, 2, 1); d.u(B, -3, -8, 4, 2); d.u(B, -3, -6, 4, 1); d.u(B, -2, -5, 2, 1);
        d.u(F, -2, -8, 2, 2);
        d.al(0.6); d.ln('#fff4d8', -1, -6, 1, -10); d.al(1);
        d.arm('R', 2, -10);
        const tr = Math.floor(d.t * 10) % 2;
        d.arm('L', -3 + tr, -6 - tr);
      },
      top(d) {
        for (let i = 0; i < 2; i++) {
          const q = (d.t * 0.55 + i * 0.5) % 1;
          d.al(1 - q); note(d, i ? '#f0d070' : '#7ad0f0', 5 + i * 3 + R(Math.sin(q * 6) * 1.2), -16 - R(q * 12));
        }
        d.al(1);
      },
    },

    // —— 白墨（少掌櫃也用）：打算盤。手指撥珠，撥完把算盤一抖歸零 ——
    abacus: {
      P: 2.6,
      body(k, t) { return { hide: 'LR', hy: k < 0.8 && Math.floor(t * 3) % 4 === 0 ? 1 : 0 }; },
      front(d) {
        const k = d.k, t = d.t, shake = k > 0.82 && k < 0.94, sx = shake ? (Math.floor(t * 20) % 2 ? 1 : -1) : 0;
        const F = '#8a5a30', Bd = '#2a1810', x0 = -4 + sx;
        d.u('#d8b078', x0 + 1, -8, 5, 4);
        d.u(F, x0, -9, 7, 1); d.u(F, x0, -4, 7, 1); d.u(F, x0, -8, 1, 4); d.u(F, x0 + 6, -8, 1, 4); d.u(F, x0 + 1, -7, 5, 1);
        const tick = Math.floor(t * 6);
        for (let c = 0; c < 5; c++) {
          const up = k > 0.82 ? false : ((tick + c * 3) % 7) < 3;
          d.u(Bd, x0 + 1 + c, up ? -8 : -6);
          d.u(Bd, x0 + 1 + c, -5);
        }
        d.arm('L', x0 - 1, -6);
        if (k < 0.82) { const c = 2 + tick % 3; d.arm('R', x0 + 1 + c, -8 + (Math.floor(t * 10) % 2)); }
        else d.arm('R', x0 + 6, -6);
      },
    },

    // —— 金鈴：快刀雕花。蘿蔔在手上越削越小，平滑舉起雕好的花給人看 ——
    carve: {
      P: 2.6,
      body(k) { return { hide: 'LR', y: k > 0.6 && k < 0.66 ? -1 : 0 }; },
      front(d) {
        const k = d.k, t = d.t, done = k > 0.56;
        if (!done) {
          d.arm('L', -2, -6);
          d.u('#fbf6ea', -3, -9, 2, 3); d.u('#5aa040', -3, -10); d.u('#7ad050', -2, -11);
          const P = [[2, -8], [2, -7], [3, -8], [1, -8]][Math.floor(t * 10) % 4];
          d.u('#eef2f6', P[0] - 2, P[1], 2, 1); d.u('#3a2a20', P[0] + 1, P[1]);
          d.arm('R', P[0], P[1] + 1);
          if (Math.floor(t * 10) % 2) { d.u('#ffffff', P[0] - 2, P[1] - 1); d.u('#fbf6ea', 4 + Math.floor(t * 7) % 3, -9 + Math.floor(t * 5) % 4); }
        } else {
          const u = k < 0.66 ? ease(seg(k, 0.56, 0.66)) : k > 0.90 ? 1 - ease(seg(k, 0.90, 1)) : 1;
          const [la, lb] = d.arm('L', R(lerp(-3, -6, u)), R(lerp(-6, -10, u)));
          d.u('#f04a5a', la - 2, lb - 3, 3, 2); d.u('#f04a5a', la - 1, lb - 4); d.u('#ffb8c0', la - 1, lb - 3); d.u('#5aa040', la - 1, lb - 1);
          d.arm('R', 3, -6);
          if (u > 0.8 && Math.floor(t * 4) % 2) twinkle(d, '#fff0a0', la + 1, lb - 6, true);
        }
      },
    },

    // —— 甜姑：大勺攪銅鍋裡的紅豆沙，鍋邊冒泡 ——
    stir: {
      P: 2,
      body(k, t) { return { hide: 'R', lx: R(Math.cos(t * PI * 2) * 0.6) }; },
      front(d) {
        const t = d.t, th = t * PI * 2;
        d.f('#f0b070', -5, -5, 10, 1); d.f('#6a1818', -4, -5, 8, 1);            // 鍋口、紅豆沙
        d.f('#c87a3a', -5, -4, 10, 2); d.f('#8a4a20', -5, -2, 10, 1); d.f('#a85a2a', -4, -1, 8, 1);   // 銅鍋
        const qa = R(Math.cos(th) * 2.4) - 1;
        d.ln('#5a3018', qa, -5, qa + 3, -8, 'f'); d.f('#c8c8d0', qa - 1, -5, 2, 1);
        d.arm('R', qa + 4 - R(d.p.lx), -8);
        if (Math.floor(t * 3) % 3 === 0) d.f('#c84040', -3 + (Math.floor(t * 1.5) % 5) * 1, -6);
        const q = (t * 0.7) % 1;
        d.al(0.5 * (1 - q)); d.f('#ffffff', -3 + R(Math.sin(q * 6)), -7 - R(q * 6)); d.f('#ffffff', 2, -8 - R(q * 5)); d.al(1);
      },
    },

    // —— 紅綃：綵帶舞。踮腳旋身，兩條綵帶緊接雙手飛舞，停下來擺個身段 ——
    ribbon: {
      P: 2.8,
      body(k, t) { const spin = k < 0.45; return { hide: 'LR', flip: spin ? Math.floor(k * 20) % 2 === 1 : false, y: spin ? -1 : 0, x: spin ? 0 : R(Math.sin(t * 2) * 0.8) }; },
      rib(d, a0, b0, dir, t, amp, droop, c) {
        for (let i = 1; i <= 10; i++) d.u(c, R(a0 + dir * i * 0.8), R(b0 + Math.sin(t * 7 - i * 0.6) * amp + i * droop));
      },
      front(d) {
        const k = d.k, t = d.t, C1 = '#e84060', C2 = '#f0c040';
        const pose = k < 0.45 ? 0 : k < 0.55 ? ease(seg(k, 0.45, 0.55)) : 1;
        const [la, lb] = d.arm('L', R(lerp(-6, -7, pose)), R(lerp(-9, -8, pose)));
        const [ra, rb] = d.arm('R', R(lerp(5, 6, pose)), R(lerp(-9, -9, pose)));
        const spd = lerp(1, 0.6, pose);
        this.rib(d, la, lb, -1, t * spd + 2 * pose, lerp(2, 1.5, pose), lerp(0.5, 0.7, pose), C1);
        this.rib(d, ra, rb, 1, t * spd + (1 - pose), lerp(2, 2.5, pose), lerp(0.5, 0.6, pose), C2);
      },
    },

    // —— 陸小七：拋接三顆彩球 ——
    juggle: {
      P: 1.2,
      body(k) { return { hide: 'LR', ly: Math.floor(k * 6) % 3 === 0 ? 1 : 0 }; },
      front(d) {
        const k = d.k, C = ['#f04838', '#f8d030', '#40a0f0'];
        for (let i = 0; i < 3; i++) {
          const u = (k + i / 3) % 1;
          let a, b;
          if (u < 0.5) { const s = u / 0.5; a = -7 + 12 * s; b = -9 - Math.sin(s * PI) * 14; }
          else { const s = (u - 0.5) / 0.5; a = 5 - 12 * s; b = -9 - Math.sin(s * PI) * 9; }
          d.u(C[i], R(a), R(b), 2, 2);
        }
        const c = Math.floor(k * 6) % 3 === 0 ? 1 : 0;
        d.arm('L', -6, -7 + c); d.arm('R', 5, -7 + (1 - c));
      },
    },

    // —— 血手廚魔：持勺試味。平滑舉勺嚐一口，皺眉搖頭，身上冒出一股煞氣 ——
    taste: {
      P: 3.2,
      body(k, t) { const shake = k > 0.62 && k < 0.84; return { hide: 'LR', shut: k > 0.40 && k < 0.62, hx: shake ? (Math.floor(t * 8) % 2 ? 1 : -1) : 0 }; },
      front(d) {
        const k = d.k, t = d.t, Hd = '#d0302a', St = '#d0d4dc', Sh = '#ffffff';
        d.arm('L', -4, -6, Hd);
        const u = k < 0.18 ? 0 : k < 0.32 ? ease(seg(k, 0.18, 0.32)) : k < 0.62 ? 1 : k < 0.72 ? lerp(1, 0.45, ease(seg(k, 0.62, 0.72))) : k < 0.84 ? 0.45 : k < 0.94 ? lerp(0.45, 0, ease(seg(k, 0.84, 0.94))) : 0;
        const [ha, hb] = d.arm('R', R(lerp(3, 4, u)), R(lerp(-6, -8, u)), Hd);
        if (u > 0.25) {
          const sx = R(lerp(ha + 2, 0, u)), sy = R(lerp(hb + 2, -9, u));
          d.ln(St, ha, hb, sx + 1, sy);
          d.u(St, sx - 1, sy - 1, 2, 1); d.u('#e8b040', sx, sy - 1);
          d.u(Hd, ha, hb);
        } else {
          d.ln(St, ha + 1, hb + 1, ha + 3, hb + 4); d.u(St, ha + 2, hb + 4, 3, 1); d.u(St, ha + 3, hb + 5); d.u('#e8b040', ha + 3, hb + 4);
          d.u(Hd, ha, hb);
          const q = (t * 0.9) % 1; d.al(0.55 * (1 - q)); d.f(Sh, 6 + R(Math.sin(q * 6)), -4 - R(q * 6)); d.al(1);
        }
        if (k > 0.6) {
          const v = seg(k, 0.6, 1);
          d.al(0.8 * (1 - v * v));
          for (let i = 0; i < 8; i++) {
            const s = i % 2 ? 1 : -1, q = (v * 1.6 + i * 0.13) % 1;
            d.u(i % 3 ? '#a01828' : '#e0303a', s > 0 ? 6 + (i % 3) : -7 - (i % 3), R(-3 - q * 17), 1, 2);
          }
          d.al(1);
        }
      },
    },

    // —— 海若：提燈低唱。燈籠輕輕晃，光一明一暗 ——
    lantern: {
      P: 3,
      body(k, t) { return { hide: 'R', shut: k > 0.3 && k < 0.9, lx: R(Math.sin(t * 1.2) * 0.6) }; },
      front(d) {
        const t = d.t, sw = R(Math.sin(t * 2.2) * 0.8), pulse = 0.2 + 0.1 * Math.sin(t * 3);
        const [ha, hb] = d.arm('R', 5, -9);
        const la = ha + sw;
        d.ln('#5a3a20', ha, hb + 1, la, hb + 2);
        d.al(pulse); d.u('#ffe0a0', la - 3, hb + 2, 7, 5); d.u('#ffe0a0', la - 2, hb + 1, 5, 7); d.al(1);
        d.u('#5a3a20', la - 1, hb + 3, 3, 1); d.u('#f0c050', la - 1, hb + 4, 3, 2); d.u('#fff0b0', la, hb + 4, 1, 2); d.u('#5a3a20', la - 1, hb + 6, 3, 1);
      },
      top(d) {
        const q = (d.t * 0.35) % 1;
        if (d.k > 0.3 && d.k < 0.95) { d.al(Math.min(1, (1 - q) * 1.5)); note(d, '#70e8d8', -6 - R(q * 4 + Math.sin(q * 7)), -17 - R(q * 10)); d.al(1); }
      },
    },

    // —— 胡九娘：身後狐尾輕擺，掌心托著一團狐火打轉 ——
    foxfire: {
      P: 3,
      body(k, t) { return { hide: 'R', x: R(Math.sin(t * 1.3) * 0.6) }; },
      back(d) {
        const t = d.t, F = d.hair, Tp = '#ffffff', Bs = '#d8c4d8';
        [[165, 0], [195, 2.1], [222, 4.2]].forEach(([base, ph]) => {
          const ang = base + Math.sin(t * 2.4 + ph) * 10;
          for (let s = 2; s <= 9; s++) {
            const r = (ang + s * 5) * PI / 180, w = s < 8 ? 2 : 1;
            d.f(s >= 8 ? Tp : s < 4 ? Bs : F, R(-2 + Math.cos(r) * s), R(-4 + Math.sin(r) * s * 0.9), w, w);
          }
        });
      },
      front(d) {
        const t = d.t;
        d.arm('R', 5, -9);
        const fa = 6 + R(Math.cos(t * 3) * 3), fb = -13 + R(Math.sin(t * 3) * 1.5), fl = Math.floor(t * 8) % 2;
        d.al(0.3); d.u('#a8d8ff', 6 + R(Math.cos(t * 3 - 0.5) * 3), -13 + R(Math.sin(t * 3 - 0.5) * 1.5)); d.al(1);
        d.u('#78b0ff', fa - 1, fb); d.u('#78b0ff', fa + 1, fb); d.u('#a8d8ff', fa, fb + 1); d.u('#ffffff', fa, fb);
        d.u('#a8d8ff', fa, fb - 1); if (fl) d.u('#d8f0ff', fa, fb - 2);
      },
    },

    // —— 瑤光：指著天上數北斗，一顆顆亮起來，只數到六——第七顆是她自己 ——
    stars: {
      P: 4.6,
      S: [[10, -30], [10, -26], [5, -25], [4, -29], [0, -30], [-4, -31], [-8, -30]],
      body(k, t) { return { hide: 'LR', y: -1 + R(Math.sin(t * 2)) }; },
      front(d) {
        const k = d.k, n = Math.min(6, Math.floor(k / 0.1)), S = this.S;
        const tg = k < 0.62 && n > 0 ? S[n - 1] : null;
        if (tg) {
          const side = tg[0] >= 0 ? 'R' : 'L', sa = side === 'R' ? 3 : -4, va = tg[0] - sa, vb = tg[1] - (-7), l = Math.hypot(va, vb);
          d.arm(side, R(sa + va / l * 3.6), R(-7 + vb / l * 3.6));
          d.arm(side === 'R' ? 'L' : 'R', side === 'R' ? -4 : 3, -6);
        } else { d.arm('L', -4, -6); d.arm('R', 3, -6); }
        if (k > 0.66 && k < 0.92) {
          const u = seg(k, 0.66, 0.92);
          d.al(0.6 * Math.sin(u * PI));
          d.f('#fff8c0', -7, -16, 13, 1); d.f('#fff8c0', -1, -22, 1, 13);
          d.al(1);
          if (Math.floor(d.t * 6) % 2) { twinkle(d, '#ffffff', -6, -19, false); twinkle(d, '#ffffff', 5, -14, false); twinkle(d, '#fff8c0', 4, -20, true); }
        }
      },
      top(d) {
        const k = d.k, n = Math.min(6, Math.floor(k / 0.1)), S = this.S, fade = k > 0.92 ? 1 - seg(k, 0.92, 1) : 1;
        d.al(0.25 * fade);
        for (let i = 1; i < n; i++) d.ln('#c8d0ff', S[i - 1][0], S[i - 1][1], S[i][0], S[i][1], 'f');
        if (n >= 4) d.ln('#c8d0ff', S[3][0], S[3][1], S[0][0], S[0][1], 'f');
        d.al(fade);
        for (let i = 0; i < n; i++) twinkle(d, '#fff8c0', S[i][0], S[i][1], k < 0.62 && i === n - 1 && Math.floor(d.t * 8) % 2 === 0);
        if (k > 0.62 && k < 0.92 && Math.floor(d.t * 3) % 2) { d.al(0.4); d.f('#fff8c0', S[6][0], S[6][1]); }
        d.al(1);
      },
    },

    // —— 謝夫：機關臂。平滑抬起前臂換成齒輪嘎嘎轉，胸口心核一明一暗，關節冒蒸氣 ——
    gear: {
      P: 2.4,
      body(k) { return { hide: 'R', hx: k > 0.86 && k < 0.94 ? 1 : 0 }; },
      front(d) {
        const k = d.k, t = d.t;
        const u = k < 0.28 ? 0 : k < 0.40 ? ease(seg(k, 0.28, 0.40)) : k < 0.76 ? 1 : k < 0.88 ? 1 - ease(seg(k, 0.76, 0.88)) : 0;
        const up = u > 0.65;
        const pulse = 0.55 + 0.45 * Math.sin(t * 4);
        d.al(0.3 * pulse); d.u('#40e0f0', -2, -8, 4, 3); d.al(0.6 + 0.4 * pulse); d.u('#40e0f0', -1, -7, 2, 1); d.al(1);
        const [ha, hb] = d.arm('R', 5, R(lerp(-6, -9, u)), '#8a949e');
        const ga = ha + 1, gb = hb - 1;
        const fr = Math.floor(t * (up ? 16 : 8)) % 2, M = '#c8a050', Dk = '#6a5a3a';
        d.u(M, ga - 1, gb - 1, 3, 3); d.u(Dk, ga, gb);
        if (fr) { d.u(M, ga, gb - 2); d.u(M, ga, gb + 2); d.u(M, ga - 2, gb); d.u(M, ga + 2, gb); }
        else { d.u(M, ga - 2, gb - 2); d.u(M, ga + 2, gb - 2); d.u(M, ga - 2, gb + 2); d.u(M, ga + 2, gb + 2); }
        if (up && fr) d.u('#fff0a0', ga + 3, gb - 1 - (Math.floor(t * 10) % 3));
        const q = (t * 0.9) % 1;
        if (q < 0.6) { d.al(0.6 * (1 - q / 0.6)); d.u('#ffffff', 4 + R(q * 3), -9 - R(q * 8), 2, 1); d.al(1); }
      },
    },

    // —— 拾光：托著沙漏，沙子漏完就翻過來，金色的光點往上飄 ——
    hourglass: {
      P: 3.2,
      body(k, t) { return { hide: 'LR', y: -1 + R(Math.sin(t * 2)) }; },
      front(d) {
        const k = d.k, t = d.t, G = '#8a5a18', Gl = '#9ab8d0', S = '#f8c040';
        if (k > 0.82 && k < 0.9) {
          // 正在翻：橫著
          d.u(G, -4, -10, 1, 4); d.u(G, 2, -10, 1, 4);
          d.al(0.6); d.u(Gl, -3, -10, 5, 4); d.al(1);
          d.u(S, -3, -9, 2, 2); d.u(S, 0, -8);
          d.arm('L', -5, -8); d.arm('R', 3, -8);
        } else {
          const u = k > 0.9 ? 0 : seg(k, 0, 0.82);
          d.u(G, -2, -12, 4, 1); d.u(G, -2, -6, 4, 1);
          d.al(0.55); d.u(Gl, -2, -11, 4, 2); d.u(Gl, -1, -9, 2, 1); d.u(Gl, -2, -8, 4, 2); d.al(1);
          if (u < 0.3) d.u(S, -2, -11, 4, 1);
          if (u < 0.75) d.u(S, -2, -10, 4, 1);
          if (u > 0.2) d.u(S, -2, -7, 4, 1);
          if (u > 0.6) d.u(S, -2, -8, 4, 1);
          if (u < 0.95 && Math.floor(t * 8) % 2) d.u(S, -1, -9);
          d.arm('L', -3, -7); d.arm('R', 2, -7);
        }
        for (let i = 0; i < 3; i++) { const q = (t * 0.4 + i / 3) % 1; d.al(0.8 * (1 - q)); d.u(S, R(-5 + i * 5 + Math.sin(q * 6 + i) * 1.5), R(-8 - q * 14)); }
        d.al(1);
      },
    },
  };
  return { A, kf };
})();

const Life32 = {
  L(id) { return typeof LIFE !== 'undefined' && id ? LIFE[id] || null : null; },
  now() { return typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000; },
  ACTS: ACT32.A,
  // —— 待機：回傳偏移 ——
  idleOff(style, t) {
    switch (style) {
      case 'bob': return { x: 0, y: Math.floor(t * 1.5) % 2 };
      case 'bounce': { const k = (t * 0.8) % 2.4; return { x: 0, y: k < 0.4 ? -Math.round(Math.sin(k / 0.4 * Math.PI) * 3) : 0 }; }
      case 'sway': return { x: 0, y: Math.floor(t * 1.2) % 3 === 0 ? 1 : 0 };   // v55：不再整個人左右挪
      case 'float': return { x: 0, y: -2 + Math.round(Math.sin(t * 2) * 1.5), shadow: true };
      case 'fidget': { const k = Math.floor(t * 2) % 7; return { x: 0, y: k === 3 ? -1 : 0 }; }
      case 'nod': { const k = (t * 0.7) % 3; return { x: 0, y: k > 2.6 ? 1 : 0 }; }
      default: { const k = (t * 0.5) % 4; return { x: 0, y: k > 3.7 ? 1 : 0 }; }   // still：偶爾吸一口氣
    }
  },
  // —— 晚上的招牌動作：整個人（貼圖＋道具）都在這裡畫；沒有這個動作就回傳 false ——
  drawAct(g, e, t) {
    const A = Life32.ACTS[e.act];
    if (!A || !e.look) return false;
    const R = Math.round, k = (((t % A.P) + A.P) % A.P) / A.P;
    const p = Object.assign({ x: 0, y: 0, lx: 0, ly: 0, hx: 0, hy: 0, st: 0, flip: false, shut: false, hide: '' }, A.body ? A.body.call(A, k, t) : {});
    for (const f of ['x', 'y', 'lx', 'ly', 'hx', 'hy', 'st']) p[f] = R(p[f]) || 0;
    if (p.hx < -1) p.hx = -1; else if (p.hx > 1) p.hx = 1;
    if (p.hy < 0) p.hy = 0; else if (p.hy > 1) p.hy = 1;
    if (p.ly < 0) p.ly = 0;
    const ex = R(e.x), ey = R(e.y), cx = ex + p.x, fy = ey + p.y, ux = cx + p.lx, uy = fy + p.ly, hx = ux + p.hx, hy = uy + p.hy;
    const look = e.look, cloth = look.cloth || '#6a6a6a';
    const put = (ox, oy) => (c, a, b, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(ox + R(a), oy + R(b), w, h); };
    const d = {
      g, e, t, k, p, look, cx, fy,
      skin: look.skin || '#f6d3b3', cloth, sleeve: look.clothS || PX.shade(cloth, -0.25), hair: look.hair || '#2b2230',
      f: put(cx, fy), u: put(ux, uy), h: put(hx, hy),
      al(v) { g.globalAlpha = Math.max(0, Math.min(1, v)); },
      ln(c, a0, b0, a1, b1, base) {
        const P = base === 'f' ? d.f : d.u;
        a0 = R(a0); b0 = R(b0); a1 = R(a1); b1 = R(b1);
        const dx = Math.abs(a1 - a0), sx = a0 < a1 ? 1 : -1, dy = -Math.abs(b1 - b0), sy = b0 < b1 ? 1 : -1;
        let err = dx + dy, n = 0;
        for (;;) { P(c, a0, b0); if ((a0 === a1 && b0 === b1) || n++ > 64) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; a0 += sx; } if (e2 <= dx) { err += dx; b0 += sy; } }
      },
      ray(c, a, b, deg, l0, l1, base) {
        const r = deg * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r);
        d.ln(c, a + cs * l0, b + sn * l0, a + cs * l1, b + sn * l1, base);
      },
      arm(side, a, b, hand) { [a, b] = armReach(side, a, b); d.ln(d.sleeve, side === 'L' ? -4 : 3, -7, a, b); d.u(hand || d.skin, a, b); return [a, b]; },
    };
    d.spr0 = getCharSprite(look).idle;
    // 影子留在地上
    if (!look.noshade) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(cx - 4, ey - 1, 8, 2); }
    g.save();
    if (p.flip) { g.translate(cx * 2, 0); g.scale(-1, 1); }
    try {
      if (A.back) A.back(d);
      const spr = Life32.spr(look, p.hide), sx = cx - 6, sy = fy - 18;
      if (p.st) { g.drawImage(spr, 0, 16, 6, 2, sx - p.st, sy + 16, 6, 2); g.drawImage(spr, 6, 16, 6, 2, sx + 6 + p.st, sy + 16, 6, 2); }
      else g.drawImage(spr, 0, 16, 12, 2, sx, sy + 16, 12, 2);
      g.drawImage(spr, 0, 10, 12, 6, sx + p.lx, sy + 10 + p.ly, 12, 6);
      g.drawImage(spr, 0, 0, 12, 10, sx + p.lx + p.hx, sy + p.ly + p.hy, 12, 10);
      if (p.shut) {   // 閉眼：蓋掉眼睛，畫一條往下彎的眼線
        const lash = PX.shade(d.skin, -0.6);
        d.h(d.skin, -2, -11); d.h(d.skin, 1, -11);
        d.h(lash, -3, -10, 2, 1); d.h(lash, 1, -10, 2, 1);
      }
      if (A.front) A.front(d);
    } catch (err) { Dbg.err(err); }
    g.restore();
    if (A.top) { try { A.top(d); } catch (err) { Dbg.err(err); } g.globalAlpha = 1; }
    return true;
  },
  // —— 戰鬥出手：k 從 0 到 1 ——
  lunge(id, k) {
    const st = (Life32.L(id) || {}).battle || 'dash', s = Math.sin(k * Math.PI);
    switch (st) {
      case 'leap': return { st, x: Math.round(s * 20), y: -Math.round(s * 12) };
      case 'flurry': return { st, x: Math.round(s * 14 + Math.sin(k * Math.PI * 6) * 3), y: 0 };
      case 'heavy': return { st, x: Math.round(k < 0.45 ? -k / 0.45 * 4 : Math.sin((k - 0.45) / 0.55 * Math.PI) * 22), y: 0, shake: k > 0.55 && k < 0.7 };
      case 'cast': return { st, x: Math.round(s * 3), y: 0, glow: s };
      case 'shoot': return { st, x: -Math.round(s * 3), y: 0, shot: k };
      case 'throw': return { st, x: Math.round(s * 6), y: 0, shot: k, many: true };
      case 'spin': return { st, x: Math.round(s * 16), y: 0, flip: Math.floor(k * 8) % 2 === 1 };
      default: return { st, x: Math.round(s * 18), y: 0 };
    }
  },
};

// ---------- 掛上去 ----------
(function () {
  if (typeof Sim === 'undefined' || !Sim.drawEntity) return;
  const de0 = Layers.below('Sim.drawEntity', 'v32anim', Sim);
  Layers.add('Sim.drawEntity', 'v32anim', function (g, e, min) {
    const plain = !e || e.moving || (e.carry && e.carry.length) || e.party || (e.alpha != null && e.alpha < 1) || typeof getCharSprite !== 'function';
    // 晚上有招牌動作的人（少掌櫃沒有 LIFE，也照樣打算盤）
    if (!plain && e.act && Life32.ACTS[e.act]) {
      try { if (Life32.drawAct(g, e, Life32.now() + (e.phase || 0))) { g.globalAlpha = 1; if (e.job === 'perform') Stage.props(g, e, this); return; } } catch (err) { g.globalAlpha = 1; }   // v161：表演的人畫完動作再畫台上的道具（inn-01 的 Stage.props）
    }
    const L = Life32.L(e && e.id) || (e && e.id === 'player' ? { idle: 'still' } : null);
    if (!L || plain) return de0.apply(this, arguments);
    const t = Life32.now() + (e.phase || 0);
    // v55：待命改成頭、身體、腳分開動，腳不再左右滑
    if (Life32.drawIdle && Life32.drawIdle(g, e, L.idle, t)) return;
    const o = Life32.idleOff(L.idle, t);
    const spr = getCharSprite(e.look);
    g.fillStyle = o.shadow ? 'rgba(0,0,0,0.15)' : 'rgba(0,0,0,0.25)';
    g.fillRect(Math.round(e.x - 4), Math.round(e.y - 1), 8, 2);
    if (e.flip) { g.save(); g.translate(Math.round(e.x + o.x) * 2, 0); g.scale(-1, 1); }
    g.drawImage(spr.idle, Math.round(e.x + o.x - 6), Math.round(e.y - 18 + o.y));
    if (e.flip) g.restore();
  }, Sim);
})();

if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof Game === 'undefined' || !Game.refreshIdle) return;
  // 夜晚：各就各位；睡著的人回房間
  const ri0 = Layers.below('Game.refreshIdle', 'v32anim', Game);
  Layers.add('Game.refreshIdle', 'v32anim', function () {
    const out = ri0.apply(this, arguments);
    try {
      if (this.phase === 'night' && G && typeof LIFE !== 'undefined') {
        const list = [], people = [];
        const sl = SCENE.slots ? SCENE.slots(G.innLevel) : SCENE.tableSlots;
        const tables = State.level().tables.map((seats, i) => ({ x: sl[i].x, y: sl[i].y, seats })).filter(t => t.x < SCENE.F2);
        for (const id of State.joined()) {
          if (!State.available(id)) continue;
          if (id !== 'player' && typeof Life !== 'undefined' && Life.asleep(id)) continue;
          const L = LIFE[id] || { spot: 'table', act: id === 'player' ? 'abacus' : null };
          people.push({ id, spot: L.spot, act: L.act });
        }
        // v216：今晚排過的位置留著（換天、客棧升級就重新排）
        const key = G.day + '|' + G.innLevel, old = this.night216 && this.night216.key === key ? this.night216.at : null, at = {};
        const pos = NightPlace.place(people, tables, State.level().stoves || 1, old, Inn42.standing());
        for (const p of people) {
          const e = pos.get(p);
          if (e) at[p.id] = { x: e.x, y: e.y, seat: e.seat, act: p.act };
          if (e) list.push({ id: p.id, look: LOOKS[p.id], x: e.x, y: e.y, moving: false, phase: Math.random() * 10, act: p.act, seat214: e.seat || undefined });
        }
        this.idleWorkers = list; this.night216 = { key, at };
      } else if (Array.isArray(this.idleWorkers)) {
        // 白天待命的人也帶上 id（才有自己的待機動作）
        const byLook = new Map(State.joined().map(id => [LOOKS[id], id]));
        for (const e of this.idleWorkers) if (!e.id && byLook.has(e.look)) e.id = byLook.get(e.look);
      }
    } catch (e) { Dbg.err(e); }
    return out;
  }, Game);
  // 夜裡每做一件事就重新排一次（有人去睡了）
  if (typeof UI !== 'undefined' && UI.renderNight) {
    const rn0 = Layers.below('UI.renderNight', 'v32anim', UI);
    Layers.add('UI.renderNight', 'v32anim', function () { const out = rn0.apply(this, arguments); try { if (Game.phase === 'night') Game.refreshIdle(); } catch (e) { Dbg.err(e); } return out; }, UI);
  }
});

;
// ===== [v26world.js] 地點隨季節天氣變化與飄落物 =====
// ============================================================
//  v26 風土：各地點依季節、天氣而有不同的變化
//  CLIMATE[地點] = [{ s: [季節 0春1夏2秋3冬], w: [天氣], name, text, loot, item: { 食材: 倍率 }, bonus: [[食材, 最少, 最多, 機率]], lv, cost }]
//  ・由上往下找第一條符合的；loot＝整體收穫倍率，item＝個別食材的倍率，bonus＝額外多一次機會
//  ・lv＝妖物等級增減（頭目不受影響），cost＝移動耗體力倍率（只有夜探）
//  ・夜探的地點用 DUNGEONS 的代號，白天採集用 'loc:' + LOCATIONS 的代號
// ============================================================
const CLIMATE = {
  market: [
    { w: ['rain', 'snow'], name: '冷雨收攤', text: '攤子收了大半，剩下的幾家都躲在棚子底下做生意。', loot: 0.6 },
    { s: [0], name: '花朝燈市', text: '滿街花燈，賣糖人、賣新茶的特別多。', item: { sugar: 1.6, tea: 1.6 } },
    { s: [1], name: '納涼夜市', text: '天黑以後才熱鬧，賣冰碗、賣蜜水的一攤接一攤。', bonus: [['honey', 1, 2, 0.4]] },
    { s: [2], name: '豐年市集', text: '正是秋收的時候，攤子上什麼都比平常多。', loot: 1.3 },
    { s: [3], name: '圍爐夜市', text: '天冷，人都擠在賣熱酒的攤子前。', bonus: [['wine', 1, 2, 0.45]] },
  ],
  river: [
    { s: [1], w: ['rain'], name: '溪水暴漲', text: '水又急又濁，下網不容易，卻沖下了平常見不到的金鱗。', loot: 0.7, item: { goldcarp: 2.2 } },
    { s: [3], w: ['snow'], name: '溪邊結冰', text: '溪邊結了一層冰，鑿開的冰洞裡冒著靈泉的水氣。', item: { fish: 0.5, shrimp: 0.5 }, bonus: [['spring', 1, 1, 0.35]] },
    { s: [0], name: '桃花汛', text: '桃花落進溪裡，魚群追著花瓣往上游去。', item: { fish: 1.6 } },
    { s: [1], name: '夏夜蝦燈', text: '點一盞燈，蝦子就會自己游過來。', item: { shrimp: 1.7 } },
    { s: [2], name: '蟹肥時節', text: '石縫裡到處都是螃蟹。', bonus: [['crab', 1, 2, 0.5]] },
    { s: [3], name: '枯水期', text: '水淺了，魚也少了。', loot: 0.75 },
  ],
  quarry: [
    { w: ['rain'], name: '坑道積水', text: '雨水灌進坑道，路不好走；暗河卻漲了，魚蝦被沖到淺處。', cost: 1.2, item: { fish: 1.8 } },
    { s: [1], name: '地火正旺', text: '越往下越熱，火椒長得特別好，妖物也特別躁。', item: { firepepper: 1.7 }, lv: 1 },
    { s: [3], name: '坑裡回暖', text: '外頭天寒地凍，坑道裡反而暖和，野菇長了一地。', item: { mushroom: 1.7 }, cost: 0.9 },
    { s: [0], name: '春融石鬆', text: '石頭凍了一整個冬天，變得比較鬆，好採，但是也容易落石。', loot: 1.15 },
  ],
  tomb: [
    { w: ['rain'], name: '陰雨屍氣', text: '雨水把墳土沖開了，古物露了出來，底下的東西也醒得特別快。', loot: 1.25, lv: 2 },
    { s: [3], w: ['snow'], name: '雪掩墳塋', text: '大雪蓋住了山路，一步一個坑；雪下的靈芝卻藏不住香氣。', cost: 1.25, item: { lingzhi: 1.7 } },
    { s: [0], name: '春雨時節', text: '春天雨水多，野菇一叢一叢冒了出來。山上有人來上墳燒紙，亡魂也安分了一些。', lv: -1, item: { mushroom: 1.6 } },
    { s: [1], name: '鬼月將近', text: '夜裡的鬼火比平常多一倍。', lv: 1, loot: 1.1 },
    { s: [2], name: '霜降草枯', text: '墳上的草枯了，藏在草根下的老參露了出來。', item: { ginseng: 1.8 } },
  ],
  fox: [
    { w: ['rain'], name: '霧鎖古林', text: '林子裡起了大霧，三步外就看不見人；樹根上的靈芝吸飽了水氣。', cost: 1.2, item: { lingzhi: 1.7 } },
    { s: [3], w: ['snow'], name: '雪狐出沒', text: '雪地上都是狐狸的腳印。天冷找不到東西吃，牠們特別兇。', lv: 2, bonus: [['lotus', 1, 1, 0.35]] },
    { s: [0], name: '桃花滿林', text: '林子裡的桃花都開了，牌坊後面粉紅色的一大片。', item: { peach: 1.8 }, bonus: [['peach', 1, 2, 0.4]] },
    { s: [1], name: '螢火之夜', text: '螢火蟲滿林子飛，不打燈籠也看得見路。', item: { honey: 1.6 }, cost: 0.9 },
    { s: [2], name: '桂子飄香', text: '金桂開了，香得連狐狸都打噴嚏。', item: { osmanthus: 2 } },
    { s: [3], name: '林深葉盡', text: '葉子落光了，能找的東西少了。', loot: 0.8 },
  ],
  mech: [
    { w: ['rain'], name: '機關受潮', text: '雨水滲了進來，齒輪轉得比平常慢。', lv: -1 },
    { s: [1], name: '地宮悶熱', text: '銅壁燙手，走幾步就一身汗。', cost: 1.15 },
    { s: [3], name: '銅甲結霜', text: '偃甲上結了一層霜，動起來嘎嘎作響；凍裂的暗格裡露出了東西。', lv: 1, loot: 1.2 },
  ],
  sword: [
    { w: ['snow'], name: '雪滿孤峰', text: '新雪又蓋上一層，石階只剩一道一道淺淺的印子。老參的紅果在雪地裡格外顯眼。', cost: 1.25, item: { ginseng: 1.7 } },
    { s: [0], name: '峰頂新茶', text: '雪還沒化，崖縫裡的野茶已經冒了新芽。', item: { tea: 1.8 } },
    { s: [2], name: '秋風劍鳴', text: '風穿過萬柄殘劍，嗡嗡響個不停。劍魂比平常活躍。', lv: 1, loot: 1.2 },
    { w: ['rain'], name: '山雨成雪', text: '山下下的是雨，到了這裡都成了雪。石階上結了一層薄冰，走路要小心。', cost: 1.15 },
  ],
  star: [
    { w: ['sunny'], s: [2], name: '流星如雨', text: '一年裡星光最盛的幾夜，台上落滿了星屑。', loot: 1.35 },
    { w: ['sunny'], name: '星河如洗', text: '雲都沉到腳底下去了，星台上的靈氣特別足。', loot: 1.2 },
    { w: ['cloudy', 'rain', 'snow'], name: '雲海上漲', text: '底下的雲一直往上漲，星光沒有平常亮，星獸也懶洋洋的；能撿的東西少了。', loot: 0.8, lv: -1 },
  ],
  hulao: [
    { s: [2], name: '古戰場秋祭', text: '秋風一起，關下的亡兵又列起了陣。', lv: 2, loot: 1.2 },
    { w: ['snow'], name: '雪擁關山', text: '關前的積雪深到膝蓋。', cost: 1.2 },
    { s: [1], w: ['rain'], name: '雷雨戰鼓', text: '雷聲一陣接一陣滾過關頭，聽起來就像在打戰鼓。', lv: 1 },
  ],
  xia: [
    { s: [0], name: '仙桃初熟', text: '島上的桃林結了第一批果。', item: { xiapeach: 1.7 } },
    { s: [1], name: '流霞最盛', text: '霞光把整座島染成了金紅色。', loot: 1.2 },
    { s: [2], name: '雲茶採收', text: '崖壁上的雲霧茶，只有這一季採得到好的。', item: { cloudtea: 1.7 } },
    { s: [3], name: '霞光稀薄', text: '冬天的霞光比較淡；夜裡凝在葉子上的月華露卻多了。', loot: 0.85, item: { moondew: 1.8 } },
  ],
  guixu: [
    { s: [1], w: ['rain'], name: '颶風季', text: '海眼的漩渦比平常大了一圈。', lv: 2, item: { dragonkelp: 1.6 } },
    { s: [3], name: '冰潮', text: '寒流把深海的魚趕到了淺處。', item: { icecod: 1.7 }, cost: 1.15 },
    { s: [0], name: '春汛', text: '潮水退得遠，礁石上的貝特別多。', item: { guibei: 1.5 } },
  ],
  jing: [
    { w: ['rain'], name: '鏡面生霧', text: '鏡子都蒙上了水氣，照不清人，也照不清妖。', lv: -1, loot: 0.9 },
    { w: ['snow'], name: '雪映千鏡', text: '外頭的雪光照進第一面鏡子，再一面一面傳進來，亮得人睜不開眼。', lv: 1, item: { jinghua: 1.6 } },
    { s: [2], name: '水月秋明', text: '秋天的月亮，在鏡裡特別圓。', item: { shuiyue: 1.6 } },
  ],
  'loc:bamboo': [
    { w: ['rain'], name: '雨後菌子', text: '下過雨，竹林裡的野菇一夜之間冒了出來。', item: { mushroom: 1.8 } },
    { s: [0], name: '春筍破土', text: '滿地都是筍尖。', item: { bamboo: 1.6 } },
    { s: [1], name: '野蜂築巢', text: '竹節裡藏著蜂巢。', item: { honey: 2.5 } },
    { s: [3], name: '冬筍難尋', text: '筍都藏在土裡，得靠經驗找。', item: { bamboo: 0.6 } },
  ],
  'loc:creek': [
    { s: [3], name: '溪面結冰', text: '魚蝦少了；冰下的泉眼卻特別清。', loot: 0.6, item: { spring: 3 } },
    { w: ['rain'], name: '水濁難捕', text: '雨後溪水混濁。', loot: 0.8 },
    { s: [0], name: '桃花汛', text: '魚群沿著溪水往上游去。', item: { fish: 1.5 } },
    { s: [1], name: '夏蝦正肥', text: '', item: { shrimp: 1.6 } },
    { s: [2], name: '秋蟹上岸', text: '下游的石灘上都是螃蟹。', bonus: [['crab', 1, 2, 0.6]] },
  ],
  'loc:mist': [
    { s: [2], name: '金桂滿嶺', text: '整座山都是桂花香。', item: { osmanthus: 2.6 } },
    { w: ['rain'], name: '雲霧更濃', text: '濕氣重，靈芝長得好。', item: { lingzhi: 1.5 } },
    { s: [1], name: '百花蜜', text: '', item: { honey: 1.6 } },
    { s: [3], name: '霜嶺', text: '山上結了霜，能採的不多。', loot: 0.7 },
  ],
  'loc:fire': [
    { s: [1], name: '谷火最旺', text: '盛夏的赤焰谷，火椒紅得發亮。', item: { firepepper: 1.6 } },
    { w: ['rain'], name: '雨澆赤焰', text: '雨水把谷裡的熱氣壓了下去。', loot: 0.8 },
    { s: [3], name: '雪中赤焰', text: '外頭下雪，谷裡還是暖的；只是辣椒凍壞了不少。', item: { chili: 0.7, firepepper: 1.3 } },
  ],
  'loc:snow': [
    { s: [3], name: '大雪封山', text: '路很難走，不過雪蓮開得最好。', item: { lotus: 1.7 } },
    { s: [1], name: '融雪成泉', text: '雪水匯成了清泉；雪蓮卻退到更高的地方去了。', item: { spring: 1.9, lotus: 0.7 } },
  ],
  'loc:cave': [
    { s: [0, 2], w: ['sunny'], name: '洞天開', text: '春秋兩季的晴天，洞府深處的石門會自己打開。', loot: 1.35 },
    { w: ['rain', 'snow'], name: '洞口封霧', text: '', loot: 0.85 },
  ],
  'loc:north': [
    { s: [2], name: '秋高馬肥', text: '草原上的牛羊最壯的時候。', item: { beef: 1.4, lamb: 1.4 } },
    { s: [1], name: '孜然花開', text: '', item: { cumin: 1.7 } },
    { s: [3], name: '風雪古道', text: '商隊都歇了，買不到什麼。', loot: 0.7 },
  ],
  'loc:isle': [
    { s: [1], w: ['rain'], name: '颱風過境', text: '船出不了海；浪頭卻把金鱗捲上了岸。', loot: 0.7, item: { goldcarp: 1.8 } },
    { s: [2], name: '蟹汛', text: '', item: { crab: 1.6 } },
    { s: [0], name: '金鱗洄游', text: '', item: { goldcarp: 1.5 } },
  ],
  'loc:xia': [
    { s: [0], name: '仙桃初熟', text: '', item: { xiapeach: 1.7 } },
    { s: [2], name: '雲茶採收', text: '', item: { cloudtea: 1.7 } },
    { s: [3], name: '月華凝露', text: '', item: { moondew: 1.8 } },
    { s: [1], name: '流霞最盛', text: '', loot: 1.2 },
  ],
};
// v235：露天的樓層各會飄什麼。r 跟著鎮上下雨下雪、l 花瓣、螢火、落葉跟著季節、c 終年積雪的山上（鎮上下雨，那裡下的是雪）
//   礦坑、墓室、水底當然不飄；摘星台在雲海上面、流霞仙島遠在海外，都不跟著鎮上的天氣
const WORLD_OUTDOOR = {}; for (const [k, ids] of [['rl', 'market mk_gate mk_dock river q1 g1 g2 g3 g4 f1 f2 f3 f4 f5 j4b'], ['r', 'h1 h2 h2b h3 h4 h4b h5 gx3'], ['rc', 'j1 j1b j2 j2b j3 j4']]) for (const id of ids.split(' ')) WORLD_OUTDOOR[id] = k;

const World = {
  on() { return typeof G !== 'undefined' && G && G.weather != null; },
  // v235：這一層現在的天氣（畫面用）。劇情演到一半寫了下雨的那一層整晚都下；不露天的地方一律當成晴天
  wx(id) {
    const k = WORLD_OUTDOOR[id] || ''; if (!World.on() || !k.includes('r')) return 'sunny';
    const sky = Stage140.sky(); if (sky) return sky.wx;   // v236：演到自己定了天氣的場景
    const w = (Fest197.on('floor') === id && Fest197.on('wx')) || G.weather; return w === 'rain' && k.includes('c') ? 'snow' : w;
  },
  // 現在這個地點的風土（沒有就 null）
  at(key) {
    const L = CLIMATE[key]; if (!L || !World.on()) return null;
    const s = State.season(), w = G.weather;
    return L.find(c => (!c.s || c.s.includes(s)) && (!c.w || c.w.includes(w))) || null;
  },
  fxText(c) {
    const p = [];
    if (c.loot) p.push(`收穫 ${c.loot > 1 ? '+' : '−'}${Math.round(Math.abs(c.loot - 1) * 100)}%`);
    for (const k in (c.item || {})) p.push(`${INGREDIENTS[k] ? INGREDIENTS[k].name : k}${c.item[k] > 1 ? '變多' : '變少'}`);
    for (const b of (c.bonus || [])) p.push(`找得到${INGREDIENTS[b[0]] ? INGREDIENTS[b[0]].name : b[0]}`);
    if (c.lv) p.push(`妖物 ${c.lv > 0 ? '+' : '−'}${Math.abs(c.lv)} 級`);
    if (c.cost) p.push(`走路${c.cost > 1 ? '更累' : '省力'}`);
    return p.join('・');
  },
  note(key) { const c = World.at(key); return c ? `【${c.name}】${c.text}${c.text ? '　' : ''}（${World.fxText(c)}）` : ''; },
  // 今天各地的風土（給一覽用）
  today() { return Object.keys(CLIMATE).map(k => [k, World.at(k)]).filter(x => x[1]); },
};

(function () {
  // —— 說明文字：地點的 desc 後面接上今天的風土 ——
  const hook = (obj, key) => {
    const base = obj.desc; if (obj._v26w) return; obj._v26w = true; obj.desc0 = base;
    Object.defineProperty(obj, 'desc', { configurable: true, enumerable: true, get() { let n = ''; try { n = World.note(key); } catch (e) { Dbg.err(e); } return n ? `${base}<br><span class="climate">${n.replace(/（[^（）]*）$/, '<i class="nb183">$&</i>')}</span>` : base; }, set(v) { } });
  };
  for (const k in DUNGEONS) if (CLIMATE[k]) hook(DUNGEONS[k], k);
  for (const l of LOCATIONS) if (CLIMATE['loc:' + l.id]) hook(l, 'loc:' + l.id);

  // —— 夜探：搜刮 ——
  const sc0 = Layers.below('Explore.scavenge', 'v26world', Explore);
  Layers.add('Explore.scavenge', 'v26world', function (f, mul) {
    const r = Explore.run, c = r && !r.arena ? World.at(r.areaId) : null;
    if (!c) return sc0.apply(this, arguments);
    const f2 = Object.assign({}, f, { loot: (f.loot || []).map(l => {
      let k = l.k === 'aff' ? 1 : (c.loot || 1);
      if (l.k === 'item' && c.item && c.item[l.id]) k *= c.item[l.id];
      return k === 1 ? l : Object.assign({}, l, { p: l.p * k });
    }) });
    const got = sc0.call(this, f2, mul), extra = [];
    for (const b of (c.bonus || [])) {
      if (!INGREDIENTS[b[0]] || Math.random() >= b[3] * Math.min(1, mul)) continue;
      const n = U.randInt(b[1], b[2]); Explore.gItem(b[0], n);
      extra.push(`${INGREDIENTS[b[0]].name}×${n}`);
    }
    if (extra.length) Explore.log(`${c.name}：還找到了 ${extra.join('、')}`, 'loot');
    return got;
  }, Explore);
  // —— 夜探：移動耗體力 ——
  const mc0 = Layers.below('Explore.moveCost', 'v26world', Explore);
  Layers.add('Explore.moveCost', 'v26world', function (f, r = Explore.run) { const v = mc0.apply(this, arguments), c = r ? World.at(r.areaId) : null; return c && c.cost ? Math.round(v * c.cost) : v; }, Explore);
  // —— 夜探：妖物等級 ——
  // （改包 Explore.lvSpec：遇敵時帶頭的、同夥，還有劇情引發的戰鬥都會經過這裡）
  const lv0 = Layers.below('Explore.lvSpec', 'v26world', Explore);
  Layers.add('Explore.lvSpec', 'v26world', function (m) {
    m = lv0.apply(this, arguments);
    const r = Explore.run, c = r && !r.arena ? World.at(r.areaId) : null;
    return c && c.lv && m && ENEMIES[m.id] && !ENEMIES[m.id].boss ? Object.assign({}, m, { L: Math.max(1, (m.L || ENEMIES[m.id].L || 1) + c.lv) }) : m;
  }, Explore);
  // —— 白天採集 ——
  const re0 = Layers.below('State.resolveExpedition', 'v26world', State);
  Layers.add('State.resolveExpedition', 'v26world', function (e) {
    const loc = LOCATIONS.find(l => l.id === (e && e.loc)), c = loc ? World.at('loc:' + loc.id) : null;
    if (!c) return re0.apply(this, arguments);
    const keep = loc.loot;
    loc.loot = keep.map(l => { const k = (c.loot || 1) * ((c.item && c.item[l[0]]) || 1); return k === 1 ? l : [l[0], Math.max(l[1] ? 1 : 0, Math.round(l[1] * k)), Math.max(1, Math.round(l[2] * k)), Math.min(1, l[3] * Math.max(1, k))]; }).concat((c.bonus || []).filter(b => INGREDIENTS[b[0]]));
    try { const out = re0.apply(this, arguments); return typeof out === 'string' ? `${out}（${c.name}）` : out; } finally { loc.loot = keep; }
  }, State);
  // —— 畫面：戶外的地點跟著天氣、季節飄東西 ——
  // 雨（w 是 'rain'）、雪（'snow'）；晴天照季節 s 飄花瓣、螢火、落葉（-1 就什麼都不飄）。夜探和劇情地點（art-07 的 Stage140.drawMap）都用這一支
  World.fall = (g, w, s) => {
    const t = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000, rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
    g.save();
    try {
      if (w === 'rain') {
        g.fillStyle = 'rgba(20,30,60,.16)'; g.fillRect(0, 0, 320, 180);
        // 遠的雨絲細又淡，近的長又亮，順著同一個方向斜斜地下
        for (const [n, k0, sp, len, c] of [[64, 0, 210, 2, 'rgba(150,176,214,.34)'], [44, 100, 280, 3, 'rgba(184,206,238,.5)'], [16, 200, 350, 5, 'rgba(216,230,250,.6)']]) {
          g.fillStyle = c;
          for (let i = 0; i < n; i++) { const q = i + k0, v = sp * (0.86 + rnd(q, 3) * 0.28), y = (rnd(q, 2) * 200 + t * v) % 200 - 12, x = (rnd(q, 1) * 420 + Math.floor((rnd(q, 2) * 200 + t * v) / 200) * 97) % 420 - 20 - y * 0.42, X = Math.round(x), Y = Math.round(y); for (let j = 0; j < len; j++) g.fillRect(X - j, Y + j * 2, 1, 2); }
        }
        // 雨點打在地上：先濺起兩三點，再散成一小圈
        for (let i = 0; i < 26; i++) { const u = t * (2.1 + rnd(i, 7)) + rnd(i, 8) * 9, n = Math.floor(u), p = u - n; if (p > 0.55) continue; const x = Math.round(rnd(i + n * 3.7, 9) * 320), y = Math.round(146 + rnd(i + n * 1.9, 10) * 32); g.fillStyle = p < 0.2 ? 'rgba(220,234,252,.7)' : 'rgba(176,200,232,.42)'; if (p < 0.2) { g.fillRect(x, y - 1, 1, 1); g.fillRect(x - 1, y - 2, 1, 1); g.fillRect(x + 1, y - 2, 1, 1); } else { const q = p < 0.38 ? 1 : 2; g.fillRect(x - q - 1, y, 1, 1); g.fillRect(x + q + 1, y, 1, 1); g.fillRect(x - q, y + 1, q * 2 + 1, 1); } }
      }
      else if (w === 'snow') { g.fillStyle = 'rgba(245,248,255,.9)'; for (let i = 0; i < 40; i++) { const y = (rnd(i, 2) * 180 + t * (14 + rnd(i, 3) * 16)) % 180, x = (rnd(i, 1) * 320 + Math.sin(t * 0.8 + i) * 6 + 320) % 320; g.fillRect(Math.round(x), Math.round(y), rnd(i, 4) > 0.7 ? 2 : 1, rnd(i, 4) > 0.7 ? 2 : 1); } g.fillStyle = 'rgba(220,230,250,.07)'; g.fillRect(0, 0, 320, 180); }
      else if (s === 0) { g.fillStyle = 'rgba(255,190,205,.9)'; for (let i = 0; i < 14; i++) { const y = (rnd(i, 2) * 180 + t * (10 + rnd(i, 3) * 8)) % 180, x = (rnd(i, 1) * 320 + t * 12 + Math.sin(t + i) * 8) % 320; g.fillRect(Math.round(x), Math.round(y), 2, 1); } }
      else if (s === 1) { for (let i = 0; i < 12; i++) { const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + i * 2.1)); g.fillStyle = `rgba(200,255,140,${a.toFixed(2)})`; const x = rnd(i, 1) * 320 + Math.sin(t * 0.5 + i) * 10, y = 60 + rnd(i, 2) * 100 + Math.cos(t * 0.7 + i * 1.7) * 6; g.fillRect(Math.round(x), Math.round(y), 1, 1); } }
      else if (s === 2) { for (let i = 0; i < 12; i++) { g.fillStyle = rnd(i, 5) > 0.5 ? 'rgba(220,140,50,.9)' : 'rgba(200,90,40,.9)'; const y = (rnd(i, 2) * 180 + t * (16 + rnd(i, 3) * 10)) % 180, x = (rnd(i, 1) * 320 + t * 20 + Math.sin(t * 1.4 + i) * 10) % 320; g.fillRect(Math.round(x), Math.round(y), 2, 2); } }
      else if (s === 3) { g.fillStyle = 'rgba(200,215,240,.08)'; g.fillRect(0, 0, 320, 180); }
    } finally { g.restore(); }
  };
  const dr0 = Layers.below('Explore.draw', 'v26world', Explore);
  Layers.add('Explore.draw', 'v26world', function (g) {
    const out = dr0.apply(this, arguments);
    try {
      const r = Explore.run, fid = r && !r.arena && World.on() && r.fi >= 0 ? (Explore.floorDef() || {}).id : null, kind = WORLD_OUTDOOR[fid]; if (!kind) return out;
      World.fall(g, World.wx(fid), kind.includes('l') ? State.season() : -1);
    } catch (e) { Dbg.err(e); }
    return out;
  }, Explore);
})();
