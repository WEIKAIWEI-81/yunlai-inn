// ============================================================
//  v44：全角色定位平衡、冒險隊專長系統、全夥伴好感 90 主角親傳技能欄、
//       出門體力與菜單防呆提示
//  （載入順序：排在 index.html 最後，接在 v42skill / v43ui 之後）
// ============================================================

(function () {
  // ==========================================================
  //  一、全角色定位與技能強化（涵蓋掌廚/跑堂/掌櫃/採集/田園/冒險隊/戰鬥/表演/特殊）
  // ==========================================================
  function patchSkill(id, name, patch) {
    const d = typeof CHAR_SKILLS !== 'undefined' && CHAR_SKILLS[id];
    if (!d || !Array.isArray(d.skills)) return;
    const s = d.skills.find(x => x && x.name === name);
    if (s) Object.assign(s, patch);
  }

  // 1. 掌廚 & 踢館定位強化
  patchSkill('xueshou', '血煞護體', {
    biz: { job: 'cook', attr: { cook: 7 } },
    duelCook: { n: 12, cat: '炒菜' },
    desc: '掌勺時廚藝 +70；料理踢館做炒菜時評分 +12；全隊受到的傷害 -8%、比武受傷害再 -10%',
  });
  patchSkill('tiangu', '甜言蜜語', {
    duelCook: { n: 14, cat: '甜品' },
    desc: '跑堂時口才 +100；料理踢館做甜品時評分 +14',
  });

  // 2. 跑堂 & 清掃 & 田園奇遇強化
  patchSkill('xiaoqi', '頂碗', {
    biz: { job: 'waiter', attr: { speed: 6 } },
    desc: '台上頂碗吞火讓同一層客人更有耐心；改派跑堂時身法 +60，端盤穩若平地',
  });
  patchSkill('aniu', '扛把子', {
    biz: { job: 'cleaner', attr: { str: 6 }, gather: 0.3 },
    delve: { loot: 0.25 },
    desc: '清掃時體魄 +60；外出採集帶回 +30% 食材；隨冒險隊出征時全隊搜刮 +25%',
  });
  patchSkill('laohuai', '老樹結果', {
    farmOddity: 0.04,
    delve: { loot: 0.15 },
    desc: '每次收成 +1；老農識土，田園奇遇機率大幅提升；隨冒險隊出征時搜刮 +15%',
  });
  patchSkill('qiushui', '撒網', {
    delve: { loot: 0.20 },
    desc: '外出採集帶回食材 +15%（魚蝦蟹再 +50%）；隨冒險隊出征時搜刮 +20%',
  });
  patchSkill('mo', '文曲星照', {
    intelBonus: true,
    desc: '站櫃檯時口才再 +60、全店經營經驗再 +8%；白墨顧櫃檯時，每月自動多探聽一層踢館情報',
  });

  // 3. 冒險隊 (Delve) 專屬隊長定位
  patchSkill('shan', '腳力', {
    delve: { odds: 0.12, costMul: 0.80 },
    desc: '移動消耗體力 -15%；老鏢師帶隊：冒險隊成功率 +12%、隊伍體力消耗 -20%',
  });
  patchSkill('shenyan', '捕快直覺', {
    delve: { odds: 0.08, curio: 0.08, moneyMul: 1.4 },
    desc: '遭埋伏機率減半、戰利品銅錢 ×1.5；帶隊巡山：冒險隊成功率 +8%、銅錢 ×1.4、古玩機率提升',
  });
  patchSkill('hailao', '定海神樁', {
    delve: { odds: 0.08, loot: 0.30 },
    desc: '移動省力 -12%、全隊會心 +8%、比武減傷 -10%；船老大領航：冒險隊成功率 +8%、搜刮 +30%',
  });
  patchSkill('moyu', '獵人之眼', {
    delve: { odds: 0.08, loot: 0.25, expMul: 1.2 },
    desc: '打倒妖物更易掉食材、遭埋伏 -40%；山林開路：冒險隊成功率 +8%、搜刮 +25%、經驗 +20%',
  });
  patchSkill('tie', '礦脈直覺', {
    delve: { loot: 0.20, curio: 0.05 },
    desc: '挖到的石材 ×1.5；尋礦老手：冒險隊搜刮 +20%、古玩機率提升',
  });

  // 4. 各類型戰鬥專攻差異化（破甲/必中/對海淵/對機關/表演增傷）
  patchSkill('tie', '破甲錘', {
    vs: { stone: 1.35 },
    desc: '攻擊 ×1.4，擊碎敵人防禦；對石怪與機關再 ×1.35',
  });
  patchSkill('tie', '隕鐵開天錘', {
    vs: { stone: 1.35 },
    desc: '攻擊 ×1.9，擊碎敵人防禦；對石怪與機關再 ×1.35',
  });
  patchSkill('xiefu', '蒸汽過載', {
    vs: { stone: 1.35 },
    desc: '攻擊 ×1.8，擊碎敵人防禦；對石怪與機關再 ×1.35',
  });
  patchSkill('hailao', '左右開弓', {
    vs: { beast: 1.3, spirit: 1.2 },
    desc: '雙拳如槳不停歇：攻擊 ×2.0 必中；對野獸再 ×1.3、對精靈水妖再 ×1.2',
  });
  patchSkill('hailao', '翻江倒海', {
    vs: { beast: 1.25, spirit: 1.2 },
    desc: '一拳掀起浪頭掃過全場：攻擊 ×1.35；對野獸再 ×1.25、對精靈水妖再 ×1.2',
  });
  patchSkill('jiu', '狐火', {
    pierce: true,
    desc: '青丘真火無視敵方防禦：術法 ×2.4',
  });
  patchSkill('qing', '青嵐劍訣', {
    sure: true,
    desc: '攻擊 ×1.7，必定命中且必定會心（專剋高閃避妖物）',
  });
  patchSkill('hongxiao', '劍器舞', {
    amt: 0.15,   // 出手加成看的是 amt（原本寫成 buff: 1.15，沒有被讀到）
    desc: '紅袖翻飛振奮士氣：這場戰鬥全隊出手 +15%（每場一次）',
  });

  // ==========================================================
  //  二、冒險隊 (Delve) 與白墨情報、田園奇遇掛鉤
  // ==========================================================
  if (typeof Delve !== 'undefined') {
    const delveSum = (ids) => {
      const acc = { odds: 0, loot: 0, curio: 0, costMul: 1, moneyMul: 1, expMul: 1 };
      const all = [...ids, 'player']; // 主角被動也能支援冒險隊指揮！
      for (const id of all) {
        if (!G || !G.companions || !G.companions[id]) continue;
        for (const s of Skills.learned(id)) {
          if (!s.delve) continue;
          if (s.delve.odds) acc.odds += s.delve.odds;
          if (s.delve.loot) acc.loot += s.delve.loot;
          if (s.delve.curio) acc.curio += s.delve.curio;
          if (s.delve.costMul) acc.costMul = Math.min(acc.costMul, s.delve.costMul);
          if (s.delve.moneyMul) acc.moneyMul = Math.max(acc.moneyMul, s.delve.moneyMul);
          if (s.delve.expMul) acc.expMul = Math.max(acc.expMul, s.delve.expMul);
        }
      }
      return acc;
    };
    Delve.skillBonus = delveSum;

    const od0 = Delve.odds;
    Delve.odds = function (area, fi, ids) {
      const p0 = od0.apply(this, arguments);
      const b = delveSum(ids || []);
      return U.clamp(p0 + b.odds, 0.05, 0.98);
    };

    const co0 = Delve.cost;
    Delve.cost = function (area, fi, ids) {
      const c = co0.call(this, area, fi);
      if (!ids || !ids.length) return c;
      return Math.max(8, Math.round(c * delveSum(ids).costMul));
    };

    const rv0 = Delve.resolve;
    Delve.resolve = function (t) {
      const out = rv0.apply(this, arguments);
      if (!out || !t || !t.ids) return out;
      const b = delveSum(t.ids);
      const A = DUNGEONS[t.area], f = A && A.floors[t.fi];
      if (!f) return out;
      const extras = [];
      if (out.res !== 'fail' && b.loot > 0) {
        const extraGot = {};
        Delve.scavenge(f, Math.min(0.6, b.loot), 1, extraGot);
        const ks = Object.keys(extraGot);
        if (ks.length) extras.push('專長加碼：' + ks.map(k => k === '文' ? `${extraGot[k]} 文` : `${k}×${extraGot[k]}`).join('、'));
      }
      if (out.res === 'win' && b.curio > 0 && typeof AREA_CURIO !== 'undefined' && AREA_CURIO[t.area] && Math.random() < b.curio) {
        const cid = U.pick(AREA_CURIO[t.area]);
        extras.push(`順手尋獲古玩「${State.addCurio(cid)}」`);
      }
      if (out.res !== 'fail' && b.moneyMul > 1) {
        const bonusM = Math.round(U.randInt(40, 90) * lvPow(f.lv || 1) * (b.moneyMul - 1));
        if (bonusM > 0) { G.money += bonusM; extras.push(`額外賞金 ${bonusM} 文`); }
      }
      if (out.res !== 'fail' && b.expMul > 1) {
        const bonusE = Math.round((8 + 5 * lvPow(f.lv || 1)) * 0.4 * (b.expMul - 1));
        if (bonusE > 0) { for (const id of t.ids) if (G.companions[id]) State.gainExp(id, bonusE); extras.push(`額外經驗 +${bonusE}`); }
      }
      if (b.costMul < 1) {
        const refund = Math.round(co0.call(Delve, t.area, t.fi) * (1 - b.costMul));
        for (const id of t.ids) if (G.companions[id]) G.companions[id].stamina = Math.min(State.maxSta(id), G.companions[id].stamina + refund);
      }
      if (extras.length) out.text += `（${extras.join('；')}）`;
      return out;
    };
  }

  // 白墨顧櫃檯時自動加一層踢館情報
  if (typeof Duel !== 'undefined' && Duel.intel) {
    const in0 = Duel.intel;
    Duel.intel = function () {
      let lv = in0.apply(this, arguments);
      if (G && G.companions) {
        const hasMoIntel = G.companions.mo && G.companions.mo.job === 'desk' && Skills.learned('mo').some(s => s.intelBonus);
        const hasPlayerIntel = Skills.learned('player').some(s => s.intelBonus);
        if (hasMoIntel || hasPlayerIntel) lv = Math.min(2, lv + 1);
      }
      return lv;
    };
  }

  // ==========================================================
  //  三、主角技能欄大改版：每位夥伴好感 90 皆可學習 1 個專屬技能（32 位 + 拾光）
  // ==========================================================
  if (typeof PLAYER_SKILLS !== 'undefined') {
    const aff90 = (id) => SKQ.aff(id, 90);
    // 少掌櫃自學技能用的小工具
    const P44 = globalThis.P44 = {
      // 條件達成過一次就記住（踢館紀錄每年重算、事件旗標跨周目會清掉）
      latch(flag, test) {
        if (typeof G === 'undefined' || !G || !G.dungeon || !G.dungeon.flags) return false;
        if (G.dungeon.flags[flag]) return true;
        let ok = false; try { ok = !!test(); } catch (e) { ok = false; }
        if (ok) G.dungeon.flags[flag] = true;
        return ok;
      },
      duelWins() { if (typeof G === 'undefined' || !G || !G.duelResults) return 0; let n = 0; for (let m = 1; m <= 12; m++) if (G.duelResults[m] === 'win') n++; return n; },
      taughtN() { let n = 0; for (const k in PLAYER_SKILLS) { const s = PLAYER_SKILLS[k]; if (s && s.mate && !s.self) { try { if (Skills.pCan(k)) n++; } catch (e) { } } } return n; },
      feastMul() { let n = 0; try { n = P44.taughtN(); } catch (e) { } return Math.round((1.5 + 0.03 * n) * 100) / 100; },
    };
    // 全部 38 招（2 天生 + 3 自學 + 32 夥伴好感 90 + 1 隱藏夥伴拾光好感 90）
    const ALL_PSK = {
      // —— 天生基礎技能（Lv1 預設持有） ——
      camp:        { name: '野炊', kind: 'active', lv: 1, role: '特殊', type: 'heal', base: 14, k: 'cook', mul: 0.3, once: true, all: true, vfx: 'soup', desc: '就地煮一鍋熱湯，全隊回復生命（每場一次）' },
      biz:         { name: '生意經', kind: 'passive', lv: 1, role: '掌櫃', bizExp: { self: 0.5, all: 0.1 }, desc: '自己的經營經驗 +50%、全店 +10%' },

      // —— 少掌櫃自己的八招（不必靠誰教）——
      // 設計：倍率比親傳技能低，各有一個親傳技能沒有的用處；最後一招隨學到的親傳技能變強
      // 升級五招：Lv10、30、60、90、110（三主動、兩被動）
      p_knife:     { name: '菜刀快斬', kind: 'active', lv: 10, role: '戰鬥', self: true, src: '升級', type: 'atk', mul: 1.4, interrupt: 0.5, cost: 5, vfx: 'slash',
        desc: '切菜練出來的快刀：攻擊 ×1.4；頭目蓄力時出刀，有機會把牠蓄的力打散' },
      p_eye:       { name: '掌櫃眼力', kind: 'passive', lv: 30, role: '特殊', self: true, src: '升級',
        fx: { crit: 0.06, money: 1.2 },
        desc: '櫃檯站久了，看人看貨都準：全隊會心率 +6%、戰利品銅錢 ×1.2' },
      p_fry:       { name: '猛火快炒', kind: 'active', lv: 60, role: '戰鬥', self: true, src: '升級', type: 'mag', mul: 1.7, cost: 5, vfx: 'wokfire',
        desc: '灶上的大火搬到陣前：術法 ×1.7，耗的真氣比別的招式少' },
      p_calm:      { name: '當家底氣', kind: 'passive', lv: 90, role: '冒險隊', self: true, src: '升級',
        fx: { potMore: 1 },
        desc: '當家久了，再亂也穩得住：頭目戰和比武可以多用 1 次藥品' },
      p_feast:     { name: '百味歸一', kind: 'active', lv: 110, role: '戰鬥', self: true, src: '升級', type: 'mag', cost: 8, vfx: 'wokfire',
        get mul() { return P44.feastMul(); },
        get desc() { return `把學來的本事融成一招：術法 ×1.5，每學會一招夥伴親傳的技能再 +0.03（現在 ×${P44.feastMul().toFixed(2)}）`; } },
      // 主線「雲來舊事」讀到雲來子的手札
      p_plaque:    { name: '客似雲來', kind: 'passive', lv: 1, role: '掌櫃', self: true, src: '主線',
        req: () => P44.latch('pskPlaque', () => typeof Story !== 'undefined' && !!Story.f('sgCellar')), reqText: '主線「雲來舊事」途中',
        biz: { job: 'desk', attr: { charm: 4 } }, bizExp: { all: 0.08 },
        desc: '雲來子手札裡寫的待客之道：站櫃檯時口才 +40；全店經營經驗 +8%' },
      // 探索：狐林溪谷遇見隱士
      p_grill:     { name: '溪谷烤魚', kind: 'active', lv: 1, role: '特殊', self: true, src: '探索', type: 'heal', one: true, base: 26, k: 'cook', mul: 0.4, cost: 6, vfx: 'soup',
        req: () => P44.latch('pskGrill', () => !!(G.dungeon && G.dungeon.flags && G.dungeon.flags.ev_f_hermit)), reqText: '探索時遇見一位會烤魚的老人',
        desc: '照隱士的手法烤一條魚，讓一名隊友回復生命（一場可以用好幾次）' },
      // 事件：踢館贏三場（比武、料理都算）
      p_read:      { name: '見招拆招', kind: 'active', lv: 1, role: '戰鬥', self: true, src: '踢館', type: 'atk', mul: 1.2, sure: true, weak: 0.7, cost: 5, vfx: 'slash',
        req: () => P44.latch('pskRead', () => P44.duelWins() >= 3), reqText: '踢館贏 3 場',
        desc: '跟上門踢館的人過招學來的：攻擊 ×1.2，必定命中，敵人下一招的力道 -30%' },

      // —— 32 位夥伴好感 90 親傳技能（與角色定位緊密相扣） ——
      wokguard:    { name: '鐵鍋護身', kind: 'active', lv: 1, rk: 'aff', mate: 'lian', role: '戰鬥', type: 'guard', gW: [0.6, 0.55], cost: 4, vfx: 'wok',
        req: aff90('lian'), reqText: '阿蓮好感 90（阿蓮教你拿大鐵鍋擋招）',
        desc: '敵人蓄力時舉起大鐵鍋護在身前：受到傷害 -40%（堅守 -45%），並趁勢反擊' },
      qinglan:     { name: '青嵐劍訣', kind: 'active', lv: 1, rk: 'aff', mate: 'qing', role: '戰鬥', type: 'atk', mul: 1.85, crit: true, sure: true, cost: 6, vfx: 'slash',
        req: () => !!(G.dungeon.flags.qingSkill || aff90('qing')()), reqText: '蘇嵐好感 90（或蘇嵐離店時留下劍訣）',
        desc: '蘇嵐親授的清風劍路：攻擊 ×1.85，必定命中且必定會心' },
      thrift:      { name: '算盤妙算', kind: 'passive', lv: 1, rk: 'aff', mate: 'mo', role: '掌櫃',
        req: aff90('mo'), reqText: '白墨好感 90（白墨教你讀書人的理帳法子）',
        biz: { job: 'desk', attr: { charm: 8 } }, bizExp: { all: 0.12 }, intelBonus: true,
        desc: '站櫃檯時口才 +80；全店經營經驗 +12%；每月自動多探聽一層踢館情報' },
      ps_miao:     { name: '草木長青', kind: 'passive', lv: 1, rk: 'aff', mate: 'miao', role: '田園',
        req: aff90('miao'), reqText: '青苗好感 90（青苗教你聽懂草木吐息）',
        biz: { farm: 0.25 }, fx: { herb: true }, farmOddity: 0.02,
        desc: '田園作物成長 +25%、奇遇機率提升；夜間探索採集食材量增加' },
      iron:        { name: '鐵布衫', kind: 'passive', lv: 1, rk: 'aff', mate: 'shan', role: '冒險隊',
        req: aff90('shan'), reqText: '鐵山好感 90（老鏢師傳你走鏢橫練功夫）',
        fx: { ward: { all: 0.9 } }, delve: { odds: 0.08, costMul: 0.85 },
        desc: '全隊受到的傷害 -10%；冒險隊成功率 +8%、體力消耗 -15%' },
      ps_jiu:      { name: '青丘狐火', kind: 'active', lv: 1, rk: 'aff', mate: 'jiu', role: '戰鬥', type: 'mag', mul: 2.35, pierce: true, cost: 8, vfx: 'foxfire',
        req: aff90('jiu'), reqText: '胡九娘好感 90（九娘指點一縷青丘真火）',
        desc: '燃起一簇青色狐火穿透硬甲：術法 ×2.35，無視敵方防禦' },
      hammer:      { name: '開山破甲錘', kind: 'active', lv: 1, rk: 'aff', mate: 'tie', role: '戰鬥', type: 'atk', mul: 1.75, broken: true, vs: { stone: 1.35 }, cost: 6, vfx: 'hammer',
        req: aff90('tie'), reqText: '姜鐵兒好感 90（鐵兒替你打了一柄順手重錘）',
        desc: '攻擊 ×1.75，擊碎敵人的防禦；對石怪與機關再 ×1.35' },
      charm:       { name: '五雷定身符', kind: 'active', lv: 1, rk: 'aff', mate: 'xuan', role: '戰鬥', type: 'mag', mul: 1.25, vs: { undead: 1.4, spirit: 1.4 }, stun: true, bossStun: 0.7, stunText: '被五雷符定在原地', stunFail: '震開了符咒', cost: 6, vfx: 'talisman',
        req: aff90('xuan'), reqText: '玄塵好感 90（小道士教你畫鎮邪定身符）',
        desc: '術法 ×1.25（對殭屍鬼魅再 ×1.4），並有機會定住敵人下回合無法行動' },
      ps_jinling:  { name: '金鼎刀法', kind: 'passive', lv: 1, rk: 'aff', mate: 'jinling', role: '掌廚',
        req: aff90('jinling'), reqText: '金鈴好感 90（金鈴不再藏私，傾囊相授刀工）',
        biz: { job: 'cook', attr: { cook: 8, speed: 4 } }, duelCook: { n: 12 },
        desc: '掌勺時廚藝 +80、身法 +40；料理踢館掌勺評分 +12' },
      fortune:     { name: '捕快慧眼', kind: 'passive', lv: 1, rk: 'aff', mate: 'shenyan', role: '特殊',
        req: aff90('shenyan'), reqText: '沈硯好感 90（沈硯教你查案看人的本事）',
        fx: { money: 1.4, treasure: 1.25, ambush: 0.5 }, delve: { curio: 0.05 },
        desc: '戰利品銅錢 ×1.4、尋寶 ×1.25、遭埋伏機率減半；冒險隊古玩率提升' },
      ps_ruyan:    { name: '驚堂說書', kind: 'passive', lv: 1, rk: 'aff', mate: 'ruyan', role: '表演',
        req: aff90('ruyan'), reqText: '柳如煙好感 90（如煙教你留客說書的門道）',
        biz: { job: 'desk', attr: { charm: 7 } }, bizExp: { all: 0.08 }, showBill: 0.05,
        desc: '站櫃檯時口才 +70；全店經營經驗 +8%；客棧營業菜錢額外 +5%' },
      wokfire:     { name: '駝鈴烈火炒', kind: 'active', lv: 1, rk: 'aff', mate: 'aishan', role: '戰鬥', type: 'mag', mul: 1.55, converge: 2.3, aoe: true, cost: 8, vfx: 'wokfire',
        req: aff90('aishan'), reqText: '艾山好感 90（艾山教你大漠猛火翻鍋的手法）',
        desc: '烈油猛火橫掃全場：術法 ×1.55 打中所有敵人；只剩一名敵人時匯聚為 ×2.3' },
      yansword:    { name: '劍氣縱橫', kind: 'active', lv: 1, rk: 'aff', mate: 'yan', role: '戰鬥', type: 'atk', mul: 1.65, converge: 2.25, aoe: true, qi: true, cost: 8, vfx: 'swords',
        req: () => !!(aff90('yan')() || (G.family && G.family.yan)), reqText: '燕無歸好感 90（或拜燕無歸為師）',
        desc: '燕無歸親傳劍氣：攻擊 ×1.65 橫掃所有敵人（單敵時 ×2.25）；必中且不受反震' },
      ps_xiefu:    { name: '偃甲火候', kind: 'passive', lv: 1, rk: 'aff', mate: 'xiefu', role: '掌廚',
        req: aff90('xiefu'), reqText: '謝夫好感 90（謝夫把機關控火的秘訣刻進玉簡給你）',
        biz: { job: 'cook', attr: { cook: 10, speed: 6 } }, delve: { loot: 0.20 },
        desc: '掌勺時廚藝 +100、身法 +60；冒險隊搜刮與礦產收穫 +20%' },
      ring:        { name: '無雙戰意', kind: 'passive', lv: 1, rk: 'aff', mate: 'lubu', role: '跑堂',
        req: aff90('lubu'), reqText: '呂布好感 90（溫侯見你順眼，傳你一身戰意與腳步）',
        biz: { job: 'waiter', attr: { speed: 9 } }, fx: { duelDmg: 1.18, crit: 0.08 },
        desc: '跑堂時身法 +90；比武時全隊傷害 +18%；全隊會心率 +8%' },
      ps_yaoguang: { name: '星輝垂護', kind: 'passive', lv: 1, rk: 'aff', mate: 'yaoguang', role: '戰鬥',
        req: aff90('yaoguang'), reqText: '瑤光好感 90（星宮謫仙以星光替你護身）',
        fx: { ward: { all: 0.88 } }, expMul: 1.15,
        desc: '全隊受到的傷害 -12%；夜間探索獲得經驗 +15%' },
      ps_baizhi:   { name: '杏林妙手', kind: 'passive', lv: 1, rk: 'aff', mate: 'baizhi', role: '田園',
        req: aff90('baizhi'), reqText: '白芷好感 90（白芷教你認草煉藥的功夫）',
        fx: { potion: 1.35, snack: 4 }, biz: { herbGrow: 0.30 },
        desc: '戰鬥用藥回復量 +35%、戰後全隊回生命 2%；田園藥材成長 +30%' },
      sharp:       { name: '獵鷹眼力', kind: 'passive', lv: 1, rk: 'aff', mate: 'moyu', role: '採集',
        req: aff90('moyu'), reqText: '墨羽好感 90（獵戶教你辨蹤看破綻的眼力）',
        fx: { crit: 0.14 }, biz: { gather: 0.20 }, delve: { loot: 0.20 },
        desc: '全隊會心率 +14%；外出採集與冒險隊帶回食材 +20%' },
      walker:      { name: '鐵肩挑山', kind: 'passive', lv: 1, rk: 'aff', mate: 'aniu', role: '採集',
        req: aff90('aniu'), reqText: '阿牛好感 90（阿牛教你省力挑擔走山路的訣竅）',
        fx: { moveLess: 0.85 }, biz: { job: 'cleaner', attr: { str: 6 }, gather: 0.25 }, delve: { loot: 0.20 },
        desc: '移動消耗體力 -15%；清掃體魄 +60；外出採集 +25%、冒險隊搜刮 +20%' },
      ps_sunpo:    { name: '老茶醒神', kind: 'passive', lv: 1, rk: 'aff', mate: 'sunpo', role: '田園',
        req: aff90('sunpo'), reqText: '孫婆婆好感 90（婆婆傳你四十年炒茶心法）',
        biz: { teaExtra: 1, herbExtra: 1 }, bizExp: { all: 0.10 }, duelCook: { n: 15, cat: '茶酒' },
        desc: '田園茶葉與藥材每次收成 +1；料理踢館茶酒類評分 +15；全店經營經驗 +10%' },
      ps_haire:    { name: '潮聲長明', kind: 'active', lv: 1, rk: 'aff', mate: 'haire', role: '表演', type: 'heal', base: 26, k: 'charm', mul: 0.45, once: true, all: true, vfx: 'wave',
        req: aff90('haire'), reqText: '海若好感 90（守燈人教你一段安神漁歌）',
        desc: '借東海漁歌潮聲撫慰傷疲：全隊回復大量生命（每場一次）' },
      ps_mohui:    { name: '鏡照破綻', kind: 'active', lv: 1, rk: 'aff', mate: 'mohui', role: '戰鬥', type: 'mag', mul: 2.25, sure: true, pierce: true, cost: 7, vfx: 'mirror',
        req: aff90('mohui'), reqText: '莫回好感 90（莫回教你從鏡影裡看穿虛實）',
        desc: '照見對手破綻：術法 ×2.25，必定命中且無視防禦' },
      ps_tiangu:   { name: '蜜語迎客', kind: 'passive', lv: 1, rk: 'aff', mate: 'tiangu', role: '跑堂',
        req: aff90('tiangu'), reqText: '甜姑好感 90（甜姑教你哄客人笑開懷的本事）',
        biz: { job: 'waiter', attr: { charm: 8, speed: 5 } }, duelCook: { n: 12, cat: '甜品' },
        desc: '跑堂時口才 +80、身法 +50；料理踢館做甜品評分 +12' },
      ps_hailao:   { name: '破浪豪拳', kind: 'active', lv: 1, rk: 'aff', mate: 'hailao', role: '戰鬥', type: 'atk', mul: 2.05, sure: true, vs: { beast: 1.35, spirit: 1.2 }, cost: 7, vfx: 'fist',
        req: aff90('hailao'), reqText: '海老大好感 90（船老大教你壓艙穩馬步的重拳）',
        desc: '一記破浪重拳必中要害：攻擊 ×2.05（對野獸再 ×1.35、精靈水妖再 ×1.2）' },
      ps_zhongwan: { name: '止水鐘意', kind: 'active', lv: 1, rk: 'aff', mate: 'zhongwan', role: '戰鬥', type: 'mag', mul: 1.55, stun: true, bossStun: 1.25, stunText: '被鐘聲震住身形', stunFail: '硬扛住了鐘聲', cost: 8, vfx: 'bell',
        req: aff90('zhongwan'), reqText: '鍾晚好感 90（守鐘人指點你凝時一響）',
        desc: '鐘聲餘韻凝住敵手：術法 ×1.55，定住敵人下回合無法行動（對頭目亦容易生效）' },
      ps_guqu:     { name: '九霄破陣曲', kind: 'active', lv: 1, rk: 'aff', mate: 'guqu', role: '表演', type: 'buff', amt: 0.20, once: true, cost: 5, vfx: 'aura',
        req: aff90('guqu'), reqText: '顧曲好感 90（樂師教你以曲入戰的鼓氣法）',
        desc: '琴韻激昂如千軍馳騁：本場戰鬥全隊傷害 +20%（每場一次）' },
      ps_hongxiao: { name: '紅袖添香', kind: 'passive', lv: 1, rk: 'aff', mate: 'hongxiao', role: '表演',
        req: aff90('hongxiao'), reqText: '紅綃好感 90（紅綃教你登台帶動氣氛的訣竅）',
        showTip: 0.10, fx: { crit: 0.08 },
        desc: '營業全店小費 +10%；全隊會心率 +8%' },
      ps_xiaoqi:   { name: '飛碗雜耍', kind: 'passive', lv: 1, rk: 'aff', mate: 'xiaoqi', role: '跑堂',
        req: aff90('xiaoqi'), reqText: '陸小七好感 90（小七教你閃身接盤的靈巧步法）',
        biz: { job: 'waiter', attr: { speed: 7 } }, fx: { moveLess: 0.90 }, dodgeBonus: 0.06,
        desc: '跑堂時身法 +70；全隊戰鬥閃避率 +6%；移動消耗體力 -10%' },
      ps_qiushui:  { name: '撒網尋鮮', kind: 'passive', lv: 1, rk: 'aff', mate: 'qiushui', role: '採集',
        req: aff90('qiushui'), reqText: '秋水好感 90（秋水教你識水色撒網的門道）',
        biz: { fishy: 0.4, safe: 1 }, delve: { loot: 0.20 },
        desc: '外出採集魚蝦蟹 +40% 且不會受傷而歸；冒險隊搜刮 +20%' },
      ps_laohuai:  { name: '老農識土', kind: 'passive', lv: 1, rk: 'aff', mate: 'laohuai', role: '田園',
        req: aff90('laohuai'), reqText: '槐伯好感 90（槐伯把幾十年種田看土的經驗教給你）',
        biz: { yieldExtra: 1 }, farmOddity: 0.04,
        desc: '田園每次收成 +1；田園奇遇機率加倍（更容易翻出古玩與藏寶圖）' },
      rouse:       { name: '醒神禪湯', kind: 'active', lv: 1, rk: 'aff', mate: 'huiming', role: '戰鬥', type: 'revive', pct: 0.7, pctFix: true, once: true, cost: 4, vfx: 'soup',
        req: aff90('huiming'), reqText: '慧明禪師好感 90（禪師把醒神禪湯的方子傳給你）',
        desc: '扶起倒下的隊友並灌下醒神禪湯，生命回到七成（每場一次）' },
      thunder:     { name: '血煞魔焰掌', kind: 'active', lv: 1, rk: 'aff', mate: 'xueshou', role: '戰鬥', type: 'atk', mul: 2.35, broken: true, duelMul: 1.25, cost: 8, vfx: 'crimson',
        req: aff90('xueshou'), reqText: '血手廚魔好感 90（廚魔見你火候夠了，傳你一記赤焰掌）',
        desc: '掌帶紅麴烈焰震碎護甲：攻擊 ×2.35 並擊碎敵方防禦（比武時再 ×1.25）' },
      ps_shiguang: { name: '拾光同行', kind: 'passive', lv: 1, rk: 'aff', mate: 'shiguang', role: '特殊', hidden: true,
        req: aff90('shiguang'), reqText: '拾光好感 90（沙漏之外的默契）',
        fx: { ward: { all: 0.90 } }, duelCook: { n: 10 }, bizExp: { all: 0.15 },
        desc: '全隊受到的傷害 -10%；料理踢館掌勺評分 +10；全店經營經驗 +15%' },
    };

    // 這一版以前的存檔：當時照舊規則已經學會的技能繼續能用（新開的遊戲不適用）
    const OLD44 = {
      wokguard: (g, lv) => lv >= 16, walker: (g, lv) => lv >= 16, thrift: (g, lv) => lv >= 27, sharp: (g, lv) => lv >= 32,
      iron: (g, lv) => lv >= 42, thunder: (g, lv) => lv >= 47, fortune: (g, lv) => lv >= 53, wokfire: (g, lv) => lv >= 68,
      charm: (g, lv) => lv >= 22 && !!(g.companions.xuan && g.companions.xuan.bonds >= 1),
      hammer: (g, lv) => lv >= 27 && !!(g.companions.tie && g.companions.tie.bonds >= 1),
      qinglan: (g) => !!((g.dungeon && g.dungeon.flags && g.dungeon.flags.qingSkill) || (g.companions.qing && g.companions.qing.bonds >= 3)),
      ring: () => { try { return Skills.arenaWins() >= 1; } catch (e) { return false; } },
    };
    const keep44 = (k) => {
      if (typeof G === 'undefined' || !G || !G.companions || !G.companions.player) return false;
      if (!G.v44) {
        const lv = G.companions.player.lv || 1, L = [];
        for (const o in OLD44) { try { if (OLD44[o](G, lv)) L.push(o); } catch (e) { } }
        G.pskKeep = L; G.v44 = 1;
      }
      return !!(G.pskKeep && G.pskKeep.includes(k));
    };
    if (typeof State !== 'undefined' && State.newGame) {
      const ng44 = State.newGame;
      State.newGame = function () { const g = ng44.apply(this, arguments); if (g) g.v44 = 1; return g; };
    }
    for (const k in ALL_PSK) {
      if (OLD44[k] && ALL_PSK[k].req) { const rq = ALL_PSK[k].req; ALL_PSK[k].req = () => keep44(k) || !!rq(); }
      PLAYER_SKILLS[k] = ALL_PSK[k];
      if (typeof HP42 !== 'undefined' && HP42.markHeal) HP42.markHeal(PLAYER_SKILLS[k]);
    }
    if (typeof PLAYER_FREE_AUTO !== 'undefined') {
      PLAYER_FREE_AUTO.length = 0;
      PLAYER_FREE_AUTO.push('rouse', 'iron', 'ps_yaoguang', 'wokguard', 'p_calm', 'sharp', 'ps_baizhi', 'p_eye', 'walker', 'fortune', 'thrift', 'ring', 'ps_jinling', 'p_feast', 'p_fry', 'p_knife', 'p_read', 'p_grill', 'p_plaque');
    }
  }

  // 讓主角新被動效果真實掛鉤到各系統（閃避、探索經驗、田園奇遇、營業菜錢/小費、採集、收成）
  if (typeof Explore !== 'undefined') {
    if (Explore.dodgeOf) {
      const dg0 = Explore.dodgeOf;
      Explore.dodgeOf = function () {
        let v = dg0.apply(this, arguments);
        if (G && G.companions && G.companions.player) {
          for (const s of Skills.learned('player')) if (s.dodgeBonus) v += s.dodgeBonus;
        }
        return v;
      };
    }
    if (Explore.giveExp) {
      const ge0 = Explore.giveExp;
      Explore.giveExp = function (n) {
        const a = [].slice.call(arguments);
        if (n > 0 && G && G.companions && G.companions.player) {
          let mul = 1;
          for (const s of Skills.learned('player')) if (s.expMul) mul = Math.max(mul, s.expMul);
          if (mul > 1) a[0] = Math.round(n * mul);
        }
        return ge0.apply(this, a);
      };
    }
  }

  if (typeof Sim !== 'undefined' && Sim.init) {
    const si0 = Sim.init;
    Sim.init = function () {
      const out = si0.apply(this, arguments);
      if (G && G.companions && G.companions.player) {
        for (const s of Skills.learned('player')) {
          if (s.showBill) { this.showBill1 = (this.showBill1 || 0) + s.showBill; this.showBill2 = (this.showBill2 || 0) + s.showBill; }
          if (s.showTip) { this.perfTip1 = (this.perfTip1 || 0) + s.showTip; this.perfTip2 = (this.perfTip2 || 0) + s.showTip; }
        }
      }
      return out;
    };
  }

  // 田園收成：支援主角與槐伯的額外收成與奇遇機率
  if (typeof State !== 'undefined' && State.harvest) {
    const hv0 = State.harvest;
    State.harvest = function (idx) {
      const plot = G && G.farm && G.farm[idx];
      const crop = plot && plot.crop && CROPS[plot.crop];
      const out = hv0.apply(this, arguments);
      if (!out || !crop) return out;
      let extra = 0;
      for (const s of Skills.learned('player')) {
        if (s.biz && s.biz.yieldExtra) extra += s.biz.yieldExtra;
        if (s.biz && s.biz.teaExtra && crop.item === 'tea') extra += s.biz.teaExtra;
        if (s.biz && s.biz.herbExtra && crop.herb) extra += s.biz.herbExtra;
      }
      if (extra > 0 && crop.item) {
        G.stock[crop.item] = (G.stock[crop.item] || 0) + extra;
      }
      // 額外田園奇遇判定（槐伯 / 主角老農識土 / 草木長青）
      if (typeof Oddity !== 'undefined' && Oddity.find && !String(out).includes('奇遇')) {
        let pOdd = 0;
        for (const id of State.joined()) {
          if (!State.available(id)) continue;
          for (const s of Skills.learned(id)) if (s.farmOddity) pOdd += s.farmOddity;
        }
        if (pOdd > 0 && Math.random() < Math.min(0.18, pOdd)) {
          return `${out}　✦ 奇遇：${Oddity.find()}`;
        }
      }
      return out;
    };
  }

  // 好感跨過 90 時自動檢查並通知主角習得該夥伴的親傳技能
  if (typeof Skills !== 'undefined' && Skills.sweep) {
    const sw0 = Skills.sweep;
    Skills.sweep = function () {
      const out = sw0.apply(this, arguments);
      try {
        if (G && typeof PLAYER_SKILLS !== 'undefined') {
          const first44 = !G.pskillSeen;   // 舊存檔第一次進來：已經會的不必再通知一輪
          G.pskillSeen = G.pskillSeen || {};
          for (const k in PLAYER_SKILLS) {
            if (k === 'camp' || k === 'biz') continue;
            if (Skills.pCan(k) && !G.pskillSeen[k]) {
              G.pskillSeen[k] = true;
              if (first44) continue;
              const s = PLAYER_SKILLS[k];
              out.push({ id: 'player', s });
              if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) {
                const who = s.mate && COMPANIONS[s.mate] ? `（${COMPANIONS[s.mate].name}親傳）` : '';
                Journal.add('✨', `${State.name('player')}領悟新技能「${s.name}」${who}`);
              }
            }
          }
        }
      } catch (e) { }
      return out;
    };
  }

  // ==========================================================
  //  四、防呆提示與介面升級（33 招主角技能欄 + 低體力警示 + 單灶台快手菜提示）
  // ==========================================================
  if (typeof Explore !== 'undefined') {
    // 非無頭模式下，主角體力歸零時阻止誤入祕境
    const bg0 = Explore.begin;
    Explore.begin = function (areaId, mates, to) {
      if (!Explore.headless && G && G.companions && G.companions.player && G.companions.player.stamina <= 0) {
        if (typeof UI !== 'undefined' && UI.toast) UI.toast('少掌櫃的體力已經用完，先休息一晚再出門。', 'bad');
        return false;
      }
      return bg0.apply(this, arguments);
    };
  }

  if (typeof window !== 'undefined') window.addEventListener('load', () => setTimeout(() => {
    if (typeof UI === 'undefined') return;

    // 1. 升級主角技能欄 UI（支援分類篩選 + 顯示全部夥伴好感 90 學習進度 + 頭像 + 定位標籤）
    UI._pskTab = UI._pskTab || 'learned';
    UI.playerSkills = function () {
      const eq = Skills.playerEquip();
      let tab = UI._pskTab || 'learned';
      if (tab === 'all') tab = 'learned';
      const slotName = (k) => eq[0] === k ? '主動格' : eq[1] === k ? '被動格' : eq[2] === k ? '自選格' : '';
      const allKeys = Object.keys(PLAYER_SKILLS).filter(k => {
        const s = PLAYER_SKILLS[k];
        if (!s) return false;
        // 還沒學會的招式只列自己練得成的；夥伴傳授的要學到了才出現
        if (!Skills.pCan(k) && !s.self) return false;
        return true;
      });
      const learnedCount = allKeys.filter(k => Skills.pCan(k)).length;
      const shown = allKeys.filter(k => {
        const s = PLAYER_SKILLS[k], can = Skills.pCan(k);
        if (tab === 'learned') return can;
        if (tab === 'active') return can && s.kind === 'active';
        if (tab === 'passive') return can && s.kind === 'passive';
        if (tab === 'locked') return !can;
        return true;
      });

      const card = (k) => {
        const s = PLAYER_SKILLS[k], on = eq.includes(k), can = Skills.pCan(k);
        const mate = s.mate && COMPANIONS[s.mate] ? COMPANIONS[s.mate] : null;
        const mc = s.mate && G.companions ? G.companions[s.mate] : null;
        const pic = s.mate && typeof LOOKS !== 'undefined' && LOOKS[s.mate] && typeof portraitURL === 'function'
          ? `<img class="pt small" src="${portraitURL(LOOKS[s.mate], 2)}" alt="">` : '';
        const affNote = !can && mate
          ? (mc ? `${mate.name}的心意事件（好感 ${Math.floor(mc.aff || 0)}/95）` : `結識${mate.name}，等到心意事件`)
          : (!can ? Skills.reqText(s) : '');
        const kindBtn = can && eq[s.kind === 'active' ? 0 : 1] !== k ? `<button class="job" data-act="pskillSet" data-id="${k}">放進${s.kind === 'active' ? '主動' : '被動'}格</button>` : '';
        const freeBtn = can && eq[0] !== k && eq[1] !== k && eq[2] !== k ? `<button class="job" data-act="pskillSet" data-id="${k}" data-slot="free">放進自選格</button>` : '';
        const roleTag = s.role ? `<span class="chip psk44-role">${s.role}</span>` : '';
        const mateTag = mate ? `<span class="psk44-mate">${mate.name}親傳</span>${typeof Love45 !== 'undefined' && s.love45 && Love45.on(s) ? '<span class="psk44-mate psk45-love">戀人</span>' : ''}` : `<span class="psk44-mate">${s.self ? (s.src || '自學') : '天生'}</span>`;
        return `<div class="chef-card pskill psk44-card ${on ? 'on' : ''} ${can ? '' : 'lock'}">
          ${pic}<div><b>${typeof SKI47 !== 'undefined' ? SKI47.img(s, 'player', 28, 'ski47-card') : (s.kind === 'active' ? '⚔' : '◆')} ${s.name}</b>${roleTag}${mateTag}${can && typeof Soul !== 'undefined' ? Soul.badge('player', s) : ''}${on ? `<span class="chip g">${slotName(k)}</span>` : can ? '<span class="chip">可換上</span>' : '<span class="chip">🔒</span>'}
          <div class="sub">${s.desc}</div>${affNote ? `<div class="sub red">需要：${affNote}</div>` : ''}<div class="psk-btns">${kindBtn}${freeBtn}${can && typeof Soul !== 'undefined' ? Soul.btn('player', s) : ''}</div></div></div>`;
      };

      const slot = (k, label) => `<div class="psk-slot"><small>${label}</small><b>${k && PLAYER_SKILLS[k] ? (typeof SKI47 !== 'undefined' ? SKI47.img(PLAYER_SKILLS[k], 'player', 22) + ' ' : '') + PLAYER_SKILLS[k].name : '（空）'}</b></div>`;
      const tabs = [
        ['learned', `已學會（${learnedCount}）`],
        ['active', '主動技'],
        ['passive', '被動技'],
        ...(allKeys.length > learnedCount ? [['locked', `還沒練成（${allKeys.length - learnedCount}）`]] : []),
      ].map(([id, label]) => `<button class="fchip ${tab === id ? 'on' : ''}" data-act="pskTab44" data-tab="${id}">${label}</button>`).join('');

      UI.modal(`<h2>少掌櫃的技能 <small>已領悟 ${learnedCount} 招</small></h2>
        <p class="hint">可以帶 3 個技能（主動、被動、自選各一格）。少掌櫃自己會練成八招（升級五招，主線、探索、踢館各一招），其他要等夥伴的<b>心意事件</b>（好感 95），由對方親自傳授。</p>
        <div class="psk-slots">${slot(eq[0], '主動格')}${slot(eq[1], '被動格')}${slot(eq[2], '自選格')}</div>
        ${typeof SKI47 !== 'undefined' ? SKI47.legendHTML() : ''}<div class="psk44-tabs">${tabs}</div>
        <div class="chef-list psk44-grid">${shown.length ? shown.map(card).join('') : '<p class="hint">這個分類暫時沒有技能。</p>'}</div>`,
        UI._pskBack ? [{ text: '返回出門準備', cls: 'primary', fn: UI._pskBack }] : [], { wide: true, cls: 'psk44-modal' });
    };

    const act0 = UI.act;
    UI.act = function (a, ds) {
      if (a === 'pskTab44') { UI._pskTab = (ds && ds.tab) || 'learned'; UI.playerSkills(); return; }
      return act0.apply(this, arguments);
    };

    // 2. 出門準備介面：主角低體力醒目警示（防止 1 HP 陷阱）
    if (typeof Explore !== 'undefined' && Explore.openMates) {
      const om0 = Explore.openMates;
      Explore.openMates = function () {
        const m0 = UI.modal;
        UI.modal = function (html) {
          const args = [].slice.call(arguments);
          try {
            const p = G && G.companions && G.companions.player;
            if (p && typeof html === 'string') {
              const max = State.maxSta('player') || 100, pct = p.stamina / max;
              if (pct < 0.35) {
                const warn = p.stamina <= 0
                  ? '<div class="warn44 bad">少掌櫃的體力已經用完，今晚不能出門。先休息一晚再去。</div>'
                  : `<div class="warn44">少掌櫃的體力偏低（${Math.round(p.stamina)}/${Math.round(max)}），出門後記得先吃隨身菜或補藥。</div>`;
                args[0] = warn + html;
              }
            }
          } catch (e) { }
          return m0.apply(UI, args);
        };
        try { return om0.apply(this, arguments); } finally { UI.modal = m0; }
      };
    }

    // 2b. 探索畫面：這一層還剩什麼，用文字寫在「留在此地探索」上面（畫布左上角的小圖示照舊）
    if (typeof Explore !== 'undefined' && Explore.render) {
      const rd44 = Explore.render;
      Explore.render = function () {
        const out = rd44.apply(this, arguments);
        try {
          const r = Explore.run, f = r && !r.over && r.fi >= 0 && Explore.floorDef(r);
          const P = document.querySelector('#panel .ex-panel');
          if (f && P && !r.battle && !r.encounter && !r.area.town && !f.lair39 && f.nodes && !P.querySelector('.ex44-left')) {
            const btn = P.querySelector('.ex-btn[data-op="explore"]'), box = btn && btn.closest('.ex-acts');
            if (box) {
              const left = Math.max(0, f.nodes - r.nodes);
              const sp = f.special ? Object.keys(f.special).map(Number).some(k => k > r.nodes) : false;
              const y = Explore.yieldNow(r), lv = y >= 0.8 ? 4 : y >= 0.55 ? 3 : y >= 0.35 ? 2 : y >= 0.2 ? 1 : 0;
              const el = document.createElement('div'); el.className = 'ex44-left';
              el.innerHTML = `<span class="e44-a ${left ? 'on' : ''}">${left ? `還有 <b>${left}</b> 處沒探過` : '這一層都探過了'}</span>`
                + (sp ? '<span class="e44-sp">有特別的地點</span>' : '')
                + `<span class="e44-y y${lv}">資源<b>${Explore.yieldText(y)}</b></span>`;
              box.insertBefore(el, box.firstChild);   // 放在按鈕那一組裡：手機版按鈕會被排到最上面，這行跟著走
            }
          }
        } catch (e) { }
        return out;
      };
    }

    // 3. NG+ Lv1-2 菜單防呆提示（避免開局放 40 分鐘五星菜導致客人跑光）
    if (UI.tabMenu) {
      const tm0 = UI.tabMenu;
      UI.tabMenu = function () {
        let h = tm0.apply(this, arguments);
        try {
          if (G && G.innLevel <= 2 && (G.menu || []).some(id => RECIPE[id] && (RECIPE[id].time || 15) >= 28)) {
            h = '<div class="warn44 tip">客棧的灶台還不多，菜單上有很花時間的大菜，客人容易等不及。可以搭配幾道快手菜。</div>' + h;
          }
        } catch (e) { }
        return h;
      };
    }
  }, 20));
})();
