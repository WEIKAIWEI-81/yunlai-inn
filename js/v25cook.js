// ============================================================
//  v25：料理（cook 模組）
//  ・需求 11：仙膳太多 → 45 道裡的 33 道改分到各地菜系（r.xian = true 記著它是「仙材入菜」），仙膳只留 12 道
//  ・需求 14：下一周目，學會的菜和熟練度全部照舊（原本熟練度減半）
//  ・需求 15／45：料理踢館改版（評審團、開胃／主菜／壓軸、忌口、主題食材、招牌菜與弱項、臨場道具——規則本體在 duel.js）
//      這裡放：跟住客打聽情報、行商賣臨場道具、周目繼承、準備畫面的情報列、客棧評價的門檻
//  ・需求 23：二周目起多一位料理對手「七味行者・晏七味」（四月初二先來吃一頓，十月初二上門踢館；不算每月踢館）
//  （載入順序：… honors → v25stats → v25battle → v25ops → v25party → v25cook → …）
// ============================================================

// ---------- 需求 11：仙膳改分 ----------
const XIAN_MOVE = {
  // 原本的仙膳（data.js）
  peachwine: '雲澤', peachcake: '南溟', lingzhichicken: '蒼嶺', lotussoup: '沙海', moonwine: '煙水', phoenixshrimp: '烈陽',
  honeypeach: '煙水', springtofu: '煙水', ginsengchicken: '鼎嶽', goldcarpsoup: '雲澤', dragongate: '鼎嶽', phoenixlamb: '沙海',
  lotuscongee: '蒼嶺', hundredbirds: '蒼嶺',
  // 流霞仙島
  dragondumpling: '南溟', goldeggrice: '蓬海', jadeshroomstew: '蒼嶺',
  // 二周目奇材
  guibeisoup: '蓬海', icecodsteam: '南溟', kelpdumpling: '鼎嶽', jinghuacake: '煙水', shuiyuetea: '雲澤', huiguangwine: '赤霞',
  tidefeast: '蓬海', pearlball: '赤霞', lampcongee: '蓬海', mirrornoodle: '家常',
  // 三周目奇材
  emberlamb: '沙海', starrootcake: '雲澤', cloudearsoup: '蒼嶺', thundercustard: '赤霞', starearstir: '鼎嶽', thunderrice: '赤霞',
};
for (const id in XIAN_MOVE) { const r = RECIPE[id]; if (r && r.cuisine === '仙膳' && CUISINES[XIAN_MOVE[id]]) { r.cuisine = XIAN_MOVE[id]; r.xian = true; } }
// 是不是仙家的菜（仙膳，或用仙材做的各地菜）
const isXian = (r) => !!r && (r.cuisine === '仙膳' || !!r.xian);

(function () {
  // 拿手仙膳的人（九娘、謝夫、瑤光…）做「仙材入菜」的菜一樣拿手
  const sm0 = State.specMatch;
  State.specMatch = function (id, rid) {
    const v = sm0.apply(this, arguments), r = RECIPE[rid];
    if (r && r.xian && State.specOf(id).cu.includes('仙膳')) return Math.min(2, v + 1);
    return v;
  };
  // 天璇要的「仙肴」：仙材入菜的也算
  if (typeof TIANXUAN !== 'undefined') {
    const d0 = TIANXUAN.demand;
    TIANXUAN.demand = () => Object.assign(d0(), { special: (r, chef, cook) => !isXian(r) ? { mul: 0.6, note: '不是仙肴' } : chef === 'yaoguang' && cook > 90 ? { mul: 1.8, note: '星宮的手藝' } : { mul: 1, note: '' } });
  }
  // 成就「仙廚」「餐霞飲露」：仙材入菜的也算
  if (typeof ACHV !== 'undefined') {
    const n = () => RECIPES.filter(r => G.recipes[r.id] && isXian(r)).length;
    if (ACHV.xian1) { ACHV.xian1.test = () => n() >= 1; ACHV.xian1.desc = '學會第一道仙膳（或用仙材做的菜）'; }
    if (ACHV.xian10) { ACHV.xian10.test = () => n() >= 10; ACHV.xian10.desc = '學會 10 道仙膳（用仙材做的菜也算）'; }
  }
})();

