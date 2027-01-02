// 用途：夜探主流程，進出祕境、戰鬥回合、勝負結算（v89：打贏時掉食材交給 `Explore.ingDrop`，除了 `drop` 還會看 `drops` 裡另外的食材；隨機遇到的異種掉食材的機會乘 `EX_ELITE_DROP`，劇情精英戰只掉原本那一樣；v90：機會再乘照妖物等級算的倍數 `EX_DROP_LV`，稀有食材低等很難掉、高等比較好掉，算法在 `Explore.ingRate`，打贏和同夥倒下時把那一隻的等級傳進 `ingDrop`）
// ============================================================
//  夜間探索：多層地圖、體力（v42c 起每人各自一條）、戰鬥、等級
// ============================================================
const HUNT_MAX = 12;           // v215：支線要找的人、東西，累積搜索幾次以內一定找到（Explore.huntDue）
const EX_SLOTS = 10;           // v20：21:00 出門最多行動 10 次（最晚 02:00 回來）；實際次數看出門的時刻
const EX_START = 21 * 60;      // 預設 21:00 出門，每次行動 30 分鐘
const EX_YIELD = [1, 0.8, 0.62, 0.48, 0.36, 0.27, 0.2, 0.15, 0.12];  // 同一層越搜越少
const EX_DIE_FADE = 0.5;     // v136：打倒的妖物淡出的秒數（原本 0.6）
const EX_ELITE_DROP = 2.5;     // v89：隨機遇到的異種掉食材的機會（乘在每一樣食材上，最多 90%）
// v90：食材掉落的機會跟著妖物的等級走（乘在每一樣食材原本的機會上）
//   稀有食材（rare／xian）：低等的妖物很少掉，越高等越多（Lv 1 約 0.3 倍、Lv 70 約 0.9 倍、Lv 150 以上 1.6 倍）
//   一般食材：整體多一點，也隨等級慢慢變多（1.1～1.5 倍）
//   二周目起一周目祕境的妖物等級會往上挪（v72boss），掉的機會也就跟著變高
const EX_DROP_LV = {
  rare: (L) => Math.min(1.6, Math.max(0.3, 0.25 + L / 110)),
  common: (L) => 1.1 + Math.min(0.4, Math.max(0, L) / 400),
};
const Explore = {
  run: null,
  headless: false,     // 無頭測試模式：不畫面、不等待
  t: 0,
  bg: {},
  parts: [],
  floaters: [],
  fade: 0,
  shake: 0,
  anim: {},

  // ---------- 小工具 ----------
  area(id) { return DUNGEONS[id]; },
  floorDef(r = Explore.run) { return r && r.area.floors[r.fi]; },
  party(r = Explore.run) { return r ? r.party : []; },
  has(tag, r = Explore.run) { return Explore.party(r).some(id => (EX_ROLES[id] || EX_ROLES.player).tags.includes(tag)); },
  // 隊伍被動技能效果（見 skills.js）
  fx(key, r = Explore.run) { return Skills.fx(Explore.party(r), key); },
  maxMates() { return G.innLevel >= 3 ? 2 : 1; },
  inParty(id) { return Explore.party().includes(id); },
  avgLv(r = Explore.run) { const p = Explore.party(r); return p.reduce((s, id) => s + State.lv(id), 0) / p.length; },
  bossNames() { return Object.keys((G && G.dungeon && G.dungeon.bosses) || {}).filter(k => G.dungeon.bosses[k] && ENEMIES[k]).map(k => ENEMIES[k].name); },
  later(fn, ms) { if (Explore.headless) fn(); else setTimeout(fn, ms); },
  timeLeft(r = Explore.run) { return r ? (r.maxSlots != null ? r.maxSlots : EX_SLOTS) - r.slots : 0; },
  clock(slots, r = Explore.run) {
    const m = (r && r.startMin != null ? r.startMin : EX_START) + slots * 30, h = Math.floor(m / 60) % 24, mm = m % 60;
    const sc = '子丑寅卯辰巳午未申酉戌亥'[Math.floor(((h + 1) % 24) / 2)];
    return { sc: sc + '時', hm: String(h).padStart(2, '0') + ':' + String(mm).padStart(2, '0') };
  },
  yieldNow(r = Explore.run) { return EX_YIELD[Math.min(r.searched, EX_YIELD.length - 1)]; },
  yieldText(y) { return y >= 0.8 ? '豐富' : y >= 0.55 ? '尚可' : y >= 0.35 ? '漸少' : y >= 0.2 ? '稀少' : '幾乎搜刮一空'; },
  // 事件出現條件：季節、月份、前置旗標、已招攬的夥伴、同行的夥伴
  evOK(def, x) {
    const r = Explore.run;
    if (def.seasons && !def.seasons.includes(State.season())) return false;
    if (def.months && !def.months.includes(State.month())) return false;
    if (def.flag && !G.dungeon.flags[def.flag]) return false;
    if (def.noflag && G.dungeon.flags[def.noflag]) return false;
    if (def.need && !def.need.every(id => G.companions[id])) return false;
    if (def.with && !def.with.some(id => r.party.includes(id))) return false;
    if (def.mates && r.party.length < 2) return false;   // v235：句子裡寫到同伴的，一個人出門不會遇到
    if (def.cond && !def.cond(x)) return false;
    return true;
  },
  // v215（作者 2026-12-27）：支線要找的人、要找的東西（EX_EVENTS 寫 hunt 的），在遇得到的地圖上累積搜索 HUNT_MAX 次以內一定找到。
  //   抽中的機率照舊，搜到最後一次還沒遇到才直接出現；遇到妖物、別的事件的那幾次也算。次數記在 G.dungeon.hunt，跨夜、跨地圖累積
  //   hunt 可以寫函式（x）：現在還要不要找；huntKey：同一個事件要找好幾次的（時光碎片），每一次分開算
  //   不給樓層就回傳現在所有還在找的
  hunts(f) {
    const x = Explore.ctx(), sp = f ? Object.values(f.special || {}) : [], out = [];
    for (const id in EX_EVENTS) {
      const d = EX_EVENTS[id];
      if (!d.hunt || (f && !((d.floors || []).includes(f.id) || sp.includes(id)))) continue;
      if (typeof d.hunt === 'function' && !d.hunt(x)) continue;
      if ((d.once && G.dungeon.flags['ev_' + id]) || Explore.run.seen[id] || !Explore.evOK(d, x)) continue;
      out.push({ id, def: d, key: d.huntKey ? id + ':' + d.huntKey() : id });
    }
    return out;
  },
  // 把這一次搜索算進去，有沒有非出現不可的：回傳 { id, def } 或 null。count：真的搜了，次數記下來
  //   同時在找好幾樣時，一次只會出現一樣，排在後面的要留得出位子，所以會提早一兩次（跟這一層的東西會在別層碰在一起的也一起排）
  huntDue(f, count) {
    const T = G.dungeon.hunt || {}, L = Explore.hunts(f);
    if (!L.length) return null;
    for (const h of L) h.n = (T[h.key] || 0) + 1;
    if (count) { G.dungeon.hunt = T; for (const h of L) T[h.key] = h.n; }
    L.sort((a, b) => b.n - a.n);
    const all = L.slice(), fl = new Set(L.flatMap(h => h.def.floors || []));
    for (const h of Explore.hunts()) {
      if (all.some(o => o.id === h.id) || !(h.def.floors || []).some(k => fl.has(k))) continue;
      h.n = T[h.key] || 0; all.push(h);
    }
    all.sort((a, b) => b.n - a.n);
    return all.some((h, i) => h.n + i >= HUNT_MAX) ? L[0] : null;
  },
  // 某地區所有可能的事件（圖鑑用）
  areaEvents(areaId) {
    const ids = new Set(), fl = DUNGEONS[areaId].floors.map(f => f.id);
    for (const f of DUNGEONS[areaId].floors) for (const k in (f.special || {})) ids.add(f.special[k]);
    for (const id in EX_EVENTS) if ((EX_EVENTS[id].floors || []).some(f => fl.includes(f))) ids.add(id);
    for (const id in EVENT_FLOORS) if (EVENT_FLOORS[id].some(f => fl.includes(f))) ids.add(id);
    return [...ids];
  },

  unlocked(id) {
    const a = DUNGEONS[id], m = State.month();
    if (a.town) return { ok: true };
    if (a.hide245) return Hide245.isOpen(id) ? { ok: true } : { ok: false, why: '路還沒有打開' };   // v245：隱藏祕境（battle-12）
    if (a.secret) return Secrets.check('area', id);
    const more = AreaMemo.lack(id); if (more) return { ok: false, why: more };   // v245：二周目起，荒山古墓也要看客棧等級和名聲
    if (id === 'tomb' && G.flags.ruinsHint) return { ok: true };
    if (a.month && m < a.month) return { ok: false, why: `${a.month} 月起開放${a.hint ? '（或聽到相關傳聞）' : ''}` };
    if (a.rep && G.rep < a.rep) return { ok: false, why: `需要名聲 ${a.rep}` };
    return { ok: true };
  },
  moveCost(f, r = Explore.run) { return Math.round(f.cost * (Skills.fx(r.party, 'moveLess') || 1) * (r.party.length > 2 ? 1.25 : 1) * (1 - Gear211.out('walk', r))); },   // v211：草鞋一類的飾品
  exploreCost(f, r = Explore.run) { return Math.max(2, Math.round(Explore.moveCost(f, r) / 2 * Mix211.val('light', 1, r))); },
  // v48：走路、探索用的是「體力」，和戰鬥體力分開（js/v48hp.js）；沒有那個檔就照舊扣在一起
  staLeft(r = Explore.run) { return r && !r.arena && typeof HP48 !== 'undefined' ? HP48.left(r) : r.pool; },
  spend(n, r = Explore.run) { if (r && !r.arena && typeof HP48 !== 'undefined') HP48.spend(r, n); else r.pool -= n; },
  // 能否深入下一層：回傳 { ok, why, cost, next }
  deeperState(r = Explore.run) {
    const f = r.area.floors[r.fi], next = r.area.floors[r.fi + 1];
    if (!next) return { ok: false, why: r.area.town ? '' : '這裡已經是最深處' };
    const cost = Explore.moveCost(next, r);
    if (Explore.timeLeft(r) <= 0) return { ok: false, why: '夜已深，該回去了', cost, next };
    if (f.gate && !G.dungeon.flags[f.gate]) return { ok: false, why: f.gateText || '前方的路被封住了', cost, next };
    const need = State.floorNeed ? State.floorNeed(next.lv) : next.lv - LV_STEP;   // v25：門檻集中在 State.floorNeed
    if (!r.area.hide245 && Explore.avgLv(r) < need) return { ok: false, why: `等級不足：隊伍平均要到 Lv ${need}`, cost, next };
    if (Explore.staLeft(r) <= cost) return { ok: false, why: '體力不足', cost, next };
    return { ok: true, cost, next };
  },
  // v42：能否回到上一層：回傳 { ok, why, cost, prev }（走過的路不看等級）
  upState(r = Explore.run) {
    const prev = r.fi > 0 ? r.area.floors[r.fi - 1] : null;
    if (!prev) return { ok: false, why: '' };
    const cost = Explore.moveCost(prev, r);
    if (Explore.timeLeft(r) <= 0) return { ok: false, why: '夜已深，該回去了', cost, prev };
    if (Explore.staLeft(r) <= cost) return { ok: false, why: '體力不足', cost, prev };
    return { ok: true, cost, prev };
  },

  // ---------- 屬性：攻擊、術法、防禦在 js/martial.js 的「戰鬥公式」 ----------

  // ---------- 開始／結束 ----------
  begin(areaId, mates, to) {
    if (G.outedTonight || State.outSlots() < 1) return false;   // v20：外出不用行動點，看還剩多少時間
    const area = DUNGEONS[areaId];
    const startMin = State.nightNow(), maxSlots = State.outSlots();
    if (!Array.isArray(mates)) mates = mates && mates !== 'player' ? [mates] : [];
    mates = [...new Set(mates)].filter(id => id !== 'player' && G.companions[id]).slice(0, Explore.maxMates());
    G.mates203 = mates.slice();   // v203：下次出門先幫玩家選好同一批人，重開遊戲也記得
    const party = ['player', ...mates];
    const start = {}; let pool = 0;
    for (const id of party) { start[id] = Math.round(G.companions[id].stamina); pool += start[id]; }
    const fi0 = to >= 1 && typeof Warp !== 'undefined' && Warp.check(areaId, to, party).ok ? to : 0;   // v17：縮地符直達去過的樓層
    if (fi0) Warp.use();
    G.outedTonight = true;
    G.stats.outings = (G.stats.outings || 0) + 1;
    Explore.run = {
      areaId, area, party, mate: party[1] || null, mates: party.slice(1), start, pool, pool0: pool, startMin, maxSlots,
      fi: -1, nodes: 0, searched: 0, slots: 0, deepest: 0, buffs: {}, seen: {}, battle: null, encounter: null, pendingFight: null, over: false, fast: false,
      kills: 0, gain: { stone: 0, money: 0, items: {}, curios: [], tools: [], recipes: [], other: [] }, exp: {}, ups: {}, log: [],
    };
    for (const id of party) { Explore.run.exp[id] = 0; Explore.run.ups[id] = []; }
    if (typeof Hint100 !== 'undefined') Hint100.hold(Explore.run);   // v175：出門前在客棧走到的支線步驟，提示留到早上演（story-09）
    Explore.run.next = fi0;  // v43：出發對話時先把要去的那一層畫出來（調暗），不要整片黑
    if (typeof HP42 !== 'undefined') HP42.init(Explore.run);   // v42c：每個人各自的體力
    if (!Explore.headless) {
      Game.phase = 'explore';
      UI.closeModal();
    }
    const ms = Explore.run.mates;
    Explore.log(ms.length ? `夜深了，你和${ms.map(id => State.name(id)).join('、')}悄悄溜出客棧，前往${area.name}。` : `夜深了，你獨自溜出客棧，前往${area.name}。`);
    if (!Explore.headless) for (const id of ms) if (OUTING_TALK[id] && (typeof Tales === 'undefined' || Tales.visited(id, areaId))) Explore.log(`${State.name(id)}：「${U.pick(OUTING_TALK[id])}」`, 'talk');
    if (fi0) Explore.log(`你點燃一張${WARP.name}，青煙一捲，腳下的路縮成了一步，眼前已經是第 ${fi0 + 1} 層。（${WARP.name}還剩 ${Warp.n()} 張）`, 'good');
    if (typeof Tales !== 'undefined') Tales.onBegin(() => Explore.enter(fi0)); else Explore.enter(fi0);
    return true;
  },

  // 走進第 fi 層分兩段（作者 2026-12-23「進到首領房後人物沒有顯示出來」）：
  //   walkIn：扣體力、換到那一層、寫標題，隊伍站到新的畫面上
  //   enter ：walkIn（還沒走進來的話），再接埋伏、搜索。進去以後要先說話的（同行對話、回歸的夥伴）走 talkIn
  walkIn(fi) {
    const r = Explore.run, f = r.area.floors[fi];
    Explore.spend(Explore.moveCost(f, r), r);
    // v42：可以往回走，所以每一層的探索進度記在這趟裡，回到走過的樓層接著原本的進度（搜過的地方不會又變豐富）
    r.floorSt = r.floorSt || {};
    if (r.fi >= 0) r.floorSt[r.fi] = { nodes: r.nodes, searched: r.searched };
    const back = r.floorSt[fi];
    r.fi = fi; r.nodes = back ? back.nodes : 0; r.searched = back ? back.searched : 0; r.deepest = Math.max(r.deepest, fi + 1);
    Explore.fade = 1; Explore.parts = [];
    // v141：沒有戰鬥的地方（桃溪村內）不分第幾層，只寫地名
    const fnm = r.area.town ? f.name : `第 ${fi + 1} 層・${f.name}`;
    if (back) Explore.log(`—— 回到${fnm} ——`, 'floor');
    else { Explore.log(`—— ${fnm} ——`, 'floor'); Explore.log(Explore.skyText(f.id, f.desc)); if (Explore.onArriveLog) Explore.onArriveLog(fi); }   // v52：同行對話的紀錄接在標題後面
  },
  // 先走進第 fi 層站好，在那裡說完 lines，再接 done（done 裡會叫 enter 把剩下的做完）。說話的時候 r.wait52 是 true，事件、通知都會等
  talkIn(fi, lines, done) {
    const r = Explore.run;
    if (Explore.headless || !lines.length) return done();
    if (r.came !== fi) { Explore.walkIn(fi); r.came = fi; Explore.render(); }
    r.wait52 = true;
    return Explore.say(lines, () => { r.wait52 = false; if (Explore.run === r && !r.over) return done(); });
  },
  enter(fi) {
    const r = Explore.run, f = r.area.floors[fi];
    if (r.came !== fi) Explore.walkIn(fi);
    r.came = null;
    const reach = G.dungeon.reach[r.areaId] || 0;
    if (!r.area.town && fi + 1 > reach) {
      G.dungeon.reach[r.areaId] = fi + 1;
      const n = Math.round(10 + lvPow(f.lv) * 3);
      Explore.log(`首次抵達「${f.name}」！`, 'good');
      Explore.giveExp(n);
    }
    if (!r.area.town && f.enemies.length && !Path109.first(r, fi) && !(r.area.hide245 && Hide245.quiet(r, fi))) {   // v192：第一次走到王前房間，先演「被擋住的入口」，不會遇到埋伏
      const amb = r.met244 === fi ? (r.met244 = null, 0) : Explore.encRate((f.ambush != null ? f.ambush : 0.25) * (Explore.fx('ambush') || 1), f, 'ambush');   // v100：encRate 讓引獸散調高；v244：剛跟住在這裡的人說完話，不會馬上被偷襲
      if (Math.random() < amb) {
        Explore.log('黑暗中有東西撲了過來，你們遭到埋伏！', 'bad');
        return Explore.meet(f, Explore.yieldNow());
      }
    }
    Explore.scavenge(f, Explore.yieldNow());
    r.searched++;
    Explore.render();
    if (r.area.hide245) Hide245.arrive(r, fi);   // v245：隱藏祕境第一次走進來、走到首領面前的劇情
  },

  explore() {
    const r = Explore.run, f = Explore.floorDef();
    if (!r || r.battle || r.encounter || r.over) return;
    const cost = Explore.exploreCost(f);
    if (Explore.staLeft(r) <= cost || Explore.timeLeft() <= 0) return;
    Explore.spend(cost, r);
    r.nodes++;
    Explore.tick();
    // 每次探索都會搜刮，但同一層越搜越少；遇到妖物時，要打贏才拿得到這次的收穫
    const y = Explore.yieldNow();
    Explore.log(U.pick(['你們仔細搜索了附近一帶……', '翻開碎石與落葉，四處搜索……', '沿著小路往裡走，找到一處隱蔽的角落……']) + `（這裡的資源：${Explore.yieldText(y)}）`, 'dim');
    const sp = f.special && f.special[r.nodes];
    const spDef = sp && EX_EVENTS[sp];
    const spX = spDef && Explore.ctx();
    const spOK = spDef && Explore.evOK(spDef, spX) && !(spDef.once && G.dungeon.flags['ev_' + sp]);
    const hid = Hide245.search(r, f);   // v245：找到隱藏祕境的路；在裡面走到要演劇情的地方
    if (hid) { Explore.scavenge(f, 0.55 * y); r.searched++; return hid(); }
    const due = Explore.huntDue(f, true);
    if (due) {   // v215：找了這麼多次，這一次一定找到
      Explore.scavenge(f, 0.55 * y);
      r.searched++;
      if (spOK && sp !== due.id) r.nodes--;   // 這一步本來是固定地點：留給下一次搜索
      return Explore.event(due.def, due.id);
    }
    const must = Explore.mineRats(r) && r.nodes >= MINE_RATS.must;   // 第一趟礦坑：還沒打過，第二次搜索起一定遇到
    if (!spOK && !r.area.town && f.enemies.length && (must || Math.random() < Explore.encRate(Explore.eventPool(f).length ? 0.42 : 0.6, f, 'explore'))) {
      return Explore.meet(f, 0.55 * y);
    }
    Explore.scavenge(f, 0.55 * y);
    r.searched++;
    if (sp) {
      const def = EX_EVENTS[sp];
      const x = Explore.ctx();
      if (def && Explore.evOK(def, x) && !(def.once && G.dungeon.flags['ev_' + sp])) {
        Explore.log(`你們來到了這一層的某個地方……`, 'mark');
        return Explore.event(def, sp, x);
      }
    }
    const evs = Explore.eventPool(f);
    if (r.area.town) {
      if (evs.length && Math.random() < f.ev) { const e = Explore.evPick(evs); if (e) return Explore.event(e.def, e.id); }
      return Explore.render();
    }
    // 沒遇到妖物：一半機率遇到事件（原本的「戰鬥 42%／事件 30%／無事 28%」）
    if (evs.length && Math.random() < 0.3 / 0.58) { const e = Explore.evPick(evs); if (e) return Explore.event(e.def, e.id); }
    Explore.render();
  },

  descend() {
    const r = Explore.run;
    if (!r || r.battle || r.encounter || r.over) return;
    const d = Explore.deeperState();
    if (!d.ok) return;
    Explore.tick();
    Explore.enter(r.fi + 1);
  },
  // v42：回到上一層
  ascend() {
    const r = Explore.run;
    if (!r || r.battle || r.encounter || r.over) return;
    if (!Explore.upState().ok) return;
    Explore.tick();
    Explore.enter(r.fi - 1);
  },
  // v141：沒有戰鬥的地方（桃溪村內：村口、夜市、碼頭）可以直接走到另一張圖：回傳 { ok, why, cost, to }
  townState(fi, r = Explore.run) {
    const to = r && r.area.town ? r.area.floors[fi] : null;
    if (!to || fi === r.fi) return { ok: false, why: '' };
    const cost = Explore.moveCost(to, r);
    if (Explore.timeLeft(r) <= 0) return { ok: false, why: '夜已深，該回去了', cost, to };
    if (Explore.staLeft(r) <= cost) return { ok: false, why: '體力不足', cost, to };
    return { ok: true, cost, to };
  },
  townGo(fi) {
    const r = Explore.run;
    if (!r || r.battle || r.encounter || r.over) return;
    if (!Explore.townState(fi, r).ok) return;
    Explore.tick();
    Explore.enter(fi);
  },

  // 時間前進 30 分鐘
  tick() {
    const r = Explore.run;
    r.slots++;
    const c = Explore.clock(r.slots);
    if (Explore.timeLeft() === 2) Explore.log(`已經${c.sc}（${c.hm}）了，再一個時辰就得回去。`, 'bad');
    if (Explore.timeLeft() <= 0) Explore.log(`${c.sc}（${c.hm}），夜已深，再不回去天就要亮了。`, 'bad');
  },

  // 結束探索（defeat：體力耗盡）
  finish(defeat) {
    const r = Explore.run;
    if (!r || r.over) return;
    r.over = true;
    if (!r.arena && r.startMin != null) G.nightMin = Math.max(G.nightMin || 0, r.startMin + r.slots * 30 - NIGHT_START);   // v20：回到客棧的時刻
    r.defeat = !!defeat;
    const lost = [];
    if (defeat) {
      const g = r.gain;
      const ls = Math.floor(g.stone / 2); if (ls) { G.stone = Math.max(0, G.stone - ls); lost.push(`石材 ${ls}`); }
      const lm = Math.floor(g.money / 2); if (lm) { G.money = Math.max(0, G.money - lm); lost.push(`${U.n(lm)} 文`); }
      for (const k in g.items) { const n = Math.floor(g.items[k] / 2); if (n) { G.stock[k] = Math.max(0, (G.stock[k] || 0) - n); lost.push(`${INGREDIENTS[k].name}×${n}`); } }
      const drop = g.curios.filter((_, i) => i % 2 === 1);
      for (const id of drop) { const i = G.curios.lastIndexOf(id); if (i >= 0) { G.curios.splice(i, 1); lost.push(CURIOS[id].name); } }
      r.lost = lost;
    }
    // v42c：每個人帶著自己剩下的體力回家（倒下被扶起來的人只剩一點）
    const spent = Math.max(0, r.pool0 - Math.max(0, r.pool));
    for (const id of r.party) {
      const c = G.companions[id];
      if (r.sta && typeof HP48 !== 'undefined') { c.stamina = HP48.home(r, id, defeat); continue; }   // v48：體力和戰鬥體力分開
      if (r.hp && r.hp[id] != null) { c.stamina = defeat ? 0 : U.clamp(Math.round(r.down && r.down[id] ? 0 : r.hp[id]), 0, State.maxSta(id)); continue; }
      const share = r.pool0 > 0 ? spent * r.start[id] / r.pool0 : 0;
      c.stamina = defeat ? 0 : U.clamp(Math.round(r.start[id] - share), 0, State.maxSta(id));
    }
    for (const id of r.mates) { const c = G.companions[id]; Aff.add(c, 4 + r.deepest - 1); }
    G.exploredTonight = [...r.party];   // 今晚出門的人，明早只回一部分體力（照回來的時刻，v32core）
    r.spent = r.sta && typeof HP48 !== 'undefined' ? r.party.reduce((t, id) => t + Math.max(0, (r.sta0[id] || 0) - Math.max(0, r.sta[id] || 0)), 0) : spent;   // v48：走路和探索用掉的體力
    Explore.summary();
  },

  // ---------- 搜刮 ----------
  scavenge(f, mul) {
    const r = Explore.run, got = [], heard = [];   // heard：v147 搜刮到的傳聞另外跳一個框，紀錄一下就被擠掉了看不清楚
    const luck = Math.max(r.buffs.luck || 1, Dish39.val('luck', 'luck', 1));   // v206：隨身菜的效果
    const herb = Explore.fx('herb'), trea = Explore.fx('treasure') || 1, stoneMul = Explore.fx('stone') || 1;
    for (const l of f.loot) {
      let p = l.p * (l.k === 'aff' ? (mul >= 1 ? 1 : 0) : l.k === 'stone' ? Math.min(1, mul * 1.6) : mul * luck);
      if (l.k === 'curio' || l.k === 'tool' || l.k === 'rare' || l.k === 'potion') p *= trea;
      if ((l.k === 'curio' || l.k === 'tool' || l.k === 'rare') && mul < 1) p *= 0.7; // 原地反覆搜刮，珍品更難找
      if (l.k === 'item' && herb) p *= 1.3;
      if (Math.random() >= Math.min(0.95, p)) continue;
      const n = l.n ? U.randInt(l.n[0], l.n[1]) : 1;
      switch (l.k) {
        case 'stone': { const s = Math.max(1, Math.round(n * Math.max(0.3, Math.min(1, mul)) * stoneMul)); Explore.gStone(s); got.push(`石材 +${s}`); break; }
        case 'item': { const k = n + (herb && !INGREDIENTS[l.id].rare && Math.random() < 0.5 ? 1 : 0); Explore.gItem(l.id, k); got.push(`${INGREDIENTS[l.id].name}×${k}`); break; }
        case 'potion': { Explore.gPotion(l.id, n); got.push(`${POTIONS[l.id].name}×${n}`); break; }
        case 'money': { const m = Math.max(1, Math.round(n * Math.max(0.3, Math.min(1, mul)))); Explore.gMoney(m); got.push(`${U.n(m)} 文`); break; }
        case 'curio': got.push(`古玩「${Explore.gCurio(l.id)}」`); break;
        case 'rare': { const id = U.pick(State.rareIds()); Explore.gItem(id, 1); got.push(`${INGREDIENTS[id].name}×1`); break; }
        case 'tool': got.push(Explore.gTreasureTool()); break;
        case 'rumor': { const mr = Secrets.giveRumor('market'); if (mr) { got.push(`祕境傳聞：「${mr}」`); heard.push(['祕境傳聞', mr, '已記在「外出」頁']); break; } const ru = State.makeRumor(); if (ru) { got.push(`傳聞：「${ru.text}」`); heard.push(['傳聞', ru.text, '已記在「製作」頁']); } break; }
        case 'aff': for (const id of r.mates) { const c = G.companions[id]; Aff.add(c, n); got.push(`${State.name(id)}好感 +${n}`); } break;
      }
    }
    { const gt = Gather158.drop('search', mul, r); if (gt) got.push(gt); }   // v158：偶爾翻到外出用的採集道具
    if (got.length) Explore.log(`搜刮到：${got.join('、')}`, 'loot');
    else Explore.log('沒找到什麼值錢的東西。', 'dim');
    if (heard.length && !Explore.headless) UI.rumorNote('翻到一段傳聞', heard);
  },
  gStone(n) { G.stone += n; Explore.run.gain.stone += n; },
  gMoney(n) { G.money = Math.max(0, G.money + n); if (n > 0) Explore.run.gain.money += n; },
  gItem(id, n) { G.stock[id] = (G.stock[id] || 0) + n; const g = Explore.run.gain.items; g[id] = (g[id] || 0) + n; },
  // 這座祕境的妖物掉的東西要乘多少（碎裂迴廊的 FINAL_AREA.dropK；頭目不算）。b：打倒的那一隻，或牠在 ENEMIES 裡的那一筆
  dropK(b, r = Explore.run) {
    const k = r && !r.arena && !(b && b.boss) && r.area && r.area.dropK;
    return Number.isFinite(k) ? k : 1;
  },
  // v89：打倒妖物時掉的食材。d.drop 是牠平常帶的那一樣，d.drops 是另外的（大多是一點點稀有食材，extra 為 false 時不擲）
  // k：機率倍數（隨機異種 EX_ELITE_DROP、小兵 0.8）；每一樣各擲一次，最多 90%
  // v90：一樣食材 [代號, 原本的機會] 在這個等級掉的機會（還沒乘技能、異種的倍數）
  ingRate(it, L) {
    const g = it && INGREDIENTS[it[0]]; if (!g) return 0;
    const lv = Number.isFinite(L) ? L : 1;
    return it[1] * (g.rare || g.xian ? EX_DROP_LV.rare(lv) : EX_DROP_LV.common(lv));
  },
  // lv：這隻妖物這一場的等級（v90，沒給就用圖鑑上的等級）
  ingDrop(d, got, dk, k = 1, extra = true, lv) {
    const m = k * Explore.dropK(d) * (Explore.fx('herb') ? 1.3 : 1) * (Explore.fx('drop') || 1) * Mix211.val('dress', 1) * (1 + Gear211.out('food'));   // v211：菜搭出來的效果、竹簍一類的飾品
    const L = (d.drop ? [d.drop] : []).concat(extra && Array.isArray(d.drops) ? d.drops : []);
    const LV = Number.isFinite(lv) ? lv : (d.L || 1);
    for (const it of L) {
      const id = it && it[0];
      if (!INGREDIENTS[id] || Math.random() >= Math.min(0.9, Explore.ingRate(it, LV) * m)) continue;
      Explore.gItem(id, 1); got.push(`${INGREDIENTS[id].name}×1`); dk.push('i:' + id);
    }
  },
  gPotion(id, n) { G.potions[id] = (G.potions[id] || 0) + n; const g = Explore.run.gain; g.potions = g.potions || {}; g.potions[id] = (g.potions[id] || 0) + n; },
  gCurio(id, rareOk) { const before = G.curios.length; const name = State.addCurio(id, rareOk); if (G.curios.length > before) Explore.run.gain.curios.push(G.curios[G.curios.length - 1]); return name; },
  gTool(t) {
    if (State.gainTool(t)) { Explore.run.gain.tools.push(t); return `道具「${TOOLS[t].name}」`; }
    const v = Math.round((TOOLS[t].price || 600) / 2) || 300; Explore.gMoney(v); return `${U.n(v)} 文（已有「${TOOLS[t].name}」）`;
  },
  gTreasureTool() {
    const before = G.tools.length;
    const d = State.treasureTool();
    if (G.tools.length > before) Explore.run.gain.tools.push(G.tools[G.tools.length - 1]);
    else if (d.startsWith('古玩')) Explore.run.gain.curios.push(G.curios[G.curios.length - 1]);
    return d;
  },
  gRecipe(maxTier, cuisine, minTier) {
    const r = State.learnRandom(maxTier, cuisine, minTier || 1) || (cuisine ? null : State.learnRandom(maxTier));
    if (r) Explore.run.gain.recipes.push(r.name);
    return r ? r.name : null;
  },

  // ---------- 經驗 ----------
  giveExp(n, ids) {
    const r = Explore.run;
    // v211：帶著舊書一類的飾品｜kill：打倒怪物的經驗，照每個人自己的等級乘（dungeon.js 的 MON_EXP）
    const raw = n * (1 + Gear211.out('xp', r)), kill = Balance.kill, all = [];
    // v160（作者 2026-12-20）：比隊伍平均高的人拿的經驗打折（高 1 級少一成，高 10 級以上少九成；battle-02 的 Balance.hiK）
    const avg = !r.arena && typeof Balance !== 'undefined' && Balance.hiK ? Explore.avgLv(r) : null;
    for (const id of (ids || r.party)) {
      const k = avg != null ? Balance.hiK(State.lv(id), avg) : 1, gain = Math.round(raw * (kill ? monExp(State.lv(id)) : 1)); all.push(gain);
      const got = k < 1 || (kill && raw > 0) ? Math.max(1, Math.round(gain * k)) : gain;
      r.exp[id] = (r.exp[id] || 0) + got;
      const lv0 = State.lv(id);
      const ups = State.gainExp(id, got);
      if (ups.length) {
        r.ups[id] = (r.ups[id] || []).concat(ups);
        const lv = ups[ups.length - 1];
        Explore.log(`${State.name(id)}升到了 Lv ${lv}！`, 'up');   // 原本寫的加多少能力跟實際不合，拿掉
        for (const s of Skills.newAt(id, lv0, lv)) Explore.log(`${State.name(id)}習得新技能「${s.name}」！（${s.desc}）`, 'up');
        Explore.float(id, 'LV+' + ups.length, '#ffe060');
        // 升級時，體力也跟著回復一些
        Explore.heal(5 * ups.length);
      }
    }
    const lo = Math.min(...all), hi = Math.max(...all);   // 等級差很多的人拿的不一樣，寫成一段
    if (all.length) Explore.log(`經驗 +${lo === hi ? lo : lo + '～' + hi}`, 'dim');
  },
  heal(n) { const r = Explore.run; if (r.hp && typeof HP42 !== 'undefined') return Math.round(HP42.healSplit(r, n)); const before = r.pool; r.pool = Math.min(r.pool0, r.pool + n); return Math.round(r.pool - before); },

  // ---------- 事件 ----------
  // 小事件隔一陣子才容易再遇到：十天內幾乎抽不到，一個月內比較少。記在 G.evDay（舊存檔沒有這一欄，就當作都沒遇過）；
  //   外出的事件和營業中的事件（鍵名前面加 biz:）都用這個。支線要找的東西（hunt）不受影響。三天內遇過的完全不會再出現
  evRest(key) { const d = (G.evDay || {})[key], n = G.day - d; return !Number.isFinite(d) ? 1 : n < 3 ? 0 : n < 10 ? 0.05 : n < 30 ? 0.35 : 1; },
  evMark(key) { (G.evDay || (G.evDay = {}))[key] = G.day; },
  // 從這一層的事件裡抽一件。全部都是十天內遇過的，多半這次就什麼事也沒有（回傳 null）
  evPick(evs) {
    const k = (e) => e.def.hunt ? 1 : Explore.evRest(e.id);
    evs = evs.filter((e) => k(e) > 0);
    if (!evs.length) return null;
    if (evs.every((e) => k(e) < 0.1) && Math.random() < 0.7) return null;
    return U.weighted(evs.map((e) => [e, (e.def.weight || 1) * k(e)]));
  },
  eventPool(f) {
    const x = Explore.ctx(), out = [];
    for (const id in EX_EVENTS) {
      const d = EX_EVENTS[id];
      if (!d.floors || !d.floors.includes(f.id)) continue;
      if (d.once && G.dungeon.flags['ev_' + id]) continue;
      if (Explore.run.seen[id]) continue;
      if (!Explore.evOK(d, x)) continue;
      out.push({ id, def: d });
    }
    for (const e of NIGHT_EVENTS) {
      if (!(EVENT_FLOORS[e.id] || []).includes(f.id)) continue;
      if (Explore.run.seen[e.id]) continue;
      if (e.cond && !e.cond(x)) continue;
      out.push({ id: e.id, def: e });
    }
    return out;
  },
  event(def, id, x) {
    x = x || Explore.ctx();
    if (def.once) G.dungeon.flags['ev_' + id] = true;
    Explore.run.seen[id] = true;
    G.dungeon.seen = G.dungeon.seen || {};
    G.dungeon.seen[id] = true;
    Explore.evMark(id);
    const ev = def.make(x);
    Explore.log(`✦ ${ev.title}：${ev.text}`, 'event');
    if (def.boss) {
      ev.extra = Explore.bossTipHTML(def.boss);
      // v39：頭目是帶著菜召喚出來的，不再有「先原地調息」
    }
    Explore.render();
    Explore.showEvent(ev, (res) => {
      if (res) Explore.log(res, 'result');
      if (Explore.run && Explore.run.restAgain) { Explore.run.restAgain = false; return Explore.event(def, id, x); }
      const pf = Explore.run.pendingFight;
      if (pf) { Explore.run.pendingFight = null; return Explore.startBattle(Explore.lvSpec(typeof pf.id === 'string' ? { id: pf.id } : pf.id), pf.opts); }   // 劇情引發的戰鬥也照周目調整等級
      if (Explore.run.pool <= 0) return Explore.finish(true);
      Explore.render();
    });
  },
  // 預設：用對話框一句一句演（v159，ui-06.js 的 Talk159）；頭目事件要放頭目提示、無頭測試，照舊用彈窗。無頭測試時會被覆寫
  showEvent(ev, done) {
    if (!ev.extra && !Explore.headless) return Talk159.play(ev, done);
    const r = Explore.run;
    const sp = r.mate ? UI.speaker(r.mate) : null;
    const pt = sp && sp.look ? `<img class="ev-pt" src="${portraitURL(sp.look, 5)}" alt="">` : '';
    const gx = (t) => (typeof Gender !== 'undefined' ? Gender.tx(t, 'narr') : t);
    const wrap = (title, text, extra) => `<div class="ev-wrap">${pt}<div><h2>${gx(title)}</h2><p>${gx(text)}</p>${extra || ''}</div></div>`;
    const choices = Talk159.fit(ev.choices).map(c => {
      const ok = !c.req || c.req();
      return { text: gx(c.text) + (ok ? '' : `<small>（${c.reqText}）</small>`), disabled: !ok, cls: ok ? '' : 'dim',
        fn: () => { const res = c.fn(); UI.renderTop(); Explore.render(); UI.modal(wrap(ev.title, res), [{ text: '繼續', cls: 'primary', fn: () => done(res) }], { noClose: true }); } };
    });
    UI.modal(wrap('✦ ' + ev.title, ev.text, ev.extra), choices, { noClose: true, choices: true });   // v163：選項直排（ui-06 的 Choice163）
  },

  // 事件可用的操作（相容舊的夜間事件）
  ctx() {
    const r = Explore.run;
    const who = r.mate || 'player', c = G.companions[who];
    const x = {
      G, who, c, name: State.name(who), floor: Explore.floorDef(), run: r,
      // 事件檢定用面板上「本身」的能力（隊伍裡最高的那一位），和畫面上看到的數字一致
      attr: k => Math.max(...r.party.map(id => (G.companions[id] && G.companions[id].attr && G.companions[id].attr[k]) || 0)),
      pattr: k => G.companions.player.attr[k],
      has: tag => Explore.has(tag),
      with: id => r.party.includes(id),
      recruited: id => !!G.companions[id],
      affTo(id, n) { const c = G.companions[id]; if (c && id !== 'player') Aff.add(c, n); },
      stone(n) { if (n > 0) Explore.gStone(n); else G.stone = Math.max(0, G.stone + n); },
      money(n) { Explore.gMoney(n); },
      item(id, n) { Explore.gItem(id, n); },
      curio(id, rareOk) { return Explore.gCurio(id, rareOk); },
      payCurio() {
        if (!G.curios.length) return '一枚銅錢';
        let bi = 0;
        G.curios.forEach((k, i) => { if (CURIOS[k].value < CURIOS[G.curios[bi]].value) bi = i; });
        const id = G.curios.splice(bi, 1)[0];
        return CURIOS[id].name;
      },
      tool() { return Explore.gTreasureTool(); },
      giveTool(t) { return Explore.gTool(t); },
      recipe(maxTier, cuisine) { return Explore.gRecipe(maxTier, cuisine, cuisine ? 1 : 2); },
      dish(maxTier, cuisine, minTier) { const d = State.tellRandom(maxTier, cuisine, minTier); return d ? d.name : null; },   // 聽到、看到一道菜要用的材料（記成傳聞，不是直接學會）
      rumor() { const ru = State.makeRumor(); return ru ? ru.text : null; },
      randRare() { return U.pick(State.rareIds()); },
      treasure() {
        const depth = r.fi + 1;
        const k = U.weighted([['curio', 52], ['tool', 10 + depth * 2], ['recipe', 18], ['rare', 15 + depth]]);
        if (k === 'tool') return Explore.gTreasureTool();
        if (k === 'recipe') { const name = x.dish(State.month() >= 6 || depth >= 4 ? 4 : 3, null, 3); if (name) return `古食譜殘頁（${Cookbook.memo(name)}）`; }
        if (k === 'rare') { const id = x.randRare(); Explore.gItem(id, 1); return `${INGREDIENTS[id].name} ×1`; }
        return `古玩「${Explore.gCurio(null, State.month() >= 6 || depth >= 4)}」`;
      },
      aff(n) { for (const id of r.mates) Aff.add(G.companions[id], n); },
      potion(id, n) { Explore.gPotion(id, n || 1); return POTIONS[id].name; },
      stamina(n) { if (!r.arena && typeof HP48 !== 'undefined') return HP48.event(r, n); if (n > 0) Explore.heal(n); else r.pool = Math.max(1, r.pool + n); },
      rep(n) { G.rep = Math.max(0, G.rep + n); },
      booking(n) { G.bookings = (G.bookings || 0) + n; },
      exp(n) { Explore.giveExp(n); },
      buff(kind, v) { r.buffs[kind] = v; },
      flag(k, v) { if (v === undefined) return !!G.dungeon.flags[k]; G.dungeon.flags[k] = v; if (v) Story.found(k); return v; },
      boss(id) { return !!G.dungeon.bosses[id]; },
      fight(id, opts) { r.pendingFight = { id, opts: opts || {} }; },
    };
    return x;
  },

  // ---------- 戰鬥（自動） ----------
  pickEnemy(f) {
    const e = U.pick(f.enemies);
    return Array.isArray(e) ? { id: e[0], L: e[1] } : { id: e };
  },
  // 整個遊戲第一次在後山礦坑開打，固定是兩隻老鼠；還沒打過，第一層也找不到往下的路（作者 2026-12-23）
  // G.dungeon.flags.mineRats：1 還沒打過、0 打過了（開新遊戲、讀檔時設，startBattle 時清掉）；二周目以後不管
  mineRats(r = Explore.run) {
    return !!(r && r.areaId === MINE_RATS.area && !r.arena && G.dungeon.flags.mineRats && !Cycle.ng());
  },
  // 隨機遇到這一層的妖物；mul：打贏以後這次搜刮的份量
  meet(f, mul) {
    if (!Explore.mineRats()) return Explore.encounter(Explore.pickEnemy(f), Explore.ngElite(), { f, mul });
    const [lead, ...adds] = Array.from({ length: MINE_RATS.n }, () => ({ id: MINE_RATS.id, L: MINE_RATS.L }));
    return Explore.encounter(Object.assign(lead, { adds }), {}, { f, mul });
  },
  // v86：妖物在畫面上叫什麼（以前精英在名字前面加 ★；v86elite.js 換成異種自己的名字）
  foeName(id, opts) { const d = ENEMIES[id]; return d ? d.name : String(id); },
  // v86：遇敵畫面判斷危險程度用的等級（v86elite.js 讓異種看起來高幾級）
  dangerLv(en, L) { return L; },
  // 一隻妖物這次的等級（傳入、傳回都是 { id, L }）。二周目以後、某些地區會再往上：v26world、v39bal 包這一個
  lvSpec(m) { return m; },
  // v245：劇情裡直接開打的那一隻這次是幾級（寫在按鈕上，跟 event() 開打時算的一樣）
  foeLv(id, L) { const m = Explore.lvSpec(L ? { id, L } : { id }); return m.L || ENEMIES[id].L; },
  // v100：遇到妖物的機會（埋伏、探索都經過這裡；v100pot.js 的引獸散會包它）
  encRate(p) { return p; },
  // 遇敵：讓玩家選擇戰鬥或逃走（逃走＝放棄這次探索的收穫，但留在原地）
  encounter(spec, opts = {}, loot = null) {
    const r = Explore.run;
    if (typeof spec === 'string') spec = { id: spec };
    // v11：一般妖物常常成群出沒（1～3 隻）
    const f0 = Explore.floorDef();
    if (!spec.adds && !r.arena && !ENEMIES[spec.id].boss && f0 && f0.enemies && f0.enemies.length) {
      const n = Math.min(U.weighted(EX_GROUP_W(r.fi)) - 1, opts.elite ? 1 : 2);
      spec.adds = Array.from({ length: n }, () => Explore.pickEnemy(f0)).filter(m => ENEMIES[m.id] && !ENEMIES[m.id].boss);
    }
    // 帶頭的和同夥都照同一套調整等級（以前只調帶頭的，二周目的同夥還停在一周目的等級）
    spec = Explore.lvSpec(spec);
    if (spec.adds) spec.adds = spec.adds.map((m) => Explore.lvSpec(m));
    r.encounter = { spec, opts, loot };
    const d = ENEMIES[spec.id];
    Explore.log(`${Explore.foeName(spec.id, opts)}（Lv ${spec.L || d.L}）${(spec.adds || []).length ? `帶著${Explore.groupText(spec.adds)}` : ''}擋住了去路！`, 'fight');
    if (typeof Bestiary !== 'undefined') { Bestiary.seen(spec.id); for (const m of spec.adds || []) Bestiary.seen(m.id); }
    Explore.anim.enemyIn = 1;
    Explore.mon(spec.id, 'enc');
    if (Explore.headless) return Explore.decide(Explore.headlessPolicy ? Explore.headlessPolicy(r, spec) : 'fight');
    Feed206.sniff(r);   // v206：食盒裡有牠愛吃的菜
    Explore.render();
  },
  decide(kind) {
    const r = Explore.run, e = r && r.encounter;
    if (!e || r.over) return;
    r.encounter = null;
    if (kind === 'flee') {
      Explore.mon(e.spec.id, 'flee');
      Explore.log('你們悄悄退開，避開了這場戰鬥，不過這一次什麼也沒找到。', 'dim');
      return Explore.render();
    }
    Explore.startBattle(e.spec, Object.assign({}, e.opts, { loot: e.loot, fromEnc: true }));
  },
  startBattle(spec, opts = {}) {
    const r = Explore.run;
    if (Explore.mineRats(r)) G.dungeon.flags.mineRats = 0;
    r.showFoe = null;
    if (typeof HP42 !== 'undefined') HP42.init(r);
    if (typeof spec === 'string') spec = { id: spec };
    else if (Array.isArray(spec)) spec = { id: spec[0], L: spec[1] };
    const d = ENEMIES[spec.id];
    const L = spec.L || d.L, P = lvPow(L);   // P：戰鬥強度（等級換算）
    const M0 = d.boss ? EX_BOSS : EX_NORMAL;
    const M = opts.elite && !d.boss ? { hp: M0.hp * EX_ELITE.hp, atk: M0.atk * EX_ELITE.atk, def: M0.def * EX_ELITE.def, exp: M0.exp * EX_ELITE.exp } : M0;
    const hp = Math.round((20 + 12 * P) * (d.hp || 1) * M.hp * (opts.weak || 1) * (r.party.length > 2 ? 1.5 : 1)); // 三人同行：敵人更耐打（2026-12-21 作者：1.4 → 1.5）
    r.battle = {
      id: spec.id, d, L, name: d.boss ? d.name : Explore.foeName(spec.id, opts), boss: !!d.boss, elite: !!opts.elite, after: opts.after || null, loot: opts.loot || null,
      enc: !!opts.fromEnc,   // 2026-12-21：祕境裡隨機遇到的戰鬥（battle-11 v117tune 的 ENC117 只乘這種）
      hp, hpMax: hp, atk: (4 + 2.2 * P) * (d.atk || 1) * M.atk, def: 0.8 * P * (d.def || 1) * M.def,
      exp: Math.round((8 + 5 * P) * M.exp), tags: d.tags || [],
      round: 1, actor: null, stun: false, stunTried: false, broken: false, charging: false, defend: {}, guard: null, used: {}, potionUsed: false,
      mech: d.boss && BOSS_MECH[d.mech] ? d.mech : null, potLeft: Explore.potCap(d, r), rage: 0, holy: false, brokenAt: 0, charm: {}, lastReflect: 0,
      adds: [],
    };
    Explore.lastFoes = null;
    // v11：頭目帶小兵；一般妖物成群
    if (!r.arena && !d.arena) {
      const list = d.boss && !opts.noAdds ? Explore.minionsFor(spec.id) : (spec.adds || []);
      r.battle.adds = list.map((m, i) => Explore.mkFoe(m, d.boss ? EX_MINION : EX_ADD, i));
      Explore.nameFoes(r.battle);
      if (d.boss) r.battle.hp = r.battle.hpMax = Math.round(r.battle.hpMax * (r.battle.adds.length ? EX_MINION.bossHp : 1));
    }
    r.fast = false;
    if (typeof Bestiary !== 'undefined') Bestiary.seen(spec.id);
    if (!opts.fromEnc) Explore.anim.enemyIn = 1;
    Explore.mon(spec.id, 'start');
    const ad = r.battle.adds;
    Explore.log(d.arena ? `【踢館・比武】${d.name}擺開了架勢！` : d.boss ? `【頭目戰】${d.name} 出現了！${ad.length ? `身邊還跟著${ad.map(a => a.name).join('、')}！` : ''}` : `與${r.battle.name}（Lv ${L}）${ad.length ? `等 ${ad.length + 1} 隻妖物` : ''}交戰！`, d.boss ? 'boss' : 'fight');
    if (d.boss && ad.length) Explore.log(G.tactic === 'assault' ? '戰法是「猛攻」，大家不理小兵，直接打頭目。' : '大家先收拾頭目身邊的小兵。', 'dim');
    if (d.boss) Explore.shake = 0.5;
    if ((r.battle.mech || d.h245) && !(!d.arena && (VAR97.of(spec.id) || {}).mech === 'none')) { const MI = d.mechInfo || BOSS_MECH[d.mech]; Explore.log(`【${MI.name}】${MI.tip}`, 'boss'); }
    { const mw = [r.battle, ...ad].filter(x => Explore.mirror(x)).map(x => x.name); if (mw.length) Explore.log(`【鏡壁】${[...new Set(mw)].join('、')}身上有鏡壁，群體攻擊沒有作用。`, 'boss'); }   // v16
    if (d.boss) Explore.log(`${d.arena ? '比武' : '頭目戰'}中最多只能用 ${Explore.potCap(d)} 次藥品。目前戰法：「${Explore.tactic().name}」。`, 'dim');
    if (typeof Journal !== 'undefined' && !r.arena) Journal.onBattle(r.battle);
    Explore.passiveAuras(r.battle);
    if (opts.fed206) Feed206.start(r.battle, opts.fed206);   // v206：拿菜引開牠們，趁牠們在吃先動手
    Explore.render();
    Explore.later(() => Explore.round(), 650);
  },
  tactic() { return TACTICS[G.tactic] || TACTICS.balanced; },
  // 怪物頭上的氣泡：會說話的講台詞，其他的冒出心情
  mon(id, ev) {
    if (Explore.headless || typeof document === 'undefined' || typeof Bestiary === 'undefined') return;
    const t = Bestiary.line(id, ev);
    if (!t) return;
    const A = Explore.monAnchor || (Explore.monAnchor = { mon: true, x: 240, y: 110 });
    A.t = performance.now();
    Explore.speechQ = Explore.speechQ || [];
    const text = ev === 'ko' ? Mon207.who(t.text) : t.text;   // v207：打倒一位夥伴時說的話
    Explore.speechQ.push({ m: A, text, pri: ENEMIES[id] && ENEMIES[id].boss ? 2 : 1, cls: t.mood ? 'mood mon' : 'mon' + Mon207.cls(id, text) });
    if (Explore.speechQ.length > 6) Explore.speechQ.shift();
  },
  // 打中敵人：回傳傷害，被閃過回傳 -1。o.mag 術法｜o.holy 剋制技能｜o.broken 這一擊無視防禦｜o.counter 反擊
  hitEnemy(raw, crit, id, o = {}) {
    const r = Explore.run, b = r.battle, T = Explore.tactic();
    b.lastReflect = 0;
    if (b.mech === 'evade' && !o.mag && !o.counter && !o.sure && !o.qi && Math.random() < (G.tactic === 'break' ? 0.12 : 0.45)) {
      Explore.floatEnemy('閃', '#c8a8ff');
      Explore.emit('dodge', { foe: true });
      Explore.anim.lunge = { id, t: 0.25 };
      Explore.mon(b.id, 'evade');
      return -1;
    }
    const def = b.broken || o.broken || o.pierce ? 0 : b.def * (typeof Res65 !== 'undefined' ? Res65.defK(b) : 1);   // v16：pierce 只無視防禦值，不破甲｜v65：弱化時防禦下降
    let dmg = raw * T.dmg * Explore.backK(b) * U.rand(0.88, 1.12) * (typeof Bestiary !== 'undefined' ? Bestiary.dmgBonus(b.id) : 1) * (r.arena ? (Explore.fx('duelDmg') || 1) : 1) - def;   // v12：比武的被動加成
    const brk = G.tactic === 'break';   // 破招：甲殼減傷減半
    if (b.soft242) dmg *= b.soft242;   // v242：生命很多、可是比較好打穿的頭目（battle-11 的 BOSS117.SOFT）
    if (!b.broken && b.mech === 'armor' && !o.mag) { const [sh, hit] = b.shell || EX_SHELL; dmg *= o.broken ? hit : brk ? (1 + sh) / 2 : sh; }   // 熔岩甲殼：甲殼完好時，刀劍拳腳只剩三成
    if (!b.broken && !o.broken && b.mech === 'plate') { const p = (b.shell || EX_PLATE)[0]; dmg *= brk ? Math.min(1, (1 + p) / 2 + 0.1) : p; }   // 偃甲：銅甲完好時所有傷害只剩 EX_PLATE 那幾成，破招時少擋一大半
    if (b.mech === 'tide' && !o.qi && Explore.tideHigh(b) !== !!o.mag) dmg *= brk ? 0.7 : 0.45;   // v13：劍氣不受潮汐影響    // 潮汐：漲潮物理難傷、退潮術法難傷
    { const MX = b.mech && BOSS_MECH[b.mech]; if (MX && MX.hit) dmg = MX.hit(b, dmg, o, brk); }   // v15：新頭目特性（abyss.js）
    if (b.boss && b.adds && b.adds.length && !Explore.liveAdds(b).length) dmg *= EX_MINION.alone;   // v11：小兵都倒了，頭目孤立無援
    dmg = Math.max(1, Math.round(dmg));
    b.hp = Math.max(0, b.hp - dmg);
    if (o.holy) b.holy = true;
    if (b.hp > 0 && !b.saidLow && b.hp < b.hpMax * 0.25) { b.saidLow = b.saidHurt = true; Explore.mon(b.id, 'low'); }
    else if (b.hp > 0 && !b.saidHurt && b.hp < b.hpMax * 0.5) { b.saidHurt = true; Explore.mon(b.id, 'hurt'); }
    if (b.mech === 'reflect' && !o.mag && !o.counter && !o.qi && b.hp > 0) {
      const back = Explore.backDmg(id, dmg * 0.3 * T.taken);
      HP42.recoil(r, id, back); b.lastReflect = back;
      Explore.float(id, '-' + back, '#ff8080');
    }
    Explore.floatEnemy(dmg + '', crit ? '#ffa030' : '#ffffff', crit);
    Explore.anim.lunge = { id, t: 0.25 };
    Explore.anim.enemyHit = 0.25;
    Explore.impact({ crit, dmg, counter: !!o.counter, ko: b.hp <= 0, big: b.boss });
    if (!o.counter) Explore.hitSpark(b, crit);
    return dmg;
  },
  // 被定住以後會有防備、兩回合內定不住的敵人：頭目、異種（異種是作者 2026-12-23 加的）
  stunWary(x) { return !!(x && (x.boss || x.el86)); },
  winding(b) { return !!(b && ((b.k72 && b.k72.cur) || (b.ph113 && b.ph113.cur))); },   // 正在蓄殺招（這段時間 stunImm 借來當「定不住」的記號）
  stunImmune(x) { const b = (Explore.run && Explore.run.battle) || x; return !!(Explore.stunWary(x) && x.stunImm && (b.round || 0) <= x.stunImm); },
  reflectNote(b) { return b.lastReflect ? `，${(b.d.mechInfo && b.d.mechInfo.refl) || '被劍意反震'}（${b.actor ? State.name(b.actor) : ''}生命 -${b.lastReflect}）` : ''; },
  // 戰法「堅守」（作者 2026-12-26）：頭目蓄力的那一招（平常的重擊、殺招都算）真的打出來，而且有人防禦或護體擋著，還站著的每個人下一次打中對手時傷害 ×TACTICS.guard.back
  //   b.back 記著誰還沒用掉；補血、吃藥不算用掉。中途換成別的戰法就沒有這個效果
  heldOff(b) {
    const r = Explore.run;
    if (!r || r.over || r.battle !== b || !b.boss || !(b.hp > 0) || G.tactic !== 'guard' || !(b.guard || Object.keys(b.defend).length)) return;
    const up = r.party.filter((id) => !(r.down && r.down[id]));
    if (!up.length) return;
    b.back = {}; b.backUsed = null; b.backSay = true;
    for (const id of up) b.back[id] = true;
    Explore.log('大家擋下了這一招，正好趁機反擊！', 'good');
  },
  backK(b) {
    const id = b && b.actor;
    if (!id || !b.back || !b.back[id] || G.tactic !== 'guard') return 1;
    b.backUsed = id;
    if (b.backSay) { b.backSay = false; Explore.callout(id, '換我們了！'); }   // 只有第一個出手的人喊
    return TACTICS.guard.back;
  },
  // 一位隊員出手（依 autoPlan 自動決定）
  // v25：done(ms) 在這個人出完手之後呼叫（ms＝下一個行動前要停多久）；快轉／無頭時同步跑完
  memberAct(id, done) {
    const r = Explore.run, b = r.battle, name = State.name(id);
    done = done || (() => {});
    delete b.defend[id]; if (b.guard === id) b.guard = null;   // v25：防禦、護體撐到自己下一次出手為止
    if (b.backUsed) { delete b.back[b.backUsed]; b.backUsed = null; }
    b.actor = id;
    if (b.charm && b.charm[id]) {
      delete b.charm[id];
      Explore.log(`${name}被魅惑了，這回合只是呆站著。`, 'hurt');
      return done(Explore.pace('idle'));
    }
    const plan = autoPlan(id, b, r);
    const go = () => {
      if (Explore.run !== r || r.battle !== b || r.over) return;
      const info = Explore.memberDo(id, plan) || {};
      const ms = Explore.pace(plan.kind, info, plan);
      if (info.ko && Explore.chaseOk(id, r, b)) return Explore.chase(id, r, b, ms, done, 1);
      done(ms);
    };
    if (Explore.sync(r)) return go();
    Explore.windup(id, plan);
    Explore.render();
    Explore.beat(go, Explore.pace('windup', null, plan));
  },
  // 2026-12-22 作者：戰鬥要更有刺激感。打倒一隻、旁邊還有妖物時，同一個人馬上再補一下普通攻擊（EX_CHASE.k），又打倒就再追一次（最多 EX_CHASE.n 次）。頭目、比武沒有
  chaseOk(id, r, b) { return !b.boss && !r.arena && !r.over && r.battle === b && b.hp > 0 && !(r.down && r.down[id]); },
  chase(id, r, b, ms, done, n) {
    Explore.beat(() => {
      if (!Explore.chaseOk(id, r, b)) return done(0);
      Explore.callout(id, n > 1 ? '再來！' : '乘勝追擊！');
      Explore.emit('swing', { id, kind: Explore.swingKind(id) });
      const info = Explore.memberDo(id, { kind: 'attack', chase: true }) || {}, m2 = Explore.pace('attack', info);
      if (info.ko && n < EX_CHASE.n && Explore.chaseOk(id, r, b)) return Explore.chase(id, r, b, m2, done, n + 1);
      done(m2);
    }, ms);
  },
  // 普通攻擊的力道：照這個人物攻、術法比較高的那一邊（2026-12-22：靠靈力的人普攻原本照武力算，還沒學會攻擊招式的時候幾乎打不動）
  hitAtk(id) { return Math.max(Explore.atk(id), Explore.mag(id)); },
  // 這個人打出會心的機會：洞察加上全隊的加成
  critP(id) { return (Explore.critRate ? Explore.critRate(id) : G.companions[id].attr.speed / 300) + (Explore.fx('crit') || 0); },   // v21：矯健
  // 真正出手。回傳 { crit, ko }（給節奏用）
  memberDo(id, plan) {
    const r = Explore.run, b = r.battle, name = State.name(id);
    const info = { crit: false };
    let crit = Math.random() < Explore.critP(id);
    if (plan.kind === 'potion') {
      const p = POTIONS[plan.potion];
      G.potions[plan.potion]--;
      b.potionUsed = true;
      if (b.potLeft != null) b.potLeft--;
      Explore.emit('potion', { id, potion: plan.potion });
      if (p.qi) {   // v25：回氣藥
        const q = Explore.qiAdd(p.all ? null : id, p.qi, r);
        Explore.float(id, '+' + q, '#80c0ff');
        Explore.cast(id, { vfx: 'potion' }, p.all ? ['party'] : [id], true);
        Explore.log(`${name}趁隙服下「${p.name}」，${p.all ? '全隊' : ''}真氣回復 ${q}。（剩 ${G.potions[plan.potion]} 個${b.potLeft != null ? `・這場還能再用 ${b.potLeft} 次` : ''}）`, 'good');
        return info;
      }
      if (r.hp && typeof HP42 !== 'undefined') {   // v42c：單體的藥給傷得最重的人，全體的分給大家
        HP42.potionHeal(id, plan.potion, plan.target, `（剩 ${G.potions[plan.potion]} 個${b.potLeft != null ? `・這場還能再用 ${b.potLeft} 次` : ''}）`);
        return info;
      }
      const n = Explore.heal(Math.round(p.heal * (Explore.fx('potion') || 1)));
      Explore.float(id, '+' + n, '#60ff80');
      Explore.cast(id, { vfx: 'potion' }, ['party'], true);
      Explore.log(`${name}趁隙服下「${p.name}」，生命回復 ${n}。（剩 ${G.potions[plan.potion]} 個${b.potLeft != null ? `・這場還能再用 ${b.potLeft} 次` : ''}）`, 'good');
      return info;
    }
    if (plan.kind === 'defend') { b.defend[id] = true; Explore.emit('guard', { id, arm: true }); Explore.log(`${name}擺出防禦架勢。`, 'dim'); return info; }
    const tg = Explore.aimMain(plan, b) ? b : Explore.target(b);
    const on = Explore.liveAdds(b).length ? b.name : '';
    info.crit = crit;
    if (plan.kind === 'attack') {
      Explore.qiAdd(id, Math.max(2, Math.round(Explore.qiMax(id, r) * (typeof QI_REGEN !== 'undefined' ? QI_REGEN.attack : 0.04))), r);   // v25：普攻回一點真氣（比例看 QI_REGEN，v25balance 調成 3%）
      if (plan.dry) Explore.emit('qiOut', { id });
      if (tg !== b) {
        const dmg = Explore.hitAdd(tg, Explore.hitAtk(id) * (plan.chase ? EX_CHASE.k : 1) * (crit ? 1.6 : 1), crit, id);
        Explore.log(`${name}${plan.chase ? '順勢追擊' : '攻擊'}${tg.name}，造成 ${dmg} 點傷害${crit ? '（會心！）' : ''}。`);
        if (tg.hp <= 0) { Explore.addDown(tg); info.ko = true; }
        return info;
      }
      const dmg = Explore.hitEnemy(Explore.hitAtk(id) * (plan.chase ? EX_CHASE.k : 1) * (crit ? 1.6 : 1), crit, id);
      if (dmg < 0) { Explore.log(`${name}攻擊，卻被${b.name}閃了過去！`, 'dim'); return info; }
      Explore.log(`${name}${plan.chase ? '順勢追擊' + (on || b.name) : '攻擊' + on}，造成 ${dmg} 點傷害${crit ? '（會心！）' : ''}${Explore.reflectNote(b)}。`);
      info.ko = b.hp <= 0;
      return info;
    }
    const s = plan.skill;
    { const qc = Explore.qiCost(s); if (qc) { Explore.qiAdd(id, -qc, r); Explore.float(id, '-' + qc, '#80b0ff'); } }   // v25：主動技能耗真氣（不再扣綜合體力）
    Skills.spend(b, id, s);
    if (s.type === 'heal' && r.hp && typeof HP42 !== 'undefined') {   // v42c：單體／全體回復
      HP42.healSkill(id, s, Math.round(s.base + G.companions[id].attr[s.k] * s.mul), plan);
    } else if (s.type === 'heal') {
      const n = Explore.heal(Math.round(s.base + G.companions[id].attr[s.k] * s.mul));
      Explore.float(id, '+' + n, '#60ff80');
      Explore.cast(id, s, ['party']);
      Explore.emit('heal', { id });
      Explore.log(`${name}使出「${s.name}」，大家的生命回復 ${n}。`, 'good');
    } else if (s.type === 'guard') {
      { const gm = (s.gW ? s.gW[0] : 0.45) * (s.gK || 1); if (!b.guard || b.guardM == null || gm <= b.guardM) { b.guard = id; b.guardName = s.name; b.guardK = s.gK || 1; b.guardC = s.gC || 0.6; b.guardW = s.gW || null; b.guardP = Number.isFinite(s.gP) ? s.gP : 1; b.guardM = gm; } }   // v20：技能等級
      Explore.cast(id, s, ['party']);
      Explore.emit('guard', { id, skill: true });
      Explore.log(`${name}運起「${s.name}」，渾身泛起金光！`, 'good');
    } else if (s.type === 'buff') {   // v21：樂曲——這場戰鬥全隊出手變重
      b.buffMul = Math.max(b.buffMul || 1, 1 + (s.amt || 0.15));
      Explore.cast(id, s, ['party']);
      Explore.emit('buff', { id });
      Explore.log(`${name}奏起「${s.name}」，大家的攻擊提高了 ${Math.round((b.buffMul - 1) * 100)}%！`, 'good');
    } else {
      const base = s.type === 'mag' ? Explore.mag(id) : Explore.atk(id);
      if (s.crit === true || (typeof s.crit === 'number' && Math.random() < s.crit)) crit = true;   // v102：crit 寫數字就是會心的機會（蘇嵐的青嵐劍訣 0.5）
      info.crit = crit;
      const duel = r.arena && s.duelMul ? s.duelMul : 1;   // v12：比武加成
      const vsOn = (tags) => { if (s.vs) for (const t of tags) if (s.vs[t]) return s.vs[t]; return 1; };
      // v12：全體攻擊——小兵、同夥和主將一起打
      if (s.aoe) {
        const adds = Explore.liveAdds(b);
        Explore.cast(id, s, [...adds, b]);
        const parts = [], wall = [];   // v16：鏡壁——群體攻擊對身上有鏡面的敵人無效
        for (const a of adds) {
          if (Explore.mirror(a)) { wall.push(a.name); Explore.wallFloat(a); continue; }
          parts.push(`${a.name} ${Explore.hitAdd(a, base * s.mul * vsOn(a.tags) * duel * (crit ? 1.6 : 1), crit, id, { broken: !!s.broken })}`);
        }
        const vm = vsOn(b.tags), holy = vm > 1;
        const conv = !adds.length && s.converge ? s.converge / s.mul : 1;   // v13：萬劍歸宗——只剩一個敵人時，萬劍歸於一處
        let dmg = null;
        if (Explore.mirror(b)) { wall.unshift(b.name); Explore.wallFloat(b); }
        else {
          dmg = Explore.hitEnemy(base * s.mul * conv * vm * duel * (crit ? 1.6 : 1), crit, id, { mag: s.type === 'mag', holy, broken: !!s.broken, sure: !!s.sure, qi: !!s.qi });
          parts.unshift(dmg < 0 ? `${b.name}閃了過去` : adds.length ? `${b.name} ${dmg}` : `${dmg}`);
        }
        const note = holy && b.mech === 'regen' && dmg != null && dmg >= 0 ? `，${b.name}的屍氣被壓住了` : '';
        const wn = wall.length ? `${wall.join('、')}身上的鏡壁把招式彈開了` : '';
        if (!parts.length) Explore.log(`${name}使出「${s.name}」，可是${wn}，這一招沒有打中任何人。`, 'dim');
        else Explore.log(`${name}使出「${s.name}」！${adds.length ? `${wall.length ? '' : '所有敵人都被打中，'}${parts.join('、')}` : conv > 1 ? `${s.convTxt || '劍氣全落在同一個敵人身上'}，造成 ${parts[0]}` : `造成 ${parts[0]}`} 點傷害${crit ? '（會心！）' : ''}${note}${Explore.reflectNote(b)}${wn ? `；${wn}` : ''}！`, 'skill');
        if (typeof Res65 !== 'undefined' && parts.length) Res65.afterSkill(s, [...adds.filter((a) => a.hp > 0 && !wall.includes(a.name)), ...(dmg != null && dmg >= 0 && b.hp > 0 ? [b] : [])], id);   // v65：中毒、弱化
        for (const a of adds) if (a.hp <= 0) { Explore.addDown(a); info.ko = true; }
        if (b.hp <= 0) info.ko = true;
        return info;
      }
      let mul = s.mul * duel, holy = false;
      if (s.vs) for (const t of tg.tags) if (s.vs[t]) { mul *= s.vs[t]; holy = true; break; }
      Explore.cast(id, s, [tg]);
      if (tg !== b) {
        const dmg = Explore.hitAdd(tg, base * mul * (crit ? 1.6 : 1), crit, id, { broken: !!s.broken || !!s.pierce });
        let note = Explore.shatter(tg, s);
        if (s.stun && tg.hp > 0) {
          if (Explore.stunImmune(tg) || (s.stunP && Math.random() >= s.stunP) || (typeof Res65 !== 'undefined' && !Res65.stunOk(tg))) note = `，但${tg.name}沒被定住`;   // v65：抗定
          else { tg.stun = true; if (Explore.stunWary(tg)) tg.stunImm = Infinity; note = `，${tg.name}${s.stunText || '被纏住了'}`; Explore.emit('stun', { add: true }); }
        }
        Explore.log(`${name}對${tg.name}使出「${s.name}」，造成 ${dmg} 點傷害${crit ? '（會心！）' : ''}${note}！`, 'skill');
        if (typeof Res65 !== 'undefined' && tg.hp > 0) Res65.afterSkill(s, [tg], id);   // v65：中毒、弱化
        if (tg.hp <= 0) { Explore.addDown(tg); info.ko = true; }
        return info;
      }
      const wasBroken = b.broken;
      const dmg = Explore.hitEnemy(base * mul * (crit ? 1.6 : 1), crit, id, { mag: s.type === 'mag', holy, broken: !!s.broken, pierce: !!s.pierce, sure: !!s.sure, qi: !!s.qi });   // v16：pierce 這一擊無視防禦（不會擊碎護甲）
      if (dmg < 0) { Explore.log(`${name}使出「${s.name}」，卻被${b.name}閃了過去！`, 'dim'); return info; }
      let note = (duel > 1 ? '（比武加成）' : '') + Explore.shatter(b, s);
      if (s.weak && b.hp > 0 && !(s.weakDuel && r.arena)) { b.weak = Math.min(b.weak || 1, s.weak); note += `，${s.weakTxt ? s.weakTxt.replace('%s', b.name) : `看穿了${b.name}的招路`}（下一次出手的力道 -${Math.round((1 - s.weak) * 100)}%）`; }
      if (s.weakDuel && r.arena && b.hp > 0) { b.weak = s.weakDuel; note += `，鎖住了${b.name}的手腕（下一次出手的力道 -${Math.round((1 - s.weakDuel) * 100)}%）`; }
      if (s.stun) {
        b.stunTried = true;
        if (Explore.stunImmune(b)) note += Explore.winding(b) ? `，但${b.name}正全力蓄勢，定不住` : b.stunImm === 9999 ? `，但${b.name}已經定不住了` : `，但${b.name}剛掙脫過定身，還有防備`;   // v13：頭目被定住後，兩回合內定不住
        else if (b.boss ? Math.random() < (G.tactic === 'break' ? 0.8 : 0.5) * (s.bossStun || 1) * ((typeof MSK42 !== 'undefined' && MSK42.STUN) || 1) * (typeof Res65 !== 'undefined' ? Res65.stunK(b) : 1) : !(s.stunP && Math.random() >= s.stunP) && (typeof Res65 === 'undefined' || Res65.stunOk(b))) { b.stun = true; if (Explore.stunWary(b)) b.stunImm = Infinity; note = `，${b.name}${s.stunText || '被纏住了'}`; Explore.mon(b.id, 'stun'); Explore.emit('stun', {}); }   // v65：抗定
        else note = `，但${b.name}${s.stunFail || '掙脫了藤蔓'}`;
      }
      if (s.interrupt && b.boss && b.charging && b.hp > 0) {   // v44：打斷蓄力
        b.stunTried = true;
        if (Math.random() < s.interrupt) { b.charging = false; note += `，${b.name}蓄起的力量被打散了`; }
        else note += `，沒能打斷${b.name}的蓄力`;
      }
      if (s.broken && !wasBroken) { b.broken = true; b.brokenAt = b.round; Explore.emit('break', {}); note += b.d.mechInfo && b.d.mechInfo.brk ? b.d.mechInfo.brk : b.mech === 'armor' ? '，熔岩甲殼被敲碎了' : b.mech === 'plate' ? '，銅甲被拆了下來' : '，敵人的防禦被擊碎了'; }
      if (holy && b.mech === 'regen') note += `，${b.name}的屍氣被壓住了`;
      Explore.log(`${name}${on ? `對${on}` : ''}使出「${s.name}」，造成 ${dmg} 點傷害${crit ? '（會心！）' : ''}${note}${Explore.reflectNote(b)}！`, 'skill');
      if (typeof Res65 !== 'undefined' && b.hp > 0) Res65.afterSkill(s, [b], id);   // v65：中毒、弱化
      info.ko = b.hp <= 0;
    }
    return info;
  },
  // v25：一個回合——我方每個人、敵方每個單位依「迅捷」排好順序，輪流出手
  round() {
    const r = Explore.run, b = r && r.battle;
    if (!b || r.over) return;
    b.potionUsed = false; b.stunnedNow = false;
    b.order = Explore.buildOrder(b, r); b.oi = -1;
    Explore.turnStep();
  },
  turnStep() {
    const r = Explore.run, b = r && r.battle;
    if (!b || r.over) return;
    b.oi++;
    if (r.hp) r.aim = null;   // v42c：上一個人挨的打不要算到回合結束的全隊傷害上
    while (b.oi < b.order.length && b.order[b.oi].x && b.order[b.oi].x !== b && !(b.order[b.oi].x.hp > 0 && !b.order[b.oi].x.fled)) b.oi++;   // 倒下、逃走的小兵跳過
    if (b.oi >= b.order.length) return Explore.roundEnd();
    const u = b.order[b.oi];
    if (u.id && r.hp && r.down && r.down[u.id]) return Explore.turnStep();   // v42c：倒下的人不能出手
    Explore.castSeq = 0;
    const after = (ms, foe) => {
      if (Explore.run !== r || r.battle !== b || r.over) return;
      if (foe) { if (r.pool <= 0) { r.pool = 0; return Explore.defeat(); } if (b.hp <= 0) return Explore.win(); }
      else { if (b.hp <= 0) return Explore.win(); if (r.pool <= 0) { r.pool = 0; return Explore.defeat(); } }
      if (Explore.sync(r)) return Explore.turnStep();
      Explore.render();
      Explore.beat(() => Explore.turnStep(), ms);
    };
    if (u.id) return Explore.memberAct(u.id, (ms) => after(ms, false));
    b.actor = null;
    if (u.x === b && (u.fury || u.twin) && (b.stunnedNow || b.charging || b.hp <= 0)) return Explore.turnStep();   // v121：發狠後的第二次出手，被定住或正在蓄力就跳過｜v124：多出手的那一次也一樣
    if (u.x === b && u.twin) {   // v124：蝕歲龍、司歲第二階段以後多出手的那一次：只做普通攻擊（不蓄力、不推進殺招、不召喚，見 enemyMain 和 battle-08 v72boss、v55boss），傷害 ×BOSS_TWIN_DMG（enemyHit 看 b.twin124）
      Explore.log(`${b.name}緊接著又出手！`, 'boss');
      let heavy = false; b.twin124 = true;
      try { heavy = Explore.enemyMain(); } finally { b.twin124 = false; }
      return after(Explore.pace(heavy ? 'heavy' : 'enemy'), true);
    }
    if (u.x === b) { const heavy = Explore.enemyMain(); if (heavy) Explore.heldOff(b); after(Explore.pace(heavy ? 'heavy' : 'enemy'), true); }
    else { Explore.addAttack(u.x); after(Explore.pace('add'), true); }
  },
  // 主將的行動（被定身／蓄力／攻擊）。回傳是不是重擊
  enemyMain() {
    const r = Explore.run, b = r.battle;
    let heavy = false;
    if (b.stun) {
      b.stunnedNow = true; b.stun = false;
      // 頭目、異種被定住的這一回合過後，再兩回合內定不住（從真的停手這一回合算，不看是哪一回合被定的）
      if (Explore.stunWary(b)) b.stunImm = b.round + ((typeof MSK42 !== 'undefined' && MSK42.STUN_IMM) || 2);
      Explore.log(b.eat206 ? Feed206.busy(b) : `${b.name}被定住了，動彈不得！`, 'good');
      if (b.charging) Explore.log(`${b.name}蓄起的力量散掉了。`, 'good');
      b.charging = false; b.stunTried = false;
    } else if (b.boss && !b.charging && !b.twin124 && b.round % 3 === 0) {   // v124：多出手的那一次不開始蓄力
      b.charging = true; b.stunTried = false;
      Explore.mon(b.id, 'charge');
      Explore.emit('charge', {});
      { const ms = Explore.skillOf ? Explore.skillOf(b) : null;   // v42c：說出要使的招式，群體的會掃向全隊
        Explore.log(ms ? `${b.name}正在蓄力，下回合會使出「${ms.name}」${ms.aoe ? '，打向全隊' : ''}！` : `${b.name}正在蓄力，下回合會發出重擊！`, 'boss'); }
    } else {
      heavy = b.charging;
      b.charging = false;
      const n = b.mech === 'double' && !heavy ? 2 : 1;
      let landed = false;
      b.hit56 = [];
      for (let i = 0; i < n && r.pool > 0 && b.hp > 0; i++) if (Explore.enemyHit(heavy, n > 1 ? 0.7 : 1, i) !== false) landed = true;   // 第一下被反擊打倒就不再出第二下
      // 幻影身法：重擊沒被護體擋下，會魅惑一名沒防禦、也沒閃開的隊員
      if (heavy && landed && b.mech === 'evade' && !b.guard && r.pool > 0) {
        const up = r.party.filter(id => !(r.down && r.down[id]) && b.hit56.includes(id));
        const cand = up.filter(id => !b.defend[id]);
        const pool = cand.length ? cand : G.tactic === 'guard' ? [] : up;
        if (pool.length) { const t = U.pick(pool); b.charm[t] = true; Explore.log(`${b.name}的眼中閃過一道紫光，${State.name(t)}被魅惑了！`, 'hurt'); }
      }
      { const MX = b.mech && BOSS_MECH[b.mech]; if (heavy && landed && !b.guard && r.pool > 0 && MX && MX.heavy) MX.heavy(b, r); }   // v15
    }
    b.weak = undefined;   // v70：原本是 null，可是 null < 1 成立，自動戰鬥會以為頭目一直被削弱著
    if (typeof Res65 !== 'undefined') Res65.spent(b);   // v65：弱化只到這一次出手
    return heavy;
  },
  // v121：頭目生命 ×1.5 以後，比武以外的頭目戰狂暴晚一點開始（BOSS_LATE_HUNT）；比武照舊
  arenaFight(b) { const r = Explore.run; return !!((r && r.arena) || (b && (b.arena || (b.d && b.d.arena)))); },
  lateAt(b) { return Explore.arenaFight(b) ? BOSS_LATE : BOSS_LATE_HUNT; },
  // 打超過幾回合就撤退：比武以外的頭目戰 BOSS_ROUND_CAP（發狠以後還要打得完），其他 30
  roundCap(b) { return b && b.boss && !Explore.arenaFight(b) ? BOSS_ROUND_CAP : 30; },
  // v122：頭目戰最多用幾次藥：比武 BOSS_POTIONS，其他頭目戰 BOSS_POTIONS_HUNT，再加飾品的 potMore
  // v161（作者 2026-12-20）：普通妖物、異種的戰鬥也一樣最多 BOSS_POTIONS_HUNT 次，免得打不過時把藥全吃光
  potCap(d, r) { const ar = (d && d.arena) || (r || Explore.run || {}).arena; return (ar ? BOSS_POTIONS : BOSS_POTIONS_HUNT) + (Explore.fx('potMore', r) || 0); },
  // v121：比武以外的頭目戰打完第 BOSS_FURY 回合還沒倒，頭目喊話，之後攻擊 ×BOSS_FURY_ATK（enemyHit）、每回合出手兩次（buildOrder 多排一次，turnStep 在被定住或蓄力時跳過）
  fury(b) {
    b.fury = true;
    // 台詞照頭目寫在 TALK55_FURY（battle-08 v55talk）；括號開頭的是動作
    const F = typeof TALK55_FURY !== 'undefined' ? TALK55_FURY : {}, d = b.d || (typeof ENEMIES !== 'undefined' && ENEMIES[b.id]) || {};
    let t = F[d.echo || b.id] || F[b.id] || '別再浪費時間了！';
    if (typeof Gender !== 'undefined' && Gender.tx) t = Gender.tx(t, 'npc');
    if (t[0] === '（') Explore.log(`${b.name}${t.slice(1, -1).replace(/^牠/, '')}。`, 'boss');
    else Explore.log(`${b.name}：「${t}」`, 'boss');
    Explore.log(`${b.name}不想再耗下去，出手變得又快又重！`, 'boss');
    if (Explore.headless || typeof document === 'undefined') return;
    const A = Explore.monAnchor || (Explore.monAnchor = { mon: true, x: 240, y: 110 });
    A.t = performance.now();
    Explore.speechQ = Explore.speechQ || [];
    Explore.speechQ.push({ m: A, text: t, pri: 3, cls: 'mood mon' });
    if (Explore.speechQ.length > 6) Explore.speechQ.shift();
  },
  // v124：這一回合頭目多出手一次的機會（BOSS_TWIN：蝕歲龍、司歲第二階段以後）；比武、發狠以後是 0。buildOrder 用
  // 2026-12-22：異種被打到生命低於 EL_TWIN.at（b.rage86）以後也有機會多出手，機會看隊伍人數（EL_TWIN）
  twinP(b) {
    if (b && b.rage86 && !b.boss) return EL_TWIN.p[((Explore.run || {}).party || []).length > 2 ? 3 : 2];
    const T = b && b.boss && !b.fury && b.ph113 && b.ph113.n >= 2 && !Explore.arenaFight(b) && BOSS_TWIN[b.id];
    return T ? (T[Math.min(3, b.ph113.n)] || 0) : 0;
  },
  // 回合結束：頭目特性、回合數 +1，接下一回合
  roundEnd() {
    const r = Explore.run, b = r && r.battle;
    if (!b || r.over) return;
    const stunned = !!b.stunnedNow;
    b.actor = null; b.oi = -1;
    if (b.el86 && !b.boss && !b.rage86 && b.hp > 0 && b.hp <= b.hpMax * EL_TWIN.at) {   // 2026-12-22：異種受了傷就急了，出手變快
      b.rage86 = true;
      Explore.log(`${b.name}被逼急了，一下比一下快！`, 'boss');
      if (!Explore.headless) { Explore.mon(b.id, 'charge'); Explore.emit('charge', {}); }
    }
    // 回合結束：頭目特性
    if (b.boss && !b.fury && b.round >= BOSS_FURY && !Explore.arenaFight(b)) Explore.fury(b);   // v121：拖太久，頭目發狠
    if (b.boss && b.round === Explore.lateAt(b)) Explore.log(`這一仗拖得太久，${b.name}越打越凶，之後每回合攻擊力都會再提高。`, 'boss');
    if (b.mech === 'enrage') { b.rage++; if (b.rage % 3 === 0) Explore.log(`${b.name}越打越凶，攻擊力 +${b.rage * 12}%！`, 'boss'); }
    if (b.mech === 'regen' && !b.holy && !stunned && b.hp < b.hpMax) {
      const n = Math.min(b.hpMax - b.hp, Math.round(b.hpMax * 0.04));   // 2026-12-22：7% → 4%，傷害普通的隊伍也打得動，不會變成打三十回合打不完
      b.hp += n; Explore.floatEnemy('+' + n, '#60ff80');
      Explore.log(`${b.name}吸入墳中屍氣，生命回復 ${n}。`, 'boss');
    }
    if (b.mech === 'armor' && b.broken && b.round - b.brokenAt >= (b.shell || EX_SHELL)[2]) { b.broken = false; Explore.log(b.d.mechInfo && b.d.mechInfo.re ? b.d.mechInfo.re.replace('%s', b.name) : `熔岩重新凝固，${b.name}身上又長回了甲殼。`, 'boss'); }
    if (b.mech === 'plate' && b.round % 4 === 0 && (stunned || (b.stunImm && b.round <= b.stunImm))) Explore.log(!stunned && Explore.winding(b) ? `${b.name}正忙著蓄勢，沒有空修銅甲。` : `${b.name}的關節被卡住了，這回合修不了銅甲。`, 'good');   // v13：定身後兩回合內，修復機關也卡著
    else if (b.mech === 'plate' && b.round % 4 === 0) {
      const n = Math.min(b.hpMax - b.hp, Math.round(b.hpMax * 0.1));
      b.hp += n; b.broken = false;
      if (n) Explore.floatEnemy('+' + n, '#60ff80');
      Explore.log(`${b.name}的機關喀喀作響，修好了身上的銅甲（生命 +${n}）！`, 'boss');
    }
    { const MX = b.mech && BOSS_MECH[b.mech]; if (MX && MX.end) MX.end(b, stunned); }   // v15：新頭目特性的回合結束
    b.holy = false;
    if (typeof Res65 !== 'undefined' && Res65.tick(b, r)) { Explore.render(); return Explore.win(); }   // v65：中毒發作（毒倒了就算贏）
    b.round++;
    if (typeof Qi !== 'undefined' && Qi.regen && Explore.qiAdd) for (const id of r.party) { const q = Qi.regen(id); if (q) Explore.qiAdd(id, q, r); }   // 飾品：每回合回氣
    for (const x of [b, ...(b.adds || [])]) if (x.shattered && x.hp > 0 && b.round === x.shattered + 1) Explore.log(`${x.name}身上的碎鏡拼了回去，鏡壁又恢復了。`, 'dim');   // v16
    if (b.mech === 'tide' && b.round % 2 === 0) Explore.log(Explore.tideHigh(b) ? `潮水漲了上來，${b.name}身前升起一道水幕！` : `潮水退了下去，${b.name}身邊升起一片霞霧！`, 'boss');
    if (b.round > Explore.roundCap(b)) {
      Explore.log(r.arena ? '打了三十回合，雙方還是分不出高下。' : '打了很久都分不出勝負，你們找機會撤了出來。', 'dim');
      r.battle = null;
      if (typeof HP42 !== 'undefined' && !r.arena) HP42.rise(r);
      return Explore.render();
    }
    Explore.render();
    Explore.later(() => Explore.round(), r.fast ? 0 : Explore.pace('round'));
  },
  // 敵人的一次攻擊（heavy：蓄力重擊｜mul：連擊時每下的力道）
  enemyHit(heavy, mul = 1, i = 0) {
    const r = Explore.run, b = r.battle, T = Explore.tactic();
    const late = b.boss ? Math.max(0, b.round - Explore.lateAt(b)) * 0.1 : 0;   // 久戰狂暴
    const MX = b.mech && BOSS_MECH[b.mech];
    const sk = b.sk42 || null;   // v42c：妖物招式（單體／群體，見 v42skill.js）：倍率、指定的目標、群體時把結果收起來一起寫
    const atk = b.atk * (1 + 0.12 * (b.rage || 0) + late) * (b.fury ? BOSS_FURY_ATK : 1) * (b.weak || 1) * (MX && MX.atkMul ? MX.atkMul(b) : 1) * (sk && sk.mul ? sk.mul : 1) * (sk && b.sk117 ? b.sk117 : 1) * (typeof Res65 !== 'undefined' ? Res65.atkK(b) : 1) * (b.cheer55 ? (b.cheerHit55 = true, b.cheer55) : 1) * (b.twin124 ? (b.rage86 ? EL_TWIN.dmg : BOSS_TWIN_DMG[b.id] ?? 0.5) : 1);   // v124：多出手的那一次傷害減半｜v12：被鎖住手腕｜v15：新頭目特性｜v65：弱化｜v122：小兵助威（只算下一次出手）
    const target = sk && sk.target ? sk.target : r.hp && typeof HP42 !== 'undefined' ? HP42.pick(r) : U.pick(r.party);
    let dmg = heavy ? atk * BOSS_HEAVY * U.rand(0.95, 1.05) - Explore.pdef() * 0.6 : atk * mul * U.rand(0.85, 1.15) - Explore.pdef() * 0.6;
    const nDef = Object.keys(b.defend).length;
    dmg = Explore.hurtOf(target, dmg, b, b.tags);   // v188：先挑好打誰，照那個人的防禦減傷
    Explore.emit('enemyAtk', { heavy: !!heavy });
    if (Explore.dodged(target, heavy)) {   // v25：矯健——被挑中的那個人閃過了，這一下不扣體力
      Explore.anim.enemyLunge = 0.3;
      if (sk && sk.res) sk.res.push({ id: target, dodge: true });
      else Explore.log(`${b.name}${sk ? sk.verb : heavy ? '發出蓄力重擊' : i ? '緊接著又撲了上來' : '發動攻擊'}，被${State.name(target)}閃了過去！`, 'good');
      return false;
    }
    r.pool -= dmg;
    (b.hit56 || (b.hit56 = [])).push(target);   // v56：這一下真的打到誰（魅惑只找挨打的人）
    Explore.impact({ foe: true, heavy: !!heavy, dmg });
    Explore.float(target, '-' + dmg, '#ff5050');
    Explore.anim.hurt = { id: target, t: 0.3 };
    Explore.anim.enemyLunge = 0.3;
    Explore.wardFlash(target, b.tags);
    Explore.shake = Math.max(Explore.shake, heavy || dmg > 30 ? 0.35 : 0.15);
    const verb = sk ? sk.verb : heavy ? '發出蓄力重擊' : i ? '緊接著又撲了上來' : '發動攻擊';
    if (sk && sk.res) sk.res.push({ id: target, dmg });
    else Explore.log(`${b.name}${verb}，${State.name(target)}生命 -${dmg}${b.guard ? `（${b.guardName || '護體'}擋下大半）` : nDef ? '（防禦減傷）' : ''}。`, 'hurt');
    if (b.guard && i === 0 && !(b.guardP < 1 && Math.random() >= b.guardP)) {   // v101：guardP 是反擊的機會（鐵鍋護身一半）
      const g = b.guard;
      const cd = Explore.hitEnemy(Explore.atk(g) * (b.guardC || 0.6), false, g, { counter: true });
      if (cd >= 0) { Explore.floatEnemy(cd + '', '#ffe080'); Explore.log(`${State.name(g)}借力反擊，造成 ${cd} 點傷害！`, 'skill'); }
      else Explore.log(`${State.name(g)}借力反擊，打中的卻是幻影！`, 'dim');   // hitEnemy 回傳 -1 是沒打中
    }
  },
  // 頭目在戰鬥中的狀態（事件彈窗的提示在 ui-02 的 Bag39.bossTip）
  tideHigh(b) { return Math.floor((b.round || 0) / 2) % 2 === 0; },
  mechStatus(b) {
    const m = b.mech && (b.d.mechInfo || BOSS_MECH[b.mech]);
    if (!m && b.potLeft == null) return '';
    let st = '';
    if (b.mech === 'armor') st = b.broken ? '甲殼已碎！' : '甲殼完好';
    if (b.mech === 'plate') st = b.broken ? '銅甲已拆！' : '銅甲完好';
    if (b.mech === 'enrage') st = `攻擊 +${b.rage * 12}%`;
    if (b.mech === 'tide') st = Explore.tideHigh(b) ? '🌊 漲潮・水幕' : '🌫 退潮・霞霧';
    if (m && m.st) st = m.st(b);
    return `<div class="sub boss-mech">${m ? `<span class="chip">${m.name}</span> ${st}` : ''}${b.potLeft != null ? `<span class="pot-left">藥品還能用 ${b.potLeft} 次</span>` : ''}</div>`;
  },
  tacticHTML() {
    const cur = TACTICS[G.tactic] ? G.tactic : 'balanced';
    return `<div class="ex-pp-row ex-tac"><span>戰法：</span>${TACTIC_ORDER.map(k => `<button class="fchip ${cur === k ? 'on' : ''}" data-act="ex" data-op="tactic" data-v="${k}" title="${TACTICS[k].desc}">${TACTICS[k].name}</button>`).join('')}</div><div class="ex-pp-row sub ex-tac-desc">${TACTICS[cur].desc}</div>`;
  },
  win() {
    const r = Explore.run, b = r.battle;
    r.battle = null;
    const left = Explore.liveAdds(b);
    Explore.lastFoes = b;
    if (left.length) { left.forEach(a => { a.fled = true; }); Explore.log(b.boss ? `${b.name}一倒，${left.map(a => a.name).join('、')}就嚇得逃走了。` : `${left.map(a => a.name).join('、')}見勢不妙，逃走了。`, 'dim'); }
    r.kills++;
    G.stats.kills = (G.stats.kills || 0) + 1;
    if (b.boss && !r.arena && typeof Dex128 !== 'undefined') Dex128.bossWin(b);   // v128：打倒頭目、幾回合打倒（頭目成就）
    Explore.anim.enemyDie = EX_DIE_FADE;
    Explore.anim.dying = { id: b.id, elite: b.elite };
    End249.begin(b);   // v249：有自己倒下動作的首領（art-12）
    Explore.emit('ko', { boss: b.boss }); Explore.emit('win', { boss: b.boss });
    Explore.log(`擊退了${b.name}！`, 'good');
    Explore.giveExp(b.exp);
    // 打贏才拿得到這次探索的收穫
    if (b.loot) { Explore.scavenge(b.loot.f, b.loot.mul); r.searched++; }
    const got = [], dk = [];
    const d = b.d, dropK = Explore.dropK(b, r);
    Explore.ingDrop(d, got, dk, b.elite && !b.after ? EX_ELITE_DROP : 1, !r.arena && !b.after, b.L);   // v89：隨機異種掉得多；劇情精英戰只掉原本那一樣
    if (!d.drop && !r.arena && Explore.fx('drop')) {   // v36：獵人之眼——本身不掉食材的妖物，也可能從這一層的食材裡剝下一份
      const fl = r.area && r.area.floors && r.area.floors[r.fi], its = fl && fl.loot ? fl.loot.filter(l => l.k === 'item' && INGREDIENTS[l.id] && !INGREDIENTS[l.id].rare) : [];
      if (its.length && Math.random() < (b.elite ? 0.5 : 0.25) * dropK) { const id = U.pick(its).id; Explore.gItem(id, 1); got.push(`${INGREDIENTS[id].name}×1`); }
    }
    if (Math.random() < (b.elite ? 1 : 0.3)) { const n = Math.round(U.randInt(Math.round(lvPow(b.L) * 3), Math.round(lvPow(b.L) * 6)) * (b.elite ? 2 : 1) * dropK * (Explore.fx('money') || 1) * Mix211.val('greed', 1, r) * (1 + Gear211.out('coin', r))); Explore.gMoney(n); got.push(`${U.n(n)} 文`); dk.push('money'); }
    if ((b.tags.includes('stone') || b.tags.includes('machine')) && Math.random() < 0.5 * dropK) { const n = Math.round(U.randInt(2, 4) * (Explore.fx('stone') || 1)); Explore.gStone(n); got.push(`石材 +${n}`); dk.push('stone'); }
    if (Math.random() < (b.boss ? 1 : b.elite ? 0.4 : 0.06) * dropK) { const k = b.boss ? 'pill' : 'salve'; Explore.gPotion(k, 1); got.push(`${POTIONS[k].name}×1`); dk.push('p:' + k); }
    if (!r.arena && typeof POTIONS !== 'undefined' && POTIONS.qipill) {   // 30m：回氣藥也會掉（精英、頭目；二周目起的頭目偶爾掉太清玉液）
      const ng = typeof Cycle !== 'undefined' && Cycle.ng && Cycle.ng();
      const k = b.boss && ng && Math.random() < 0.25 ? 'qielixir' : (b.boss || (b.elite && Math.random() < 0.15 * dropK)) ? (ng && Math.random() < 0.5 ? 'qidew' : 'qipill') : null;
      if (k) { Explore.gPotion(k, 1); got.push(`${POTIONS[k].name}×1`); dk.push('p:' + k); }
    }
    if (typeof FARM !== 'undefined' && b.elite && !b.boss && !r.arena && typeof Cycle !== 'undefined' && Cycle.ng() && Math.random() < (r.areaId === 'jing' ? FARM.seedDrop.jing : FARM.seedDrop.elite) * dropK) { State.giveSeed('huiguang', 1); r.gain.seeds = (r.gain.seeds || 0) + 1; got.push(`${FARM.seedName.huiguang}×1`); dk.push('seed'); }   // v19：二周目精英掉迴光果種子
    if (typeof FARM !== 'undefined' && FARM.wildAt && !r.arena && !b.boss && (FARM.wildAt[r.areaId] || []).length && Math.random() < (b.elite ? FARM.wildChance.elite : FARM.wildChance.mob) * dropK) { const k = U.pick(FARM.wildAt[r.areaId]); State.giveSeed(k, 1); r.gain.wild = r.gain.wild || {}; r.gain.wild[k] = (r.gain.wild[k] || 0) + 1; got.push(`${FARM.seedName[k]}×1`); }   // v136：野生種子
    if (typeof Warp !== 'undefined' && !r.arena && Math.random() < (b.boss ? WARP.drop.boss : b.elite ? WARP.drop.elite : WARP.drop.normal) * dropK) { Warp.give(1); r.gain.warp = (r.gain.warp || 0) + 1; got.push(`${WARP.name}×1`); dk.push('warp'); }   // v17
    if (typeof Soul !== 'undefined') { const n = Soul.drop(b); if (n) got.push(`魄 +${n}`); }   // v20
    if (typeof Armory !== 'undefined') { const w = Armory.drop(b); if (w) got.push(w); }   // v21：兵器、實戰經驗
    if (got.length) Explore.log(`戰利品：${got.join('、')}`, 'loot');
    if (b.boss && d.reward && !G.dungeon.bosses[b.id]) dk.push('reward');
    if (typeof Bestiary !== 'undefined') Bestiary.kill(b, dk);
    Explore.mon(b.id, 'die');
    if (typeof HP42 !== 'undefined' && !r.arena) HP42.rise(r);   // v42c：打贏了，倒下的人被扶起來
    // 2026-12-22 作者：想連著打怪練等，不要打完一場就得回客棧。打贏以後大家喘口氣，補回失去生命的 EX_BREATH（頭目、比武不算）
    if (!r.arena && !b.boss && r.hp) {
      const miss = r.party.reduce((s, id) => s + Math.max(0, (r.hpMax[id] || 0) - (r.hp[id] || 0)), 0), n = miss > 0 ? Explore.heal(Math.round(miss * EX_BREATH)) : 0;
      if (n > 0) Explore.log(`大家喘了口氣，生命回復 ${n}。`, 'good');
    }
    Mix211.win(r, b);   // v211：菜搭出來的效果
    Gear211.win(r);   // v211：打贏以後回真氣、喘口氣的裝備
    const sn = Explore.fx('snack');
    if (sn) { const n = Explore.heal(Math.max(sn, Math.round((r.pool0 || 0) * sn / 200))); if (n) { Explore.log(`隨身的點心派上用場，大家的生命 +${n}。`, 'good'); Explore.cast(r.party[0], { vfx: 'snack' }, ['party'], true); } }
    // v140：goHome＝頭目倒下後的劇情說大家走出去了（假結局），演完就回客棧
    const next = () => { if (!Explore.run) return; if (Explore.run.pool <= 0) return Explore.finish(true); if (Explore.run.goHome) return Explore.finish(false); Explore.render(); };
    if (b.boss) {
      G.dungeon.bosses[b.id] = true;
      if (b.id === 'blackfox' && Explore.inParty('jiu')) G.dungeon.flags.foxJiu = true; // 主線三：九娘親手了結
      if (b.id === 'blackfox' && !Number.isFinite(G.dungeon.flags.foxMq)) G.dungeon.flags.foxMq = MateQuest.n('jiu');   // v160：打倒的時候胡九娘的支線走到第幾步（擺酒之前就打倒的，最後一段換台詞，story-05）
      if (b.id === 'blackfox' && !Number.isFinite(G.dungeon.flags.foxDay)) G.dungeon.flags.foxDay = G.day;   // v220：倒下的那天（隔天晚上九娘說兩句，story.js 的 m3_after）
      if (XiaRoute.BOSS.includes(b.id) && !Number.isFinite(G.dungeon.flags[b.id + 'Day'])) G.dungeon.flags[b.id + 'Day'] = G.day;   // 天狼星獸、無名劍魄倒下的那天（流霞仙島的航路，isle.js 的 XiaRoute）
      if (b.id === 'qianhui') G.dungeon.flags.mirrorLubu = Explore.inParty('lubu') ? 1 : 0;   // v202：呂布有沒有同行（呂布的支線最後一步換台詞，story-11 的 v202story）
      if (b.id === 'zombieking') G.dungeon.flags.m2Shen = Explore.inParty('shenyan') || G.dungeon.flags.m2Shen ? 1 : 0;   // v213：沈硯在不在場。不在的話，之後要帶沈硯去一趟陵墓（story-11 的 Case202）
      if (b.id === 'zombieking' && !Number.isFinite(G.dungeon.flags.zkDay)) G.dungeon.flags.zkDay = G.day;   // v202：殭屍王倒下的那天（沈硯兩天以後找到失蹤的樵夫，story-11 的 v202story）
      const lines = d.reward ? d.reward(Explore.ctx()) : [];
      lines.forEach(t => Explore.log(t, 'boss'));
      UI.renderTop && !Explore.headless && UI.renderTop();
      return Explore.say(lines.map(t => ['narr', t]), next);
    }
    if (b.after && EX_AFTER[b.after]) return EX_AFTER[b.after](next);
    Explore.later(next, 0);
  },
  defeat() {
    const r = Explore.run;
    r.battle = null;
    Explore.emit('lose', {});
    Explore.log(r.party.length > 1 ? '大家都倒下了。醒來以後，你們互相攙扶著逃回了客棧。' : '你的生命耗盡了，只能勉強撐著逃回客棧。', 'bad');
    Explore.finish(true);
  },

  // ---------- 對話（無頭時略過） ----------
  say(lines, done) {
    if (Explore.headless || !lines.length) return done();
    UI.dialog(lines, done);
  },

  // ---------- 記錄 ----------
  log(text, cls = '') {
    const r = Explore.run;
    if (!r) return;
    r.log.push({ text: typeof Gender !== 'undefined' ? Gender.tx(text, 'narr') : text, cls });
    if (r.log.length > 80) r.log.shift();
  },

  // ============================================================
  //  介面
  // ============================================================
  // 剛開始玩的頭幾天：出門會累這件事只在這時候提
  rookie() { return Cycle.n() === 1 && G.day < 10; },
  openAreas() {
    if (G.outedTonight || State.outSlots() < 1) return;
    const list = Secrets.fold(EX_AREA_ORDER.flatMap(id => [id, ...Hide245.under(id)]).map(id => {
      const a = DUNGEONS[id], u = Explore.unlocked(id);
      // 隱藏地圖：沒聽過傳聞前一律是「？？？」
      if (a.secret && !u.ok) return Secrets.lockedHTML('area', id, a.floors.length);
      const reach = G.dungeon.reach[id] || 0, n = a.floors.length;
      const depth = a.town ? '' : `<span class="ex-depth">${a.floors.map((f, i) => `<i class="${i < reach ? 'on' : ''} ${f.special && Object.values(f.special).some(e => e.startsWith('boss')) ? 'boss' : ''}"></i>`).join('')}</span>`;
      const lvs = a.town ? '' : `・<span class="nb183">建議 Lv ${a.floors[0].lv}～${a.floors[n - 1].lv}</span>`;
      const evs = Explore.areaEvents(id), seen = evs.filter(k => (G.dungeon.seen || {})[k]).length;
      const ss = State.season(), m = State.month();
      const seasonal = evs.some(k => { const d = EX_EVENTS[k]; return d && !(G.dungeon.seen || {})[k] && ((d.seasons && d.seasons.includes(ss)) || (d.months && d.months.includes(m))); });
      return `<button class="spot ${u.ok ? '' : 'locked'} ${a.secret || a.hide245 ? 'secret' : ''}" data-act="ex" data-op="area" data-id="${id}" ${u.ok ? '' : 'disabled'}>
        ${iconImg(a.icon, 32)}<div><b>${a.name}</b>${a.secret ? '<span class="ex-chip sec">祕境</span>' : ''}${a.hide245 ? `<span class="ex-chip sec">${DUNGEONS[a.host].name}・隱藏祕境</span>` : ''}${seasonal ? `<span class="ex-chip">${SEASONS[ss]}季限定</span>` : ''}<span class="ex-evc">事件 ${seen}/${evs.length}</span><small>${a.desc}</small>
        <div class="sub">收穫：${a.gain}${a.town ? '・無戰鬥' : `・共 ${n} 層${lvs}・<span class="nb183">${reach ? `最深到達第 ${reach} 層` : '還沒去過'} ${depth}</span>`}${u.ok ? '' : `・<span class="red">${UI.nu(u.why)}</span>`}</div></div></button>`;
    }));
    UI.modal(`<h2>今晚去哪裡？</h2><p class="hint">現在 ${State.hm(State.nightNow())}，最晚 ${State.hm(State.outEnd ? State.outEnd() : NIGHT_OUT_END)} 回來（還能行動 ${State.outSlots()} 次）。${Explore.rookie() ? '出門的人當晚只會回復一些體力。' : ''}</p><div class="spots">${list}</div>`, [{ text: '返回' }], { wide: true });
  },
  openMates(areaId) {
    const a = DUNGEONS[areaId];
    const f0 = a.floors[0];
    const max = Explore.maxMates();
    if (!Explore.sel || Explore.sel.area !== areaId) Explore.sel = { area: areaId, ids: (Explore.sel && Explore.sel.ids) || [] };
    const ids = State.joined().filter(id => id !== 'player' && State.available(id));
    Explore.sel.ids = Explore.sel.ids.filter(id => ids.includes(id) && G.companions[id].stamina >= 15).slice(0, max);
    const sel = Explore.sel.ids;
    const p = G.companions.player;
    const party = ['player', ...sel];
    const pool = Math.round(party.reduce((s, id) => s + G.companions[id].stamina, 0));
    // v17：縮地符——直達這張地圖去過的樓層
    const wf = typeof Warp !== 'undefined' ? Warp.floors(areaId) : [];
    if (!wf.includes(Explore.sel.warp) || !Warp.check(areaId, Explore.sel.warp, party).ok) Explore.sel.warp = 0;
    const warpTo = Explore.sel.warp;
    const low = pool <= Explore.moveCost(a.floors[warpTo] || f0, { party }) + 2;
    const warpRow = wf.length ? `<div class="ex-pp-row">${WARP.name}（持有 ${Warp.n()} 張）：<button class="fchip ${warpTo ? '' : 'on'}" data-act="ex" data-op="warp" data-v="0">從第 1 層走</button>${wf.map(i => { const c = Warp.check(areaId, i, party); return `<button class="fchip ${warpTo === i ? 'on' : ''}" data-act="ex" data-op="warp" data-v="${i}" ${c.ok ? '' : 'disabled'} title="${U.esc(c.why)}">直達第 ${i + 1} 層</button>`; }).join('')}${Warp.n() ? '' : '<span class="sub">（行商、妖物掉落、踢館與包場的獎品可以拿到）</span>'}</div>` : '';
    const card = (id) => {
      const c = G.companions[id];
      const tired = c.stamina < 15;
      const on = sel.includes(id);
      const full = !on && sel.length >= max;
      return `<button class="chef-card ex-mate ${on ? 'on' : ''}" data-act="ex" data-op="pick" data-who="${id}" ${tired ? 'disabled' : ''}>
        <img class="pt" src="${portraitURL(LOOKS[id], 4)}" alt="">
        <div><b>${U.esc(State.name(id))}</b> <span class="lv">Lv ${State.lv(id)}</span>${UI.hearts(c.aff, c.affx || 0)}${on ? '<span class="ex-on">✔ 同行</span>' : ''}
          ${Skills.html(id).replace(/<button[\s\S]*?<\/button>/g, '')}
          <div class="sub ${tired ? 'red' : ''}">體力 ${Math.round(c.stamina)}${tired ? '（太累了）' : full ? `（最多帶 ${max} 人，先取消一位）` : ''}</div></div></button>`;
    };
    const pots = POTION_ORDER.filter(k => G.potions[k]).map(k => `${POTIONS[k].name}×${G.potions[k]}`).join('、') || '沒有藥品（可到「採買」的藥鋪購買）';
    const heal = HEAL_AT_OPTS.map(v => `<button class="fchip ${G.healAt === v ? 'on' : ''}" data-act="ex" data-op="healAt" data-v="${v}">${Math.round(v * 100)}%</button>`).join('');
    UI.modal(`<h2>帶誰去${a.name}？</h2>
      <p class="hint">${a.desc}<br>可以帶 <b>${max}</b> 位夥伴同行。</p>
      <div class="ex-party-pick"><div class="ex-pp-row">${party.map(id => `<img class="pt small" src="${portraitURL(LOOKS[id], 3)}" title="${U.esc(State.name(id))}">`).join('')}<span>體力合計 <b class="${low ? 'red' : ''}">${pool}</b>${low ? '（體力不足）' : ''}</span></div>
        <div class="ex-pp-row">自動補血：有人的生命低於 ${heal} 時，先用回復技能，再用藥品。倒下的人會先用救人的技能或還陽散救起來</div>
        ${warpRow}${Explore.tacticHTML()}
        <div class="ex-pp-row sub">隨身藥品：${pots}</div>
        <div class="ex-pp-row sub">少掌櫃：${Skills.short('player')} <button class="job sk-sw" data-act="pskills" data-back="mates">切換技能</button></div></div>
      <div class="chef-list">${ids.map(card).join('') || '<p class="hint">沒有能同行的夥伴</p>'}</div>`,
      [{ text: '返回', fn: () => Explore.openAreas() }, { text: `出發 ▶（${sel.length ? sel.map(id => State.name(id)).join('、') : '獨自'}${warpTo ? `・直達第 ${warpTo + 1} 層` : ''}）`, cls: 'primary', disabled: low, fn: () => Explore.begin(areaId, sel, warpTo) }], { wide: true });
  },

  act(op, ds) {
    switch (op) {
      case 'area': Explore.openMates(ds.id); break;
      case 'pick': {
        const s = Explore.sel, id = ds.who;
        if (s.ids.includes(id)) s.ids = s.ids.filter(x => x !== id);
        else if (s.ids.length < Explore.maxMates()) s.ids.push(id);
        else if (Explore.maxMates() === 1) s.ids = [id];
        Explore.openMates(s.area); break;
      }
      case 'healAt': G.healAt = +ds.v; Explore.openMates(Explore.sel.area); break;
      case 'warp': Explore.sel.warp = +ds.v || 0; Explore.openMates(Explore.sel.area); break;
      case 'tactic':
        if (Explore.run && Explore.run.battle && ds.v !== G.tactic) Explore.run.battle.tac247 = true;   // v247：這一場中途換過戰法（ui-07 的 Lose212 要知道）
        G.tactic = TACTICS[ds.v] ? ds.v : 'balanced';
        document.querySelectorAll('[data-op="tactic"]').forEach(el => el.classList.toggle('on', el.dataset.v === G.tactic));
        document.querySelectorAll('.ex-tac-desc').forEach(el => { el.textContent = TACTICS[G.tactic].desc; });
        if (Explore.run && Explore.run.battle) Explore.log(`戰法改為「${TACTICS[G.tactic].name}」。`, 'dim');
        if (Explore.run) Explore.render();
        break;
      case 'explore': Explore.explore(); break;
      case 'deeper': Explore.descend(); break;
      case 'up': Explore.ascend(); break;
      case 'town': Explore.townGo(+ds.fi); break;   // v141：桃溪村內換一張圖
      case 'home': Explore.finish(false); break;
      case 'fight': Explore.decide('fight'); break;
      case 'flee': Explore.decide('flee'); break;
      case 'fast': if (Explore.run) { Explore.run.fast = true; Explore.render(); } break;
      case 'speed': G.exSpeed = G.exSpeed === 2 ? 1 : 2; if (Explore.run) Explore.render(); break;   // v25：戰鬥節奏
    }
  },

  partyHTML(r) {
    return r.party.map(id => {
      const c = G.companions[id], lv = State.lv(id), need = State.lvNeed(lv);
      const active = r.battle && r.battle.actor === id;
      return `<div class="ex-pm ${active ? 'active' : ''}"><img class="pt" src="${portraitURL(LOOKS[id], 3)}" alt="">
        <div><b>${U.esc(State.name(id))}</b>${typeof Sex33 !== 'undefined' ? Sex33.tag(id) : ''} <span class="lv">Lv ${lv}</span>
        <div class="sub">經驗 ${UI.bar(lv >= State.maxLv() ? 1 : c.exp, lv >= State.maxLv() ? 1 : need, 'gold')}</div>
        <div class="sub ex-qi" title="真氣：用主動技能要耗真氣，普通攻擊和每次探索會回一點">真氣 ${UI.bar(Explore.qiLeft(id, r), Explore.qiMax(id, r), 'qi')}<small>${Math.round(Explore.qiLeft(id, r))}/${Explore.qiMax(id, r)}</small></div>
        <div class="sub">${Skills.short(id)}</div></div></div>`;
    }).join('');
  },
  render() {
    if (Explore.headless) return;
    const r = Explore.run;
    if (!r || r.over) return;
    const f = Explore.floorDef();
    const n = r.area.floors.length;
    const track = r.area.town ? '' : `<div class="ex-track">${r.area.floors.map((ff, i) => `<span class="${i === r.fi ? 'cur' : i < r.deepest ? 'done' : (G.dungeon.reach[r.areaId] || 0) > i ? 'seen' : ''}" title="${ff.name}">${i + 1}</span>`).join('<em>›</em>')}</div>`;
    const poolPct = r.pool / r.pool0;
    const poolBar = r.hp && typeof HP42 !== 'undefined' ? HP42.barHTML(r) : `<div class="ex-pool"><span>綜合體力</span>${UI.bar(r.pool, r.pool0, poolPct < 0.3 ? 'red' : 'green')}<b>${Math.max(0, Math.round(r.pool))}</b><small>/ ${r.pool0}</small></div>`;
    let body = '';
    const b = r.battle, en = r.encounter;
    const enemyBox = (d, name, L, hp, hpMax, extra) => `<div class="ex-enemy ${d.boss ? 'boss' : ''}"><b>${name}</b> <span class="lv">Lv ${L}</span>${(d.tags || []).filter(t => TAG_NAMES[t]).map(t => `<span class="chip">${TAG_NAMES[t]}</span>`).join('')}${typeof MSKI49 !== 'undefined' ? MSKI49.strip(d) : ''}
          ${hp != null ? `<div class="ex-hp">${UI.bar(hp, hpMax, 'red')} <small>${hp} / ${hpMax}</small></div>` : ''}${extra || ''}</div>`;
    const addsHTML = (list, tg) => list && list.length ? `<div class="ex-adds">${list.map(a => {
      const dd = ENEMIES[a.id], LL = a.L || dd.L, live = a.hp == null || a.hp > 0;
      return `<span class="ex-add ${live ? '' : 'down'} ${a === tg ? 'tg' : ''}"><b>${a.name || dd.name}</b> <small>Lv ${LL}</small>${a.hp != null ? (live ? UI.bar(a.hp, a.hpMax, 'red') : '<small>倒下</small>') : ''}${a.stun && live ? `<small>${a.eat206 ? '還在吃' : '定身'}</small>` : ''}</span>`;
    }).join('')}</div>` : '';
    if (en) {
      const d = ENEMIES[en.spec.id], L = en.spec.L || d.L, avg = Explore.avgLv(), Ld = Explore.dangerLv(en, L);
      const danger = Ld >= avg + 10 ? '<span class="red">非常危險</span>' : Ld >= avg + 5 ? '<span class="red">有點棘手</span>' : Ld <= avg - 10 ? '<span class="g">輕而易舉</span>' : Ld <= avg - 5 ? '<span class="g">占上風</span>' : '勢均力敵';
      // v247：全隊真氣平均剩不到三成，開打前提醒一聲（以前要點開一個一個看）
      const dry = r.party.reduce((s, id) => s + Explore.qiLeft(id, r) / Math.max(1, Explore.qiMax(id, r)), 0) < r.party.length * 0.3;
      body = `${enemyBox(d, Explore.foeName(en.spec.id, en.opts), L, null, null, `${(en.spec.adds || []).length ? `<div class="sub">還有同夥：</div>${addsHTML(en.spec.adds)}` : ''}<div class="sub">${(en.spec.adds || []).length ? `共 ${en.spec.adds.length + 1} 隻・` : ''}隊伍平均 Lv ${Math.round(avg * 10) / 10}・${danger}${dry ? '・<span class="red">真氣快用完了</span>' : ''}</div>`)}
        <div class="ex-acts col">
          <button class="btn ex-btn primary" data-act="ex" data-op="fight"><b>⚔ 戰鬥</b><small>自動戰鬥，生命低於 ${Math.round((G.healAt || 0.5) * 100)}% 就補血。打贏才有這次的收穫</small></button>
          ${Feed206.btnHTML(r)}
          <button class="btn ex-btn" data-act="ex" data-op="flee"><b>🏃 逃走</b><small>放棄這次探索的收穫，但會留在原地</small></button>
        </div>
        <div class="ex-tacbar">${Explore.tacticHTML()}</div>`;
    } else if (b) {
      const tg0 = Explore.target(b);
      body = `${enemyBox(b.d, b.name, b.L, b.hp, b.hpMax, `${addsHTML(b.adds, tg0)}${Explore.mechStatus(b)}${b.charging ? `<div class="warn">⚠ 正在蓄力！下回合${(() => { const ms = Explore.skillOf ? Explore.skillOf(b) : null; return ms ? `使出${typeof MSKI49 !== 'undefined' ? MSKI49.img(ms, b.id, 22) : ''}「${ms.name}」${ms.aoe ? '（群體）' : '（單體）'}` : '重擊'; })()}——${G.tactic === 'assault' ? '猛攻中，大家不會停手！' : '隊伍會自動防禦'}</div>` : ''}${b.broken && b.mech !== 'armor' && b.mech !== 'plate' ? '<div class="sub">防禦已被擊碎</div>' : ''}`)}
        ${Explore.orderHTML(b)}
        <div class="ex-turn">⚔ 自動戰鬥中・第 ${b.round} 回合 <small>（${UI.nb([`生命低於 ${Math.round((G.healAt || 0.5) * 100)}% 自動補血`, `藥品 ${POTION_ORDER.reduce((s, k) => s + (G.potions[k] || 0), 0)} 個）`])}</small></div>
        <div class="ex-tacbar">${Explore.tacticHTML()}</div>
        <div class="ex-acts"><button class="btn" data-act="ex" data-op="fast" ${r.fast ? 'disabled' : ''}>${r.fast ? '快轉中……' : '⏩ 快轉'}</button><button class="btn" data-act="ex" data-op="speed">節奏 ×${G.exSpeed === 2 ? 2 : 1}</button></div>`;
    } else {
      const ec = Explore.exploreCost(f), d = Explore.deeperState(), tl = Explore.timeLeft(), y = Explore.yieldNow();
      const spec = f.special ? Object.keys(f.special).map(Number) : [];
      const nodes = Array.from({ length: Math.max(f.nodes, r.nodes) }, (_, i) => {
        const k = i + 1, done = k <= r.nodes, sp = spec.includes(k);
        return `<i class="${done ? 'on' : ''} ${sp ? 'sp' : ''}" title="${sp ? '此處似乎有什麼特別的東西' : ''}"></i>`;
      }).join('');
      // v42：樓層按鈕分成兩半，左邊往上一層、右邊往下一層
      const u = Explore.upState();
      // v162（作者 2026-12-20）：往頭目那一層（王房）的按鈕，地名前面加一個頭目的圖示（路還沒找到、名字藏起來的不加）
      const bic = (fl, hid) => { try { return !hid && fl && (fl.lair39 || (typeof Warp !== 'undefined' && Warp.bossOf(fl))) && ItemIcon.emoji ? ItemIcon.emoji('👹', 16, 'ex-bossic') : ''; } catch (e) { Dbg.err(e, 'v162boss'); return ''; } };
      const upBtn = u.prev
        ? `<button class="btn ex-btn" data-act="ex" data-op="up" ${u.ok ? '' : 'disabled'}><b>往上：${bic(u.prev)}${u.prev.name}</b><small>30 分鐘・體力 -${u.cost}${u.ok ? '' : `<br><span class="red">${u.why}</span>`}</small></button>`
        : `<button class="btn ex-btn" disabled><b>已是第一層</b></button>`;
      const downBtn = d.next
        ? `<button class="btn ex-btn" data-act="ex" data-op="deeper" ${d.ok ? '' : 'disabled'}><b>往下：${bic(d.next, d.p109)}${d.next.name}</b><small>30 分鐘・體力 -${d.cost}<br>建議 Lv ${d.next.lv}${d.ok ? '' : `・<span class="red">${d.why}</span>`}</small></button>`
        : `<button class="btn ex-btn" disabled><b>已是最深處</b></button>`;
      // v141：沒有戰鬥的地方有好幾張圖（桃溪村內）：列出其他幾張圖，直接走過去
      const townBtn = () => r.area.floors.length < 2 ? '' : `<div class="ex-floorbtn ex-town">${r.area.floors.map((ff, i) => {
        if (i === r.fi) return '';
        const s = Explore.townState(i, r);
        return `<button class="btn ex-btn" data-act="ex" data-op="town" data-fi="${i}" ${s.ok ? '' : 'disabled'}><b>走到${ff.name}</b><small>30 分鐘・體力 -${s.cost}${s.ok ? '' : `<br><span class="red">${s.why}</span>`}</small></button>`;
      }).join('')}</div>`;
      const nextBtn = r.area.town ? townBtn() : `<div class="ex-floorbtn">${upBtn}${downBtn}</div>`;
      body = `<div class="ex-nodes"><span>探索進度</span>${nodes}${spec.some(k => k > r.nodes) ? '<small>◆ 似乎還有特別的地點</small>' : ''}</div>
        <div class="ex-res"><span>此地資源</span><span class="ex-yield">${EX_YIELD.slice(0, 5).map((v, i, arr) => `<i class="${i < arr.filter(w => y >= w - 0.001).length ? 'on' : ''}"></i>`).join('')}</span><small>${Explore.yieldText(y)}</small></div>
        <div class="ex-acts col">
          <button class="btn ex-btn primary" data-act="ex" data-op="explore" ${Explore.staLeft(r) > ec && tl > 0 ? '' : 'disabled'}><b>留在此地探索</b><small>30 分鐘・體力 -${ec}${tl > 0 ? '' : '・'}${tl > 0 ? '' : '<span class="red">夜已深，該回去了</span>'}</small></button>
          ${Hide245.btn(r, f)}${nextBtn}
          <button class="btn ex-btn ${tl > 0 ? '' : 'primary'}" data-act="ex" data-op="home"><b>返回客棧</b></button>
        </div>${Explore.qiPotHTML(r)}`;
    }
    // v203：手機上往下捲過以後，換樓層、遇到敵人、打完了，最上面的名字、體力、進度要看得到
    const at = [r.areaId, r.fi, en ? 'e' + en.spec.id : '', b ? 'b' : ''].join('|');
    if (Explore.at203 !== at) { Explore.at203 = at; setTimeout(Mob42.panelTop, 0); }
    const ck = Explore.clock(r.slots), tl2 = Explore.timeLeft();
    const clock = `<div class="ex-clock"><b>${ck.sc}</b><span>${ck.hm}</span><span class="ex-slots">${Array.from({ length: r.maxSlots != null ? r.maxSlots : EX_SLOTS }, (_, i) => `<i class="${i < r.slots ? 'used' : ''}"></i>`).join('')}</span><small>還能行動 <b class="${tl2 <= 2 ? 'red' : ''}">${tl2}</b> 次</small></div>`;
    const mini = r.log.slice(-3).map(l => `<div class="exl ${l.cls}">${U.esc(l.text)}</div>`).join('');
    $('#panel').innerHTML = `<div class="night-panel ex-panel">
      <h3>${r.area.name}・${r.area.town ? f.name : `第 ${r.fi + 1} 層 ${f.name}`} <small>建議 Lv ${f.lv}</small></h3>
      ${clock}
      ${track}
      <div class="ex-party">${Explore.partyHTML(r)}</div>
      <p class="hint">${Explore.skyText(f.id, f.desc)}</p>
      <div class="ex-mini feed-log ex-log">${mini}</div>
      ${body}
    </div>`;
    const logs = r.log.slice(-40).map(l => `<div class="exl ${l.cls}">${U.esc(l.text)}</div>`).join('');
    const feed = $('#feed');
    feed.innerHTML = `<div class="feed-log ex-log">${logs}</div>`;
    feed.scrollTop = feed.scrollHeight;
    UI.feedBuilt = false;
    UI.renderTop();
  },

  summary() {
    const r = Explore.run;
    const skHTML = Skills.sweepHTML();   // v12：探索中解鎖的技能
    if (Explore.headless) { Explore.run = null; return; }
    if (!r.arena) Act180.say('ex_home', 1, 0.3);   // v209：推門回客棧、放下包袱
    const g = r.gain;
    // v162（作者 2026-12-20「探索的收穫也做整理」）：收穫照種類分成幾行（錢財、食材、藥品、古玩、裝備、礦石和圖紙、其他），
    //   每一樣前面有圖示，同樣的東西合成一格寫數量；以前沒列出來的兵器、飾品、防具、礦石、鍛造圖紙、法寶和鑰匙也列進來
    const rows = [], row = (t, cells) => { cells = cells.filter(Boolean); if (cells.length) rows.push(`<div class="sum162"><b>${t}</b><span class="hv161s sm">${cells.join('')}</span></div>`); };
    const chip = (ic, name, n) => `<span class="hv161">${ic || ''}${U.esc(name)}${n > 1 ? `<i>×${n}</i>` : ''}</span>`;
    const nic = (nm) => (UI.nameIcon ? UI.nameIcon(nm, 18) : '');
    const II = (k) => { try { return typeof ItemIcon !== 'undefined' && ItemIcon.img ? ItemIcon.img(k, 18, 'ic161') : ''; } catch (e) { Dbg.err(e, 'v162sum'); return ''; } };
    const count = (arr) => { const m = new Map(); for (const x of arr || []) m.set(x, (m.get(x) || 0) + 1); return [...m]; };
    row('錢財', [g.money ? chip(typeof iconImg === 'function' ? iconImg('coin', 18, 'ic161') : '', `${U.n(g.money)} 文`) : '', g.po ? chip('<span class="po-ic">魄</span>', `魄 +${g.po}`) : '',
      g.stone ? chip(typeof iconImg === 'function' ? iconImg('stone', 18, 'ic161') : '', `石材 +${g.stone}`) : '']);
    row('食材', [...Object.keys(g.items).map(k => chip(nic(INGREDIENTS[k].name), INGREDIENTS[k].name, g.items[k])),
      ...Object.keys(g.herbs || {}).map(k => { const n = typeof HERBS !== 'undefined' && HERBS[k] ? HERBS[k].name : k; return chip(nic(n), n, g.herbs[k]); }),
      g.seeds ? chip(nic(FARM.seedName.huiguang), FARM.seedName.huiguang, g.seeds) : '',
      ...Object.keys(g.wild || {}).map(k => chip(nic(FARM.seedName[k]), FARM.seedName[k], g.wild[k]))]);   // v136：野生種子
    row('藥品', [...Object.keys(g.potions || {}).map(k => chip(nic(POTIONS[k].name), POTIONS[k].name, g.potions[k])), g.warp ? chip(nic(WARP.name), WARP.name, g.warp) : '']);
    row('古玩', count(g.curios).map(([id, n]) => chip(nic(CURIOS[id].name), CURIOS[id].name, n)));
    row('裝備', [...count(g.tools).map(([t, n]) => chip(UI.toolIcon ? UI.toolIcon(t, 18) : '', TOOLS[t].name, n)),
      ...count(g.gear).map(([k, n]) => typeof WEAPONS !== 'undefined' && WEAPONS[k] ? chip(II('w:' + k), WEAPONS[k].name, n) : ''),
      ...count(g.trinkets).map(([k, n]) => typeof TRINKETS !== 'undefined' && TRINKETS[k] ? chip(II('t:' + k), TRINKETS[k].name, n) : ''),
      ...count(g.armors).map(([k, n]) => typeof ARMORS !== 'undefined' && ARMORS[k] ? chip(II('a:' + k), ARMORS[k].name, n) : '')]);
    try {
      row('礦石和圖紙', [...Object.keys(g.ore111 || {}).map(k => typeof ORE111 !== 'undefined' && ORE111[k] ? chip(Forge.icon(k), ORE111[k].name, g.ore111[k]) : ''),
        ...(g.bp111 || []).map(id => { const R = Forge.get(id), d = R && Forge.d(R); return d ? chip(Forge.iconOf(R), `${d.name}（圖紙）`) : ''; })]);
    } catch (e) { Dbg.err(e, 'v162sum'); }
    row('其他', [...g.recipes.map(n => chip('', `食譜「${n}」`)), ...count(g.other).map(([t, n]) => chip(Win55.KEYIC[t] ? Win55.keyIc(t, 18, 'ic161') : '', t, n))]);   // 劇情物品（無名斷劍、各地的圖）有自己的圖示
    const expRows = r.party.map(id => `<li><img class="pt small" src="${portraitURL(LOOKS[id], 2)}"><span>${U.esc(State.name(id))}：經驗 +${r.exp[id] || 0}${(r.ups[id] || []).length ? `・<b class="g">升到 Lv ${State.lv(id)}！</b>` : `・Lv ${State.lv(id)}`}・體力剩 ${Math.round(G.companions[id].stamina)}</span></li>`).join('');
    const title = r.defeat ? '狼狽地逃回來了……' : r.area.town ? `${r.area.name}夜遊` : `探索${r.area.name}`;
    const html = `<h2>${title}</h2>
      <p>${r.area.town ? '' : `最深到達：第 ${r.deepest} 層「${r.area.floors[r.deepest - 1].name}」・`}擊退妖物 ${r.kills} 隻・消耗體力 ${Math.round(r.spent)}</p>
      ${r.defeat ? `<p class="red">${r.party.length > 1 ? '全員倒下' : '撐不住了'}，出門的人體力都歸零了。慌亂中弄丟了一半的收穫${r.lost && r.lost.length ? `：${r.lost.join('、')}` : ''}。</p>` : ''}
      <h3>收穫</h3>${rows.length ? rows.join('') : '<p>空手而歸。</p>'}
      <h3>隊伍</h3><ul class="ex-sum">${expRows}</ul>${skHTML}
      <p class="hint">回到客棧已經是${Explore.clock(r.slots).sc}（${Explore.clock(r.slots).hm}）。${r.mates.length ? `${r.mates.map(id => State.name(id)).join('、')}的好感 +${4 + r.deepest - 1}。` : ''}${Explore.rookie() ? '出門的人今晚只會回復一些體力，明天記得讓他們休息。' : ''}${!r.arena && State.apOK() ? `時間還早（子時前），還能用 ${G.nightAP} 個行動點和大家說說話。` : ''}</p>`;
    UI.renderTop();
    UI.modal(html, [{ text: '回到客棧 ▶', cls: 'primary', fn: () => Explore.close() }], { noClose: true, wide: true });
  },
  close() {
    const r = Explore.run;
    Explore.run = null;
    Explore.floaters = []; Explore.parts = [];
    Game.phase = 'night';   // v200：先換成夜晚，回來就演的劇情才不會演在全黑的畫面上
    Game.toNight();
    UI.renderTop();
    if (r && r.mates.length) {
      const q = [...r.mates], nx = () => q.length ? UI.checkBond(q.shift(), nx) : UI.renderNight();
      // v200：回來先演的那一段演完，再接羈絆事件（兩段會互相蓋掉）；等的時候已經去睡了，就留到下次聊天再演
      const go = () => { if (Game.phase !== 'night' || Explore.run) return; if (UI.telling()) return setTimeout(go, 200); nx(); };
      go();
    }
  },

  // ============================================================
  //  畫面
  // ============================================================
  // 每一層背景上另外畫的東西（會跟著劇情變，不能畫進快取的背景）：deco[層的代號] = function (g, t)，畫在背景之後、人物之前
  //   v173：q5 熔岩深淵的「地火」石柱（art-08 的 v156place）
  deco: {},
  // v235：桃溪村內、溪畔和露天的祕境跟著季節換樣子（春天開花、秋天轉黃、冬天積雪），畫法的第三個參數是季節，換季重畫
  SEASONAL: { mk_gate: 1, market: 1, mk_dock: 1, river: 1, q1: 1, g1: 1, g2: 1, g3: 1, g4: 1, f1: 1, f2: 1, f3: 1, f4: 1, f5: 1, h1: 1, h2: 1, h2b: 1, h3: 1, h4: 1, h4b: 1, h5: 1 },
  //   下雨、下雪的晚上看不到月亮和星星，天上是一片烏雲（BG43.wet）；下雨的地面看 WET_GROUND 有沒有積水反光。dry 是 true 就不管天氣（劇情場景、縮圖借去用的時候）
  WET_GROUND: { mk_gate: [126, 40], market: [128, 44], mk_dock: [142, 36], h1: [130, 34], h2: [134, 32], h2b: [132, 36], h3: [134, 34], q1: [134, 32] },
  // 樓層說明、找路時的形容裡寫到月亮星星的，下雨下雪的晚上換一種講法：[原本那一段, 下雨, 下雪]
  SKY_TEXT: {
    mk_gate: [['石牌坊底下掛著兩盞燈，驛道從這裡進村。老榕樹下還有幾個睡不著的人在聊天。', '石牌坊底下掛著兩盞燈，雨水順著瓦簷往下滴。老榕樹下沒有人，賣茶的也把桌子收進棚子裡了。', '石牌坊底下掛著兩盞燈，燈罩上積了一層雪。老榕樹下沒有人，賣茶的也把桌子收進棚子裡了。']],
    market: [['人擠著人，走幾步就是一個攤子。賣糖葫蘆的旁邊就是賣烤串的，香味全混在一起。', '攤子上都撐起了油布傘，燈光照在水窪裡，一晃一晃的。人比平常少，香味還是一樣濃。', '攤子上都撐起了油布傘，傘面壓得低低的。人比平常少，鍋子裡的白煙倒是比平常多。']],
    mk_dock: [['夜裡打魚的船陸續靠岸，船頭的漁燈照著木棧道，到處是河水和魚的味道。', '船都靠了岸，船家坐在艙裡等雨停。漁燈照著濕答答的棧道，踩上去要小心。', '船都靠了岸，船篷上白白的一片。漁燈照著積雪的棧道，踩上去要小心。']],
    river: [['月亮在水面上碎成一片一片', '雨點在水面上打出一圈一圈的水紋', '雪花落到水面上，一下就不見了']],
    q1: [['月光下堆著不少好石料', '好石料全堆在雨裡，淋得發亮', '好石料都埋在雪底下，只露出一個一個的角']],
    g2: [['老樹遮住了月光', '老樹滴滴答答地滴著水', '老樹上壓滿了雪'], ['樹枝把月光全都遮住了', '雨水一直從樹枝上滴下來', '樹枝上壓滿了雪']],
    g4: [['血紅的月亮下，土丘連著土丘', '雨下個不停，土丘連著土丘', '大雪蓋住了一座又一座的土丘'], ['那邊的月亮紅得不對勁，烏鴉叫個不停', '那邊的烏鴉淋著雨，還是叫個不停', '那邊的烏鴉停在雪地上，叫個不停']],
    f4: [['大得嚇人的月亮底下，立著', '雨裡立著', '雪地裡立著'], ['那邊的月亮大得嚇人，', '雨裡看得到一座一座的小墳，', '雪地裡有一座一座的小墳，']],
    f5: [['踮起腳，好像就能摸到枝頭上的星星', '雨水順著紅繩一滴一滴往下流', '枝頭上積了一層白白的雪']],
    j3: [['劍身映著月光', '劍身上結了一層薄冰', '劍身上結了一層薄冰']],
    h1: [['血紅的月亮下，斷牆連綿', '斷牆連綿，全都淋在雨裡', '斷牆連綿，牆頭上積著雪']],
    h3: [['有人在月下舞戟', '有人在雨裡舞戟', '有人在雪裡舞戟'], ['月光照著空蕩蕩的欄杆', '雨打在空蕩蕩的欄杆上', '空蕩蕩的欄杆上積著雪']],   // 第二組是戟魂倒下以後的介紹（story-11 的 desc）
  },
  skyText(id, s) {
    const T = Explore.SKY_TEXT[id], wx = T ? World.wx(id) : 'sunny', k = wx === 'rain' ? 1 : wx === 'snow' ? 2 : 0;
    return k ? T.reduce((t, r) => t.split(r[0]).join(r[k]), s) : s;
  },
  bgFor(id, dry) {
    const ss = Explore.SEASONAL[id] ? Village141.season() : 0, wx = dry ? 'sunny' : World.wx(id), wet = wx === 'rain' ? 1 : wx === 'snow' ? 2 : 0, hit = Explore.bg[id];
    if (hit && (hit.ss || 0) === ss && (hit.wet || 0) === wet) return hit;
    const c = PX.canvas(320, 180), g = c.getContext('2d'), B = window.BG43, keep = [B.fires, B.shot, B.flags, B.flagBg];
    let res, more;
    try {
      B.fires = []; B.shot = {}; B.flags = []; B.flagBg = null;
      if (wet) B.wet = { snow: wet === 2 };
      res = (FLOOR_ART[id] || FLOOR_ART.q1)(g, exRand(id), ss) || {};
      const q = wet === 1 && Explore.WET_GROUND[id]; if (q) B.flip(g, q[0], q[1], { a: 0.26, amp: 0.8, tint: '#2c3444', ta: 0.24, seed: 4 });
      more = B.layers(g);   // 會跳的火（fires）、會飄的旗（flags）、近景的形狀（near）
    } finally { if (wet) B.wet = null; [B.fires, B.shot, B.flags, B.flagBg] = keep; }
    for (const l of res.L || []) if (l.flame && more.fires.some((f) => Math.abs(f.x - l.x) < 6 && l.y < f.y + 3 && l.y > f.y - f.h * 1.5)) l.flame = false;   // 那裡已經有一朵會跳的火，燈火就不用再點一次
    return (Explore.bg[id] = { c, L: res.L || [], fx: wet ? (res.fx || []).filter((k) => k !== 'fireflies') : res.fx || [], ss, wet, fires: more.fires, flags: more.flags, near: more.near });
  },
  flames(g, id, t) { const b = Explore.bg[id]; if (b && b.flags && b.flags.length) window.BG43.flagsLive(g, b.flags, t); if (b && b.fires && b.fires.length) window.BG43.flames(g, b.fires, t); },   // 火和旗子
  // 天上飛的東西畫完以後，把屋簷、樹、山崖這些近的東西再蓋一次，看起來才是從它們後面過去。形狀是畫背景的時候記下的（art-04 的 P.far），
  //   顏色從調過色的背景拿；劇情地點拿自己改過的那一張（nearSrc，art-10 的 place）
  nearSrc: null, nearOf: new WeakMap(),
  near(g, id, t) {
    const b = Explore.bg[id], src = Explore.nearSrc || (b && b.c); if (!b || !b.near) return;
    let c = Explore.nearOf.get(src);
    if (!c || c.mask !== b.near) { c = PX.canvas(320, 180); c.mask = b.near; const q = c.getContext('2d'); q.drawImage(b.near, 0, 0); q.globalCompositeOperation = 'source-in'; q.drawImage(src, 0, 0); Explore.nearOf.set(src, c); }
    g.drawImage(c, 0, 0); if (src === b.c) Explore.flames(g, id, t);
  },
  // 無影之地（jy5）：誰的腳下都沒有影子
  shadeless() { const f = Explore.run ? Explore.floorDef() : null; return !!f && f.id === 'jy5'; },
  float(id, text, color) {
    const r = Explore.run;
    if (!r || Explore.headless) return;
    const i = r.party.indexOf(id);
    Explore.floaters.push({ x: Explore.px(Math.max(0, i)) + 4, y: 120, text, color, t: 0 });
  },
  floatEnemy(text, color, big) {
    if (Explore.headless) return;
    Explore.floaters.push({ x: 236 + U.rand(-8, 8), y: 100, text, color, t: 0, big });
  },

  update(dt) {
    Explore.t += dt;
    Explore.fade = Math.max(0, Explore.fade - dt * 1.6);
    Explore.shake = Math.max(0, Explore.shake - dt);
    for (const k of ['enemyIn', 'enemyHit', 'enemyLunge', 'enemyDie', 'foeDodge']) if (Explore.anim[k]) Explore.anim[k] = Math.max(0, Explore.anim[k] - dt * (k === 'enemyIn' ? 2.5 : 1));
    for (const k of ['lunge', 'hurt', 'windup', 'dodge']) if (Explore.anim[k]) { Explore.anim[k].t -= dt; if (Explore.anim[k].t <= 0) Explore.anim[k] = null; }
    Explore.floaters.forEach(f => { f.t += dt; f.y -= dt * 22; });
    Explore.floaters = Explore.floaters.filter(f => f.t < 1.1);
    if (Explore.updateFx) Explore.updateFx(dt);
    const r = Explore.run;
    if (!r) return;
    const ab = r.battle || Explore.lastFoes;
    if (ab && ab.adds) for (const a of ab.adds) for (const k of ['dieT', 'hit', 'lunge']) if (a[k]) a[k] = Math.max(0, a[k] - dt);
    const f = Explore.floorDef();
    if (!f) return;
    const fx = Explore.bgFor(f.id).fx;
    Explore.spawnFx(fx, dt);
    if (Explore.ambient) Explore.ambient(f, fx, dt);   // v45：照季節、天氣、時辰多出來的動態（js/v45amb.js）
    Explore.parts.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt; });
    Explore.parts = Explore.parts.filter(p => p.t < p.life && p.y < 190 && p.x > -220 && p.x < 340);   // v45：霧是從畫面左邊外面飄進來的，原本 -20 會把它一產生就清掉
  },
  spawnFx(fx, dt) {
    const P = Explore.parts;
    if (P.length > 140) return;
    const add = (o) => P.push(Object.assign({ t: 0, vx: 0, vy: 0 }, o));
    const chance = (rate) => Math.random() < rate * dt;
    for (const k of fx) {
      switch (k) {
        case 'fog': case 'fogPurple': case 'fogRed': case 'fogHeavy':
          if (chance(k === 'fogHeavy' ? 1.1 : 0.6)) add({ k: 'fog', x: -130, y: 90 + Math.random() * 80, vx: 6 + Math.random() * 8, life: 60, w: 50 + Math.random() * 70, c: k === 'fogPurple' ? '#9a80c0' : k === 'fogRed' ? '#c06060' : '#d8e0e8', a: k === 'fogHeavy' ? 0.12 : 0.08 });
          break;
        case 'fireflies': if (chance(1.5)) add({ k: 'fly', x: Math.random() * 320, y: 80 + Math.random() * 90, vx: (Math.random() - 0.5) * 8, vy: (Math.random() - 0.5) * 6, life: 5, c: '#e0ff70' }); break;
        case 'wisps': case 'wispsGreen': case 'wispsBlue':
          if (chance(0.9)) add({ k: 'wisp', x: Math.random() * 320, y: 100 + Math.random() * 60, vx: (Math.random() - 0.5) * 6, vy: -3 - Math.random() * 4, life: 6, c: k === 'wispsGreen' ? '#60ff90' : k === 'wispsBlue' ? '#70a0ff' : '#90e8ff' });
          break;
        case 'embers': if (chance(10)) add({ k: 'ember', x: Math.random() * 320, y: 134, vx: (Math.random() - 0.5) * 10, vy: -12 - Math.random() * 18, life: 4, c: Math.random() < 0.5 ? '#ffb040' : '#ff6020' }); break;
        case 'drips': if (chance(2)) add({ k: 'drip', x: Math.random() * 320, y: 10 + Math.random() * 20, vy: 10, g: 140, life: 2, c: '#80b0c8' }); break;
        case 'sparkles': if (chance(4)) add({ k: 'spark', x: Math.random() * 320, y: 30 + Math.random() * 130, life: 0.8, c: '#ffffff' }); break;
        case 'petals': if (chance(4)) add({ k: 'petal', x: Math.random() * 360, y: -5, vx: -10 - Math.random() * 8, vy: 12 + Math.random() * 8, life: 14, c: Math.random() < 0.7 ? '#f8e8f0' : '#f09090' }); break;
        case 'dust': if (chance(2)) add({ k: 'fly', x: Math.random() * 320, y: 100 + Math.random() * 70, vx: 4 + Math.random() * 4, vy: -1, life: 6, c: '#c8b8a0' }); break;
      }
    }
  },

  draw(g) {
    const r = Explore.run;
    const fd = r && Explore.floorDef(), fid = fd ? fd.id : null;   // 出發對話期間還沒進第一層（fi = -1）
    if (!fid) {
      let ok = false;
      const nf = r && r.area && r.area.floors && r.area.floors[r.next || 0];
      if (nf) try { const b0 = Explore.bgFor(nf.id); if (b0 && b0.c) { g.drawImage(b0.c, 0, 0); if (Far180.FAR[nf.id]) Far180.draw(g, nf.id, Explore.t, true); g.fillStyle = 'rgba(10,8,16,0.6)'; g.fillRect(0, 0, 320, 180); ok = true; } } catch (e) { Dbg.err(e); }
      if (!ok) { g.fillStyle = '#0a0810'; g.fillRect(0, 0, 320, 180); }
      return;
    }
    const bg = Explore.bgFor(fid);
    const sx = Explore.shake > 0 ? Math.round((Math.random() - 0.5) * 6 * Explore.shake / 0.35) : 0;
    const sy = Explore.shake > 0 ? Math.round((Math.random() - 0.5) * 4 * Explore.shake / 0.35) : 0;
    if (sx || sy) g.drawImage(bg.c, 0, 0);   // 震動時先鋪一層不動的背景，邊緣才不會露出空白
    g.save();
    g.translate(sx, sy);
    g.drawImage(bg.c, 0, 0);
    const t = Explore.t;
    Explore.flames(g, fid, t);
    Explore.cam.dx = 0; Explore.cam.walk = Explore.cam.pan = false; Explore.cam.L = null;
    { const dk = Explore.deco[fid]; if (dk) { try { dk(g, t); } catch (e) { Dbg.err(e, 'Explore.deco'); } } }
    // 光源（v180：走進王房的鏡頭推過去時，這一層的燈火先不畫）
    const lamps = Far180.walking() || Explore.cam.pan ? [] : Explore.cam.L || bg.L;
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const L of lamps) {
      const fl = 0.75 + 0.25 * Math.sin(t * 6 + L.x) * Math.sin(t * 3.3 + L.y);
      g.globalAlpha = fl; Env201.lamp(g, L.x, L.y, L.r * (0.9 + 0.1 * fl), L.c);
    }
    g.restore();
    for (const L of lamps) if (L.flame) {
      const h = 3 + Math.round(Math.abs(Math.sin(t * 9 + L.x)) * 2);
      g.fillStyle = L.fc || '#ffb040'; g.fillRect(L.x - 2, L.y - h + 2, 4, h);
      g.fillStyle = '#fff0a0'; g.fillRect(L.x - 1, L.y - h + 3, 2, h - 1);
    }
    // 粒子（背景層）
    for (const p of Explore.parts) {
      const life = p.t / p.life;
      switch (p.k) {
        case 'fog': g.globalAlpha = p.a * Math.min(1, p.t / 4) * (1 - Math.max(0, life - 0.8) * 5); Env201.fog(g, Math.round(p.x), Math.round(p.y), p.w, p.c); break;
        case 'fly': g.globalAlpha = 0.5 + 0.5 * Math.sin(p.t * 5 + p.x); g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); break;
        case 'wisp': g.globalAlpha = Math.sin(life * Math.PI) * 0.8; g.fillStyle = p.c; g.fillRect(Math.round(p.x + Math.sin(p.t * 2) * 3), Math.round(p.y), 2, 3); g.globalAlpha *= 0.3; g.fillRect(Math.round(p.x + Math.sin(p.t * 2) * 3) - 1, Math.round(p.y) - 1, 4, 5); break;
        case 'ember': g.globalAlpha = 1 - life; g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); break;
        case 'drip': g.globalAlpha = 0.8; g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 2); break;
        case 'spark': { g.globalAlpha = Math.sin(life * Math.PI); g.fillStyle = p.c; const x = Math.round(p.x), y = Math.round(p.y); g.fillRect(x, y - 1, 1, 3); g.fillRect(x - 1, y, 3, 1); break; }
        case 'petal': g.globalAlpha = 0.9; g.fillStyle = p.c; g.fillRect(Math.round(p.x + Math.sin(p.t * 3) * 4), Math.round(p.y), 2, 1); break;
        default: if (Explore.drawPart) Explore.drawPart(g, p, life);
      }
    }
    g.globalAlpha = 1;
    const b = r.battle;
    const dy = Explore.anim.dying;
    // v220：r.showFoe＝還沒開打就先站在畫面上說話的頭目（battle-06 的 Dish39.summon）
    const en = b ? null : r.encounter && ENEMIES[r.encounter.spec.id] ? r.encounter : r.showFoe ? { spec: { id: r.showFoe }, opts: {} } : null;
    Explore.foeBack(g, b, en, dy, t);
    // 夥伴
    r.party.forEach((id, i) => {
      const spr = getCharSprite(LOOKS[id]), go = Explore.cam.who && Explore.cam.who[id];
      let x = Explore.px(i) + (go ? go.dx : 0), y = 166 - 36 - (go ? go.up : 0);
      const bob = 0;   // v191：呼吸改由 Move191.man 動上半身，腳踩在原地
      const ln = Explore.anim.lunge, hu = Explore.anim.hurt;
      let fx32 = null;   // v32：每個人有自己的出手動作
      if (ln && ln.id === id) { if (typeof Life32 !== 'undefined') { fx32 = Life32.lunge(id, 1 - ln.t / 0.25); x += fx32.x; y += fx32.y; } else x += Math.round(Math.sin((1 - ln.t / 0.25) * Math.PI) * 18); }
      if (hu && hu.id === id) x -= Math.round(Math.sin((1 - hu.t / 0.3) * Math.PI) * 4);
      const x0 = Explore.px(i), dg = Explore.anim.dodge, dgK = dg && dg.id === id ? 1 - dg.t / dg.d : -1;   // v44：閃避——往後一閃再回位
      if (dgK >= 0) { x -= Math.round(Math.sin(dgK * Math.PI) * 13); y -= Math.round(Math.sin(dgK * Math.PI) * 3); }
      { const wu = Explore.anim.windup; if (wu && wu.id === id) x -= Math.round(Math.sin(Math.min(1, 1 - wu.t / wu.d) * Math.PI / 2) * 5); }   // v25：出招前搖（往後蓄勢）
      const walking = (!r.battle && Explore.fade > 0.2) || Explore.cam.walk || !!(go && go.step != null), flip = (fx32 && fx32.flip) || (go && go.left);
      if (!LOOKS[id].noshade && !Explore.shadeless()) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x + 3, 164, 18, 3); }
      if (r.battle && r.battle.actor === id) { g.fillStyle = '#ffe060'; g.fillRect(x + 10, y - 7 + Math.round(Math.sin(t * 6)), 4, 2); g.fillRect(x + 11, y - 5 + Math.round(Math.sin(t * 6)), 2, 2); }
      if (hu && hu.id === id && Math.floor(t * 20) % 2) g.globalAlpha = 0.5;
      if (flip) { g.save(); g.translate(x * 2 + 24, 0); g.scale(-1, 1); }
      const wBeat = go && go.step != null ? go.step : t * 7 + i * 0.7, wPh = walking ? Math.floor(wBeat) % 4 : 0;
      const wImg = wPh === 1 ? spr.walk : wPh === 3 ? (spr.walk2 || spr.walk) : spr.idle;
      Move191.cur = { id, img: wImg, p: Move191.man(id, i, walking ? wBeat : -1) };   // v191：身體、頭髮、衣襬分段動
      const sit = walking ? 0 : go ? go.sit : Camp206.sitK(r);   // v206：坐下來吃的時候，圍著爐子坐著
      if (sit && go) Camp206.low(g, wImg, x, y, sit); else if (sit) Camp206.sit(g, wImg, x, y, sit, i, t); else g.drawImage(wImg, 0, 0, 12, 18, x, y + bob - (walking && wPh % 2 ? 1 : 0), 24, 36);
      Move191.cur = null;
      if (flip) g.restore();
      // v44：殘影——閃避、衝上去出手時，身後留下幾個漸淡的影子
      if (dgK >= 0) { for (let j = 1; j <= 3; j++) { const kk = dgK - j * 0.14; if (kk <= 0) break; g.globalAlpha = 0.34 - j * 0.08; g.drawImage(spr.idle, 0, 0, 12, 18, x0 - Math.round(Math.sin(kk * Math.PI) * 13), 166 - 36 - Math.round(Math.sin(kk * Math.PI) * 3) + bob, 24, 36); } }
      else if (ln && ln.id === id && typeof Life32 !== 'undefined') { for (let j = 1; j <= 2; j++) { const kk = (1 - ln.t / 0.25) - j * 0.13; if (kk <= 0) break; const q = Life32.lunge(id, kk); g.globalAlpha = 0.3 - j * 0.1; g.drawImage(spr.idle, 0, 0, 12, 18, x0 + q.x, 166 - 36 + q.y + bob, 24, 36); } }
      g.globalAlpha = 1;
      if (fx32) Life32.battleFx(g, fx32, x, y + bob, id);   // id：v43char 用來挑每個人自己的光色
    });
    // 敵人
    // v57：頭目戰的小兵站在頭目前面（頭目變大以後會擋到）；v248：帶頭的妖物很大的時候也一樣
    const bossBack = Explore.addsFront();
    if (!bossBack) Explore.drawAdds(g, b, en, t);
    if (!b && !en && End249.on()) End249.front(g);   // v249：首領自己的倒下動作，演完以後地上剩下來的東西由 foeBack 畫
    else if (b || en || (dy && Explore.anim.enemyDie > 0)) {
      const id = b ? b.id : en ? en.spec.id : dy.id, d = ENEMIES[id];
      const el58 = b ? b.elite : en ? !!(en.opts && en.opts.elite) : dy.elite, fw58 = d.boss ? 80 : Explore.foeW(id, el58);   // v58：每種妖物自己的大小
      const hum = !!d.look;   // 人形對手（比武）：用角色圖，面向左
      const L57 = !hum && d.boss && typeof BOSS57 !== 'undefined' ? BOSS57.get(id) : null;   // v57：每隻頭目自己的大小、位置
      Move191.who = b || (en ? { id, enc: true } : null);   // v191：正在畫哪一隻
      const spr = hum ? getCharSprite(d.look).idle : Explore.enemySprite(id, L57 ? L57.s : fw58 / 2);
      const w = hum ? 36 : L57 ? L57.w : fw58, hh = hum ? 54 : w;
      const bx0 = L57 ? L57.x : 240, x0 = bx0 - w / 2, y0 = (L57 ? L57.foot : 166) - hh;
      const root = !!(L57 && BOSS57.ROOT[id]), hop = !L57 || !!BOSS57.AIR[id];   // 底部固定的頭目、動作時會離地的
      let x = x0, y = y0;
      const fly = Explore.hover(id) && !(L57 && L57.ground);
      if (fly) y -= 10 + Math.round(Math.sin(t * 3) * 3);
      x += Math.round((Explore.anim.enemyIn || 0) * 80);
      const xr = x;
      if (Explore.anim.enemyLunge) x -= Math.round(Math.sin((1 - Explore.anim.enemyLunge / 0.3) * Math.PI) * 22 * (L57 ? L57.lunge : 1));
      if (Explore.anim.enemyHit) x += Math.round(Math.sin(Explore.anim.enemyHit * 40) * 2);
      const xf0 = x, yf0 = y, fdg = Explore.anim.foeDodge ? 1 - Explore.anim.foeDodge / 0.34 : -1;   // v44：敵人閃開
      if (fdg >= 0) { x += Math.round(Math.sin(fdg * Math.PI) * 15 * (L57 ? L57.lunge : 1)); if (hop) y -= Math.round(Math.sin(fdg * Math.PI) * 4); }
      const xe = root ? xr + Math.round((x - xr) / 2) : x;   // 光暈、血條跟著身體中段走
      const hx57 = L57 ? L57.cx + (xe - x0) : x + w / 2, hy57 = L57 ? L57.cy + (y - y0) : y + w / 2;   // 光暈、血條、台詞對準的地方
      if (d.boss && b) {
        // v172（2026-12-21）：光暈改用一格一格的圓（跟其他特效同一種畫法，邊緣不再是平滑的弧線）。
        // 蓄力時原本整圈換成大紅色，光暈大的頭目會把整個畫面蓋成一片紅、什麼都看不清楚；改成原本的光暈留著，身後再加一圈比較小的紅光
        g.save();
        try {
          g.globalCompositeOperation = 'lighter';
          const gw = L57 ? L57.glow : w, ga = 0.12 + 0.06 * Math.sin(t * 4), gc = d.pal.e || '#ff4040';
          Env201.halo(g, hx57, hy57, gw * 0.7, 6, gc, b.charging ? ga * 0.6 : ga);
          if (b.charging) { Env201.halo(g, hx57, hy57, Math.min(gw * 0.42, 64), 5, '#ff3020', 0.1 + 0.05 * Math.sin(t * 8)); }
        } finally { g.restore(); }
      }
      if (!(L57 && L57.noShadow) && !Explore.shadeless()) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(bx0 - w * 0.35, 164, w * 0.7, 3); }
      const fx57 = L57 && BOSS57.fx && BOSS57.fx[id];   // v57b：繞在頭目身邊的半透明霧（身後一層、身前一層）
      if (fx57) fx57(g, root ? xr : x, y, w, t, 'back');
      if (b && d.boss && typeof BossFormation !== 'undefined') BossFormation.draw(g, b, hx57, y, w, t, 'back', L57);
      if (!b && !en) g.globalAlpha = Explore.anim.enemyDie / EX_DIE_FADE;
      if (Explore.anim.enemyHit && Math.floor(t * 30) % 2) g.globalAlpha = 0.4;
      const paintFoe = (px, py) => {
        if (root && px !== xr) { g.save(); try { BOSS57.lean(g, px - xr, y0 + hh, hh); paintFoe(xr, py); } finally { g.restore(); } return; }
        if (hum) { g.save(); try { g.translate(Math.round(px) + w, Math.round(py)); g.scale(-1, 1); Move191.foe(g, b || Explore.lastFoes || en, d, w / 12, true, !b && !!en); } finally { g.restore(); } }
        else { const q = MonArt.padRect ? MonArt.padRect(spr, Math.round(px), Math.round(py), w, w) : [Math.round(px), Math.round(py), w, w]; g.drawImage(spr, 0, 0, spr.width, spr.height, q[0], q[1], q[2], q[3]); }   // v43：圖有留白
      };
      const shore = L57 ? BOSS57.shore(id) : null;
      g.save();
      try {   // v44：殘影——閃開、撲上來的時候
        if (shore) { g.beginPath(); g.rect(-20, -40, 360, shore + 40); g.clip(); }   // 水裡的頭目不蓋到前面的石台
        const a0 = g.globalAlpha;
        if (fdg >= 0) { for (let j = 3; j >= 1; j--) { const kk = fdg - j * 0.14; if (kk > 0) { g.globalAlpha = a0 * (0.34 - j * 0.08); paintFoe(xf0 + Math.round(Math.sin(kk * Math.PI) * 15 * (L57 ? L57.lunge : 1)), yf0 - (hop ? Math.round(Math.sin(kk * Math.PI) * 4) : 0)); } } }
        else if (Explore.anim.enemyLunge) { const lk = 1 - Explore.anim.enemyLunge / 0.3; for (let j = 2; j >= 1; j--) { const kk = lk - j * 0.13; if (kk > 0) { g.globalAlpha = a0 * (0.3 - j * 0.1); paintFoe(x + Math.round((Math.sin(lk * Math.PI) - Math.sin(kk * Math.PI)) * 22 * (L57 ? L57.lunge : 1)), y); } } }
        g.globalAlpha = a0;
        paintFoe(x, y);
      } finally { g.restore(); }
      if (b && d.boss && typeof BossFormation !== 'undefined') BossFormation.draw(g, b, hx57, y, w, t, 'front', L57);
      if (fx57) fx57(g, root ? xr : x, y, w, t, 'front');
      const A = Explore.monAnchor || (Explore.monAnchor = { mon: true });
      const bar58 = L57 ? null : (SIZE58.bar || {})[el58 ? 'x:' + id : id];   // v250：頭頂、翅膀高過方框的妖物，血條往上抬；旗桿會擋到的往旁邊移。[往上幾格, 中心往右幾格, 多寬]，art-12 的 Ink248.settle 放進來的
      const top57 = L57 ? L57.top + (y - y0) : y - (bar58 ? bar58[0] : 0);   // v57：露出一部分的巨獸，血條和台詞放在頭上
      A.x = L57 ? L57.cx + (xe - x0) : x + w / 2; A.y = top57 - (b ? 9 : 2); A.t = performance.now();
      g.globalAlpha = 1;
      if (b) {
        const bw = Math.round(L57 ? L57.bar : bar58 && bar58[2] || Math.max(36, w * 0.8)), bc = L57 ? L57.cx : 240 + (bar58 ? bar58[1] || 0 : 0), bx = Math.round(bc - bw / 2), by = Math.max(14, Math.round(top57 - 8));
        g.fillStyle = '#1a1010'; g.fillRect(bx - 1, by - 1, bw + 2, 5);
        g.fillStyle = '#4a1a1a'; g.fillRect(bx, by, bw, 3);
        g.fillStyle = b.boss ? '#e04040' : '#e06040'; g.fillRect(bx, by, Math.round(bw * b.hp / b.hpMax), 3);
        if (typeof Res65 !== 'undefined') Res65.draw(g, b, bx + bw + 3, by - 2);   // v65：中毒、弱化的小標記
        const wx = Math.round(bc) - 4;
        if (b.charging && Math.floor(t * 4) % 2) { g.fillStyle = '#1a1010'; g.fillRect(wx, by - 13, 9, 10); g.fillStyle = '#ff4040'; for (const ox of [wx + 1, wx + 5]) { g.fillRect(ox, by - 12, 3, 5); g.fillRect(ox, by - 6, 3, 2); } }
      }
    }
    if (bossBack) Explore.drawAdds(g, b, en, t);
    if (Explore.drawFx) Explore.drawFx(g, t);   // v12：技能特效
    // 綜合體力（左上）；v33：連同探索進度、此地資源一起畫
    if (typeof Hud33 !== 'undefined') Hud33.draw(g, r, t);
    else {
    const pw = 70, pct = Math.max(0, r.pool / r.pool0);
    g.fillStyle = '#1a1010'; g.fillRect(5, 5, pw + 2, 6);
    g.fillStyle = '#3a2020'; g.fillRect(6, 6, pw, 4);
    g.fillStyle = pct < 0.3 ? '#e04040' : '#60c050'; g.fillRect(6, 6, Math.round(pw * pct), 4);
    drawMiniText(g, Math.max(0, Math.round(r.pool)) + '', 6 + pw + 5, 5, '#f0f0e0');
    }
    if (!r.area.town) drawMiniText(g, (r.fi + 1) + '', 310 - miniTextWidth((r.fi + 1) + ''), 5, '#f0d080');
    const hm = Explore.clock(r.slots).hm;
    if (!r.arena) drawMiniText(g, hm, 160 - Math.round(miniTextWidth(hm) / 2), 5, Explore.timeLeft() <= 2 ? '#ff8060' : '#e0e8ff');
    // 數字飄字
    for (const f of Explore.floaters) {
      g.globalAlpha = Math.min(1, (1.1 - f.t) * 3);
      const pop = f.t < 0.18 ? Math.round(Math.sin(f.t / 0.18 * Math.PI) * (f.big ? 7 : 4)) : 0;   // v25：數字彈一下
      if (f.big) { g.save(); g.translate(Math.round(f.x), Math.round(f.y) - pop); g.scale(2, 2); drawMiniText(g, f.text, -Math.round(miniTextWidth(f.text) / 2), -3, f.color); g.restore(); continue; }
      drawMiniText(g, f.text.replace('LV', ''), Math.round(f.x - miniTextWidth(f.text) / 2), Math.round(f.y) - pop, f.color);
      if (f.text.startsWith('LV')) { g.fillStyle = f.color; g.fillRect(Math.round(f.x - miniTextWidth(f.text) / 2) - 6, Math.round(f.y) + 1, 3, 3); }
    }
    g.globalAlpha = 1;
    g.restore();
    if (Explore.fade > 0) { g.fillStyle = `rgba(0,0,0,${Math.min(1, Explore.fade)})`; g.fillRect(0, 0, 320, 180); }
  },

  // ============================================================
  //  v11：成群的妖物／頭目的小兵
  // ============================================================
  liveAdds(b) { return b && b.adds ? b.adds.filter(a => a.hp > 0 && !a.fled) : []; },
  groupText(list) {
    const cnt = {};
    for (const m of list) { const n = ENEMIES[m.id].name; cnt[n] = (cnt[n] || 0) + 1; }
    return Object.entries(cnt).map(([n, k]) => k > 1 ? `${k} 隻${n}` : n).join('、');
  },
  // 頭目所在那一層的妖物，就是牠的小兵
  bossFloor(id) {
    if (!Explore._bossFloor) {
      const M = {};
      for (const ak in DUNGEONS) for (const f of DUNGEONS[ak].floors) for (const ev of Object.values(f.special || {})) { const def = EX_EVENTS[ev]; if (def && def.boss && !M[def.boss]) M[def.boss] = f; }
      Explore._bossFloor = M;
    }
    return Explore._bossFloor[id] || null;
  },
  minionsFor(id) {
    const f = Explore.bossFloor(id) || Explore.floorDef();
    const list = ((f && f.enemies) || []).map(e => Array.isArray(e) ? { id: e[0], L: e[1] } : { id: e }).filter(m => ENEMIES[m.id] && !ENEMIES[m.id].boss);
    if (!list.length) return [];
    return Array.from({ length: EX_MINION.n }, () => Object.assign({}, U.pick(list)));
  },
  mkFoe(m, M2, i) {
    const r = Explore.run, d = ENEMIES[m.id], L = m.L || d.L, P = lvPow(L);
    const hp = Math.round((20 + 12 * P) * (d.hp || 1) * EX_NORMAL.hp * M2.hp * (r.party.length > 2 ? 1.5 : 1));   // 三人同行（2026-12-21 作者：1.4 → 1.5）
    return { id: m.id, d, L, name: d.name, slot: i, hp, hpMax: hp, atk: (4 + 2.2 * P) * (d.atk || 1) * EX_NORMAL.atk * M2.atk,
      def: 0.8 * P * (d.def || 1) * EX_NORMAL.def * M2.def, exp: Math.round((8 + 5 * P) * EX_NORMAL.exp * M2.exp), tags: d.tags || [], stun: false, add: true };
  },
  // 同名的妖物加上甲、乙、丙
  nameFoes(b) {
    const all = [b, ...b.adds], seen = {};
    for (const x of all) seen[x.d.name] = (seen[x.d.name] || 0) + 1;
    const k = {};
    for (const x of all) if (seen[x.d.name] > 1) { const n = k[x.d.name] = (k[x.d.name] || 0) + 1; x.name = x.name + '・' + '甲乙丙丁'[n - 1]; }
  },
  // 出手的目標：先收拾小兵（血最少的先打）；「猛攻」遇到頭目時直取頭目
  target(b) {
    const alive = Explore.liveAdds(b);
    if (!alive.length || (b.boss && G.tactic === 'assault')) return b;
    return alive.reduce((x, y) => (y.hp < x.hp ? y : x));
  },
  // 這招是衝著頭目本身來的（打斷蓄力、擊碎護甲、剋制屍氣）
  aimMain(plan, b) {
    if (plan.kind !== 'skill') return false;
    const s = plan.skill;
    if (s.type !== 'atk' && s.type !== 'mag') return false;
    if (s.stun && b.charging) return true;
    if (s.broken && !b.broken && (b.boss || b.def > 4)) return true;
    if (b.mech === 'regen' && s.vs && b.tags.some(t => s.vs[t])) return true;
    return false;
  },
  // v16：身上有鏡壁的敵人，群體攻擊打不中（單體攻擊照常）
  mirror(x) { const b = Explore.run && Explore.run.battle; return !!(x && x.d && x.d.mirror && !(x.shattered && b && b.round <= x.shattered)); },
  // v16：「轅門射戟」射穿鏡壁——之後群體攻擊也打得到
  shatter(x, s) {
    if (!s.shatter || !Explore.mirror(x) || x.hp <= 0) return '';
    x.shattered = Explore.run.battle.round + 1;
    if (!x.add) Explore.floatEnemy('鏡碎', '#ffe080');
    return `，${x.name}的鏡壁被一箭射穿，碎了一地，這回合和下回合群體攻擊打得到`;
  },
  wallFloat(x) {
    if (Explore.emit) Explore.emit('sfx80', { n: 'ex_ting' });   // v209：打在鏡壁上彈開
    if (x && x.add) { if (!Explore.headless) Explore.floaters.push({ x: Explore.addX(x) + U.rand(-4, 4), y: 112, text: '無效', color: '#b8c8ff', t: 0 }); }
    else Explore.floatEnemy('無效', '#b8c8ff');
  },
  hitAdd(a, raw, crit, id, o = {}) {
    const T = Explore.tactic();
    let dmg = raw * T.dmg * Explore.backK(Explore.run.battle) * U.rand(0.88, 1.12) * (typeof Bestiary !== 'undefined' ? Bestiary.dmgBonus(a.id) : 1) - (o.broken ? 0 : a.def * (typeof Res65 !== 'undefined' ? Res65.defK(a) : 1));   // v65：弱化時防禦下降
    dmg = Math.max(1, Math.round(dmg));
    a.hp = Math.max(0, a.hp - dmg);
    a.hit = 0.25;
    if (!Explore.headless) Explore.floaters.push({ x: Explore.addX(a) + U.rand(-6, 6), y: 112, text: dmg + '', color: crit ? '#ffa030' : '#ffffff', t: 0, big: crit });
    Explore.anim.lunge = { id, t: 0.25 };
    Explore.impact({ crit, dmg, ko: a.hp <= 0 });
    Explore.hitSpark(a, crit);
    return dmg;
  },
  addDown(a) {
    const r = Explore.run;
    r.kills++;
    G.stats.kills = (G.stats.kills || 0) + 1;
    a.dieT = EX_DIE_FADE;
    Explore.emit('ko', { add: true });
    Explore.lastFoes = r.battle;
    Explore.log(`${a.name}倒下了！`, 'good');
    const b = r.battle;
    if (b && b.boss && !Explore.liveAdds(b).length) Explore.log(`小兵都倒下了，${b.name}身邊已經沒有幫手。（受到的傷害 +${Math.round((EX_MINION.alone - 1) * 100)}%）`, 'boss');
    Explore.giveExp(a.exp);
    const got = [], dk = [], d = a.d, dropK = Explore.dropK(a, r);
    Explore.ingDrop(d, got, dk, 0.8, !r.arena, a.L);
    if (Math.random() < 0.2 * dropK) { const n = Math.round(U.randInt(Math.round(lvPow(a.L) * 2), Math.round(lvPow(a.L) * 4)) * (Explore.fx('money') || 1) * Mix211.val('greed', 1, r) * (1 + Gear211.out('coin', r))); Explore.gMoney(n); got.push(`${U.n(n)} 文`); dk.push('money'); }
    if ((a.tags.includes('stone') || a.tags.includes('machine')) && Math.random() < 0.35 * dropK) { const n = Math.round(U.randInt(1, 3) * (Explore.fx('stone') || 1)); Explore.gStone(n); got.push(`石材 +${n}`); dk.push('stone'); }
    if (typeof Soul !== 'undefined') { const n = Soul.drop(a, true); if (n) got.push(`魄 +${n}`); }   // v20
    if (got.length) Explore.log(`戰利品：${got.join('、')}`, 'loot');
    if (typeof Bestiary !== 'undefined') Bestiary.kill(a, dk);
  },
  // 受到的傷害：防禦、護體、戰法、護符、三人同行
  mitigate(dmg, b, tags) {
    const r = Explore.run, T = Explore.tactic();
    const nDef = Object.keys(b.defend).length;
    dmg *= 1 - (G.tactic === 'guard' ? 0.6 : 0.45) * nDef / r.party.length;   // 全隊防禦：-45%（堅守 -60%）
    if (b.guard) { const W = b.guardW || (typeof MSK42 !== 'undefined' && MSK42.GUARD ? MSK42.GUARD : [0.45, 0.4]); dmg *= (G.tactic === 'guard' ? W[1] : W[0]) * (b.guardK || 1); }
    dmg *= T.taken;
    dmg *= Math.min(r.buffs.ward || 1, Dish39.val('ward', 'ward', 1), Mix211.val('full', 1));   // v206：隨身菜的效果
    const ward = Explore.fx('ward');
    if (ward) for (const t of tags) if (ward[t]) { dmg *= ward[t]; break; }
    if (ward && ward.all) dmg *= ward.all;
    if (r.party.length > 2) dmg *= 1.15;   // 三人同行，挨打的機會也多
    if (r.arena) dmg *= Explore.fx('duelWard') || 1;   // v12：比武的被動
    return dmg;
  },
  addAttack(a) {
    const r = Explore.run, b = r.battle;
    b.actor = null;
    const wide = !!(a.sk42 && a.sk42.aoe);   // v200：群體招每個人各叫一次這裡，只該做一次的事在 battle-07 的 v42skill 那一層做
    const wk65 = typeof Res65 !== 'undefined' ? Res65.atkK(a, !wide) : 1;   // v65：弱化只到這一次出手
    if (a.stun) { a.stun = false; if (Explore.stunWary(a)) a.stunImm = b.round + ((typeof MSK42 !== 'undefined' && MSK42.STUN_IMM) || 2); Explore.log(a.eat206 ? Feed206.busy(a) : `${a.name}被定住了，動彈不得！`, 'good'); return; }
    if (!wide && typeof BOSS55 !== 'undefined' && BOSS55.act(a, b)) return;   // v122：頭目的小兵有時不出手，改幫頭目補血或助威
    const sk = a.sk42 || null;   // v42c：小兵也有招式
    const target = sk && sk.target ? sk.target : r.hp && typeof HP42 !== 'undefined' ? HP42.pick(r) : U.pick(r.party);
    const pw = wk65 * (sk && sk.mul ? sk.mul : 1) * U.rand(0.85, 1.15), guard = Explore.pdef() * 0.6;
    // 頭目的小兵只是來搗亂的：照頭目自己的普通攻擊算，一下是牠的 EX_MINION.share，最多 EX_MINION.top（作者 2026-12-23：不能超過王的五分之一）
    const dmg = Explore.hurtOf(target, b.boss && !r.arena ? Math.min(EX_MINION.top, EX_MINION.share * pw) * (b.atk - guard) : a.atk * pw - guard, b, a.tags);
    Explore.emit('enemyAtk', { add: true });
    if (Explore.dodged(target, false)) { a.lunge = 0.3; if (sk && sk.res) sk.res.push({ id: target, dodge: true }); else Explore.log(`${a.name}${sk ? sk.verb : '撲了上來'}，被${State.name(target)}側身閃開了！`, 'good'); return false; }
    r.pool -= dmg;
    Explore.impact({ foe: true, dmg });
    Explore.float(target, '-' + dmg, '#ff7050');
    Explore.anim.hurt = { id: target, t: 0.3 };
    a.lunge = 0.3;
    Explore.wardFlash(target, a.tags);
    if (sk && sk.res) { sk.res.push({ id: target, dmg }); if (typeof BOSS55 !== 'undefined') BOSS55.hit(a, b, target); return; }
    Explore.log(`${a.name}${sk ? sk.verb : '撲了上來'}，${State.name(target)}生命 -${dmg}${b.guard ? `（${b.guardName || '護體'}擋下大半）` : Object.keys(b.defend).length ? '（防禦減傷）' : ''}。`, 'hurt');
    if (typeof BOSS55 !== 'undefined') BOSS55.hit(a, b, target);   // v122：打中了，有的小兵會讓人中毒
  },
  // 同夥要不要站到帶頭的前面：頭目戰一直都是；帶頭的妖物寬到 100 格以上、會把同夥整隻擋住的（晶毒蠍后、熔晶巨像）也是（v248）
  addsFront() {
    const r = Explore.run, b = r && r.battle, en = r && !b ? r.encounter : null, f = b || (en ? { id: en.spec.id, elite: !!(en.opts && en.opts.elite) } : Explore.anim.enemyDie > 0 && Explore.anim.dying || Explore.lastFoes), d = f && ENEMIES[f.id];
    return !!d && !!((b ? b.boss : d.boss) || (!d.look && Explore.foeW(f.id, f.elite) >= 100));
  },
  // 同夥站在主將兩側
  addX(a) {
    const r = Explore.run, b = (r && r.battle) || Explore.lastFoes, boss = b && b.boss, front = Explore.addsFront();
    const xs = front ? [166, 294] : [184, 296];   // v57：頭目戰小兵改成一般大小，右邊那隻往內一點才不會被切到
    const slot = (a.slot || 0) % 2;
    let x = xs[slot];
    if (!a.id) return x;
    const w = Explore.addW(a.id, boss);
    // v59：頭目戰左邊那隻，左邊緣至少離隊伍最右邊的人 32（赤焰螭這種長身的才會往後退）
    if (front && slot === 0) x = Math.max(x, Explore.px(2) + 24 + 32 + w / 2);
    return Math.min(x, 318 - w / 2);   // v58：大隻的不要被畫面右邊切掉
  },
  // v57：小兵腳底的高度——頭目戰的小兵站在頭目前面一點
  addFoot(boss) { return boss || Explore.addsFront() ? 169 : 162; },
  // v57：小兵的大小（16 的倍數）。頭目變大後，頭目戰的小兵改成和一般妖物一樣大（原本是 2）
  // v58：一般妖物在戰場上的大小（畫面像素，偶數）。照造型定（SIZE58，見 v58mon.js），精英大一號，一般戰的同夥小一點
  //      當異種的時候特別大的寫在 SIZE58.elite（晶毒蠍后），跟著別的妖物一起出場要小一點的寫在 SIZE58.add（熔晶巨像），兩張表都在 art-12
  foeW(id, elite) { const f = (typeof SIZE58 !== 'undefined' && ((SIZE58.byId && SIZE58.byId[id]) || SIZE58[MonArt.formOf(id)])) || 48; return elite ? (SIZE58.elite && SIZE58.elite[id]) || Math.round(f * 1.22 / 2) * 2 : f; },
  // v246：這一隻是不是飄在半空。有腳、蹲在地上的造型（SIZE58.walk，寫在 art-10）就算歸在鬼怪、飛鳥那一類，也要踩在地上
  // v250：換成精緻畫法的（art-12 起，寫了 place 的），畫的時候寫 fly 的才是飄著的
  hover(id) { const d = ENEMIES[id], k = Ink248.D[id]; if (k && k.place) return !!k.fly; return !!d && ['bat', 'wisp', 'ghost', 'bird'].includes(d.spr) && !(SIZE58.walk && SIZE58.walk[MonArt.formOf(id)]); },
  // v248：畫在隊伍後面的那一層（BOSS57.back：司歲往兩邊飄的長斗篷，寬到隊伍站的地方）。跟著首領的身體走，登場、挨打、倒下都一起
  foeBack(g, b, en, dy, t) {
    if (!b && !en && End249.back(g)) return;
    const A = Explore.anim, id = b ? b.id : en ? en.spec.id : dy && A.enemyDie > 0 ? dy.id : null, fn = id && BOSS57.back && BOSS57.back[id], C = Entry87.cur, S = C && C.id === id && !C.done ? C.S : null;
    if (!fn || (S && !S.show)) return;
    const L = BOSS57.get(id), dg = A.foeDodge ? 1 - A.foeDodge / 0.34 : -1;
    let x = L.x + Math.round((A.enemyIn || 0) * 80);
    if (A.enemyLunge) x -= Math.round(Math.sin((1 - A.enemyLunge / 0.3) * Math.PI) * 22 * L.lunge);
    if (A.enemyHit) x += Math.round(Math.sin(A.enemyHit * 40) * 2);
    if (dg >= 0) x += Math.round(Math.sin(dg * Math.PI) * 15 * L.lunge);
    g.save();
    try {
      if (S) { g.globalAlpha = S.a == null ? 1 : S.a; x += S.dx || 0; }
      if (!b && !en) g.globalAlpha = A.enemyDie / EX_DIE_FADE;
      if (A.enemyHit && Math.floor(t * 30) % 2) g.globalAlpha = 0.4;
      fn(g, x, L.foot - L.w, t);
    } catch (e) { Dbg.err(e, 'foeBack'); } finally { g.restore(); }
  },
  addW(id, boss) { const f = (typeof SIZE58 !== 'undefined' && ((SIZE58.add && SIZE58.add[id]) || (SIZE58.byId && SIZE58.byId[id]) || SIZE58[MonArt.formOf(id)])) || 48; return Math.round(f * (boss ? 1 : 0.9) / 2) * 2; },
  drawAdds(g, b, en, t) {
    const list = b ? b.adds : en ? (en.spec.adds || []).map((m, i) => ({ id: m.id, slot: i })) : (Explore.lastFoes && Explore.lastFoes.adds ? Explore.lastFoes.adds.filter(a => a.dieT > 0) : []);
    if (!list || !list.length) return;
    const boss = b ? b.boss : false;
    for (const a of list) {
      if (a.hp != null && a.hp <= 0 && !(a.dieT > 0)) continue;
      if (a.fled) continue;
      const d = ENEMIES[a.id]; if (!d) continue;   // v246：不要看 ENEMY_SPR（舊的 16 格小圖）有沒有，那裡沒有猴、蛇、蠍、兔，採茶猴這幾隻當同夥時會整隻看不見
      const cm = PXFX148.coming(a); if (cm <= 0) continue;   // 剛被頭目叫出來：等召喚的畫面（art-07）演到一半才現身
      const w = Explore.addW(a.id, boss), cx = Explore.addX(a), ft = Explore.addFoot(boss);
      let x = cx - w / 2, y = ft - w;
      if (Explore.hover(a.id)) y -= 10 + Math.round(Math.sin(t * 3 + a.slot) * 3);
      x += Math.round((Explore.anim.enemyIn || 0) * 80);
      if (a.lunge) x -= Math.round(Math.sin((1 - a.lunge / 0.3) * Math.PI) * 18);
      if (a.hit) x += Math.round(Math.sin(a.hit * 40) * 2);
      if (!Explore.shadeless()) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(cx - w * 0.35, ft, w * 0.7, 3); }
      g.globalAlpha = a.hp != null && a.hp <= 0 ? Math.max(0, a.dieT / EX_DIE_FADE) : cm * (a.hit && Math.floor(t * 30) % 2 ? 0.4 : 1);
      Move191.who = a;   // v191：正在畫哪一隻（同一種妖物各動各的）
      { const sp = Explore.enemySprite(a.id, w / 2), q = MonArt.padRect ? MonArt.padRect(sp, Math.round(x), Math.round(y), w, w) : [Math.round(x), Math.round(y), w, w]; g.drawImage(sp, 0, 0, sp.width, sp.height, q[0], q[1], q[2], q[3]); }
      g.globalAlpha = 1;
      if (b && a.hp > 0) {
        const bw = Math.max(24, w * 0.7), bx = Math.round(cx - bw / 2), by = Math.round(y - 6);
        g.fillStyle = '#1a1010'; g.fillRect(bx - 1, by - 1, bw + 2, 4);
        g.fillStyle = '#4a1a1a'; g.fillRect(bx, by, bw, 2);
        g.fillStyle = '#e08050'; g.fillRect(bx, by, Math.round(bw * a.hp / a.hpMax), 2);
        if (typeof Res65 !== 'undefined') Res65.draw(g, a, bx + bw + 2, by - 3);   // v65
        if (a.stun) { g.fillStyle = '#ffe060'; g.fillRect(cx - 1, by - 5, 3, 3); }
        if (Explore.target(b) === a && !Explore.headless) { g.fillStyle = '#ffe060'; g.fillRect(cx - 2, by - 5 + Math.round(Math.sin(t * 6)), 5, 2); }
      }
    }
    Move191.who = null;
  },
};

