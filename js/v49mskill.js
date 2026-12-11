// ============================================================
//  v49：妖物招式的圖示
//  ・每一招一張方牌，畫法跟夥伴的技能方牌（v47skill）一樣是 22×22，中間 16×16 的圖案
//  ・牌面是墨色的，一眼分得出是妖物的招；外框顏色看打的範圍
//      單體 赭紅｜群體 靛紫
//  ・頭目的招四角釘金釘
//  ・圖案的顏色看妖物的屬性（火、屍、草木、石、靈、獸），個別招式另外指定
//  ・顯示的地方：怪物圖鑑的「招式」、戰鬥中頭目蓄力的提示、打倒過的妖物在戰鬥畫面名字底下
//  （載入順序：放在 v47skill 之後；只改顯示，不動存檔與數值）
// ============================================================

// ---------- 妖物招式用的新圖形（24 格座標，跟 ICON_T 其他圖形一樣） ----------
(function () {
  if (typeof ICON_T === 'undefined') return;
  Object.assign(ICON_T, {
    // 三道爪痕
    m_claw(P) {
      P.l(5.5, 4, 8.5, 19, 'a', 2.4).l(11, 3, 13.5, 21, 'a', 2.8).l(16.5, 4, 19, 19, 'a', 2.4);
      P.l(5.5, 4, 6.6, 9, 'w', 1.2).l(11, 3, 12, 9, 'w', 1.4).l(16.5, 4, 17.5, 9, 'w', 1.2);
      P.d(8.6, 20.4, 'e', 1.4, 1.4).d(19.2, 20.4, 'e', 1.4, 1.4);
    },
    // 上下兩排牙
    m_bite(P) {
      P.r(3.5, 3.5, 17, 3.6, 'a').r(3.5, 17, 17, 3.6, 'a');
      P.t(4.5, 7, 8.5, 7, 6.5, 12, 'w').t(9.5, 7, 14.5, 7, 12, 13.4, 'w').t(15.5, 7, 19.5, 7, 17.5, 12, 'w');
      P.t(7, 17, 11, 17, 9, 12.4, 'w').t(13, 17, 17, 17, 15, 12.4, 'w');
      P.d(4.6, 4.4, 'b', 14.6, 1.2).d(4.6, 18.6, 'A', 14.6, 1.2);
    },
    // 一對長牙
    m_fang(P) {
      P.e(6.8, 4.6, 4, 2, 'b').e(17.2, 4.6, 4, 2, 'b');
      P.t(3.4, 5, 10.4, 5, 10.6, 20.4, 'a').t(13.6, 5, 20.6, 5, 13.4, 20.4, 'a');
      P.l(5, 6.4, 8.6, 14, 'w', 1.2).l(19, 6.4, 15.4, 14, 'w', 1.2);
      P.d(11.2, 20.6, 'e', 1.6, 2);
    },
    // 蠍尾毒鉤
    m_sting(P) {
      P.l(6, 20.5, 7.5, 13, 'a', 3).l(7.5, 13, 12.5, 7.5, 'a', 2.8).l(12.5, 7.5, 17.5, 8, 'a', 2.4);
      P.t(16.4, 5.6, 21.4, 9.4, 17, 14.4, 'b');
      P.d(7, 15, 'w', 1.2, 1.2).d(9.6, 10.6, 'w', 1.2, 1.2).d(17.2, 16.6, 'e', 1.6, 1.8).d(17.6, 19.6, 'e', 1.2, 1.2);
    },
    // 張口噴吐
    m_breath(P) {
      P.t(3.5, 12, 21.5, 3.5, 21.5, 20.5, 'b').t(5.5, 12, 20.5, 7, 20.5, 17, 'a');
      P.e(16.5, 12, 3.2, 2.6, 'e', true).e(10.5, 12, 1.8, 1.4, 'w', true);
      P.d(2.6, 10.4, 'A', 2.4, 3.2);
    },
    // 張開的蝠翼
    m_wing(P) {
      P.l(3, 6, 21, 6, 'a', 2);
      P.t(3, 6, 8.5, 6, 5.5, 18, 'a').t(8, 6, 15.5, 6, 12, 20.5, 'a').t(15.5, 6, 21, 6, 18.5, 18, 'a');
      P.l(5.8, 7.4, 5.6, 15, 'A', 1).l(12, 7.4, 12, 17.6, 'A', 1).l(18.2, 7.4, 18.4, 15, 'A', 1);
      P.d(10.6, 4.4, 'e', 1.2, 1.2).d(12.8, 4.4, 'e', 1.2, 1.2);
    },
    // 妖瞳
    m_eye(P) {
      P.e(12, 12, 9.4, 5.8, 'w').e(12, 12, 4.4, 4.6, 'a').e(12, 12, 2, 2.2, 'A');
      P.d(13.2, 10.2, 'e', 1.4, 1.4);
      P.l(4.5, 6, 6, 8, 'b', 1.2).l(12, 3.6, 12, 5.6, 'b', 1.2).l(19.5, 6, 18, 8, 'b', 1.2);
    },
    // 捲起的觸鬚
    m_tentacle(P) {
      P.l(5, 21, 7, 14, 'a', 3.4).l(7, 14, 12, 8.4, 'a', 3).l(12, 8.4, 17.5, 7.6, 'a', 2.6).l(17.5, 7.6, 19.6, 11.4, 'a', 2.2).l(19.6, 11.4, 16.6, 13.6, 'a', 1.8);
      P.d(6.6, 17, 'w', 1.4, 1.4).d(8.6, 12.6, 'w', 1.4, 1.4).d(12.6, 9.4, 'w', 1.2, 1.2).d(21, 4.6, 'e', 1.4, 1.4).d(3, 9, 'e', 1.2, 1.2);
    },
    // 馬蹄鐵
    m_hoof(P) {
      P.e(12, 11, 8.6, 8.8, 'a').e(12, 12.4, 4.6, 5.8, '.').r(8, 16.4, 8, 6, '.');
      P.r(3.6, 17.4, 4.6, 3, 'a').r(15.8, 17.4, 4.6, 3, 'a');
      P.d(5.4, 9.6, 'w', 1.4, 1.4).d(8, 4.8, 'w', 1.4, 1.4).d(14.6, 4.8, 'w', 1.4, 1.4).d(17.2, 9.6, 'w', 1.4, 1.4);
    },
    // 鳥喙
    m_beak(P) {
      P.e(8, 8.6, 6, 6, 'b').t(10.4, 4.6, 22, 17.4, 8.6, 13.6, 'a').t(8.6, 13.6, 22, 17.4, 11.4, 18.4, 'A');
      P.d(6.6, 6.6, 'e', 2.2, 2.2).d(7.4, 7.4, 'A', 1.2, 1.2).l(13, 9.4, 19, 15, 'w', 1.2);
    },
    // 帶刺的藤
    m_vine(P) {
      P.l(5, 21.5, 9.5, 15.5, 'a', 2.4).l(9.5, 15.5, 7, 9.5, 'a', 2.4).l(7, 9.5, 13, 4.8, 'a', 2.2).l(13, 4.8, 19, 7.6, 'a', 2);
      P.t(9.6, 15.2, 15.4, 13.4, 13, 18.6, 'b').t(7, 9.4, 2.6, 8.4, 4.4, 4.4, 'b').t(14, 5.4, 18.6, 1.6, 19.6, 6, 'b');
      P.d(11, 12.4, 'e', 1.2, 1.2).d(9.4, 6.4, 'e', 1.2, 1.2).d(19.6, 9.4, 'w', 1.4, 1.4);
    },
    // 嚎叫的聲波
    m_roar(P) {
      P.e(5, 12, 2.8, 3.8, 'a');
      for (const [r, L, t] of [[6.5, 'b', 1.8], [11, 'a', 1.8], [15.5, 'b', 1.6]]) {
        const k = 0.72 * r, x0 = 4;
        P.l(x0 + k, 12 - k, x0 + r, 12 - k * 0.38, L, t).l(x0 + r, 12 - k * 0.38, x0 + r, 12 + k * 0.38, L, t).l(x0 + r, 12 + k * 0.38, x0 + k, 12 + k, L, t);
      }
      P.d(4.4, 11, 'w', 1.2, 1.2);
    },
    // 四散的碎片
    m_shard(P) {
      P.t(3.4, 3.6, 9.6, 5.6, 5, 10.4, 'a').t(13, 2.6, 20, 5.4, 15, 9.6, 'w').t(5.6, 14, 11.4, 11.6, 9.4, 20.6, 'w').t(14, 12.6, 21.4, 15, 16.4, 21.4, 'a');
      P.d(11.4, 8.4, 'e', 1.4, 1.4).d(20, 10, 'e', 1.2, 1.2).d(3.4, 20, 'e', 1.2, 1.2);
    },
    // 光柱
    m_beam(P) {
      P.r(8, 2, 8, 19, 'b').r(9.6, 2, 4.8, 19, 'a').r(11.2, 2, 1.6, 19, 'w');
      P.e(12, 21, 9, 2, 'a').e(12, 21, 5, 1.2, 'w');
      P.d(4.4, 6, 'e', 1.4, 1.4).d(18.6, 10, 'e', 1.4, 1.4).d(5, 15, 'e', 1.2, 1.2);
    },
    // 砸地
    m_slam(P) {
      P.e(12, 8.6, 6.6, 5.6, 'a').e(10.4, 7, 3, 2.2, 'w', true).d(13.6, 10.4, 'A', 2.4, 1.4);
      P.l(2, 17.4, 22, 17.4, 'b', 1.8);
      P.l(12, 17.4, 9, 22, 'A', 1.2).l(12, 17.4, 15.4, 21, 'A', 1.2);
      P.l(4.6, 13.6, 2.6, 10.4, 'e', 1.3).l(19.4, 13.6, 21.4, 10.4, 'e', 1.3);
    },
    // 衝撞
    m_rush(P) {
      P.t(11.4, 4.4, 21.6, 12, 11.4, 19.6, 'a').r(6, 9.6, 6, 4.8, 'a');
      P.l(12.6, 7.4, 18, 11.4, 'w', 1.2);
      P.l(1.6, 7, 7, 7, 'b', 1.3).l(1, 12, 4.4, 12, 'b', 1.3).l(1.6, 17, 7, 17, 'b', 1.3);
    },
    // 長槍
    m_spear(P) {
      P.l(3.4, 20.6, 15, 9, 'b', 2);
      P.t(12, 8, 22, 2, 16, 12, 'a').l(15, 9, 20.4, 3.6, 'w', 1.2);
      P.l(9.4, 11.4, 12.6, 14.6, 'e', 1.6).d(2.6, 20.4, 'e', 1.6, 1.6);
    },
    // 一對大螯
    m_pincer(P) {
      P.l(2.6, 21.4, 7, 16.6, 'b', 3.2);
      P.e(9.6, 14, 6, 5.6, 'a');
      P.t(5, 11, 17.6, 2.4, 14.6, 12.4, 'a').t(12, 14.6, 22, 9.6, 16, 19, 'a');
      P.t(13.4, 12.6, 19.4, 6.4, 15, 13.6, '.');
      P.l(7.4, 9.6, 15, 4.6, 'w', 1.2).d(6.6, 13.6, 'w', 1.6, 1.6).d(19.4, 10.6, 'e', 1.4, 1.4);
    },
    // 雪花
    m_snow(P) {
      P.l(12, 2.6, 12, 21.4, 'a', 1.6).l(3.8, 7.3, 20.2, 16.7, 'a', 1.6).l(3.8, 16.7, 20.2, 7.3, 'a', 1.6);
      P.l(12, 5.6, 9.8, 3.6, 'w', 1).l(12, 5.6, 14.2, 3.6, 'w', 1).l(12, 18.4, 9.8, 20.4, 'w', 1).l(12, 18.4, 14.2, 20.4, 'w', 1);
      P.e(12, 12, 2, 2, 'w').d(11.4, 11.4, 'e', 1.2, 1.2);
    },
  });
})();