// ---------- 需求 14：周目繼承——菜譜與熟練度照舊；臨場道具也帶走 ----------
(function () {
  if (typeof Cycle === 'undefined') return;
  if (typeof INHERIT !== 'undefined') { const it = INHERIT.find(o => o.id === 'recipes'); if (it) it.desc = '學會的菜和熟練度全部照舊'; }
  const rec0 = Cycle.recordClear;
  Cycle.recordClear = function () {
    const r = rec0.apply(this, arguments);
    if (r && r.carry) { r.carry.duelKit = { ...(G.duelKit || {}) }; try { localStorage.setItem(CLEAR_KEY, JSON.stringify(r)); } catch (e) { } }
    return r;
  };
  const ap0 = Cycle.apply;
  Cycle.apply = function (g, rec) {
    const out = ap0.apply(this, arguments), C = (rec && rec.carry) || {};
    if (g) {
      for (const id in (C.recipes || {})) if (RECIPE[id] && g.recipes[id]) g.recipes[id].mastery = Math.max(g.recipes[id].mastery || 0, Math.min(100, C.recipes[id] || 0));
      if (C.duelKit) { g.duelKit = g.duelKit || {}; for (const k in C.duelKit) if (DUEL_KIT[k] && C.duelKit[k] > 0) g.duelKit[k] = (g.duelKit[k] || 0) + C.duelKit[k]; }
    }
    return out;
  };
})();

// ---------- 客棧評價：料理踢館變難了，門檻跟著調（12 → 11、10 → 8、7 → 5） ----------
if (typeof INN_RANKS !== 'undefined') {
  const set = (i, n) => { if (INN_RANKS[i] && INN_RANKS[i].req.duels != null) INN_RANKS[i].req.duels = n; };
  set(0, 11); set(1, 8); set(2, 5);
}

