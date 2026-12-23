// 用途：兵器、武學能力換算、頭目首殺掉兵器
// ============================================================
//  v21：戰鬥能力與兵器
//  ・能力分兩組：經營（廚藝・口才・身法・體魄・才藝）白天顧店用；戰鬥（武力・靈力・防禦・矯健）夜探用
//    舊存檔第一次讀到時，用原本的能力換算出戰鬥能力（戰力完全不變），之後兩組各自成長
//  ・戰鬥能力的成長（v165）：等級那一段跟著等級走，打贏戰鬥和支線加實戰（一項最多 100），用魄突破再加（一項最多 100）；兵器另外加
//  ・兵器：戰鬥系夥伴（＋少掌櫃、呂布）每人可裝一件，分五個階級（凡品～傳說）
//    來源：市集的鐵匠鋪（姜鐵兒在客棧時多賣良品）、夜探打倒妖物掉落、頭目第一次倒下必掉一件
//    周目繼承：珍品以上的兵器會帶到下一輪
//  （載入順序：… → tiers → bellkeeper → martial → stage → achieve → ui → main）
// ============================================================

// v25：戰鬥能力六項，刻度 0～999（每個人的上限不同，見 v25stats.js 的 STAT_CAP）。戰鬥公式仍用「舊刻度」＝ 999 刻度 ÷ CB_SCALE
const CB = { wu: '武力', ling: '靈力', def: '防禦', agi: '矯健', spd: '迅捷', per: '洞察' };
const CB_TIP = { wu: '一般攻擊與武技的威力', ling: '術法的威力、真氣上限', def: '自己受到的傷害變少', agi: '閃避率', spd: '出手順序', per: '會心率' };
const CB_MAX = 999;
const DEF_CUT = { per: 3000, max: 0.4 };   // v188：防禦每 30 點，自己受到的傷害少 1%，最多少四成
const MON_DMG = 0.9;   // 2026-12-22 作者：所有怪物造成的傷害少一成（招式、反彈、灼燒、中毒都算；比武的對手是人，不算）。用在 Explore.foeDmg
const HIT_MAX = { mob: 0.45, el: 0.5, boss: 0.7, arena: 0.6, back: 0.25 };   // 2026-12-22 作者：「兩發就可以把人射死」。滿血的人一下最多被打掉生命上限的幾成，再高的重擊、越級都一樣
const CB_SCALE = 10;
const CB_WIN = { main: 1.2, off: 0.5, sub: 0.7, minor: 0.5 };   // 打贏一場戰鬥的實戰經驗（999 刻度）；off：另一項攻擊（v165 起也長）
const WEAPON_EXTRA = ['player', 'lubu'];                        // （v25 起所有人都能拿兵器，這份清單只留給舊程式參考）
const WEAPON_MASTERY = { lubu: 1.3 };                            // 兵器專精：呂布「人中呂布」，兵器的加成 ×1.3（單體最強的定位不被高倍率的群攻追上）

