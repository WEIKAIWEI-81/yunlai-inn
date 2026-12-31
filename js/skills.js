// 用途：技能資料、戰法、頭目特性和自動出招
// ============================================================
//  雲來客棧 — 技能系統：經營派／戰鬥派、每人最多兩個技能（部分需升級解鎖）、
//  戰鬥藥品、自動戰鬥的出手判斷
//  （載入順序：… → explore → story → skills → legends → ui → main）
// ============================================================

// school：biz 經營派（擅長客棧工作）｜fight 戰鬥派（擅長夜間探索）
// 技能 kind：active 主動（自動戰鬥中施放）｜passive 被動
//   active：type atk 物理 / mag 術法 / heal 回復 / guard 護體；mul 倍率、vs 對特定妖物加倍、stun 定身、broken 破防、crit 必會心、cost 體力、once 每場一次
//   passive：fx 探索效果（ambush 埋伏倍率、moveLess 移動省力、treasure 寶物、herb 採集、stone 石材、ward 減傷、money 戰利銅錢、crit 會心、snack 戰後回復）
//            biz 經營效果（job + attr：擔任該職位時能力加成；farm：作物成長；gather：外出採集量）
const SCHOOL_NAME = { biz: '經營派', fight: '戰鬥派' };
// v12：每人最多 3 個技能。第一個一開始就會；後兩個各有解鎖條件（等級、好感、劇情、事件、探索、比武），依角色而不同。
//   req(id)：解鎖條件｜reqText：條件說明｜rk：條件種類（顯示圖示用）
//   active 新增：aoe 打中所有敵人｜sure 必定命中（不會被閃過）｜duelMul 比武時倍率｜weakDuel 比武時壓低對手下一招的力道
//   passive 新增：fx.duelDmg 比武時全隊傷害｜fx.duelWard 比武時受到傷害｜duelCook 料理踢館掌勺時的評分加成
//   vfx：戰鬥特效（explore.js 的 VFX）
const SKILL_MAX = 3;
const RK_ICON = { lv: '⬆', aff: '💗', story: '📜', event: '✦', explore: '🗺', duel: '⚔' };
const SKQ = {
  aff: (id, n) => () => !!(G.companions[id] && G.companions[id].aff >= n),
  bond: (id, n) => () => Story.bonds(id) >= n,
  flag: (k) => () => !!Story.f(k),
  boss: (k) => () => Story.boss(k),
  arena: (n) => () => Skills.arenaWins() >= n,
};
const CHAR_SKILLS = {
  // v156（2026-12-19 使用者要求「雲生不為經營系也不為戰鬥系，兩者都可以」）：少掌櫃不分系，畫面上不顯示系別（原本是 'biz'）。
  //   照系別算的地方：經營經驗照非戰鬥系算（跟以前一樣），比武、冒險隊、成就本來就不算少掌櫃
  player: { school: null, skills: [
    { name: '野炊', kind: 'active', lv: 1, type: 'heal', base: 14, k: 'cook', mul: 0.3, once: true, vfx: 'soup', desc: '就地煮一鍋熱湯，回復生命（每場一次）' },
    { name: '精打細算', kind: 'passive', lv: 27, biz: { job: 'desk', attr: { charm: 6 } }, desc: '站櫃檯時口才 +6' },
  ] },
  lian: { school: 'biz', skills: [
    { name: '家傳刀工', kind: 'passive', lv: 1, biz: { job: 'cook', attr: { cook: 6 } }, desc: '掌勺時廚藝 +6' },
    { name: '藥膳', kind: 'active', type: 'heal', base: 20, k: 'cook', mul: 0.4, once: true, vfx: 'soup', rk: 'aff', req: SKQ.aff('lian', 40), reqText: '阿蓮好感 40（她開始替大家燉湯）', desc: '回復大量生命（每場一次）' },
    { name: '林家刀譜', kind: 'passive', rk: 'story', req: SKQ.flag('m1Trial'), reqText: '主線「林家沉冤」公堂對質之後', biz: { job: 'cook', attr: { cook: 6, speed: 4 } }, duelCook: { n: 8 }, desc: '掌勺時廚藝 +6、身法 +4；料理踢館掌勺評分 +8' },
  ] },
  qing: { school: 'fight', skills: [
    { name: '青嵐劍訣', kind: 'active', lv: 1, type: 'atk', mul: 1.7, crit: true, cost: 6, vfx: 'slash', desc: '攻擊 ×1.7，必定會心（等於 ×2.7）' },
    { name: '警覺', kind: 'passive', lv: 27, rk: 'lv', fx: { ambush: 0.5 }, desc: '遭到埋伏的機率減半' },
    { name: '流雲劍式', kind: 'active', type: 'atk', mul: 2.2, sure: true, duelMul: 1.4, cost: 7, vfx: 'cloud', rk: 'story', req: () => Story.f('qingChoice') === 'stay' && Story.bonds('qing') >= 2, reqText: '支線「蘇嵐的去留」：留下來並撐過「師兄上門」', desc: '攻擊 ×2.2，必定命中；比武時再 ×1.4' },
  ] },
  mo: { school: 'biz', skills: [
    { name: '能言善道', kind: 'passive', lv: 1, biz: { job: 'desk', attr: { charm: 6 } }, bizExp: { all: 0.15 }, desc: '站櫃檯時口才 +6；教大家識字算帳，全店經營經驗 +15%' },
    { name: '符墨', kind: 'active', type: 'mag', mul: 1.6, vs: { undead: 1.5, ghost: 1.5 }, cost: 6, vfx: 'talisman', rk: 'aff', req: SKQ.aff('mo', 50), reqText: '白墨好感 50（把詩稿畫成了符）', desc: '術法 ×1.6，對殭屍、鬼魅再 ×1.5' },
    { name: '文曲星照', kind: 'passive', rk: 'story', req: () => !!(Story.f('moExamDone') || Story.f('moExam') === 'stay'), reqText: '支線「白墨的功名」有了結果', biz: { job: 'desk', attr: { charm: 6 } }, bizExp: { all: 0.08 }, desc: '站櫃檯時口才再 +6；全店經營經驗再 +8%' },
  ] },
  miao: { school: 'biz', skills: [
    { name: '草木知音', kind: 'passive', lv: 1, biz: { farm: 0.3 }, fx: { herb: true }, desc: '作物成長再 +30%；夜裡採集食材更多' },
    { name: '藤蔓纏繞', kind: 'active', type: 'mag', mul: 1.2, stun: true, cost: 5, vfx: 'vine', rk: 'aff', req: SKQ.bond('miao', 1), reqText: '青苗好感 30 的羈絆事件', desc: '術法 ×1.2，敵人下回合無法行動' },
    { name: '春風化雨', kind: 'passive', rk: 'event', req: () => (G.stats.harvests || 0) >= 20, reqText: () => `田園收成 20 次（${Math.min(20, G.stats.harvests || 0)}/20）`, biz: { farm: 0.2 }, fx: { snack: 10 }, desc: '作物成長再 +20%；每場戰鬥後分大家吃果子，回復全隊生命的 5%' },
  ] },
  shan: { school: 'fight', skills: [
    { name: '金鐘罩', kind: 'active', lv: 1, type: 'guard', cost: 4, vfx: 'guard', desc: '敵人蓄力時自動施放：受到的傷害 -55%（堅守時 -60%），並反擊' },
    { name: '腳力', kind: 'passive', lv: 22, rk: 'lv', fx: { moveLess: 0.85 }, desc: '移動消耗體力 -15%' },
    { name: '崩山拳', kind: 'active', type: 'atk', mul: 1.7, duelMul: 1.6, cost: 6, vfx: 'fist', rk: 'duel', req: SKQ.arena(2), reqText: () => `比武（戰鬥系踢館）勝 2 場（${Math.min(2, Skills.arenaWins())}/2）`, desc: '攻擊 ×1.7；擂台上的老手，比武時再 ×1.6' },
  ] },
  jiu: { school: 'fight', skills: [
    { name: '狐火', kind: 'active', lv: 1, type: 'mag', mul: 2.4, cost: 8, vfx: 'foxfire', desc: '術法 ×2.4' },
    { name: '狐仙之眼', kind: 'passive', rk: 'event', req: SKQ.flag('foxGraveJiu'), reqText: '帶九娘在狐仙古林找到小狐冢', fx: { treasure: 1.5 }, desc: '找到寶物的機率 ×1.5' },
    { name: '狐火燎原', kind: 'active', type: 'mag', mul: 1.3, aoe: true, cost: 9, vfx: 'foxstorm', rk: 'explore', req: SKQ.boss('blackfox'), reqText: '降伏狐仙古林的玄尾妖狐', desc: '術法 ×1.3，青色狐火燒向所有敵人' },
  ] },
  tie: { school: 'fight', skills: [
    { name: '破甲錘', kind: 'active', lv: 1, type: 'atk', mul: 1.4, broken: true, cost: 6, vfx: 'hammer', desc: '攻擊 ×1.4，擊碎敵人的防禦' },
    { name: '礦脈直覺', kind: 'passive', rk: 'explore', req: SKQ.flag('meteorTaken'), reqText: '帶姜鐵兒在礦坑找到天外隕鐵', fx: { stone: 1.5 }, biz: { mineOre: 1.5 }, desc: '挖到的石材 ×1.5，在西嶺礦場採集時每種礦石 +1～2' },   // v170：biz.mineOre＝在礦場採集時每種礦石多幾塊（inn-06 的 Mine170，1.5 是 1～2）
    { name: '隕鐵開天錘', kind: 'active', type: 'atk', mul: 1.9, broken: true, cost: 8, vfx: 'meteor', rk: 'event', req: () => !!G.dungeon.flags.tieFather || G.tools.includes('forgehammer'), reqText: '帶姜鐵兒在水晶石窟找到爹的鑄劍爐', desc: '攻擊 ×1.9，擊碎敵人的防禦' },
  ] },
  xuan: { school: 'fight', skills: [
    { name: '五雷正法', kind: 'active', lv: 1, type: 'mag', mul: 1.8, vs: { undead: 1.6, ghost: 1.3 }, cost: 7, vfx: 'thunder', desc: '術法 ×1.8，對殭屍再 ×1.6、對鬼魅再 ×1.3' },
    { name: '鎮邪', kind: 'passive', rk: 'explore', req: SKQ.flag('generalLetter'), reqText: '在荒山古墓深處找到將軍家書', fx: { ward: { undead: 0.8, ghost: 0.8 } }, desc: '受到殭屍、鬼魅的傷害 -20%' },
    { name: '天罡雷陣', kind: 'active', type: 'mag', mul: 1.1, vs: { undead: 1.5, ghost: 1.25 }, aoe: true, cost: 9, vfx: 'thunderstorm', rk: 'aff', req: SKQ.aff('xuan', 70), reqText: '玄塵好感 70', desc: '術法 ×1.1，雷落所有敵人；對殭屍再 ×1.5、對鬼魅再 ×1.25' },
  ] },
  jinling: { school: 'biz', skills: [
    { name: '天才廚藝', kind: 'passive', lv: 1, biz: { job: 'cook', attr: { cook: 8 } }, desc: '掌勺時廚藝 +8' },
    { name: '金鈴快刀', kind: 'active', lv: 37, rk: 'lv', type: 'atk', mul: 1.7, cost: 7, vfx: 'knife', desc: '切菜的快刀拿來砍妖物：攻擊 ×1.7' },
    { name: '御膳真傳', kind: 'passive', rk: 'duel', req: () => G.duelResults[8] === 'win', reqText: '八月踢館贏過御膳房', biz: { job: 'cook', attr: { cook: 4 } }, duelCook: { n: 12 }, desc: '掌勺時廚藝 +4；料理踢館掌勺評分 +12' },
  ] },
  shenyan: { school: 'fight', skills: [
    { name: '鐵尺鎖拿', kind: 'active', lv: 1, type: 'atk', mul: 1.8, vs: { beast: 1.3, undead: 1.3 }, weakDuel: 0.65, cost: 6, vfx: 'chain', desc: '攻擊 ×1.8，對野獸殭屍再 ×1.3；比武時鎖住對手的手腕，對手下一次出手的力道 -35%' },
    { name: '捕快直覺', kind: 'passive', rk: 'aff', req: SKQ.aff('shenyan', 50), reqText: '沈硯好感 50', fx: { ambush: 0.5, money: 1.5 }, desc: '遭到埋伏的機率減半；戰利品銅錢 ×1.5' },
    { name: '擒賊擒王', kind: 'passive', rk: 'story', req: SKQ.boss('zombieking'), reqText: '主線「古墓夜哭」讓殭屍王安息', fx: { duelDmg: 1.15, duelWard: 0.9 }, desc: '比武時全隊傷害 +15%、受到的傷害 -10%' },
  ] },
  ruyan: { school: 'biz', skills: [
    { name: '說書引客', kind: 'passive', lv: 1, biz: { job: 'desk', attr: { charm: 8 } }, desc: '站櫃檯時口才 +8' },
    { name: '驚堂木', kind: 'active', type: 'mag', mul: 1.1, stun: true, bossStun: 0.5, stunText: '被唬得愣在原地', stunFail: '沒被唬住', cost: 5, vfx: 'gavel', rk: 'explore', req: () => Story.newTales() >= 7, reqText: () => `夜間探索帶回 7 段新奇聞（${Math.min(7, Story.newTales())}/7）`, desc: '術法 ×1.1，敵人下回合無法行動（頭目比較唬不住，機率減半）' },
    { name: '滿堂彩', kind: 'passive', rk: 'aff', req: SKQ.aff('ruyan', 70), reqText: '柳如煙好感 70', biz: { job: 'desk', attr: { charm: 4 } }, bizExp: { all: 0.08 }, desc: '站櫃檯時口才再 +4；全店經營經驗 +8%' },
  ] },
  aishan: { school: 'biz', skills: [
    { name: '炭火燒烤', kind: 'passive', lv: 1, biz: { job: 'cook', attr: { cook: 5, speed: 5 } }, desc: '掌勺時廚藝、身法 +5' },
    { name: '彎刀旋舞', kind: 'active', lv: 32, rk: 'lv', type: 'atk', mul: 1.1, aoe: true, cost: 7, vfx: 'scimitar', desc: '攻擊 ×1.1，旋身一刀掃過所有敵人' },
    { name: '駝鈴香料', kind: 'passive', rk: 'aff', req: SKQ.bond('aishan', 2), reqText: '艾山好感 60 的羈絆事件', biz: { job: 'cook', attr: { cook: 4 } }, duelCook: { n: 15, cu: '沙海', cat: '燒烤' }, desc: '掌勺時廚藝 +4；料理踢館做沙海菜或燒烤時評分 +15' },
  ] },
};
// 蘇嵐好感夠高時留下的「青嵐心法」
const QING_GIFT_SKILL = { name: '青嵐劍訣', kind: 'active', lv: 1, type: 'atk', mul: 1.7, crit: true, cost: 6, vfx: 'slash', desc: '蘇嵐留下的劍訣。攻擊 ×1.7，必定會心（等於 ×2.7）' };

