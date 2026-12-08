// ============================================================
//  v26 核心：菜系改名的舊存檔轉換、境界（周目成長上限）、初始能力調低、成長放慢
//  ・菜系不再用現實地名：烈陽饌／赤霞饌／南溟饌／煙水饌／鼎嶽饌／蓬海饌／雲澤饌／蒼嶺饌／沙海饌（家常、仙膳不變）
//  ・境界：每個人的能力上限照舊（STAT_CAP），但一周目只能練到七成五、二周目九成、三周目起全開
//  ・初始能力：加入時的經營、戰鬥能力約為原本的八成五；每天顧店長的能力約少三成 —— 慢慢養，養滿要三輪
// ============================================================
const CUISINE_OLD = { '川菜': '烈陽饌', '湘菜': '赤霞饌', '粵菜': '南溟饌', '淮揚': '煙水饌', '魯菜': '鼎嶽饌', '閩菜': '蓬海饌', '浙菜': '雲澤饌', '徽菜': '蒼嶺饌', '西域': '沙海饌' };
for (const k in CUISINE_OLD) if (!CUISINES[k]) Object.defineProperty(CUISINES, k, { value: CUISINES[CUISINE_OLD[k]], enumerable: false });   // 保險：舊名字查得到

const REALM = { cap: [0.75, 0.75, 0.9, 1], names: ['', '凡境', '靈境', '仙境'], init: 0.85, initCap: 0.8 };
const Realm = {
  cycle() { return Math.max(1, Math.min(3, typeof Cycle !== 'undefined' ? Cycle.n() : 1)); },
  k() { return REALM.cap[Realm.cycle()]; },
  name() { return REALM.names[Realm.cycle()]; },
  // 舊存檔：住客的家鄉菜系、其他存著菜系名字的地方
  fix(g) {
    if (!g) return;
    const f = (o) => { if (o && CUISINE_OLD[o.home]) o.home = CUISINE_OLD[o.home]; };
    (g.lodgers || []).forEach(f); (g.lodgerQueue || []).forEach(f);
    for (const id in (g.companions || {})) { const c = g.companions[id]; if (c.specExtra) c.specExtra = c.specExtra.map(x => CUISINE_OLD[x] || x); }
  },
};

(function () {
  // —— 初始能力調低（直接改資料，周目繼承取「上一輪練到的」與「初始」較高者，所以不影響繼承） ——
  for (const id in COMPANIONS) {
    const d = COMPANIONS[id]; if (!d.attr || d._v26) continue; d._v26 = true;
    for (const k in d.attr) { const lim = (STAT_CAP[id] && STAT_CAP[id][k] != null ? STAT_CAP[id][k] / 10 : 100) * REALM.cap[1] * REALM.initCap; d.attr[k] = Math.round(Math.min(d.attr[k] * REALM.init, lim)); }
    if (d.cb) for (const k in d.cb) d.cb[k] = Math.round(d.cb[k] * REALM.init);
  }
  // —— 境界：Caps.of 回傳「這一輪練得到的上限」，Caps.full 是終極上限 ——
  const of0 = Caps.of;
  Caps.full = function (id, k) { return of0.call(Caps, id, k); };
  Caps.of = function (id, k) { return Math.round(of0.call(Caps, id, k) * Realm.k() / 5) * 5; };
  const ch0 = Caps.capHTML;
  Caps.capHTML = function (id) {
    const k = Realm.k();
    return ch0.call(this, id).replace('<small>', `<small class="realm-note">${k < 1 ? `這一輪是「${Realm.name()}」：每項最多練到個人上限的 ${Math.round(k * 100)}%（二周目九成、三周目全開）。` : '「仙境」：能力可以練到個人上限。'}`);
  };
  // 戰鬥能力剛加入時：最多到這一輪上限的 75%
  const dv0 = Martial.derive;
  Martial.derive = function (id, c) { const o = dv0.call(this, id, c); for (const k in o) o[k] = Math.round(Math.min(o[k], Caps.of(id, k) * REALM.initCap) * 10) / 10; return o; };
  // 前兩個月的料理踢館跟著調低一點（初始廚藝變低了）
  if (typeof DUEL_POWER !== 'undefined' && !DUEL_POWER._v26) { DUEL_POWER.m[1] *= 0.94; DUEL_POWER.m[2] *= 0.92; DUEL_POWER._v26 = true; }
  // 舊存檔
  const mg0 = State.migrate;
  State.migrate = function (g) { const out = mg0.apply(this, arguments); try { Realm.fix(g); } catch (e) { } return out; };
})();