// ---------- 兵器 ----------
// kind：劍 刀 弓 拳 錘 符 鈴 扇 棍 鏢 珠；wu/ling/def/agi：加到戰鬥能力上
const WEAPONS = {
  // 凡品：鐵匠鋪
  ironsword:  { name: '鐵劍',       kind: '劍', tier: 1, wu: 6, price: 120, lore: '鎮上鐵匠鋪最常見的一把劍，不花俏，砍起來也不會捲刃。' },
  pudao:      { name: '樸刀',       kind: '刀', tier: 1, wu: 8, agi: -1, price: 130, lore: '刀背厚、刀柄長，走鏢的人最常帶的刀。' },
  huntbow:    { name: '獵弓',       kind: '弓', tier: 1, wu: 5, agi: 3, price: 140, lore: '山裡獵戶用的竹弓，弓弦拉久了會吱吱作響。' },
  peachcharm: { name: '桃木符',     kind: '符', tier: 1, ling: 6, price: 120, lore: '後山桃木削成的符牌，掛在門上也能擋擋小鬼。' },
  bronzebell: { name: '銅鈴',       kind: '鈴', tier: 1, ling: 5, def: 2, price: 140, lore: '道觀換下來的舊銅鈴，聲音有點啞，還是鎮得住邪氣。' },
  // 良品：鐵匠鋪（姜鐵兒在客棧時）、夜探
  greensword: { name: '青鋼劍',     kind: '劍', tier: 2, wu: 10, agi: 2, price: 650, lore: '青鋼打的劍，劍身泛著一層淡淡的青光。' },
  gauntlet:   { name: '鑌鐵護手',   kind: '拳', tier: 2, wu: 9, def: 4, price: 680, lore: '鑌鐵打成的護手，戴上以後拳頭硬得像石頭。' },
  dateCharm:  { name: '雷擊棗木符', kind: '符', tier: 2, ling: 11, price: 700, lore: '被雷劈過的棗樹做的符，摸起來指尖還會發麻。' },
  ironbow:    { name: '鐵胎弓',     kind: '弓', tier: 2, wu: 9, agi: 4, price: 680, lore: '弓身裡夾著鐵片，拉得開的人不多。' },
  shanhammer: { name: '鎮山錘',     kind: '錘', tier: 2, wu: 13, agi: -2, price: 720, lore: '錘頭比人頭還大，砸在地上整條街都聽得到。' },
  // 珍品：夜探（中後段）、一周目的頭目
  qiushui:    { name: '秋水劍',     kind: '劍', tier: 3, wu: 15, agi: 4, lore: '劍身亮得像一泓秋水，照得出人影。' },
  zidian:     { name: '紫電符',     kind: '符', tier: 3, ling: 16, agi: 2, lore: '符紙上的硃砂是紫色的，畫好以後會劈啪作響。' },
  xuanhammer: { name: '玄鐵重錘',   kind: '錘', tier: 3, wu: 19, def: 4, agi: -3, lore: '玄鐵鑄的錘子，放在桌上，桌腳會往下陷。' },
  meteordart: { name: '流星鏢',     kind: '鏢', tier: 3, wu: 12, agi: 9, lore: '鏢尾繫著紅綢，射出去像一道流星。' },
  jadefan:    { name: '白玉骨扇',   kind: '扇', tier: 3, ling: 13, agi: 5, lore: '扇骨是白玉磨的，搧起風來涼颼颼的。' },
  // 稀世：二周目的隱藏祕境、深層
  hanguang:   { name: '寒光劍',     kind: '劍', tier: 4, wu: 22, agi: 6, lore: '一出鞘，四周就冷了下來。' },
  jiuxiao:    { name: '九霄雷符',   kind: '符', tier: 4, ling: 24, agi: 2, lore: '畫符的人在雷雨夜爬上山頂才畫成，符紙邊緣還有焦痕。' },
  zhenhai:    { name: '鎮海鐵棍',   kind: '棍', tier: 4, wu: 20, def: 8, lore: '本來是船家壓艙的鐵棍，揮起來帶著海風的聲音。' },
  fengling:   { name: '鳳翎弓',     kind: '弓', tier: 4, wu: 19, agi: 10, lore: '弓梢綁著一根火紅的長羽，拉弦的時候羽毛會微微發光。' },
  // 傳說：三周目的頭目
  taie:       { name: '太阿劍',     kind: '劍', tier: 5, wu: 30, agi: 8, lore: '傳說中的古劍，劍身沒有半點鏽，握在手裡像握著一道光。' },
  hunyuan:    { name: '混元珠',     kind: '珠', tier: 5, ling: 31, def: 6, lore: '一顆渾圓的珠子，裡面像有雲在慢慢轉。' },
  lingxiao:   { name: '凌霄弓',     kind: '弓', tier: 5, wu: 26, agi: 14, lore: '弓身輕得像沒有重量，箭射出去能一路飛進雲裡。' },
  zhenyue:    { name: '鎮嶽錘',     kind: '錘', tier: 5, wu: 33, def: 6, agi: -3, lore: '用一整塊山岩煉成的錘，舉得起來的人沒有幾個。' },
};
for (const k in WEAPONS) { const w = WEAPONS[k]; w.id = k; for (const a in CB) if (w[a]) w[a] *= CB_SCALE; }   // v25：兵器數值換成 999 刻度
const WEAPON_SHOP = { 1: ['ironsword', 'pudao', 'huntbow', 'peachcharm', 'bronzebell'], 2: ['greensword', 'gauntlet', 'dateCharm', 'ironbow', 'shanhammer'] };
const WEAPON_DROP = { normal: 0.01, elite: 0.08 };
const WEAPON_KIND_CLS = { 劍: 'sw', 刀: 'sw', 戟: 'sw', 弓: 'bw', 拳: 'fi', 錘: 'fi', 棍: 'fi', 符: 'mg', 鈴: 'mg', 扇: 'mg', 珠: 'mg', 琴: 'mg', 鏢: 'bw', 針: 'bw' };

