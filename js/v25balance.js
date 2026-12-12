// ============================================================
//  v25：法寶、夜歸體力、升級與戰鬥難度的重新平衡
//  ・法寶（G.fabao）：三件，各由一隻頭目第一次倒下時取得，會帶到下一輪
//      續更香爐（熔岩石魔，量測中位數第 57 天）：每晚行動點 +1
//      忘言茶盞（殭屍王，八月才進得去；量測中位數第 72 天）：夜裡說話（閒聊、請客、切磋、和住客／來客交談）不耗時間，行動點照扣
//      踏月歸雲履（玄溟巨鰲，二周目；古玩童那裡也換得到）：夜探歸來，隔天早上仍回復七成體力
//  ・夜探歸來的人，隔天早上只回復整晚休息的 1/3（原本完全不回復）
//  ・平衡（數值都集中在 BAL，量測腳本在 scratchpad/v25/bal）：
//      一般妖物與頭目變強、等級比隊伍高的敵人更痛更耐打、真氣回得慢
//      打比自己弱很多的妖物經驗遞減（夜探與白天的冒險隊都算）
//      深入下一層的等級門檻：建議等級 − 10 → − 8（LV_STEP 在 state.js）
//  （載入順序：… → v25arena → v25balance → v25art → bgm → synth → v25sfx → ui → main）
// ============================================================

const BAL = {
  mob: { hp: 1.15, atk: 1.25 },            // 一般妖物（含同夥、頭目的小兵）：相對 v24 的倍率
  boss: { hp: 1.2, atk: 1.2 },             // 頭目本體
  gap: { from: 2, atk: 0.04, hp: 0.02, max: 16 },   // 敵人等級比隊伍平均高超過 from 級：每多一級 攻擊 +4%、體力 +2%（超過等級上限的部分不算）
  need: { lo: 0.7, hi: 0.8, at: 80 },       // 升級所需經驗的倍率：低等 ×lo → at 級以上 ×hi（頭目變強、經驗會遞減，所以每一級要的經驗反而少一點）
  step: null,                               // 深入下一層的等級門檻（null＝用 state.js 的 LV_STEP）
  decay: { from: 8, per: 0.09, min: 0.1 },  // 隊伍平均等級比妖物高超過 from 級：每多一級 經驗 −9%，最低一成
  qi: { attack: 0.03, tick: 0.05 },         // 真氣：普攻回 3%（原 4%）、每次探索行動回 5%（原 10%）
  rest: { back: 1 / 3, relic: 0.7 },        // 夜歸隔天早上的體力回復比例
};

// 量測用：globalThis.__BAL 可以覆寫上面的數值（遊戲裡不會有）
if (typeof globalThis !== 'undefined' && globalThis.__BAL) for (const k in globalThis.__BAL) { if (BAL[k] && typeof BAL[k] === 'object' && typeof globalThis.__BAL[k] === 'object') Object.assign(BAL[k], globalThis.__BAL[k]); else BAL[k] = globalThis.__BAL[k]; }
BAL.expNeed = (lv) => BAL.need.lo + (BAL.need.hi - BAL.need.lo) * Math.min(1, lv / BAL.need.at);

// ---------- 套用數值 ----------
(function () {
  if (typeof EX_NORMAL !== 'undefined' && !EX_NORMAL._v25) { EX_NORMAL.hp *= BAL.mob.hp; EX_NORMAL.atk *= BAL.mob.atk; EX_NORMAL._v25 = true; }
  if (typeof EX_BOSS !== 'undefined' && !EX_BOSS._v25) { EX_BOSS.hp *= BAL.boss.hp; EX_BOSS.atk *= BAL.boss.atk; EX_BOSS._v25 = true; }
  if (typeof EX_MINION !== 'undefined' && !EX_MINION._v25) { EX_MINION.hp /= BAL.mob.hp; EX_MINION.atk /= BAL.mob.atk * 0.9; EX_MINION._v25 = true; }   // 頭目的小兵不跟著一般妖物暴漲（只略強一點）
  if (typeof QI_REGEN !== 'undefined') Object.assign(QI_REGEN, BAL.qi);
})();