const MSKI49 = {
  // 外框
  RANGE: {
    one: { name: '單體', c: '#c8552e', bg: '#2e2630' },
    all: { name: '群體', c: '#7a62d8', bg: '#2a2636' },
  },
  // 圖案的配色 [主, 副, 點綴]；妖物有好幾種屬性時照這個順序挑第一個
  TAG_ORDER: ['fire', 'undead', 'plant', 'stone', 'spirit', 'beast'],
  TAG: {
    fire:   ['#ff8a3a', '#ffd040', '#fff4b0'],
    undead: ['#9ad08a', '#6a9a7a', '#e8f8c0'],
    plant:  ['#7ac85a', '#c8e070', '#fff0a0'],
    stone:  ['#c0b6a4', '#9a8a74', '#f4cc48'],
    spirit: ['#8ad0f0', '#b8a0f0', '#ffffff'],
    beast:  ['#e6b684', '#c8704a', '#fff0d0'],
  },
  C: {
    blood: ['#e04848', '#a02828', '#ffb0a0'], venom: ['#b070e0', '#7ac85a', '#e8ffb0'], ice: ['#a8e0f8', '#6aa8e0', '#ffffff'],
    thunder: ['#f4d848', '#e0a030', '#ffffff'], star: ['#f4e080', '#a8b8f8', '#ffffff'], water: ['#5ab0f0', '#3a78c8', '#d8f4ff'],
    deep: ['#4a8ad8', '#2e5aa8', '#b8e8ff'], sand: ['#e8c878', '#c89a48', '#fff4c0'], xia: ['#f8a0a8', '#f4c070', '#fff0e0'],
    bone: ['#e8e4d4', '#b0a890', '#ffffff'], steel: ['#c8d4e0', '#8a9ab0', '#ffffff'], brass: ['#e0b060', '#a87830', '#fff0b0'],
    jade: ['#8ad8b0', '#4a9a7a', '#e8fff0'], shade: ['#b890e8', '#7a58b8', '#f0e0ff'], heart: ['#e86070', '#a03048', '#ffd0d8'],
    gold: ['#f4cc48', '#c89428', '#fff8c0'], fox: ['#4ad0b0', '#b8f8e0', '#ffffff'], ghost: ['#8ae0c0', '#5aa890', '#e8fff4'],
    wood: ['#c89a5a', '#8a6438', '#f0e0b0'], ember: ['#ff7040', '#c03828', '#ffe080'], moon: ['#f4f0c8', '#b8b8e0', '#ffffff'],
  },
  // 招式 → [圖形, 花樣, 配色]；配色寫名字就用 MSKI49.C 的，不寫就看妖物的屬性
  GLYPH: {
    // —— 後山礦坑 ——
    碎石啃咬: ['m_bite'], 血翼亂舞: ['m_wing', 0, 'blood'], 甲殼衝撞: ['m_rush'], 地脈撕咬: ['m_bite'], 甩尾橫掃: ['tail'],
    晶石崩落: ['crystal', 0, 'ice'], 毒鉤穿刺: ['m_sting', 0, 'venom'], 噴吐火焰: ['m_breath'], 爆燃: ['fire'],
    熔岩重拳: ['fist', 1, 'ember'], 岩漿噴發: ['volcano', 0, 'ember'],
    // —— 荒山古墓 ——
    冷光侵體: ['lantern', 0, 'ghost'], 撲咬咽喉: ['m_fang'], 藤蔓纏身: ['m_vine'], 俯衝啄擊: ['m_beak'], 屍爪撕扯: ['m_claw'],
    鬼火四散: ['fire', 0, 'ghost'], 骨刃劈砍: ['saber', 0, 'bone'], 腐牙撕咬: ['m_bite'], 怨念哀號: ['m_roar', 0, 'shade'],
    屍潮湧上: ['people'], 石斧橫劈: ['halberd', 1], 白骨連斬: ['swords', 0, 'bone'], 屍將重拳: ['fist', 1],
    王屍爪: ['m_claw', 0, ['#9ad08a', '#6a9a7a', '#f4cc48']], 屍氣瀰漫: ['fog', 0, 'undead'],
    // —— 狐仙古林 ——
    幻形偷襲: ['mask'], 利爪連抓: ['m_claw'], 竹葉飛刃: ['dart', 0, 'plant'], 迷霧侵蝕: ['fog'], 狐火焚身: ['fire', 0, 'fox'],
    赤焰狐尾: ['tail', 1, 'ember'], 妖爪突襲: ['m_claw', 0, 'shade'], 幻影分身: ['soul'],
    玄尾穿心: ['tail', 1, 'shade'], 九尾狐火: ['fire', 0, 'shade'],
    // —— 偃師地宮 ——
    齒輪啃咬: ['gear', 0, 'brass'], 偃甲劈砍: ['saber', 0, 'brass'], 木羽連射: ['feather', 0, 'wood'],
    巨像重錘: ['hammer', 1, 'brass'], 機關橫掃: ['gear', 1, 'brass'],
    // —— 孤峰劍冢 ——
    劍氣穿心: ['sword', 0, 'steel'], 殘劍亂舞: ['swords', 0, 'steel'], 斷劍直刺: ['dart', 0, 'steel'],
    無名一劍: ['sword', 1, 'star'], 萬劍歸宗: ['swords', 1, 'star'],
    // —— 摘星台 ——
    星光爪: ['m_claw', 0, 'star'], 月杵搗擊: ['moon', 0, 'moon'], 隕石砸地: ['comet', 0, 'ember'],
    天狼噬: ['m_fang', 0, 'star'], 星嚎: ['m_roar', 0, 'star'],
    // —— 虎牢古關 ——
    亡兵長槍: ['m_spear'], 鐵蹄踐踏: ['m_hoof', 0, 'blood'], 戰旗橫掃: ['flag', 0, 'blood'],
    方天一戟: ['halberd', 0, 'gold'], 橫掃千軍: ['saber', 1, 'gold'],
    // —— 流霞仙島 ——
    巨螯夾擊: ['m_pincer', 0, 'xia'], 鶴唳長空: ['m_roar', 0, 'moon'], 桃枝鞭笞: ['m_vine', 0, 'xia'], 霞尾橫掃: ['tail', 1, 'xia'],
    霞光灼燒: ['sun', 0, 'xia'], 玉拳崩山: ['fist', 1, 'jade'], 蛟牙: ['m_fang', 0, 'xia'], 霞潮翻湧: ['wave', 0, 'xia'],
    心魔一劍: ['sword', 1, 'heart'], 劍心亂舞: ['swords', 1, 'heart'],
    // —— 歸墟海眼 ——
    鏽錨猛砸: ['anchor', 0, 'brass'], 鮫歌惑心: ['note', 0, 'water'], 觸鬚電擊: ['m_tentacle', 0, 'thunder'], 深淵巨口: ['m_bite', 0, 'deep'],
    巨鰲咬合: ['m_bite', 0, 'water'], 玄溟巨浪: ['wave', 0, 'deep'],
    // —— 鏡淵 ——
    碎鏡飛散: ['m_shard', 0, 'ice'], 影刃: ['saber', 1, 'shade'], 悔恨低語: ['speech', 0, 'shade'], 回音震波: ['m_roar'],
    悔之刺: ['m_sting', 0, 'shade'], 千悔夢魘: ['m_eye', 0, 'shade'],
    // —— 雲海天闕 ——
    雷雲壓頂: ['bolt', 0, 'thunder'], 雷爪: ['m_claw', 0, 'thunder'], 天戟突刺: ['halberd', 0, 'steel'], 鐘聲震盪: ['bell', 1, 'brass'],
    // —— 三周目的深層 ——
    千足穿刺: ['needle', 0, 'brass'], 寒羽如刀: ['feather', 0, 'ice'], 星砂飛揚: ['sparkle', 0, 'star'], 戰鼓震天: ['drum', 0, 'blood'],
    躍瀑衝撞: ['m_rush', 0, 'gold'], 吞舟一咬: ['m_bite', 0, 'deep'], 千面舞: ['mask', 1, 'shade'], 玄甲撞擊: ['shield', 0, 'deep'],
    燼心龍爪: ['m_claw', 0, 'ember'], 地龍吐息: ['m_breath', 0, 'ember'], 渡魂槳: ['staff', 0, 'ghost'], 冥河倒灌: ['wave', 0, 'ghost'],
    冰晶狐爪: ['m_claw', 0, 'ice'], 霜雪漫天: ['m_snow', 0, 'ice'], 天樞光柱: ['m_beam', 0, 'thunder'], 萬機齊發: ['dart', 1, 'brass'],
    遺鋒一擊: ['sword', 0, 'steel'], 天劍旋斬: ['swirl', 0, 'steel'], 天狗吞月: ['moon', 1, 'ember'], 隕星墜: ['comet', 0, 'star'],
    破陣一刀: ['saber', 0, 'blood'], 鬼兵衝陣: ['flag', 1, 'ghost'], 鸞喙: ['m_beak', 0, 'ember'], 九霄焚羽: ['feather', 1, 'ember'],
    巨鯨撞擊: ['m_rush', 0, 'deep'], 深淵水壓: ['swirl', 0, 'deep'], 無相一指: ['m_beam', 0, 'moon'], 萬象鏡光: ['mirror', 0, 'ice'],
    鐘杵: ['hammer', 0, 'gold'], 無始鐘鳴: ['bell', 0, 'gold'],
    // —— 碎裂迴廊 ——
    昨日之拳: ['fist', 1, 'sand'], 流砂倒捲: ['swirl', 0, 'sand'], 此刻一擊: ['hourglass', 0, 'sand'], 凝時砂暴: ['m_shard', 0, 'sand'],
    來日荊棘: ['m_vine', 0, 'sand'], 砂丘崩塌: ['m_slam', 0, 'sand'], 歲月一刻: ['clock', 0, 'gold'], 光陰逆流: ['loop', 0, 'gold'],
    // —— 表上沒有的妖物用的通用招式名 ——
    重擊: ['m_slam'], 猛擊: ['fist', 1], 浪潮: ['wave'], 橫掃: ['tail'], 甩尾: ['tail'], 吐息: ['m_breath'], 撕咬: ['m_bite'], 利爪: ['m_claw'],
    穿刺: ['m_sting'], 噴吐: ['m_breath'], 妖術: ['orb'], 劈砍: ['saber'], 啄擊: ['m_beak'], 衝撞: ['m_rush'], 纏繞: ['m_vine'],
  },
  base(id) { const d = typeof ENEMIES !== 'undefined' ? ENEMIES[id] : null; return d && d.echo ? d.echo : id; },
  // 這一招的配色
  pal(s, id) {
    const g = MSKI49.GLYPH[s.name] || [];
    let c = g[2];
    if (typeof c === 'string') c = MSKI49.C[c] || MSKI49.TAG[c];
    if (!c) {
      const d = typeof ENEMIES !== 'undefined' ? ENEMIES[MSKI49.base(id)] : null, tags = (d && d.tags) || [];
      const t = MSKI49.TAG_ORDER.find(k => tags.includes(k));
      c = MSKI49.TAG[t] || MSKI49.TAG.beast;
    }
    return c;
  },
  // 中間的圖案（16×16）
  glyph(s, id) {
    const g = MSKI49.GLYPH[s.name] || [];
    let form = g[0];
    if (!form || !ICON_T[form]) form = s.aoe ? 'swirl' : 'm_claw';
    if (!ICON_T[form]) form = 'box';
    const c = MSKI49.pal(s, id);
    const pal = typeof I38 !== 'undefined' ? I38.pal(c) : { a: c[0], A: PX.shade(c[0], -0.35), b: c[1], w: PX.shade(c[0], 0.6), e: c[2] };
    const P = new MonPix(16);
    ICON_T[form](P, g[1] || 0);
    return P.render(pal);
  },
  // 整張方牌（22×22）
  canvas(s, id, boss) {
    const bid = MSKI49.base(id), c0 = MSKI49.pal(s, id).join('');
    const ck = 'mski49:' + s.name + '|' + (s.aoe ? 1 : 0) + '|' + (boss ? 1 : 0) + '|' + c0;
    if (PX.cache.has(ck)) return PX.cache.get(ck);
    const S = 22, c = PX.canvas(S, S), g = c.getContext('2d');
    const K = MSKI49.RANGE[s.aoe ? 'all' : 'one'], INK = '#140e12', GOLD = '#f2d470';
    const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const d = Math.min(x, y, S - 1 - x, S - 1 - y);
      if ((x === 0 || x === S - 1) && (y === 0 || y === S - 1)) continue;   // 四角削掉一格
      if (d === 0) px(x, y, INK);
      else if (d === 1) px(x, y, K.c);
      else if (d === 2) px(x, y, PX.shade(K.c, -0.34));
      else px(x, y, K.bg);
    }
    for (const [x, y] of [[1, 1], [S - 2, 1], [1, S - 2], [S - 2, S - 2]]) px(x, y, INK);
    // 牌面上緣一道亮邊、下緣一道暗邊
    for (let x = 3; x < S - 3; x++) { px(x, 3, PX.shade(K.bg, 0.16)); px(x, S - 4, PX.shade(K.bg, -0.3)); }
    // 群體招：牌面四邊各多一道淡淡的光，看起來像往外擴
    if (s.aoe) for (let i = 9; i < 13; i++) { px(i, 3, PX.shade(K.c, 0.1)); px(i, S - 4, PX.shade(K.c, -0.1)); px(3, i, PX.shade(K.c, 0.1)); px(S - 4, i, PX.shade(K.c, -0.1)); }
    g.drawImage(MSKI49.glyph(s, bid), 3, 3);
    // 頭目的招：四角的金釘
    if (boss) {
      for (const [x, y] of [[2, 2], [S - 3, 2], [2, S - 3], [S - 3, S - 3]]) px(x, y, GOLD);
      for (const [x, y] of [[1, 2], [2, 1], [S - 2, 2], [S - 3, 1], [1, S - 3], [2, S - 2], [S - 2, S - 3], [S - 3, S - 2]]) px(x, y, '#a8842c');
    }
    PX.cache.set(ck, c);
    return c;
  },
  isBoss(id) { const d = typeof ENEMIES !== 'undefined' ? ENEMIES[MSKI49.base(id)] : null; return !!(d && d.boss); },
  url(s, id, scale = 2) {
    const boss = MSKI49.isBoss(id), k = 'mski49u:' + s.name + '|' + (s.aoe ? 1 : 0) + '|' + (boss ? 1 : 0) + '|' + MSKI49.pal(s, id).join('') + '@' + scale;
    if (PX.urlCache.has(k)) return PX.urlCache.get(k);
    const src = MSKI49.canvas(s, id, boss), c = PX.canvas(src.width * scale, src.height * scale), g = c.getContext('2d');
    g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, c.width, c.height);
    const u = c.toDataURL(); PX.urlCache.set(k, u); return u;
  },
  label(s) { return `${s.name}（${s.aoe ? '群體' : '單體'}）`; },
  img(s, id, size = 22, cls = '') {
    if (typeof document === 'undefined' || !s || typeof ICON_T === 'undefined' || typeof MonPix === 'undefined' || typeof PX === 'undefined') return '';
    try {
      return `<img class="pxicon mski49 ${cls}" src="${MSKI49.url(s, id, size > 30 ? 3 : 2)}" width="${size}" height="${size}" alt="" title="${MSKI49.label(s)}">`;
    } catch (e) { return ''; }
  },
  // 妖物資料 → 代號（戰鬥畫面只拿得到資料本身）
  idOf(d) {
    if (!d || typeof ENEMIES === 'undefined') return null;
    if (!MSKI49._ids) MSKI49._ids = new Map();
    if (!MSKI49._ids.has(d)) MSKI49._ids.set(d, Object.keys(ENEMIES).find(k => ENEMIES[k] === d) || null);
    return MSKI49._ids.get(d);
  },
  // 打倒過這種妖物沒有（殘影看本尊）
  known(id) {
    try { const e = typeof G !== 'undefined' && G && G.bestiary && G.bestiary[MSKI49.base(id)]; return !!(e && e.k > 0); } catch (e) { return false; }
  },
  // 戰鬥畫面：名字底下的一排招式（打倒過才有）
  strip(d) {
    const id = MSKI49.idOf(d);
    if (!id || typeof MSK42 === 'undefined' || !MSKI49.known(id)) return '';
    const L = MSK42.of({ id }); if (!L || !L.length) return '';
    return `<span class="mski49-strip">${L.map(s => MSKI49.img(s, id, 22)).join('')}</span>`;
  },
};

// ---------- 怪物圖鑑：「招式」一行每招前面放方牌 ----------
(function () {
  if (typeof MSK42 === 'undefined' || !MSK42.row) return;
  MSK42.row = function (id) {
    const L = MSK42.of({ id }); if (!L || !L.length) return '';
    return `<div class="bx-row mski49-row"><b>招式</b><span class="mski49-list">${L.map(s => `<span class="mski49-it">${MSKI49.img(s, id, 22)}${s.name}<small>（${s.aoe ? '群體' : '單體'}）</small></span>`).join('')}</span></div>`;
  };
})();
