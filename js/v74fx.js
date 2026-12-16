// ============================================================
//  v74：新技能、新機制的動作、特效與圖示（2026-12-13）
//  ・v69 第四招裡還在借用別招特效的 9 招主動技，各自一套蓄勢→出手→命中→餘韻的特效、戰鬥動作與前搖音效
//      點睛、庖丁解牛、萬象照影、十面埋伏、旋袖、漫天花雨、拋網、放蜂、光陰似箭
//  ・被動技發動時（劍隨身轉、寄生藤、獸夾、木甲傀儡、歸航燈……），隊員頭上浮出那一招的圖示，再加一個小特效
//  ・殺招（v72）：蓄勢時頭目身上有各自的氣（玄尾妖狐的幻影、天狼星獸盯上的人頭上有準星……），
//    打出來時有「殺」字印與衝擊，被破解時有碎裂特效，畫戟戰魂站起來時有戰魂火柱
//  ・敵人中毒發作時冒綠泡
//  ・圖示：上面 9 招和 20 個被動技的技能方牌；8 個殺招的方牌（圖鑑、出發前的頭目提示、戰鬥中的蓄勢提示）
//  （載入順序：放在 v73deep 之後；只改畫面與聲音，不動數值與存檔）
// ============================================================

// ---------- 一、圖示的圖形（24 格座標，跟 ICON_T 其他圖形一樣） ----------
(function () {
  if (typeof ICON_T === 'undefined') return;
  const PI = Math.PI;
  const arc = (P, x, y, r, a0, a1, L, t, ns) => {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * r / 1.5));
    let px = x + Math.cos(a0) * r, py = y + Math.sin(a0) * r;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r;
      P.l(px, py, nx, ny, L, t, ns); px = nx; py = ny;
    }
    return P;
  };
  Object.assign(ICON_T, {
    // —— 主動技 ——
    // 點睛：斜握的毛筆，筆尖點在一隻金色的眼睛上
    sk74_dot(P) {
      P.e(16.8, 7, 5.4, 3.2, 'b').e(16.8, 7, 2.2, 2.2, 'e').d(16.2, 6.2, 'w', 0.9, 0.9);
      P.l(3.6, 20.6, 11.4, 12.2, 'b', 2.2).l(11.4, 12.2, 14.2, 9.2, 'a', 2.8).d(14.4, 8.6, 'a', 1.2, 1.2);
      P.d(5.6, 12.4, 'e', 1.2, 1.2).d(19.6, 14, 'e', 1, 1).d(8, 4.4, 'e', 1, 1);
    },
    // 庖丁解牛：菜刀，背後是金線描出的牛角和筋骨
    sk74_oxknife(P) {
      arc(P, 12, 12.6, 8.4, -PI * 0.98, -PI * 0.62, 'e', 1.1, true); arc(P, 12, 12.6, 8.4, -PI * 0.38, -PI * 0.02, 'e', 1.1, true);
      P.l(3.4, 5.2, 5.6, 8.4, 'e', 1, true).l(20.6, 5.2, 18.4, 8.4, 'e', 1, true);
      P.r(6.4, 10.4, 10.6, 7.2, 'a').l(6.6, 17.4, 17, 17.4, 'w', 1, true).r(17, 12.2, 4.8, 2.6, 'b').d(8.4, 11.4, 'w', 1.6, 1);
      P.l(8.2, 14, 15.4, 14, 'e', 0.7, true).d(11.4, 13.4, 'e', 1.2, 1.2);
    },
    // 萬象照影：一面圓鏡，鏡光照向六個方向
    sk74_mirrors(P) {
      for (let i = 0; i < 6; i++) {
        const an = -PI / 2 + i * PI / 3, c = Math.cos(an), s = Math.sin(an);
        P.l(12 + c * 6.4, 12 + s * 6.4, 12 + c * 9.6, 12 + s * 9.6, 'e', 1, true);
        P.t(12 + c * 11.2, 12 + s * 11.2 - 1.4, 12 + c * 11.2 - 1.2, 12 + s * 11.2 + 0.8, 12 + c * 11.2 + 1.2, 12 + s * 11.2 + 0.8, 'w');
      }
      P.e(12, 12, 5.8, 5.8, 'b').e(12, 12, 4.3, 4.3, 'a').e(10.8, 10.8, 1.8, 2.2, 'w');
    },
    // 十面埋伏：琵琶，四面八方的長槍指著它
    sk74_ambush(P) {
      for (const [x1, y1, x2, y2] of [[1.6, 3.6, 7.4, 9.4], [22.4, 3.6, 16.6, 9.4], [1, 12.6, 6, 12.6], [23, 12.6, 18, 12.6], [12, 0.8, 12, 4.2]]) {
        P.l(x1, y1, x2, y2, 'a', 1.2); P.d(x2 - 0.6, y2 - 0.6, 'w', 1.3, 1.3);
      }
      P.e(12, 16.4, 5.2, 5.8, 'b').l(12, 6.2, 12, 12, 'b', 2).r(10.6, 4.8, 2.8, 2, 'A');
      P.l(10.6, 11.6, 10.6, 20.6, 'e', 0.6, true).l(13.4, 11.6, 13.4, 20.6, 'e', 0.6, true).e(12, 15.6, 1.2, 1.2, 'A');
    },
    // 旋袖：一條紅袖捲成漩渦，旁邊飄著花瓣
    sk74_sleeve(P) {
      arc(P, 12, 12, 8.2, -PI * 0.25, PI * 1.15, 'a', 2.6); arc(P, 12, 12.6, 4.4, PI * 0.95, PI * 2.4, 'a', 2.1);
      arc(P, 12, 12, 8.2, PI * 0.1, PI * 0.7, 'w', 0.9, true);
      P.d(19, 4.4, 'e', 1.6, 1.6).d(3.6, 18.4, 'e', 1.4, 1.4).d(18.6, 19.4, 'b', 1.3, 1.3).d(4.6, 4.6, 'b', 1.3, 1.3);
    },
    // 漫天花雨：四把飛刀一起往右上飛，帶著花瓣
    sk74_petals(P) {
      for (const [x, y] of [[3.6, 14.6], [8.6, 19.6], [9.4, 8.4], [14.6, 13.6]]) {
        P.l(x - 1.8, y + 1.8, x, y, 'b', 1.7).l(x, y, x + 5, y - 5, 'a', 1.7).l(x + 5, y - 5, x + 6.6, y - 6.6, 'w', 1, true);
      }
      P.d(19.4, 3.4, 'e', 1.6, 1.6).d(4.4, 4.6, 'e', 1.2, 1.2).d(20, 19, 'e', 1.3, 1.3).d(13.6, 2.4, 'e', 1, 1);
    },
    // 拋網：撒開的漁網，網邊墜著鉛塊
    sk74_net(P) {
      for (let i = 0; i < 5; i++) P.l(12, 21, 2.6 + i * 4.7, 3.6, 'a', 0.9, true);
      for (let j = 0; j < 3; j++) { const y = 7.2 + j * 4.6, hw = 8.4 - j * 2.6; P.l(12 - hw, y, 12 + hw, y, 'a', 0.9, true); }
      for (let i = 0; i < 5; i++) P.e(2.6 + i * 4.7, 3.2, 1.1, 1.1, 'b');
      P.l(12, 21, 12, 23.2, 'b', 1.4).d(18.6, 17.4, 'e', 1.2, 1.6).d(5, 18.6, 'e', 1, 1.4);
    },
    // 放蜂：草編的蜂箱，幾隻蜜蜂飛出來
    sk74_bees(P) {
      P.e(9.6, 14.6, 7.2, 6.6, 'b').r(2.4, 14.6, 14.4, 6, 'b');
      P.l(3.4, 12.4, 15.8, 12.4, 'A', 0.9, true).l(2.8, 16.6, 16.4, 16.6, 'A', 0.9, true);
      P.e(9.6, 19, 1.9, 1.7, 'a').r(1.6, 20.8, 16, 1.6, 'A');
      for (const [x, y] of [[18.4, 6.4], [21, 11.4], [15, 2.8]]) { P.e(x, y, 1.7, 1.2, 'e').d(x - 0.3, y - 0.8, 'a', 0.7, 1.6).d(x - 1, y - 1.9, 'w', 1.1, 0.8); }
    },
    // 光陰似箭：金色的箭，箭尾掛著一個沙漏
    sk74_timearrow(P) {
      P.l(3.4, 13.4, 15.2, 4.2, 'a', 1.6).t(18.4, 1.8, 13.4, 3.8, 16.4, 7.2, 'w');
      P.l(2.4, 11.4, 4.6, 14.6, 'b', 1.1).l(4.4, 10.2, 6.6, 13.2, 'b', 1.1);
      P.t(13.6, 13.8, 19.4, 13.8, 16.5, 17, 'e').t(13.6, 20.2, 19.4, 20.2, 16.5, 17, 'e');
      P.l(13, 13.6, 20, 13.6, 'b', 1.1).l(13, 20.4, 20, 20.4, 'b', 1.1).d(16.2, 18.4, 'w', 0.9, 1.6);
    },
    // —— 被動技 ——
    // 趁熱打鐵：鐵砧上濺出的火星，上方一把鐵錘
    sk74_anvil(P) {
      P.r(3.6, 13.2, 15.4, 3.4, 'a').t(19, 13.2, 22.4, 13.2, 19, 16.6, 'a').r(8, 16.6, 7, 3, 'a').r(5.6, 19.6, 11.8, 2, 'A');
      P.l(17.6, 2.4, 11, 9, 'b', 1.6).r(13.4, 1.6, 6.6, 3.4, 'A');
      P.d(5, 10, 'e', 1.3, 1.3).d(17.6, 9.4, 'e', 1.3, 1.3).d(8.6, 7.6, 'e', 1, 1).d(20.6, 11, 'e', 1, 1);
    },
    // 步罡踏斗：北斗七星連成一線
    sk74_dipper(P) {
      const S = [[3, 5.4], [7, 7], [10.8, 9.2], [14.2, 12.6], [14, 17.8], [19.8, 18.8], [20.6, 13.2]];
      for (let i = 0; i < S.length - 1; i++) P.l(S[i][0], S[i][1], S[i + 1][0], S[i + 1][1], 'a', 0.9, true);
      P.l(S[6][0], S[6][1], S[3][0], S[3][1], 'a', 0.9, true);
      for (const [x, y] of S) { P.e(x, y, 1.6, 1.6, 'e'); P.d(x - 0.5, y - 0.5, 'w', 0.8, 0.8); }
    },
    // 烤全羊：火上架著烤叉，叉上一大塊肉
    sk74_spit(P) {
      P.l(3.4, 9, 3.4, 20.6, 'A', 1.2).l(20.6, 9, 20.6, 20.6, 'A', 1.2).l(1.6, 9, 22.4, 9, 'A', 1.2);
      P.e(12, 9.6, 6.6, 4.2, 'b').e(10.6, 8.4, 3.4, 1.6, 'w');
      P.t(7.6, 21.4, 12, 13.6, 16.4, 21.4, 'a').t(9.8, 21.4, 12, 16.6, 14.2, 21.4, 'e');
    },
    // 獸夾：張開的鐵夾，兩排鐵齒
    sk74_trap(P) {
      arc(P, 12, 12.4, 8.2, PI * 0.06, PI * 0.94, 'a', 2.1); arc(P, 12, 12.4, 8.2, -PI * 0.94, -PI * 0.06, 'a', 2.1);
      for (let i = 0; i < 5; i++) { const x = 6.4 + i * 2.8; P.t(x - 1, 11.6, x + 1, 11.6, x, 9, 'w'); P.t(x - 1, 13.2, x + 1, 13.2, x, 15.8, 'w'); }
      P.e(12, 12.4, 1.4, 1.4, 'e').l(12, 20.6, 12, 23.4, 'b', 1.3).l(9.6, 23, 14.4, 23, 'b', 1);
    },
    // —— 殺招 ——
    // 熔核爆裂：裂開的熔核，四周炸出尖刺
    k74_core(P) {
      for (let i = 0; i < 8; i++) { const an = i * PI / 4 + PI / 8; P.l(12 + Math.cos(an) * 7.6, 12 + Math.sin(an) * 7.6, 12 + Math.cos(an) * 11.2, 12 + Math.sin(an) * 11.2, 'b', 1.5); }
      P.e(12, 12, 7, 7, 'a').l(8.6, 6, 12, 11, 'e', 1.1, true).l(12, 11, 9.6, 17.4, 'e', 1.1, true).l(12, 11, 17.4, 13.4, 'e', 1.1, true).e(12, 11.4, 2.2, 2.2, 'w');
    },
    // 萬屍朝王：地裡伸出三隻屍手，上面一頂王冠
    k74_kingcall(P) {
      P.t(6.6, 9, 8.6, 3.6, 10.6, 9, 'e').t(10, 9, 12, 2.6, 14, 9, 'e').t(13.4, 9, 15.4, 3.6, 17.4, 9, 'e').r(6.6, 9, 10.8, 2.2, 'e');
      for (const x of [3.6, 10, 16.4]) { P.l(x + 2, 21, x + 2, 15.2, 'a', 1.7).l(x + 2, 15.2, x + 0.4, 12.6, 'a', 0.9).l(x + 2, 15.2, x + 2, 12, 'a', 0.9).l(x + 2, 15.2, x + 3.6, 12.6, 'a', 0.9); }
      P.r(1.6, 20.4, 20.8, 2.2, 'b');
    },
    // 九尾千幻：狐臉後面散開一把尾巴
    k74_ninetails(P) {
      // 七條彎彎的尾巴往上散開，尾尖是白的
      for (let i = 0; i < 7; i++) {
        let an = -PI * 0.96 + i * PI * 0.15, x = 12, y = 16.4;
        const bend = i < 3 ? -0.22 : i > 3 ? 0.22 : 0;
        for (let k = 0; k < 4; k++) {
          const nx = x + Math.cos(an) * 2.6, ny = y + Math.sin(an) * 2.6;
          P.l(x, y, nx, ny, k === 3 ? 'w' : 'a', 2.4 - k * 0.35); x = nx; y = ny; an += bend;
        }
      }
      // 狐狸頭
      P.t(7.4, 16.8, 8.4, 10.6, 11, 15, 'b').t(16.6, 16.8, 15.6, 10.6, 13, 15, 'b').t(8.6, 15.6, 8.9, 12.4, 10.2, 14.6, 'A');
      P.t(15.4, 15.6, 15.1, 12.4, 13.8, 14.6, 'A');
      P.e(12, 17.8, 4.8, 3.6, 'b').t(9.4, 19, 14.6, 19, 12, 22.6, 'b').d(11.4, 21.4, 'A', 1.2, 1);
      P.d(9.6, 17.2, 'e', 1.4, 0.9).d(13, 17.2, 'e', 1.4, 0.9);
    },
    // 機關過載：齒輪冒出蒸汽，閃著電光
    k74_overload(P) {
      for (let i = 0; i < 8; i++) { const an = i * PI / 4; P.r(12 + Math.cos(an) * 7 - 1.4, 13.4 + Math.sin(an) * 7 - 1.4, 2.8, 2.8, 'a'); }
      P.e(12, 13.4, 6, 6, 'a').e(12, 13.4, 2.4, 2.4, 'b');
      P.e(4.6, 5, 2.2, 1.8, 'w').e(7.8, 3.4, 1.8, 1.6, 'w').e(19.4, 4.4, 2, 1.7, 'w');
      P.l(17.4, 7.6, 15.4, 10.6, 'e', 1, true).l(15.4, 10.6, 18.4, 10.6, 'e', 1, true).l(18.4, 10.6, 16.2, 13.8, 'e', 1, true);
    },
    // 劍冢埋鋒：插在墳土上的劍，劍意往外散
    k74_buried(P) {
      P.e(12, 21, 9.4, 3, 'b');
      P.l(12, 3.4, 12, 18.4, 'a', 2.1).l(8.4, 7.2, 15.6, 7.2, 'A', 1.6).l(12, 3.4, 12, 1.2, 'A', 1.6).l(12, 8.6, 12, 17.4, 'w', 0.7, true);
      for (const [x1, y1, x2, y2] of [[3.6, 9, 7, 11.4], [20.4, 9, 17, 11.4], [2.6, 15, 6, 15.6], [21.4, 15, 18, 15.6]]) P.l(x1, y1, x2, y2, 'e', 1, true);
    },
    // 天狼噬月：被咬掉一口的月亮，缺口一排狼牙
    k74_moonbite(P) {
      P.e(11.4, 12, 8.2, 8.2, 'a').e(7, 9.6, 1.4, 1.4, 'A').e(12, 15.6, 1.8, 1.8, 'A');
      P.e(19.6, 12, 5.8, 7, '.');
      P.t(13.6, 5.6, 15.8, 6.2, 14.4, 9, 'w').t(13, 10.2, 15, 10.8, 13.6, 13.6, 'w').t(13.6, 15.2, 15.6, 16, 14.2, 18.4, 'w');
      P.d(2.6, 3.4, 'e', 1.2, 1.2).d(21, 21, 'e', 1.2, 1.2).d(20, 3, 'e', 1, 1);
    },
    // 戰魂不滅：火裡立著一把畫戟
    k74_undying(P) {
      P.t(4.6, 22, 8, 11.6, 11.2, 22, 'e').t(12.8, 22, 16, 10.6, 19.4, 22, 'e').t(8, 22, 12, 13.6, 16, 22, 'b');
      P.l(12, 2.4, 12, 21.4, 'A', 1.5); arc(P, 12, 6.4, 4, -PI * 0.5, PI * 0.5, 'a', 1.7);
      P.l(12, 2.4, 12, 0.8, 'w', 1.2).l(8.6, 8.4, 12, 8.4, 'a', 1.2);
    },
    // 大潮吞天：捲起來的大浪
    k74_tide(P) {
      // 底下兩道浪，左邊一道大浪捲起來蓋過太陽
      P.e(19, 6, 3, 3, 'e');
      const wave = (y, L, w) => { for (let x = 0; x < 24; x += 1.5) P.l(x, y + Math.sin(x * 0.55) * 1.3, x + 1.5, y + Math.sin((x + 1.5) * 0.55) * 1.3, L, w); };
      wave(21.4, 'A', 2.2); wave(17.6, 'a', 2.2);
      P.l(2, 16.6, 5.6, 8.4, 'a', 3.2);
      arc(P, 10.4, 9.2, 5, PI * 1.02, PI * 2.1, 'a', 3.2);
      arc(P, 11.4, 10.4, 2.2, PI * 2.1, PI * 2.9, 'a', 2.2);
      arc(P, 10.4, 9.2, 5, PI * 1.12, PI * 1.8, 'w', 1, true);
      P.d(15.6, 11.8, 'w', 1.2, 1.2).d(17.4, 13.6, 'w', 1, 1).d(14.2, 13.8, 'w', 1, 1);
    },
  });
})();