const Balance = {
  ctxL: null,          // 目前這筆經驗來自幾級的妖物（null＝不遞減）
  decay(diff) { const D = BAL.decay; return diff <= D.from ? 1 : Math.max(D.min, 1 - (diff - D.from) * D.per); },
  // 敵人等級高過隊伍：更痛、更耐打
  tune(b) {
    const r = typeof Explore !== 'undefined' && Explore.run;
    if (!b || !r || r.arena || b._v25tuned) return;
    b._v25tuned = true;
    const avg = Explore.avgLv(r), Gp = BAL.gap, cap = State.maxLv ? State.maxLv() : 99;
    // 等級高過上限的頭目（練滿也追不上）：不吃頭目倍率，維持 v24 的強度
    if (b.boss && (b.L || 0) > cap && !b._v25soft) { b._v25soft = true; b.atk /= BAL.boss.atk; b.hp = Math.round(b.hp / BAL.boss.hp); b.hpMax = Math.round(b.hpMax / BAL.boss.hp); }
    for (const x of [b, ...(b.adds || [])]) {
      const g = Math.min(Gp.max, Math.min(x.L || b.L || 1, cap) - avg - Gp.from);   // 超過等級上限的部分不算（練滿了就不再吃虧）
      if (g <= 0) continue;
      x.atk *= 1 + Gp.atk * g;
      const k = 1 + Gp.hp * g; x.hp = Math.round(x.hp * k); x.hpMax = Math.round(x.hpMax * k);
      x.over = g;
    }
    if (b.over && !Explore.headless) Explore.log(`${b.name}的等級遠在你們平均之上，這會是一場硬戰。`, 'bad');
  },
};

(function () {
  // 升級所需經驗
  const ln0 = State.lvNeed;
  State.lvNeed = function (lv) { return Math.max(4, Math.round(ln0.call(State, lv) * BAL.expNeed(lv))); };

  if (typeof Explore !== 'undefined') {
    // 開打前：依等級差調整敵人
    const pa0 = Explore.passiveAuras;
    Explore.passiveAuras = function (b) { Balance.tune(b); return pa0 ? pa0.apply(this, arguments) : undefined; };
    // 打贏的經驗：依等級差遞減
    const w0 = Explore.win;
    Explore.win = function () {
      const r = Explore.run, b = r && r.battle;
      Balance.ctxL = b && !r.arena ? b.L : null;
      try { return w0.apply(this, arguments); } finally { Balance.ctxL = null; }
    };
    // 小兵、同夥、召喚出來的也一樣（看牠自己的等級）
    const ad0 = Explore.addDown;
    if (ad0) Explore.addDown = function (a) {
      const r = Explore.run;
      Balance.ctxL = a && r && !r.arena ? a.L : null;
      try { return ad0.apply(this, arguments); } finally { Balance.ctxL = null; }
    };
    const ge0 = Explore.giveExp;
    Explore.giveExp = function (n, ids) {
      if (Balance.ctxL != null && Explore.run) {
        const L = Balance.ctxL; Balance.ctxL = null;   // 只算這一筆（擊倒的經驗），之後的首次抵達等照常
        const k = Balance.decay(Explore.avgLv() - L);
        if (k < 1) {
          n = Math.max(1, n * k);
          const b = Explore.run.battle;   // 一場只提醒一次
          if (k <= 0.5 && !(b && b.weakLog25)) { Explore.log('這些妖物對你們來說太弱了，學不到什麼。', 'dim'); if (b) b.weakLog25 = true; }
        }
      }
      return ge0.call(this, n, ids);
    };
  }
  // 白天的冒險隊：一樣遞減（依隊伍平均等級對樓層等級）
  if (typeof Delve !== 'undefined' && Delve.resolve) {
    const rs0 = Delve.resolve;
    Delve.resolve = function (t) {
      const A = DUNGEONS[t.area], f = A && A.floors[t.fi], ids = (t.ids || []).filter(id => G.companions[id]);
      Balance.dv = f && ids.length ? Balance.decay(ids.reduce((s, id) => s + State.lv(id), 0) / ids.length - f.lv) : null;
      try { return rs0.apply(this, arguments); } finally { Balance.dv = null; }
    };
    const gx0 = State.gainExp;
    State.gainExp = function (id, n) {
      if (Balance.dv != null && Balance.dv < 1 && n > 0) n = Math.max(1, Math.round(n * Balance.dv));
      return gx0.call(this, id, n);
    };
  }
})();

