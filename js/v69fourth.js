// ============================================================
//  v69：每位夥伴都有第四招（依目前戰力調整強弱），拾光改成能打能補
//  ・原本就有四招的不動：呂布、阿蓮、白芷、慧明
//  ・第四招都是「升到某一級學會」（rk 'lv'），強的招等級晚一點、弱的早一點
//  ・戰力排名高的（瑤光、劍無歸、鍾晚、玄塵）只多一點自身能力；排名低的給比較有用的招式
//  ・採集系（青苗、阿牛、秋水、槐伯、孫婆婆）補戰鬥裡沒有人做的事，多半是「有機會」發生的奇效
//  ・被動效果寫在 fx69（只算學會的人自己，不和別人的同類效果疊算）
//      self 自身戰鬥能力倍率｜hpUp 自身生命上限｜rage 低血加攻｜psnP 打中有機會中毒｜echo 有機會追加一擊
//      drain 打中有機會替隊友回血｜snare 開場獸夾｜bossDmg 對頭目傷害｜puppet 開場傀儡擋傷｜hot 破防後全隊加傷
//      counter 被打中有機會反擊｜leech 傷害回自己的血｜qiStart 開場回氣｜feast 打倒敵人全隊回血
//      sweet 隊友危急時有機會馬上補血｜tea 每回合回一點血和氣｜lamp 隊友倒下時有機會喚醒
//  ・主動技能的新種類 type：critUp 全隊會心｜dodgeUp 全隊閃避｜rout 十面埋伏（削弱全體、打散蓄力）
//    攻擊招的附加效果寫在 sk69：net 群體定身機率｜exec 斬殺｜hits 多段｜drain 傷害分給隊友｜clean 回血時解除異狀
//  ・開場的獸夾擲骰時，頭目戰重播（v66）要用種子亂數，重看時誰踩中才會和實際打的一樣
//  （載入順序：排在 js/v68skill.js 後面）
// ============================================================

const SK69 = {
  BY: {},                                   // id → 第四招
  TYPES: { critUp: 1, dodgeUp: 1, rout: 1 },
  run() { return typeof Explore !== 'undefined' ? Explore.run : null; },
  hpOn(r) { return !!(r && r.hp && typeof HP42 !== 'undefined'); },
  alive(r) { return SK69.hpOn(r) ? HP42.alive(r) : (r ? r.party.slice() : []); },
  isDown(r, id) { return SK69.hpOn(r) && HP42.down(r, id); },
  ratio(r, id) { return SK69.hpOn(r) ? HP42.ratio(r, id) : (r ? r.pool / Math.max(1, r.pool0) : 1); },
  // 學會了第四招的被動效果：回傳 fx69[key]（沒有就 null）
  own(id, key) {
    if (!id || id === 'player' || typeof G === 'undefined' || !G || !G.companions || !G.companions[id]) return null;
    const s = SK69.BY[id];
    if (!s || !s.fx69 || s.fx69[key] == null) return null;
    const d = typeof CHAR_SKILLS !== 'undefined' && CHAR_SKILLS[id];
    if (!d || (d.max || 3) < d.skills.indexOf(s) + 1 || !Skills.ok(id, s)) return null;
    const v = typeof Soul !== 'undefined' && Soul.view ? Soul.view(id, s) : s;   // 魄練過的數值
    return v && v.fx69 && v.fx69[key] != null ? v.fx69[key] : s.fx69[key];
  },
  // 魄練：被動效果每級變強（機率類有上限）
  soulFx(x, k) {
    const o = {}, up = (v) => 1 + (v - 1) * k, cap = (v, c) => Math.min(c, v * k);
    for (const key in x) {
      const v = x[key];
      if (key === 'self') { o.self = {}; for (const t in v) o.self[t] = up(v[t]); }
      else if (key === 'hpUp' || key === 'bossDmg' || key === 'hot') o[key] = up(v);
      else if (key === 'rage') o.rage = { th: v.th, mul: up(v.mul) };
      else if (key === 'psnP') o.psnP = cap(v, 0.6);
      else if (key === 'echo' || key === 'counter') o[key] = Object.assign({}, v, { p: cap(v.p, 0.6) });
      else if (key === 'drain') o.drain = { p: cap(v.p, 0.6), k: v.k };
      else if (key === 'snare') o.snare = { p: cap(v.p, 0.7), boss: cap(v.boss, 0.3) };
      else if (key === 'sweet') o.sweet = { th: v.th, p: cap(v.p, 0.8) };
      else if (key === 'lamp') o.lamp = { p: cap(v.p, 0.9), pct: v.pct };
      else if (key === 'tea') o.tea = { hp: v.hp * k, qi: v.qi * k, clean: cap(v.clean, 0.5) };
      else if (key === 'qiStart') o.qiStart = cap(v, 0.5);
      else if (typeof v === 'number') o[key] = v * k;
      else o[key] = v;
    }
    return o;
  },
  // 這場戰鬥裡，有這個被動、而且還站著的隊員
  who(r, key) { return r ? r.party.filter(id => SK69.own(id, key) != null && !SK69.isDown(r, id)) : []; },
  heal(r, id, n) {
    n = Math.max(1, Math.round(n));
    if (SK69.hpOn(r)) { const g = HP42.healOne(r, id, n); if (g > 0) Explore.float(id, '+' + g, '#60ff80'); return g; }
    const g = Explore.heal(n); if (g > 0) Explore.float(id, '+' + g, '#60ff80'); return g;
  },
  mostHurt(r) { return SK69.hpOn(r) ? HP42.mostHurt(r) : (r ? r.party[0] : null); },
  foes(b) { return b ? [b, ...(Explore.liveAdds ? Explore.liveAdds(b) : [])].filter(x => x && x.hp > 0) : []; },
  critOn(b) { return b && b.crit69 ? b.crit69.amt : 0; },
  dodgeOn(b) { return b && b.dodge69 && b.round <= b.dodge69.until ? b.dodge69.amt : 0; },
};