// ---------- 二、技能方牌、殺招方牌 ----------
(function () {
  if (typeof SKI47 !== 'undefined' && SKI47.GLYPH) Object.assign(SKI47.GLYPH, {
    // 第四招（主動）
    點睛: ['sk74_dot', 0, ['#3a2c3a', '#e0c08a', '#ffd84a']],
    庖丁解牛: ['sk74_oxknife', 0, ['#c8d2dc', '#9a6438', '#f0c040']],
    萬象照影: ['sk74_mirrors', 0, ['#a8d8f0', '#c89040', '#ffffff']],
    十面埋伏: ['sk74_ambush', 0, ['#b8bcc8', '#a8683c', '#f4e0a0']],
    旋袖: ['sk74_sleeve', 0, ['#d83848', '#f8a8c0', '#ffe070']],
    漫天花雨: ['sk74_petals', 0, ['#d0d8e0', '#a86040', '#f890b0']],
    拋網: ['sk74_net', 0, ['#d8c8a0', '#6a7a88', '#5ab0f0']],
    放蜂: ['sk74_bees', 0, ['#2a2018', '#d8a040', '#ffd030']],
    光陰似箭: ['sk74_timearrow', 0, ['#e8c060', '#8a6a30', '#fff0a0']],
    // 第四招（被動）
    劍隨身轉: ['swords', 0, ['#68c8b8', '#2e7a78', '#e8fff8']],
    寄生藤: ['m_vine', 0, ['#4ea444', '#d84868', '#e8f890']],
    老當益壯: ['arm', 0, ['#c89254', '#7a5230', '#ffe060']],
    狐火附骨: ['fire', 0, ['#44d4b4', '#58c040', '#ffffff']],
    趁熱打鐵: ['sk74_anvil', 0, ['#6a7480', '#a8683c', '#ff9030']],
    步罡踏斗: ['sk74_dipper', 0, ['#5a4a98', '#a898e0', '#f4d848']],
    追緝: ['chain', 0, ['#9aa6b4', '#4e5868', '#d84040']],
    開場白: ['scroll', 0, ['#f4e8c8', '#94482c', '#e04848']],
    烤全羊: ['sk74_spit', 0, ['#e05a28', '#b0683a', '#ffd060']],
    踏雪無痕: ['boots', 0, ['#e8eef6', '#9ab8d8', '#ffffff']],
    木甲傀儡: ['dolls', 0, ['#c89650', '#7a5424', '#fff0b0']],
    星眸: ['m_eye', 0, ['#5e76d8', '#f4dc78', '#ffffff']],
    獸夾: ['sk74_trap', 0, ['#7a7470', '#a87040', '#d84040']],
    牛脾氣: ['anger', 0, ['#d85838', '#f0b848', '#ffffff']],
    陳年老茶: ['jar', 0, ['#7a4a2c', '#c89a5a', '#78c058']],
    歸航燈: ['lantern', 0, ['#4890d8', '#f8c848', '#fff8c0']],
    及時糖水: ['cup', 0, ['#f4d878', '#e8a040', '#ffffff']],
    壓艙酒: ['bottle', 0, ['#8a5a30', '#c83830', '#f8e080']],
    守更: ['shield', 0, ['#5a6a98', '#c8a050', '#fff0b0']],
    以血養刀: ['knife', 0, ['#d83838', '#5a1818', '#ff9090']],
  });
  if (typeof MSKI49 !== 'undefined' && MSKI49.GLYPH) Object.assign(MSKI49.GLYPH, {
    熔核爆裂: ['k74_core', 0, 'ember'],
    萬屍朝王: ['k74_kingcall', 0, ['#9ad08a', '#5a4a38', '#f4cc48']],
    九尾千幻: ['k74_ninetails', 0, 'shade'],
    機關過載: ['k74_overload', 0, 'brass'],
    劍冢埋鋒: ['k74_buried', 0, 'steel'],
    天狼噬月: ['k74_moonbite', 0, 'moon'],
    戰魂不滅: ['k74_undying', 0, ['#e0e4ec', '#c83830', '#ff8030']],
    大潮吞天: ['k74_tide', 0, 'water'],
  });
})();