// ============================================================
//  打聽情報、臨場道具的來源
// ============================================================
const Kitchen = {
  // 這個月的料理踢館還沒比、也還沒過期嗎
  upcoming(m = State.month()) {
    if (!G || G.duelResults[m] || (typeof Arena !== 'undefined' && Arena.is(m))) return false;
    return State.dom() <= G.duelDays[m];
  },
  emperor(m) { return m === 12 && G.innLevel >= EMPEROR.minInn; },
  // 這個月的題目（還沒出就先出好；御膳房的題目存在 emp）
  peek(m = State.month()) {
    G.duelDemand = G.duelDemand || {};
    if (Kitchen.emperor(m)) return Duel.empDemand();
    return Duel.extendDemand(G.duelDemand[m] || (G.duelDemand[m] = Duel.makeDemand(m)), m);
  },
  level(m = State.month()) { return (G.duelIntel && G.duelIntel[m]) || 0; },
  // 打聽到一層：回傳對話用的句子
  learn(m = State.month()) {
    const dm = Kitchen.peek(m), ch = Kitchen.emperor(m) ? EMPEROR : CHALLENGERS[m - 1];
    G.duelIntel = G.duelIntel || {};
    let lv = Kitchen.level(m);
    const L = [];
    if (lv < 1) {
      lv = 1;
      L.push(`聽說這個月要上門踢館的是${ch.title}${ch.name}。`);
      if (dm.side.length) L.push(`評審席上除了主審，還請了${dm.side.map(s => Duel.sideName(s)).join('和')}。${dm.side.map(s => `${Duel.sideName(s)}嘛，${Duel.sidePref(s)}。`).join('')}`);
      if (dm.taboo) L.push(`主審最近不碰「${dm.taboo}」的東西。`);
      if (dm.feat) L.push(`還聽說，這回的主題食材是${INGREDIENTS[dm.feat].name}。`);
      if (!dm.side.length && !dm.taboo && !dm.feat) lv = 2;
    } else lv = 2;
    if (lv >= 2) L.push(`${ch.name}那邊，${['頭一道', '第二道', '壓軸那道'][dm.sig]}是招牌菜，硬碰不得；${['頭一道', '第二道', '壓軸那道'][dm.weak]}倒是平平。`, dm.want ? `主審想吃的，開胃是${CAT_WORDS[dm.want[0]]}，主菜是${CAT_WORDS[dm.want[1]]}，壓軸是${CAT_WORDS[dm.want[2]]}。口味要${dm.tags.map(t => TASTE_WORDS[t]).join('、')}的。` : `主審想吃的，多半是${CAT_WORDS[dm.cat]}，要${dm.tags.map(t => TASTE_WORDS[t]).join('、')}的。`);
    G.duelIntel[m] = lv;
    return L;
  },
  // 準備畫面的情報列
  intelHTML(m = State.month()) {
    if (!Kitchen.upcoming(m)) return '';
    const lv = Kitchen.level(m);
    if (!lv) return '';   // v32：沒打聽到就不顯示
    const dm = Kitchen.peek(m);
    const bits = [];
    for (const s of dm.side) bits.push(`${DUEL_JUDGES[s.id].icon}<b>${Duel.sideName(s)}</b>：${U.esc(Duel.sidePref(s))}`);
    if (dm.taboo) bits.push(`🚫 主審忌口「${dm.taboo}」`);
    if (dm.feat) bits.push(`🥇 主題食材 <b>${INGREDIENTS[dm.feat].name}</b>`);
    if (lv >= 2) bits.push(`主審想吃 <b>${dm.want ? dm.want.join('、') : dm.cat}</b>・${dm.tags.map(t => UI.tagChip(t)).join('')}`, `對手的招牌菜：第 ${dm.sig + 1} 道・弱項：第 ${dm.weak + 1} 道`);
    return `<div class="duel-intel">🍳 料理踢館的情報（${lv >= 2 ? '打聽清楚了' : '還能再打聽'}）：${bits.map(b => `<span>${b}</span>`).join('')}</div>`;
  },
  // 行商帶的臨場道具
  roll() {
    const m = G.market; if (!m || !m.merchant) return;
    const ng = (G.cycle || 1) >= 2;
    if (!ng && State.month() < 3) return;
    m.kit = {};
    U.shuffle([...DUEL_KIT_ORDER]).slice(0, 2).forEach(k => { m.kit[k] = ng ? 2 : 1; });
  },
  buy(k) {
    const m = G.market, d = DUEL_KIT[k];
    if (!m || !m.kit || !(m.kit[k] > 0) || !d || G.money < d.price) return false;
    G.money -= d.price; m.kit[k]--; Duel.giveKit(k, 1);
    return true;
  },
  shopHTML() {
    const m = G.market; if (!m || !m.merchant || !m.kit) return '';
    const rows = DUEL_KIT_ORDER.filter(k => m.kit[k] != null).map(k => {
      const d = DUEL_KIT[k];
      return `<div class="shop-item"><span class="kit-ico">${d.icon}</span><div><b>踢館道具・${d.name}</b><small>${d.desc}・剩 ${m.kit[k]} 件・持有 ${Duel.kitN(k)}</small></div><button class="btn sm" data-act="buyKit" data-id="${k}" ${m.kit[k] <= 0 || G.money < d.price ? 'disabled' : ''}>${d.price} 文</button></div>`;
    }).join('');
    return rows ? `<h3 class="merchant">行商・踢館用的臨場道具<small>料理踢館時，每道菜可以用一件</small></h3><div class="shop-list">${rows}</div>` : '';
  },
};

