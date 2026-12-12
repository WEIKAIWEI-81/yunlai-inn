// ============================================================
//  v58：每隻頭目一首自己的戰鬥曲，一般戰鬥分三級
//  ・27 隻頭目（含隱藏頭目、最終主線的砂衛、司歲、蝕歲龍）各放 BGM 資料夾裡跟牠同名的曲子
//  ・一般戰鬥依祕境分三級：
//      低級（桃溪、後山礦坑、荒山古墓、狐仙古林）　　　　　　　　→ 一般戰鬥
//      中級（偃師地宮、孤峰劍冢、摘星台、虎牢古關、流霞仙島）　　→ BOSS 戰
//      高級（歸墟海眼、鏡淵、三周目深層、雲海天闕、碎裂迴廊）　　→ 最終BOSS與隱藏BOSS
//  ・MIDI（程式合成）模式照舊：一般戰鬥放戰鬥曲，頭目放頭目曲，最終與隱藏頭目放最終頭目曲
//  ・以後新增的頭目還沒有曲子時，照舊放頭目曲
//  （載入順序：… → bgm → synth → v28score → v33music → v58bgm → …）
// ============================================================

// 頭目 id → BGM 資料夾裡的檔名（不含 .mp3）
const BGM_BOSS = {
  // 一周目、二周目
  lavagolem: '熔岩石魔', zombieking: '殭屍王', blackfox: '玄尾妖狐',
  colossus: '偃甲巨像', swordsoul: '無名劍魄', skywolf: '天狼星獸', halberdsoul: '畫戟戰魂',
  xiadragon: '流霞蛟王', yandemon: '劍心魔',
  // 二周目隱藏祕境
  guiao: '玄溟巨鰲', qianhui: '千悔魘',
  // 三周目深層、雲海天闕
  emberwyrm: '燼心地龍', ferrylord: '冥河擺渡人', frostfox: '霜尾狐后', tianshu: '萬機天樞',
  skyblade: '天劍遺鋒', meteorhound: '隕星天狗', wargeneral: '破陣鬼將', luanbird: '九霄鸞鳥',
  deepwhale: '沉淵古鯨', wuxiang: '無相鏡主', bellsoul: '雷閣舊主',
  // 最終主線
  shazuo: '砂衛・昨日', shaci: '砂衛・此刻', shalai: '砂衛・來日', sisui: '司歲', shisuilong: '蝕歲龍',
};
// 祕境 → 一般戰鬥的等級（沒列到的算低級；三周目的深層一律算高級）
const BGM_TIER = {
  market: 1, river: 1, quarry: 1, tomb: 1, fox: 1,
  mech: 2, sword: 2, star: 2, hulao: 2, xia: 2,
  guixu: 3, jing: 3, yunque: 3, jie: 3,
};
const BGM_TIER_KEY = { 1: 'battle', 2: 'battle2', 3: 'battle3' };

Object.assign(BGM_TRACKS, { battle2: 'BOSS 戰', battle3: '最終BOSS與隱藏BOSS' });
for (const id in BGM_BOSS) BGM_TRACKS['b_' + id] = BGM_BOSS[id];
BGM_RESTART.push('battle2', 'battle3', ...Object.keys(BGM_BOSS).map(id => 'b_' + id));

// MIDI 模式：一般戰鬥三級都放戰鬥曲；頭目放頭目曲，最終與隱藏頭目放最終頭目曲
if (typeof SYN_TRACKS !== 'undefined') {
  const hid = typeof HIDDEN_BOSSES !== 'undefined' ? HIDDEN_BOSSES : [];
  const fin = ['shazuo', 'shaci', 'shalai', 'sisui', 'shisuilong'];
  if (!SYN_TRACKS.battle2) SYN_TRACKS.battle2 = SYN_TRACKS.battle;
  if (!SYN_TRACKS.battle3) SYN_TRACKS.battle3 = SYN_TRACKS.battle;
  for (const id in BGM_BOSS) {
    const k = 'b_' + id, alias = (hid.includes(id) || fin.includes(id)) && SYN_TRACKS.finalboss ? 'finalboss' : 'boss';
    if (!SYN_TRACKS[k] && SYN_TRACKS[alias]) SYN_TRACKS[k] = SYN_TRACKS[alias];
  }
}

const BGM58 = {
  // 現在這場一般戰鬥是第幾級
  tier(r) {
    if (typeof DEEP !== 'undefined' && r.area && r.area.floors && Object.values(DEEP).includes(r.area.floors[r.fi])) return 3;
    return BGM_TIER[r.areaId] || 1;
  },
};

(function () {
  const sc0 = BGM.scene;
  BGM.scene = function () {
    const s = sc0.apply(this, arguments);
    if (s !== 'battle' && s !== 'boss' && s !== 'finalboss') return s;   // 對話指定、踢館、擂台、祕境曲都不動
    const r = typeof Explore !== 'undefined' ? Explore.run : null, b = r && r.battle;
    if (!b || r.over || r.arena) return s;
    if (b.boss) return BGM_BOSS[b.id] ? 'b_' + b.id : s;
    return BGM_TIER_KEY[BGM58.tier(r)] || s;
  };
})();