// 殺招方牌：墨底、朱紅外框、四角金釘，四邊中間再多一顆
const KI74 = {
  canvas(id) {
    const t = typeof KILL72 !== 'undefined' ? KILL72.T[id] : null;
    if (!t || typeof MSKI49 === 'undefined' || typeof PX === 'undefined') return null;
    const s = { name: t.name, aoe: !!t.aoe };
    const ck = 'ki74:' + id;
    if (PX.cache.has(ck)) return PX.cache.get(ck);
    const S = 22, c = PX.canvas(S, S), g = c.getContext('2d');
    const INK = '#140e12', RED = '#e0402c', BG = '#36161a', GOLD = '#f2d470', DG = '#a8842c';
    const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const d = Math.min(x, y, S - 1 - x, S - 1 - y);
      if ((x === 0 || x === S - 1) && (y === 0 || y === S - 1)) continue;
      px(x, y, d === 0 ? INK : d === 1 ? RED : d === 2 ? PX.shade(RED, -0.4) : BG);
    }
    for (let x = 3; x < S - 3; x++) { px(x, 3, PX.shade(BG, 0.2)); px(x, S - 4, PX.shade(BG, -0.3)); }
    g.drawImage(MSKI49.glyph(s, id), 3, 3);
    for (const [x, y] of [[2, 2], [S - 3, 2], [2, S - 3], [S - 3, S - 3], [10, 1], [11, 1], [10, S - 2], [11, S - 2], [1, 10], [1, 11], [S - 2, 10], [S - 2, 11]]) px(x, y, GOLD);
    for (const [x, y] of [[1, 2], [2, 1], [S - 2, 2], [S - 3, 1], [1, S - 3], [2, S - 2], [S - 2, S - 3], [S - 3, S - 2]]) px(x, y, DG);
    PX.cache.set(ck, c);
    return c;
  },
  url(id, scale = 2) {
    const k = 'ki74u:' + id + '@' + scale;
    if (PX.urlCache.has(k)) return PX.urlCache.get(k);
    const src = KI74.canvas(id); if (!src) return '';
    const c = PX.canvas(src.width * scale, src.height * scale), g = c.getContext('2d');
    g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, c.width, c.height);
    const u = c.toDataURL(); PX.urlCache.set(k, u); return u;
  },
  img(id, size = 22, cls = '') {
    if (typeof document === 'undefined' || typeof KILL72 === 'undefined' || !KILL72.T[id]) return '';
    try { const u = KI74.url(id, size > 30 ? 3 : 2); return u ? `<img class="pxicon ki74 ${cls}" src="${u}" width="${size}" height="${size}" alt="" title="殺招「${KILL72.T[id].name}」">` : ''; } catch (e) { return ''; }
  },
};

// 殺招方牌放進：圖鑑的殺招一行、出發前的頭目提示（看過才有）、戰鬥中的蓄勢提示
(function () {
  if (typeof KILL72 === 'undefined') return;
  if (typeof MSK42 !== 'undefined' && MSK42.row) {
    const rw0 = MSK42.row;
    MSK42.row = function (id) {
      const h = rw0.apply(this, arguments) || '';
      return h.indexOf('<div class="bx-row k72"><b>殺招</b>') >= 0 ? h.replace('<div class="bx-row k72"><b>殺招</b>', `<div class="bx-row k72"><b>殺招</b>${KI74.img(id, 22, 'ki74-row')}`) : h;
    };
  }
  const E = typeof Explore !== 'undefined' ? Explore : null;
  if (E && E.bossTipHTML) {
    const bt0 = E.bossTipHTML;
    E.bossTipHTML = function (id) {
      const h = bt0.apply(this, arguments) || '';
      const rc = typeof G !== 'undefined' && G && G.bestiary ? G.bestiary[id] : null;
      return rc && rc.k72 ? h.replace('<b>⚠ 殺招</b>', `<b>${KI74.img(id, 22, 'ki74-tip')}殺招</b>`) : h;
    };
  }
  if (E && E.mechStatus) {
    const ms0 = E.mechStatus;
    E.mechStatus = function (b) {
      const h = ms0.apply(this, arguments) || '';
      return b && b.k72 && b.k72.cur ? h.replace('<div class="warn k72">⚠ ', `<div class="warn k72">${KI74.img(b.id, 22, 'ki74-warn')}`) : h;
    };
  }
})();