// 御膳房的題目：資料的部分存起來（才打聽得到、回溯重打也是同一題），暗示與特殊規則每次從 EMPEROR.demand() 拿
Duel.empDemand = function () {
  G.duelDemand = G.duelDemand || {};
  const base = EMPEROR.demand();
  const K = G.duelDemand.emp || (G.duelDemand.emp = (({ tags, cat, side, taboo, feat, sig, weak }) => ({ tags, cat, side, taboo, feat, sig, weak }))(Duel.extendDemand(base, 12)));
  return Object.assign(base, K);
};
(function () {
  const s0 = Duel.setup;
  Duel.setup = function () {
    if (this.emperor && !this.sp) {
      this.dm = this.fullDemand(Duel.empDemand());
      this.slots = [{}, {}, {}]; this.cur = 0; this.opp = this.oppDishes();
      return;
    }
    return s0.apply(this, arguments);
  };
  // 每月的料理踢館贏了：評審送一件臨場道具
  const st0 = Duel.settle;
  Duel.settle = function () {
    const res = st0.apply(this, arguments);
    if (res && res.won && !this.sp) res.got.push(Duel.giveKit(U.pick(DUEL_KIT_ORDER), 1));
    return res;
  };
  // 行商進貨
  const rm0 = State.rollMarket;
  State.rollMarket = function () { const out = rm0.apply(this, arguments); Kitchen.roll(); return out; };
  // 晚上跟住客聊天：這個月的料理踢館還沒比，有機會打聽到評審團與對手的事
  const lt0 = State.lodgerTalk;
  State.lodgerTalk = function (l) {
    const out = lt0.apply(this, arguments);
    try {
      if (out && !out.event && Kitchen.upcoming() && Kitchen.level() < 2 && Math.random() < KITCHEN_INTEL_P) {
        const sp = { name: l.name, look: l.look };
        const L = Kitchen.learn();
        out.lines.push([sp, '對了掌櫃的，我在路上聽到一件事，跟你們客棧有關——'], ...L.map(t => [sp, t]), ['narr', '（打聽到料理踢館的情報，記在準備畫面上了）']);
      }
    } catch (e) { }
    return out;
  };
})();
const KITCHEN_INTEL_P = 0.4;