// ---------- 一、技能資料 ----------
(function () {
  if (typeof CHAR_SKILLS === 'undefined') return;
  const add = (id, s) => {
    const d = CHAR_SKILLS[id];
    if (!d || !d.skills || d.skills.some(x => x && x.name === s.name)) return;
    Object.assign(s, { rk: 'lv', v69: true });
    if (!s.kind) s.kind = 'passive';
    d.skills.push(s);
    d.max = Math.max(d.max || (typeof SKILL_MAX !== 'undefined' ? SKILL_MAX : 3), d.skills.length);
    SK69.BY[id] = s;
  };
  // —— 戰力最強的四位：只多一點自身能力 ——
  add('yaoguang', { name: '星眸', lv: 70, fx69: { self: { per: 1.1 } }, desc: '看星象看久了，一眼就看得出破綻。瑤光自身的洞察 +10%' });
  add('yan', { name: '踏雪無痕', lv: 90, fx69: { self: { agi: 1.1 } }, desc: '腳步輕得踩在雪上都不留痕跡。劍無歸自身的矯健 +10%' });
  add('zhongwan', { name: '守更', lv: 114, fx69: { self: { def: 1.1 } }, desc: '每晚守更，守出一身硬骨頭。鍾晚自身的防禦 +10%' });
  add('xuan', { name: '步罡踏斗', lv: 40, fx69: { self: { spd: 1.1 } }, desc: '踩著七星的步法出手。玄塵自身的迅捷 +10%' });
  // —— 中上 ——
  add('hailao', { name: '壓艙酒', lv: 55, fx69: { rage: { th: 0.3, mul: 1.3 } }, desc: '喝一口壓艙酒，越挨打越兇。海老大生命不到三成時，攻擊 ×1.3' });
  add('jiu', { name: '狐火附骨', lv: 45, fx69: { psnP: 0.25 }, desc: '青丘狐火沾上身就甩不掉。胡九娘打中敵人時，有機會讓敵人中毒' });
  add('qing', { name: '劍隨身轉', lv: 35, fx69: { echo: { p: 0.2, mul: 0.6 } }, desc: '劍招收不住，常常順勢再補一劍。蘇嵐出手後，有機會再追加一次攻擊' });
  add('miao', { name: '寄生藤', lv: 28, fx69: { drain: { p: 0.25, k: 0.35 } }, desc: '藤蔓扎進敵人身上吸取生氣，分給傷得最重的隊友。青苗打中敵人時，有機會替那位隊友回復生命' });
  add('moyu', { name: '獸夾', lv: 38, fx69: { snare: { p: 0.3, boss: 0.12 } }, desc: '墨羽習慣先在路上埋好獸夾。戰鬥開始時，敵人有機會踩中獸夾，第一回合不能行動（頭目很少會中）' });
  // —— 中段 ——
  add('shenyan', { name: '追緝', lv: 40, fx69: { bossDmg: 1.1 }, desc: '盯上了就不放。沈硯對頭目的傷害 +10%' });   // v71：1.15 → 1.1
  add('xiefu', { name: '木甲傀儡', lv: 58, fx69: { puppet: 0.3 }, desc: '每場戰鬥開始時放出一具木甲傀儡，替全隊擋下開頭的一陣傷害，打壞為止' });
  add('tie', { name: '趁熱打鐵', lv: 40, fx69: { hot: 1.12 }, desc: '敵人的防禦被擊碎時，姜鐵兒喊大家趁熱打鐵，全隊的傷害 +12%' });
  add('aniu', { name: '牛脾氣', lv: 32, fx69: { counter: { p: 0.3, mul: 0.9 } }, desc: '挨了打就一定要還手。阿牛被打中時，有機會立刻反擊' });
  add('mo', { name: '點睛', kind: 'active', type: 'critUp', amt: 0.15, once: true, cost: 4, lv: 30, vfx: 'talisman', desc: '在大家的兵器上各點一筆墨。這場戰鬥全隊的會心率 +15%（每場一次）' });
  add('mohui', { name: '萬象照影', kind: 'active', type: 'mag', mul: 1.5, aoe: true, sure: true, cost: 7, lv: 98, vfx: 'mirror', desc: '術法 ×1.5，鏡光照遍所有敵人，必定命中' });
  add('guqu', { name: '十面埋伏', kind: 'active', type: 'rout', wk69: 0.75, cut69: 0.6, cost: 5, lv: 116, vfx: 'wave', desc: '琵琶聲裡藏著千軍萬馬的殺聲，所有敵人下一次出手的力道 -25%，頭目蓄的力也有機會被打散' });
  add('xueshou', { name: '以血養刀', lv: 68, fx69: { leech: 0.2 }, desc: '打出去的血氣會流回掌心。血手廚魔造成傷害時，會回復一些自己的生命' });
  add('shan', { name: '老當益壯', lv: 30, fx69: { hpUp: 1.2 }, desc: '走了三十年鏢，身子骨還是很硬朗。鐵山自身的生命上限 +20%' });
  // —— 戰力偏弱的：給比較有用的招 ——
  add('ruyan', { name: '開場白', lv: 40, fx69: { qiStart: 0.25 }, desc: '開打前先說一段開場白，聽得大家精神一振。每場戰鬥開始時，全隊真氣回復四分之一' });
  add('qiushui', { name: '拋網', kind: 'active', type: 'atk', mul: 1.0, aoe: true, cost: 6, lv: 40, vfx: 'wave', sk69: { net: { p: 0.35, boss: 0.12, text: '被漁網纏住了' } }, desc: '攻擊 ×1.0，一張大網撒向所有敵人，被網住的下回合不能行動（頭目很難網住）' });
  add('jinling', { name: '庖丁解牛', kind: 'active', type: 'atk', mul: 2.0, cost: 6, lv: 50, vfx: 'knife', sk69: { exec: { th: 0.3, mul: 2 } }, desc: '攻擊 ×2.0，順著筋骨下刀。敵人生命不到三成時，傷害再 ×2' });
  add('hongxiao', { name: '旋袖', kind: 'active', type: 'dodgeUp', amt: 0.15, turns: 3, once: true, cost: 5, lv: 42, vfx: 'aura', desc: '紅袖翻飛，擋住敵人的視線。之後三回合，全隊的閃避率 +15%（每場一次）' });
  add('aishan', { name: '烤全羊', lv: 45, fx69: { feast: 0.05 }, desc: '打倒一個敵人，就烤點肉分給大家。每打倒一個敵人，全隊回復一點生命' });
  add('xiaoqi', { name: '漫天花雨', kind: 'active', type: 'atk', mul: 2.8, sure: true, cost: 7, lv: 45, vfx: 'knife', sk69: { hits: 4 }, desc: '一口氣擲出四把飛刀，每把攻擊 ×0.7，隨機打向敵人，必定命中' });
  add('laohuai', { name: '放蜂', kind: 'active', type: 'atk', mul: 1.0, aoe: true, cost: 6, lv: 45, vfx: 'cloud', psn65: { k: 0.2 }, sk69: { net: { p: 0.15, boss: 0.04, text: '被蜂群叮得到處亂竄' } }, desc: '打開蜂箱放出一群蜜蜂，攻擊 ×1.0 打中所有敵人，被叮的會中毒，偶爾還會被叮得亂竄一回合' });
  add('tiangu', { name: '及時糖水', lv: 40, fx69: { sweet: { th: 0.3, p: 0.45 } }, desc: '看到有人快撐不住，甜姑會趕緊遞上一碗糖水。隊友生命不到三成時，甜姑有機會馬上替那位隊友回復生命，不必等到甜姑出手' });
  add('sunpo', { name: '陳年老茶', lv: 58, fx69: { tea: { hp: 0.03, qi: 0.04, clean: 0.15 } }, desc: '隨身帶著一壺陳年老茶。每回合結束時，全隊回復一點生命和真氣，偶爾還能解掉一個人身上的中毒或虛弱' });
  add('haire', { name: '歸航燈', lv: 95, fx69: { lamp: { p: 0.5, pct: 0.25 } }, desc: '像替夜裡的船點一盞燈。隊友倒下時，海若有機會馬上用歌聲把人喚回來，回復四分之一的生命（每場一次）' });
  // —— 拾光：能打能補的萬用型 ——
  add('shiguang', { name: '光陰似箭', kind: 'active', type: 'mag', mul: 2.2, sure: true, cost: 7, lv: 116, vfx: 'starfall', sk69: { drain: 0.35 }, desc: '術法 ×2.2，必定命中。打出去的時光會流回傷得最重的隊友身上，替那位隊友回復生命' });
  {
    const d = CHAR_SKILLS.shiguang, f = (n) => d && d.skills.find(x => x && x.name === n);
    const ls = f('流沙'); if (ls) { ls.mul = 1.6; ls.desc = '腳下的地變成流沙：術法 ×1.6，敵人下回合無法行動（頭目也比較容易陷住）'; }
    const zr = f('昨日重現'); if (zr) { zr.sk69 = { clean: true }; zr.desc = '把大家剛才受的傷換回「昨天的樣子」，全隊回復生命，身上的中毒、虛弱、封氣和魅惑也一起消失（每場一次）'; }
    const tx = f('千年同心'); if (tx) tx.desc = '跑堂時口才 +100；料理踢館掌勺評分 +10；全隊受到的傷害 -12%；遭到埋伏的機率減半';
  }
  if (typeof HP42 !== 'undefined' && HP42.DESC) HP42.DESC['昨日重現'] = CHAR_SKILLS.shiguang && (CHAR_SKILLS.shiguang.skills.find(x => x.name === '昨日重現') || {}).desc;
  // 屬性
  if (typeof EL56 !== 'undefined' && EL56.SKILL) Object.assign(EL56.SKILL, { 萬象照影: 'shui', 拋網: 'shui', 庖丁解牛: 'jin', 漫天花雨: 'wu', 放蜂: 'mu' });
  // 技能圖示：戰鬥用的被動算「戰鬥」
  if (typeof SKI47 !== 'undefined' && SKI47.cats) {
    const c0 = SKI47.cats;
    SKI47.cats = function (s) { const l = c0.apply(this, arguments); return s && s.fx69 ? ['fight', ...l.filter(k => k !== 'fight')] : l; };
  }
})();