// v11：成群出沒的機率（第 1 層多半落單，越深越常成群）
const MINE_RATS = { area: 'quarry', id: 'rat', L: 1, n: 2, must: 2 };   // 第一趟礦坑的第一場：哪裡、什麼、幾級、幾隻、第幾次搜索起一定遇到
const EX_GROUP_W = (fi) => fi <= 0 ? [[1, 65], [2, 28], [3, 7]] : fi <= 2 ? [[1, 50], [2, 35], [3, 15]] : [[1, 42], [2, 38], [3, 20]];
const EL_TWIN = { at: 0.72, p: { 2: 0.45, 3: 0.9 }, dmg: 0.92 };   // 異種剩幾成生命開始急：每回合多出手一次的機會（兩人隊、三人隊）、多出來那一下的傷害
const EX_CHASE = { k: 0.7, n: 2 };   // 乘勝追擊：追擊那一下是平常普通攻擊的幾成、一次出手最多追幾下
const EX_BREATH = 0.4;   // 打贏一般妖物、異種以後，補回失去生命的幾成
const EX_ADD = { hp: 0.5, atk: 0.5, def: 0.8, exp: 0.7 };      // 同夥（相對一般妖物）
// 熔岩甲殼：[甲殼完好時刀劍拳腳剩幾成, 敲碎甲殼的那一下剩幾成, 碎了幾回合後長回來]。個別頭目、周目另外給的寫在 battle-11 的 BOSS117.SHELL（開打時記在 b.shell）
const EX_SHELL = [0.3, 1, 3];
const EX_PLATE = [0.4];   // 偃甲：[銅甲完好時所有傷害剩幾成]，個別頭目、周目另外給的一樣寫在 BOSS117.SHELL
const EX_MINION = { share: 0.16, top: 0.2, hp: 0.17, atk: 0.165, def: 0.7, exp: 0.5, n: 2, bossHp: 1, alone: 1.22 };  // 頭目的小兵（n 隻；小兵全倒後頭目受到的傷害 ×alone）｜v122（2026-12-16 使用者決定）：小兵各帶一種小能力（BOSS55.AB，battle-08 v55boss）；生命試過 0.27 太難打，改回 0.17，攻擊 0.15→0.165