const Martial = {
  cap(id, k) { return Caps.of(id, k); },
  // v165：戰鬥能力＝等級那一段＋實戰（c.cbW）＋魄（c.capUp）。c.cb 是算好的結果，每次 State.cb 都重算
  //   （加入時的能力只看等級；COMPANIONS[id].cb 不再用）
  sync(id, c) {
    const b = c.cb || (c.cb = {}), w = c.cbW || (c.cbW = {}), L = c.lv || 1;
    for (const k in CB) b[k] = Caps.lvPart(id, k, L) + (Number.isFinite(w[k]) ? w[k] : 0) + Caps.upOf(c, k);
    return b;
  },
  // v165：舊存檔（cbV 25 或更舊）：原本的能力扣掉等級那一段和魄，剩下的算實戰（最多 100）；魄超過 100 的夾回 100
  migrate(id, c) {
    const old = c.cb ? (c.cbV === 25 ? c.cb : Martial.upgrade(id, c.cb)) : null, w = c.cbW || (c.cbW = {});
    if (c.capUp) for (const k in c.capUp) c.capUp[k] = Caps.upOf(c, k);
    for (const k in CB) {
      if (old) w[k] = Math.round(Math.max(0, Math.min(STAT_RULE.battle, (Number.isFinite(old[k]) ? old[k] : 0) - Caps.lvPart(id, k, c.lv || 1) - Caps.upOf(c, k))) * 100) / 100;
      else if (!Number.isFinite(w[k])) w[k] = 0;
    }
    c.cbV = 165;
  },
  // 舊刻度（0～100 四項）→ 999 刻度六項（只剩很舊的存檔會用到）
  upgrade(id, old) {
    const o = {};
    for (const k of ['wu', 'ling', 'def', 'agi']) o[k] = (old[k] || 0) * CB_SCALE;
    o.spd = old.spd != null ? old.spd * CB_SCALE : o.agi;
    o.per = old.per != null ? old.per * CB_SCALE : o.agi;
    for (const k in CB) o[k] = Math.round(Math.max(0, Math.min(Martial.cap(id, k), o[k])) * 10) / 10;
    return o;
  },
  // 兵器、飾品
  gearOf(id) {
    const c = G.companions[id], w = c && c.weapon && WEAPONS[c.weapon];
    return w || null;
  },
  accOf(id) { const c = G.companions[id]; return (c && c.acc && typeof TRINKETS !== 'undefined' && TRINKETS[c.acc]) || null; },
  // 999 刻度（含兵器、飾品）——顯示用
  eff999(id) {
    const b = State.cb(id), w = Martial.gearOf(id), t = Martial.accOf(id), o = {};
    const m = Martial.mastery(id);
    for (const k in CB) { const v = (w && w[k]) || 0; o[k] = b[k] + (v > 0 ? v * m : v) + ((t && t[k]) || 0); }
    return o;
  },
  // 舊刻度——所有戰鬥公式用這個
  eff(id) { const e = Martial.eff999(id); for (const k in e) e[k] /= CB_SCALE; return e; },
  mastery(id) { return WEAPON_MASTERY[id] || 1; },
  gearVal(id, w, k) { const v = (w && w[k]) || 0, t = Martial.accOf(id); return (v > 0 ? Math.round(v * Martial.mastery(id)) : v) + ((t && t[k]) || 0); },
  // 全隊出手的倍率：樂曲（整場，buffMul）× 潮聲（幾回合，lift194，v194）
  liftOn(b) { return !!(b && b.lift194 && b.round <= b.lift194.until); },
  buff() {
    const r = typeof Explore !== 'undefined' && Explore.run, b = r && r.battle;
    return b ? (b.buffMul || 1) * (Martial.liftOn(b) ? b.lift194.k : 1) : 1;
  },
  // 主要靠哪一種攻擊（決定實戰經驗加在武力還是靈力）
  mainStat(id) {
    const acts = (typeof Skills !== 'undefined' ? Skills.list(id) : []).filter(s => s.kind === 'active' && (s.type === 'atk' || s.type === 'mag'));
    const ex = EX_ROLES[id] && EX_ROLES[id].skill;
    const mag = acts.filter(s => s.type === 'mag').length + (ex && ex.type === 'mag' ? 1 : 0), atk = acts.filter(s => s.type === 'atk').length + (ex && ex.type === 'atk' ? 1 : 0);
    return mag > atk ? 'ling' : 'wu';
  },
  // n：999 刻度的點數，加在實戰上（v165：一項最多 STAT_RULE.battle）；回傳加完以後的能力
  add(id, k, n) {
    const c = G.companions[id];
    if (!c || !CB[k]) return 0;
    State.cb(id);
    c.cbW[k] = Math.round(Math.min(STAT_RULE.battle, Math.max(0, (c.cbW[k] || 0) + n)) * 100) / 100;
    return State.cb(id)[k];
  },
  // 打倒一隻妖物：同行的人累積實戰經驗
  onWin(b) {
    const r = typeof Explore !== 'undefined' && Explore.run;
    if (!r || !b) return;
    const k = r.arena ? 0.5 : 1;
    for (const id of r.party) {
      const m = Martial.mainStat(id);
      Martial.add(id, m, CB_WIN.main * k);
      Martial.add(id, m === 'wu' ? 'ling' : 'wu', CB_WIN.off * k);
      Martial.add(id, 'def', CB_WIN.sub * k);
      Martial.add(id, 'agi', CB_WIN.sub * k);
      Martial.add(id, 'spd', CB_WIN.minor * k);
      Martial.add(id, 'per', CB_WIN.minor * k);
    }
  },
  html(id, compact) {
    if (typeof G === 'undefined' || !G || !G.companions[id]) return '';
    const b = State.cb(id), w = Martial.gearOf(id), t = Martial.accOf(id);
    const cell = (k) => { const v = Martial.gearVal(id, w, k), cap = Martial.cap(id, k); return `<span title="${CB[k]}：${CB_TIP[k]}（個人上限 ${cap}）" class="${b[k] >= cap ? 'capped' : ''}">${CB[k]} <b>${Math.round(b[k])}</b>${v ? `<small class="${v > 0 ? 'g' : 'red'}">${v > 0 ? '+' : ''}${v}</small>` : ''}</span>`; };
    const qi = typeof Qi !== 'undefined' ? `<span class="cb-qi" title="真氣：施放主動技能要消耗真氣">真氣 <b>${Qi.max(id)}</b></span>` : '';
    const gear = `<button class="wpn-btn" data-act="wpnOpen" data-id="${id}" title="兵器與飾品：加戰鬥能力${Martial.mastery(id) > 1 ? `（兵器專精：兵器加成 ×${Martial.mastery(id)}）` : ''}">${w ? `${Armory.icon(w)}${w.name}` : '⚔ 兵器'}${typeof Gear !== 'undefined' ? `<i class="acc-sep">｜</i>${t ? `${Gear.icon(t)}${t.name}` : '◈ 飾品'}` : ''}</button>`;
    return `<div class="cbrow cb6"><i class="cb-tag">戰鬥</i>${Object.keys(CB).map(cell).join('')}${qi}${gear}</div>`;
  },
};