// ---------- 二、自身能力、生命上限 ----------
(function () {
  if (typeof Martial !== 'undefined' && Martial.eff999) {
    const e0 = Martial.eff999;
    Martial.eff999 = function (id) {
      const o = e0.apply(this, arguments), m = SK69.own(id, 'self');
      if (m && o) for (const k in m) if (o[k] != null) o[k] = o[k] * m[k];
      return o;
    };
  }
  if (typeof HP48 !== 'undefined' && HP48.max) {
    const h0 = HP48.max;
    HP48.max = function (id) { const v = h0.apply(this, arguments), m = SK69.own(id, 'hpUp'); return m ? Math.round(v * m) : v; };
  }
})();

// ---------- 三、魄練：新種類怎麼變強 ----------
if (typeof Soul !== 'undefined' && Soul.scale) {
  const sc0 = Soul.scale;
  Soul.scale = function (s, L) {
    const o = sc0.apply(this, arguments), f = L - 1;
    if (s && s.fx69 && f > 0) o.fx69 = SK69.soulFx(s.fx69, 1 + (typeof SOUL !== 'undefined' ? SOUL.pas : 0.15) * f);
    if (!s || s.kind !== 'active' || !SK69.TYPES[s.type]) return o;
    if (s.type === 'critUp' || s.type === 'dodgeUp') o.amt = (s.amt || 0.15) + 0.02 * f;
    else if (s.type === 'rout') { o.wk69 = Math.max(0.6, (s.wk69 || 0.75) - 0.03 * f); o.cut69 = Math.min(0.9, (s.cut69 || 0.6) + 0.05 * f); }
    return o;
  };
  if (Soul.gainText) {
    const gt0 = Soul.gainText;
    Soul.gainText = function (s, L) {
      const f = L - 1;
      if (s && s.kind === 'active' && SK69.TYPES[s.type]) {
        if (s.type === 'critUp') return `會心率再 +${2 * f}%`;
        if (s.type === 'dodgeUp') return `閃避率再 +${2 * f}%`;
        if (s.type === 'rout') return `力道再 -${3 * f}%、更容易打散蓄力`;
      }
      return gt0.apply(this, arguments);
    };
  }
}