// ============================================================
//  需求 23：二周目起的新料理對手——七味行者・晏七味（不加入；特別的挑戰者，不算每月踢館）
//  四月初二先來吃一頓，約好十月初二上門；輸了他會在鎮上多留五天再來，直到年底
// ============================================================
if (!TOOLS.qiweigourd) TOOLS.qiweigourd = { name: '七味葫蘆', job: 'cook', price: 9999, unique: true, tagBonus: 0.5, quality: 6, desc: '口味對味加成 +50%、品質 +6（晏七味留下的第七只葫蘆）' };
const QIWEI = {
  id: 'qiwei', name: '晏七味', title: '七味行者', power: 215, panel: true,
  look: { skin: '#e3b08a', hair: '#3a3a44', style: ['topknot', 'beard'], acc: '#c8a050', cloth: '#5a7a6a', clothS: '#3a5a4a', accent: '#e0c070', pants: '#3a3a30' },
  team: ['晏七味', '葫蘆童子・阿酸', '葫蘆童子・阿辛'],
  intro: '半年前那碗飯的帳，今天來算。七只葫蘆，七種味道——讓我看看，你們這半年長進了多少。',
  narr: '七味行者・晏七味前來踢館！雙方各出三道菜——他只認「味有層次」的菜。',
  winLine: '……酸甜苦辣鹹鮮香，我背了三十年。今天這三道，我數不出是幾味。',
  loseLine: '味道是有了，層次還不夠。我在鎮上多住幾天——五天後再來。',
  demand: () => ({ tags: U.shuffle([...TAGS]).slice(0, 2), cat: U.pick(DUEL_CATS),
    hint: ['我走了三十年，嚐過九州的味道。只有一種味道的菜，我一口就膩。', '一道菜裡有三種滋味互相襯著，那才叫功夫。'],
    special: (r) => r.tags.length >= 3 ? { mul: 1.15, note: '味有層次' } : r.tags.length <= 1 ? { mul: 0.85, note: '味道單薄' } : { mul: 1, note: '' } }),
  reward: { money: 2000, rep: 150, tool: 'qiweigourd', kit: { spice: 3 } },
};
const Wanderer = {
  MEET: SD(4, 2), DUEL: SD(10, 2), RETRY: 5,
  f(k) { return G.dungeon && G.dungeon.flags && G.dungeon.flags[k]; },
  on() { return (G.cycle || 1) >= 2; },
  // 今天開店前會上門嗎
  today() { return Wanderer.on() && !!Wanderer.f('qwMeet') && !Wanderer.f('qwWon') && G.day >= (Wanderer.f('qwNext') || Wanderer.DUEL) && G.day < TOTAL_DAYS; },
  duel(next) { Duel.start(next, QIWEI); },
  finish(won) {
    const D = Duel, sp = QIWEI;
    for (const id of new Set((D.slots || []).map(s => s.chef))) {
      const c = G.companions[id]; if (!c) continue;
      c.attr.cook = Math.min(100, c.attr.cook + (won ? 2 : 1));
      if (won && id !== 'player') Aff.add(c, 5);
    }
    D.sp = null;
    D.result = { won, repDelta: won ? sp.reward.rep : 0, special: true };
    const lines = [[{ name: sp.name, look: sp.look }, won ? sp.winLine : sp.loseLine], ['narr', `（總分 ${D.sumMine} : ${D.sumTheirs}）`]];
    if (won) {
      G.dungeon.flags.qwWon = G.day;
      G.money += sp.reward.money; G.rep += sp.reward.rep;
      const got = [`${sp.reward.money} 文`, `名聲 +${sp.reward.rep}`];
      if (State.gainTool(sp.reward.tool)) got.push(`道具「${TOOLS[sp.reward.tool].name}」`);
      for (const k in sp.reward.kit) got.push(Duel.giveKit(k, sp.reward.kit[k]));
      lines.push(
        [{ name: sp.name, look: sp.look }, '我師弟自稱「天下第二名廚」，因為他說第一的位子要留給師兄。……他不知道，師兄早就不做菜了，只會嚐。'],
        [{ name: sp.name, look: sp.look }, '這第八只葫蘆是空的，我本來要用它裝第八味。我找了三十年都沒有找到。今天輸給你們，我才知道自己還差得遠。'],
        [{ name: sp.name, look: sp.look }, '這只空葫蘆先掛在你們灶房門口。等我找到第八味，再回來拿。要是有人問起，就說是晏七味寄放在這裡的。'],
        ['narr', `晏七味把第八只葫蘆掛在灶房門口，背起剩下的七只，往北邊走了。（獲得：${got.join('、')}）`]);
      if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('🍶', `贏了七味行者・晏七味 ${D.sumMine}:${D.sumTheirs}`);
    } else {
      G.dungeon.flags.qwNext = G.day + Wanderer.RETRY;
      lines.push(['narr', D.close ? '只差一點。晏七味臨走前多看了你們的灶台一眼：「火候到了，差的是搭配。」（五天後他會再來）' : '晏七味搖搖頭，背著葫蘆回鎮上的客店去了。（五天後他會再來）']);
      if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('🍶', `輸給七味行者・晏七味 ${D.sumMine}:${D.sumTheirs}`);
    }
    UI.closeModal();
    UI.dialog(lines, () => { UI.renderTop(); const cb = D.onDone; D.onDone = null; cb && cb(); });
  },
};
STORY_DAYS.push({
  id: 'v25_qiwei_meet', day: Wanderer.MEET, cond: () => Wanderer.on(),
  lines: () => {
    const q = { name: QIWEI.name, look: QIWEI.look };
    return [
      ['narr', '一大早，客棧還沒開門，就有一個揹著八只葫蘆的中年人坐在門口的台階上等著。'],
      [q, '掌櫃的，隨便來一碗飯。……不，不要隨便。把你們最平常的那一碗端來。'],
      ['narr', '他吃得很慢，每一口都要停一停，像在數裡頭有幾種味道。吃完，他從其中七只葫蘆裡各倒了一點東西在空碗裡，推到你面前。'],
      [q, '酸、甜、苦、辣、鹹、鮮、香。我叫晏七味，在外面走了三十年，身上就揹著這七樣東西。第八只葫蘆是空的，因為我還沒找到可以裝進去的第八味。'],
      [q, '你們的飯味道是對的，就是做得太老實了。十月初二我會再來。到時候，你們用最拿手的三道菜，來換我的第八只葫蘆。'],
      ['player', '好，那就約十月初二，我們會把灶火燒旺了等你來。'],
      ['narr', '他留下一小包香料當作飯錢，背起葫蘆就走了。（獲得「秘製香料」×1）'],
      ['narr', '空碗裡那七樣東西混在一起，聞起來竟然一點也不衝。'],
    ];
  },
  now: () => { G.dungeon.flags.qwMeet = G.day; Duel.giveKit('spice', 1); },
});
(function () {
  // 特別挑戰的結算：晏七味走自己的；其他照舊（天璇）
  const fs0 = Duel.finishSpecial;
  Duel.finishSpecial = function (won) { if (this.sp === QIWEI) return Wanderer.finish(won); return fs0 ? fs0.apply(this, arguments) : undefined; };
  // 開店前的特別挑戰：天璇之後接晏七味
  if (typeof Hearts !== 'undefined') {
    if (!Hearts.yaoToday) Hearts.yaoToday = Hearts.duelToday;   // 只看天璇（準備畫面的提醒用）
    const dt0 = Hearts.duelToday, d0 = Hearts.duel;
    Hearts.duelToday = function () { return dt0.apply(this, arguments) || Wanderer.today(); };
    Hearts.duel = function (next) {
      const after = Wanderer.today() ? () => Wanderer.duel(next) : next;
      if (dt0.apply(Hearts)) return d0.call(Hearts, after);
      after();
    };
  }
})();