State.cb = function (id) {
  const c = G.companions[id];
  if (!c) return { wu: 0, ling: 0, def: 0, agi: 0, spd: 0, per: 0 };
  if (c.cbV !== 165) Martial.migrate(id, c);   // v165：舊存檔換成「等級＋實戰＋魄」
  return Martial.sync(id, c);
};

// ---------- 兵器的取得與裝備 ----------
const Armory = {
  can(id) { return !!id; },   // v25：經營、表演、作物系也能裝兵器（外出、冒險隊、比武都用得到）
  fits(id, w) { const d = WEAPONS[w]; return !!d && (!d.only || d.only.includes(id)); },
  owned(w) { return (G.gear || []).filter(x => x === w).length; },
  used(w, except) { return State.joined().filter(id => id !== except && G.companions[id].weapon === w).length; },
  free(w, except) { return Armory.owned(w) - Armory.used(w, except); },
  give(w, n = 1) { G.gear = G.gear || []; for (let i = 0; i < n; i++) G.gear.push(w); if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('⚔', `得到兵器「${WEAPONS[w].name}」`); return WEAPONS[w].name; },
  equip(id, w) {
    const c = G.companions[id];
    if (!c || !Armory.can(id) || !WEAPONS[w] || !Armory.fits(id, w) || Armory.free(w, id) <= 0) return false;
    c.weapon = w; return true;
  },
  unequip(id) { const c = G.companions[id]; if (c) delete c.weapon; },
  icon(w) { return `<span class="wpn-ic ${WEAPON_KIND_CLS[w.kind] || 'sw'} wt${w.tier}">${w.kind}</span>`; },
  // v136：裝備的一句說明，只放在滑鼠提示（data-tip）和圖鑑；兵器、飾品、防具共用
  tip(w) { return w && (w.lore || w.desc) ? ` data-tip="${U.esc(w.lore || w.desc)}"` : ''; },
  statText(w) { return Object.keys(CB).filter(k => w[k]).map(k => `${CB[k]} ${w[k] > 0 ? '+' : ''}${w[k]}`).join('・'); },
  pick(tier) { const L = Object.values(WEAPONS).filter(w => w.tier === tier && !w.only); return L.length ? U.pick(L).id : null; },
  // 依妖物等級決定掉哪一階
  tierFor(L) { return L < 50 ? U.weighted([[1, 6], [2, 4]]) : L < 90 ? U.weighted([[2, 6], [3, 4]]) : L < 140 ? U.weighted([[3, 6], [4, 3]]) : U.weighted([[4, 8], [3, 3]]); },
  bossTier(id) {
    const d = ENEMIES[id] || {};
    if (id === 'bellsoul') return 5;
    if (d.c3) return Math.random() < 0.4 ? 5 : 4;
    if (id === 'guiao' || id === 'qianhui') return 4;
    return 3;
  },
  // 戰鬥勝利時（explore.js 呼叫）
  drop(b) {
    const r = typeof Explore !== 'undefined' && Explore.run;
    if (!r || r.arena || !b) return null;
    Martial.onWin(b);
    let w = null;
    if (b.boss && !G.dungeon.bosses[b.id]) w = Armory.pick(Armory.bossTier(b.id));
    else if (Math.random() < (b.elite ? WEAPON_DROP.elite : WEAPON_DROP.normal) * Explore.dropK(b, r)) w = Armory.pick(Armory.tierFor(b.L || 1));
    if (!w) return null;
    Armory.give(w);
    r.gain.gear = r.gain.gear || []; r.gain.gear.push(w);
    return `兵器「${WEAPONS[w].name}」（${Tier.name(WEAPONS[w].tier)}）`;
  },
  shopList() {
    const L = [...WEAPON_SHOP[1]];
    if (G.companions.tie) L.push(...WEAPON_SHOP[2]);
    return L;
  },
  buy(w) {
    const d = WEAPONS[w];
    if (!d || !d.price || !Armory.shopList().includes(w)) return false;
    if (G.money < d.price) return false;
    G.money -= d.price; Armory.give(w);
    return true;
  },
  // 裝備視窗
  modal(id) {
    if (typeof Gear !== 'undefined' && Gear.modal) return Gear.modal(id);   // v25：兵器＋飾品的裝備視窗
    const c = G.companions[id], cur = Martial.gearOf(id);
    const kinds = [...new Set(G.gear || [])].filter(w => WEAPONS[w]).sort((a, b) => WEAPONS[b].tier - WEAPONS[a].tier);
    const rows = kinds.map(w => {
      const d = WEAPONS[w], fr = Armory.free(w, id), on = c.weapon === w;
      return `<div class="wpn-row ${on ? 'on' : ''}">${Armory.icon(d)}<div class="wr-main"><b>${d.name}</b>${Tier.badge(d.tier, d.tier >= INHERIT_TIER)}<small>${Armory.statText(d)}・持有 ${Armory.owned(w)}${fr < Armory.owned(w) - (on ? 1 : 0) ? `（別人在用 ${Armory.used(w, id)}）` : ''}</small></div>${on ? '<button class="btn sm" data-act="wpnOff" data-id="' + id + '">卸下</button>' : `<button class="btn sm" data-act="wpnSet" data-id="${id}" data-w="${w}" ${fr > 0 ? '' : 'disabled'}>裝備</button>`}</div>`;
    }).join('');
    const main = Martial.mainStat(id);
    UI.modal(`<h2>⚔ ${U.esc(State.name(id))}的兵器</h2>
      <p class="hint">${Martial.html(id)}主要靠<b>${CB[main]}</b>出手（${main === 'ling' ? '術法' : '武技'}）。兵器加的是戰鬥能力，不影響白天顧店。${Martial.mastery(id) > 1 ? `<br>⭐ 兵器專精：兵器的加成 ×${Martial.mastery(id)}。` : ''}</p>
      <div class="wpn-list">${rows || '<p class="hint">還沒有兵器</p>'}</div>`, [{ text: '關閉' }], { cls: 'wpn-modal' });
  },
};