// ---------- 四、戰鬥 ----------
(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;
  SK69.q = null;   // 這次出手觸發的效果，出手完再一起處理

  // 會心、閃避：主動技能的加成
  if (E.fx) {
    const fx0 = E.fx;
    E.fx = function (key, r) {
      const v = fx0.apply(this, arguments);
      if (key !== 'crit') return v;
      const rr = r || E.run, add = SK69.critOn(rr && rr.battle);
      return add ? (v || 0) + add : v;
    };
  }
  if (E.dodgeOf) {
    const do0 = E.dodgeOf;
    E.dodgeOf = function (id) {
      const v = do0.apply(this, arguments), r = E.run, add = SK69.dodgeOn(r && r.battle);
      return add ? Math.min(Math.max(typeof DODGE_CAP !== 'undefined' ? DODGE_CAP : 0.4, v) + 0.05, v + add) : v;
    };
  }

  // 打中敵人：傷害加成，順便記下觸發的效果
  const boost = (raw, id, x, b, o) => {
    if (!id || (o && o.counter)) return raw;
    const r = E.run;
    let m = 1;
    const rg = SK69.own(id, 'rage'); if (rg && SK69.hpOn(r) && SK69.ratio(r, id) < rg.th) m *= rg.mul;
    const bd = SK69.own(id, 'bossDmg'); if (bd && x === b && b.boss) m *= bd;
    if (b && b.broken && b.hot69) m *= b.hot69;
    const q = SK69.q; if (q && q.exec && x.hpMax && x.hp / x.hpMax < q.exec.th) { m *= q.exec.mul; q.execHit = true; }
    return raw * m;
  };
  const after = (dmg, id, x, o) => {
    const q = SK69.q;
    if (!q || !id || id !== q.id || dmg <= 0 || (o && o.counter) || q.extra) return;
    q.hits.push({ x, dmg });
  };
  const he0 = E.hitEnemy;
  E.hitEnemy = function (raw, crit, id, o) {
    const r = E.run, b = r && r.battle;
    if (!b) return he0.apply(this, arguments);
    const a = Array.from(arguments); a[0] = boost(raw, id, b, b, o);
    const dmg = he0.apply(this, a);
    after(dmg, id, b, o);
    return dmg;
  };
  const ha0 = E.hitAdd;
  E.hitAdd = function (x, raw, crit, id, o) {
    const r = E.run, b = r && r.battle;
    if (!b) return ha0.apply(this, arguments);
    const a = Array.from(arguments); a[1] = boost(raw, id, x, b, o);
    const dmg = ha0.apply(this, a);
    after(dmg, id, x, o);
    return dmg;
  };

  // 出手後追加的一擊（追擊、多段）
  const extraHit = (id, x, raw, sure) => {
    const r = E.run, b = r.battle, q = SK69.q;
    if (q) q.extra = true;
    try {
      if (x === b) return E.hitEnemy(raw, false, id, { sure: !!sure });
      const d = E.hitAdd(x, raw, false, id, {});
      if (x.hp <= 0) E.addDown(x);
      return d;
    } finally { if (q) q.extra = false; }
  };
  const pickFoe = (b) => { const l = SK69.foes(b); return l.length ? U.pick(l) : null; };

  // 出手完：處理這次觸發的被動和招式附加效果
  const settle = (id, plan, info) => {
    const r = E.run, b = r && r.battle, q = SK69.q;
    if (!b || r.over || !q) return;
    const name = State.name(id), s = plan && plan.kind === 'skill' ? plan.skill : null, x69 = (s && s.sk69) || {};
    const hits = q.hits;
    // 多段：剩下的飛刀
    if (x69.hits > 1 && hits.length) {
      const per = (s.type === 'mag' ? E.mag(id) : E.atk(id)) * (s.mul / x69.hits), out = [];
      for (let k = 1; k < x69.hits; k++) {
        const t = pickFoe(b); if (!t) break;
        const d = extraHit(id, t, per, s.sure);
        out.push(d < 0 ? `${t.name}閃開` : `${t.name} ${d}`);
        if (b.hp <= 0) break;
      }
      if (out.length) E.log(`又有 ${out.length} 把飛刀射中：${out.join('、')}。`, 'skill');
    }
    if (q.execHit) E.log(`${name}的刀順著筋骨切進要害，這一刀格外深！`, 'skill');
    // 群體定身機率（拋網、放蜂）
    if (x69.net && hits.length) {
      const got = [];
      for (const t of SK69.foes(b)) {
        if (!hits.some(h => h.x === t)) continue;
        if (t === b) {
          if (E.stunImmune && E.stunImmune(b)) continue;
          const p = b.boss ? x69.net.boss * (typeof Res65 !== 'undefined' ? Res65.stunK(b) : 1) : x69.net.p;
          if (Math.random() < p && (b.boss || typeof Res65 === 'undefined' || Res65.stunOk(b))) { b.stun = true; if (b.boss) b.stunImm = Infinity; got.push(b.name); E.emit('stun', {}); }
        } else if (Math.random() < x69.net.p && (typeof Res65 === 'undefined' || Res65.stunOk(t))) { t.stun = true; got.push(t.name); E.emit('stun', { add: true }); }
      }
      if (got.length) E.log(`${got.join('、')}${x69.net.text || '被纏住了'}，下回合不能行動！`, 'good');
    }
    // v70：群體招順便敲碎主將的防禦（隕鐵開天錘）
    if (x69.breakMain && hits.some(h => h.x === b) && b.hp > 0 && !b.broken) {
      b.broken = true; b.brokenAt = b.round; E.emit('break', {});
      const t = b.d && b.d.mechInfo && b.d.mechInfo.brk ? b.d.mechInfo.brk.replace(/^，/, '') : b.mech === 'armor' ? '熔岩甲殼被敲碎了' : b.mech === 'plate' ? '銅甲被拆了下來' : `${b.name}的防禦被擊碎了`;
      E.log(`${t}！`, 'good');
    }
    // v70：震波打到旁邊的敵人（開山破甲錘）
    if (x69.splash && hits.length) {
      const per = (s.type === 'mag' ? E.mag(id) : E.atk(id)) * (s.mul || 1) * x69.splash, out = [];
      for (const t of SK69.foes(b)) { if (hits.some(h => h.x === t)) continue; const d = extraHit(id, t, per, false); out.push(d < 0 ? `${t.name}閃開` : `${t.name} ${d}`); if (b.hp <= 0) break; }
      if (out.length) E.log(`震波掃到旁邊：${out.join('、')}。`, 'skill');
    }
    // v70：定不住頭目時讓牠下一招變弱（五雷定身符）
    if (x69.fallWeak && hits.some(h => h.x === b) && b.boss && !b.stun && b.hp > 0 && !(b.weak > 0 && b.weak <= x69.fallWeak)) {
      b.weak = Math.min(b.weak || 1, x69.fallWeak);
      E.log(`雷火震得${b.name}手腳發麻，下一次出手的力道 -${Math.round((1 - x69.fallWeak) * 100)}%。`, 'good');
    }
    // v70：打中後回氣（破浪豪拳）
    if (x69.qiBack && hits.length && E.qiAdd && E.qiMax) {
      const g = E.qiAdd(id, Math.round(E.qiMax(id, r) * x69.qiBack), r);
      if (g > 0) E.float(id, '+' + g, '#80c0ff');
    }
    // 招式附帶：把傷害分給傷得最重的隊友
    if (x69.drain && hits.length) {
      const t = SK69.mostHurt(r), tot = hits.reduce((a, h) => a + h.dmg, 0);
      if (t && SK69.ratio(r, t) < 1) { const g = SK69.heal(r, t, tot * x69.drain); if (g > 0) E.log(`流回來的時光落在${State.name(t)}身上，生命 +${g}。`, 'good'); }
    }
    // 招式附帶：解除異狀
    if (x69.clean) {
      const had = (typeof Brew !== 'undefined' && Brew.hasAny(b, ['poison', 'weak', 'seal'])) || Object.keys(b.charm || {}).length > 0;
      if (typeof Brew !== 'undefined') Brew.cure(b, ['poison', 'weak', 'seal']);
      b.charm = {};
      if (had) E.log('大家身上的異狀也跟著回到了沒發生之前。', 'good');
    }
    if (!hits.length || b.hp <= 0 && !E.liveAdds(b).length) return;
    // —— 學會的人自己的被動 ——
    const ps = SK69.own(id, 'psnP');
    if (ps && typeof Res65 !== 'undefined') {
      const tg = hits.map(h => h.x).filter((x, i, a) => x.hp > 0 && a.indexOf(x) === i && Math.random() < ps);
      if (tg.length) Res65.afterSkill({ type: 'mag', psn65: { k: 0.25 } }, tg, id);
    }
    const dr = SK69.own(id, 'drain');
    if (dr && Math.random() < dr.p) {
      const t = SK69.mostHurt(r), tot = hits.reduce((a, h) => a + h.dmg, 0);
      if (t && SK69.ratio(r, t) < 1) { const g = SK69.heal(r, t, tot * dr.k); if (g > 0) E.log(`${name}的藤蔓吸了敵人的生氣，分給${State.name(t)}，生命 +${g}。`, 'good'); }
    }
    const lc = SK69.own(id, 'leech');
    if (lc && SK69.ratio(r, id) < 1) {
      const tot = hits.reduce((a, h) => a + h.dmg, 0), g = SK69.heal(r, id, tot * lc);
      if (g > 0) E.log(`血氣流回${name}的掌心，生命 +${g}。`, 'good');
    }
    const ec = SK69.own(id, 'echo');
    if (ec && Math.random() < ec.p) {
      const last = hits[hits.length - 1].x, t = last && last.hp > 0 ? last : pickFoe(b);
      if (t) { const d = extraHit(id, t, E.atk(id) * ec.mul, false); E.log(d < 0 ? `${name}順勢再補一劍，被${t.name}閃開了。` : `${name}劍隨身轉，順勢再補一劍，${t.name}受到 ${d} 點傷害！`, 'skill'); }
    }
  };

  // 出手：新種類的主動技能
  const doType = (id, plan) => {
    const r = E.run, b = r.battle, s = plan.skill, name = State.name(id);
    const qc = E.qiCost ? E.qiCost(s) : 0;
    if (qc) { E.qiAdd(id, -qc, r); E.float(id, '-' + qc, '#80b0ff'); }
    if (s.once) b.used[id + ':' + s.name] = true;
    if (s.type === 'critUp') {
      E.cast(id, s, ['party']);
      b.crit69 = { amt: s.amt || 0.15, name: s.name };
      E.emit('buff', { id });
      E.log(`${name}使出「${s.name}」，大家的兵器上都多了一筆墨，這場戰鬥更容易打出會心一擊！`, 'good');
    } else if (s.type === 'dodgeUp') {
      E.cast(id, s, ['party']);
      b.dodge69 = { amt: s.amt || 0.15, until: b.round + (s.turns || 3) - 1, name: s.name };
      E.emit('buff', { id });
      E.log(`${name}使出「${s.name}」，紅袖翻飛，之後三回合大家更容易閃開攻擊。`, 'good');
    } else if (s.type === 'rout') {
      E.cast(id, s, SK69.foes(b));
      const w = s.wk69 || 0.75;
      if (b.hp > 0) b.weak = Math.min(b.weak || 1, w);
      for (const a of E.liveAdds(b)) a.wk69 = Math.min(a.wk69 || 1, w);
      let note = '';
      if (b.boss && b.charging && b.hp > 0) {
        b.stunTried = true;
        if (Math.random() < (s.cut69 || 0.6)) { b.charging = false; note = `，${b.name}蓄起的力量被殺聲打散了`; }
        else note = `，可是${b.name}還穩穩地蓄著力`;
      }
      E.emit('buff', { id });
      E.log(`${name}彈起「${s.name}」，殺聲四起，敵人下一次出手的力道 -${Math.round((1 - w) * 100)}%${note}！`, 'good');
    }
    return { crit: false };
  };

  const md0 = E.memberDo;
  E.memberDo = function (id, plan) {
    const s = plan && plan.kind === 'skill' ? plan.skill : null;
    if (s && SK69.TYPES[s.type]) return doType(id, plan);
    const r = E.run, b = r && r.battle;
    if (!b || !plan || (plan.kind !== 'attack' && plan.kind !== 'skill')) return md0.apply(this, arguments);
    const keep = SK69.q;
    SK69.q = { id, hits: [], exec: s && s.sk69 && s.sk69.exec ? s.sk69.exec : null };
    let args = arguments;
    // 多段：第一把照一般招式打，剩下的出手完再丟
    if (s && s.sk69 && s.sk69.hits > 1) { const one = Object.assign({}, s, { mul: s.mul / s.sk69.hits }); args = [id, Object.assign({}, plan, { skill: one })]; }
    let info;
    try {
      info = md0.apply(this, args);
      settle(id, plan, info);
    } finally { SK69.q = keep; }
    SK69.flush(r);
    if (info && b.hp <= 0) info.ko = true;
    return info;
  };

  // 敵人出手前後：反擊、及時糖水、木甲傀儡、十面埋伏
  const snapHP = (r) => { const o = {}; if (SK69.hpOn(r)) for (const id of r.party) o[id] = r.hp[id]; return o; };
  const react = (r, b, foe, before) => {
    if (!b || r.over || !SK69.hpOn(r)) return;
    // 牛脾氣：被打中有機會反擊
    for (const id of SK69.who(r, 'counter')) {
      if (!(r.hp[id] < (before[id] || 0)) || !(foe && foe.hp > 0)) continue;
      const c = SK69.own(id, 'counter');
      if (Math.random() >= c.p) continue;
      const d = foe === b ? E.hitEnemy(E.atk(id) * c.mul, false, id, { counter: true }) : E.hitAdd(foe, E.atk(id) * c.mul, false, id, { counter: true });
      if (d >= 0) { E.floatEnemy && foe === b && E.floatEnemy(d + '', '#ffe080'); E.log(`${State.name(id)}脾氣上來，掄起拳頭還手，${foe.name}受到 ${d} 點傷害！`, 'skill'); }
      if (foe !== b && foe.hp <= 0) E.addDown(foe);
    }
    // 及時糖水：隊友危急時有機會馬上補一碗（每回合一次）
    for (const id of SK69.who(r, 'sweet')) {
      const c = SK69.own(id, 'sweet');
      if (b.sweet69 === b.round) break;
      const low = SK69.alive(r).filter(t => SK69.ratio(r, t) < c.th).sort((p, q) => SK69.ratio(r, p) - SK69.ratio(r, q))[0];
      if (!low || Math.random() >= c.p) continue;
      b.sweet69 = b.round;
      const at = G.companions[id].attr || {};
      const g = SK69.heal(r, low, (18 + (at.cook || 0) * 0.5) * (typeof HP42 !== 'undefined' ? HP42.ONE : 1.3));
      if (g > 0) E.log(`${State.name(id)}趕緊遞上一碗糖水，${State.name(low)}生命 +${g}。`, 'good');
    }
  };
  const em0 = E.enemyMain;
  if (em0) E.enemyMain = function () {
    const r = E.run, b = r && r.battle, before = snapHP(r);
    const v = em0.apply(this, arguments);
    react(r, b, b, before);
    SK69.flush(r);
    return v;
  };
  const aa0 = E.addAttack;
  if (aa0) E.addAttack = function (a) {
    const r = E.run, b = r && r.battle, before = snapHP(r);
    let v;
    if (a && a.wk69 && a.wk69 < 1 && !a.stun) {   // 十面埋伏：這一次出手變弱
      const w = a.wk69, m0 = E.mitigate;
      a.wk69 = null;
      E.mitigate = function () { return m0.apply(this, arguments) * w; };
      try { v = aa0.apply(this, arguments); } finally { E.mitigate = m0; }
    } else v = aa0.apply(this, arguments);
    react(r, b, a, before);
    SK69.flush(r);
    return v;
  };

  // 木甲傀儡：替全隊擋傷害，打壞為止
  const mi0 = E.mitigate;
  if (mi0) E.mitigate = function (dmg, b) {
    let v = mi0.apply(this, arguments);
    const p = b && b.pup69;
    if (p) { p.last = 0; p.lastNote = null; }
    if (p && p.hp > 0 && v > 0) {
      const cut = Math.min(p.hp, v * 0.7);   // 傀儡擋得住大半，剩下的照樣打到人
      p.hp -= cut; v -= cut; p.last = cut;
      if (p.hp <= 0.5) { p.hp = 0; p.lastNote = `${State.name(p.by)}的木甲傀儡被打散了。`; (SK69.notes = SK69.notes || []).push(p.lastNote); }
    }
    return v;
  };
  // 這一下被閃開了：傷害是先算好才挑人、判定閃避的，傀儡剛才替這一下擋掉的要還回去
  const dg0 = E.dodged;
  if (dg0) E.dodged = function () {
    const out = dg0.apply(this, arguments);
    const b = E.run && E.run.battle, p = b && b.pup69;
    if (out && p && p.last > 0) {
      p.hp += p.last;
      if (p.lastNote && SK69.notes) { const i = SK69.notes.lastIndexOf(p.lastNote); if (i >= 0) SK69.notes.splice(i, 1); }
    }
    if (p) { p.last = 0; p.lastNote = null; }
    return out;
  };

  // 開打：獸夾、開場白、木甲傀儡、趁熱打鐵（startBattle 排出手順序之前會呼叫 passiveAuras）
  SK69.open = function (b) {
    const r = E.run;
    if (!b || !r || r.over || r.battle !== b || b.open69) return;
    b.open69 = true;
    // 獸夾
    const sn = SK69.who(r, 'snare')[0];
    if (sn && !r.arena) {
      const c = SK69.own(sn, 'snare'), got = [];
      if (b.boss) { if (Math.random() < c.boss * (typeof Res65 !== 'undefined' ? Res65.stunK(b) : 1)) { b.stun = true; got.push(b.name); } }
      else if (Math.random() < c.p && (typeof Res65 === 'undefined' || Res65.stunOk(b))) { b.stun = true; got.push(b.name); }
      for (const a of E.liveAdds(b)) if (Math.random() < c.p && (typeof Res65 === 'undefined' || Res65.stunOk(a))) { a.stun = true; got.push(a.name); }
      if (got.length) E.log(`${got.join('、')}一腳踩中${State.name(sn)}埋好的獸夾，第一回合動不了！`, 'good');
    }
    // 開場白
    const ry = SK69.who(r, 'qiStart')[0];
    if (ry && E.qiAdd && E.qiMax) {
      const k = SK69.own(ry, 'qiStart');
      let tot = 0;
      for (const t of SK69.alive(r)) tot += E.qiAdd(t, Math.round(E.qiMax(t, r) * k), r) || 0;
      if (tot > 0) E.log(`${State.name(ry)}先說了一段開場白，大家精神一振，全隊真氣回復 ${tot}。`, 'good');
    }
    // 木甲傀儡
    const pu = SK69.who(r, 'puppet')[0];
    if (pu) {
      const k = SK69.own(pu, 'puppet'), mx = SK69.hpOn(r) ? (r.hpMax[pu] || 0) : (typeof HP48 !== 'undefined' ? HP48.max(pu) : 100);
      b.pup69 = { by: pu, hp: Math.max(1, Math.round(mx * k)) };
      E.log(`${State.name(pu)}放出一具木甲傀儡，擋在大家前面。`, 'good');
    }
    // 趁熱打鐵
    const tb = SK69.who(r, 'hot')[0];
    if (tb) { b.hot69 = SK69.own(tb, 'hot'); b.hot69by = tb; }
  };
  const pa0 = E.passiveAuras;
  E.passiveAuras = function (b) {
    // 獸夾要擲骰，是戰鬥邏輯。頭目戰重播（v66）把 passiveAuras 當成畫面（RP66.vis），裡面的 Math.random 不會錄下來，
    // 同一場重播每次誰踩中都不一樣。開場這一段把 vis 暫時歸零，錄的時候和播的時候都用種子亂數
    const R = typeof RP66 !== 'undefined' ? RP66 : null, vis = R ? R.vis : 0;
    if (R) R.vis = 0;
    try { SK69.open(b); } catch (e) { if (typeof console !== 'undefined') console.warn('v69 open', e); } finally { if (R) R.vis = vis; }
    return pa0 ? pa0.apply(this, arguments) : undefined;
  };

  // 隊友倒下：歸航燈
  if (typeof HP42 !== 'undefined' && HP42.knock) {
    const kn0 = HP42.knock;
    HP42.knock = function (r, id, quiet) {
      const was = HP42.down(r, id);
      const v = kn0.apply(this, arguments);
      const b = r && r.battle;
      if (!was && b && !r.over && HP42.down(r, id)) (r.lamp69 = r.lamp69 || []).push(id);
      return v;
    };
  }
  // 倒下的人要不要喚回來、傀儡打壞的提示
  SK69.flush = function (r) {
    const b = r && r.battle;
    if (SK69.notes && SK69.notes.length) { const n = SK69.notes; SK69.notes = []; if (b) for (const t of n) E.log(t, 'dim'); }
    if (!r || !r.lamp69 || !r.lamp69.length) return;
    const q = r.lamp69; r.lamp69 = [];
    if (!b || r.over || b.lamp69 || !SK69.hpOn(r)) return;
    if (typeof HP42.flush === 'function') HP42.flush(r);
    for (const t of q) {
      if (!HP42.down(r, t)) continue;
      const hz = SK69.who(r, 'lamp').find(x => x !== t);
      if (!hz) break;
      const c = SK69.own(hz, 'lamp');
      b.lamp69 = true;   // 每場一次（不管成不成）
      if (Math.random() >= c.p) break;
      const n = HP42.revive(r, t, c.pct);
      if (n > 0) E.log(`${State.name(hz)}唱起歸航的歌，${State.name(t)}聽見歌聲，又站了起來（生命 ${n}）！`, 'good');
      break;
    }
  };

  // 打倒敵人：烤全羊
  const ad0 = E.addDown;
  if (ad0) E.addDown = function (a) {
    const v = ad0.apply(this, arguments);
    SK69.onKill(a);
    return v;
  };
  SK69.onKill = function (x) {
    const r = E.run, b = r && r.battle;
    if (!b || r.over || !x || x.feast69) return;
    x.feast69 = true;
    const ai = SK69.who(r, 'feast')[0];
    if (!ai || !SK69.hpOn(r)) return;
    const k = SK69.own(ai, 'feast');
    const got = SK69.alive(r).map(t => ({ id: t, n: HP42.healOne(r, t, Math.round((r.hpMax[t] || 0) * k)) }));
    HP42.floats(got);
    if (got.some(g => g.n > 0)) E.log(`${State.name(ai)}烤了點肉分給大家，${HP42.healText(got)}。`, 'good');
  };
  if (E.win) {
    const w0 = E.win;
    E.win = function () {
      const r = E.run, b = r && r.battle;
      // 主將倒下也算打倒一個敵人（探索途中生命會帶到下一場）
      if (b && b.hp <= 0) SK69.onKill(b);
      return w0.apply(this, arguments);
    };
  }

  // 每回合結束：陳年老茶
  const re0 = E.roundEnd;
  E.roundEnd = function () {
    const r = E.run, b = r && r.battle;
    if (b && !r.over && b.hp > 0 && SK69.hpOn(r)) {
      const sp = SK69.who(r, 'tea')[0];
      if (sp) {
        const c = SK69.own(sp, 'tea'), nm = State.name(sp);
        const got = SK69.alive(r).map(t => ({ id: t, n: HP42.healOne(r, t, Math.round((r.hpMax[t] || 0) * c.hp)) }));
        HP42.floats(got);
        let qi = 0;
        if (E.qiAdd && E.qiMax) for (const t of SK69.alive(r)) qi += E.qiAdd(t, Math.round(E.qiMax(t, r) * c.qi), r) || 0;
        const parts = [];
        if (got.some(g => g.n > 0)) parts.push(HP42.healText(got));
        if (qi > 0) parts.push(`真氣共回復 ${qi}`);
        let cured = '';
        if (typeof Brew !== 'undefined' && b.mst && Math.random() < c.clean) {
          const t = SK69.alive(r).find(t => b.mst[t] && (b.mst[t].poison > 0 || b.mst[t].weak > 0));
          if (t) { b.mst[t].poison = 0; b.mst[t].weak = 0; cured = `，${State.name(t)}身上的毒和虛弱也退了`; }
        }
        if (cured || ((parts.length) && !b.tea69)) { b.tea69 = true; E.log(`大家喝了${nm}的陳年老茶，${parts.join('，') || '精神好了一些'}${cured}。`, 'good'); }
      }
    }
    const v = re0.apply(this, arguments);
    SK69.flush(r);
    return v;
  };

  // 戰鬥畫面：還在作用的效果
  const ph0 = E.partyHTML;
  if (ph0) E.partyHTML = function (r) {
    const h = ph0.apply(this, arguments), b = r && r.battle;
    if (!b || r.over) return h;
    const parts = [];
    if (b.crit69) parts.push(`${b.crit69.name}（會心 +${Math.round(b.crit69.amt * 100)}%）`);
    if (SK69.dodgeOn(b)) parts.push(`${b.dodge69.name}（剩 ${b.dodge69.until - b.round + 1} 回合）`);
    if (b.pup69 && b.pup69.hp > 0) parts.push('木甲傀儡擋在前面');
    if (b.hot69 && b.broken) parts.push('趁熱打鐵');
    return parts.length ? h + `<div class="ex-st ex-st68">${parts.join('・')}</div>` : h;
  };
})();