// ---------- 介面 ----------
if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI === 'undefined') return;
  const act0 = UI.act;
  UI.act = function (a, ds, el) {
    if (a === 'duelKit') { Duel.pickKit(ds.i); return; }
    if (a === 'buyKit') {
      if (Kitchen.buy(ds.id)) { UI.toast(`買下了「${DUEL_KIT[ds.id].name}」——料理踢館排菜時可以用`, 'good'); UI.renderTop(); UI.renderTabBody(); }
      else UI.toast('銀兩不足！', 'bad');
      return;
    }
    return act0.apply(this, arguments);
  };
  if (UI.tabMarket) { const tm0 = UI.tabMarket; UI.tabMarket = function () { return tm0.apply(this, arguments) + Kitchen.shopHTML(); }; }
  if (UI.renderFeedPrep) {
    const rf0 = UI.renderFeedPrep;
    UI.renderFeedPrep = function () {
      const out = rf0.apply(this, arguments);
      try {
        const box = document.querySelector('#feed .prep-info'); if (!box) return out;
        let h = Kitchen.intelHTML();
        if (Wanderer.today()) h += '<div class="warn">🍶 七味行者・晏七味今天會在開店前上門比試料理。</div>';
        else if (Wanderer.on() && Wanderer.f('qwMeet') && !Wanderer.f('qwWon') && G.day < TOTAL_DAYS) h += `<div class="duel-intel none">🍶 晏七味約好${State.dateStr(Wanderer.f('qwNext') || Wanderer.DUEL)}上門——他只認「味有層次」（三種口味以上）的菜。</div>`;
        if (h) box.insertAdjacentHTML('beforeend', h);
      } catch (e) { }
      return out;
    };
  }
});