// ---------------- 少掌櫃的技能組：學會的技能裡，挑一個主動、一個被動，再加一格自選（v12：最多 3 個） ----------------
// req：額外學習條件（沒有就只看等級）｜reqText：條件說明
const PLAYER_SKILLS = {
  camp:    { name: '野炊', kind: 'active', lv: 1, type: 'heal', base: 14, k: 'cook', mul: 0.3, once: true, vfx: 'soup', desc: '就地煮一鍋熱湯，回復生命（每場一次）' },
  wokguard:{ name: '鐵鍋護身', kind: 'active', lv: 16, type: 'guard', cost: 4, vfx: 'wok', desc: '敵人蓄力時舉起大鐵鍋：受到的傷害 -55%（堅守時 -60%），並反擊' },
  qinglan: { ...QING_GIFT_SKILL, req: () => !!(G.dungeon.flags.qingSkill || (G.companions.qing && G.companions.qing.bonds >= 3)), reqText: '蘇嵐傳授（離開時留下劍訣，或留下且羈絆達 3）' },
  charm:   { name: '定身符', kind: 'active', lv: 22, type: 'mag', mul: 1.1, stun: true, stunText: '被符咒定在原地', stunFail: '震開了符咒', cost: 5, vfx: 'talisman', req: () => !!(G.companions.xuan && G.companions.xuan.bonds >= 1), reqText: '玄塵羈絆 1（跟{她|他}學畫符）', desc: '術法 ×1.1，敵人下回合無法行動' },
  hammer:  { name: '開山錘', kind: 'active', lv: 27, type: 'atk', mul: 1.5, broken: true, cost: 6, vfx: 'hammer', req: () => !!(G.companions.tie && G.companions.tie.bonds >= 1), reqText: '姜鐵兒羈絆 1（她幫你打一把錘子）', desc: '攻擊 ×1.5，擊碎敵人的防禦' },
  thunder: { name: '掌心雷', kind: 'active', lv: 47, type: 'mag', mul: 2, vs: { undead: 1.5, ghost: 1.5 }, cost: 7, vfx: 'thunder', desc: '術法 ×2，對殭屍、鬼魅再 ×1.5' },
  yansword:{ name: '劍氣縱橫', kind: 'active', lv: 1, type: 'atk', mul: 1.5, aoe: true, qi: true, cost: 8, vfx: 'swords', req: () => !!(G.family && G.family.yan), reqText: '拜劍無歸為師（一周目的師徒結局；二周目會繼承）', desc: '劍無歸親傳的入門劍訣：攻擊 ×1.5，打中所有敵人；必定命中，也不會被反震（鏡壁擋得住）' },
  wokfire: { name: '大火爆炒', kind: 'active', lv: 68, type: 'mag', mul: 2.6, cost: 9, vfx: 'wokfire', desc: '熱油四濺的大火，術法 ×2.6' },
  biz:     { name: '生意經', kind: 'passive', lv: 1, bizExp: { self: 0.5, all: 0.1 }, desc: '自己的經營經驗 +50%、全店 +10%' },
  thrift:  { name: '精打細算', kind: 'passive', lv: 27, biz: { job: 'desk', attr: { charm: 6 } }, desc: '站櫃檯時口才 +6' },
  walker:  { name: '行腳商', kind: 'passive', lv: 16, fx: { moveLess: 0.88 }, desc: '移動消耗體力 -12%' },
  sharp:   { name: '眼明手快', kind: 'passive', lv: 32, fx: { crit: 0.1 }, desc: '全隊會心率 +10%' },
  ring:    { name: '擂台架勢', kind: 'passive', lv: 1, fx: { duelDmg: 1.12 }, req: () => Skills.arenaWins() >= 1, reqText: '比武（戰鬥系踢館）勝 1 場', desc: '比武時全隊傷害 +12%' },
  iron:    { name: '鐵布衫', kind: 'passive', lv: 42, fx: { ward: { all: 0.9 } }, desc: '全隊受到的傷害 -10%' },
  fortune: { name: '招財進寶', kind: 'passive', lv: 53, fx: { money: 1.4, treasure: 1.2 }, desc: '戰利品銅錢 ×1.4、找到寶物 ×1.2' },
};
const PLAYER_DEFAULT = { active: 'camp', passive: 'biz' };
// 自選格沒挑的時候，自動帶上學會的技能（依這個順序）
const PLAYER_FREE_AUTO = ['iron', 'sharp', 'wokguard', 'ring', 'walker', 'fortune', 'thrift'];

