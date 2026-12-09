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
});

const LOOKS30 = {
  // 莫回：一面碎成兩半的鏡子——黑白各半的長髮、深色長袍（原本和燕無歸一樣是白髮白衣）
  mohui:    { hair: '#eef0fa', style: ['long', 'split'], acc: '#221c34', cloth: '#2c2646', clothS: '#1a1630', accent: '#c8d0e8', pants: '#15122a' },
  // 海老大：紅頭巾、獨眼罩（原本和鐵山一樣是頭帶加鬍子）
  hailao:   { style: ['bandana', 'beard', 'eyepatch'], acc: '#b83030' },
  // 甜姑：白頭巾、側邊麻花辮（原本和阿蓮一樣是髮髻加花）
  tiangu:   { hair: '#7a4a2a', style: ['kerchief', 'sidebraid'], acc: '#fff4f6', accent: '#e05080' },
  // 金鈴：金衣、綁鈴鐺的雙馬尾（原本和柳如煙、瑤光一樣是長髮加花，又和紅綃一樣穿紅）
  jinling:  { style: ['twintails'], acc: '#f0c060', cloth: '#e8c040', clothS: '#b89020', accent: '#c03a2a', pants: '#7a2a20' },
  // 柳如煙：長髮盤髻、橫插一支金簪
  ruyan:    { style: ['long', 'bun', 'pin'], acc: '#f0d070' },
  // 瑤光：頭頂一圈星環
  yaoguang: { style: ['long', 'halo'], acc: '#f0e080' },
  // 姜鐵兒：額頭上推著打鐵用的護目鏡（原本和蘇嵐一樣是馬尾加頭帶）
  tie:      { style: ['ponytail', 'goggles'], acc: '#70c8e0' },
  // 鍾晚：長髮加兩個小髻（原本和顧曲、海若一樣只有長髮）
  zhongwan: { style: ['long', 'twinbuns'] },
  // 顧曲：束髮、金色抹額
  guqu:     { style: ['long', 'topknot', 'headband'] },
  // 艾山：沙海的纏頭巾（原本和阿牛很像）
  aishan:   { style: ['turban', 'beard'], acc: '#f0ead8', accent: '#e0b040' },
  // 血手廚魔：暗紅色的高帽
  xueshou:  { style: ['long', 'toque'], acc: '#4a1420' },
};
for (const id in LOOKS30) if (typeof LOOKS !== 'undefined' && LOOKS[id]) Object.assign(LOOKS[id], LOOKS30[id]);