// ---------- 戰鬥公式：改看戰鬥能力 ----------
(function () {
  if (typeof Explore === 'undefined') return;
  Explore.atk = function (id) { const e = Martial.eff(id); return (5 + e.wu * 0.35 + State.pw(id) * 2.4) * Martial.buff(); };
  Explore.mag = function (id) { const e = Martial.eff(id); return (5 + e.ling * 0.3 + State.pw(id) * 2.4) * Martial.buff(); };
  // 等級帶來的防護：全隊平均，從敵人的攻擊力裡直接扣掉；只算還站著的人（倒下的人不能再幫大家擋）
  // v188（作者 2026-12-22）：防禦這項能力改成 Explore.defCut，照比例減傷，而且只保護挨打的那個人
  Explore.pdef = function (r = Explore.run) {
    const all = Explore.party(r), up = all.filter(id => !(r && r.down && r.down[id])), p = up.length ? up : all;
    return p.length ? p.reduce((s, id) => s + State.pw(id) * 1.1, 0) / p.length : 0;
  };
  // 防禦：自己受到的傷害少 防禦 ÷ DEF_CUT.per，最多少 DEF_CUT.max。回傳要乘的倍率
  Explore.defCut = function (id) { return 1 - Math.min(DEF_CUT.max, Math.max(0, Martial.eff999(id).def) / DEF_CUT.per); };
  // 一下最多打掉多少生命（HIT_MAX，照這一場的對手是誰）
  Explore.hitMax = function (id, b) {
    const r = Explore.run, m = r && r.hpMax && r.hpMax[id], x = (r && r.battle) || b || {};
    return m > 0 ? Math.max(1, Math.round(m * (r.arena ? HIT_MAX.arena : x.boss ? HIT_MAX.boss : x.el86 ? HIT_MAX.el : HIT_MAX.mob))) : Infinity;
  };
  // 打在敵人身上彈回來的傷害：跟自己打得多重有關，所以另外封頂（HIT_MAX.back），攻擊越高的人才不會一招把自己彈倒
  Explore.backDmg = function (id, n) {
    const r = Explore.run, m = r ? (r.hpMax && r.hpMax[id]) || (r.pool0 || 0) / Math.max(1, r.party.length) : 0;
    return Math.max(1, Math.round(Math.min(Explore.foeDmg(n), m > 0 ? m * HIT_MAX.back : Infinity)));
  };
  // 怪物造成的傷害：一律乘 MON_DMG，比武照原本的。會扣隊員生命的地方都要經過這裡（hurtOf 已經乘了，不要再乘一次）
  Explore.foeDmg = function (n) { const r = Explore.run; return r && r.arena ? n : n * MON_DMG; };
  // 打在 id 身上的這一下，減傷以後是多少（enemyHit、addAttack、Arena.addAct 用）。aim 讓減傷那幾層知道挨打的是誰，不會再挑一次人
  Explore.hurtOf = function (id, raw, b, tags) {
    const a0 = Explore.aim;
    Explore.aim = id;
    try { return Math.max(1, Math.min(Explore.hitMax(id, b), Math.round(Explore.mitigate(Explore.foeDmg(raw) * Explore.defCut(id), b, tags)))); } finally { Explore.aim = a0; }
  };
  Explore.critRate = function (id) { return Math.min(0.5, Math.max(0, Martial.eff(id).per) / 300); };     // v25：會心看洞察
  Explore.dodgeRate = function (id) { return Math.min(0.3, Math.max(0, Martial.eff(id).agi) / 330); };    // v25：矯健＝閃避率（最高 30%）
  Explore.speedOf = function (id) { return Math.max(0, Martial.eff999(id).spd); };                        // v25：迅捷＝出手順序
})();