const Skills = {
  def(id) { return CHAR_SKILLS[id] || CHAR_SKILLS.player; },
  school(id) { return Skills.def(id).school; },
  list(id) {
    if (id === 'player') return Skills.playerEquip().map(k => PLAYER_SKILLS[k]);
    const d = Skills.def(id);
    return d.skills.slice(0, d.max || SKILL_MAX);   // v16：呂布有第四招
  },
  // 比武（戰鬥系踢館）贏了幾場
  arenaWins() {
    if (!G || !G.duelResults || typeof CHALLENGERS === 'undefined') return 0;
    let n = 0; for (let m = 1; m <= 12; m++) if (CHALLENGERS[m - 1] && CHALLENGERS[m - 1].fight && G.duelResults[m] === 'win') n++;
    return n;
  },
  // —— 少掌櫃的技能組 ——
  pCan(k) { const s = PLAYER_SKILLS[k]; return !!s && State.lv('player') >= (s.lv || 1) && (!s.req || s.req()); },
  // v149（2026-12-19 使用者要求）：學會就有用、不用帶在身上的技能（PLAYER_SKILLS 裡寫 always: true，例如姜家鍛法）。
  //   不能放進主動、被動、自選格；舊存檔放在格子裡的當作沒放。技能視窗和夥計卡片另外列一排（Skills.alwaysOn）
  isAlways(k) { const s = PLAYER_SKILLS[k]; return !!(s && s.always); },
  alwaysOn() { return Object.keys(PLAYER_SKILLS).filter((k) => Skills.isAlways(k) && Skills.pCan(k)).map((k) => PLAYER_SKILLS[k]); },
  playerEquip() {
    const e = (G && G.pskills) || {};
    const pick = (kind) => {
      if (e[kind] && PLAYER_SKILLS[e[kind]] && PLAYER_SKILLS[e[kind]].kind === kind && !Skills.isAlways(e[kind]) && Skills.pCan(e[kind])) return e[kind];
      if (kind === 'active' && G && !e.active && Skills.pCan('yansword')) return 'yansword';   // v16：拜師後先帶上師父教的劍訣
      if (kind === 'active' && G && G.dungeon && G.dungeon.flags.qingSkill && !e.active) return 'qinglan';   // 剛學到青嵐劍訣時先帶上
      return PLAYER_DEFAULT[kind];
    };
    const a = pick('active'), p = pick('passive');
    let f = e.free && e.free !== a && e.free !== p && !Skills.isAlways(e.free) && Skills.pCan(e.free) ? e.free : null;
    if (!f && e.free !== 'none') f = PLAYER_FREE_AUTO.find(k => k !== a && k !== p && !Skills.isAlways(k) && Skills.pCan(k)) || null;
    return f ? [a, p, f] : [a, p];
  },
  // slot：'free' 放進自選格；不給就放進同類的格子
  setPlayer(k, slot) {
    const s = PLAYER_SKILLS[k];
    if (!s || s.always || !Skills.pCan(k)) return false;   // v149：學會就有用的技能不放進格子
    const e = Object.assign({}, G.pskills || {});
    const eq = Skills.playerEquip();
    if (slot === 'free') {
      if (eq[0] === k || eq[1] === k) return false;
      e.free = k;
    } else {
      if (eq[2] === k) e.free = eq[s.kind === 'active' ? 0 : 1];   // 跟自選格對調
      e[s.kind] = k;
    }
    G.pskills = e;
    return true;
  },
  // 自己學會的第一招攻擊：自選格沒有自己挑過（也沒有清空過），另外兩格也沒有攻擊招，就放進去。
  //   只在學會的那一刻做一次。以前靠自動補位，30 級學會「掌櫃眼力」的時候會悄悄把它擠掉（2026-12-31）
  firstAtk(k) {
    if ((G.pskills || {}).free || Skills.playerEquip().slice(0, 2).some((x) => ['atk', 'mag'].includes(PLAYER_SKILLS[x].type))) return;
    Skills.setPlayer(k, 'free');
  },
  // 剛滿足條件的少掌櫃技能（升級或劇情後提示用）
  playerNew() {
    G.pskillSeen = G.pskillSeen || {};
    const out = [];
    for (const k in PLAYER_SKILLS) if (Skills.pCan(k) && !G.pskillSeen[k]) { G.pskillSeen[k] = true; if (k !== 'camp' && k !== 'biz') out.push(PLAYER_SKILLS[k]); if (k === 'p_knife') Skills.firstAtk(k); }
    return out;
  },
  // —— 經營經驗加成：self 只算自己、all 全店 ——
  bizExpSelf(id) { let v = 0; for (const s of Skills.learned(id)) if (s.bizExp && s.bizExp.self) v += s.bizExp.self; return v; },
  bizExpAll() { let v = 0; for (const id of State.joined()) { if (!State.available(id)) continue; for (const s of Skills.learned(id)) if (s.bizExp && s.bizExp.all) v += s.bizExp.all; } return v; },
  ok(id, s) {
    if (id !== 'player' && G && G.dungeon && G.dungeon.flags.allSkills) return true;   // 測試用
    return State.lv(id) >= (s.lv || 1) && (!s.req || !!s.req(id));
  },
  reqText(s) {
    const t = typeof s.reqText === 'function' ? s.reqText() : s.reqText;
    const lv = s.lv > 1 ? `Lv ${s.lv}` : '';
    const txt = t ? (lv ? `${lv}・${t}` : t) : lv;
    return (typeof Gender !== 'undefined' && Gender.tx) ? Gender.tx(txt) : txt;
  },
  rkOf(s) { return s.rk || (s.req ? 'story' : 'lv'); },
  learned(id) { return Skills.list(id).filter(s => Skills.ok(id, s)); },
  actives(id) { return Skills.learned(id).filter(s => s.kind === 'active'); },
  // 2026-12-22 平衡：寫著 once 的回復招式（補血、藥膳）一場可以用 HEAL_TIMES 次（招式有寫 times 就照 times），其他 once 招式照舊一次
  HEAL_TIMES: 3,
  spend(b, id, s) {
    if (!s.once) return;
    const k = id + ':' + s.name, c = b.usedN || (b.usedN = {});
    c[k] = (c[k] || 0) + 1;
    if ((s.type !== 'heal' && s.type !== 'regen') || c[k] >= (s.times || Skills.HEAL_TIMES)) b.used[k] = true;
  },
  // 料理踢館：掌勺技能的評分加成
  duelCook(id, r) {
    let n = 0;
    if (!G || !G.companions[id]) return 0;
    for (const s of Skills.learned(id)) {
      const d = s.duelCook; if (!d) continue;
      if ((d.cu || d.cat) && !(r && (r.cuisine === d.cu || r.cat === d.cat))) continue;
      n += d.n;
    }
    return n;
  },
  // 擔任某職位時的能力加成
  bizAttr(id, job) {
    const out = {};
    if (!G || !G.companions[id]) return out;
    for (const s of Skills.learned(id)) if (s.biz && s.biz.job === job && s.biz.attr) for (const k in s.biz.attr) out[k] = (out[k] || 0) + s.biz.attr[k];
    return out;
  },
  bizVal(id, key) { let v = 0; if (!G || !G.companions[id]) return 0; for (const s of Skills.learned(id)) if (s.biz && s.biz[key]) v += s.biz[key]; return v; },
  // 隊伍被動：倍率類取最小／最大，旗標類取有無
  fx(party, key) {
    let v = null;
    for (const id of party) for (const s of Skills.learned(id)) {
      if (!s.fx || s.fx[key] == null) continue;
      const x = s.fx[key];
      if (typeof x === 'boolean') v = v || x;
      else if (typeof x === 'object' && key === 'ward') { v = v || {}; for (const t in x) v[t] = Math.max(0.55, (v[t] == null ? 1 : v[t]) * x[t]); }   // 30m：減傷相乘（最多 -45%）
      else if (typeof x === 'object') { v = v || {}; for (const t in x) v[t] = Math.min(v[t] == null ? 1 : v[t], x[t]); }
      else if (key === 'ambush' || key === 'moveLess' || key === 'duelWard') v = Math.min(v == null ? 1 : v, x);
      else if (key === 'crit' || key === 'snack') v = (v || 0) + x;
      else v = Math.max(v == null ? 1 : v, x);
    }
    return v;
  },
  // 剛解鎖的技能（任何條件）：回傳還沒提示過的，並記下來
  fresh(id) {
    if (id === 'player' || !G || !G.companions[id]) return [];
    G.skSeen = G.skSeen || {};
    const seen = G.skSeen[id] || (G.skSeen[id] = []);
    const out = [];
    Skills.list(id).forEach((s, i) => {
      if (seen.includes(s.name) || !Skills.ok(id, s)) return;
      seen.push(s.name);
      if (i > 0) out.push(s);
    });
    if (out.length && typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('✨', `${State.name(id)}學會新技能「${out.map(s => s.name).join('、')}」`);
    return out;
  },
  // 全隊檢查一遍（每天打烊、夜探回來時）：回傳 [{ id, s }]
  sweep() {
    const out = [];
    if (!G) return out;
    const first = !G.skSeen;
    for (const id of State.joined()) {
      if (id === 'player') continue;
      const known = !!(G.skSeen && G.skSeen[id]);   // v157：剛加入的人第一次記錄，原本就會的不算新學會（也不會跳卡片，見 inn-01 v25ops）
      const got = Skills.fresh(id);
      if (!first && known) for (const s of got) out.push({ id, s });
    }
    return out;
  },
  sweepHTML() {
    return Skills.sweep().map(({ id, s }) => `<div class="rumor good">✨ ${U.esc(State.name(id))}學會了新技能「${s.name}」！<small>（${RK_ICON[Skills.rkOf(s)]} ${U.esc(Skills.reqText(s))}）${U.esc(s.desc)}</small></div>`).join('');
  },
  // 升級時解鎖的技能
  newAt(id, fromLv, toLv) {
    if (id === 'player') return Object.values(PLAYER_SKILLS).filter(s => (s.lv || 1) > fromLv && (s.lv || 1) <= toLv && (!s.req || s.req()));
    return Skills.fresh(id);
  },
  // 介面：技能條目
  html(id, compact) {
    const sc = Skills.school(id);
    const rows = Skills.list(id).map(s => {
      const ok = Skills.ok(id, s);
      const kind = s.kind === 'active' ? '主動' : '被動';
      const why = ok ? '' : `・🔒 ${RK_ICON[Skills.rkOf(s)]} ${U.esc(Skills.reqText(s))}`;
      return `<div class="sk ${ok ? '' : 'lock'} ${s.kind}"><b>${s.kind === 'active' ? '⚔' : '◆'} ${s.name}</b><small>${kind}${why}</small>${compact ? '' : `<span>${s.desc}</span>`}</div>`;
    }).join('');
    const sw = id === 'player' ? '<button class="job sk-sw" data-act="pskills">切換技能</button>' : '';
    return `<div class="sks">${sc ? `<span class="school ${sc}">${SCHOOL_NAME[sc]}</span>` : ''}${rows}${sw}</div>`;   // v156：少掌櫃沒有系別
  },
  short(id) { return Skills.list(id).map(s => Skills.ok(id, s) ? s.name : `🔒${s.name}`).join('・'); },
};

// ---------------- 戰鬥藥品 ----------------
// 自動戰鬥中，有人的體力低於設定比例時會先用回復技能，再用藥品
const POTIONS = {
  salve:  { name: '金創藥',     heal: 40,  price: 45,  desc: '生命 +40' },   // v147：35 → 40（2026-12-18 使用者要求）
  pill:   { name: '回春丹',     heal: 80,  price: 140, desc: '生命 +80' },
  elixir: { name: '九轉還魂丹', heal: 999, price: 0,   desc: '全隊生命全滿' },
};
const POTION_ORDER = ['salve', 'pill', 'elixir'];
const HEAL_AT_OPTS = [0.3, 0.5, 0.7];

// ---------------- 戰法（v7）：出門前或戰鬥中都能切換 ----------------
// dmg 造成傷害倍率｜taken 受到傷害倍率｜heal 自動補血門檻的增減｜back 頂住頭目蓄力的那一招以後，每個人下一次出手的倍率（Explore.heldOff）
const TACTICS = {
  balanced: { name: '均衡', dmg: 1,    taken: 1,    heal: 0,    desc: '攻守兼顧：敵人蓄力時全隊防禦。' },
  assault:  { name: '猛攻', dmg: 1.15, taken: 1.3,  heal: -0.1, desc: '全力進攻，造成和受到的傷害都會增加。敵人蓄力時也不會停手（護體技能照用）。' },
  guard:    { name: '堅守', dmg: 0.8,  taken: 0.75, heal: 0.1,  back: 1.4, desc: '穩住陣腳，造成和受到的傷害都會減少，也會提早補血。頂住頭目蓄力的重擊以後，會趁機反打。' },
  break:    { name: '破招', dmg: 0.95, taken: 1,    heal: 0,    desc: '專找對手的破綻，優先使用破甲、定身和剋制的招式，一般攻擊會稍微弱一點。' },
};
const TACTIC_ORDER = ['balanced', 'assault', 'guard', 'break'];

// ---------------- 頭目特性（v7）：沒有對策很難打贏 ----------------
const BOSS_MECH = {
  armor:   { name: '熔岩甲殼', tip: '熔岩石魔身上有一層熔岩甲殼，刀劍拳腳很難打穿。甲殼被打碎後，過幾回合會重新長回來。' },
  regen:   { name: '屍氣再生', tip: '殭屍王每回合都會回復一些生命。' },
  evade:   { name: '幻影身法', tip: '玄尾妖狐的身法很快，攻擊常常會被牠閃開。牠蓄力後的重擊會魅惑隊員，被魅惑的人下一回合不能行動。' },
  plate:   { name: '偃甲修復', tip: '偃甲巨像全身包著銅甲，受到的傷害會減少。每隔幾回合，它會修好身體，重新裝上銅甲。' },
  reflect: { name: '劍意反震', tip: '無名劍魄有劍意護身，被刀劍拳腳打中時，會把一部分傷害反彈回隊伍。' },
  double:  { name: '星獸連擊', tip: '出手非常快，每回合會攻擊兩次。' },
  enrage:  { name: '戰魂狂怒', tip: '畫戟戰魂每過一回合，攻擊力就會再提高一些。' },
};

// ---------------- 自動戰鬥：每位隊員這回合要做什麼 ----------------
// 回傳 { kind: 'attack' | 'skill' | 'defend' | 'potion', skill, potion }
function autoPlan(id, b, r) {
  const T = TACTICS[G.tactic] ? G.tactic : 'balanced', TT = TACTICS[T];
  const healAt = Math.max(0.15, Math.min(0.85, (G.healAt || 0.5) + TT.heal));
  const th = healAt + (b.charging ? 0.15 : 0);   // 敵人蓄力時提早補血
  const low = Explore.hpLow ? Explore.hpLow(r, th) : r.pool < r.pool0 * th;   // v42c：有人掉到門檻以下就補
  // v25：主動技能耗真氣（不夠就放不出來）
  const all = Skills.actives(id).filter(s => !s.once || !b.used[id + ':' + s.name]);
  const qiNow = Explore.qiLeft(id, r);
  const acts = all.filter(s => qiNow >= Explore.qiCost(s));
  const potOK = !b.potionUsed && (b.potLeft == null || b.potLeft > 0);
  if (low) {
    const h = acts.find(s => s.type === 'heal');
    if (h) return { kind: 'skill', skill: h };
    if (!b.potionUsed && (b.potLeft == null || b.potLeft > 0)) {
      const deficit = r.pool0 - r.pool;
      const order = deficit >= 70 ? ['pill', 'salve', 'elixir'] : ['salve', 'pill', 'elixir'];
      if (r.pool < r.pool0 * 0.15) order.unshift('elixir');
      const p = order.find(k => (G.potions[k] || 0) > 0);
      if (p) return { kind: 'potion', potion: p };
    }
  }
  // v25：真氣見底——硬仗（頭目、精英、比武）裡先吞回氣藥，其他時候就普攻撐著
  const dry = all.length > 0 && !acts.some(s => s.type === 'atk' || s.type === 'mag' || s.type === 'heal');
  if (dry && potOK && (b.boss || b.elite || r.arena) && all.some(s => s.type === 'atk' || s.type === 'mag' || s.type === 'heal')) {
    const q = Object.keys(POTIONS).filter(k => POTIONS[k].qi && (G.potions[k] || 0) > 0).sort((x, y) => POTIONS[x].qi - POTIONS[y].qi)[0];
    if (q) return { kind: 'potion', potion: q };
  }
  const guard = acts.find(s => s.type === 'guard');
  if (b.charging) {
    if (guard) return { kind: 'skill', skill: guard };
    const st = acts.find(s => s.stun);
    if (st && !b.stunTried && !Explore.stunImmune(b)) return { kind: 'skill', skill: st };
    const cut = acts.find(s => s.interrupt);   // v44：打斷蓄力的招式
    if (cut && b.boss && !b.stunTried) return { kind: 'skill', skill: cut };
    const wk = acts.find(s => s.weak);   // v44：先削弱牠蓄的這一招
    if (wk && b.boss && !(b.weak < 1)) return { kind: 'skill', skill: wk };
    if (T !== 'assault') return { kind: 'defend' };   // 猛攻：蓄力也不停手
  }
  // 2026-12-26（作者）：「堅守」原本護體每回合都撐著，那個人就一直沒空出手，首領戰拖到最後一定輸。現在跟別的戰法一樣只在蓄力時用，改成頂住以後反打
  { const bf = acts.find(s => s.type === 'buff'); if (bf && !(b.buffMul > 1) && (b.boss || b.elite || Explore.liveAdds(b).length)) return { kind: 'skill', skill: bf }; }   // v21：先奏樂
  const vsOf = (s) => { if (!s.vs) return 1; for (const t of b.tags) if (s.vs[t]) return s.vs[t]; return 1; };
  const atk = acts.filter(s => s.type === 'atk' || s.type === 'mag');
  if (T === 'break' && atk.length) {
    const br = atk.find(s => s.broken && !b.broken);
    if (br && (b.boss || b.def > 4)) return { kind: 'skill', skill: br };
    if (b.mech === 'regen') { const v = atk.find(s => vsOf(s) > 1); if (v) return { kind: 'skill', skill: v }; }
  }
  const thr = T === 'assault' ? 0.12 : T === 'guard' ? 0.4 : 0.3;
  if (atk.length) {   // v25：技能不再耗體力，不必留力
    // 挑這隻敵人身上最划算的技能
    const val = (s) => {
      const live = Explore.liveAdds(b), mir = (x) => Explore.mirror ? Explore.mirror(x) : false;
      let m = (s.converge && !live.length ? s.converge : (s.mul || 1)) * vsOf(s);   // v13：萬劍歸宗對單一敵人
      if (s.crit) m *= s.crit === true ? 1.6 : 1 + 0.6 * s.crit;      // v13：必會心（v102：寫數字就照會心的機會算）
      if (r.arena && s.duelMul) m *= s.duelMul;                       // v12：比武加成
      if (s.aoe) m *= (mir(b) ? 0 : 1) + 0.8 * live.filter(a => !mir(a)).length;   // v12：全體攻擊（v16：鏡壁擋下的不算）
      else if (live.length && G.tactic !== 'assault' ? mir(Explore.target(b)) : mir(b)) m *= 1.15;   // v16：鏡壁只能靠單體攻擊打破
      const fx = s.sk69;   // 2026-12-30：招式的附加效果
      if (fx) {
        const x = live.length && G.tactic !== 'assault' ? Explore.target(b) : b;
        if (fx.ramp) m *= 1 + fx.ramp.k * Math.min(fx.ramp.max, SK69.rampN(x, id, fx.ramp) + 1);
        if (fx.dot) m += m * fx.dot.k * (SK69.dotBy(x, id) ? 1 : fx.dot.n || 3);
        if (fx.mark) m += fx.mark.v * 4;
        if (fx.critK) m *= 1 + (fx.critK - 1) * 0.5;
        if (fx.grudge && b.hurt69 && b.hurt69[id]) m *= fx.grudge.mul;
        if (fx.riposte && b.held69 && b.held69[id]) m *= fx.riposte.mul;
      }
      if (s.pierce) m += 0.3;   // v16：無視防禦
      if (s.shatter && (live.length && G.tactic !== 'assault' ? mir(Explore.target(b)) : mir(b))) m += 1.2;   // v16：先射碎鏡壁
      if (r.arena && s.weakDuel) m += 0.5;
      if (s.broken && !b.broken) m += (b.mech === 'armor' || b.mech === 'plate') ? 1.5 : 0.6;
      if (s.stun && !Explore.stunImmune(b)) m += 0.4;
      if (b.mech === 'regen' && vsOf(s) > 1) m += 1;
      if (b.mech === 'armor' && !b.broken && s.type === 'mag') m *= 1.5;
      if (b.mech === 'reflect' && s.type !== 'mag' && !s.qi) m *= 0.75;
      if (b.mech === 'evade' && s.type !== 'mag' && !s.sure && !s.qi) m *= T === 'break' ? 0.88 : 0.55;
      if (b.mech === 'tide' && !s.qi && Explore.tideHigh(b) !== (s.type === 'mag')) m *= T === 'break' ? 0.7 : 0.45;
      return m * (s.type === 'mag' ? Explore.mag(id) : Explore.atk(id));
    };
    atk.sort((a, c) => val(c) - val(a));
    if (atk[0].aoe && val(atk[0]) <= 0) return { kind: 'attack' };   // v16：全被鏡壁擋下，不如普攻
    if (b.hp > Explore.atk(id) * 1.3 || b.boss || T === 'assault' || (atk[0].aoe && Explore.liveAdds(b).length)) return { kind: 'skill', skill: atk[0] };
  }
  return { kind: 'attack', dry };
}