// 戰鬥後的特殊劇情（救出夥伴）
const EX_AFTER = {
  recruit_tie(next) { Explore.recruit('tie', next); if (typeof Forge !== 'undefined' && Forge.soonNote) Forge.soonNote(); },   // v126：加入以後畫面空下來，跳「冶煉」解鎖（inn-06 的 v111forge）
  recruit_xuan(next) { Explore.recruit('xuan', next); },
  qing_sword(next) {
    G.dungeon.flags.ev_c_qing_sword = true;   // 這一輪不會再遇到「劍冢」（dungeon.js 的 c_qing_sword）
    const c = G.companions.qing;
    if (c) c.attr.speed = Math.min(100, c.attr.speed + 3);
    const name = Explore.gCurio('sword');
    // 作者 2027-01-02：無名劍意身上沒有鑰匙，古墓深層的鑰匙只在玄骨劍將身上（KEY101.CARRIER）
    Explore.log(`劍意散去，一柄古劍落在蘇嵐腳邊。（蘇嵐身法 +30、獲得古玩「${name}」）`, 'up');
    Explore.say(Seen197.s([['qing', '……謝前輩賜教。'], ['narr', `蘇嵐的身法 +30，獲得古玩「${name}」。`]], 'qingsword'), next);
  },
};
Explore.recruit = function (id, next) {
  if (G.companions[id]) return next();
  State.addCompanion(G, id);
  Explore.log(`${COMPANIONS[id].name}加入了雲來客棧！`, 'up');
  Explore.say(Seen197.s(EX_RECRUIT[id], 'join:' + id), () => { if (!Explore.headless) UI.toast(`${COMPANIONS[id].name}加入了雲來客棧！`, 'good'); next(); });
};

