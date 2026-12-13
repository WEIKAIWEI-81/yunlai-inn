// ============================================================
//  v56：技能倍率微調（加上屬性之後，讓各頭目的最佳隊伍多一點變化）
//  ・呂布、劍無歸、玄塵稍降；靠屬性吃飯的夥伴（水、木、土、雷、仙）稍升
//  ・說明文字裡的倍率跟著改
// ============================================================
const TUNE56 = {
  // 技能名：新的倍率
  MUL: {
    '方天畫戟': 2.1, '轅門射戟': 3.9,           // 呂布
    '無名一劍': 3.2, '萬劍歸宗': 1.8,           // 劍無歸（2026-12-13 使用者調整：無名一劍 3.3 → 3.2）
    '五雷正法': 1.5, '天罡雷陣': 1.0,           // 玄塵
    '照影': 2.8,                                 // 莫回（水）
    '左右開弓': 2.6, '翻江倒海': 1.6,           // 海老大（水）
    '符墨': 2.2,                                 // 白墨（水）
    '漁叉': 2.0,                                 // 秋水（水）
    '青嵐劍訣': 2.1, '流雲劍式': 2.6,           // 蘇嵐（木）
    '穿雲箭': 2.4, '連珠箭雨': 1.35,            // 墨羽（木）
    '藤蔓纏繞': 1.4, '驚堂木': 1.3,             // 青苗、柳如煙（木）
    '崩山拳': 2.2,                               // 鐵山（土）
    '過肩摔': 2.1,                               // 阿牛（土）
    '鐵尺鎖拿': 2.2,                             // 沈硯（土）
    '彎刀旋舞': 1.35,                            // 艾山（土）
    '金鈴快刀': 2.2,                             // 金鈴（雷）
    '晨鐘': 1.7,                                 // 鍾晚（仙）
    '血手印': 2.3,                               // 血手廚魔（魔）
  },
  // 只剩一個敵人時的倍率
  CONV: { '萬劍歸宗': 2.6 },                  // 2026-12-13 使用者調整：2.7 → 2.6

  apply() {
    if (typeof CHAR_SKILLS === 'undefined') return;
    for (const id in CHAR_SKILLS) for (const s of CHAR_SKILLS[id].skills || []) {
      const v = TUNE56.MUL[s.name];
      if (v == null || s.tune56) continue;
      const old = s.mul;
      s.mul = v; s.tune56 = old;
      // 說明裡第一個數值等於舊倍率的「×N」換成新倍率（2 和 2.0 都認得）
      const swap = (o, nv) => { const t = Number.isInteger(nv) ? nv.toFixed(1) : String(nv); let done = false; s.desc = s.desc.replace(/×(\d+(?:\.\d+)?)/g, (m, n) => (!done && Math.abs(parseFloat(n) - o) < 1e-9 ? (done = true, '×' + t) : m)); };
      if (typeof s.desc === 'string') swap(old, v);
      const cv = TUNE56.CONV[s.name];
      if (cv != null && s.converge) { const o2 = s.converge; s.converge = cv; if (typeof s.desc === 'string') swap(o2, cv); }
    }
  },
};
TUNE56.apply();