// ---------- 三、特效 ----------
(function () {
  if (typeof Explore === 'undefined' || typeof VFX === 'undefined' || typeof FX === 'undefined') return;
  const E = Explore;
  const seg = FX.seg, lerp = FX.lerp, RING = FX.ring, GLOW = FX.glow, LINE = FX.line, STAR = FX.star;
  const PI = Math.PI;
  const CL = (v) => Math.max(0, Math.min(1, v));
  const OUT = (q) => 1 - (1 - q) * (1 - q), IN = (q) => q * q;
  const GY = 166;
  const RND = (e, i) => { const v = Math.sin((e.seed || 1) * 0.37 + i * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const TG = (e) => (e.to && e.to[0]) || { x: 240, y: 142, h: 48 };
  const LIST = (e) => (e.to && e.to.length ? e.to : [TG(e)]);
  const XS = (e) => (e.party && e.party.length ? e.party : [e.from]).map(m => m.x);
  const PMID = (e) => { const xs = XS(e); return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: e.from.y }; };
  const P = (g, x, y, w, h, c, a = 1) => { g.globalAlpha = CL(a); g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const ELL = (g, x, y, rx, ry, c, a = 1) => { g.globalAlpha = CL(a); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, PI * 2); g.fill(); };
  const LIT = (g, fn) => { g.save(); try { g.globalCompositeOperation = 'lighter'; fn(); } finally { g.restore(); } };   // 出錯也要 restore，不然畫布會一直偏移
  const AT = (e, p, at, k, fn) => { if (p >= at) FX.once(e, k, fn); };
  const quiet = () => typeof Sfx === 'undefined' || !!(E.run && E.run.fast);
  const SAT = (e, p, at, name, k) => { if (p >= at) FX.once(e, '♪' + (k || name + '@' + at), () => { if (!quiet() && Sfx.play) try { Sfx.play(name); } catch (err) { } }); };
  const BURST = (x, y, n, cols, sp, life, gr, sz) => E.burst(x, y, n, cols, sp, life, gr, sz);
  const SHAKE = (v) => { E.shake = Math.max(E.shake || 0, v); };
  const SPK = (x, y, vx, vy, gr, life, c, s = 1) => { if (!E.headless) E.sparks.push({ x, y, vx, vy, g: gr, t: 0, life, c, s }); };
  const DARK = (g, a) => { if (a > 0.003) { g.globalAlpha = CL(a); g.fillStyle = '#04040e'; g.fillRect(0, 0, 320, 180); } };
  const HEAL = (g, e, p, cols, cross) => FX.heal(g, e, CL(p), cols, cross);
  const NOTE = ['..y..', '..yy.', '..y.y', '..y..', 'yyy..', 'yy...'];
  const SPR = (g, rows, pal, x, y, s = 1, a = 1) => {
    const h = rows.length, w = rows[0].length, ox = Math.round(x - w * s / 2), oy = Math.round(y - h * s / 2);
    g.globalAlpha = CL(a);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = rows[j][i]; if (c === '.') continue; g.fillStyle = pal[c]; g.fillRect(ox + i * s, oy + j * s, s, s); }
  };
  const live = () => !E.headless && typeof document !== 'undefined' && E.run && !E.run.fast;

  const WIND74 = {};
  const def = (k, life, imp, wind, fn) => {
    VFX[k] = (g, e, p) => { try { return fn(g, e, p, imp) || {}; } catch (err) { return {}; } };
    if (typeof VFX_LIFE !== 'undefined') VFX_LIFE[k] = life;
    if (E.fxImp) E.fxImp[k] = imp;
    if (wind) WIND74[k] = wind;
  };

  // ============================================================
  //  1. 九招主動技
  // ============================================================
  // 點睛：毛筆在空中畫一圈墨 → 一點金墨飛到每個人的兵器上 → 兵器上亮起一道金光
  def('dianjing74', 1.6, 0.55, 'wu_ink', (g, e, p, imp) => {
    const c = e.from, bx = c.x + 10, by = c.y - 30, a = 1 - seg(p, 0.86, 1);
    SAT(e, p, 0.02, 'x_brush');
    // 毛筆和墨圈
    if (p < 0.6) {
      const u = seg(p, 0, 0.32), an = -PI / 2 + u * PI * 2;
      for (let k = 0; k < Math.round(u * 26); k++) { const q = -PI / 2 + (k / 26) * PI * 2; P(g, bx + Math.cos(q) * 11, by + Math.sin(q) * 7, 2, 2, '#2a1c30', 0.85 * (1 - seg(p, 0.45, 0.6))); }
      const hx = bx + Math.cos(an) * 11, hy = by + Math.sin(an) * 7;
      LINE(g, hx, hy, hx + 7, hy - 9, 2, '#c89a5a', 1 - seg(p, 0.5, 0.6)); P(g, hx - 1, hy - 1, 3, 3, '#1a1018', 1 - seg(p, 0.5, 0.6));
      if (p > 0.3) LIT(g, () => GLOW(g, bx, by, 10 + 6 * Math.sin(e.t * 12), '#ffd84a', 0.5 * (1 - seg(p, 0.5, 0.6))));
    }
    // 金墨飛到每個人的兵器上
    (e.party || []).forEach((m, i) => {
      const t0 = 0.3 + i * 0.05, q = seg(p, t0, t0 + 0.2);
      const wx = m.x + 7, wy = m.y - 12;
      if (q > 0 && q < 1) { const x = lerp(bx, wx, OUT(q)), y = lerp(by, wy, q) - Math.sin(q * PI) * 14; LIT(g, () => GLOW(g, x, y, 5, '#ffd84a', 0.8)); P(g, x - 1, y - 1, 3, 3, '#fff4b0', 1); }
      if (q >= 1) {
        const r = seg(p, t0 + 0.2, 1);
        LIT(g, () => { LINE(g, wx - 5, wy + 6, wx + 4, wy - 5, 2, '#ffd84a', 0.9 * (1 - r)); GLOW(g, wx, wy, 7 * (1 - r) + 2, '#ffe890', 0.6 * (1 - r)); });
        STAR(g, wx + 3, wy - 4, 3 + 2 * (1 - r), '#ffffff', a * (1 - r));
        AT(e, p, t0 + 0.2, 'pt' + i, () => BURST(wx, wy, 6, ['#ffd84a', '#fff4b0', '#ffffff'], 30, 0.4));
      }
    });
    SAT(e, p, imp, 'x_seal');
    return {};
  });

  // 庖丁解牛：金線描出筋骨 → 三刀順著筋骨切下 → 金光一閃
  def('paoding74', 1.5, 0.62, 'wu_blade', (g, e, p, imp) => {
    const t = TG(e), h = t.h || 48, a = 1 - seg(p, 0.86, 1);
    const L = [[t.x - h * 0.34, t.y - h * 0.1, t.x + h * 0.34, t.y - h * 0.02], [t.x - h * 0.18, t.y - h * 0.34, t.x - h * 0.06, t.y + h * 0.34], [t.x + h * 0.2, t.y - h * 0.3, t.x + h * 0.08, t.y + h * 0.32]];
    // 筋骨線
    const sh = seg(p, 0.04, 0.3) * (1 - seg(p, imp, imp + 0.12));
    if (sh > 0) {
      for (const [x1, y1, x2, y2] of L) { for (let k = 0; k < 8; k += 2) { const u0 = k / 8, u1 = (k + 1) / 8; LINE(g, lerp(x1, x2, u0), lerp(y1, y2, u0), lerp(x1, x2, u1), lerp(y1, y2, u1), 1, '#f0c040', 0.85 * sh); } }
      for (const [x1, y1] of L) LIT(g, () => GLOW(g, x1, y1, 3, '#ffe070', 0.7 * sh));
    }
    // 三刀
    L.forEach(([x1, y1, x2, y2], i) => {
      const t0 = 0.34 + i * 0.1, q = seg(p, t0, t0 + 0.07);
      if (q <= 0) return;
      const r = seg(p, t0 + 0.07, t0 + 0.36);
      const xe = lerp(x1, x2, q), ye = lerp(y1, y2, q);
      LIT(g, () => { LINE(g, x1, y1, xe, ye, 3 * (1 - r) + 0.6, '#ffe070', (1 - r) * a); LINE(g, x1, y1, xe, ye, 1, '#ffffff', (1 - r) * a); });
      SAT(e, p, t0, 'x_slash', 'c' + i);
      AT(e, p, t0 + 0.07, 'c' + i, () => { for (let k = 0; k < 4; k++) SPK(xe, ye, (x2 - x1) * 1.6 + (k - 2) * 20, (y2 - y1) * 1.6 - 30, 200, 0.4, k % 2 ? '#ffe070' : '#ffffff', 1); });
    });
    if (p >= imp) {
      const r = seg(p, imp, 1);
      LIT(g, () => { GLOW(g, t.x, t.y, h * 0.5 * (1 - r) + 3, '#fff0a0', 0.7 * (1 - r)); });
      RING(g, t.x, t.y, 6 + r * h * 0.7, 2.4 * (1 - r) + 0.4, '#ffe070', 1 - r);
    }
    AT(e, p, imp, 'hit', () => { SHAKE(0.3); BURST(t.x, t.y, 16, ['#ffe070', '#ffffff', '#f0c040'], 80, 0.5); });
    return { flash: p >= imp && p < imp + 0.04 ? 0.22 : 0 };
  });

  // 萬象照影：古鏡升起 → 鏡光往上射，分成好幾道照向每個敵人 → 每個敵人身上一圈鏡光
  def('wanxiang74', 1.8, 0.55, 'wu_mirror', (g, e, p, imp) => {
    const c = e.from, mx = c.x + 16, my = lerp(c.y - 12, 58, OUT(seg(p, 0, 0.28))), a = 1 - seg(p, 0.84, 1);
    const T = LIST(e);
    DARK(g, 0.26 * seg(p, 0.08, 0.3) * (1 - seg(p, 0.72, 0.95)));
    // 古鏡
    if (p < 0.86) {
      const ma = Math.min(1, p * 6) * a;
      LIT(g, () => GLOW(g, mx, my, 16 + 6 * Math.sin(e.t * 9), '#a8e0ff', 0.45 * ma));
      ELL(g, mx, my, 9, 11, '#8a6a30', ma); ELL(g, mx, my, 7.4, 9.4, '#d8ecff', ma); ELL(g, mx - 2, my - 2, 3.4, 5, '#ffffff', ma * 0.85);
      for (let i = 0; i < 8; i++) { const an = e.t * 2 + i * PI / 4; P(g, mx + Math.cos(an) * 15, my + Math.sin(an) * 15, 2, 2, i % 2 ? '#ffffff' : '#a8e0ff', 0.7 * ma); }
    }
    SAT(e, p, 0.05, 'x_mirror');
    // 鏡光往上，再分到每個敵人頭上的碎鏡，折下去
    const up = seg(p, 0.28, 0.38);
    if (up > 0 && p < imp + 0.2) LIT(g, () => LINE(g, mx, my, lerp(mx, 160, up), lerp(my, 18, up), 2, '#d8f4ff', 0.9 * (1 - seg(p, imp, imp + 0.2))));
    T.forEach((t, i) => {
      const sx = t.x + (RND(e, i) - 0.5) * 16, sy = 26 + RND(e, i + 9) * 10;
      const q = seg(p, 0.38 + i * 0.025, imp - 0.02 + i * 0.01);
      if (q > 0) {
        const fa = 1 - seg(p, imp + 0.18, imp + 0.32);
        P(g, sx - 2, sy - 3, 4, 6, '#d8ecff', fa); P(g, sx - 1, sy - 2, 1, 3, '#ffffff', fa);
        LIT(g, () => { LINE(g, 160, 18, lerp(160, sx, q), lerp(18, sy, q), 1.6, '#c8ecff', 0.8 * fa); });
        if (p >= imp) { const r = seg(p, imp, imp + 0.3); LIT(g, () => { LINE(g, sx, sy, t.x, t.y, 3 * (1 - r) + 0.6, '#a8e0ff', (1 - r)); LINE(g, sx, sy, t.x, t.y, 1, '#ffffff', 1 - r); }); }
      }
      if (p >= imp) { const r = seg(p, imp, 1); RING(g, t.x, t.y, 5 + r * 22, 2 * (1 - r) + 0.4, '#c8ecff', 1 - r); STAR(g, t.x, t.y - 4, 6 * (1 - r) + 1, '#ffffff', 1 - r); }
    });
    SAT(e, p, imp - 0.02, 'x_beam');
    AT(e, p, imp, 'hit', () => { SHAKE(0.25); for (const t of T) BURST(t.x, t.y, 10, ['#a8e0ff', '#ffffff', '#d8ecff'], 60, 0.45); });
    return { flash: p >= imp && p < imp + 0.05 ? 0.2 : 0 };
  });

  // 十面埋伏：琵琶聲一圈圈散開 → 敵人四周冒出一排槍影 → 一起刺進去 → 敵人身上壓著一層暗紫的氣
  def('shimian74', 1.9, 0.6, 'wu_music', (g, e, p, imp) => {
    const c = e.from, T = LIST(e), a = 1 - seg(p, 0.86, 1);
    DARK(g, 0.3 * seg(p, 0.1, 0.4) * (1 - seg(p, 0.72, 0.95)));
    // 琵琶聲
    for (let k = 0; k < 4; k++) {
      const u = seg(p, k * 0.08, k * 0.08 + 0.4);
      if (u > 0 && u < 1) { RING(g, c.x + 6, c.y - 14, 4 + u * 70, 1.4 * (1 - u) + 0.3, '#f0b860', 0.8 * (1 - u), 0.6); SPR(g, NOTE, { y: k % 2 ? '#f4e0a0' : '#ffb070' }, c.x + 12 + u * 40, c.y - 22 - u * 18 + Math.sin(u * 8) * 4, 1, 1 - u); }
    }
    SAT(e, p, 0.05, 'x_war');
    // 槍影：圍著敵人一圈冒出來，命中時一起往中間刺
    const cx = T.reduce((s, t) => s + t.x, 0) / T.length, cy = T.reduce((s, t) => s + t.y, 0) / T.length;
    for (let i = 0; i < 10; i++) {
      const an = PI * 0.05 + i * PI * 0.1 + PI, side = i % 2 ? 1 : -1;
      const rx = 54 + (i % 3) * 6, rz = 40;
      const rise = OUT(seg(p, 0.18 + i * 0.02, 0.4 + i * 0.02));
      if (rise <= 0) continue;
      const thrust = IN(seg(p, imp - 0.08, imp));
      const bx0 = cx + Math.cos(an) * rx * (side > 0 ? -1 : 1), by0 = GY;
      const tipx = lerp(bx0, cx + (bx0 < cx ? -6 : 6), thrust), tipy = lerp(GY - 34 * rise, cy, thrust);
      const fa = (1 - seg(p, imp + 0.06, imp + 0.25)) * a;
      LIT(g, () => LINE(g, bx0, by0 + 4 - 6 * rise, tipx, tipy, 4, '#ff3020', 0.35 * fa));
      LINE(g, bx0, by0 + 4 - 6 * rise, tipx, tipy, 2, '#c89070', 0.95 * fa);
      P(g, tipx - 1, tipy - 3, 3, 5, '#f0f0f8', fa); P(g, tipx, tipy - 2, 1, 2, '#ffffff', fa);
      if (i % 3 === 0 && rise > 0.5) { const fy = by0 - 32 * rise; P(g, bx0 + 1, fy, 7, 6, '#d83020', 0.9 * fa); P(g, bx0 + 2, fy + 1, 2, 4, '#ffd060', 0.8 * fa); }
      LIT(g, () => GLOW(g, bx0, GY, 5 * rise, '#ff4030', 0.4 * fa));
    }
    SAT(e, p, imp - 0.04, 'x_thunkmany');
    if (p >= imp) {
      const r = seg(p, imp, 1);
      LIT(g, () => GLOW(g, cx, cy, 30 * (1 - r) + 4, '#ff4030', 0.5 * (1 - r)));
      for (const t of T) {
        for (let k = 0; k < 3; k++) { const yy = t.y - 12 + ((e.t * 26 + k * 9) % 24); P(g, t.x - 8 + k * 7, yy, 2, 3, '#9a60d8', 0.7 * (1 - seg(r, 0.5, 1))); P(g, t.x - 9 + k * 7, yy + 2, 4, 1, '#9a60d8', 0.7 * (1 - seg(r, 0.5, 1))); }
      }
    }
    AT(e, p, imp, 'hit', () => { SHAKE(0.35); for (const t of T) BURST(t.x, t.y, 8, ['#ff5040', '#c8c8d8', '#9a60d8'], 60, 0.45); });
    return { flash: p >= imp && p < imp + 0.05 ? 0.18 : 0 };
  });

  // 旋袖：兩條紅袖從身邊捲出去，繞著每個人轉一圈，花瓣飄落，大家身上留下一道淡淡的殘影
  def('xuanxiu74', 1.6, 0.5, 'wu_music', (g, e, p, imp) => {
    const c = e.from, a = 1 - seg(p, 0.84, 1);
    SAT(e, p, 0.02, 'x_dance');
    const M = e.party && e.party.length ? e.party : [c];
    // 紅袖
    for (let s = 0; s < 2; s++) {
      const q = seg(p, 0.04 + s * 0.06, 0.62 + s * 0.06);
      if (q <= 0) continue;
      const n = 26, head = q * n;
      for (let k = 0; k < n; k++) {
        if (k > head) break;
        const u = k / n, x = lerp(c.x, M[M.length - 1].x + 16, u) + (s ? -4 : 4);
        const y = c.y - 18 + Math.sin(u * PI * 3 + e.t * 6 + s * PI) * 10 + (s ? 4 : -4);
        const fade = (1 - seg(head - k, 0, 12)) * a;
        P(g, x, y, 3, 2, s ? '#f05868' : '#c82838', 0.9 * fade);
        if (k % 4 === 0) P(g, x, y - 1, 2, 1, '#ffb0b8', 0.8 * fade);
      }
    }
    // 繞著每個人轉
    M.forEach((m, i) => {
      const q = seg(p, 0.3 + i * 0.04, 0.8);
      if (q <= 0 || q >= 1) return;
      for (let k = 0; k < 8; k++) {
        const an = q * PI * 4 + k * 0.32, rx = 11, ry = 4;
        P(g, m.x + Math.cos(an) * rx, m.y - 8 + Math.sin(an) * ry - k * 0.6, 2, 2, k < 3 ? '#ffb0b8' : '#d83848', (1 - k / 9) * a);
      }
    });
    // 花瓣
    for (let k = 0; k < 14; k++) {
      const u = seg(p, 0.2 + RND(e, k) * 0.3, 1);
      if (u <= 0 || u >= 1) continue;
      const x = lerp(M[0].x - 14, M[M.length - 1].x + 18, RND(e, k + 3)) + Math.sin(u * 6 + k) * 6, y = 96 + u * 66;
      P(g, x, y, 2, 1, k % 2 ? '#f890b0' : '#ffd0dc', (1 - u) * 0.9);
    }
    // 殘影
    if (p >= imp) {
      const r = seg(p, imp, 1);
      for (const m of M) { ELL(g, m.x - 5, m.y - 8, 6, 12, '#ffd0dc', 0.22 * (1 - r)); ELL(g, m.x + 5, m.y - 8, 6, 12, '#ffd0dc', 0.16 * (1 - r)); }
      LIT(g, () => M.forEach(m => RING(g, m.x, GY, 4 + r * 16, 1.4, '#f890b0', 1 - r, 0.3)));
    }
    SAT(e, p, imp, 'x_shimmer');
    return {};
  });

  // 漫天花雨：四把飛刀一把接一把飛出去，拖著花瓣，打中的地方濺出小火花
  def('huayu74', 1.6, 0.36, 'wu_blade', (g, e, p, imp) => {
    const c = e.from;
    if (!e.tg74) {   // 第一把打向招式的目標，其他三把打向戰場上隨機的敵人
      const r = E.run, b = r && (r.battle || E.lastFoes), L = [];
      try { if (b) { if (b.hp > 0) L.push(E.foePos(b)); for (const ad of E.liveAdds(b)) L.push(E.foePos(ad)); } } catch (err) { }
      const pool = L.length ? L : [TG(e)];
      e.tg74 = [TG(e), ...[1, 2, 3].map(i => pool[Math.floor(RND(e, i) * pool.length) % pool.length])];
    }
    e.tg74.forEach((t, i) => {
      const t0 = 0.12 + i * 0.08, q = seg(p, t0, t0 + 0.16);
      const oy = (i - 1.5) * 5;
      if (q > 0 && q < 1) {
        const x = lerp(c.x + 10, t.x, q), y = lerp(c.y - 14 + oy, t.y + oy * 0.6, q) - Math.sin(q * PI) * 10;
        const ang = Math.atan2(t.y - c.y, t.x - c.x);
        for (let k = 1; k <= 5; k++) P(g, x - Math.cos(ang) * k * 4, y - Math.sin(ang) * k * 4 + Math.sin(k + e.t * 20) * 1.5, 2, 1, k % 2 ? '#f890b0' : '#ffd0dc', 0.9 - k * 0.15);
        LIT(g, () => { LINE(g, x - Math.cos(ang) * 5, y - Math.sin(ang) * 5, x + Math.cos(ang) * 3, y + Math.sin(ang) * 3, 2, '#e0e8f0', 1); GLOW(g, x, y, 3, '#ffffff', 0.6); });
      }
      SAT(e, p, t0, 'x_whistle', 'w' + i);
      AT(e, p, t0 + 0.16, 'k' + i, () => { BURST(t.x, t.y + oy * 0.6, 7, ['#ffffff', '#f890b0', '#e0e8f0'], 50, 0.35); if (i) SHAKE(0.12); try { if (!quiet() && Sfx.play) Sfx.play('x_thunk'); } catch (err) { } });
    });
    AT(e, p, imp, 'hit', () => SHAKE(0.18));
    return {};
  });

  // 拋網：網子捲成一團飛出去 → 在敵人頭上撒開 → 罩下來，網邊的鉛塊落地濺水
  def('paowang74', 1.7, 0.56, 'wu_water', (g, e, p, imp) => {
    const c = e.from, T = LIST(e), a = 1 - seg(p, 0.84, 1);
    const xs = T.map(t => t.x), x0 = Math.min(...xs) - 26, x1 = Math.max(...xs) + 26, cx = (x0 + x1) / 2;
    const top = Math.min(...T.map(t => t.y - (t.h || 40) / 2));
    SAT(e, p, 0.04, 'x_reel');
    // 飛出去的一團網
    const f = seg(p, 0.08, 0.36);
    if (f > 0 && f < 1) {
      const x = lerp(c.x + 10, cx, f), y = lerp(c.y - 16, top - 20, f) - Math.sin(f * PI) * 30;
      ELL(g, x, y, 4, 3, '#d8c8a0', 1); LINE(g, c.x + 8, c.y - 14, x, y, 1, '#d8c8a0', 0.6);
    }
    // 撒開、罩下
    const sp = OUT(seg(p, 0.36, 0.48)), dn = IN(seg(p, 0.48, imp));
    if (sp > 0) {
      const w = lerp(8, x1 - x0, sp) / 2, yT = lerp(top - 22, top - 4, dn), yB = lerp(top - 14, GY - 2, dn);
      const fa = a * (1 - seg(p, 0.9, 1));
      const n = 7;
      for (let i = 0; i <= n; i++) {   // 縱線
        const u = i / n, xt = cx - w + u * 2 * w, xb = cx - w * 1.08 + u * 2.16 * w;
        LINE(g, xt, yT + Math.sin(u * PI) * -4, xb, yB, 1, '#e0d0a8', 0.8 * fa);
        P(g, xb - 1, yB - 1, 3, 3, '#6a7a88', fa);
      }
      for (let j = 0; j <= 4; j++) {   // 橫線
        const v = j / 4, y = lerp(yT, yB, v), ww = lerp(w, w * 1.08, v);
        for (let k = 0; k < 10; k++) { const u0 = k / 10, u1 = (k + 1) / 10; LINE(g, cx - ww + u0 * 2 * ww, y - Math.sin(u0 * PI) * 4 * (1 - v), cx - ww + u1 * 2 * ww, y - Math.sin(u1 * PI) * 4 * (1 - v), 1, '#e0d0a8', 0.75 * fa); }
      }
    }
    SAT(e, p, imp, 'x_splash');
    AT(e, p, imp, 'hit', () => { SHAKE(0.22); for (let i = 0; i < 8; i++) SPK(lerp(x0, x1, i / 7), GY - 2, (i - 3.5) * 10, -70 - RND(e, i) * 40, 260, 0.5, i % 2 ? '#5ab0f0' : '#d8f4ff', 1); });
    return {};
  });

  // 放蜂：蜂箱打開 → 一群蜜蜂繞著飛向每個敵人 → 圍著敵人亂叮，冒出綠色的毒
  def('fangfeng74', 1.8, 0.55, 'wu_vine', (g, e, p, imp) => {
    const c = e.from, T = LIST(e), a = 1 - seg(p, 0.86, 1);
    const hx = c.x + 12, hy = c.y - 8;
    SAT(e, p, 0.02, 'x_rustle'); SAT(e, p, 0.14, 'x_hum');
    // 蜂箱
    if (p < 0.5) {
      const ba = 1 - seg(p, 0.4, 0.5), lid = seg(p, 0.06, 0.16);
      P(g, hx - 5, hy - 4, 10, 8, '#c89040', ba); P(g, hx - 5, hy - 1, 10, 1, '#8a6028', ba); P(g, hx - 1, hy + 1, 2, 2, '#2a2018', ba);
      g.save(); g.translate(hx - 5, hy - 4); g.rotate(-lid * 1.1); P(g, 0, -2, 11, 2, '#a87830', ba); g.restore();
    }
    // 蜜蜂
    const N = 22;
    for (let k = 0; k < N; k++) {
      const t = T[k % T.length], t0 = 0.1 + RND(e, k) * 0.18, q = seg(p, t0, t0 + 0.3);
      if (q <= 0) continue;
      let x, y;
      if (q < 1) {
        const wob = Math.sin(q * PI * 3 + k) * 12;
        x = lerp(hx, t.x, OUT(q)) + Math.sin(e.t * 20 + k) * 2; y = lerp(hy - 4, t.y, q) - Math.sin(q * PI) * (20 + wob);
      } else {
        const an = e.t * (8 + (k % 4)) + k * 1.7, rr = 10 + (k % 3) * 4;
        x = t.x + Math.cos(an) * rr; y = t.y - 4 + Math.sin(an * 1.3) * rr * 0.7;
      }
      const fa = a * (1 - seg(p, 0.86, 1));
      P(g, x - 1, y, 3, 2, '#ffd030', fa); P(g, x, y, 1, 2, '#2a2018', fa); P(g, x + 2, y + 1, 1, 1, '#2a2018', fa);
      if (Math.floor(e.t * 30 + k) % 2) { P(g, x - 1, y - 2, 2, 2, '#ffffff', 0.8 * fa); } else P(g, x, y - 1, 2, 1, '#e0f0ff', 0.7 * fa);
    }
    // 毒
    if (p >= imp) {
      const r = seg(p, imp, 1);
      for (const t of T) {
        LIT(g, () => GLOW(g, t.x, t.y, 12 * (1 - r) + 4, '#70d050', 0.45 * (1 - r)));
        for (let k = 0; k < 5; k++) { const u = (r * 2 + k * 0.2) % 1; ELL(g, t.x - 10 + k * 5, t.y - 6 + u * 18, 1.6, 2, '#80e050', (1 - u) * (1 - r)); P(g, t.x - 11 + k * 5, t.y - 7 + u * 18, 1, 1, '#e0ffc0', (1 - u) * (1 - r)); }
      }
    }
    AT(e, p, imp, 'hit', () => { SHAKE(0.15); for (const t of T) BURST(t.x, t.y, 6, ['#ffd030', '#70d050'], 40, 0.4); });
    return {};
  });

  // 光陰似箭：頭上浮起沙漏 → 金沙化成一支光箭飛出去 → 打中處一圈鐘面 → 金沙流回傷得最重的人身上
  def('guangyin74', 1.9, 0.5, 'wu_clock', (g, e, p, imp) => {
    const c = e.from, t = TG(e), hx = c.x + 4, hy = c.y - 40, a = 1 - seg(p, 0.86, 1);
    DARK(g, 0.24 * seg(p, 0.05, 0.3) * (1 - seg(p, 0.7, 0.95)));
    SAT(e, p, 0.02, 'x_sand');
    // 沙漏
    if (p < 0.6) {
      const ha = Math.min(1, p * 6) * (1 - seg(p, 0.45, 0.6));
      LIT(g, () => GLOW(g, hx, hy, 12, '#ffd060', 0.5 * ha));
      P(g, hx - 5, hy - 8, 10, 2, '#a87830', ha); P(g, hx - 5, hy + 6, 10, 2, '#a87830', ha);
      for (let k = 0; k < 6; k++) { const w = 8 - k * 1.3; P(g, hx - w / 2, hy - 6 + k, w, 1, '#e8f4ff', 0.7 * ha); P(g, hx - w / 2, hy + 5 - k, w, 1, '#e8f4ff', 0.7 * ha); }
      const fl = seg(p, 0.04, 0.3);
      P(g, hx - 3, hy - 6 + fl * 3, 6, Math.max(1, 3 - fl * 3), '#ffd060', ha); P(g, hx - 3, hy + 5 - fl * 3, 6, Math.max(1, fl * 3), '#ffd060', ha); P(g, hx, hy - 1, 1, 3, '#ffe890', ha);
      for (let k = 0; k < 12; k++) { const an = e.t * 1.5 + k * PI / 6; P(g, hx + Math.cos(an) * 16, hy + Math.sin(an) * 16, k % 3 ? 1 : 2, 1, '#ffe890', 0.7 * ha); }
    }
    // 光箭
    const q = seg(p, 0.3, imp);
    if (q > 0 && q < 1) {
      const x = lerp(hx + 6, t.x, IN(q)), y = lerp(hy, t.y, q), ang = Math.atan2(t.y - hy, t.x - hx);
      LIT(g, () => { LINE(g, x - Math.cos(ang) * 16, y - Math.sin(ang) * 16, x, y, 3, '#ffd060', 0.7); LINE(g, x - Math.cos(ang) * 10, y - Math.sin(ang) * 10, x + Math.cos(ang) * 3, y + Math.sin(ang) * 3, 1, '#ffffff', 1); GLOW(g, x, y, 6, '#ffe890', 0.7); });
      for (let k = 1; k < 6; k++) P(g, x - Math.cos(ang) * k * 6 + Math.sin(k * 3) * 2, y - Math.sin(ang) * k * 6 + 2, 1, 1, '#ffd060', 1 - k / 6);
    }
    SAT(e, p, 0.3, 'x_whistle');
    // 鐘面
    if (p >= imp) {
      const r = seg(p, imp, 0.8);
      RING(g, t.x, t.y, 6 + r * 20, 1.8 * (1 - r) + 0.4, '#ffd060', 1 - r);
      for (let k = 0; k < 12; k++) { const an = k * PI / 6; P(g, t.x + Math.cos(an) * (6 + r * 20), t.y + Math.sin(an) * (6 + r * 20), 2, 2, '#fff0a0', 1 - r); }
      LINE(g, t.x, t.y, t.x + Math.cos(-PI / 2 - r * PI * 2) * 10, t.y + Math.sin(-PI / 2 - r * PI * 2) * 10, 1.4, '#ffffff', 1 - r);
    }
    AT(e, p, imp, 'hit', () => {
      SHAKE(0.25); BURST(t.x, t.y, 14, ['#ffd060', '#ffffff', '#fff0a0'], 70, 0.5);
      // 流回去給生命比例最低的人
      let low = null, lr = 2;
      try { const r = E.run; if (r && r.hp && typeof HP42 !== 'undefined') for (const id of HP42.alive(r)) { const v = HP42.ratio(r, id); if (v < lr) { lr = v; low = id; } } } catch (err) { }
      e.dr74 = low ? E.memPos(low) : null;
    });
    SAT(e, p, imp, 'x_rewind');
    if (e.dr74 && p > imp + 0.08) {
      const d = e.dr74, u = seg(p, imp + 0.08, 0.86);
      for (let k = 0; k < 16; k++) {
        const v = CL(u * 1.5 - k * 0.05); if (v <= 0 || v >= 1) continue;
        const x = lerp(t.x, d.x, v), y = lerp(t.y, d.y - 10, v) - Math.sin(v * PI) * 30;
        if (k % 4 === 0) LIT(g, () => GLOW(g, x, y, 4, '#ffd060', 0.5 * a));
        P(g, x, y, 2, 2, k % 2 ? '#ffd060' : '#fff0a0', 0.95 * a);
      }
      if (u > 0.6) { const w = seg(u, 0.6, 1); LIT(g, () => GLOW(g, d.x, d.y - 8, 10 * (1 - w) + 3, '#ffd060', 0.6 * (1 - w))); }
    }
    return { flash: p >= imp && p < imp + 0.04 ? 0.2 : 0 };
  });

  // 招式 → 特效、戰鬥動作
  const MAP74 = {
    'mo:點睛': 'dianjing74', 'jinling:庖丁解牛': 'paoding74', 'mohui:萬象照影': 'wanxiang74', 'guqu:十面埋伏': 'shimian74',
    'hongxiao:旋袖': 'xuanxiu74', 'xiaoqi:漫天花雨': 'huayu74', 'qiushui:拋網': 'paowang74', 'laohuai:放蜂': 'fangfeng74', 'shiguang:光陰似箭': 'guangyin74',
  };
  const POSE74 = { dianjing74: 'brush', paoding74: 'chop', wanxiang74: 'mirror', shimian74: 'qin', xuanxiu74: 'ribbon', huayu74: 'throwMany', paowang74: 'splash', fangfeng74: 'offer', guangyin74: 'hourglass' };
  const apply = (id, s) => { if (!s || !s.name) return; const k = MAP74[id + ':' + s.name]; if (k && VFX[k] && s.vfx !== k) s.vfx = k; };
  const applyAll = () => {
    try {
      if (typeof CHAR_SKILLS !== 'undefined') for (const id of Object.getOwnPropertyNames(CHAR_SKILLS)) { const d = CHAR_SKILLS[id]; if (d && Array.isArray(d.skills)) d.skills.forEach(s => apply(id, s)); }
    } catch (err) { }
  };
  applyAll();
  // 戰鬥中拿到的招式物件可能是複本（技能等級加成），出手前再掛一次
  const wu0 = E.windup;
  if (wu0) E.windup = function (id, plan) { if (plan && plan.skill) apply(id, plan.skill); return wu0.apply(this, arguments); };
  const ca0 = E.cast;
  E.cast = function (id, s) { if (s) apply(id, s); return ca0.apply(this, arguments); };
  if (typeof POSE39 !== 'undefined' && POSE39.skill) Object.assign(POSE39.skill, POSE74);
  const bindWind = () => { if (typeof SFX_VFX !== 'undefined') Object.assign(SFX_VFX, WIND74); };
  bindWind();
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => { bindWind(); applyAll(); });

  // ============================================================
  //  2. 被動技發動：頭上浮出圖示＋小特效
  // ============================================================
  // [文字, 夥伴, 招式, 特效]：heal 補血｜self 自己補血｜echo 追加一擊｜counter 還手｜trap 獸夾｜qi 真氣｜puppet 傀儡｜revive 喚回｜tea 茶｜psn 中毒｜hot 趁熱打鐵
  const PROC = [
    [/劍隨身轉，順勢再補一劍/, 'qing', '劍隨身轉', 'echo'],
    [/的藤蔓吸了敵人的生氣/, 'miao', '寄生藤', 'heal'],
    [/血氣流回.+的掌心/, 'xueshou', '以血養刀', 'self'],
    [/脾氣上來，掄起拳頭還手/, 'aniu', '牛脾氣', 'counter'],
    [/趕緊遞上一碗糖水/, 'tiangu', '及時糖水', 'heal'],
    [/埋好的獸夾/, 'moyu', '獸夾', 'trap'],
    [/先說了一段開場白/, 'ruyan', '開場白', 'qi'],
    [/放出一具木甲傀儡/, 'xiefu', '木甲傀儡', 'puppet'],
    [/唱起歸航的歌/, 'haire', '歸航燈', 'revive'],
    [/烤了點肉分給大家/, 'aishan', '烤全羊', 'heal'],
    [/的陳年老茶/, 'sunpo', '陳年老茶', 'tea'],
  ];
  const skillOf = (id, name) => { try { return typeof SKI47 !== 'undefined' && SKI47.find ? SKI47.find(id, name) : null; } catch (err) { return null; } };
  const PROC74 = {
    last: {},
    fire(id, name, fx) {
      if (!live()) return;
      const r = E.run; if (!r.battle || !r.party.includes(id)) return;
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (PROC74.last[id + name] && now - PROC74.last[id + name] < 400) return;
      PROC74.last[id + name] = now;
      const s = skillOf(id, name);
      let icon = null; try { icon = s && SKI47.canvas ? SKI47.canvas(s, id) : null; } catch (err) { }
      const b = r.battle, to = [];
      try { if (b && b.hp > 0) to.push(E.foePos(b)); if (fx === 'trap') for (const ad of E.liveAdds(b)) to.push(E.foePos(ad)); } catch (err) { }
      E.sfx.push({ k: 'proc74', t: 0, d: 0, life: 1.25, from: E.memPos(id), to, party: r.party.map(p => E.memPos(p)), fx, icon, seed: (typeof RP66 !== 'undefined' && RP66.native ? RP66.native.call(Math) : Math.random()) * 1000, fired: {} });
      if (E.sfx.length > 16) E.sfx.shift();
    },
    scan(text) { for (const [re, id, name, fx] of PROC) if (re.test(text)) { PROC74.fire(id, name, fx); return; } },
  };
  if (typeof window !== 'undefined') window.PROC74 = PROC74;
  def('proc74', 1.25, 0.3, null, (g, e, p) => {
    const m = e.from, a = 1 - seg(p, 0.75, 1);
    // 圖示往上浮
    if (e.icon) {
      const y = lerp(m.y - 34, m.y - 50, OUT(seg(p, 0, 0.4)));
      LIT(g, () => GLOW(g, m.x, y, 14 * (1 - seg(p, 0.3, 1)) + 4, '#fff0a0', 0.5 * a));
      g.globalAlpha = a * Math.min(1, p * 8); g.imageSmoothingEnabled = false; g.drawImage(e.icon, Math.round(m.x - 11), Math.round(y - 11), 22, 22);
    }
    const t = e.to && e.to[0];
    const q = seg(p, 0.12, 0.7);
    if (e.fx === 'heal' || e.fx === 'self') {
      const L = e.fx === 'self' ? [m] : e.party;
      SAT(e, p, 0.1, 'x_heal_herb');
      for (const pm of L) for (let k = 0; k < 4; k++) { const u = (q * 1.4 + k * 0.22) % 1; P(g, pm.x - 8 + k * 5, pm.y - 2 - u * 22, 1, 3, '#70e878', (1 - u) * a); P(g, pm.x - 9 + k * 5, pm.y - u * 22, 3, 1, '#70e878', (1 - u) * a); }
    } else if ((e.fx === 'echo' || e.fx === 'counter') && t) {
      SAT(e, p, 0.15, e.fx === 'echo' ? 'x_slash' : 'x_palm');
      const r = seg(p, 0.15, 0.5);
      if (r > 0 && r < 1) {
        if (e.fx === 'echo') LIT(g, () => { LINE(g, t.x - 14 + r * 8, t.y - 12 + r * 4, t.x + 10 - r * 4, t.y + 12 - r * 4, 2.6 * (1 - r), '#a8f0e0', 1 - r); LINE(g, t.x - 14 + r * 8, t.y - 12 + r * 4, t.x + 10 - r * 4, t.y + 12 - r * 4, 1, '#ffffff', 1 - r); });
        else { RING(g, t.x, t.y, 4 + r * 18, 3 * (1 - r) + 0.5, '#ffb040', 1 - r); STAR(g, t.x, t.y, 8 * (1 - r) + 2, '#ffffff', 1 - r); }
      }
      AT(e, p, 0.15, 'hit', () => BURST(t.x, t.y, 8, e.fx === 'echo' ? ['#a8f0e0', '#ffffff'] : ['#ffb040', '#ffffff'], 50, 0.35));
    } else if (e.fx === 'trap') {
      SAT(e, p, 0.18, 'x_lock');
      for (const tt of e.to || []) {
        const r = seg(p, 0.18, 0.32), cl = OUT(r), fy = GY - 1;
        if (p > 0.18) {
          P(g, tt.x - 8, fy, 16, 2, '#5a5450', a);
          for (let k = 0; k < 4; k++) { const x = tt.x - 7 + k * 4; P(g, x, fy - 1 - 4 * (1 - cl), 2, 2, '#d0ccc8', a); P(g, x + 1, fy - 1 - 4 * (1 - cl) + 6 * cl * 0, 1, 1, '#ffffff', a); }
          LINE(g, tt.x - 8, fy - 6 * (1 - cl), tt.x - 2, fy - 1, 1.4, '#7a7470', a); LINE(g, tt.x + 8, fy - 6 * (1 - cl), tt.x + 2, fy - 1, 1.4, '#7a7470', a);
        }
        AT(e, p, 0.32, 'snap' + tt.x, () => BURST(tt.x, fy - 2, 6, ['#d0ccc8', '#ffffff', '#d84040'], 40, 0.3));
      }
    } else if (e.fx === 'qi') {
      SAT(e, p, 0.1, 'x_heal_chime');
      for (const pm of e.party) for (let k = 0; k < 5; k++) { const u = (q * 1.2 + k * 0.2) % 1; P(g, pm.x - 8 + k * 4, pm.y - 4 - u * 24, 2, 2, k % 2 ? '#80b0ff' : '#c0d8ff', (1 - u) * a); }
    } else if (e.fx === 'puppet') {
      SAT(e, p, 0.1, 'x_gear');
      const xs = e.party.map(pm => pm.x), px = Math.max(...xs) + 22, rise = OUT(seg(p, 0.08, 0.36)), fy = GY - 2;
      const pa = a;
      P(g, px - 4, fy - 22 * rise, 8, 9 * rise, '#c89650', pa); P(g, px - 3, fy - 28 * rise, 6, 6 * rise, '#d8aa68', pa);
      P(g, px - 2, fy - 26 * rise, 1, 1, '#2a1c10', pa); P(g, px + 1, fy - 26 * rise, 1, 1, '#2a1c10', pa);
      P(g, px - 7, fy - 20 * rise, 3, 2, '#a87838', pa); P(g, px + 4, fy - 20 * rise, 3, 2, '#a87838', pa);
      P(g, px - 3, fy - 13 * rise, 2, 13 * rise, '#a87838', pa); P(g, px + 1, fy - 13 * rise, 2, 13 * rise, '#a87838', pa);
      RING(g, px, GY, 6 + rise * 8, 1.2, '#fff0b0', (1 - rise) * a, 0.3);
    } else if (e.fx === 'revive') {
      SAT(e, p, 0.08, 'x_heal_chime');
      const r = seg(p, 0.05, 0.8);
      for (const pm of e.party) { /* 喚回的人不知道是誰：全隊一層柔光 */ LIT(g, () => GLOW(g, pm.x, pm.y - 10, 8 * Math.sin(r * PI) + 2, '#7ad0ff', 0.4 * a)); }
      LIT(g, () => { const mid = PMID(e); LINE(g, mid.x, 20, mid.x, GY, 10 * Math.sin(r * PI), '#7ad0ff', 0.3 * a); LINE(g, mid.x, 20, mid.x, GY, 3 * Math.sin(r * PI), '#ffffff', 0.6 * a); });
      for (let k = 0; k < 4; k++) { const u = (r * 1.6 + k * 0.25) % 1; SPR(g, NOTE, { y: '#a8e8ff' }, m.x + (k - 1.5) * 10, m.y - 20 - u * 24, 1, (1 - u) * a); }
    } else if (e.fx === 'tea') {
      SAT(e, p, 0.1, 'x_pour');
      for (const pm of e.party) FX.steam(g, pm.x, pm.y - 18, q, '#f0f4e8', 3);
    } else if (e.fx === 'psn' && t) {
      SAT(e, p, 0.12, 'x_foxcry');
      LIT(g, () => GLOW(g, t.x, t.y, 12 * (1 - q) + 3, '#44d4b4', 0.5 * a));
      for (let k = 0; k < 6; k++) { const u = (q * 1.3 + k / 6) % 1, x = t.x - 10 + k * 4; ELL(g, x, t.y + 6 - u * 20, 1.5, 1.5, k % 2 ? '#58c040' : '#44d4b4', (1 - u) * a); }
    }
    return {};
  });
  const lg0 = E.log;
  E.log = function (text) {
    const out = lg0.apply(this, arguments);
    try { if (typeof text === 'string' && live()) PROC74.scan(text); } catch (err) { }
    return out;
  };
  // 狐火附骨：被動帶出來的毒（沒有招式名字）
  if (typeof Res65 !== 'undefined' && Res65.afterSkill) {
    const as0 = Res65.afterSkill;
    Res65.afterSkill = function (s, tg, id) {
      const out = as0.apply(this, arguments);
      try { if (s && !s.name && s.psn65 && id && live()) PROC74.fire(id, '狐火附骨', 'psn'); } catch (err) { }
      return out;
    };
  }
  // 趁熱打鐵：甲殼被敲碎的那一下
  if (E.emit) {
    const em0 = E.emit;
    E.emit = function (k) {
      const out = em0.apply(this, arguments);
      try { const b = E.run && E.run.battle; if (k === 'break' && b && b.hot69 && b.hot69by && live()) PROC74.fire(b.hot69by, '趁熱打鐵', 'counter'); } catch (err) { }
      return out;
    };
  }

  // ============================================================
  //  3. 敵人中毒發作：冒綠泡
  // ============================================================
  def('psn74', 0.9, 0.1, null, (g, e, p) => {
    const t = TG(e), a = 1 - seg(p, 0.6, 1);
    for (let k = 0; k < 6; k++) { const u = seg(p, k * 0.06, 0.6 + k * 0.06), x = t.x - 10 + RND(e, k) * 20, y = t.y + 4 - u * 22; if (u > 0 && u < 1) { ELL(g, x, y, 1.6 + (k % 2), 1.6 + (k % 2), '#70d050', 0.8 * a); P(g, x - 1, y - 1, 1, 1, '#d8ffb0', a); } }
    return {};
  });
  if (typeof Res65 !== 'undefined' && Res65.tick) {
    const tk0 = Res65.tick;
    Res65.tick = function (b, r) {
      const L = [];
      try { if (b && live()) for (const x of [b, ...(b.adds || [])]) if (x && x.psn65 && x.hp > 0 && !x.fled) L.push(E.foePos(x)); } catch (err) { }
      const out = tk0.apply(this, arguments);
      for (const pos of L) { E.sfx.push({ k: 'psn74', t: 0, d: 0, life: 0.9, from: pos, to: [pos], party: [], seed: (typeof RP66 !== 'undefined' && RP66.native ? RP66.native.call(Math) : Math.random()) * 1000, fired: {} }); if (E.sfx.length > 16) E.sfx.shift(); }
      return out;
    };
  }

  // ============================================================
  //  4. 殺招
  // ============================================================
  if (typeof KILL72 === 'undefined') return;
  const K = KILL72;
  // 每隻頭目的顏色：[主色, 亮色, 粒子]
  const KC = {
    lavagolem: ['#ff5020', '#ffc060', ['#ff5020', '#ffb040', '#fff0a0']],
    zombieking: ['#70d070', '#d8ffb0', ['#70d070', '#3a8a4a', '#d8ffb0']],
    blackfox: ['#a070ff', '#e0d0ff', ['#a070ff', '#5030a0', '#ffffff']],
    colossus: ['#f0c060', '#ffffff', ['#f0c060', '#c8d0d8', '#ffffff']],
    swordsoul: ['#a8c8ff', '#ffffff', ['#a8c8ff', '#e0e8ff', '#ffffff']],
    skywolf: ['#90a8ff', '#f0f0ff', ['#90a8ff', '#f0f0ff', '#ff6060']],
    halberdsoul: ['#ff4030', '#ffd060', ['#ff4030', '#ff9030', '#ffe080']],
    xiadragon: ['#50a8ff', '#f8b0c0', ['#50a8ff', '#d8f4ff', '#f8b0c0']],
  };
  const kc = (id) => KC[id] || ['#ff4040', '#ffd060', ['#ff4040', '#ffd060', '#ffffff']];
  const bossOf = () => { const r = E.run; return r && r.battle && r.battle.boss ? r.battle : null; };

  // 蓄勢中：每一格畫面都畫在頭目身上
  const aura = (g, T) => {
    const b = bossOf(); if (!b || !live()) return;
    const c = b.k72 && b.k72.cur; if (!c || !(c.left > 0) || !(b.hp > 0)) return;
    const t = K.def(b); if (!t) return;
    const pos = E.foePos(b), h = pos.h || 60, [c1, c2] = kc(b.id), tt = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    const pulse = 0.5 + 0.5 * Math.sin(tt * 6);
    g.save();
    try {
    // 腳下的殺陣
    RING(g, pos.x, GY, h * 0.55 + 4 * pulse, 1.6, c1, 0.55, 0.22);
    RING(g, pos.x, GY, h * 0.4, 1, c2, 0.35 + 0.3 * pulse, 0.22);
    for (let i = 0; i < 12; i++) { const an = tt * 0.8 + i * PI / 6; P(g, pos.x + Math.cos(an) * h * 0.55 - 1, GY + Math.sin(an) * h * 0.55 * 0.22 - 1, 2, 2, c2, 0.6); }
    LIT(g, () => GLOW(g, pos.x, pos.y, h * 0.42 + 6 * pulse, c1, 0.18 + 0.12 * pulse));
    // 往上收的氣
    for (let k = 0; k < 10; k++) {
      const u = (tt * 0.7 + k * 0.1) % 1, an = k * 2.4;
      const x = pos.x + Math.cos(an) * h * 0.5 * (1 - u), y = pos.y + h * 0.4 - u * h * 0.9;
      P(g, x, y, 2, 2, k % 2 ? c1 : c2, 0.75 * (1 - u));
    }
    // 各自的樣子
    if (b.id === 'lavagolem') {
      for (let k = 0; k < 6; k++) { const u = (tt * 1.3 + k / 6) % 1; P(g, pos.x - h * 0.35 + (k * 37 % 100) / 100 * h * 0.7, GY - 4 - u * h * 0.8, 2, 3, u < 0.5 ? '#ffd060' : '#ff5020', 1 - u); }
    } else if (b.id === 'zombieking') {
      try { for (const ad of E.liveAdds(b)) { if (!ad.k72) continue; const ap = E.foePos(ad); for (let k = 0; k < 5; k++) { const u = (tt * 0.9 + k / 5) % 1; P(g, lerp(ap.x, pos.x, u), lerp(ap.y, pos.y, u) - Math.sin(u * PI) * 12, 2, 2, '#9ae890', 0.8 * (1 - u * 0.5)); } } } catch (err) { }
    } else if (b.id === 'blackfox' && c.ill > 0) {
      drawIllusions(g, b, c.ill, tt);
    } else if (b.id === 'colossus') {
      FX.steam(g, pos.x - h * 0.25, pos.y - h * 0.3, (tt * 0.8) % 1, '#ffffff', 3); FX.steam(g, pos.x + h * 0.25, pos.y - h * 0.25, (tt * 0.8 + 0.5) % 1, '#ffffff', 3);
      for (let i = 0; i < (c.plate || 0) && i < 6; i++) { const an = tt * 1.5 + i * PI / 3; P(g, pos.x + Math.cos(an) * h * 0.38 - 2, pos.y + Math.sin(an) * h * 0.3 - 2, 4, 4, '#e0b060', 0.85); P(g, pos.x + Math.cos(an) * h * 0.38 - 1, pos.y + Math.sin(an) * h * 0.3 - 1, 1, 1, '#fff0b0', 0.9); }
    } else if (b.id === 'swordsoul') {
      for (let i = 0; i < 8; i++) { const an = tt * 0.9 + i * PI / 4, r0 = h * 0.42, r1 = h * 0.6; LIT(g, () => LINE(g, pos.x + Math.cos(an) * r0, pos.y + Math.sin(an) * r0 * 0.8, pos.x + Math.cos(an) * r1, pos.y + Math.sin(an) * r1 * 0.8, 1.6, '#d8e8ff', 0.75)); }
    } else if (b.id === 'skywolf') {
      ELL(g, pos.x + h * 0.1, 28, 9, 9, '#f0f0ff', 0.55 + 0.25 * pulse); ELL(g, pos.x + h * 0.1 + 4, 26, 7, 8, '#20203a', 0.5 * (1 - (c.left || 1) / ((t.rounds || 2) + 1)));
      for (const id of c.mark || []) {
        const m = E.memPos(id), ry = m.y - 42, sc = 7 + 2 * pulse;
        RING(g, m.x, ry, sc, 1.2, '#ff4040', 0.9);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) LINE(g, m.x + dx * (sc - 3), ry + dy * (sc - 3), m.x + dx * (sc + 3), ry + dy * (sc + 3), 1.2, '#ff4040', 0.9);
        P(g, m.x - 1, ry - 1, 2, 2, '#ffffff', 0.9);
      }
    } else if (b.id === 'xiadragon') {
      const lvl = 4 + (c.held || 0) * 4 + 2 * Math.sin(tt * 3);
      g.globalAlpha = 0.22; g.fillStyle = '#3890e0'; g.beginPath(); g.moveTo(0, 180);
      for (let x = 0; x <= 320; x += 8) g.lineTo(x, GY + 6 - lvl + Math.sin(x * 0.06 + tt * 3) * 2);
      g.lineTo(320, 180); g.closePath(); g.fill();
      for (let x = 0; x <= 320; x += 12) P(g, x, GY + 5 - lvl + Math.sin(x * 0.06 + tt * 3) * 2, 3, 1, '#d8f4ff', 0.55);
    }
    } finally { g.restore(); }
  };
  // 玄尾妖狐的幻影：本體的半透明複本，左右各一
  const drawIllusions = (g, b, n, tt) => {
    try {
      const d = ENEMIES[b.id] || {};
      const L57 = !d.look && typeof BOSS57 !== 'undefined' ? BOSS57.get(b.id) : null;
      const pos = E.foePos(b), w = L57 ? L57.w : pos.h;
      const spr = E.enemySprite(b.id, L57 ? L57.s : w / 2); if (!spr) return;
      const x0 = (L57 ? L57.x : 240) - w / 2, foot = L57 ? L57.foot : 166, sc = 0.82, ww = w * sc;
      const offs = [-w * 0.42, w * 0.3].slice(0, n);
      offs.forEach((dx, i) => {
        const fl = 0.4 + 0.12 * Math.sin(tt * 7 + i * 2.1);
        const x = x0 + w / 2 + dx - ww / 2 + Math.sin(tt * 2 + i) * 3, y = foot - ww;
        LIT(g, () => GLOW(g, x + ww / 2, y + ww / 2, ww * 0.35, '#a070ff', 0.25));
        g.globalAlpha = fl; g.imageSmoothingEnabled = false;
        const q = typeof MonArt !== 'undefined' && MonArt.padRect ? MonArt.padRect(spr, Math.round(x), Math.round(y), ww, ww) : [Math.round(x), Math.round(y), ww, ww];
        g.drawImage(spr, 0, 0, spr.width, spr.height, q[0], q[1], q[2], q[3]);
      });
      g.globalAlpha = 1;
    } catch (err) { }
  };
  const df0 = E.drawFx;
  E.drawFx = function (g) {
    try { aura(g); } catch (err) { }
    return df0.apply(this, arguments);
  };

  // 打出來：「殺」字印 → 衝擊往隊伍掃過去
  const sealFont = '12px "Cubic 11", "Noto Sans TC", sans-serif';
  def('kill74', 1.4, 0.32, null, (g, e, p, imp) => {
    const b = e.from, [c1, c2, parts] = e.col, a = 1 - seg(p, 0.85, 1);
    DARK(g, 0.42 * seg(p, 0, 0.15) * (1 - seg(p, 0.6, 0.95)));
    // 印
    const st = seg(p, 0.04, 0.2), sc = lerp(2.6, 1, OUT(st)), sa = st * (1 - seg(p, 0.7, 0.95));
    if (st > 0) {
      const sx = b.x, sy = Math.max(30, b.y - (b.h || 60) * 0.55 - 6), half = 9 * sc;
      g.save(); g.translate(sx, sy); g.rotate(-0.08);
      g.globalAlpha = CL(sa); g.fillStyle = '#c81e1e'; g.fillRect(-half, -half, half * 2, half * 2);
      g.fillStyle = '#7a0c0c'; g.fillRect(-half, half - 2 * sc, half * 2, 2 * sc);
      g.strokeStyle = '#ffd0a0'; g.lineWidth = Math.max(1, sc * 0.8); g.strokeRect(-half + 2 * sc, -half + 2 * sc, half * 2 - 4 * sc, half * 2 - 4 * sc);
      g.fillStyle = '#fff4e0'; g.font = sealFont.replace('12px', Math.round(12 * sc) + 'px'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('殺', 0, 1);
      g.restore();
      AT(e, p, 0.2, 'stamp', () => { SHAKE(0.35); BURST(sx, sy, 12, ['#ff4030', '#ffd0a0', '#ffffff'], 70, 0.4); });
    }
    SAT(e, p, 0.18, 'x_seal'); SAT(e, p, imp, 'x_boomdeep');
    // 衝擊
    const q = seg(p, imp, 0.85);
    if (q > 0) {
      const tx = e.aoe ? Math.min(...e.party.map(m => m.x)) - 20 : (e.tg || PMID(e)).x;
      const x = lerp(b.x, tx, OUT(q));
      if (e.aoe) {
        LIT(g, () => { g.globalAlpha = 0.5 * (1 - q); g.fillStyle = c1; g.fillRect(Math.min(x, b.x), GY - 30, Math.abs(b.x - x), 30); });
        LINE(g, x, GY - 34, x, GY + 2, 3 * (1 - q) + 1, c2, (1 - q) * a);
      } else {
        LIT(g, () => { LINE(g, b.x, b.y, x, lerp(b.y, (e.tg || PMID(e)).y - 8, OUT(q)), 6 * (1 - q) + 1, c1, 0.8 * (1 - q)); LINE(g, b.x, b.y, x, lerp(b.y, (e.tg || PMID(e)).y - 8, OUT(q)), 2, c2, 1 - q); });
      }
      RING(g, b.x, GY, 10 + q * 120, 3 * (1 - q) + 0.6, c1, (1 - q) * a, 0.22);
    }
    AT(e, p, imp, 'hit', () => {
      SHAKE(0.6);
      for (let k = 0; k < 20; k++) SPK(b.x + (RND(e, k) - 0.5) * 30, b.y + (RND(e, k + 5) - 0.5) * 30, -40 - RND(e, k + 9) * 140, -60 + RND(e, k + 2) * 80, 120, 0.7, parts[k % parts.length], 2);
    });
    return { flash: p >= imp && p < imp + 0.05 ? 0.35 : 0 };
  });
  // 被破解：殺陣碎開
  def('break74', 1.0, 0.1, null, (g, e, p) => {
    const b = e.from, [c1, c2] = e.col, a = 1 - seg(p, 0.5, 1), h = b.h || 60;
    for (let i = 0; i < 12; i++) {
      const an = i * PI / 6 + RND(e, i), d = h * 0.5 + OUT(p) * 40, x = b.x + Math.cos(an) * d, y = GY + Math.sin(an) * d * 0.22 - p * 30 * RND(e, i + 4);
      P(g, x - 1, y - 1, 3, 2, i % 2 ? c1 : '#ffe070', a);
    }
    RING(g, b.x, b.y, 8 + p * h * 0.7, 2.4 * a + 0.4, '#ffe070', a);
    STAR(g, b.x, b.y, 14 * (1 - p) + 2, '#ffffff', a);
    AT(e, p, 0.02, 'b', () => { SHAKE(0.3); BURST(b.x, b.y, 18, ['#ffe070', '#ffffff', c2], 90, 0.5); if (E.floatEnemy) E.floatEnemy('破！', '#ffe070'); });
    SAT(e, p, 0.02, 'armor_break');
    return { flash: p < 0.05 ? 0.25 : 0 };
  });
  // 畫戟戰魂站起來：戰魂火柱，一把畫戟的影子立起來
  def('rise74', 1.5, 0.4, null, (g, e, p) => {
    const b = e.from, h = b.h || 70, a = 1 - seg(p, 0.8, 1), u = OUT(seg(p, 0, 0.5));
    DARK(g, 0.3 * seg(p, 0, 0.2) * (1 - seg(p, 0.6, 0.95)));
    LIT(g, () => { LINE(g, b.x, GY, b.x, GY - h * 1.3 * u, 18 * a, '#ff4030', 0.35); LINE(g, b.x, GY, b.x, GY - h * 1.2 * u, 6 * a, '#ffd060', 0.6); GLOW(g, b.x, b.y, h * 0.5, '#ff4030', 0.4 * a); });
    for (let k = 0; k < 14; k++) { const v = (p * 1.6 + k / 14) % 1; P(g, b.x - 14 + (k * 53 % 28), GY - v * h * 1.2, 2, 3, v < 0.5 ? '#ffd060' : '#ff4030', (1 - v) * a); }
    const hy = GY - h * 1.1 * u;
    LINE(g, b.x + 16, GY, b.x + 16, hy, 2, '#2a1418', 0.7 * a); P(g, b.x + 13, hy, 7, 3, '#c8c8d8', 0.8 * a); P(g, b.x + 18, hy + 3, 4, 6, '#c8c8d8', 0.7 * a);
    SAT(e, p, 0.05, 'x_war'); SAT(e, p, 0.3, 'x_rise');
    AT(e, p, 0.4, 'r', () => { SHAKE(0.4); BURST(b.x, b.y, 20, ['#ff4030', '#ffd060', '#ffffff'], 90, 0.6); });
    return {};
  });
  const push = (k, b, extra) => {
    if (!live() || !b) return;
    let from; try { from = E.foePos(b); } catch (err) { return; }
    const r = E.run;
    E.sfx.push(Object.assign({ k, t: 0, d: 0, life: VFX_LIFE[k] || 1, from, to: [], party: r.party.map(p => E.memPos(p)), col: kc(b.id), seed: (typeof RP66 !== 'undefined' && RP66.native ? RP66.native.call(Math) : Math.random()) * 1000, fired: {} }, extra || {}));
    if (E.sfx.length > 16) E.sfx.shift();
  };
  for (const id in K.T) {
    const t = K.T[id];
    if (t.release && !t._v74) {
      const rl0 = t.release; t._v74 = true;
      t.release = function (b, r, c) {
        let tg = null;
        try { const m = (c && c.mark && c.mark[0]) || null; if (m) tg = E.memPos(m); } catch (err) { }
        push('kill74', b, { aoe: !!t.aoe || id === 'zombieking' || id === 'colossus', tg });
        return rl0.apply(this, arguments);
      };
    }
    if (t.revive && !t._v74r) {
      const rv0 = t.revive; t._v74r = true;
      t.revive = function (b) { const ok = rv0.apply(this, arguments); if (ok) push('rise74', b); return ok; };
    }
  }
  const br0 = K.broke;
  K.broke = function (b) { push('break74', b); return br0.apply(this, arguments); };
})();