// ============================================================
//  v12：技能特效（每個主動技能一種動畫；被動技能觸發時也有小特效）
//  Explore.cast(id, skill, targets) 由 memberAct 呼叫；targets：敵人物件或 'party'
// ============================================================
const VFX_LIFE = {
  slash: 0.55, cloud: 0.75, swords: 1.0, oneSword: 0.95, fire: 0.7, wokfire: 0.8, foxfire: 0.85, foxstorm: 0.95,
  thunder: 0.6, thunderstorm: 0.9, vine: 0.8, talisman: 0.75, gavel: 0.65, soup: 0.9, tea: 0.95, needleheal: 0.85,
  potion: 0.7, snack: 0.7, guard: 0.85, wok: 0.75, hammer: 0.65, meteor: 0.9, knife: 0.6, arrow: 0.5, arrowrain: 0.85,
  scimitar: 0.8, fist: 0.55, halberd: 0.7, needle: 0.55, steam: 0.8, stars: 0.95, starfall: 0.95, chain: 0.65,
  aura: 0.9, ward: 0.4,
};
const VFX_DEFAULT = { heal: 'soup', guard: 'guard', mag: 'fire', atk: 'slash' };
Object.assign(Explore, {
  sfx: [], sparks: [], castSeq: 0,
  // 戰鬥站位：第 i 個人貼圖的左邊 x（貼圖寬 24）。v59：整排往後退 20，跟妖物拉開一點距離（原本 46）
  PX0: 26,
  // cam：劇情的鏡頭（v195look，art-08 的 Nail212）。dx 整隊往左右移幾格、walk 正在走、pan 鏡頭正在轉、L 這一格的燈火（v212：鎮脈釘的另一頭有自己的燈，null 就用背景的）。每一格畫背景之前歸零
  //   who：自己走出隊伍的人（v246eqdown，art-11），{ 代號: { dx 離原位幾格、step 走到第幾步（null 站著）、sit 蹲多低（0～6）、left 面向左、up 踮高幾點 } }；沒有人走出去是 null
  cam: { dx: 0, walk: false, pan: false, L: null, who: null },
  px(i) { return Explore.PX0 + i * 30 + Explore.cam.dx; },
  memPos(id) { const r = Explore.run, i = Math.max(0, r ? r.party.indexOf(id) : 0); return { x: Explore.px(i) + 12, y: 148 }; },
  foePos(tg) {
    const r = Explore.run, b = r && (r.battle || Explore.lastFoes);
    if (b && tg === b) {
      const d = ENEMIES[b.id] || {};
      const L57 = !d.look && d.boss && typeof BOSS57 !== 'undefined' ? BOSS57.get(b.id) : null;   // v57
      if (L57) return { x: L57.cx, y: L57.cy, h: L57.h };
      const hh = d.look ? 54 : d.boss ? 80 : Explore.foeW(b.id, b.elite);
      return { x: 240, y: 166 - hh / 2, h: hh };
    }
    const w = tg && tg.id ? Explore.addW(tg.id, b && b.boss) : 48;
    return { x: Explore.addX(tg), y: Explore.addFoot(b && b.boss) - w / 2, h: w };
  },
  // 施放技能：排進特效佇列（同一回合依序錯開）＋頭上冒出招式名
  cast(id, s, targets, quiet) {
    if (Explore.headless || typeof document === 'undefined' || !Explore.run) return;
    const k = s.vfx || VFX_DEFAULT[s.type] || 'slash';
    const r = Explore.run;
    const memTgs = targets.filter(t => typeof t === 'string' && t !== 'party' && r.party.includes(t));
    const to = targets.filter(t => t !== 'party' && !(typeof t === 'string' && r.party.includes(t))).map(t => Explore.foePos(t));
    const party = memTgs.length ? memTgs.map(p => Explore.memPos(p)) : r.party.map(p => Explore.memPos(p));
    Explore.sfx.push({ k, t: 0, d: (Explore.castSeq++) * 0.22, life: VFX_LIFE[k] || 0.7, from: Explore.memPos(id), to, party, seed: Math.random() * 1000, fired: {} });
    if (Explore.sfx.length > 16) Explore.sfx.shift();
    if (!quiet && s.name) Explore.callout(id, s.name + '！');
  },
  callout(id, text, cls) {
    if (Explore.headless || typeof document === 'undefined' || !Explore.run) return;
    Explore.callA = Explore.callA || {};
    const A = Explore.callA[id] || (Explore.callA[id] = { mon: true });
    const p = Explore.memPos(id);
    A.x = p.x; A.y = 128; A.t = performance.now() + (Explore.castSeq - 1) * 220;
    Explore.speechQ = Explore.speechQ || [];
    Explore.speechQ.push({ m: A, text, pri: 2, cls: 'mon ' + (cls || 'skill') });
    if (Explore.speechQ.length > 6) Explore.speechQ.shift();
  },
  // 火花：前景粒子
  burst(x, y, n, colors, sp = 40, life = 0.5, g = 0, size = 1) {
    if (Explore.headless) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = sp * (0.4 + Math.random() * 0.8);
      Explore.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (g ? sp * 0.4 : 0), g, t: 0, life: life * (0.6 + Math.random() * 0.6), c: colors[i % colors.length], s: size });
    }
    if (Explore.sparks.length > 260) Explore.sparks.splice(0, Explore.sparks.length - 260);
  },
  // 普通攻擊與會心的命中火花
  hitSpark(tg, crit) {
    if (Explore.headless || !Explore.run) return;
    const p = Explore.foePos(tg);
    if (crit) { Explore.burst(p.x, p.y, 14, ['#ffe070', '#ff9020', '#ffffff'], 70, 0.45); Explore.sfx.push({ k: 'critstar', t: 0, d: 0, life: 0.35, to: [p], from: p, party: [], fired: {} }); }
    else Explore.burst(p.x, p.y, 5, ['#ffffff', '#ffe8b0'], 40, 0.25);
  },
  // 被動「護體／鎮邪」減傷時的藍色護盾
  wardFlash(id, tags) {
    if (Explore.headless || !Explore.run) return;
    const w = Explore.fx('ward');
    if (!w || !(w.all || (tags || []).some(t => w[t]))) return;
    const p = Explore.memPos(id);
    Explore.sfx.push({ k: 'ward', t: 0, d: 0, life: VFX_LIFE.ward, from: p, to: [], party: [p], fired: {} });
  },
  // 開戰時：比武／頭目戰會讓帶著戰鬥被動的人亮一下
  passiveAuras(b) {
    if (Explore.headless || !Explore.run || typeof document === 'undefined') return;
    const r = Explore.run;
    if (!r.arena && !b.boss) return;
    Explore.castSeq = 0;
    for (const id of r.party) {
      const ps = Skills.learned(id).filter(s => s.kind === 'passive' && s.fx && (s.fx.ward || s.fx.crit || (r.arena && (s.fx.duelDmg || s.fx.duelWard))));
      if (!ps.length) continue;
      const p = Explore.memPos(id);
      const col = ps.some(s => s.fx.duelDmg || s.fx.duelWard) && r.arena ? '#ff7040' : ps.some(s => s.fx.ward) ? '#70b8ff' : '#ffd060';
      Explore.sfx.push({ k: 'aura', t: 0, d: (Explore.castSeq++) * 0.25, life: VFX_LIFE.aura, from: p, to: [], party: [p], col, fired: {} });
      Explore.callout(id, ps.map(s => s.name).join('・'), 'passive');
    }
  },
  updateFx(dt) {
    for (const e of Explore.sfx) e.t += dt;
    Explore.sfx = Explore.sfx.filter(e => e.t < e.d + e.life);
    for (const p of Explore.sparks) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt; else { p.vx *= 0.92; p.vy *= 0.92; } }
    Explore.sparks = Explore.sparks.filter(p => p.t < p.life);
  },
  // v177：在原本的特效上加強，不另外畫圖。把這一格的特效再畫到一張小圖上，照它的形狀補深色描邊和白熱的芯；
  // 命中那一刻加震動，再用特效自己的顏色噴碎光
  _fxC: null,
  fxHit: {},   // 沒有登記在 fxImp 的招式，幾成的時候打中（只給加強用，不影響傷害數字跳出來的時間）
  fxEdge(g, live, imps) {
    if (typeof document === 'undefined' || (Explore.run && Explore.run.fast)) return;
    live = live.filter(([, e]) => !e.pix && (!e.from || e.from.x > 150 || (e.to || []).some((t) => t.x > 150)));   // 補血、護身的招照原本的畫，描邊會蓋到人臉；pix 是用小張像素圖畫的，圖裡已經有邊
    if (!live.length) return;
    const W = 320, H = 180;
    let C = Explore._fxC;
    if (!C) {
      const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
      const c = mk(), o = mk(), x = c.getContext('2d', { willReadFrequently: true }), y = o.getContext('2d');
      C = Explore._fxC = { x, o, y, im: y.createImageData(W, H), body: new Uint8Array(W * H), lo: new Int16Array(H), hi: new Int16Array(H) };
    }
    const x = C.x, sp = Explore.sparks, n0 = sp.length, sh = Explore.shake;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H);
    try { for (const [f, e, p] of live) { x.save(); try { Hard201.run(x, f, e, p); } finally { x.restore(); } } }   // 音效、火花都只發一次，剛才已經發過
    catch (err) { Dbg.err(err, 'fxEdge'); return; }
    finally { if (Explore.sparks === sp) sp.length = Math.min(sp.length, n0); Explore.shake = sh; }
    const s = x.getImageData(0, 0, W, H).data, A = new Int32Array(s.buffer), D = C.im.data, B = C.body, lo = C.lo, hi = C.hi;
    let r = 0, gg = 0, b = 0, n = 0, y0 = H, y1 = -1;   // y0～y1：有特效的那幾排；lo、hi：每一排從哪裡到哪裡，外面不用算
    D.fill(0);
    B.fill(0);
    // 放招的時候每一格都要看五萬多個點，所以一次讀一個整數（最高的 8 位是透明度），沒畫到的點比一次就跳過
    for (let j = 0, i = 0; j < H; j++) {
      lo[j] = W; hi[j] = -1;
      for (let u = 0; u < W; u++, i++) {
        const c = A[i];
        if (c >>> 24 < 150) continue;
        const cr = c & 255, cg = c >> 8 & 255, cb = c >> 16 & 255, m = Math.max(cr, cg, cb);
        if (m < 150) continue;
        const l = Math.min(cr, cg, cb);
        B[i] = m >= 235 && m - l >= 60 ? 2 : 1;
        if (hi[j] < 0) lo[j] = u;
        hi[j] = u;
        if (l < 190) { r += cr; gg += cg; b += cb; n++; }
      }
      if (hi[j] >= 0) { if (j < y0) y0 = j; y1 = j; }
    }
    for (let j = Math.max(2, y0 - 1), je = Math.min(H - 3, y1 + 1); j <= je; j++) for (let i = Math.max(2, Math.min(lo[j - 1], lo[j] - 1, lo[j + 1])), ie = Math.min(W - 3, Math.max(hi[j - 1], hi[j] + 1, hi[j + 1])); i <= ie; i++) {
      const q = j * W + i, k = q * 4;
      if (B[q]) {
        // 白芯只加在細長的光束、火舌、刀光中間；大塊的東西（鐘、鏡子、月亮）留著原本的明暗
        if (B[q] === 2 && B[q - 2] && B[q + 2] && B[q - W * 2] && B[q + W * 2] && !(i > 8 && i < W - 9 && j > 8 && j < H - 9 && B[q - 8] && B[q + 8] && B[q - W * 8] && B[q + W * 8])) { const warm = s[k] >= s[k + 1] && s[k + 1] >= s[k + 2] * 0.9; D[k] = 255; D[k + 1] = warm ? 240 : 255; D[k + 2] = warm ? 150 : 255; D[k + 3] = 140; }   // v246：火、金這種暖色的芯是淺黃，原本補白會變成粉紅
        continue;
      }
      if (!(B[q - 1] || B[q + 1] || B[q - W] || B[q + W])) continue;
      for (let e = 0; e < 4; e++) {
        const v = q + (e === 0 ? -1 : e === 1 ? 1 : e === 2 ? -W : W);
        if (!B[v] || !!B[v - 1] + !!B[v + 1] + !!B[v - W] + !!B[v + W] < 2) continue;   // 單一個小點不描邊
        D[k] = s[v * 4] * 0.2; D[k + 1] = s[v * 4 + 1] * 0.14; D[k + 2] = s[v * 4 + 2] * 0.24 + 8; D[k + 3] = 215; break;
      }
    }
    if (y1 >= y0) { C.y.putImageData(C.im, 0, 0); g.globalAlpha = 1; g.drawImage(C.o, 0, 0); }
    for (const [, e, p] of live) {
      const at = imps[e.k];
      if (at == null || p < at || (e.fired && e.fired._v177) || !(e.to || []).length || !e.fired) continue;
      e.fired._v177 = true;
      const c = n ? '#' + [r, gg, b].map((v) => Math.round(v / n).toString(16).padStart(2, '0')).join('') : '#ffe8b0';
      Explore.shake = Math.max(Explore.shake || 0, 0.32);
      for (const t of e.to) { Explore.burst(t.x, t.y, 12, [c, '#ffffff', c], 125, 0.5, 90, 2); Explore.burst(t.x, 164, 7, [c, '#ffffff'], 80, 0.4, 160, 2); }
    }
  },
  drawFx(g, T) {
    if (!Explore.sfx.length && !Explore.sparks.length) return;
    let flash = 0, dark = 0, dim = 0;
    const live = [], imps = Object.assign({}, Explore.fxHit, Explore.fxImp);
    for (const e of Explore.sfx) {   // v177：招式放到命中前後，場景先暗一點，招式才亮
      if (e.t < e.d || !(e.k in imps) && e.k !== 'm39') continue;
      const p = Math.min(1, (e.t - e.d) / e.life), foe = e.k !== 'm39' && (e.to || []).length;
      dim = Math.max(dim, (foe ? 0.34 : 0.16) * Math.min(1, p * 6, (1 - p) * 4));
    }
    if (dim > 0.01) { g.globalAlpha = dim; g.fillStyle = '#04030c'; g.fillRect(0, 0, 320, 180); g.globalAlpha = 1; }
    for (const e of Explore.sfx) {
      if (e.t < e.d) continue;
      const p = Math.min(1, (e.t - e.d) / e.life);
      const f = VFX[e.k];
      if (!f) continue;
      g.save();
      const o = Hard201.run(g, f, e, p) || {};   // v201：平滑的線條和旋轉改成對齊格子（art-09）
      g.restore();
      flash = Math.max(flash, o.flash || 0); dark = Math.max(dark, o.dark || 0);
      live.push([f, e, p]);
    }
    g.globalAlpha = 1;
    if (live.length) Explore.fxEdge(g, live, imps);
    if (dark) { g.fillStyle = `rgba(0,0,10,${dark})`; g.fillRect(0, 0, 320, 180); }
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const s of Explore.sparks) {
      g.globalAlpha = Math.max(0, 1 - s.t / s.life);
      g.fillStyle = s.c; g.fillRect(Math.round(s.x), Math.round(s.y), s.s, s.s);
    }
    g.restore();
    // v172（2026-12-21）：普通招的閃光原本跟大招差不多白，整個畫面一直被洗白，像素圖看不清楚。改成弱的更弱、強的留著（0.3→0.15、0.5→0.33、0.8→0.7），上限 0.72
    if (flash) { g.fillStyle = `rgba(255,255,240,${Math.min(0.72, Math.pow(Math.min(1, flash), 1.6)).toFixed(3)})`; g.fillRect(0, 0, 320, 180); }
    g.globalAlpha = 1;
  },
});