// ---------- 成長：升級時戰鬥能力也長（v165 起 State.cb 照等級重算，不用另外加） ----------
(function () {
  // 周目繼承：戰鬥能力（等級跟著 Cycle.grow 走，這裡帶實戰和魄）、珍品以上的兵器
  if (typeof Cycle !== 'undefined') {
    Cycle.onRecord(function (r) {
      if (r && r.carry) {
        for (const id in G.companions) if (r.carry.comps && r.carry.comps[id]) {
          const cc = G.companions[id];
          r.carry.comps[id].cb = { ...State.cb(id) }; r.carry.comps[id].cbW = { ...cc.cbW }; r.carry.comps[id].cbV = 165;
          if (cc.capUp) r.carry.comps[id].capUp = { ...cc.capUp };   // v149：用魄突破的部分
        }
        r.carry.gear = (G.gear || []).filter(w => WEAPONS[w] && WEAPONS[w].tier >= INHERIT_TIER);
      }
    }, 'martial.js');
    Cycle.onApply(function (g, rec) {
      if (g) g.gear = ((rec && rec.carry && rec.carry.gear) || []).filter(w => WEAPONS[w] && WEAPONS[w].tier >= INHERIT_TIER);
    }, 'martial.js');
    const gr0 = Layers.below('Cycle.grow', 'martial', Cycle);
    Layers.add('Cycle.grow', 'martial', function (g, id) {
      gr0.apply(this, arguments);
      const k = g.ngCarry && g.ngCarry.comps && g.ngCarry.comps[id], c = g.companions[id];
      if (!k || !c || !(k.cb || k.cbW)) return;
      const G0 = typeof G !== 'undefined' ? G : null; G = g;
      try {
        // v149：用魄突破的部分（v165 起一項最多 100）
        if (k.capUp) { c.capUp = c.capUp || {}; for (const a in k.capUp) if (Number.isFinite(k.capUp[a])) c.capUp[a] = Math.min(STAT_RULE.po, Math.max(c.capUp[a] || 0, k.capUp[a])); }
        // v192：上限補回來以後，經營能力再照上一輪的補一次（外層套繼承時還沒有心得加上去的上限）
        if (k.attr) for (const a of BIZ_KEYS) if (Number.isFinite(k.attr[a])) c.attr[a] = Math.max(c.attr[a] || 0, Math.min(k.attr[a], Caps.attrMax(id, a)));
        State.cb(id);
        // v165：實戰照上一輪的；舊紀錄只有能力，就扣掉等級那一段（照紀錄裡的等級）和魄
        let kw = k.cbV === 165 ? k.cbW : null;
        if (!kw && k.cb) {
          const kc = k.cbV === 25 ? k.cb : Martial.upgrade(id, k.cb), L = k.lv || c.lv || 1; kw = {};
          for (const a in CB) kw[a] = Math.max(0, (kc[a] || 0) - Caps.lvPart(id, a, L) - Caps.upOf(c, a));
        }
        if (kw) for (const a in CB) if (Number.isFinite(kw[a])) c.cbW[a] = Math.round(Math.min(STAT_RULE.battle, Math.max(c.cbW[a] || 0, kw[a])) * 100) / 100;
      } finally { G = G0 || g; }
    }, Cycle);
  }
  // 繼承說明與「下一輪會帶走」
  if (typeof INHERIT !== 'undefined') { const it = INHERIT.find(o => o.id === 'items'); if (it) it.desc = it.desc.replace('職業道具、藥品、古玩', '職業道具、兵器、藥品、古玩'); const po = INHERIT.find(o => o.id === 'po'); if (po) po.desc += '；戰鬥能力（武力・靈力・防禦・矯健・迅捷・洞察）也照上一輪的'; }
  if (typeof Tier !== 'undefined') {
    const kh0 = Layers.below('Tier.keptHTML', 'martial', Tier);
    Layers.add('Tier.keptHTML', 'martial', function () {
      const h = kh0.call(this);
      const n = (G && G.gear || []).filter(w => WEAPONS[w] && WEAPONS[w].tier >= INHERIT_TIER).length;
      return n ? h.replace('會帶到下一輪：', `會帶到下一輪：兵器 ${n} 件・`) : h;
    }, Tier);
  }
})();