// ---------- 法寶 ----------
const FABAO = {
  xugeng:  { name: '續更香爐', icon: '爐', boss: 'lavagolem', effect: '每晚行動點 +1',
    desc: '熔岩石魔的心口處嵌著一只巴掌大的銅香爐，爐火被地火煨了不知幾百年。點上一炷，夜好像就長了一截。' },
  wangyan: { name: '忘言茶盞', icon: '盞', boss: 'zombieking', effect: '夜裡說話不耗時間（行動點照扣）',
    desc: '將軍墳裡陪葬的一只素瓷茶盞。對坐而飲，話說得再久，更漏也像停在原處——「得意而忘言」。' },
  guiyun:  { name: '踏月歸雲履', icon: '履', boss: 'guiao', legend: true, effect: '夜探歸來，隔天早上仍回復七成體力',
    desc: '玄溟巨鰲背甲上生出的一雙雲紋軟履。穿著它走夜路，像是踩在月光上，回到客棧時一點也不覺得累。' },
};
const Fabao = {
  st() { G.fabao = G.fabao || {}; return G.fabao; },
  has(k) { return !!(typeof G !== 'undefined' && G && G.fabao && G.fabao[k]); },
  list() { return Object.keys(FABAO).filter(k => Fabao.has(k)); },
  give(k, quiet) {
    const d = FABAO[k]; if (!d || Fabao.has(k)) return false;
    Fabao.st()[k] = (G.day || 0) + 1;
    if (k === 'xugeng' && typeof Game !== 'undefined' && Game.phase !== 'prep') G.nightAP = (G.nightAP || 0) + 1;   // 當晚就多一點
    if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('🏺', `得到法寶「${d.name}」——${d.effect}`);
    if (!quiet) {
      if (typeof Fanfare !== 'undefined') Fanfare.show({ kind: 'relic', title: d.legend ? '傳說珍寶' : '獲得法寶', name: d.name, sub: d.effect, desc: d.desc, icon: d.icon });
      else if (typeof UI !== 'undefined' && UI.toast) UI.toast(`獲得法寶「${d.name}」：${d.effect}`, 'good');
    }
    return true;
  },
  // 頭目已經打倒卻沒拿到（舊存檔、其他方式打倒）：補發
  sync(quiet) {
    if (typeof G === 'undefined' || !G || !G.dungeon) return;
    for (const k in FABAO) if (G.dungeon.bosses[FABAO[k].boss] && !Fabao.has(k)) Fabao.give(k, quiet);
  },
  apMax() { return NIGHT_AP + (Fabao.has('xugeng') ? 1 : 0); },
  talkMin() { return Fabao.has('wangyan') ? 0 : NIGHT_AP_MIN; },
  restBack() { return Fabao.has('guiyun') ? BAL.rest.relic : BAL.rest.back; },
  html() {
    const L = Fabao.list();
    return L.length ? L.map(k => `<div class="fb-row${FABAO[k].legend ? ' lg' : ''}"><span class="fb-ic">${FABAO[k].icon}</span><div><b>${FABAO[k].name}</b><em>${FABAO[k].effect}</em><small>${FABAO[k].desc}</small></div></div>`).join('') : '<p class="hint">還沒有法寶</p>';
  },
  modal() { if (typeof UI !== 'undefined') UI.modal(`<h2>🏺 法寶</h2><div class="fb-list">${Fabao.html()}</div><p class="hint">法寶會帶到下一輪。</p>`, [{ text: '關閉' }], { cls: 'fb-modal' }); },
};
State.apMax = function () { return Fabao.apMax(); };
// 深入下一層的等級門檻：建議等級 − LV_STEP，但不超過「等級上限 − 2」（滿級一定下得去最深處）
State.floorNeed = function (lv) { return Math.min(lv - (BAL.step != null ? BAL.step : LV_STEP), State.maxLv() - 2); };

