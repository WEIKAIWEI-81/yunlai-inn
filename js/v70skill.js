// ============================================================
//  v70：docs/v68-技能整理.md 第七節 6～10 項
//  6. 同一人身上被取代的那招，各給自己的用途
//     破甲錘（姜鐵兒）→ 單體破防的主力（v70 ×1.7，v71 改成 ×1.5、真氣 6）｜隕鐵開天錘 → 群體（v71 ×1.2），順便擊碎主將的防禦
//     流雲劍式（蘇嵐）→ 群體必中｜方天畫戟（呂布）→ 群體橫掃
//  7. 遭埋伏減半只留劍無歸、沈硯（和少掌櫃學自沈硯的捕快慧眼）
//     警覺（蘇嵐）→ 開打第一回合全隊搶先出手｜巡更（鍾晚）→ 打完仗倒下的人站起來時生命比較多
//     獵人之眼（墨羽）→ 全隊會心率 +5%｜千年同心（拾光）→ 戰後回復全隊生命 2%（12-13 起 4%）
//  8. 比武受傷 -10% 只留天下無雙、血煞護體
//     擒賊擒王（沈硯）→ 頭目戰中每打倒一個小兵，頭目下一次出手變弱｜定海神樁拿掉比武減傷
//  9. 少掌櫃：猛火快炒（弱化）、客似雲來（每天多來幾組客人）、開山破甲錘（震到旁邊的敵人）、
//     五雷定身符（定不住頭目時讓牠下一招變弱）、破浪豪拳（打中後回氣）
// 10. 漁火謠：多一個小費 +4%
//  （載入順序：排在 js/v69fourth.js 後面；招式附加效果 sk69 由 v69fourth.js 處理）
// ============================================================

const SK70 = {
  RISE: 0.3,          // 巡更：打完仗倒下的人站起來時的生命
  KINGPIN: 0.7,       // 擒賊擒王：頭目下一次出手的力道
  PLAQUE: 0.06,       // 客似雲來：每天多來的客人（佔原本的比例，至少一組）
  // 隊上有人學會、帶著某個 fx70 效果
  party(r, key) {
    if (!r || typeof Skills === 'undefined') return null;
    for (const id of r.party || []) for (const s of Skills.learned(id)) if (s.fx70 && s.fx70[key] != null) return { id, v: s.fx70[key], s };
    return null;
  },
};

// ---------- 一、技能資料 ----------
(function () {
  if (typeof CHAR_SKILLS === 'undefined') return;
  const find = (id, name) => { const d = CHAR_SKILLS[id]; return d && d.skills ? d.skills.find(x => x && x.name === name) : null; };
  const set = (s, patch, drop) => { if (!s) return; for (const k of drop || []) delete s[k]; Object.assign(s, patch); s.v70 = true; };
  const fxSet = (s, add, drop) => { if (!s) return; s.fx = Object.assign({}, s.fx || {}); for (const k of drop || []) delete s.fx[k]; Object.assign(s.fx, add || {}); if (!Object.keys(s.fx).length) delete s.fx; };

  // —— 6. 同一人身上的取代 ——
  set(find('tie', '破甲錘'), { mul: 1.5, cost: 6, desc: '攻擊 ×1.5，一錘敲碎敵人的防禦；對石怪與機關再 ×1.35' });
  set(find('tie', '隕鐵開天錘'), { aoe: true, mul: 1.2, cost: 7, sk69: { breakMain: true }, desc: '攻擊 ×1.2，隕鐵大錘砸向地面，打中所有敵人，還會敲碎主將的防禦；對石怪與機關再 ×1.35' }, ['broken']);
  set(find('qing', '流雲劍式'), { aoe: true, mul: 1.3, cost: 7, desc: '攻擊 ×1.3，劍走流雲，掃過所有敵人，必定命中；比武時再 ×1.4' });
  set(find('lubu', '方天畫戟'), { aoe: true, mul: 1.4, cost: 9, desc: '攻擊 ×1.4，畫戟一掃，打中所有敵人；比武時再 ×1.5' }, ['qi']);

  // —— 7. 遭埋伏減半 ——
  const jj = find('qing', '警覺');
  if (jj) { set(jj, { fx70: { first: true }, desc: '蘇嵐一向比別人早一步察覺動靜。開打的第一回合，全隊都比敵人先出手' }); delete jj.fx; }
  const xg = find('zhongwan', '巡更'); fxSet(xg, null, ['ambush']); set(xg, { fx70: { rise: SK70.RISE }, desc: '全隊受到的傷害 -10%；打完仗時，倒下的隊友被鍾晚扶起來，生命回到三成' });
  const lr = find('moyu', '獵人之眼'); fxSet(lr, { crit: 0.05 }, ['ambush']); set(lr, { desc: '打倒妖物更容易掉食材、全隊會心率 +5%；山林開路：冒險隊成功率 +8%、搜刮 +25%、經驗 +20%' });
  const tx = find('shiguang', '千年同心'); fxSet(tx, { snack: 8 }, ['ambush']); set(tx, { desc: '跑堂時口才 +100；料理踢館掌勺評分 +10；全隊受到的傷害 -12%；每場戰鬥後回復全隊生命的 4%' });

  // —— 8. 比武受傷 -10% ——
  const qz = find('shenyan', '擒賊擒王'); fxSet(qz, null, ['duelDmg', 'duelWard']); set(qz, { fx70: { kingpin: SK70.KINGPIN }, desc: '先收拾嘍囉，再對付頭目。頭目戰中每打倒一個小兵，頭目下一次出手的力道 -30%' });
  const dh = find('hailao', '定海神樁'); fxSet(dh, null, ['duelWard']); set(dh, { desc: '移動省力 -12%、全隊會心 +8%；船老大領航：冒險隊成功率 +8%、搜刮 +30%' });

  // —— 10. 漁火謠 ——
  const yh = find('haire', '漁火謠');
  if (yh) set(yh, { show: Object.assign({}, yh.show || {}, { tip: 0.04 }), desc: '在表演台上唱東海的漁歌：同一層樓的客人等菜更有耐心，小費 +4%' });

  // —— 9. 少掌櫃 ——
  if (typeof PLAYER_SKILLS !== 'undefined') {
    const P = PLAYER_SKILLS;
    set(P.p_fry, { wk65: true, desc: '灶上的大火搬到陣前：術法 ×1.7，耗的真氣比別的招式少；被燒到的敵人會被弱化' });
    set(P.p_plaque, { plaque70: true, desc: '雲來子手札裡寫的待客之道：站櫃檯時口才 +40；全店經營經驗 +8%；少掌櫃站櫃檯的日子，每天多來幾組客人' });
    set(P.hammer, { sk69: { splash: 0.5 }, desc: '攻擊 ×1.75，擊碎敵人的防禦，震波還會打到旁邊的敵人；對石怪與機關再 ×1.35' });
    set(P.charm, { sk69: { fallWeak: 0.75 }, desc: '術法 ×1.25（對殭屍鬼魅再 ×1.4），並有機會定住敵人下回合無法行動；定不住頭目時，雷火也會讓牠下一次出手的力道 -25%' });
    set(P.ps_hailao, { sk69: { qiBack: 0.08 }, desc: '一記破浪重拳必中要害：攻擊 ×2.05（對野獸再 ×1.35、精靈水妖再 ×1.2）；打中後借浪頭的力回復一些真氣' });
  }
  // 技能圖示：fx70 的被動算「戰鬥」
  if (typeof SKI47 !== 'undefined' && SKI47.cats) {
    const c0 = SKI47.cats;
    SKI47.cats = function (s) { const l = c0.apply(this, arguments); return s && s.fx70 ? ['fight', ...l.filter(k => k !== 'fight')] : l; };
  }
})();