// ---------- 五、自動戰鬥 ----------
if (typeof autoPlan === 'function') {
  const ap0 = autoPlan;
  const hard = (b, r) => !!(b.boss || b.elite || r.arena || (Explore.liveAdds && Explore.liveAdds(b).length >= 2));
  autoPlan = function (id, b, r) {
    const plan = ap0.apply(this, arguments);
    if (!b || !r || r.over || !plan) return plan;
    if (typeof Brew !== 'undefined') { const m = Brew.stOf(b, id); if (m && m.seal > 0) return plan; }
    const qiNow = Explore.qiLeft ? Explore.qiLeft(id, r) : 999;
    // 庖丁解牛：要打的敵人快倒了，就換這一刀
    if (plan.kind === 'attack' || (plan.kind === 'skill' && plan.skill && (plan.skill.type === 'atk' || plan.skill.type === 'mag') && !(b.charging && (plan.skill.stun || plan.skill.interrupt || plan.skill.weak)))) {
      const ex = Skills.actives(id).find(s => s.sk69 && s.sk69.exec && qiNow >= (Explore.qiCost ? Explore.qiCost(s) : 0));
      const t = ex && Explore.target ? Explore.target(b) : null;
      if (ex && t && t.hpMax && t.hp / t.hpMax < ex.sk69.exec.th) return { kind: 'skill', skill: ex };
    }
    const mine = Skills.actives(id).filter(s => SK69.TYPES[s.type] && (!s.once || !b.used[id + ':' + s.name]) && qiNow >= (Explore.qiCost ? Explore.qiCost(s) : 0));
    if (!mine.length) return plan;
    const pick = (t) => mine.find(s => s.type === t);
    const P = plan.kind === 'potion' ? POTIONS[plan.potion] : null;
    const busy = (plan.kind === 'skill' && plan.skill && (plan.skill.type === 'revive' || plan.skill.type === 'heal' || plan.skill.type === 'guard' || plan.skill.type === 'cover' || plan.skill.type === 'cleanse')) || (P && (P.revive || P.reviveAll || P.heal || P.cure));
    if (busy) return plan;
    // 十面埋伏：頭目蓄力時先打散；小兵多的時候先壓一壓
    const rt = pick('rout');
    if (rt && b.charging && b.boss && !b.stunTried) return { kind: 'skill', skill: rt };
    if (b.charging && plan.kind === 'skill' && plan.skill && (plan.skill.stun || plan.skill.interrupt || plan.skill.weak)) return plan;
    if (rt && b.charging && !(b.weak < 1)) return { kind: 'skill', skill: rt };
    // 旋袖：硬仗開頭或敵人蓄力時
    const dg = pick('dodgeUp');
    if (dg && !SK69.dodgeOn(b) && hard(b, r) && (b.round <= 2 || b.charging)) return { kind: 'skill', skill: dg };
    // 點睛：硬仗一開始就點
    const cu = pick('critUp');
    if (cu && !b.crit69 && hard(b, r) && b.round <= 3) return { kind: 'skill', skill: cu };
    if (rt && Explore.liveAdds(b).length >= 2 && b.round <= 2 && plan.kind !== 'skill') return { kind: 'skill', skill: rt };
    if (plan.kind === 'defend' && rt && !(b.weak < 1)) return { kind: 'skill', skill: rt };
    return plan;
  };
}