(function () {
  // 每晚行動點
  const ds0 = State.dayStart;
  State.dayStart = function () {
    const out = ds0.apply(this, arguments);
    Fabao.sync(true);
    G.nightAP = Fabao.apMax();
    return out;
  };
  // 夜歸的人隔天早上只回復一部分
  const ad0 = State.advanceDay;
  State.advanceDay = function () {
    const tired = (G.exploredTonight || []).filter(id => G.companions[id]);
    const notes = ad0.apply(this, arguments);
    const k = Fabao.restBack();
    for (const id of tired) State.restore(id, Math.round(18 * State.maxSta(id) / 100 * k));
    if (Array.isArray(notes)) for (let i = 0; i < notes.length; i++) if (/昨晚出門探索，今早還很疲倦/.test(notes[i])) notes[i] = notes[i].replace(/（沒有回復體力）/, Fabao.has('guiyun') ? `（${FABAO.guiyun.name}：仍回復了七成體力）` : '（只回復了平常的三分之一體力）');
    return notes;
  };
  // 頭目第一次倒下
  if (typeof Explore !== 'undefined') {
    const w0 = Explore.win;
    Explore.win = function () {
      const r = Explore.run, b = r && r.battle, first = b && b.boss && !r.arena && !G.dungeon.bosses[b.id];
      const out = w0.apply(this, arguments);
      if (first && G.dungeon.bosses[b.id]) for (const k in FABAO) if (FABAO[k].boss === b.id && Fabao.give(k, Explore.headless)) { if (r.gain && r.gain.other) r.gain.other.push(`法寶「${FABAO[k].name}」`); Explore.log(`在${b.name}倒下的地方，你們找到了法寶「${FABAO[k].name}」。${FABAO[k].effect}！`, 'boss'); }
      return out;
    };
  }
  // 周目繼承
  if (typeof Cycle !== 'undefined' && Cycle.recordClear && Cycle.apply) {
    const rec0 = Cycle.recordClear;
    Cycle.recordClear = function () {
      const r = rec0.apply(this, arguments);
      if (r && r.carry) { r.carry.fabao = Object.assign({}, G.fabao || {}); try { localStorage.setItem(CLEAR_KEY, JSON.stringify(r)); } catch (e) { } }
      return r;
    };
    const ap0 = Cycle.apply;
    Cycle.apply = function (g, rec) {
      const out = ap0.apply(this, arguments);
      if (g && rec && rec.carry && rec.carry.fabao) { g.fabao = {}; for (const k in rec.carry.fabao) if (FABAO[k]) g.fabao[k] = 1; g.nightAP = NIGHT_AP + (g.fabao.xugeng ? 1 : 0); }
      return out;
    };
    if (typeof INHERIT !== 'undefined') { const it = INHERIT.find(o => o.id === 'items'); if (it && !/法寶/.test(it.desc)) it.desc += '；法寶（續更香爐等）也會帶走'; }
  }
  // 古玩童：二周目起也換得到踏月歸雲履
  if (typeof KID_GOODS !== 'undefined' && !KID_GOODS.guiyun) {
    KID_GOODS.guiyun = { name: () => `法寶「${FABAO.guiyun.name}」`, cost: 3200, stock: 1, cond: () => typeof Cycle !== 'undefined' && Cycle.ng() && !Fabao.has('guiyun'), give: () => { Fabao.give('guiyun'); } };
  }
})();

// ---------- 介面 ----------
if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI === 'undefined') return;
  // 說話不耗時間
  UI.spendAP = function () { G.nightAP = Math.max(0, G.nightAP - 1); State.spendNight(Fabao.talkMin()); };
  // 頂欄：法寶
  const rt0 = UI.renderTop;
  UI.renderTop = function () {
    const out = rt0.apply(this, arguments);
    const tb = document.getElementById('topbar');
    if (tb && typeof G !== 'undefined' && G && Fabao.list().length && !tb.querySelector('.tb-fabao')) {
      const el = document.createElement('div');
      el.className = 'tb-item tb-fabao'; el.dataset.act = 'fabao';
      el.title = Fabao.list().map(k => `${FABAO[k].name}：${FABAO[k].effect}`).join('\n');
      el.innerHTML = `<span class="fb-chip">${Fabao.list().map(k => `<i class="${FABAO[k].legend ? 'lg' : ''}">${FABAO[k].icon}</i>`).join('')}</span><small>法寶</small>`;
      const days = tb.querySelector('.days'); tb.insertBefore(el, days || null);
    }
    return out;
  };
  const act0 = UI.act;
  UI.act = function (a, ds, el) { if (a === 'fabao') { Fabao.modal(); return; } return act0.apply(this, arguments); };
  // 客棧頁：法寶清單
  if (UI.tabInn) {
    const ti0 = UI.tabInn;
    UI.tabInn = function () { const h = ti0.apply(this, arguments); const n = Fabao.list().length; return h + `<h3>法寶${n ? ` <small>${n} 件</small>` : ''}</h3><div class="fb-list">${Fabao.html()}</div>`; };
  }
  // 夜晚頁：夜歸提示
  if (UI.renderNight) {
    const rn0 = UI.renderNight;
    UI.renderNight = function () {
      const out = rn0.apply(this, arguments);
      const p = document.getElementById('panel');
      if (p && Fabao.has('wangyan') && !p.querySelector('.fb-night')) { const h = p.querySelector('h2, .night-head, .ap'); if (h) { const s = document.createElement('small'); s.className = 'fb-night'; s.textContent = `　${FABAO.wangyan.name}：說話不耗時間`; h.appendChild(s); } }
      return out;
    };
  }
});