// ---------- 介面 ----------
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  // 技能欄上方：戰鬥能力與兵器（夥計卡、夜裡的夥伴卡都會出現）
  if (typeof Skills !== 'undefined' && Skills.html) {
    const sh0 = Layers.below('Skills.html', 'martial', Skills);
    Layers.add('Skills.html', 'martial', function (id, compact) { return Martial.html(id, compact) + sh0.apply(this, arguments); }, Skills);
  }
  UI.onAct(['wpnOpen', 'wpnSet', 'wpnOff', 'buyWeapon'], function (a, ds, el, next) {
    if (a === 'wpnOpen') { Armory.modal(ds.id); return; }
    if (a === 'wpnSet' || a === 'wpnOff') {
      if (a === 'wpnSet') { if (!Armory.equip(ds.id, ds.w)) UI.toast('這件兵器沒有空的了', 'bad'); else UI.toast(`${State.name(ds.id)}拿起了「${WEAPONS[ds.w].name}」`, 'good'); }
      else Armory.unequip(ds.id);
      Armory.modal(ds.id);
      if (Game.phase === 'night' && UI.renderNight) UI.renderNight(); else if (UI.renderTabBody) UI.renderTabBody();
      return;
    }
    if (a === 'buyWeapon') {
      if (Armory.buy(ds.id)) { UI.toast(`買下了「${WEAPONS[ds.id].name}」，到夥計卡上的「⚔」裝備`, 'good'); UI.renderTop(); UI.renderTabBody(); }
      else UI.toast('銀兩不足！', 'bad');
      return;
    }
    return next();
  }, 'martial.js');
  // 市集：鐵匠鋪
  if (UI.tabMarket) {
    const tm0 = Layers.below('UI.tabMarket', 'martial', UI);
    Layers.add('UI.tabMarket', 'martial', function () {
      const h = tm0.apply(this, arguments);
      const rows = Armory.shopList().map(w => {
        const d = WEAPONS[w];
        return `<div class="shop-item">${Armory.icon(d)}<div${Armory.tip(d)}><b>兵器・${d.name}</b>${Tier.badge(d.tier)}<small>${Armory.statText(d)}${Armory.owned(w) ? `・持有 ${Armory.owned(w)}` : ''}</small></div><button class="btn sm" data-act="buyWeapon" data-id="${w}" ${G.money < d.price ? 'disabled' : ''}>${d.price} 文</button></div>`;
      }).join('');
      return h + `<h3 title="每人可裝一件，加戰鬥能力${G.companions.tie ? '' : '。姜鐵兒在的話會多幾件良品'}">鐵匠鋪・兵器</h3><div class="shop-list">${rows}</div>`;
    }, UI);
  }
});

// ---------- 戰鬥平衡：有了兵器，頭目的血量跟著調高（一周目 +3%、三周目 +3%；二周目維持原樣） ----------
const GEAR_BOSS_HP = { c1: 1.03, c2: 1.0, c3: 1.03 };   // 二周目不加：千悔魘多 2% 血，沒兵器時有劍無歸的隊伍就保不住領先
(function () {
  const c3 = typeof C3_BOSSES !== 'undefined' ? C3_BOSSES : [];
  for (const id in ENEMIES) {
    const d = ENEMIES[id]; if (!d.boss || d._v21hp) continue;
    const k = c3.includes(id) || d.c3 ? GEAR_BOSS_HP.c3 : (id === 'guiao' || id === 'qianhui') ? GEAR_BOSS_HP.c2 : GEAR_BOSS_HP.c1;
    d.hp = Math.round((d.hp || 1) * k * 100) / 100; d._v21hp = true;
  }
})();