// ---------- 二、戰鬥 ----------
(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;

  // 警覺：第一回合全隊搶先
  const bo0 = E.buildOrder;
  if (bo0) E.buildOrder = function (b, r) {
    const L = bo0.apply(this, arguments), rr = r || E.run;
    if (!b || b.round !== 1) return L;
    const f = SK70.party(rr, 'first');
    if (!f || (typeof HP42 !== 'undefined' && rr.hp && HP42.down(rr, f.id))) return L;
    const me = L.filter(u => u.id && u.pin !== 'last'), rest = L.filter(u => !(u.id && u.pin !== 'last'));
    if (!b.first70) { b.first70 = true; E.log(`${State.name(f.id)}早一步察覺動靜，大家搶在敵人前面出手！`, 'good'); }
    return [...me, ...rest];
  };

  // 擒賊擒王：頭目戰中打倒小兵，頭目下一招變弱
  const ad0 = E.addDown;
  if (ad0) E.addDown = function (a) {
    const v = ad0.apply(this, arguments);
    const r = E.run, b = r && r.battle;
    if (b && b.boss && !r.over && b.hp > 0) {
      const k = SK70.party(r, 'kingpin');
      if (k && !(typeof HP42 !== 'undefined' && r.hp && HP42.down(r, k.id))) {
        b.weak = Math.min(b.weak || 1, k.v);
        E.log(`嘍囉一倒，${b.name}亂了陣腳，下一次出手的力道 -${Math.round((1 - k.v) * 100)}%。`, 'good');
      }
    }
    return v;
  };

  // 巡更：打完仗倒下的人站起來時生命比較多
  if (typeof HP42 !== 'undefined' && HP42.rise) {
    const ri0 = HP42.rise;
    HP42.rise = function (r) {
      const x = SK70.party(r, 'rise');
      if (!x || HP42.down(r, x.id)) return ri0.apply(this, arguments);
      const keep = HP42.RISE;
      HP42.RISE = Math.max(keep, x.v);
      try { return ri0.apply(this, arguments); } finally { HP42.RISE = keep; }
    };
  }
})();

// ---------- 三、經營：客似雲來 ----------
(function () {
  if (typeof Sim === 'undefined' || !Sim.init) return;
  const in0 = Sim.init;
  Sim.init = function () {
    const out = in0.apply(this, arguments);
    try {
      const d = this.desk, pid = d && (d.id || d.cid);
      const on = pid === 'player' && typeof Skills !== 'undefined' && Skills.learned('player').some(s => s.plaque70);
      if (on && !this.bq && Array.isArray(this.arrivals) && this.sampleArrival) {   // 包場那天不接散客，不加人
        const n = Math.max(1, Math.round((this.expected || 0) * SK70.PLAQUE));
        for (let i = 0; i < n; i++) this.arrivals.push({ t: this.sampleArrival(OPEN_MIN, CLOSE_MIN - 30) });
        this.arrivals.sort((a, b) => a.t - b.t);
        this.expected = (this.expected || 0) + n;
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v70 plaque', e); }
    return out;
  };
})();