// —— 繪圖小工具（v148：統一純像素無反鋸齒原語，跟 320×180 像素戰場一致） ——
const FX = {
  disc(g, cx, cy, rx, ry, c, a = 1) {
    if (a <= 0.004 || rx < 0.4 || ry < 0.4) return;
    cx = Math.round(cx); cy = Math.round(cy);
    const R = Math.max(1, Math.round(rx)), H = Math.max(1, Math.round(ry));
    g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = c;
    for (let dy = -H; dy <= H; dy++) {
      const k = 1 - (dy * dy) / (H * H + 0.25);
      if (k <= 0) continue;
      const w = Math.max(1, Math.round(R * Math.sqrt(k)));
      g.fillRect(cx - w, cy + dy, w * 2 + 1, 1);
    }
  },
  line(g, x1, y1, x2, y2, w, c, a = 1) {
    if (a <= 0.004) return;
    x1 = Math.round(x1); y1 = Math.round(y1); x2 = Math.round(x2); y2 = Math.round(y2);
    const s = Math.max(1, Math.min(28, Math.round(w || 1))), off = Math.floor(s / 2);
    g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = c;
    const dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1);
    if (dx === 0 && dy === 0) { g.fillRect(x1 - off, y1 - off, s, s); return; }
    const sx = x1 < x2 ? 1 : -1, sy = y1 < y2 ? 1 : -1;
    let err = dx - dy, lim = Math.min(480, dx + dy + 2), step = s >= 4 ? Math.max(1, Math.floor(s / 2)) : 1, cnt = 0;
    while (lim-- > 0) {
      if (cnt % step === 0 || (x1 === x2 && y1 === y2)) g.fillRect(x1 - off, y1 - off, s, s);
      if (x1 === x2 && y1 === y2) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x1 += sx; }
      if (e2 < dx) { err += dx; y1 += sy; }
      cnt++;
    }
  },
  glow(g, x, y, r, c, a = 0.5) {
    if (a <= 0.004 || r < 1) return;
    g.save();
    try {
      g.globalCompositeOperation = 'lighter';
      const layers = r >= 12 ? 3 : 2;
      for (let i = 0; i < layers; i++) {
        const rr = r * (1 - i / (layers + 0.5));
        FX.disc(g, x, y, rr, rr, c, a * (0.22 + i * 0.14));
      }
    } finally { g.restore(); }
  },
  ring(g, x, y, r, w, c, a = 1, sy = 1) {
    if (a <= 0.004 || r < 0.8) return;
    const rx = Math.max(1, r), ry = Math.max(0.8, r * (sy == null ? 1 : sy));
    const s = Math.max(1, Math.min(6, Math.round(w || 1))), off = Math.floor(s / 2);
    const steps = Math.max(16, Math.min(180, Math.round(Math.max(rx, ry) * 5.2)));
    g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = c;
    let lx = 1e9, ly = 1e9;
    for (let i = 0; i < steps; i++) {
      const an = (i / steps) * 6.283185;
      const px = Math.round(x + Math.cos(an) * rx), py = Math.round(y + Math.sin(an) * ry);
      if (px !== lx || py !== ly) { g.fillRect(px - off, py - off, s, s); lx = px; ly = py; }
    }
  },
  star(g, x, y, r, c, a = 1, n = 4) {
    if (a <= 0.004 || r < 0.8) return;
    x = Math.round(x); y = Math.round(y);
    const R = Math.max(1, Math.round(r)), cr = Math.max(1, Math.round(R * 0.34));
    g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = c;
    if (n <= 4) {
      g.fillRect(x - R, y, R * 2 + 1, 1);
      g.fillRect(x, y - R, 1, R * 2 + 1);
      for (let dy = -cr; dy <= cr; dy++) { const sp = cr - Math.abs(dy); g.fillRect(x - sp, y + dy, sp * 2 + 1, 1); }
    } else {
      for (let i = 0; i < n; i++) {
        const an = i * Math.PI * 2 / n - Math.PI / 2;
        FX.line(g, x, y, x + Math.cos(an) * R, y + Math.sin(an) * R, 1, c, a);
      }
      FX.disc(g, x, y, cr, cr, c, a);
    }
  },
  // 水面的起伏：三道快慢不同的波疊在一起，浪尖窄、浪谷寬（回傳大約 -1～1）
  sea(x, t) {
    const v = Math.sin(x * 0.052 - t * 1.5) * 0.5 + Math.sin(x * 0.11 - t * 2.3 + 1.3) * 0.3 + Math.sin(x * 0.027 + t * 0.7 + 4) * 0.35;
    return v > 0 ? v * v * 1.1 + v * 0.35 : v * 0.7;
  },
  // 一道往前走的浪：先從低低的湧浪立起來，浪尖往前捲、拍下去，碎成白沫往前衝，最後退掉
  //   q 進度 0～1、x 浪尖的位置、H 最高多高、dir 往哪邊走、gy 地面、L 浪背多長、c [深, 中, 淺]、a 透明度、t 時間、brk [開始捲, 拍下, 碎完]
  surf(g, o) {
    const q = o.q, D = o.dir || -1, gy = o.gy || 167, t = o.t || 0, [c0, c1, c2] = o.c, B = o.brk || [0.2, 0.5, 0.72], s0 = o.s || 0;
    const ease = (v) => v * v * (3 - 2 * v), h1 = (n) => { const v = Math.sin((n + s0) * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
    const b = ease(FX.seg(q, B[0], B[1])), f = ease(FX.seg(q, B[1], B[2])), out = FX.seg(q, 0.82, 1);
    const H = o.H * (0.3 + 0.7 * ease(FX.seg(q, 0, B[1] * 0.8))) * (1 - 0.52 * f) * (1 - ease(out)), a = (o.a == null ? 1 : o.a) * Math.min(1, q * 9) * (1 - 0.6 * out);
    if (H < 1.5 || a <= 0.01) return;
    const L = (o.L || o.H * 1.25 + 14) * 1.15, F = o.H * (0.95 - 0.35 * b) + 6 + f * o.H * 0.3, X = o.x, small = o.H < 26, st = small ? 1 : 2;
    const put = (u, yTop, h, c, al, w) => { h = Math.round(h); if (h < 1 || al <= 0.01) return; const x = Math.round((X + D * u) / st) * st; if (x < -4 || x > 322) return; g.globalAlpha = Math.min(1, al); g.fillStyle = c; g.fillRect(x, Math.round(yTop), w || st, h); };
    // 浪身：水留在原地上下動，是形狀在往前走，所以水紋跟著世界座標走，不跟著浪走
    for (let u = -L; u <= F; u += st) {
      const wx = Math.round((X + D * u) / st) * st, v = u < 0 ? -u / L : u / F;
      let k = u < 0 ? Math.pow(1 - Math.pow(v, 1.55), 1.7) : Math.pow(1 - v, 1.35 + 2.1 * b * (1 - f));
      if (u < 0) k += 0.1 * Math.sin(wx * 0.11 + t * 2.2) * v * (1 - v) * 4;                 // 浪背後面跟著的小浪
      if (f > 0) k += f * 0.13 * (Math.abs(Math.sin(u * 3.4 / o.H - t * 5)) + Math.abs(Math.sin(u * 6.1 / o.H + t * 6.5)) - 1) * (1 - v);   // 碎掉以後的翻騰
      const h = H * Math.max(0, k); if (h < 1) continue;
      const y = gy - h, deep = h * (0.42 + 0.1 * Math.sin(wx * 0.07 + t * 1.7));
      put(u, y, h, c0, 0.55 * a); put(u, y, h - deep, c1, 0.6 * a);
      if (h > 7) put(u, y, h * (0.16 + 0.16 * b), c2, 0.3 * a * (1 - v * 0.7));               // 浪頂薄，透光
      const r = h1(wx * 0.37);
      if (u > 0 && h > 9 && r > 0.45) { const m = (t * (1.1 + r) + r * 7) % 1; put(u, gy - h * (0.1 + 0.8 * m), Math.max(2, h * 0.12), c2, 0.5 * a * Math.sin(m * Math.PI)); }   // 浪面的水往上吸
      else if (u < -4 && h > 6 && r > 0.72) put(u, gy - h * (0.25 + 0.6 * h1(wx * 0.91)), 1, c2, 0.55 * a, st * 2);   // 浪背上的泡沫線
      const near = 1 - Math.abs(u) / (small ? 9 : u > 0 && f < 0.5 ? 9 : 26), foam = near + 0.5 * Math.sin(u * 0.27 + t * 3) + 0.35 * Math.sin(u * 0.63 - t * 4.1) - 0.35 + b * 0.35 + f * 0.8;
      if (foam > 0.1) { put(u, y - (f > 0.3 ? 1 : 0), Math.min(h, 1 + foam * (small ? 1.6 : 3.2) + f * H * 0.16), c2, 0.8 * a); put(u, y, 1 + (foam > 0.8 && !small ? 1 : 0), '#ffffff', 0.92 * a); }
    }
    // 捲起來的浪頭：從浪尖往前拋出去，沿著弧線落下
    const R = H * (0.34 + 0.08 * f), lip = b * (1 - f);
    if (lip > 0.06 && H > 5) {
      const TH = 2.75 * b, n = Math.max(8, Math.round(R * 5 / st)), top = gy - H + H * 0.5 * f, pu = (w) => R * 1.28 * Math.sin(w) + R * 0.1 * w, py = (w) => top + R * 1.12 * (1 - Math.cos(w));
      const faceY = (u) => gy - H * Math.pow(Math.max(0, 1 - Math.max(0, u) / F), 1.35 + 2.1 * b * (1 - f)), A = a * Math.min(1, lip * 1.6);
      // 浪頭底下的暗處（浪管）
      for (let u = 0; u <= pu(Math.min(TH, 1.5)); u += st) { const w = Math.asin(Math.min(1, u / (R * 1.4))), y = py(w); put(u, y, Math.min(faceY(u), py(Math.PI - w)) - y, c0, 0.62 * A); }
      for (let i = 0; i <= n; i++) {
        const w = i / n * TH, u = pu(w), y = py(w), th = Math.max(st, H * FX.lerp(0.23, 0.07, w / 2.75)); if (y + th > gy) break;
        put(u, y, th, c1, 0.85 * A, st + 1); put(u, y, th * 0.6, c2, 0.85 * A, st + 1); put(u, y - (w > 1 ? 1 : 0), Math.max(1, th * 0.3), '#ffffff', 0.95 * A, st + (w > 1.2 && !small ? 1 : 0));
        if (!small && i % 3 === 0 && w > 0.9) put(u + 1 + 3 * h1(i * 3.1 + Math.floor(t * 12)), y + 3 * h1(i * 1.3 + Math.floor(t * 12)), 2, '#ffffff', 0.75 * A);   // 浪尖碎開的邊
      }
      // 浪尖甩出去的水珠
      const m = small ? 5 : 16;
      for (let i = 0; i < m; i++) {
        const z = (t * (1.5 + h1(i) * 0.9) + h1(i * 2.7)) % 1, w0 = TH * (0.3 + 0.5 * h1(i * 5.3)), u = pu(w0) + z * H * (0.12 + 0.3 * h1(i * 1.9)), y = py(w0) - H * 0.22 * h1(i * 4.1) * Math.sin(z * Math.PI) + z * z * H * 0.5;
        if (y < gy) put(u, y, i % 3 ? st : st + 1, i % 2 ? '#ffffff' : c2, (1 - z) * 0.85 * A);
      }
    }
    // 拍下去以後：前緣一團團白沫翻滾、往上噴
    if (f > 0.02) {
      const m = small ? 6 : 24;
      for (let i = 0; i < m; i++) {
        const u = F * (1.02 - 1.25 * h1(i * 1.7)), y = gy - H * (0.12 + 0.55 * h1(i * 2.9)) * (0.65 + 0.35 * Math.sin(t * (7 + h1(i) * 5) + i * 2)), rr = Math.max(1, H * (0.03 + 0.05 * h1(i * 3.7)));
        for (let j = 0; j < 4; j++) { const s1 = Math.max(st, Math.round(rr * (0.5 + 0.7 * h1(i * 9 + j)))); put(u + (h1(i * 4 + j) - 0.5) * rr * 3.4, y + (h1(i * 6 + j * 3) - 0.5) * rr * 1.8, s1, (i + j) % 3 ? c2 : '#ffffff', 0.85 * f * a, s1 + 1); }   // 一小叢一小叢的白沫
        const z = (t * (1.3 + h1(i * 7)) + h1(i * 6.1)) % 1; put(u + z * H * 0.25, gy - H * 0.3 - Math.sin(z * Math.PI) * H * (0.35 + 0.6 * h1(i * 8.3)), st, '#ffffff', (1 - z) * f * a);
      }
    }
    // 走過的地上留一層水和泡沫，慢慢往回退
    for (let i = 0; i < (small ? 8 : 22); i++) {
      const u = -L * (0.45 + 0.9 * h1(i * 2.3)) - out * 12, w = 2 + Math.round(h1(i * 5.9) * (small ? 3 : 7));
      put(u, gy - 1 + (i % 3), 1, i % 3 ? c2 : '#ffffff', 0.6 * a * FX.seg(q, 0.15, 0.4), w);
    }
  },
  lerp(a, b, t) { return a + (b - a) * t; },
  seg(p, a, b) { return Math.max(0, Math.min(1, (p - a) / (b - a))); },
  once(e, key, fn) { if (!e.fired[key]) { e.fired[key] = true; fn(); } },
  // 從施放者飛向目標的彈道（中段微微上拋）
  fly(e, tgt, q) { return { x: FX.lerp(e.from.x, tgt.x, q), y: FX.lerp(e.from.y - 6, tgt.y, q) - Math.sin(q * Math.PI) * 18 }; },
  heal(g, e, p, cols, cross = true) {
    for (const m of e.party) {
      FX.once(e, 'h' + m.x, () => { for (let i = 0; i < 10; i++) Explore.sparks.push({ x: m.x + U.rand(-10, 10), y: m.y + U.rand(-4, 14), vx: U.rand(-4, 4), vy: U.rand(-34, -18), g: 0, t: 0, life: U.rand(0.5, 0.9), c: cols[i % cols.length], s: 1 }); });
      FX.glow(g, m.x, m.y, 14 * (1 - p * 0.5), cols[0], 0.5 * (1 - p));
      if (cross) for (let j = 0; j < 3; j++) {
        const q = FX.seg(p, j * 0.18, j * 0.18 + 0.6); if (q <= 0 || q >= 1) continue;
        const x = m.x - 8 + j * 8, y = m.y - 4 - q * 22;
        g.globalAlpha = 1 - q; g.fillStyle = cols[1] || '#ffffff'; g.fillRect(Math.round(x) - 1, Math.round(y) - 3, 3, 7); g.fillRect(Math.round(x) - 3, Math.round(y) - 1, 7, 3);
      }
    }
  },
  steam(g, x, y, p, c = '#ffffff', n = 3) {
    for (let j = 0; j < n; j++) {
      const q = FX.seg(p, j * 0.12, 1); if (q <= 0) continue;
      g.globalAlpha = 0.55 * (1 - q); g.fillStyle = c;
      for (let k = 0; k <= 10; k++) {
        const yy = Math.round(y - k * 2.2 - q * 10), xx = Math.round(x - 6 + j * 6 + Math.sin(k * 0.8 + q * 6 + j) * 2.5);
        g.fillRect(xx, yy, k < 7 ? 2 : 1, 2);
      }
    }
  },
};

const VFX = {
  // —— 劍與刀 ——
  slash(g, e, p) {
    for (const t of e.to) for (let k = 0; k < 3; k++) {
      const q = FX.seg(p, k * 0.14, k * 0.14 + 0.5); if (q <= 0 || q >= 1) continue;
      const an = [-0.7, 0.55, -0.15][k], L = 20, w = FX.lerp(-L, L, Math.min(1, q * 2.2));
      const c = Math.cos(an), s = Math.sin(an);
      FX.line(g, t.x - c * L, t.y - s * L, t.x + c * w, t.y + s * w, 5 * (1 - q) + 1, '#60d0ff', 0.45 * (1 - q));
      FX.line(g, t.x - c * L, t.y - s * L, t.x + c * w, t.y + s * w, 2 * (1 - q) + 0.5, '#f0ffff', 1 - q);
      FX.once(e, 's' + k + t.x, () => Explore.burst(t.x, t.y, 6, ['#c0f0ff', '#ffffff'], 55, 0.35));
    }
  },
  cloud(g, e, p) {
    for (const t of e.to) {
      const q = Math.min(1, p * 1.7), a0 = -2.5, a1 = a0 + 3.8 * q, R = 20;
      g.globalAlpha = 1 - FX.seg(p, 0.6, 1);
      g.strokeStyle = '#80e0ff'; g.lineWidth = 5; g.beginPath(); g.arc(t.x - 4, t.y, R, a0, a1); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.beginPath(); g.arc(t.x - 4, t.y, R, a0, a1); g.stroke();
      for (let j = 0; j < 5; j++) { const an = a0 + (a1 - a0) * j / 4; const cx = t.x - 4 + Math.cos(an) * R, cy = t.y + Math.sin(an) * R; FX.glow(g, cx, cy, 5, '#d8f4ff', 0.4 * (1 - p)); }
      FX.once(e, 'c' + t.x, () => Explore.burst(t.x, t.y, 10, ['#e0f8ff', '#80d8ff'], 60, 0.5));
    }
  },
  swords(g, e, p) {
    // 施放者身上的劍氣
    if (p < 0.35) FX.ring(g, e.from.x, e.from.y, 6 + p * 40, 2, '#ffe080', 1 - p / 0.35, 0.5);
    e.to.forEach((t, ti) => {
      for (let j = 0; j < 8; j++) {
        const st = 0.08 + j * 0.055 + ti * 0.05, q = FX.seg(p, st, st + 0.22);
        if (q <= 0) continue;
        const ox = ((Math.sin(e.seed + j * 12.9898 + ti) * 43758.5453) % 1) * 28 - 14;
        const x = Math.round(t.x + ox), y = Math.round(FX.lerp(-14, t.y + 6 - (j % 3) * 4, q));
        const a = q >= 1 ? Math.max(0, 1 - FX.seg(p, st + 0.22, st + 0.5)) : 1;
        if (q < 1) FX.line(g, x, y - 40, x, y - 12, 2, '#80d8ff', 0.35);
        g.globalAlpha = a;
        g.fillStyle = '#f4ffff'; g.fillRect(x, y - 12, 1, 12);
        g.fillStyle = '#a0b8c8'; g.fillRect(x + 1, y - 12, 1, 11);
        g.fillStyle = '#e0b040'; g.fillRect(x - 2, y - 13, 5, 1);
        g.fillStyle = '#6a3a20'; g.fillRect(x, y - 16, 1, 3);
        if (q >= 1) FX.once(e, 'w' + ti + j, () => Explore.burst(x, y, 4, ['#ffffff', '#a0e8ff', '#ffe080'], 45, 0.3));
      }
    });
    if (p > 0.3 && p < 0.38) return { flash: 0.12 };
  },
  oneSword(g, e, p) {
    const t = e.to[0] || e.from;
    const dark = p < 0.35 ? 0.55 * p / 0.35 : 0.55 * (1 - FX.seg(p, 0.55, 0.9));
    if (p < 0.4) FX.glow(g, e.from.x, e.from.y - 4, 10 + p * 20, '#ffffff', 0.6);
    const q = FX.seg(p, 0.38, 0.55);
    if (q > 0) {
      const a = 1 - FX.seg(p, 0.55, 0.85);
      FX.line(g, 0, t.y - 2, 320 * Math.min(1, q * 1.4), t.y + 2, 5 * a + 0.5, '#b0e8ff', 0.5 * a);
      FX.line(g, 0, t.y - 2, 320 * Math.min(1, q * 1.4), t.y + 2, 1.5, '#ffffff', a);
      FX.once(e, 'cut', () => { Explore.burst(t.x, t.y, 24, ['#ffffff', '#c0f0ff', '#ffe8a0'], 90, 0.6); Explore.shake = Math.max(Explore.shake, 0.35); });
    }
    return { dark, flash: p > 0.45 && p < 0.52 ? 0.35 : 0 };
  },
  knife(g, e, p) {
    for (const t of e.to) for (let k = 0; k < 4; k++) {
      const q = FX.seg(p, k * 0.1, k * 0.1 + 0.3); if (q <= 0 || q >= 1) continue;
      const cx = t.x + [-6, 6, -3, 4][k], cy = t.y + [-5, 3, 6, -2][k], L = 9;
      FX.line(g, cx - L, cy - L, cx + L, cy + L, 2.5 * (1 - q) + 0.5, '#ffe070', 1 - q);
      FX.line(g, cx + L, cy - L, cx - L, cy + L, 2.5 * (1 - q) + 0.5, '#fff8d0', 1 - q);
      FX.once(e, 'k' + k + t.x, () => Explore.burst(cx, cy, 4, ['#ffe070', '#ffffff'], 40, 0.25));
    }
  },
  scimitar(g, e, p) {
    const ys = e.to.length ? e.to.reduce((s, t) => s + t.y, 0) / e.to.length : e.from.y;
    const q = FX.seg(p, 0, 0.75), x = FX.lerp(e.from.x, 318, q), y = FX.lerp(e.from.y - 4, ys, Math.min(1, q * 2));
    const rot = p * 30;
    g.globalAlpha = 1 - FX.seg(p, 0.75, 1);
    g.strokeStyle = '#e8eef8'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 9, rot, rot + 2.4); g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, 9, rot + 3.1, rot + 5.5); g.stroke();
    FX.glow(g, x, y, 10, '#c0d8ff', 0.35);
    for (const t of e.to) if (Math.abs(x - t.x) < 8) FX.once(e, 'p' + t.x, () => Explore.burst(t.x, t.y, 8, ['#ffffff', '#c8d8ff'], 60, 0.35));
  },
  halberd(g, e, p) {
    for (const t of e.to) {
      const q = Math.min(1, p * 2.2), a0 = -2.8, a1 = a0 + 3.6 * q, R = 30;
      const a = 1 - FX.seg(p, 0.5, 1);
      g.globalAlpha = a; g.strokeStyle = '#ff3a20'; g.lineWidth = 7; g.beginPath(); g.arc(t.x - 12, t.y + 6, R, a0, a1); g.stroke();
      g.strokeStyle = '#ffd0a0'; g.lineWidth = 2; g.beginPath(); g.arc(t.x - 12, t.y + 6, R, a0, a1); g.stroke();
      if (q >= 1) FX.once(e, 'h' + t.x, () => { Explore.burst(t.x, t.y, 16, ['#ff4020', '#ffb060', '#ffffff'], 80, 0.5); Explore.shake = Math.max(Explore.shake, 0.3); });
    }
  },
  fist(g, e, p) {
    for (const t of e.to) {
      // 衝刺的速度線
      if (p < 0.3) for (let j = 0; j < 4; j++) FX.line(g, e.from.x + 10, e.from.y - 8 + j * 5, FX.lerp(e.from.x + 10, t.x - 10, p / 0.3), e.from.y - 8 + j * 5, 1, '#ffffff', 0.5);
      const q = FX.seg(p, 0.2, 0.75);
      if (q > 0) {
        FX.star(g, t.x, t.y, 6 + q * 18, '#fff4c0', 1 - q, 8);
        FX.star(g, t.x, t.y, 3 + q * 10, '#ffffff', 1 - q, 8);
        FX.ring(g, t.x, t.y, 4 + q * 26, 2, '#ffd060', 1 - q);
        FX.once(e, 'f' + t.x, () => { Explore.burst(t.x, t.y, 12, ['#ffffff', '#ffd060', '#ff9040'], 70, 0.4); Explore.shake = Math.max(Explore.shake, 0.28); });
      }
    }
  },
  chain(g, e, p) {
    for (const t of e.to) {
      const q = FX.seg(p, 0, 0.35);
      const x2 = FX.lerp(e.from.x + 8, t.x, q), y2 = FX.lerp(e.from.y - 6, t.y, q);
      const a = 1 - FX.seg(p, 0.6, 1);
      for (let k = 0; k <= 8; k++) { const x = FX.lerp(e.from.x + 8, x2, k / 8), y = FX.lerp(e.from.y - 6, y2, k / 8); g.globalAlpha = a; g.fillStyle = k % 2 ? '#8a8a96' : '#d0d0dc'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 2); }
      if (q >= 1) {
        for (let k = 0; k < 3; k++) FX.ring(g, t.x, t.y + 2 + (k - 1) * 5, 8, 1.5, '#c8c8d8', a, 0.35);
        FX.once(e, 'l' + t.x, () => Explore.burst(t.x, t.y, 6, ['#ffffff', '#c8c8d8'], 40, 0.3));
      }
    }
  },
  // —— 術法 ——
  fire(g, e, p, n = 1, cols = ['#ff7020', '#ffd040', '#ffffff']) {
    for (const t of e.to) for (let j = 0; j < n; j++) {
      const st = j * 0.1, q = FX.seg(p, st, st + 0.45);
      if (q > 0 && q < 1) {
        const pt = FX.fly(e, { x: t.x, y: t.y + (j - (n - 1) / 2) * 6 }, q);
        FX.glow(g, pt.x, pt.y, 7, cols[0], 0.8); FX.glow(g, pt.x, pt.y, 4, cols[1], 0.9);
        g.globalAlpha = 1; g.fillStyle = cols[2]; g.fillRect(Math.round(pt.x) - 1, Math.round(pt.y) - 1, 2, 2);
        if (Math.random() < 0.6) Explore.sparks.push({ x: pt.x, y: pt.y, vx: U.rand(-10, 10), vy: U.rand(-10, 4), g: 0, t: 0, life: 0.35, c: cols[Math.floor(Math.random() * 2)], s: 1 });
      }
      if (q >= 1) {
        const r = FX.seg(p, st + 0.45, st + 0.85);
        FX.ring(g, t.x, t.y, 4 + r * 20, 3 * (1 - r) + 0.5, cols[0], 1 - r);
        FX.glow(g, t.x, t.y, 14 * (1 - r) + 2, cols[1], 0.7 * (1 - r));
        FX.once(e, 'x' + j + t.x, () => Explore.burst(t.x, t.y, 16, cols, 75, 0.5));
      }
    }
  },
  wokfire(g, e, p) {
    VFX.fire(g, e, p, 3, ['#ff5010', '#ffc030', '#fff8c0']);
    // 熱油四濺
    FX.once(e, 'oil', () => { for (let i = 0; i < 14; i++) Explore.sparks.push({ x: e.from.x + 6, y: e.from.y - 10, vx: U.rand(10, 90), vy: U.rand(-80, -30), g: 220, t: 0, life: 0.8, c: i % 2 ? '#ffe070' : '#ffb040', s: 1 }); });
  },
  foxfire(g, e, p) {
    const cols = ['#7080ff', '#b0e0ff', '#d090ff'];
    for (const t of e.to) for (let j = 0; j < 3; j++) {
      let x, y;
      if (p < 0.35) { const an = p * 22 + j * 2.094; x = e.from.x + Math.cos(an) * 11; y = e.from.y - 8 + Math.sin(an) * 5; }
      else { const q = FX.seg(p, 0.35 + j * 0.05, 0.62 + j * 0.05); if (q >= 1) { FX.once(e, 'b' + j + t.x, () => Explore.burst(t.x, t.y, 10, cols, 65, 0.5)); continue; } const an = 0.35 * 22 + j * 2.094; const sx = e.from.x + Math.cos(an) * 11, sy = e.from.y - 8 + Math.sin(an) * 5; x = FX.lerp(sx, t.x, q); y = FX.lerp(sy, t.y, q) - Math.sin(q * Math.PI) * 14; }
      FX.glow(g, x, y, 6, cols[0], 0.8); g.globalAlpha = 1; g.fillStyle = cols[1]; g.fillRect(Math.round(x) - 1, Math.round(y) - 2, 2, 3); g.fillStyle = '#ffffff'; g.fillRect(Math.round(x), Math.round(y) - 1, 1, 1);
    }
    if (p > 0.6) for (const t of e.to) FX.glow(g, t.x, t.y, 16 * (1 - p), '#8090ff', 0.6);
  },
  foxstorm(g, e, p) {
    const cols = ['#6070ff', '#a0e0ff', '#c080ff'];
    e.to.forEach((t, ti) => {
      const q = FX.seg(p, ti * 0.06, 0.9);
      for (let j = 0; j < 7; j++) {
        const an = j * 0.9 + q * 6, rx = 14 + q * 4;
        const x = t.x + Math.cos(an) * rx, y = t.y + 10 - q * 26 + Math.sin(an) * 4;
        g.globalAlpha = 1 - q; g.fillStyle = cols[j % 3]; g.fillRect(Math.round(x) - 1, Math.round(y) - 3, 3, 5); g.fillStyle = '#ffffff'; g.fillRect(Math.round(x), Math.round(y) - 2, 1, 2);
      }
      FX.glow(g, t.x, t.y, 18 * (1 - q) + 2, '#7080ff', 0.5);
      if (q > 0.5) FX.once(e, 'z' + ti, () => Explore.burst(t.x, t.y, 12, cols, 70, 0.5));
    });
  },
  thunder(g, e, p, list) {
    const tl = list || e.to;
    let fl = 0;
    tl.forEach((t, ti) => {
      const st = ti * 0.12, q = FX.seg(p, st + 0.08, st + 0.45);
      if (p > st && q === 0) FX.glow(g, t.x, t.y, 10, '#a0c0ff', 0.5);
      if (q > 0 && q < 1) {
        const a = Math.floor(e.t * 30) % 2 ? 1 : 0.6;
        const pts = []; let x = t.x + U.rand(-6, 6);
        for (let y = -4; y < t.y; y += 10) { pts.push([x, y]); x += U.rand(-7, 7); }
        pts.push([t.x, t.y]);
        for (const [w, c, al] of [[5, '#6080ff', 0.4], [2, '#ffffff', 1]]) { g.globalAlpha = al * a * (1 - q * 0.5); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.stroke(); }
        if (q < 0.25) fl = 0.25;
        FX.once(e, 't' + ti, () => { Explore.burst(t.x, t.y, 14, ['#ffffff', '#ffff80', '#80a0ff'], 70, 0.45); Explore.shake = Math.max(Explore.shake, 0.18); });
      }
    });
    return { flash: fl };
  },
  thunderstorm(g, e, p) { return VFX.thunder(g, e, p); },
  vine(g, e, p) {
    for (const t of e.to) for (let j = 0; j < 3; j++) {
      const hgt = (t.h || 40) * 0.9 * Math.min(1, p * 1.8), base = 166, x0 = t.x - 10 + j * 10;
      const a = 1 - FX.seg(p, 0.75, 1);
      g.globalAlpha = a;
      for (let k = 0; k < hgt; k += 2) {
        const x = x0 + Math.sin(k * 0.18 + j * 2) * 5, y = base - k;
        g.fillStyle = '#2a7a2a'; g.fillRect(Math.round(x) - 1, Math.round(y), 3, 2);
        g.fillStyle = '#60d060'; g.fillRect(Math.round(x), Math.round(y), 1, 2);
        if (k % 10 === 0 && k) { g.fillStyle = '#80e070'; g.fillRect(Math.round(x) + (j % 2 ? 2 : -4), Math.round(y), 3, 2); }
      }
    }
    if (p > 0.5) for (const t of e.to) FX.once(e, 'v' + t.x, () => Explore.burst(t.x, t.y, 8, ['#80ff80', '#c0ffa0'], 40, 0.5));
  },
  talisman(g, e, p) {
    for (const t of e.to) {
      const q = FX.seg(p, 0, 0.45);
      if (q < 1) {
        const pt = FX.fly(e, t, q);
        g.save(); g.translate(pt.x, pt.y); g.rotate(q * 12); g.globalAlpha = 1;
        g.fillStyle = '#f0d050'; g.fillRect(-3, -5, 6, 10); g.fillStyle = '#d03020'; g.fillRect(-1, -4, 2, 8); g.fillRect(-2, -1, 4, 1);
        g.restore();
        FX.glow(g, pt.x, pt.y, 5, '#ffe080', 0.4);
      } else {
        const r = FX.seg(p, 0.45, 1);
        FX.ring(g, t.x, t.y, 5 + r * 18, 2, '#ff4030', 1 - r);
        FX.ring(g, t.x, t.y, 2 + r * 10, 1, '#ffd060', 1 - r);
        FX.line(g, t.x - 8, t.y, t.x + 8, t.y, 1.5, '#ff6040', 1 - r); FX.line(g, t.x, t.y - 8, t.x, t.y + 8, 1.5, '#ff6040', 1 - r);
        FX.once(e, 'g' + t.x, () => Explore.burst(t.x, t.y, 12, ['#ff4030', '#ffd060', '#ffffff'], 60, 0.45));
      }
    }
  },
  gavel(g, e, p) {
    if (p < 0.25) { const y = FX.lerp(e.from.y - 26, e.from.y - 14, p / 0.25); g.globalAlpha = 1; g.fillStyle = '#6a3a1a'; g.fillRect(e.from.x - 5, Math.round(y), 10, 4); g.fillStyle = '#a06a3a'; g.fillRect(e.from.x - 5, Math.round(y), 10, 1); }
    for (const t of e.to) {
      const q = FX.seg(p, 0.2, 1);
      if (q <= 0) continue;
      for (let k = 0; k < 3; k++) { const r = FX.seg(q, k * 0.15, 0.7 + k * 0.1); if (r > 0 && r < 1) FX.ring(g, t.x, t.y, 4 + r * 28, 2, '#ffe0a0', 1 - r); }
      const a = 1 - FX.seg(q, 0.6, 1); g.globalAlpha = a; g.fillStyle = '#ffe040';
      g.fillRect(t.x - 1, t.y - (t.h || 40) / 2 - 16, 3, 8); g.fillRect(t.x - 1, t.y - (t.h || 40) / 2 - 6, 3, 3);
      FX.once(e, 'm', () => { Explore.shake = Math.max(Explore.shake, 0.2); });
    }
  },
  stars(g, e, p) {
    const DIP = [[-16, -26], [-8, -30], [0, -28], [7, -24], [12, -16], [20, -14], [24, -22]];
    for (const t of e.to) {
      DIP.forEach(([dx, dy], i) => {
        const q = FX.seg(p, i * 0.04, i * 0.04 + 0.15); if (q <= 0) return;
        const sx = t.x + dx, sy = t.y + dy - 6;
        const beam = FX.seg(p, 0.45, 0.7);
        if (beam < 1) { FX.star(g, sx, sy, 3 + Math.sin(e.t * 20 + i) * 0.8, '#fff8c0', q * (1 - beam), 4); FX.glow(g, sx, sy, 4, '#c0b0ff', 0.5 * (1 - beam)); }
        if (beam > 0 && beam < 1) FX.line(g, sx, sy, FX.lerp(sx, t.x, beam), FX.lerp(sy, t.y, beam), 1.5, '#e8e0ff', 1 - beam * 0.5);
      });
      if (p > 0.7) { const r = FX.seg(p, 0.7, 1); FX.ring(g, t.x, t.y, 4 + r * 20, 2, '#c0b0ff', 1 - r); FX.once(e, 'st' + t.x, () => Explore.burst(t.x, t.y, 16, ['#ffffff', '#c0b0ff', '#fff0a0'], 70, 0.5)); }
    }
  },
  starfall(g, e, p) {
    e.to.forEach((t, ti) => {
      for (let j = 0; j < 5; j++) {
        const st = ti * 0.05 + j * 0.08, q = FX.seg(p, st, st + 0.3); if (q <= 0) continue;
        const ox = (j - 2) * 6, x = FX.lerp(t.x + ox + 30, t.x + ox, q), y = FX.lerp(-10, t.y, q);
        if (q < 1) { FX.line(g, x + 14, y - 22, x, y, 2, '#a090ff', 0.5); FX.star(g, x, y, 3, '#fff8d0', 1, 4); }
        else FX.once(e, 'f' + ti + j, () => Explore.burst(t.x + ox, t.y, 6, ['#ffffff', '#c0b0ff', '#fff0a0'], 50, 0.4));
      }
    });
    if (p > 0.3 && p < 0.36) return { flash: 0.1 };
  },
  steam(g, e, p) {
    FX.steam(g, e.from.x, e.from.y - 14, p, '#f0f0f0', 2);
    for (const t of e.to) {
      for (let j = 0; j < 5; j++) { const q = FX.seg(p, j * 0.06, 0.8); if (q <= 0) continue; const an = j * 1.26; FX.glow(g, t.x + Math.cos(an) * q * 16, t.y + Math.sin(an) * q * 10, 7 * (1 - q) + 2, '#ffffff', 0.5 * (1 - q)); }
      FX.once(e, 'gear' + t.x, () => Explore.burst(t.x, t.y, 10, ['#ffb040', '#ffe080', '#ffffff'], 70, 0.45));
    }
  },
  // —— 錘與重擊 ——
  hammer(g, e, p) {
    for (const t of e.to) {
      const q = FX.seg(p, 0, 0.18), top = t.y - (t.h || 40) / 2 - 16;
      if (q < 1) { const y = FX.lerp(top - 24, top + 6, q); g.globalAlpha = 1; g.fillStyle = '#5a5a66'; g.fillRect(t.x - 7, Math.round(y), 14, 8); g.fillStyle = '#a0a0b0'; g.fillRect(t.x - 7, Math.round(y), 14, 2); g.fillStyle = '#7a4a2a'; g.fillRect(t.x - 1, Math.round(y) - 10, 2, 10); continue; }
      const r = FX.seg(p, 0.18, 1);
      FX.glow(g, t.x, t.y, 18 * (1 - r) + 2, '#ffffff', 0.8 * (1 - r));
      FX.ring(g, t.x, 165, 6 + r * 34, 2, '#e0d0b0', 1 - r, 0.25);
      FX.once(e, 'i' + t.x, () => { Explore.burst(t.x, t.y, 10, ['#ffffff', '#ffe0a0'], 70, 0.35); for (let i = 0; i < 10; i++) Explore.sparks.push({ x: t.x + U.rand(-8, 8), y: 164, vx: U.rand(-50, 50), vy: U.rand(-90, -40), g: 260, t: 0, life: 0.7, c: i % 2 ? '#8a7a6a' : '#c0b0a0', s: 2 }); Explore.shake = Math.max(Explore.shake, 0.3); });
    }
  },
  meteor(g, e, p) {
    for (const t of e.to) {
      const q = FX.seg(p, 0, 0.4);
      if (q < 1) {
        const x = FX.lerp(t.x + 70, t.x, q), y = FX.lerp(-16, t.y, q);
        for (let k = 1; k <= 6; k++) FX.glow(g, x + k * 5, y - k * 7, 6 - k * 0.7, k < 3 ? '#ffb040' : '#ff5020', 0.6);
        FX.glow(g, x, y, 8, '#ff8020', 0.9); g.globalAlpha = 1; g.fillStyle = '#4a3a3a'; g.fillRect(Math.round(x) - 3, Math.round(y) - 3, 6, 6); g.fillStyle = '#ffe080'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
        continue;
      }
      const r = FX.seg(p, 0.4, 1);
      FX.glow(g, t.x, t.y, 26 * (1 - r) + 3, '#ff7020', 0.8);
      FX.ring(g, t.x, t.y, 6 + r * 34, 3, '#ffb040', 1 - r);
      FX.ring(g, t.x, 165, 8 + r * 40, 2, '#ff8040', 1 - r, 0.25);
      FX.once(e, 'boom' + t.x, () => { Explore.burst(t.x, t.y, 26, ['#ff4010', '#ffb040', '#ffffff', '#ffe080'], 100, 0.65); Explore.shake = Math.max(Explore.shake, 0.4); });
    }
    if (p > 0.4 && p < 0.47) return { flash: 0.3 };
  },
  // —— 弓箭與暗器 ——
  arrow(g, e, p) {
    for (const t of e.to) {
      const q = FX.seg(p, 0, 0.35);
      if (q < 1) {
        const x = FX.lerp(e.from.x + 10, t.x, q), y = FX.lerp(e.from.y - 8, t.y, q) - Math.sin(q * Math.PI) * 6;
        FX.line(g, x - 16, y, x - 4, y, 1, '#ffffff', 0.4);
        g.globalAlpha = 1; g.fillStyle = '#8a5a2a'; g.fillRect(Math.round(x) - 9, Math.round(y), 9, 1); g.fillStyle = '#e8e8f0'; g.fillRect(Math.round(x), Math.round(y) - 1, 2, 3); g.fillStyle = '#f0f0f0'; g.fillRect(Math.round(x) - 10, Math.round(y) - 1, 2, 3);
      } else FX.once(e, 'a' + t.x, () => Explore.burst(t.x, t.y, 8, ['#ffffff', '#ffe8a0'], 55, 0.35));
    }
  },
  arrowrain(g, e, p) {
    e.to.forEach((t, ti) => {
      for (let j = 0; j < 6; j++) {
        const st = j * 0.07 + ti * 0.04, q = FX.seg(p, st, st + 0.28); if (q <= 0) continue;
        const ox = (j - 2.5) * 5, x = FX.lerp(t.x + ox - 40, t.x + ox, q), y = FX.lerp(-10, t.y + (j % 3) * 3, q);
        if (q < 1) { FX.line(g, x - 8, y - 10, x, y, 1, '#c8a070', 1); g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.fillRect(Math.round(x), Math.round(y), 2, 2); }
        else FX.once(e, 'r' + ti + j, () => Explore.burst(x, y, 3, ['#ffffff', '#ffe0a0'], 35, 0.25));
      }
    });
  },
  needle(g, e, p) {
    for (const t of e.to) for (let j = 0; j < 3; j++) {
      const q = FX.seg(p, j * 0.06, j * 0.06 + 0.25);
      if (q > 0 && q < 1) { const x = FX.lerp(e.from.x + 8, t.x, q), y = FX.lerp(e.from.y - 10 + j * 4, t.y - 4 + j * 4, q); FX.line(g, x - 10, y, x, y, 1, '#e8f0ff', 0.9); FX.glow(g, x, y, 3, '#ffffff', 0.6); }
      if (q >= 1) FX.once(e, 'n' + j + t.x, () => Explore.burst(t.x, t.y - 4 + j * 4, 4, ['#ffffff', '#c0e0ff'], 35, 0.3));
    }
    if (p > 0.35) for (const t of e.to) { const r = FX.seg(p, 0.35, 1); FX.star(g, t.x, t.y, 5 * (1 - r) + 1, '#ffffff', 1 - r, 4); }
  },
  // —— 回復與護體 ——
  soup(g, e, p) { FX.heal(g, e, p, ['#80ff90', '#e0ffe0', '#ffe080']); FX.steam(g, e.from.x, e.from.y - 18, p, '#ffffff', 3); },
  tea(g, e, p) { FX.heal(g, e, p, ['#ffc060', '#fff0c0', '#90ff90']); FX.steam(g, e.from.x, e.from.y - 18, p, '#ffe8c0', 3); },
  needleheal(g, e, p) {
    for (const m of e.party) for (let j = 0; j < 4; j++) {
      const an = j * 1.57 + 0.4, q = FX.seg(p, 0, 0.35); if (q >= 1) continue;
      const x = m.x + Math.cos(an) * 20 * (1 - q), y = m.y - 4 + Math.sin(an) * 14 * (1 - q);
      FX.line(g, x, y, x + Math.cos(an) * 5, y + Math.sin(an) * 5, 1, '#e8f0ff', 1); FX.glow(g, x, y, 2, '#ffffff', 0.6);
    }
    if (p > 0.3) FX.heal(g, e, FX.seg(p, 0.3, 1), ['#80ffb0', '#ffffff', '#c0f0ff']);
  },
  potion(g, e, p) { FX.heal(g, e, p, ['#60ff80', '#ffffff'], false); },
  snack(g, e, p) { FX.heal(g, e, p, ['#ffd060', '#ffffff'], true); },
  guard(g, e, p) {
    const xs = e.party.map(m => m.x), cx = (Math.min(...xs) + Math.max(...xs)) / 2, R = 20 + (Math.max(...xs) - Math.min(...xs)) / 2;
    const a = p < 0.2 ? p / 0.2 : 1 - FX.seg(p, 0.7, 1);
    g.save(); g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.18 * a; g.fillStyle = '#ffd060'; g.beginPath(); g.ellipse(cx, 166, R, 34, 0, Math.PI, 0); g.fill();
    g.restore();
    g.globalAlpha = a; g.strokeStyle = '#ffe080'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, 166, R, 34, 0, Math.PI, 0); g.stroke();
    for (let k = 0; k < 6; k++) { const an = Math.PI + k * Math.PI / 5 + p * 2; const x = cx + Math.cos(an) * R, y = 166 + Math.sin(an) * 34; FX.star(g, x, y, 2.5, '#fff8d0', a * 0.9, 4); }
  },
  wok(g, e, p) {
    const x = e.from.x + 14, y = e.from.y - 6, a = p < 0.15 ? p / 0.15 : 1 - FX.seg(p, 0.75, 1);
    g.globalAlpha = a; g.fillStyle = '#2a2a30'; g.beginPath(); g.ellipse(x, y, 6, 13, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#9a9aa8'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, 6, 13, 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#ffffff'; g.fillRect(Math.round(x) + 1, Math.round(y) - 8, 1, 5);
    FX.once(e, 'clang', () => Explore.burst(x + 4, y, 8, ['#ffffff', '#ffe080'], 50, 0.35));
    VFX.guard(g, e, p);
  },
  aura(g, e, p) {
    const m = e.from, c = e.col || '#ffd060';
    for (let k = 0; k < 2; k++) FX.ring(g, m.x, 166, 6 + FX.seg(p, k * 0.2, 1) * 18, 1.5, c, 1 - FX.seg(p, k * 0.2, 1), 0.35);
    FX.glow(g, m.x, m.y - 2, 12, c, 0.5 * (1 - p));
    FX.once(e, 'u', () => { for (let i = 0; i < 8; i++) Explore.sparks.push({ x: m.x + U.rand(-9, 9), y: 164, vx: 0, vy: U.rand(-40, -20), g: 0, t: 0, life: 0.7, c, s: 1 }); });
  },
  ward(g, e, p) {
    const m = e.from;
    g.globalAlpha = 0.8 * (1 - p); g.strokeStyle = '#90c8ff'; g.lineWidth = 1;
    g.beginPath(); for (let i = 0; i <= 6; i++) { const an = i * Math.PI / 3; g.lineTo(m.x + Math.cos(an) * 13, m.y - 2 + Math.sin(an) * 16); } g.stroke();
    FX.glow(g, m.x, m.y - 2, 12, '#70b0ff', 0.35 * (1 - p));
  },
  critstar(g, e, p) { const t = e.to[0]; FX.star(g, t.x, t.y, 6 + p * 12, '#ffe070', 1 - p, 4); FX.star(g, t.x, t.y, 3 + p * 6, '#ffffff', 1 - p, 4); },
};
