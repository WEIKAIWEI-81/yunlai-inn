// 劇情第 1 包：原本的 3 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v25quests、v25questsb、v25saga

;
// ===== [v25quests.js] 夥伴專屬支線、閒聊與住客台詞 =====
// ============================================================
//  v25：夥伴的專屬支線、知己與戀人、夜晚閒聊的「✦」標示、追加對話
//  ・每位夥伴一條專屬支線（MATE_QUESTS）：夜裡找他閒聊就會往下走一步，補上他的身世
//    v108：分兩段。好感 40（少數人 35、45）開始第一段；第一段走完、好感 70 才開始第二段；兩步之間至少隔三天
//    （MateQuest.split／phase／gateAff／gapOK；同一天不連演好幾段在 v108phase.js）
//  ・專屬支線沒走完之前，好感 100 的心意事件只能成為「知己」（v103 以前是 95）；走完之後再聊一次，才會聽到真正的告白
//  ・夜晚的夥伴卡：今晚找他聊會有特別的事（支線、羈絆事件、告白…），「閒聊」鈕上會亮起 ✦
//  ・CHAT_MORE：夜晚閒聊追加台詞；LODGER_LINES_MORE：住客追加台詞
//  ・修正：蘇嵐留在客棧、羈絆到 3 時，少掌櫃會「無聲無息」學會青嵐劍訣 → 改成蘇嵐夜裡親自傳授的一段劇情
//  本檔負責的夥伴（COMPANION_ORDER 前 15 位）：
//    lian qing mo miao shan jiu tie xuan jinling shenyan ruyan aishan baizhi moyu aniu
//  後 15 位的資料在 v25questsb.js（直接 Object.assign(MATE_QUESTS, …)、Object.assign(CHAT_MORE, …)）
//
//  資料格式：
//  MATE_QUESTS[id] = { title, teaser, start: { aff, day, days, cond }, steps: [{ hint, aff, cond, need: { item: {…}, stone, money }, lines, reward }], backstory: [...], hold: [...] }
//    start.day＝最早第幾天（G.day）、start.days＝加入後至少幾天；lines 可以是陣列或回傳陣列的函式
//    reward：{ aff, rep, money, stone, po, attr: ['cook', 3]（經營能力，0～100 刻度；也可以是戰鬥能力 wu/ling/def/agi/spd/per）,
//             items: { honey: 2 }, potions: { salve: 1 }, recipe: 'rid', gear: ['weapon'|'trinket', id] }
//    hold：專屬支線沒完成時，心意事件改播的台詞（可省略，預設是不帶口吻的旁白）
//  CHAT_MORE[id] = ['台詞', { t: '台詞', aff: [min, max], season: 0～3, fest: true, rain: true, cond: () => bool }, …]
//  （載入順序：… → v25cook → v25quests → v25questsb → v25saga → …）
// ============================================================

const MATE_QUESTS = {};
const CHAT_MORE = {};
const LODGER_LINES_MORE = {};
const MQ_ATTR_NAME = { cook: '廚藝', speed: '身法', charm: '口才', str: '體魄', art: '才藝', wu: '武力', ling: '靈力', def: '防禦', agi: '矯健', spd: '迅捷', per: '洞察' };

const MateQuest = {
  n(id) { return (G && G.mq && G.mq[id]) || 0; },
  def(id) { return MATE_QUESTS[id] || null; },
  has(id) { const q = MATE_QUESTS[id]; return !!(q && q.steps && q.steps.length); },
  // 沒有專屬支線的人視為已完成（不擋感情線）
  done(id) { return !MateQuest.has(id) || MateQuest.n(id) >= MATE_QUESTS[id].steps.length; },
  started(id) {
    const q = MATE_QUESTS[id], c = G && G.companions[id];
    if (!q || !c) return false;
    if (MateQuest.n(id) > 0) return true;
    const s = q.start || {};
    if (s.aff != null && c.aff < s.aff) return false;
    if (s.day != null && G.day < s.day) return false;
    if (s.days != null && G.day - (c.joinedDay || 0) < s.days) return false;
    if (s.cond && !s.cond()) return false;
    return true;
  },
  step(id) { const q = MATE_QUESTS[id]; return q && q.steps[MateQuest.n(id)] || null; },
  // ---------- v108：專屬支線分兩段 ----------
  //  第一段：好感到開頭的門檻（大多是 40）就開始；第二段：第一段走完、好感 70 才開始
  //  原本每一步各自的好感門檻（55、68、80、88…）不再看；同一個人的兩步之間至少隔 GAP 天
  //  分段點：原本好感門檻在 70 以下的步驟算第一段；全部都在 70 以下的人，最後一步歸第二段
  P2_AFF: 70,
  GAP: 2,   // v138（2026-12-18 使用者要求）：3 天改成 2 天
  // v138：這一步的條件都齊了（要準備的東西也備好了）、可是離上一步還不到 GAP 天，那天第一次找本人閒聊時說的話（MateQuest.prep）
  PREP: {
    lian: [['lian', '少掌櫃，阿蓮有話想跟你說，可是還沒想好要從哪裡說起……過一兩天再講給你聽，好不好？']],
    qing: [['qing', '等、等一下！你先別問啦！我想好要怎麼說，就去找你。']],
    mo: [['mo', '掌櫃的，有件事在下還沒有想清楚，現在說只會說得亂七八糟。請再等在下一兩天。']],
    miao: [['miao', '吶，再等一下下。我想先跟老桃樹說說話，想好了再告訴你。']],
    shan: [['shan', '小掌櫃，俺心裡有件事還沒擺平。你再等俺一兩天，成不？']],
    jiu: [['jiu', '急什麼呀，小掌櫃。姊姊總得先打扮打扮，才好往下說。過一陣子再來找我吧。']],
    tie: [['tie', '少掌櫃，下一錘要敲在哪裡，我還沒看準！等我在爐子前面蹲一晚，想通了就跟你說。']],
    xuan: [['xuan', '少掌櫃先別急。貧道得先打坐一晚，把心靜下來。等貧道準備好了，自然會跟你說。']],
    jinling: [['jinling', '催什麼催！本小姐……本小姐還沒決定要不要講。過兩天再來問！']],
    shenyan: [['shenyan', '有件事，我得先自己從頭想一遍。等我理出頭緒，再跟你說。']],
    ruyan: [['ruyan', '少掌櫃別急，好戲都要先暖場。等我把詞兒順一順，再說給你聽。']],
    aishan: [['aishan', '少掌櫃，好饢要先醒麵，我這顆心也得醒一醒。再等我一兩天吧！']],
    baizhi: [['baizhi', '別急。藥方要想好了才能下筆，這件事也一樣。過兩天再來找我。']],
    moyu: [['moyu', '……再等等。話還沒想好。']],
    aniu: [['aniu', '少掌櫃，俺、俺還得再想想該怎麼開口……你再等俺一下下！']],
    sunpo: [['sunpo', '哎喲，你這孩子比婆婆還急。婆婆年紀大了，做什麼都慢，再讓婆婆緩一緩。']],
    hongxiao: [['hongxiao', '急什麼？姑奶奶今天不想講。哪天想講了，自然會叫你。']],
    xiaoqi: [['xiaoqi', '嘿嘿，少掌櫃別急嘛！我還得先把肚子裡的話排排隊，過兩天再說！']],
    qiushui: [['qiushui', '……我說話慢。過兩天，等我想好了再說。']],
    laohuai: [['laohuai', '急不得，急不得。種樹要等季節，老頭子的話也得等一等。']],
    xiefu: [['xiefu', '少掌櫃。謝夫還在準備下一件事，進度尚未完成。請再稍候。']],
    lubu: [['lubu', '少掌櫃，吾還沒想好。等吾想清楚了，再跟汝說。']],
    haire: [['haire', '我還得先翻一翻名冊，把該想的想清楚。再等我一兩天吧。']],
    mohui: [['mohui', '……再等一等。有些話，我得先對著自己照一照，才說得出口。']],
    tiangu: [['tiangu', '少掌櫃，糖水要慢慢熬，話也得慢慢想。你再等我一兩天吧。']],
    hailao: [['hailao', '別催別催！出海前都得先看天色，這件事也一樣。過兩天再說！']],
    zhongwan: [['zhongwan', '讓我再數一數日子。數好了，我就告訴你。']],
    guqu: [['guqu', '弦還沒調好，話也還沒想好。請再等我兩天。']],
    huiming: [['huiming', '施主有心了。貧僧還得再想一想，過兩天再說吧。']],
    xueshou: [['xueshou', '……本座的意思是，本座還在想。想好了，本座自己會去找你。']],
  },
  // 這一步要備料、而且料已經齊了的時候改說這一句（沒有寫的人照上面那一句）
  PREP_ITEM: {
    lian: [['lian', '少掌櫃，東西都齊了，謝謝你。可是阿蓮心裡還有點慌……讓阿蓮再想個一兩天，好不好？']],
    mo: [['mo', '東西都備齊了？多謝掌櫃的。只是在下還沒想好該怎麼開口，請再等在下一兩天。']],
    shan: [['shan', '小掌櫃，東西俺都瞧見啦。先擱著，俺心裡還沒擺平，過一兩天再動手，成不？']],
    tie: [['tie', '少掌櫃，石材夠了！可是爐子還沒燒熱，再等我一兩天，馬上就能開工！']],
    jinling: [['jinling', '東西備齊了又怎樣？本小姐今天沒有心情。過兩天再來問！']],
    shenyan: [['shenyan', '東西都齊了？多謝。先放著，過兩天等我忙完，再來找我。']],
    aishan: [['aishan', '少掌櫃，料都齊了！可是好饢要先醒麵，急不得的。再等我一兩天吧！']],
    baizhi: [['baizhi', '東西都齊了？好，先放著。我把方子再看一遍，過兩天再來找我。']],
    moyu: [['moyu', '……東西夠了。再等等，還不到時候。']],
    aniu: [['aniu', '少掌櫃，東西都有了！可是俺、俺得先練習一下怎麼講……你再等俺一下下！']],
    sunpo: [['sunpo', '都備好啦？哎喲，你這孩子比婆婆還急。先放著，過兩天婆婆再叫你。']],
    qiushui: [['qiushui', '……謝謝。東西先放著，過兩天再用。']],
    lubu: [['lubu', '東西都齊了？好！先擺著，等吾把話想好了，再叫汝來。']],
    haire: [['haire', '謝謝你，東西都齊了。我想挑一個安靜的晚上，再等我一兩天吧。']],
    tiangu: [['tiangu', '少掌櫃，料都齊了，可是熬糖水急不得。你再等我一兩天吧。']],
    hailao: [['hailao', '料都湊齊啦？別催別催，出海前也要先看天色。過兩天就動手！']],
  },
  // 今晚找他閒聊時要不要說「再給我一點準備時間」：條件齊了、只差天數，而且今天還沒說過
  prep(id) {
    if (!G || id === 'player' || !MateQuest.PREP[id] || !State.available(id)) return null;
    if (!MateQuest.stepOK(id) || MateQuest.gapOK(id)) return null;
    if (G.mqPrep && G.mqPrep[id] === G.day) return null;
    const nd = MateQuest.step(id).need || {};
    return ((nd.item || nd.stone) && MateQuest.PREP_ITEM[id]) || MateQuest.PREP[id];
  },
  // 還要等幾晚（1＝明天晚上）
  gapLeft(id) { const d = (G && G.mqDay || {})[id]; return d == null ? 0 : Math.max(0, MateQuest.GAP - (G.day - d)); },
  split(id) {
    const q = MATE_QUESTS[id]; if (!q || !q.steps || !q.steps.length) return 0;
    const st = q.steps; let k = 0;
    while (k < st.length && (st[k].aff != null ? st[k].aff : 0) < MateQuest.P2_AFF) k++;
    if (k >= st.length && st.length > 1) k = st.length - 1;
    return Math.max(1, Math.min(k, st.length));
  },
  phase(id, i) { return (i == null ? MateQuest.n(id) : i) < MateQuest.split(id) ? 1 : 2; },
  // 第 i 步（預設是現在這一步）要的好感
  gateAff(id, i) {
    const q = MATE_QUESTS[id]; if (!q) return 0;
    if (MateQuest.phase(id, i) === 2) return MateQuest.P2_AFF;
    return q.start && q.start.aff != null ? q.start.aff : 40;
  },
  // 上一步之後隔了幾天了沒（不夠的話今晚不會往下走）
  gapOK(id) { const d = (G && G.mqDay || {})[id]; return d == null || G.day - d >= MateQuest.GAP; },
  needText(s) {
    const nd = s && s.need; if (!nd) return '';
    const p = [];
    if (nd.item) for (const k in nd.item) p.push(`${INGREDIENTS[k] ? INGREDIENTS[k].name : k}×${nd.item[k]}`);
    if (nd.stone) p.push(`石材 ${nd.stone}`);
    if (nd.money) p.push(`${nd.money} 文`);
    return p.join('、');
  },
  needOK(s) {
    const nd = s && s.need; if (!nd) return true;
    if (nd.item) for (const k in nd.item) if ((G.stock[k] || 0) < nd.item[k]) return false;
    if (nd.stone && G.stone < nd.stone) return false;
    if (nd.money && G.money < nd.money) return false;
    return true;
  },
  // 這一步的條件都到了嗎（不看「今天聊過沒」）
  stepOK(id) {
    const c = G && G.companions[id], s = MateQuest.step(id);
    if (!c || !s || id === 'player' || !MateQuest.started(id)) return false;
    if (c.aff < MateQuest.gateAff(id)) return false;   // v108：只看這一段的門檻（40／70）
    if (s.needAff != null && c.aff < s.needAff) return false;   // v176：這一步自己另外要的好感（拾光的第四步）
    if (s.walk) return false;   // v176：這一步要帶本人走進祕境的某一層才演，夜裡聊不會往下走（story-11 的 v176shiguang）
    if (s.cond && !s.cond()) return false;
    return MateQuest.needOK(s);
  },
  // 今晚找他聊，支線會往下走一步。v202：這一步旁邊還有別人要開口的，那個人也要在店裡
  ready(id) { return MateQuest.stepOK(id) && MateQuest.gapOK(id) && State.available(id) && !MateQuest.missing(id).length; },
  missing(id) { const s = MateQuest.step(id); return s ? Here202.off(id, typeof s.lines === 'function' ? s.lines() : s.lines) : []; },
  // 前三段羈絆事件也一樣：旁邊要開口、現在不在店裡的人
  bondMissing(id) { const c = G.companions[id], e = c && BOND_EVENTS[id] && BOND_EVENTS[id][c.bonds]; return e ? Here202.off(id, e.lines) : []; },
  // 專屬支線完成後，補上之前沒說出口的告白
  //   v136：好感 100 時先擋下來的（羈絆還是 3）一定會告白，少掌櫃已經有戀人的話，告白那一段會是當知己的版本；
  //   改版前先當了知己的存檔（G.confidant 還在）照舊：少掌櫃已經有戀人就不再問
  confessReady(id) {
    const c = G && G.companions[id];
    if (!(c && G.mqHold && G.mqHold[id] && MateQuest.done(id) && c.aff >= 100 && State.available(id))) return false;
    if (G.mqDay && Number.isFinite(G.mqDay[id]) && G.day <= G.mqDay[id]) return false;   // v138：支線最後一段聊完的隔天以後才告白
    if (typeof Cycle !== 'undefined' && !Cycle.canLove(id) && typeof C1_LEGENDS !== 'undefined' && C1_LEGENDS.includes(id)) return false;
    return G.confidant && G.confidant[id] ? !G.partner : c.bonds === 3;
  },
  // v136：好感 100 的心意事件要不要先擋下來（有專屬支線、還沒走完；家人型的夥伴也一樣）。跟現在有沒有戀人無關
  holdNow(id) {
    const R = typeof ROMANCE !== 'undefined' && ROMANCE[id];
    if (!R || !MateQuest.has(id) || MateQuest.done(id)) return false;
    return !(typeof Cycle !== 'undefined' && !Cycle.canLove(id) && typeof C1_LEGENDS !== 'undefined' && C1_LEGENDS.includes(id));
  },
  // 這位夥伴的心意事件，現在會不會走「戀人」的那條路（會的話，支線沒完成就先擋成知己）
  romantic(id) {
    const R = typeof ROMANCE !== 'undefined' && ROMANCE[id];
    if (!R || !G || (G.partner && G.partner !== id)) return false;
    const met = typeof Cycle === 'undefined' || Cycle.canLove(id);
    if (!met && typeof C1_LEGENDS !== 'undefined' && C1_LEGENDS.includes(id)) return false;
    if (id === 'yan') return typeof Hearts !== 'undefined' && Hearts.ready('yan');
    return !R.family && !!R.ask;
  },
  // 今晚找他閒聊會發生的特別事件（沒有就回傳 null）：'qing' 蘇嵐的去留｜'teach' 傳授劍訣｜'confess' 告白｜'quest' 專屬支線｜'bond' 羈絆事件｜'heart' 心意事件
  mark(id) {
    const c = G && G.companions[id];
    if (!c || id === 'player' || !State.available(id)) return null;
    if (id === 'qing' && typeof Story !== 'undefined' && Story.qingHesitate && Story.qingHesitate()) return 'qing';
    if (MateQuest.confessReady(id)) return 'confess';
    if (MateQuest.teachReady(id)) return 'teach';
    if (MateQuest.ready(id)) return 'quest';
    if (c.bonds === 3 && G.mqHold && G.mqHold[id] && MateQuest.holdNow(id)) return null;   // v136：話已經嚥回去一次了，等支線走完
    const gain = G.chattedToday && G.chattedToday[id] ? 1 : (typeof Aff42 !== 'undefined' ? Aff42.amt(3) : 3), aff = Math.min(100, c.aff + gain);
    const th = [30, 60, 90, 100][c.bonds];   // v103：心意事件從好感 95 改成 100
    if (th == null || aff < th || typeof BOND_EVENTS === 'undefined' || !BOND_EVENTS[id]) return null;
    if (id === 'qing' && c.bonds >= 1 && typeof Story !== 'undefined' && !Story.f('qingChoice')) return null;
    if (c.bonds < 3) return MateQuest.bondMissing(id).length ? null : 'bond';
    if (typeof Hearts !== 'undefined' && typeof HEART_Q !== 'undefined' && HEART_Q[id] && !Hearts.over(id) && !Hearts.ready(id)) {
      const met = typeof Cycle === 'undefined' || Cycle.canLove(id);
      if (met || !(typeof C1_LEGENDS !== 'undefined' && C1_LEGENDS.includes(id))) return Hearts.st(id).wait != null ? null : 'heart';
    }
    return typeof ROMANCE !== 'undefined' && ROMANCE[id] ? 'heart' : null;
  },
  MARK_TIP: { qing: '今晚，蘇嵐好像有心事', teach: '今晚有話想對你說', confess: '今晚有話想對你說', quest: '今晚有心事想說', bond: '今晚會有特別的事', heart: '今晚有話想對你說' },

  // 發獎勵，回傳說明文字
  give(id, rw) {
    const c = G.companions[id], got = [];
    if (!rw) return got;
    if (rw.aff) { Aff.add(c, rw.aff); got.push(`好感 +${rw.aff}`); }
    if (rw.attr) {
      const [k, n] = rw.attr;
      const biz = k in c.attr || ['cook', 'speed', 'charm', 'str', 'art'].includes(k);
      // v159：經營能力照個人上限加，加不上去就不寫「+」
      if (biz) { const d = Caps.gainAttr(id, k, n); if (d > 0) got.push(`${State.name(id)}的${MQ_ATTR_NAME[k] || k} +${Caps.disp(d)}`); }
      else { const b0 = (State.cb(id) || {})[k], b1 = Martial.add(id, k, n), d = Number.isFinite(b0) ? Math.round(b1 - b0) : 0; if (d > 0) got.push(`${State.name(id)}的${MQ_ATTR_NAME[k] || k} +${d}`); }
    }
    if (rw.rep) { G.rep = Math.max(0, G.rep + rw.rep); got.push(`名聲 +${rw.rep}`); }
    if (rw.money) { G.money = Math.max(0, G.money + rw.money); got.push(`${rw.money} 文`); }
    if (rw.stone) { G.stone += rw.stone; got.push(`石材 +${rw.stone}`); }
    if (rw.po) { const n = typeof Soul !== 'undefined' ? Soul.give(rw.po) : (G.po = (G.po || 0) + rw.po, rw.po); got.push(`魄 +${n}`); }
    if (rw.items) for (const k in rw.items) { G.stock[k] = (G.stock[k] || 0) + rw.items[k]; got.push(`${INGREDIENTS[k] ? INGREDIENTS[k].name : k}×${rw.items[k]}`); }
    if (rw.potions) for (const k in rw.potions) { G.potions[k] = (G.potions[k] || 0) + rw.potions[k]; got.push(`${typeof POTIONS !== 'undefined' && POTIONS[k] ? POTIONS[k].name : k}×${rw.potions[k]}`); }
    if (rw.recipe && typeof RECIPE !== 'undefined' && RECIPE[rw.recipe] && State.learn(rw.recipe)) got.push(`學會「${RECIPE[rw.recipe].name}」`);
    if (rw.tool && TOOLS[rw.tool] && State.gainTool(rw.tool)) got.push(`道具「${TOOLS[rw.tool].name}」`);   // v158：專屬支線給的採集道具（Gather158.QUEST）
    if (rw.gear) {
      const [kind, gid] = rw.gear;
      let nm = null;
      if (typeof Gear !== 'undefined' && Gear.give) nm = Gear.give(kind, gid);
      else if (kind === 'weapon' && typeof Armory !== 'undefined' && typeof WEAPONS !== 'undefined' && WEAPONS[gid]) nm = Armory.give(gid);
      else if (kind === 'trinket') { G.trinkets = G.trinkets || []; G.trinkets.push(gid); nm = (typeof TRINKETS !== 'undefined' && TRINKETS[gid] && TRINKETS[gid].name) || gid; }
      if (nm) got.push(`${kind === 'weapon' ? '兵器' : '飾品'}「${typeof nm === 'string' ? nm : gid}」`);
    }
    return got;
  },
  // 走一步（不管介面）：扣交付的東西、發獎勵、記錄。回傳 { lines, got, finished }
  advance(id) {
    const q = MATE_QUESTS[id], s = MateQuest.step(id);
    if (!q || !s) return null;
    G.mq = G.mq || {}; G.mqDay = G.mqDay || {};
    const lines = (typeof Order35 !== 'undefined' ? Order35.lines(s) : typeof s.lines === 'function' ? s.lines() : s.lines).map(l => [...l]);
    const nd = s.need;
    if (nd) {
      if (nd.item) for (const k in nd.item) G.stock[k] = Math.max(0, (G.stock[k] || 0) - nd.item[k]);
      if (nd.stone) G.stone = Math.max(0, G.stone - nd.stone);
      if (nd.money) G.money = Math.max(0, G.money - nd.money);
    }
    const got = MateQuest.give(id, s.reward);
    G.mq[id] = MateQuest.n(id) + 1;
    G.mqDay[id] = G.day;
    const finished = MateQuest.done(id);
    if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('✦', finished ? `${State.name(id)}的專屬支線「${q.title}」完成了` : `${State.name(id)}的專屬支線「${q.title}」有了進展`);
    if (finished) G.stats.mateQuests = (G.stats.mateQuests || 0) + 1;
    return { lines, got, finished, need: nd ? MateQuest.needText(s) : '' };
  },
  // 夜裡閒聊觸發：播對話 → 提示 → 完成時的特別提示框
  play(id, after) {
    const q = MATE_QUESTS[id], r = MateQuest.advance(id);
    if (!r) return after && after();
    const tail = [];
    if (r.need) tail.push(`交出了 ${r.need}`);
    if (r.got.length) tail.push(r.got.join('、'));
    const lines = r.lines.concat(tail.length ? [['narr', `（${tail.join('；')}）`]] : []);
    UI.dialog(Seen197.s(lines, 'mq:' + id), () => {
      UI.renderTop();
      if (!r.finished) { if (typeof Note42 !== 'undefined') Note42.mate(id, q.title, MateQuest.n(id), q.steps.length); else UI.toast(`✦ ${State.name(id)}的專屬支線「${q.title}」 ${MateQuest.n(id)}/${q.steps.length}`, 'good'); return after && after(); }
      const fin = () => after && after();
      if (typeof Fanfare !== 'undefined' && Fanfare.show) Fanfare.show({ kind: 'quest', title: '專屬支線完成', name: q.title, sub: `${State.name(id)}・${COMPANIONS[id].title}`, desc: `夥伴卡上多了「身世」可以讀${MateQuest.romantic(id) || (G.mqHold && G.mqHold[id]) ? '；之前說不出口的話，現在說得出口了' : ''}。`, who: id, icon: '✦' }, fin);
      else { if (typeof Note42 !== 'undefined') Note42.mateDone(id, q.title); else UI.toast(`✦ ${State.name(id)}的專屬支線「${q.title}」完成！夥伴卡上多了「身世」`, 'good'); fin(); }
    });
  },
  holdLines(id) {
    const q = MATE_QUESTS[id], nm = State.name(id);
    const L = q && q.hold ? q.hold.map(l => [...l]) : [['narr', `${nm}看著你，像是有話要說。`], ['narr', '話到嘴邊，又嚥了回去。']];
    L.push(['narr', `（走完${nm}的專屬支線以後，再找對方聊聊。）`]);
    return L;
  },
  // 蘇嵐傳授蘇嵐劍訣（v52：實際播的是 story.json 的 nz-4-9，見 v52bell.js；這裡保留舊句子當備用）
  teachLines() {
    return [
      ['narr', '夜深了，後院傳來破風聲。蘇嵐收了劍，朝你招招手。'],
      ['qing', '{P}，過來。把這根竹枝拿好。'],
      ['qing', '青嵐劍訣是師門的，不能外傳。可是這一招是我自己的，我想教誰就教誰！'],
      ['qing', '看好了，肩膀要放鬆，手腕要靈活，劍尖要跟著呼吸走。一、二、刺！'],
      ['narr', '{她|他}握著你的手腕，一招一式地帶著你練了三遍。到了第三遍，竹枝「咻」地響了一聲。'],
      ['qing', '嘿嘿，有模有樣嘛！以後晚上出門，不准再躲在我後面了。'],
    ];
  },
  teach(after) {
    G.dungeon.flags.qingSkill = true;
    if (G.pskillSeen) G.pskillSeen.qinglan = true; else G.pskillSeen = { qinglan: true };
    const s = PLAYER_SKILLS.qinglan;
    UI.dialog(Seen197.s(MateQuest.teachLines(), 'teach:qing'), () => {
      const fin = () => after && after();
      if (typeof Fanfare !== 'undefined' && Fanfare.show) Fanfare.show({ kind: 'skill', title: '習得新招式', name: s.name, sub: '蘇嵐親手傳授', desc: s.desc, who: 'player', icon: '⚔' }, fin);
      else { UI.toast(`少掌櫃學會了主動技能「${s.name}」！`, 'good'); fin(); }
    });
  },

  // ---------- 閒聊台詞 ----------
  merged: {},
  mergeChat() {
    for (const id in CHAT_MORE) {
      if (MateQuest.merged[id] || !COMPANIONS[id]) continue;
      MateQuest.merged[id] = true;
      const base = COMPANIONS[id].chat || (COMPANIONS[id].chat = []);
      for (const t of CHAT_MORE[id]) if (typeof t === 'string' && !base.includes(t)) base.push(t);
    }
    for (const k in LODGER_LINES_MORE) {
      if (MateQuest.merged['L:' + k] || typeof LODGER_LINES === 'undefined') continue;
      MateQuest.merged['L:' + k] = true;
      const base = LODGER_LINES[k] || (LODGER_LINES[k] = []);
      for (const t of LODGER_LINES_MORE[k]) if (!base.includes(t)) base.push(t);
    }
  },
  ctxOK(o) {
    const c = G.companions[o._id];
    if (o.aff && c && (c.aff < o.aff[0] || c.aff > (o.aff[1] == null ? 100 : o.aff[1]))) return false;
    if (o.season != null && State.season() !== o.season) return false;
    if (o.fest && !State.festival()) return false;
    if (o.rain && !(G.weather === 'rain' || G.weather === 'storm' || G.weather === 'snow')) return false;
    if (o.cond && !o.cond()) return false;
    return true;
  },
  recent: {},
  // 挑一句閒聊：有合乎情境的（好感、季節、節日、天氣）就比較常說；盡量不重複最近說過的
  pickLine(id) {
    MateQuest.mergeChat();
    const base = (COMPANIONS[id].chat || []).filter(t => typeof t === 'string' && Pair184.hereOK(id, t));   // v184：提到劍無歸、瑤光、謝夫、呂布的，那個人在客棧才說
    const ctx = (CHAT_MORE[id] || []).filter(t => t && typeof t === 'object' && t.t).filter(o => { o._id = id; return MateQuest.ctxOK(o) && Pair184.hereOK(id, o.t); }).map(o => o.t);
    const rec = MateQuest.recent[id] || (MateQuest.recent[id] = []);
    const fresh = (L) => { const f = L.filter(t => !rec.includes(t)); return f.length ? f : L; };
    let line = null;
    if (ctx.length && Math.random() < 0.4) line = U.pick(fresh(ctx));
    if (!line && base.length) line = U.pick(fresh(base));
    if (!line) line = '……';
    rec.push(line); if (rec.length > 6) rec.shift();
    return line;
  },

  // ---------- 介面 ----------
  storyHTML() {
    const ids = State.joined().filter(id => id !== 'player' && MateQuest.has(id));
    if (!ids.length) return '';
    const tx = (s) => U.esc(typeof Gender !== 'undefined' ? Gender.tx(s, 'narr') : s);
    const cards = ids.map(id => {
      const q = MATE_QUESTS[id], n = MateQuest.n(id), tot = q.steps.length, fin = n >= tot, on = MateQuest.started(id);
      const pt = `<img class="pt qcast" src="${portraitURL(LOOKS[id], 3)}" alt="">`;
      if (!on) return `<div class="quest side mq locked"><div class="q-head">${pt}<div class="q-title"><b>？？？</b><span class="q-st">未開始</span><small>${U.esc(State.name(id))}</small></div></div><div class="sub">${tx(q.teaser || '……')}</div></div>`;
      const steps = q.steps.map((s, i) => {
        if (i < n) return `<li class="ok"><i>✓</i>${tx(s.hint || '……')}</li>`;
        if (i === n) { const nd = MateQuest.needText(s); return `<li><i>○</i>${tx(s.hint || '……')}${nd ? `<small>要準備：${nd}</small>` : ''}${MateQuest.ready(id) ? '<small class="mq-go">✦ 今晚可以找對方聊聊</small>' : ''}</li>`; }
        return '<li class="dim"><i>・</i>？？？</li>';
      }).join('');
      return `<div class="quest side mq ${fin ? 'done' : 'active'}"><div class="q-head">${pt}<div class="q-title"><b>${U.esc(q.title)}</b><span class="q-st ${fin ? 'done' : 'active'}">${fin ? '完成' : `${n}/${tot}`}</span><small>${U.esc(State.name(id))}</small></div></div>
        <ul class="q-steps">${steps}</ul>${fin ? `<div class="q-end"><button class="btn sm" data-act="mqStory" data-id="${id}">📖 讀${U.esc(State.name(id))}的身世</button></div>` : ''}</div>`;
    }).join('');
    const nDone = ids.filter(id => MateQuest.done(id)).length;
    return `<h3>夥伴的專屬支線 <small>${nDone}/${ids.length}・夜裡找夥伴閒聊；走完之前，對方的心裡話不會說出口</small></h3>${cards}`;
  },
  showStory(id) {
    const q = MATE_QUESTS[id]; if (!q || !MateQuest.done(id)) return;
    const tx = (s) => U.esc(typeof Gender !== 'undefined' ? Gender.tx(s, 'narr') : s);
    UI.modal(`<div class="mq-story"><img class="pt" src="${portraitURL(LOOKS[id], 6)}" alt=""><h2>${U.esc(State.name(id))}的身世</h2><div class="mq-sub">${U.esc(COMPANIONS[id].title)}・「${U.esc(q.title)}」</div>${(q.backstory || []).map(p => `<p>${tx(p)}</p>`).join('')}${typeof After171 !== 'undefined' ? After171.storyHTML(id, tx) : ''}</div>`, [{ text: '闔上', cls: 'primary' }], { cls: 'mq-modal' });   // v171：後話做完，身世多一段（story-10 的 v171after）
  },
  btnHTML(id) {
    if (typeof G === 'undefined' || !G || !G.companions[id] || id === 'player' || !MateQuest.has(id)) return '';
    const q = MATE_QUESTS[id], n = MateQuest.n(id);
    if (MateQuest.done(id)) return `<div class="mq-row"><button class="mq-btn" data-act="mqStory" data-id="${id}" title="專屬支線「${U.esc(q.title)}」已完成">📖 身世</button></div>`;
    if (!MateQuest.started(id)) return '';
    return `<div class="mq-row"><span class="mq-prog" title="專屬支線：夜裡找${U.esc(State.name(id))}閒聊">✦ ${U.esc(q.title)} ${n}/${q.steps.length}</span></div>`;
  },
  // 夜晚畫面：替「閒聊」鈕掛上 ✦
  decorate() {
    if (typeof document === 'undefined' || !G) return;
    document.querySelectorAll('[data-act="chat"][data-id]').forEach(el => {
      // v160：聊過了就不掛 ✦；v161（作者 2026-12-20）：已經睡著的不掛（等得到他醒來的照樣掛），跟客棧畫面上頭頂的 ✦（Inn42.mark）一致
      const id0 = el.dataset.id, slp = Game.phase === 'night' && typeof Life !== 'undefined' && Life.asleep(id0);
      const can = slp ? Life.waitMin(id0) > 0 : (Game.phase !== 'night' || State.mateOK(id0));   // 行動點、時間不夠也不掛
      const m = (G.chattedToday && G.chattedToday[id0]) || !can ? null : MateQuest.mark(id0);
      const old = el.querySelector('.mq-star'); if (old) old.remove();
      el.classList.toggle('mq-on', !!m);
      // v161（作者 2026-12-20）：有事要說、可是還在睡（等得到他醒來）的人，掛月亮不掛 ✦；點下去會問要不要等到他醒（inn-02 v32core/asleep）
      el.classList.toggle('mq-wait', !!m && slp);
      if (m && slp) { el.insertAdjacentHTML('beforeend', '<i class="mq-star mq-moon">☾</i>'); el.title = `${State.name(id0)}現在還在睡，${Life.hh(Life.of(id0).sleep[1])} 才會醒`; }
      else if (m) { el.insertAdjacentHTML('beforeend', '<i class="mq-star">✦</i>'); el.title = MateQuest.MARK_TIP[m] || ''; }
    });
  },
};

// ---------- 心意事件：專屬支線沒完成 → 先不發生（v136 起不再先當知己） ----------
//  好感 100 時，有專屬支線的夥伴（會告白的、家人型的都一樣）如果支線還沒走完，UI.checkBond 只演一次「話到嘴邊又嚥回去」（MateQuest.holdLines），記在 G.mqHold；
//  支線走完以後，夜裡找對方閒聊就告白（mark 'confess' → MateQuest.confess）：播完整的心意事件（戀人或知己），羈絆記成 4，
//  接著對方把能教的招式教給你（Teach45.show，有兩三句教學的對話）。
//  改版前的存檔：已經先當了知己、學到招式的人照舊（G.confidant 還在），走完支線後告白時一樣能選戀人。
(function () {
  if (typeof Story === 'undefined' || !Story.heartEvent) return;
  MateQuest.confess = function (id, after) {
    const c = G.companions[id];
    const had = typeof Teach45 !== 'undefined' ? Teach45.of(id).filter(k => { try { return Skills.pCan(k); } catch (e) { return true; } }) : [];
    if (G.mqHold) delete G.mqHold[id];
    if (G.confidant) delete G.confidant[id];
    const hv = Story.heartEvent(id);
    if (!hv) return after && after();
    const R = typeof ROMANCE !== 'undefined' && ROMANCE[id];
    const pre = [['narr', R && R.family ? `${State.name(id)}叫住了你，說上次沒講完的話，今天想好好說。` : `${State.name(id)}叫住了你。這一次，對方的眼神沒有再躲開。`]];
    UI.dialog(Seen197.s(pre.concat(hv.lines), 'heart:' + id), () => {
      hv.after && hv.after();
      if (c && c.bonds < 4) c.bonds = 4;
      UI.renderTop();
      try { if (typeof Skills !== 'undefined' && Skills.fresh && G.skSeen && G.skSeen[id]) Skills.fresh(id); } catch (e) { Dbg.err(e); }
      let fresh = [];
      try { fresh = Teach45.of(id).filter(k => !had.includes(k) && Skills.pCan(k)); } catch (e) { fresh = []; }
      if (fresh.length) return Teach45.show(id, fresh, () => after && after());
      return after && after();
    });
  };
})();

// ---------- 修正：蘇嵐劍訣（qinglan）不再「羈絆到 3 就自動學會」 ----------
(function () {
  if (typeof PLAYER_SKILLS === 'undefined' || !PLAYER_SKILLS.qinglan) return;
  PLAYER_SKILLS.qinglan.req = () => {
    const f = G.dungeon.flags;
    // 舊存檔：之前已經（無聲無息地）學會、甚至帶在身上的，就當作已經教過
    if (!f.qingSkill && G.companions.qing && G.companions.qing.bonds >= 3 && ((G.pskillSeen && G.pskillSeen.qinglan) || (G.pskills && (G.pskills.active === 'qinglan' || G.pskills.free === 'qinglan')))) f.qingSkill = true;
    return !!f.qingSkill;
  };
  PLAYER_SKILLS.qinglan.reqText = '蘇嵐傳授';
})();

// ---------- 介面 ----------
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  MateQuest.mergeChat();
  // 夜晚閒聊：有特別的事就先發生；平常的閒聊挑合乎情境的台詞
  const nc0 = Layers.below('UI.nightChat', 'v25quests', UI);
  Layers.add('UI.nightChat', 'v25quests', function (id) {
    if (!State.apOK() || !G.companions[id]) return;
    const m = MateQuest.mark(id);
    if (m === 'confess' || m === 'teach' || m === 'quest') {
      UI.spendAP();
      const first = !G.chattedToday[id];
      G.chattedToday[id] = true;
      UI.addAff(id, first ? 3 : 1);
      UI.renderTop();
      const back = () => UI.checkBond(id, () => UI.renderNight());
      if (m === 'confess') return MateQuest.confess(id, () => UI.renderNight());
      if (m === 'teach') return MateQuest.teach(back);
      return MateQuest.play(id, back);
    }
    // v138：條件都齊了、只差天數：這一晚的閒聊換成「再給我一點準備時間」（每天只說一次）
    const prep = m !== 'qing' ? MateQuest.prep(id) : null;
    if (prep) {
      UI.spendAP();
      const first = !G.chattedToday[id];
      G.chattedToday[id] = true;
      const gain = first ? 3 : 1;
      UI.addAff(id, gain);
      G.mqPrep = G.mqPrep || {}; G.mqPrep[id] = G.day;
      UI.renderTop();
      return UI.dialog(Seen197.s(prep.map(l => [...l]).concat([['narr', `${State.name(id)}的好感 +${gain}${first ? '' : '（今天已經聊過了）'}`]]), 'prep:' + id), () => UI.checkBond(id, () => UI.renderNight()));
    }
    const def = COMPANIONS[id], saved = def.chat;
    if (m !== 'qing') def.chat = [MateQuest.pickLine(id)];
    try { return nc0.apply(this, arguments); } finally { def.chat = saved; }
  }, UI);
  const rn0 = Layers.below('UI.renderNight', 'v25quests', UI);
  Layers.add('UI.renderNight', 'v25quests', function () { const out = rn0.apply(this, arguments); MateQuest.decorate(); return out; }, UI);
  // 劇情頁：夥伴的專屬支線
  const ts0 = Layers.below('UI.tabStory', 'v25quests', UI);
  Layers.add('UI.tabStory', 'v25quests', function () {
    const h = ts0.apply(this, arguments), add = MateQuest.storyHTML();
    if (!add || typeof h !== 'string') return h;
    const at = h.indexOf('<h3>感情線');
    return at >= 0 ? h.slice(0, at) + add + h.slice(at) : h + add;
  }, UI);
  // 夥伴卡：身世、支線進度
  if (typeof Skills !== 'undefined' && Skills.html) {
    const sh0 = Layers.below('Skills.html', 'v25quests', Skills);
    Layers.add('Skills.html', 'v25quests', function (id) { const out = sh0.apply(this, arguments); return typeof out === 'string' ? out + MateQuest.btnHTML(id) : out; }, Skills);
  }
  UI.onAct('mqStory', function (a, ds, _el, next) {
    if (a === 'mqStory') { MateQuest.showStory(ds.id); return; }
    return next();
  }, 'v25quests.js');
});

// ============================================================
//  資料
// ============================================================
const NPCQ = (name) => ({ name, look: null });

Object.assign(MATE_QUESTS, {
  // ---------- 阿蓮 ----------
  lian: {
    title: '缺了口的刀', teaser: '阿蓮的刀架上，有一把刀從來不用。',
    start: { aff: 40 },
    steps: [
      { hint: '刀架最裡面的那把舊刀', aff: 40,
        lines: [['narr', '收拾灶台的時候，你發現刀架最裡面插著一把舊菜刀，刀刃上缺了指甲那麼大的一塊。'], ['lian', '啊！少掌櫃別碰那把——灶房裡哪把刀你都能借去削蘋果，就最裡面那把不行！'],
          ['lian', '……對不起，我剛才太急了。那是我爹的刀。我們家被抄的那天夜裡，灶房通往外面的柴門被人從外頭鎖住了。爹就用這把刀一下一下把鎖頭劈開，再把我從那扇門推了出去。'],
          ['lian', '這個缺口就是那時候崩出來的。爹說：「刀壞了還可以磨，人要是散了就找不回來了。快跑，不要回頭。」'], ['lian', '我真的一次都沒有回頭。所以這把刀，我一直不敢用，也不敢拿去磨。'],
          ['player', '那就先放著吧。刀架最裡面那一格，以後就是它的。']],
        reward: { aff: 3 } },
      { hint: '她想再試一次那道「千絲豆腐」', aff: 55, need: { item: { tofu: 4 } },
        lines: [['narr', '你準備好了四塊豆腐。今晚由你請客，她負責切，你負責燒湯。'], ['lian', '林家的孩子，要能把一塊嫩豆腐切成一千根細絲，而且放進水裡都不會斷，才可以碰灶台。'],
          ['lian', '我從七歲開始切，一直切到家散掉的那一年，爹一次都沒有點過頭。'], ['narr', '第一塊豆腐切斷了。第二塊切得粗細不均勻。第三塊才切到一半，她的手就開始發抖。'],
          ['player', '最後一塊，我替妳扶著砧板。'], ['narr', '第四塊豆腐放進水裡，像一朵白菊花一樣散開，只有最外面那一圈斷了三根。'], ['lian', '……還是斷了三根。爹，我只差這麼一點了。'], ['narr', '她捧著湯碗笑出聲來，一邊用袖子擦眼睛。'], ['narr', '她把湯喝得一滴不剩，連斷掉的豆腐絲都撈起來吃了。']],
        reward: { attr: ['cook', 2], aff: 3 } },
      { hint: '一個從南邊寄來的包袱', aff: 70,
        lines: [['narr', '一個趕車的人把一個舊包袱放在櫃檯上。他說這是南邊一位姓許的老婆婆託他送的，老婆婆打聽了三年，才打聽到阿蓮在這裡。'], ['lian', '許婆……是以前在我家灶房燒火的許婆！'],
          ['narr', '包袱裡有一塊中間已經磨凹的磨刀石，還有一張字寫得歪歪扭扭的字條。'], ['lian', '「老爺被帶走之前交代過我，如果小姐還在拿刀，就把這塊石頭交給她。老爺還要我跟她說，刀缺了口不要緊，只要人好好的就好。」'],
          ['lian', '……爹到了最後，心裡惦記的還是我的刀工。'], ['narr', '阿蓮抱著磨刀石，在灶房的小凳子上坐到半夜。']],
        reward: { aff: 4, rep: 30 } },
      { hint: '那把刀，該磨一磨了', aff: 80, need: { item: { tofu: 2 } },
        lines: [['narr', '天還沒亮，後院傳來沙、沙、沙的聲音。阿蓮蹲在井邊，用那塊舊磨刀石磨那把缺口的刀。'], ['lian', '少掌櫃你看。這個缺口太深，普通的磨刀石磨不平，可是把毛刺磨順以後，就不會割手了。'],
          ['player', '豆腐我已經準備好了。妳就用這把刀切，我來煮，這一碗算我請妳的。'],
          ['narr', '她一刀一刀切下去，豆腐在清水裡散了開來。一共一千根，連一根都沒有斷。'], ['lian', '爹，我切出來了。用的是{你}的刀。'],
          ['narr', '羹煮好了。阿蓮喝了兩口，又給你舀了半碗。'],
          ['lian', '以後這一把就是雲來客棧的主刀了。那個缺口我也不打算再去補它，就這樣留著當個念想。……對了，下次我要是切斷了，你不准拿今天來笑我，不然明天的紅燒肉可沒你的份喔。'],
          ['narr', '那天晚上，阿蓮把許婆託人送來的字條摺得小小的，縫進一只舊香囊，掛在腰帶上。'],   // v159：專屬道具改成字條香囊
          ['lian', '刀放在灶房，字條我帶在身上。不管走到哪裡，爹說的話都跟著我。']],
        reward: { attr: ['cook', 4], aff: 5, rep: 60 } },
    ],
    backstory: [
      '阿蓮本姓林。林家三代御廚。十二年前，她爺爺承辦的一桌壽宴出了事，林家一夜之間被抄了家，族人也散了。',
      '林家的規矩，孩子要先過「千絲豆腐」這一關才准上灶。父親林守拙一輩子沒誇過她一句，卻在抄家那晚，用自己的主刀劈開後門的鎖，把她推了出去。',
      '她一路往南逃，在大大小小的飯鋪裡洗過碗、剝過蒜，從不說自己姓什麼。直到雲伯在桃溪鎮的橋邊看見她用一把借來的鈍刀，把蘿蔔切得薄到能透光，才把她帶回了客棧。',
      '那把缺了口的刀跟了她十二年，一次也沒用過。如今它插在雲來客棧刀架的第一格。她常說，刀缺了口不要緊，人好好的就好。',
    ],
  },
  // ---------- 蘇嵐 ----------
  qing: {
    title: '山門外的木劍', teaser: '蘇嵐有時會對著青嵐山的方向發呆。',
    start: { aff: 45, cond: () => Story.f('qingChoice') === 'stay' },
    steps: [
      { hint: '蘇嵐的包袱裡，有一把斷掉的木劍', aff: 45,
        lines: [['narr', '蘇嵐在後院曬包袱裡的東西，一把只剩半截的小木劍從裡面掉了出來。'], ['qing', '哇啊！不准看！還我還我——這、這不是小孩子玩的木頭劍，是絕世神兵的胚子！'],
          ['qing', '……好啦，我說。我是被人放在青嵐山門口的棄嬰。師父撿到我的時候，襁褓裡就塞著這把木劍，那時候它就已經是斷的了。'],
          ['qing', '師兄弟們都有爹娘寄來的家書，可是我只有這個。'], ['qing', '所以我才那麼想贏。因為只要我贏了，好像就能證明把我放在山門口的那個人，沒有把我放錯地方。'],
          ['narr', '你把木劍撿起來，拍掉上面的土，放回{她|他}手裡。']],
        reward: { aff: 3 } },
      { hint: '青嵐山來信，要{她|他}回去參加劍試', aff: 60,
        lines: [['narr', '一隻青羽信鴿落在屋簷上。蘇嵐拆開信，臉色一下子白了。'], ['qing', '師父要我回山參加今年的劍試。對手……是上次贏我的那位師姊。'],
          ['qing', '{P}，我老實跟你說。上次我其實不是打不過師姊。是因為最後一劍刺出去的時候，我看見師姊的手腕上有舊傷，所以我把劍收了回來。'],
          ['qing', '結果師父說，劍修出劍的時候不可以猶豫。我覺得很丟臉，就跑下山了。'], ['qing', '後來師父託人帶話，說就當作是下山歷練，讓我自己想清楚。……所以我都跟人家說，我是下山歷練的。'], ['player', '收劍不是因為膽小，是因為{妳|你}把對面當成活生生的同門，沒有只顧著輸贏。'], ['qing', '……你這個人，怎麼老是說這種話。']],
        reward: { aff: 4 } },
      { hint: '陪{她|他}在屋頂上練一夜的劍', aff: 72,
        lines: [['narr', '那一夜，你提著燈籠坐在屋脊上，看蘇嵐把同一招練了三百遍。'], ['qing', '我端盤子的時候就一直在想，湯不能灑出來，可是腳步也不能停下來。'],
          ['qing', '劍應該也是一樣的吧？可以出得快，也可以收回來，就是不能亂。'], ['narr', '最後一劍，{她|他}刺到你面前三寸，穩穩地停住了，連你手上的燈火都沒晃一下。'],
          ['qing', '看到沒！這一招就叫「三碗辣麵不灑湯」，是跑堂教我的！……欸，不准笑，這名字多威風啊！']],
        reward: { attr: ['speed', 3], aff: 4 } },
      { hint: '劍試之後', aff: 85,
        lines: [['narr', '青嵐山的劍試排在入夜以後。蘇嵐一打烊就跑上山去，回來的時候，{她|他}站在客棧門口，衣角上還沾著山上的露水。'], ['qing', '我輸了半招。'],
          ['qing', '可是師父當著所有人的面說：「蘇嵐這一劍，收得比誰都還要穩。青嵐劍派教了三十年，才教出一個知道劍為什麼要收的弟子。」'],
          ['qing', '師父還把這個交給我。這是當年放在襁褓裡的另外半截木劍。原來師父一直替我收著，他說要等到我不再只想著贏的那一天，才要拿給我。'],
          ['narr', '兩截木劍合在一起，劍身上刻著兩個很小的字：「平安」。'], ['qing', '原來把我放在山門口的那個人，只希望我平安。……{P}，我現在很平安喔。'],
          ['narr', '{她|他}紅著耳根，從包袱裡掏出一大包青嵐山的雲霧茶塞進你懷裡，小聲補了一句：「這是我趁師父不注意……咳，師父准我帶下山的！」']],
        reward: { attr: ['speed', 3], aff: 5, rep: 50, items: { tea: 6 } } },
    ],
    backstory: [
      '蘇嵐是個棄嬰。十九年前的冬天，青嵐劍派的掌門在山門外的石階上撿到一個襁褓，裡頭除了孩子，只有半截小木劍。',
      '「嵐」是掌門取的名，「蘇」是那天山下蘇家村施粥的人家的姓。掌門說，總得讓孩子有個吃過飯的地方當老家。',
      '{她|他}在山上長大，練劍比誰都拚命，因為別的師兄弟有家書，{她|他}只有劍。去年劍試，{她|他}在最後一招看見對手的舊傷，收了劍，輸了。{她|他}覺得丟臉，自己跑下了山，師父託人帶話，說就當作是歷練。盤纏快要花光的時候，又打破了雲來客棧的花瓶，欠下三百文。',
      '那三百文，{她|他}用三十天的跑堂還清了。另外半截木劍，{她|他}後來也拿到了。兩截合起來，刻的是「平安」。',
    ],
  },
  // ---------- 白墨 ----------
  mo: {
    title: '青石村的帳', teaser: '白墨的書箱底下，壓著一本不是客棧的帳。',
    start: { aff: 40 },
    steps: [
      { hint: '書箱底下那本發黃的帳冊', aff: 40,
        lines: [['narr', '白墨對帳的時候，從書箱裡滑出一本發黃的帳冊，封面寫著「青石村賑糧」。'], ['mo', '……掌櫃看見了。那也好，在下就說了吧。'],
          ['mo', '在下是青石村人。九年前鬧大旱，朝廷撥了三千石賑糧下來，可是真正送到村裡的，只有三百石摻了沙的陳米。'],
          ['mo', '家父是村裡的塾師，他把每一戶領到的數目一筆一筆記了下來。這本帳就是他記的。'], ['mo', '那年冬天，村裡一共走了四十一個人。家父是第四十二個。'],
          ['player', '（{她|他}一個數字接一個數字地說，像在對帳。我一時不知道該接什麼話。）'],
          ['narr', '白墨撿起帳冊，拍掉封面上的灰，又把它放回了書箱最底下。']],
        reward: { aff: 3 } },
      { hint: '每年這個時候，白墨都想煮一鍋粥', aff: 55, need: { item: { rice: 6 } },
        lines: [['narr', '白墨信誓旦旦說要親自熬粥，結果照著書裡寫的「文火慢燉」，硬是只塞了半根細柴，三息不到就把灶火憋熄了，還燻了一臉鍋灰。你憋著笑接過勺子，替白墨熬了一大鍋白粥，抬到客棧門口。'], ['mo', '今天是當年青石村開倉放糧的日子。在下每年到了這一天都會施一鍋粥，只是往年在下只買得起半鍋的米。'],
          ['narr', '挑夫、小乞丐、趕路的腳夫，每個人都領到一碗。白墨每盛一碗，嘴裡就默唸一個名字。'],
          ['mo', '在下每次赴考的策論，寫的都是這本帳上的事。考官說：「{你}只是一個書生，難道管得了天下的糧倉嗎？」'], ['mo', '在下確實管不了。可是在下記得住。記帳的人，至少不能讓這些數目憑空消失。'],
          ['narr', '鍋底還剩下最後一碗。你把它盛給白墨，{她|他}就站在門口喝完了。']],
        reward: { aff: 4, rep: 30 } },
      { hint: '一位過路的客人，翻了那本帳', aff: 70,
        lines: [['narr', '一位風塵僕僕的中年客人在櫃檯等房。白墨剛才把那本舊帳冊從箱底拿出來晾曬，放在櫃檯角落，起身去拿房門鑰匙的時候，袖子不小心把它掃到了地上。客人彎腰撿起來，本來想順手還回去，看到封面卻愣住了，就站在櫃檯前看了很久，一頁也沒有跳過。'],
          [NPCQ('中年客人'), '這位帳房，請問這本帳可不可以借本官——借在下抄一份？'], ['mo', '……閣下是？'],
          [NPCQ('中年客人'), '在下是巡按御史，奉旨來查九年前煙水三府賑糧虧空的案子。在下已經查了半年，可是各縣的帳冊都「恰好」被火燒掉了。'],
          ['mo', '這一本沒有被燒掉。因為家父臨終之前，把它縫進了在下的棉襖裡。'],
          [NPCQ('中年客人'), '令尊縫的這幾針，替這個案子留下了唯一的一本帳。在下抄完，一定原樣奉還。'], ['narr', '那一夜，白墨房裡的燈一直亮到天亮。{她|他}把四十二個名字工工整整地另外抄了一頁，附在帳冊的後面。']],
        reward: { aff: 4, attr: ['charm', 2] } },
      { hint: '京城來的消息', aff: 82,
        lines: [['narr', '邸報傳到了桃溪鎮。上面說煙水三府的賑糧案已經查清楚了，前任知府被革職下獄，朝廷補發了撫卹，青石村也立了一塊碑。'], ['mo', '碑上刻了四十二個名字。最後一個，是家父。'],
        ['mo', '在下每年施粥時唸的那些名字，往後有一塊石頭替在下記著了。'],
          ['mo', '御史大人來了信，說他可以保舉在下進都察院當一名書吏。'], ['player', '{妳|你}要去嗎？'],
          ['mo', '在下回信告訴他，帳已經交出去了，在下的那一場考試，也就算考完了。'], ['mo', '這本舊帳在下不會燒掉，也不再壓在箱底了。在下想把它擺在客棧的帳冊旁邊。以後要是有誰想剋扣伙食，或是掌櫃偷拿廚房的桂花糕沒入帳，就先問問它。'],
          ['narr', '白墨把舊帳冊端端正正地擺上了帳房的架子。']],
        reward: { attr: ['charm', 4], aff: 5, rep: 80 } },
    ],
    backstory: [
      '白墨生在煙水的青石村，父親是村裡唯一的塾師，教{她|他}的第一件事是記帳：「字可以寫得醜，數目不可以錯。」',
      '九年前大旱，賑糧層層剋扣。父親把每一戶實領的數目記成一本帳，想遞到府城，卻在那個冬天又病又餓，過世了，臨終前把帳冊縫進了孩子的棉襖。',
      '白墨{女扮男裝、|}三次赴考，每一次的策論都繞不開那本帳，每一次都落榜。第三次，考官當場撕了卷子。{她|他}揣著僅剩的盤纏走到桃溪鎮，暈倒在雲來客棧門口。一碗熱湯把人救醒，從此就留下來管帳了。',
      '如今那本舊帳就放在客棧帳冊的旁邊。{她|他}說，聖賢書教人治天下，帳冊教人別餓著眼前的人。後面這一樣，{她|他}總算及格了。',
    ],
  },
  // ---------- 青苗 ----------
  miao: {
    title: '埋桃核的人', teaser: '青苗常常夢見一個聲音。',
    start: { aff: 40 },
    steps: [
      { hint: '青苗說，她夢見有人在樹下說話', aff: 40,
        lines: [['miao', '吶，我昨天又作夢了。'], ['miao', '夢裡有一個人蹲在地上，用手挖土，一邊挖一邊說話。可是我聽不清楚她說什麼。'],
          ['miao', '我睡了三百年，每年都夢到一次。醒來以後，胸口這裡暖暖的。'], ['miao', '人類的夢也是這樣嗎？還是……那個不是夢？'],
          ['player', '人的夢醒來多半就忘了。每年都夢到同一個人，應該不只是夢。']],
        reward: { aff: 3 } },
      { hint: '老桃樹的樹根底下，好像埋著東西', aff: 55,
        lines: [['narr', '青苗拉著你蹲在老桃樹下，把耳朵貼在樹根上。'], ['miao', '就是這裡！這裡的土味道不一樣，有鐵鏽的味道，還有一點點甜——欸，你別攔我，我才沒用舌頭舔，是用樹根聞的啦！'],
          ['narr', '你們小心地挖開泥土，挖出一只巴掌大的陶罐。罐裡是一枚生了綠鏽的小銅鈴，還有一塊刻了字的瓦片。'],
          ['narr', '瓦片上的字歪歪的，看起來像是小孩子刻的。上面寫著：「阿爹說種樹的時候要許願。我的願望是，這裡永遠都有人來吃飯。——桃兒」'], ['miao', '桃兒……是誰呀？'],
          ['miao', '吶，好奇怪喔。我明明不認識她，可是胸口又暖暖的，跟作完夢的時候一樣。']],
        reward: { aff: 4 } },
      { hint: '問問鎮上最老的人', aff: 68,
        lines: [['narr', '照槐伯說的，你帶著青苗去了鎮口，找到那位常在那裡曬太陽的九十歲老翁。老翁聽到「桃兒」這兩個字，瞇著眼睛想了很久。'], [NPCQ('老翁'), '我太爺爺的太爺爺那一輩就是這麼傳下來的，三百年前天下剛亂起來的時候，雲來客棧好幾次被兵火燒壞，有一陣子縮成官道旁一間暫時遮風擋雨的小麵鋪。'],
          [NPCQ('老翁'), '麵鋪的東家有個小閨女，名字叫桃兒。有一年鬧兵災，過路的人都餓著肚子，她爹就把最後一袋麵粉都煮成麵，分給過路的人吃了。'],
          [NPCQ('老翁'), '小閨女沒有東西可以給人，就把自己一直捨不得吃的一顆桃子，連著桃核一起埋在了後院。後來……後來那個孩子沒有熬過那個冬天。'],
          ['miao', '……'], ['narr', '青苗沒有說話。回客棧的路上，她一直緊緊抓著你的袖子。']],
        reward: { aff: 4, rep: 30 } },
      { hint: '那個聲音，這一次聽清楚了', aff: 80,
        lines: [['narr', '夜裡，青苗抱著那枚小銅鈴，坐在老桃樹下。風一吹，鈴響了。'], ['miao', '我聽清楚了。'],
          ['miao', '她說：「你要長得很高很高，讓走路的人老遠就看得到，知道這裡有飯吃。」'], ['miao', '原來我不是自己長出來的。我是一個願望。'],
          ['miao', '桃兒許了願以後，我就在樹下睡了三百年……她的願望，我有沒有做到呀？'], ['player', '妳看大堂裡，每天都坐滿了人。'],
          ['miao', '嗯！那我要繼續長，長到比屋頂還高！……所以少掌櫃，為了讓我快點長高，今晚的晚飯可以再多添一碗嗎？'], ['narr', '青苗把銅鈴繫在了桃樹最低的枝頭。從那天起，每逢有客人進門，那枚鈴就會輕輕地響一聲。']],
        reward: { attr: ['str', 4], aff: 5, rep: 60, items: { peach: 3 } } },
    ],
    backstory: [
      '三百年前，雲來客棧好幾次被兵火燒壞，有一陣子縮成官道旁一間小麵鋪。當時的東家有個七歲的女兒，小名桃兒。',
      '兵荒馬亂的那一年，麵鋪把最後一袋麵粉煮給了逃難的人。桃兒把自己捨不得吃的一顆桃連核埋在後院，刻了一塊瓦片許願：願這裡永遠有人來吃飯。她沒能看到那顆桃核發芽。',
      '桃核長成了樹。麵鋪一代傳一代，變成飯館，又變成客棧；每一代掌櫃都說不清為什麼，就是捨不得砍後院那棵從不開花的老桃樹。',
      '三百年的炊煙，把那個願望養成了靈。青苗在樹下睜開眼睛，聞到的第一個味道是灶房裡的麵湯。',
    ],
  },
  // ---------- 鐵山 ----------
  shan: {
    title: '平安鏢', teaser: '鐵山每個月發了月俸，總會出門一趟。',
    start: { aff: 40 },
    steps: [
      { hint: '鐵山的月俸，總是剩不下幾個錢', aff: 40,
        lines: [['narr', '月初發俸的隔天，你看見鐵山在鎮口的車馬行，把一個沉甸甸的布包交給趕車的。'], ['shan', '咳！小掌櫃，俺、俺這是託車馬行捎點桃溪土產……算了，包袱叮噹響也騙不過你，你都瞧見啦。'],
          ['shan', '俺那兄弟老周，是為了替俺擋住山賊才走的。那趟鏢是俺接的，路也是俺挑的。'], ['shan', '他留下了一個媳婦和一個娃。俺沒有臉去見人家，只敢每個月託人捎錢過去，也不敢留名字。'],
          ['shan', '已經十一年了。那個娃今年應該有十七歲了吧。'],
          ['player', '你沒有想過去看看他們嗎？'],
          ['shan', '……想過。可是俺不曉得見了面，第一句話該說什麼。']],
        reward: { aff: 3 } },
      { hint: '一個揹著刀的少年來投宿，打聽一個人', aff: 55,
        lines: [['narr', '傍晚，一個揹著舊單刀的少年走進客棧，開口就問：「這裡有沒有一個叫鐵山的鏢師？」'], [NPCQ('少年'), '我姓周。我爹十一年前死在鏢路上。鏢局的人說，帶隊的鏢頭丟下他，自己跑了。'],
          ['narr', '鐵山端著的一摞碗，「嘩啦」一聲全碎在地上。'], ['shan', '……是俺。帶隊的是俺。'],
          [NPCQ('少年'), '我找了{你}兩年。我要{你}親口告訴我，那一天到底是怎麼回事。'], ['shan', '小掌櫃，給這孩子開一間上房，房錢記在俺的帳上。……等俺想好怎麼開口，俺會一個字都不漏地告訴他。']],
        reward: { aff: 3 } },
      { hint: '鐵山要說出那一天的事', aff: 68, need: { item: { wine: 2 } },
        lines: [['narr', '你溫了兩碗米酒，擺在石桌上。鐵山一口都沒有喝。'], ['shan', '那一趟押的是藥材。俺們走到黑風口的時候，遇上了四十多個山賊。東家派來的人先跑了。'],
          ['shan', '俺的腿上中了箭。是{你}爹把俺推上馬，他自己提著刀回頭去擋山賊。他說：「這批藥是要救人的，總得有人把它送到。山哥，{你}的馬快。」'],
          ['shan', '俺把藥送到了。等俺再回頭去找他……就只找回這個。'], ['narr', '鐵山從懷裡摸出一塊磨得發亮的銅牌，上面刻著「周」字。'],
          [NPCQ('少年'), '……那每個月捎來的錢——'], ['shan', '是俺捎的。俺沒有丟下他，可是活下來的人是俺。這筆帳，俺一輩子都欠著。'],
          ['narr', '少年握著銅牌，過了很久才開口，嗓子是啞的：「我娘說，寄錢的人，一定是我爹信得過的人。」'],
          ['narr', '鐵山這才端起那碗酒，一口喝乾了。']],
        reward: { aff: 4, attr: ['str', 2] } },
      { hint: '那孩子臨走前，留了一句話', aff: 80,
        lines: [['narr', '少年在客棧住了五天。鐵山每天清早拿著根擀麵杖教他刀法，罵得比當年當鏢頭還兇，罵完又悄悄叫阿蓮多給少年盛兩勺肉。'], [NPCQ('少年'), '鐵山叔，我要去縣城的鏢局當趟子手了。我爹的刀，我想接著用。'],
          ['shan', '走鏢很苦的，{你}娘捨得嗎？'], [NPCQ('少年'), '我娘說：「{你}是{你}爹信得過的人教出來的，所以我放心。」她還要我帶一句話給{你}。她說以後不要再捎錢了，逢年過節的時候，就回家吃頓飯。'],
          ['narr', '鐵山這條鐵打的漢子，蹲在客棧門口，用袖子捂著臉，肩膀一抽一抽的。'],
          ['shan', '小掌櫃……俺這趟鏢，押了十一年，今天總算送到了。'],
          ['player', '那今年過年，你就回去吃那頓飯吧。客棧這邊有我們。'], ['narr', '鐵山吸了吸鼻子，硬邦邦補了一句：「今兒個風真大，吹得俺眼睛疼。」說完，他把少年留下的那塊銅牌，端端正正釘在了自己的房門上。']],
        reward: { attr: ['str', 4], aff: 5, rep: 70, gear: ['weapon', 'gauntlet'] } },
    ],
    backstory: [
      '鐵山年輕時在擂台上打出了名號，後來進了鏢局，從趟子手一路做到鏢頭，沒丟過一趟貨。同行都叫他「鐵秤砣」：沉、穩、壓得住。',
      '十一年前的黑風口，他押一批救疫的藥材遇上山賊。結義兄弟老周把中箭的他推上馬，自己回頭斷後。藥送到了，人沒回來。',
      '鏢局對外說是「鏢頭先走」，他一句也沒辯。他辭了鏢頭，把半輩子的積蓄和之後每個月的工錢，都匿名捎給老周的遺孀，自己走到哪裡算哪裡，直到在桃溪鎮的雲來客棧坐下來喝了一碗熱湯。',
      '那把刻著「平安」的玄鐵刀，原本是一對，另一把在老周手裡。如今老周的兒子揹著它，走在他父親走過的鏢路上。',
    ],
  },
});

Object.assign(MATE_QUESTS, {
  // ---------- 胡九娘 ----------
  jiu: {
    title: '第九條尾巴', teaser: '月圓的夜裡，九娘會一個人數著什麼。',
    start: { aff: 45 },
    steps: [
      { hint: '月圓的夜裡，屋頂上的影子', aff: 45, cond: () => G.weather !== 'rain' && G.weather !== 'snow',
        lines: [['narr', '月圓的夜裡，胡九娘坐在屋頂上，影子拖得很長。影子裡有一條一條的狐尾在輕輕搖動。'], ['jiu', '小掌櫃，偷看姑娘家的尾巴，可是要負責的。'],
          ['jiu', '你數數看。……對，只有八條。'], ['jiu', '人人都叫我九娘，我也懶得叫他們改口。你想問少掉的那一條去了哪裡，是吧？'], ['jiu', '呵，拿你大堂那種兩文錢一碗的糙酒可打發不了姊姊。等你請得起一壺夠好的酒，我再慢慢告訴你。']],
        reward: { aff: 3 } },
      { hint: '她說，要一壺夠好的酒', aff: 60, need: { item: { wine: 3, osmanthus: 1 } },
        lines: [['narr', '你用月桂花泡了一壺米酒，溫好了端上屋頂。九娘聞了聞，眼睛彎了起來。'], ['jiu', '桂花酒……那個人也泡過，不過他泡得比你差多了。'],
          ['jiu', '五百年前我渡劫失敗，拖著半條命倒在一間麵鋪的後門口。那間鋪子的掌櫃是個愛皺眉頭的年輕人，他把我當成野狗，餵了我一碗麵。'],
          ['jiu', '我就在他的灶邊養了一整個冬天的傷。到了開春，他染上了時疫，發燒燒到不省人事。鎮上的大夫說，可以替他準備後事了。'],
          ['jiu', '狐族的尾巴，一條就是一條命，修起來要好多年。'], ['jiu', '所以我咬斷了一條尾巴，塞進他的被窩裡，然後就走了。……那一年，我才剛修出第九條呢。']],
        reward: { aff: 4, attr: ['charm', 2] } },
      { hint: '灶房的樑上，好像藏著什麼', aff: 72,
        lines: [['narr', '九娘難得走進灶房一次。她抬起頭，盯著那根被油煙燻黑的主樑。'], ['jiu', '小掌櫃，搬張梯子來——別看我，油煙燻壞了毛可算你的。那上頭有我的味道。'],
          ['narr', '樑上的暗格裡放著一只小木匣。木匣裡有一綹雪白的狐毛，已經過了五百年，還是又軟又亮，像新的一樣。狐毛底下壓著一張泛黃的紙。'],
          ['narr', '「我不知道是哪一位仙家救了我一命，只留下這樣東西。我沒有什麼可以報答的，只能把這間鋪子好好開下去。我也會交代子子孫孫，凡是有客人上門，都不問來歷，先奉上一碗熱食。如果恩人有一天路過這裡，請進來坐一坐。——雲氏」'],
          ['jiu', '……這個傻子。'], ['jiu', '我還以為他早就把我忘了。原來這間客棧守了五百年的規矩，是特地留給我看的。'],
          ['narr', '她把那張紙照著原來的摺痕摺回去，摺了很久。']],
        reward: { aff: 5, rep: 40 } },
      { hint: '那條尾巴，要不要拿回來', aff: 85,
        lines: [['narr', '九娘捧著木匣，在屋頂上坐了一整夜。'], ['jiu', '小掌櫃，這條尾巴還認得我。只要我願意，它就會回到我身上。那樣我就又是九尾了，再去渡一次劫，說不定就能成仙。'],
          ['jiu', '可是它在這根樑上待了五百年。這五百年裡，這間客棧被兵火燒壞過好幾次，只有這根主樑一直沒有倒，灶火也沒有斷過，連路過的道士都說這裡的氣運很旺。'],
          ['jiu', '你說，我要是把它拿走了，這屋頂還撐不撐得住？'], ['player', '撐得住的。就算哪天屋頂撐不住了，也還有我們在。'],
          ['jiu', '……呵，嘴倒是越來越甜了。'], ['narr', '她把木匣放回了樑上的暗格，輕輕蓋上。'],
          ['jiu', '成仙有什麼好？天上可沒有人會皺著眉頭，端一碗麵給一隻野狗。八條就八條吧，梳起來還省事。']],
        reward: { attr: ['charm', 4], aff: 5, rep: 70 } },
    ],
    // v160：玄尾在擺酒之前就倒下的（G.dungeon.flags.jiuLate，story-05 那一段設的），最後一句換掉
    get backstory() { return MATE_QUESTS.jiu.story160(typeof G !== 'undefined' && G && G.dungeon && G.dungeon.flags && G.dungeon.flags.jiuLate); },
    story160: (late) => [
      '胡九娘活了五百多年。狐族修尾，修滿九尾就要渡劫，過了就是天狐。她是族裡三千年來修得最快的一個。',
      '第一次渡劫，她敗了，拖著重傷倒在人間一間麵鋪的後門。麵鋪的年輕東家姓雲，把她當成受傷的野狗，餵了一碗麵，說：「吃飽了，就不疼了。」',
      '那年開春，東家染上時疫，病得快不行了。她咬斷剛修成的第九條尾巴換了他一條命，不告而別，從此只有八尾，卻還是任由大家喊她九娘。',
      '雲家的祖訓「凡有來客，不問來歷，皆奉熱食一碗」，傳了五百年。那綹狐毛至今藏在灶房的主樑上，護著這間客棧的灶火不滅。她決定讓它繼續待在那裡。',
      late ? '五百年後，青丘祭壇下的玄尾妖狐倒下了。過了些日子，她對著狐仙古林擺了一桌酒，替牠把那杯酒喝完。那天快天亮的時候，她的第九條尾巴重新長了出來。'
        : '五百年後，青丘祭壇下的玄尾妖狐倒下的那天夜裡，她的第九條尾巴重新長了出來。',
    ],
  },
  // ---------- 姜鐵兒 ----------
  tie: {
    title: '沒打完的劍', teaser: '姜鐵兒的枕頭底下，壓著一張舊圖紙。',
    start: { aff: 40 },
    steps: [
      { hint: '那張畫了一半的劍圖', aff: 40,
        lines: [['narr', '鐵兒攤開一張已經發脆的圖紙。上面畫著一把劍身修長的劍，可是有一個地方被墨塗掉了，旁邊還批了「不對」兩個字。'], ['tie', '這是我爹最後那把劍的圖。他畫了十幾年，改了一百多次。'],
          ['tie', '我爹的眼睛，是被爐火燻壞的。看不見了以後，他就天天摸著這張圖，說缺一塊隕鐵。'],
          ['tie', '可是我一直想不通。我們後來明明找到過一小塊隕鐵，他摸了摸以後，還是說「不對」。到底是哪裡不對啊！']],
        reward: { aff: 3 } },
      { hint: '她想在後院起一座像樣的爐子', aff: 55, need: { stone: 12 },
        lines: [['narr', '鐵兒向你要了一批石材，三天之內，在後院砌起了一座半人高的鍛爐。要不是你死命攔著，她差點把爐口對著老桃樹砌。'], ['tie', '好了！風箱是我自己做的，火能燒到發白，拿來烤地瓜肯定一息就焦！'],
          ['tie', '少掌櫃，我想把我爹那把劍打出來。我要照著圖打，一錘都不差。'], ['narr', '爐火燒了七個晚上。到了第七夜，一把修長的劍胚被放進水裡淬火。只聽見「嗤」的一聲，劍身從中間裂成了兩截。'],
          ['tie', '……又是這樣。我爹當年也是這樣，他照著圖打，結果打一把就裂一把。'], ['tie', '是我的錘不夠穩，還是這張圖，從一開始就打不出來？'],
          ['player', '妳的錘很穩，我在旁邊看了七個晚上。把圖拿來，我們再看一次。']],
        reward: { aff: 4, attr: ['str', 2] } },
      { hint: '圖紙的背面，好像還有字', aff: 70,
        lines: [['narr', '你把那張圖紙拿到燈下。火光從背面透過來，被墨塗掉的地方，隱約浮出原本的線條。'], ['player', '鐵兒，妳看。被塗掉的地方不是劍脊，而是劍刃。這把劍原本畫的樣子，是沒有開鋒的。'],
          ['tie', '沒有鋒？那還算什麼劍……等等。'], ['narr', '圖紙背面的角落裡，有一行幾乎快要褪光的小字：「送給阿蘅。妳說這輩子不想再傷人了，那我就打一把不傷人的劍給妳。」'],
          ['tie', '阿蘅……是我娘的名字。'], ['tie', '我娘是走江湖的劍客，生下我沒多久就走了，再也沒回來。我爹從來不提她。'],
          ['tie', '原來不是打不出來。是因為要送的那個人已經不在了，所以他不管怎麼打，都覺得「不對」。'],
          ['tie', '……我爹真是的。這種事，跟我說一聲不就好了。']],
        reward: { aff: 5 } },
      { hint: '最後一爐火', aff: 82, need: { stone: 6 },
        lines: [['narr', '這一次，鐵兒沒有照圖。她閉著眼睛，一錘一錘，像是在聽鐵說話。'], ['tie', '我爹看不見以後，都是用聽的。他說，鐵想變成什麼樣子，它自己會告訴你。'],
          ['narr', '天亮的時候，劍打好了。這把劍沒有鋒，也沒有尖，握在手裡沉甸甸的，很穩。'],
          ['tie', '不傷人的劍……爹，我替{你}打完了。阿娘要是哪一天路過這裡，就能看得到了。'],
          ['tie', '少掌櫃，這把劍掛在大堂好不好？就掛在大家吃飯抬頭看得見的地方。'], ['narr', '無鋒劍掛上了大堂的橫樑。來往的江湖客看見它，不知為什麼，說話的聲音都輕了些。'],
          ['tie', '嘿嘿，下一把打什麼呢……先把阿蓮姊那把歪了柄的鍋鏟修好吧！這次我給她鍛成玄鐵實心的，保證再也撬不歪——咦，少掌櫃你幹嘛替她捏把汗？']],
        reward: { attr: ['str', 4], aff: 5, rep: 80 } },
    ],
    backstory: [
      '姜家世代鑄劍，傳到鐵兒的父親姜爐生，已經是第七代。姜爐生年輕時打的劍吹毛斷髮，江湖上很多人求都求不到。',
      '他娶的是個厭倦了廝殺的女劍客，名叫阿蘅。阿蘅說，這輩子不想再傷人了。他就答應為她打一把「不傷人的劍」。這把劍，他畫了十幾年的圖。',
      '鐵兒出生後不久，阿蘅為了了結一樁舊怨獨自離家，從此音訊全無。姜爐生再也沒提過妻子，只是一把接一把地打那把劍，打到爐火燻瞎了眼，還在說「不對」。',
      '鐵兒以為父親缺的是一塊天外隕鐵，為此闖進了後山礦坑。後來她才懂，父親缺的從來不是鐵。那把無鋒的劍，如今掛在雲來客棧的大堂。',
    ],
  },
  // ---------- 玄塵 ----------
  xuan: {
    title: '亂葬崗的三天三夜', teaser: '玄塵一直想不通，那三天屍群為什麼沒有撲上來。',
    start: { aff: 40 },
    steps: [
      { hint: '那三天三夜，有一件怪事', aff: 40,
        lines: [['xuan', '少掌櫃，貧道有一件事想了很久，越想越覺得不對。'], ['xuan', '上次在亂葬崗，屍群把貧道圍了三天三夜。可是貧道的符在第一晚就幾乎用光了，只剩一張，一直捏在手裡不敢貼。'],
          ['xuan', '照理說，剩一張符是擋不住的。可是後面那兩天，它們只是圍著貧道，一步也沒有再靠近。'], ['xuan', '貧道一直以為是自己道行高深、一身正氣震懾妖邪……咳。可仔細一想，貧道出門前替自己卜了個「大吉」才一頭撞進亂葬崗，連傳音符都會畫成鬼畫符，哪裡來的正氣。'],
          ['xuan', '那它們……到底是在怕什麼東西？還是在讓著什麼東西？']],
        reward: { aff: 3 } },
      { hint: '給師父的傳音符，這次要畫得端正', aff: 55,
        lines: [['narr', '玄塵點了香、洗乾淨手，屏住氣畫了一道傳音符。這一次，一筆都沒有畫歪。'], ['xuan', '師父！徒兒想問，當年您是在哪裡撿到徒兒的？'],
          ['narr', '符紙燒完以後過了很久，才有一個蒼老的聲音從青煙裡傳出來。'], [NPCQ('師父的聲音'), '咦？這道傳音符居然沒把為師的鬍子燒著……看來{你}是認真了。{你}終於問了。二十年前，荒山上很不太平，為師那時候是上山去收屍的，結果在亂葬崗聽見了{你}的哭聲。'],
          [NPCQ('師父的聲音'), '那裡有一座新墳，墳前放著一個襁褓。四周趴著幾十具行屍，可是它們只圍成一圈，沒有一具越過那座墳。'],
          [NPCQ('師父的聲音'), '為師沒有騙{你}，{你}真的是為師從死人堆裡抱回來的。至於那座墳是誰的……{你}自己回去看吧。'], ['xuan', '……'],
          ['narr', '青煙散了。玄塵還跪在原地，手裡捏著燒剩的符灰。']],
        reward: { aff: 4, attr: ['charm', 2] } },
      // v156（2026-12-19 使用者要求）：寫清楚是白天去上墳，不是夜裡去探亂葬崗（演出在 art-08 的亂葬崗白天）
      { hint: '白天陪玄塵回亂葬崗上墳', aff: 70, need: { item: { tea: 2, rice: 2 } },
        lines: [['narr', '挑了一個晴朗的上午，你煮了兩碗清茶泡飯裝進食盒，陪玄塵回了一趟亂葬崗。白天的亂葬崗，只是一片長滿野草的荒坡。'], ['narr', '在{她|他}當初被困的那塊空地正中央，有一座塌了半邊的小墳。墓碑上的字已經模糊了，只認得出兩行：「……氏之墓」「願吾兒平安長大」。'],
          ['xuan', '那三天，貧道就是背靠著這塊碑才撐過來的。'], ['xuan', '那時候貧道還嫌它硌背。'],
          ['narr', '玄塵跪下去，把一碗泡飯端端正正擺在墳前，磕了三個頭。另一碗，{她|他}就坐在墳邊吃完了。'],
          ['xuan', '……娘。孩兒來晚了。孩兒現在每天都吃得很飽，您不用擔心。'],
          ['player', '（我沒有催{她|他}。食盒空了，我們在墳邊坐到太陽偏西才回去。）']],
        reward: { aff: 5 } },
      { hint: '一道從來沒畫成過的符', aff: 82,
        lines: [['narr', '接連三個晚上，玄塵一下工就把自己關在房裡。等到出來的時候，手裡捧著一道符。那道符的筆畫很圓潤，是一口氣畫到底的。'], ['xuan', '這是「安魂符」。它是道觀裡最難畫的一道符，師兄們都說貧道一輩子也畫不出來。'],
          ['xuan', '師父說，這道符靠的不是道行，而是畫符的人真心想讓某個人安息。貧道以前畫不出來，是因為不知道該讓誰安息。'],
          ['narr', '那天夜裡，亂葬崗上亮起了一點溫暖的金光。從那以後，這一帶的遊魂行屍再沒靠近過桃溪鎮半步，那座小墳也安安靜靜地長滿了青草。'],
          ['xuan', '少掌櫃，貧道以前下山，是想證明自己不笨。可是現在貧道知道了，原來有一個人花了二十年，一直替貧道擋著那一圈行屍。'],
          ['xuan', '所以貧道也得替她，好好護著別人才行。就先從這間客棧開始！'], ['narr', '玄塵在客棧門口那道歪歪扭扭的鎮宅符旁邊，又貼上了一道端端正正的新符。至於舊的那張，{她|他}說撕了可惜，剛好當作「前後對照」。']],
        reward: { attr: ['charm', 4], aff: 5, rep: 70 } },
    ],
    backstory: [
      '二十年前，荒山上不太平，桃溪鎮病倒了一大片人。有一個年輕婦人就是那時候走的，留下一個剛滿月的孩子。墓碑是她病重的時候託人刻的：「願吾兒平安長大」。那時候家家都有病人，沒有人養得了這個孩子，襁褓就留在了亂葬崗她的墳前。',
      '她的執念沒有散。亂葬崗的行屍再多，二十年來沒有一具越過那座墳。雲遊的老道士就是在那裡聽見了嬰兒的哭聲。',
      '孩子被抱回山上的道觀，取名玄塵。{她|他}是觀裡最笨的徒弟，符畫不正、咒背不全，卻是唯一一個每次齋飯都吃得乾乾淨淨的。老道士說：「吃得下飯的人，命硬。」',
      '{她|他}偷溜下山捉妖，偏偏一頭撞進了那片亂葬崗，背靠著母親的墓碑撐了三天三夜。那道{她|他}終於畫成的安魂符，至今貼在墳前，風吹雨打都沒有褪色。',
    ],
  },
  // ---------- 金鈴 ----------
  jinling: {
    title: '偷吃糖的孩子', teaser: '金鈴的圍裙口袋裡，總藏著幾顆糖。',
    start: { aff: 40 },
    steps: [
      { hint: '半夜的灶房，有人在熬糖粥', aff: 40,
        lines: [['narr', '半夜，灶房飄出一股焦甜的香氣。金鈴守著一只小砂鍋，鍋裡是再普通不過的白糖粥。'], ['jinling', '……看什麼看！半夜三更不睡覺，本小姐只是、只是在試這口破砂鍋的受熱均不均勻！'],
          ['jinling', '……好啦。這是我娘以前煮的粥。金鼎樓的菜譜上沒有這種東西，因為我爹說它上不了檯面。'],
          ['jinling', '我七歲那年，我娘離開了家。她走之前的那天晚上，就煮了這麼一鍋粥，然後看著我吃完。'], ['jinling', '我煮了十幾年，可是味道就是不對。明明就只有米、水和糖這三樣東西……'],
          ['player', '下次妳煮的時候叫我來嚐吧。多一個人試，總比妳自己猜來得快。']],
        reward: { aff: 3 } },
      { hint: '她想再煮一次，這次要你幫忙嚐', aff: 55, need: { item: { rice: 4, sugar: 3 } },
        lines: [['narr', '金鈴一口氣煮了四鍋白糖粥，盯著你一鍋一鍋地嚐，你喝到第四碗時甜得連牙根都在發軟。'], ['jinling', '不許露出那種表情！怎麼樣？這鍋我用了三種糖，米是泡過的，火候分三段——'],
          ['player', '很好吃。可是這鍋太講究了，不像是煮來哄孩子的粥。'], ['jinling', '……那你煮！'],
          ['narr', '你煮第五鍋的時候，她在旁邊一直挑毛病。結果你一分心，鍋底就燒焦了。她舀起一口嚐了嚐，整個人愣住了。'],
          ['jinling', '……就是這個味道。我娘煮粥的時候手上還抱著我，根本顧不了火。所以那鍋粥的鍋底本來就是焦的。'],
          ['jinling', '我爹嫌她連粥都煮不好。可是我……我最喜歡刮鍋底那一層焦糖。'], ['narr', '她低著頭把那鍋粥吃完，連鍋底都刮乾淨了。你假裝沒看見她的肩膀在抖。']],
        reward: { aff: 4, attr: ['cook', 2] } },
      { hint: '一位獨自投宿的婦人，點了一籠蝦餃', aff: 70,
        lines: [['narr', '一位穿著樸素的婦人獨自來投宿。她別的什麼都沒點，只要了一籠蝦餃。她吃得很慢，一顆一顆地吃，像是捨不得吃完。'], ['narr', '第二天清早，婦人已經退了房。枕頭上留著幾枚銅錢，和一張摺得整整齊齊的字條。'],
          ['jinling', '「蝦餃的皮妳多擀了三遍。妳還是跟小時候一樣，做什麼事都要比別人多做三遍。妳的菜裡面已經有味道了。鄰縣的柳橋頭有一個賣粥的攤子，妳如果路過的話——就算不路過也不要緊。」'],
          ['jinling', '……這個字。這個字是……'], ['jinling', '她來過了。她吃了我做的蝦餃。那她為什麼不叫我一聲！'],
          ['narr', '金鈴緊緊抓著字條追到鎮口，可是官道上只剩下早晨的霧。']],
        reward: { aff: 5 } },
      { hint: '柳橋頭的粥攤', aff: 82,
        lines: [['narr', '金鈴向你告了一天假。傍晚回來的時候，她的眼睛是腫的，手裡提著一只舊砂鍋。'], ['jinling', '我去了柳橋頭。那裡有一個很小的粥攤，只擺了三張板凳。'],
          ['jinling', '我在那裡站了半個時辰，一句話都說不出來。結果她看了我一眼，就舀了一碗粥放在我面前。鍋底燒焦的那一層，她全部刮進了我的碗裡。'],
          ['jinling', '她說，她當年不是不要我。是我爹說，她要走可以，但是孩子一定要留下來學手藝，不然金家的灶就沒有人接了。'],
          ['jinling', '她還說：「妳爹教妳怎麼贏。娘沒有什麼本事，只會教妳要吃飽。」'], ['jinling', '……她煮的粥比我煮的差多了，米沒泡透，鍋底也還是焦的。可是我吃了兩碗。……你笑什麼，我只是餓了而已！'],
          ['player', '灶台上我替妳空一個位子，那只砂鍋就放在那裡。'],
          ['narr', '從此以後，那只舊砂鍋就放在雲來客棧的灶台上。每個月總有一天，客棧的早點是一鍋鍋底有點焦的白糖粥。這鍋粥不賣錢，不管誰來了都能舀一碗。']],
        reward: { attr: ['cook', 4], aff: 5, rep: 80 } },
    ],
    backstory: [
      '金鼎樓的東家金大福白手起家，信奉的只有一個字：贏。他娶了一個擺粥攤的女子，卻嫌她的手藝上不了檯面。',
      '金鈴七歲那年，母親離開了金家。條件是孩子留下。臨走的前一晚，母親抱著她煮了一鍋白糖粥，鍋底煮焦了。',
      '之後十五年，金鈴學刀工、學火候、學擺盤，十六歲掌勺，二十二歲名震一方。食客說她的菜「挑不出毛病」，她卻最恨另一句評語：「只有技巧，沒有味道。」',
      '她圍裙口袋裡總藏著幾顆糖，心煩的時候就偷偷含一顆。那是她自己都沒發現、跟母親學來的習慣。鄰縣柳橋頭的粥攤，如今每個月都會收到一籠雲來客棧的蝦餃。',
    ],
  },
  // ---------- 沈硯 ----------
  shenyan: {
    title: '第三副碗筷', teaser: '沈硯每次吃麵，總會多看一眼旁邊的空位。',
    start: { aff: 40 },
    steps: [
      // v168（作者 2026-12-20）：阿墨改成十七年前、五歲，替發燒的娘上山採藥被狼叼走；柴刀換成割草用的小鐮刀；加「硯」字木牌
      { hint: '沈硯的房裡，掛著一把生鏽的小鐮刀', aff: 40,
        lines: [['narr', '你去給沈硯送熱水，看見{她|他}房裡的牆上掛著一把生了鏽的小鐮刀，刀柄上纏的布條已經發黑。'], ['shenyan', '……那是我弟弟的。'],
          ['shenyan', '十七年前的秋天，我娘燒得很厲害，我爹在衙門值夜。我守了娘一整夜，天快亮的時候睡著了。'],
          ['shenyan', '等我醒來，阿墨已經不見了。他那時候才五歲。'],
          ['shenyan', '搜山的人只找回了這把鐮刀，旁邊有狼的腳印。衙門說他是被狼叼走的，三天就結了案。'],
          ['narr', '沈硯從懷裡摸出一塊舊木牌，上面刻著一個「硯」字，最後一筆多拖了一道小尾巴。'],
          ['shenyan', '我爹替我們一人刻了一塊。他說，硯跟墨要放在一起，才寫得出字。阿墨那一塊一直掛在脖子上，沒有找到。'],
          ['shenyan', '我爹就是進山找他的時候殉職的。家裡只剩下我和我娘。'], ['shenyan', '我當了捕快，查了七年的案子。可是最想查的那一件，我一直查不到。']],
        reward: { aff: 3 } },
      { hint: '沈硯想回一趟老家', aff: 55, need: { item: { flour: 4, chili: 2 } },
        lines: [['narr', '沈硯要回鎮外的老家一趟。你揉好麵團、包了一把辣椒，跟{她|他}一起去。'], ['narr', '那是兩間舊瓦房。一位頭髮花白的婦人坐在門檻上挑菜，屋裡的桌上擺著三副碗筷。'],
          [NPCQ('沈大娘'), '硯兒回來啦？快一點，阿墨的麵要多放一點辣，他等一下採完藥回來就要吃的。'], ['shenyan', '……好，娘。我來放。'],
          ['player', '（{她|他}答得很順，像是這句話已經答過很多年了。）'],
          ['narr', '你擀麵、下鍋。沈硯低著頭，在第三只碗裡仔仔細細加了兩勺辣油。'],
          ['shenyan', '我娘從那一年開始就變成這樣了，神智有時候清楚，有時候糊塗。糊塗的時候，她就以為阿墨只是上山還沒有回來。'], ['shenyan', '我吃麵都加兩勺辣油……是替他吃的。他最愛吃辣。'],
          ['narr', '第三碗麵已經放涼了。沈硯把它端過來，吃到一根都不剩。']],
        reward: { aff: 4 } },
      { hint: '那一天，其實是誰該上山', aff: 70,
        lines: [['narr', '從山上下來，沈硯順路帶你回了一趟老家。夜裡，沈大娘難得清醒過來，拉著你的手說了很多話。沈硯在門外劈柴，屋裡說的話都聽得見。'], [NPCQ('沈大娘'), '掌櫃的，硯兒這孩子心裡有一個疙瘩，已經放了十七年了。'],
          [NPCQ('沈大娘'), '硯兒一直以為，是{她|他}睡著了，才沒有看好弟弟。其實那天夜裡我燒糊塗了，一直念著，要是有後山那種退燒的草就好了。'],
          [NPCQ('沈大娘'), '天快亮的時候，阿墨跑到我床邊說：「娘，我去採那個草。不要叫醒{阿姊|哥}，{她|他}守了一整夜。我採一把就回來。」'],
          [NPCQ('沈大娘'), '我聽見了，可是我燒得連手都抬不起來，沒有攔住他。'],
          [NPCQ('沈大娘'), '這些話我一直不敢講。我怕講出來以後，連我自己都撐不住……可是我不能再讓硯兒一個人扛著了。'],
          ['narr', '門外的劈柴聲停了很久很久。'], ['shenyan', '……娘。這十七年來，妳也是一個人扛著啊。'],
          ['narr', '沈硯走進屋裡，在母親面前跪了下來。母{女|子}兩個人抱在一起。這是十七年來的第一次，兩個人都沒有忍住眼淚。']],
        reward: { aff: 5, attr: ['str', 2] } },
      { hint: '那把鐮刀，該放在哪裡', aff: 82,
        lines: [['narr', '沈硯把母親接到了桃溪鎮，在客棧後街租了一間小屋。'], ['shenyan', '少掌櫃。那把鐮刀，我已經磨乾淨了。'],
          ['shenyan', '我以前當捕快，是想給自己一個交代。可是我抓到的人越多，就越覺得欠阿墨的還不清。'],
          ['shenyan', '現在不一樣了。我多巡一條街，鎮上也許就有一戶人家，不必替回不來的人多擺一副碗筷。'],
          ['narr', '{她|他}把鐮刀掛在客棧的柴房門口。從此以後，鎮上的孩子上山摘野果之前，都得先在沈捕快面前站成一排點名報備，連帶了幾個饅頭都要記在簿子上，架勢比盤查江洋大盜還嚴肅。'],
          ['shenyan', '我娘說，以後桌上還是會擺三副碗筷。第三副是留給你的。……辣油你自己加。'],
          ['player', '好。那我每次都加兩勺。'],
          ['narr', '沈硯嘴角很輕地彎了一下，又像想起公門規矩似的立刻板起臉，一本正經地說：「……辣油太貴，兩勺以上要自帶辣椒。」']],
        reward: { attr: ['str', 4], aff: 5, rep: 80 } },
    ],
    backstory: [
      '沈硯是桃溪鎮外沈家坳的人，父親原本是縣衙老捕快，弟弟叫沈墨，小{她|他}五歲，最愛吃辣。爹替兩個孩子各刻了一塊木牌，一塊「硯」、一塊「墨」。',
      '十七年前的秋天，母親發高燒，五歲的沈墨一個人上荒山採退燒的草，再也沒有回來。搜山的人只找回他的小鐮刀和狼的腳印。父親進山找兒子的時候殉職，衙門三天結案，說阿墨是被狼叼走了。母親從那之後時好時壞，桌上永遠擺著三副碗筷。',
      '沈硯考進縣衙當了捕快。{她|他}辦案一板一眼、從不通融，同僚都怕{她|他}三分。沒有人知道{她|他}每次吃麵加的兩勺辣油，是替另一個人吃的。',
      '那把生鏽的小鐮刀如今掛在雲來客棧的柴房門口。桃溪鎮的孩子上山，得先過沈捕快那一關，{她|他}會數清楚人頭，問清楚幾時回來。',
    ],
  },
});

Object.assign(MATE_QUESTS, {
  // ---------- 柳如煙 ----------
  ruyan: {
    title: '沒唱完的那一折', teaser: '柳如煙說書說到某一段，總會忽然換個故事。',
    start: { aff: 40 },
    steps: [
      { hint: '有一段書，她從來不說完', aff: 40,
        lines: [['narr', '柳如煙說《鎖麟囊》，說到「一霎時把七情俱已昧盡」那一句時，醒木猛地一拍，硬生生拐成了「且說張三在酒樓偷喝了三碗老醋」，拐得滿堂看客手裡的瓜子都停在半空。'], ['ruyan', '少掌櫃的耳朵真尖，連我這招「生硬轉場」都聽出來了。……那一折，我實在說不下去。'],
          ['ruyan', '那是我師姊的戲。我們戲班叫「慶雲班」，她是當家花旦，我只是在台邊打板的小丫頭。'],
          ['ruyan', '戲班散掉的那一天，台上唱的就是這一折。師姊唱到一半，戲台就塌了。'], ['ruyan', '後來的事情我記不清楚了。我只記得師姊那一句沒有唱完。那一句就一直卡在我的嗓子裡。']],
        reward: { aff: 3 } },
      { hint: '她的本子裡，夾著一張戲單', aff: 55,
        lines: [['narr', '柳如煙的小本子裡夾著一張燒焦了半邊的戲單，上面有十幾個名字，大半被她用硃筆圈了起來。'], ['ruyan', '圈起來的，都是我已經找到的人。琴師在煙水澤開了一間胡琴鋪，武生改行去押鏢了，丑角……丑角前年過世了，我去給他上了香。'],
          ['ruyan', '我到處收集故事，其實是在到處打聽他們的下落。因為說書人走到哪裡都有人來搭話，打聽起來最方便。'],
          ['ruyan', '現在只剩下一個名字還沒有圈，就是我的師姊，雲秋聲。'], ['ruyan', '戲台塌下來的時候，是她把我推出去的。我連她是死是活都不知道。別人的結局我說過幾百個，可是我自己的這一個……我不敢聽。'],
          ['player', '那就先不聽。等哪一天有了消息，我陪妳一起聽。']],
        reward: { aff: 4 } },
      { hint: '一位住客，哼著一段熟悉的調子', aff: 70,
        lines: [['narr', '夜裡，樓上客房傳來一段低低的哼唱。柳如煙手裡的茶杯「噹」地落在桌上。'], ['ruyan', '這個過門……這是慶雲班自己改的過門，外面的人不可能會！'],
          ['narr', '哼歌的是一個獨自跑買賣的貨郎。他說，這個調子是在北邊三百里外的臨河鎮學來的。那裡的茶館有一位眼睛看不見的女先生，她不唱戲，只說書，每次開場之前都要哼這麼一段。'],
          [NPCQ('貨郎'), '那位女先生說書有一個奇怪的規矩，說到最精彩的地方，一定會留下半句不說。她說，另外的那半句在她師妹那裡。'],
          ['ruyan', '……'], ['narr', '柳如煙用摺扇擋住了臉。可是在扇面後面，她的肩膀抖得很厲害。'],
          ['ruyan', '少掌櫃，我想去一趟臨河鎮。……這一回的結局，我得自己去聽。']],
        reward: { aff: 5 } },
      { hint: '把那半句接上', aff: 82,
        lines: [['narr', '柳如煙去了一趟臨河鎮。回來的那天晚上，她沒有休息，換了身素淨衣裳就直接走上了大堂的書台。'], ['ruyan', '各位看官，今晚我要說一段新書。這段書有兩個說書人，一個在三百里外，另一個就在這兒。'],
          ['ruyan', '從前有個戲班子，戲台塌下來的那一瞬，當家花旦把台邊打板的小丫頭推了出去，自己卻被橫樑砸傷，從此雙目失明。她怕拖累旁人，一個人悄悄走了，往後改行說書，每回說到緊要處總留半句。'],
          ['ruyan', '小丫頭找了她十二年。兩個人重逢的那一天，花旦伸手摸著她的臉，笑著說：「妳的板，還是打快了半拍。」'],
          ['narr', '她把醒木一拍。這一次，她把那一折《鎖麟囊》從頭到尾說完了，一個字都沒有換。全場先是安靜了一會兒，接著叫好的聲音大到差點把屋頂掀掉。'],
          ['ruyan', '少掌櫃，師姊說她不搬過來，因為臨河鎮的茶客離不開她。不過我們說好了，以後她寫上半句，我寫下半句，兩個人用書信往來，一起寫一部《慶雲班》。'],
          ['ruyan', '……對了，信差的腳錢先記在客棧帳上。放心，書裡我把少掌櫃寫成英明神武的大東家，這筆潤筆費你穩賺不賠！']],
        reward: { attr: ['charm', 4], aff: 5, rep: 90 } },
    ],
    backstory: [
      '柳如煙是「慶雲班」班主在柳樹下撿來的孩子，所以姓柳。她在戲台邊長大，五歲學打板，七歲就能把整本戲文背下來。',
      '當家花旦雲秋聲大她九歲，把她當親妹妹帶。她的說書底子，其實是雲秋聲哄她睡覺時一段一段講出來的。',
      '十二年前，戲班在一座年久失修的廟台上演《鎖麟囊》，台塌了。雲秋聲把她推了出去。混亂之後，戲班散了，她以為師姊死了，又不敢信。',
      '她改行說書，走遍南北，一邊收集奇聞，一邊在一張燒焦的戲單上圈名字。最後一個名字，是在雲來客棧的樓梯口，靠一段只有慶雲班的人才會哼的過門找到的。',
    ],
  },
  // ---------- 艾山 ----------
  aishan: {
    title: '第三段歌', teaser: '艾山母親的那首歌，他好像只會唱兩段。',
    start: { aff: 40 },
    steps: [
      { hint: '那首歌，總是唱到一半就停', aff: 40,
        lines: [['narr', '艾山在後院烤肉，哼著母親的歌。唱完第二段，他停了一下，又從頭唱起。'], ['aishan', '少掌櫃聽出來了？對，這首歌有三段，可是我只會兩段。'],
          ['aishan', '第三段，我娘只有在自己一個人的時候才唱。我小時候裝睡偷聽過，調子我記得，可是詞我一句都聽不懂。那不是我們那邊的話。'],
          ['aishan', '她很早就走了。我問過駝隊裡所有的老人，可是沒有一個人會唱。'], ['aishan', '一首歌少了一段，就像饢少放了鹽。雖然吃得下去，可是味道就是不對。']],
        reward: { aff: 3 } },
      { hint: '香料袋的夾層裡，縫著東西', aff: 55,
        lines: [['narr', '艾山想了幾天，還是把香料袋夾層的線一針一針拆開了。裡面縫著一小塊硬硬的東西。'], ['narr', '那是一塊磨得很薄的桃木小牌，上面刻著一個漢字「蓁」。背面刻著水波的花紋，還有一座小小的三孔石橋。'],
          ['aishan', '漢字？我娘……她的頭髮是黑的，眼睛也是黑的。駝隊的人都說她是從東邊嫁過來的，可是她自己從來不提。'],
          ['lian', '艾山大哥，這座三孔橋……很像我們鎮口桃溪上的那一座呀。'], ['aishan', '……什麼？']],
        reward: { aff: 4 } },
      { hint: '烤一隻羊腿，請鎮上的老人來吃', aff: 68, need: { item: { lamb: 3, cumin: 2 } },
        lines: [['narr', '你和艾山烤了一整隻羊腿，把鎮上六十歲以上的老人全都請來了。艾山怕老人家啃不動，特地拿切羊大刀把肉片得跟紙一樣薄，又順手撒了半罐孜然，嗆得幾位大爺邊打噴嚏邊喊香。酒過三巡，艾山站起來，哼出了第三段的調子。'], ['narr', '在座的老人們先是愣了一下。接著，坐在角落的一位老婆婆用發抖的聲音跟著唱了起來。'],
          [NPCQ('老婆婆'), '「桃溪水，三孔橋，橋下的阿妹洗衣裳……」這是我們桃溪的採菱歌呀！後生，{你}是從哪兒學來的？'],
          [NPCQ('老婆婆'), '等一等……三十多年前，橋頭的葉家有個閨女叫阿蓁，她跟著一支路過的駝隊走了。她娘為了這件事哭了半年。那個閨女唱的採菱歌，是全鎮最好聽的。'],
          ['aishan', '阿蓁……蓁。'], ['narr', '艾山手裡的鐵籤掉進了炭火裡。他走遍了駝道上所有的城，最後讓他停下腳步的這個小鎮，原來就是母親的故鄉。']],
        reward: { aff: 5, rep: 40 } },
      { hint: '橋頭的那戶人家', aff: 80,
        lines: [['narr', '橋頭的葉家只剩下一座空院子，和院裡一棵老桃樹。鄰居說，葉家的老太太在十年前過世了，臨終之前還在念著嫁到遠方的女兒。'], ['aishan', '我來晚了十年。'],
          ['narr', '艾山在院子裡站了很久。然後他對著那棵老桃樹，把母親的歌從頭到尾唱了一遍。三段都唱了，一句也沒有少。第三段的詞，是老婆婆一句一句教給他的。'],
          ['aishan', '阿娜說，迷路的時候唱這首歌，駱駝就會帶你回家。'], ['aishan', '我一直以為她說的家是沙漠。原來她一直在教我，怎麼回她的家。'],
          ['aishan', '少掌櫃，駱駝沒有騙人。我到家了。'],
          ['player', '嗯，歡迎回家。今晚的火我來生。'],
          ['narr', '後來，艾山用沙海的孜然烤了桃溪的鮮魚。阿蓮站在一旁看得眉頭打結，鎮上的人嘴上也直喊味道好怪，可是到了打烊，連魚骨頭都沒剩下一根。']],
        reward: { attr: ['cook', 4], aff: 5, rep: 80, items: { cumin: 4, lamb: 2 } } },
    ],
    backstory: [
      '三十多年前，桃溪鎮橋頭葉家的女兒阿蓁，愛上了一個隨駝隊路過的沙海廚子，跟著駝鈴走了，再也沒有回來。',
      '她在沙漠邊的綠洲生下艾山，教他烤肉、認香料，也教他一首歌。前兩段是丈夫的話，第三段是桃溪的採菱歌，那一段她只在想家的時候唱。',
      '艾山十歲那年，阿蓁病逝，留給他一只香料袋。袋子的夾層裡縫著一枚桃木牌，一面刻著「蓁」字，另一面刻著一座三孔橋。',
      '艾山跟著駝隊走了二十年，在桃溪鎮弄丟了香料袋，為了找它才留了下來。他一直以為那是巧合。直到他在鎮上的老人面前，哼出了那第三段歌。',
    ],
  },
  // ---------- 白芷 ----------
  baizhi: {
    title: '師父的藥箱', teaser: '白芷的藥箱最底下那一格，從來不打開。',
    start: { aff: 40 },
    steps: [
      { hint: '藥箱最底下的那一格', aff: 40,
        lines: [['narr', '白芷在整理藥箱，最底下的那一格用麻繩捆著。你多看了一眼，她的手就停住了。'], ['baizhi', '那一格是師父的。裡面是他的針包。我沒資格用。'],
          ['baizhi', '鬧瘟疫那年，村裡的藥不夠了。師父叫我翻山去鄰縣求藥，他說三天就能來回。'],
          ['baizhi', '可是山路被大雨沖斷了，我走了七天才回來。回到村口的時候，那裡已經掛了白幡。'], ['baizhi', '我是大夫。我揹著一整箱的藥，站在師父的墳前。……那種滋味，你不會想知道的。'],
          ['player', '（我沒有接話，只是幫她把散在桌上的藥包一包一包收好。）']],
        reward: { aff: 3 } },
      { hint: '鎮上有人病了，她卻遲遲不下針', aff: 55, need: { item: { dates: 3, ginseng: 1 } },
        lines: [['narr', '鎮東有個孩子發高燒，全身抽搐，孩子的娘抱著他衝進客棧。白芷替他把了脈，臉色一下子發白。'], ['baizhi', '這是急驚風……一定要下針。可是我的針法只學了一半，師父還沒有教完。'],
          ['player', '那就用師父的針。'], ['baizhi', '我說了我沒資格——'], ['player', '白芷。那一次妳遲了七天，可是這一次，妳人就在這裡。'],
          ['narr', '白芷咬著牙，解開了麻繩。針包攤開來，裡面九根銀針排得整整齊齊。她的手抖了一下，然後穩住了。'],
          ['narr', '三針下去，孩子「哇」地哭出聲來。白芷靠著牆滑坐在地上，半天說不出話。'],
          ['narr', '你燉了兩碗參棗湯，一碗給孩子，一碗塞進白芷手裡。她捧著喝完，才站得起來。']],
        reward: { aff: 4, rep: 40 } },
      { hint: '針包的夾層裡，有一張紙', aff: 70,
        lines: [['narr', '白芷從古林採回了師父教她認的那味藥。清洗銀針的時候，她在針包的夾層裡摸到兩張摺得很小的紙。一張寫滿了她師父的字，寫得歪歪斜斜，看得出來是生病的時候寫的。'], ['baizhi', '「芷兒，師父算過了。鄰縣的藥就算三天內送到，也救不了這一整個村子。師父把妳支開，是因為妳如果留下來，一定會守著病人不肯走，最後連妳也一起賠進去。」'],
          ['baizhi', '「師父教了妳十二年，只怕一件事，就是妳會把醫不好的人，全都算成自己欠的債。大夫不是神仙。醫得了的就醫，醫不了的，陪他走一程也算是醫。」'],
          ['baizhi', '「這個針包給妳。以後妳的手，就是師父的手。」'],
          ['narr', '她唸到最後一句，聲音就斷了。'],
          ['baizhi', '……他是故意的。他從一開始就知道我趕不回來。'], ['baizhi', '這個老頭子……到最後一刻還在替我開方子。'],
          ['narr', '白芷把那張紙貼在心口，哭得像個孩子。這是你第一次看見她哭。'], ['narr', '另一張只寫了半張藥方。她看了一眼，先收了起來。']],
        reward: { aff: 5 } },
      { hint: '她想寫一本書', aff: 82, need: { item: { lingzhi: 1 } },
        lines: [['narr', '白芷把師父的針包掛回了腰間。這一次，她沒有再捆上麻繩。'], ['baizhi', '我想通了。這些年我到處走，嘴上說是行醫，其實是在逃。我在哪裡都不敢待太久，因為我怕又有誰是我來不及救的。'],
          ['baizhi', '可是師父說，醫不了的人，陪他走一程也算是醫。那我就得留下來，才陪得了人。'],
          ['baizhi', '我要寫一本書，叫《灶邊方》。書裡不寫名貴的藥，只寫一般人家灶房裡就有的東西，像是薑、棗、蘿蔔、小米。這樣請不起大夫的人，自己也能照著煮。'],
          ['narr', '那晚她寫到三更。你泡了一壺靈芝茶，放在她的硯台旁邊。'], ['baizhi', '……靈芝太貴了，書裡不寫這個，而且這都三更天了，少掌櫃自己的肝是不要了嗎？……算了，這一壺我收下。'],
          ['baizhi', '第一個方子就寫客棧的參棗湯，我還特地一筆一畫寫端正了，免得鄉親照著抓藥看成鬼畫符。還有，那天你說的那句話我也記下來了。寫在哪一頁，我不告訴你。'],
          ['narr', '《灶邊方》的第一頁寫著：「師父陳濟安口授，弟子白芷在雲來客棧記錄」。']],
        reward: { attr: ['cook', 3], aff: 5, rep: 90, potions: { pill: 2 } } },
    ],
    backstory: [
      '白芷是個棄嬰，被鄉下大夫陳濟安撿回藥鋪（鎮上人都叫他陳老拐），用一味藥材給她取了名。她三歲認藥，七歲抓方，十二歲就能替師父出診。',
      '陳老拐看病不收窮人的錢，一輩子沒攢下家當，只有一只藥箱、一包銀針。他常說：「醫者走到哪，哪裡就是醫館。」',
      '白芷十七歲那年，村裡鬧瘟疫。師父支她翻山求藥，她被大雨困了七天，回來時師父已經染疫過世。她認定是自己來遲了，從此揹著藥箱四處行醫，哪裡都不久留，師父的針包捆著麻繩，一次也不敢用。',
      '直到在雲來客棧，她才在針包的夾層裡讀到師父的遺言：那一趟，本來就是為了把她支開。如今她的《灶邊方》已經寫到第四十三個方子，每一個，都是尋常灶房裡煮得出來的。',
    ],
  },
  // ---------- 墨羽 ----------
  moyu: {
    title: '斷弦的弓', teaser: '墨羽背上有兩把弓，其中一把沒有弦。',
    start: { aff: 40 },
    steps: [
      { hint: '那把沒有弦的弓', aff: 40,
        lines: [['narr', '墨羽擦弓的時候，總是先擦那把沒有弦的。弓身烏黑，握把被磨出了手指的形狀。'], ['moyu', '……我爹的。'],
          ['moyu', '八年前，大雪封山。鎮上有人來敲門，說有個孩子在山裡走丟了。'], ['moyu', '我爹比了比山，又拍拍自己的胸口。獵人認得山，獵人不去的話還有誰能去。他就去了。孩子找回來了。他沒有回來。'],
          ['moyu', '這把弓是後來在崖底找到的，弦已經斷了。……我沒有再替它上過弦。'], ['moyu', '後來鎮上的人一次也沒有來過，連一句謝都沒有。所以我以前不肯下山。'],
          ['player', '（他說得很平，手卻一直按在那把沒有弦的弓上。）']],
        reward: { aff: 3 } },
      { hint: '每到下雪，都有人在山腳放東西', aff: 55, cond: () => State.season() === 3 || MateQuest.n('moyu') > 1 || G.day > 60,
        lines: [['narr', '墨羽帶你去看他山腳的舊屋。屋前的石頭上，擺著一罈封好的酒、一包鹽、一雙新納的棉鞋。'], ['moyu', '每年下雪都有人放在這兒。大概是過路人落下的。……山裡的過路人，記性都很差，連鞋都會忘。'],
          ['moyu', '這些鞋每年都大一點，每一雙都剛好合我的腳。'], ['player', '墨羽，會不會是——'], ['moyu', '不知道。我不想知道。'],
          ['narr', '他嘴上這麼說，卻把那雙棉鞋拿起來，翻過來看了很久。鞋底納著一個小小的「安」字。']],
        reward: { aff: 4 } },
      { hint: '守一夜，看看是誰', aff: 68, need: { item: { wine: 2 } },
        lines: [['narr', '你溫了兩壺酒，陪墨羽在舊屋後守了一夜。酒喝完的時候，天也快亮了。這時候，有一個年輕人提著包袱，一瘸一拐地走到石頭前面。'], ['narr', '他放下東西，對著空屋深深鞠了一躬，轉身要走。'],
          ['moyu', '站住。'], [NPCQ('年輕人'), '……！墨、墨羽大哥。'],
          [NPCQ('年輕人'), '我叫安生。八年前在山裡走丟的那個孩子，就是我。我的腿是那時候凍壞的。'],
          // v168：墨老山是啞巴，那句話是比手勢比出來的（作者決定第 26 條的意思不變）
          [NPCQ('年輕人'), '那時候墨大叔把我塞進樹洞裡，又把他的皮襖裹在我身上。他不會說話，就在我面前比了一個跟我差不多高的孩子，指了指山腳，又拍拍我的頭。'],
          [NPCQ('年輕人'), '我後來才懂，他是說：「別怕，我兒子跟{你}差不多大，他一個人在家都不哭。」然後他就出去把狼引開了。'],
          [NPCQ('年輕人'), '我每年都想敲門，可是我不敢。因為我活下來了，{你}卻沒有了爹……我娘說，至少要讓那個孩子冬天有鞋穿。'],
          ['moyu', '……'],
          ['narr', '墨羽什麼也沒說。他把石頭上那雙棉鞋拿起來抱在懷裡，站了很久。']],
        reward: { aff: 5 } },
      { hint: '弓弦', aff: 80,
        lines: [['narr', '墨羽好幾天都沒有說話。後來有一天清早，他用夜裡帶回來的獸筋，搓了一根新的弓弦。'], ['moyu', '我恨了八年。我恨鎮上的人只會來敲門求救，卻不會來道謝。'],
          ['moyu', '可是他每年都來。他瘸著腿，走十里的雪路來。'], ['moyu', '我爹最後比給別人看的，是在誇我。……他到最後都覺得，我一個人也可以。'],
          ['narr', '他把新弦掛上那把烏黑的舊弓，慢慢拉滿。弓身「嗡」地一聲，像睡了很久的人伸了個懶腰。'],
          ['moyu', '少掌櫃。我想請安生來客棧吃飯，可以嗎。……菜我來做，就做泥烤雞。'], ['narr', '那頓飯，兩個年輕人埋頭把一整隻泥烤雞啃得乾乾淨淨，全程只說了兩句話：安生說「雞皮真脆」，墨羽說「嗯」。臨走的時候，墨羽把自己獵的一張狼皮塞進了安生懷裡。'],
          ['moyu', '腿不好的人，冬天床要鋪厚一點。……明年你來，就敲門。']],
        reward: { attr: ['speed', 4], aff: 5, rep: 70, gear: ['weapon', 'ironbow'] } },
    ],
    backstory: [
      // v168：墨羽是十七年前被狼叼走的沈墨，獵戶在山那邊救下他；遊戲裡不說破（docs/沈硯與墨羽身世線-2026-12-20.md）
      '墨羽的父親是荒山深處最好的獵戶，認得每一條獸徑。他是個啞巴，說不出自己的名字，鎮上的人就照兒子的名字叫他墨老山。',
      '十七年前的秋天，他在山那邊從一頭狼的嘴裡搶下一個五歲的孩子。孩子醒來以後什麼都記不得，身上只有一塊刻著「墨」字的木牌。墨老山背著他走遍山那邊的村子，沒有人認得這個孩子，就把他留下來養，叫他墨羽，比著手勢教他認腳印。墨羽十歲那年，父子倆搬到荒山這一側的山腳，很少下山。',
      '八年前的大雪天，鎮上一個孩子在山裡走失。墨老山連夜進山，把孩子藏進樹洞，自己引開狼群，墜下了山崖。',
      '十四歲的墨羽在崖底找回父親斷了弦的弓。鎮上辦了喪事，卻沒有人敢上門面對那個失去父親的少年。他因此認定山下的人涼薄，獨自在山腳住了八年。',
      '他不知道的是，被救的孩子每年冬天都拖著凍壞的腿，走十里雪路，在他屋前放下一雙合腳的棉鞋。那把舊弓，如今上了新弦。',
    ],
  },
  // ---------- 阿牛 ----------
  aniu: {
    title: '第五碗飯', teaser: '阿牛最近吃得好像比以前少了。',
    start: { aff: 40 },
    steps: [
      { hint: '一頓能吃五碗的人，只添了兩碗', aff: 40,
        lines: [['narr', '這幾天，一頓能吃五碗飯的阿牛，只添了兩碗就放下筷子，還說自己飽了。'], ['lian', '阿牛，{你}是不是哪裡不舒服？還是阿蓮姊的菜不好吃了？'],
          ['aniu', '沒、沒有！好吃！俺就是……就是不餓！'], ['narr', '他的肚子很不給面子地叫了一聲。'],
          ['aniu', '……少掌櫃，俺老實說。俺二弟來信了，他說鎮上的先生誇他是讀書的料，所以他想去縣學唸書。可是束脩一年要三兩銀子。'],
          ['aniu', '俺掰著指頭算過了，一頓少吃三碗，一天就少吃……呃，指頭不夠用，反正能省一點是一點！'],
          ['lian', '傻瓜，飯哪是能省的東西。{你}餓壞了，阿蓮姊可不幫{你}扛米。']],
        reward: { aff: 3 } },
      { hint: '他半夜還在碼頭扛貨', aff: 55,
        lines: [['narr', '半夜，你發現阿牛的鋪蓋是空的。你順著燈火一路找到碼頭，看到他正一個人扛著夜船的貨，腳步都是飄的。'], ['player', '阿牛！你白天在客棧幹一天活，晚上還來扛貨？'],
          ['aniu', '少掌櫃……俺、俺沒耽誤客棧的活！俺就是想多掙幾個——'], ['narr', '話沒說完，他腿一軟，連人帶麻袋坐在了地上。'],
          ['shan', '臭小子！力氣是這樣使的嗎！{你}人要是垮了，{你}弟弟唸書的錢誰來供？'], ['aniu', '可是鐵山大哥……俺是大哥啊。俺爹走的時候，俺答應過，弟妹的事都是俺的事。'],
          ['aniu', '俺從來沒想過俺自己要什麼。俺只會扛東西。'],
          ['player', '先回去睡。錢的事明天大家一起想，這不是你一個人的事。']],
        reward: { aff: 4, attr: ['str', 2] } },
      { hint: '大家偷偷湊了一樣東西', aff: 68, need: { money: 300 },
        lines: [['narr', '你先出了第一份，夥計們也你一把、我一把地湊錢。阿蓮拿出私房錢，鐵山摸出藏在鞋底的酒錢，就連青苗都從後院土裡刨出一把沾著泥巴的銅板，她說還沒發芽，先借阿牛用。'], ['narr', '錢袋放在阿牛面前。他愣愣地看著，嘴巴張了半天。'],
          ['aniu', '這、這俺不能收！俺娘說，不能拿別人的——'], ['lian', '這不是「別人」的錢。這是客棧的人湊給自家人的。'],
          ['shan', '這些算是借{你}的！以後從{你}的月俸裡慢慢扣。但是有一個條件，飯{你}要給俺照樣吃五碗！'],
          ['narr', '阿牛抱著錢袋，「哇」的一聲哭了出來，哭得比他吃飯的聲音還響。'], ['aniu', '俺、俺一定還！就算俺這輩子都還不完，俺也要還！']],
        reward: { aff: 6, rep: 40 } },
      { hint: '問問他：你自己想要什麼', aff: 80, need: { item: { flour: 3, veg: 2 } },
        lines: [['narr', '二弟進了縣學，阿牛也恢復了一頓吃五碗。有一天打烊以後，你照著他第一次來客棧那天吃的，下了一碗兩文錢的陽春麵給他。'],
          ['player', '你二弟上學的事安頓好了。那你自己呢，你想要什麼？'], ['aniu', '俺？俺……俺沒想過。'],
          ['narr', '他捧著碗想了很久，臉慢慢紅了。'], ['aniu', '俺想……學煮這碗麵。'],
          ['aniu', '俺第一次來客棧那天，身上只有兩文錢。阿蓮姊給俺下了一碗麵，還偷偷多臥了一個蛋。俺這輩子沒吃過那麼好吃的東西。'],
          ['aniu', '俺想有一天，也能煮一碗那樣的麵，給跟俺那時候一樣的人吃。'],
          ['narr', '阿蓮手把手教了他三天。第一碗鹹得發苦，第七碗糊成了麵疙瘩，阿牛怕浪費糧食，硬是含著淚自己全吃光了。到了第二十碗端出來，總算湯清、麵韌、蔥花碧綠。'],
          ['lian', '……及格了。蛋要臥在麵底下，這樣客人吃到最後才會發現。'], ['aniu', '嘿嘿……俺會了！俺以前只會扛東西，這是俺第一次自己做出東西！'],
          ['narr', '從那以後，每次有衣服破舊的人在客棧門口張望，阿牛就會默默下一碗麵端出去。麵的底下，總是臥著一個蛋。']],
        reward: { attr: ['cook', 5], aff: 5, rep: 80 } },
    ],
    backstory: [
      '阿牛是下游石灘村人，家裡六口：爹、娘、他，底下一個弟弟、兩個妹妹。他十三歲那年，爹在碼頭被貨箱砸傷，沒熬過冬天，臨終前只說了一句：「牛兒，{你}是大哥。」',
      '他從那天起就沒再為自己打算過。十四歲到桃溪鎮的碼頭扛貨，力氣是全碼頭最大的，工錢一文不留地託人帶回家。',
      '他不識字、不會算帳，唯一的享受是每天收工後到雲來客棧吃一碗兩文錢的陽春麵。那碗麵從第一天起，底下就多臥了一個蛋。',
      '二弟後來考進了縣學，束脩是整間客棧湊出來的。而阿牛這輩子頭一個為自己許的願望，是學會煮一碗陽春麵。',
    ],
  },
});

// ============================================================
//  夜晚閒聊追加台詞（字串＝隨時會說；物件＝合乎情境時比較常說）
// ============================================================
Object.assign(CHAT_MORE, {
  lian: [
    '今天的蔥切得特別齊。……少掌櫃沒發現嗎？下次我切歪一點好了。',
    '湯裡多放了一片薑。夜裡涼，少掌櫃喝了再睡。',
    '鐵山大哥又偷喝料酒了。我在瓶子上畫了線，他不知道。',
    '我爹說，廚子的手不能戴戒指。……我、我只是忽然想到而已。',
    '客人剩下的菜，我都會嚐一口。不是嘴饞，是想知道哪裡沒做好。',
    '青苗說菜會說話。我聽不見，可是鍋裡的聲音，我聽得懂。',
    '少掌櫃今天只吃了半碗飯。是不是有心事？',
    '灶王爺的畫像舊了。過年的時候，我們換一張新的吧。',
    '金鈴姑娘的蝦餃，摺子有十三道。我數過了，我只摺得出十二道。',
    '以前在別的飯鋪洗碗，沒人問我會不會做菜。這裡的灶台，是叔父讓給我的。',
    '明天想吃什麼？……每次都說「都好」，阿蓮最怕聽到這兩個字了。',
    '鹽罐見底了。日子過得真快，上一罐好像才剛開封呢。',
    { t: '春筍冒頭了。筍要趁露水沒乾的時候挖，回來立刻下鍋，一刻都不能等。', season: 0 },
    { t: '天熱，我熬了綠豆湯鎮在井裡。少掌櫃自己去撈，不許說是我熬的。', season: 1 },
    { t: '桂花開了。我想收一些做糖桂花，冬天沖水喝。', season: 2 },
    { t: '下雪天最適合燉湯。爐火不熄，整間灶房都是暖的。', season: 3 },
    { t: '過節的菜要做得圓圓滿滿。我娘說，盤子裡不留缺口，一年才不缺人。', fest: true },
    { t: '少掌櫃……手借我一下。沒事，就是想確認一下，不是在作夢。', aff: [85, 100] },
    { t: '外頭下雨了。雨天的柴火潮，我多備了一綑在灶邊。', rain: true },
  ],
  qing: [
    '今天有個客人說我端盤子像在舞劍。……這是誇我吧？是誇我吧！',
    '我數過了，從灶房到最遠那桌，一共二十七步。我的紀錄是三息！',
    '青嵐山的早飯是白粥配鹹菜，連吃十年。這裡每天都不一樣，太奢侈了。',
    '師兄說我的劍太直。可是直的不好嗎？直的最快啊。',
    '那個客人把辣椒挑出來不吃。我差點拔劍。',
    '{P}，你手上有繭了。握鍋鏟的繭，跟握劍的繭，位置不一樣喔。',
    '我昨晚夢到師父拿戒尺追我，嚇醒了。',
    '鐵山大哥說要教我喝酒。我喝了一口就倒了。不准笑！',
    '後院那棵桃樹，是很好的梅花樁。青苗不讓我踩，小氣。',
    '我的月俸都存起來了。存夠了要買一把新劍鞘——不對，先買十斤辣椒。',
    '練劍的人，手要穩，心要靜。……可是你一走過來，我的劍尖就亂晃，奇怪。',
    '今天沒摔盤子！連續第九天！',
    { t: '春天的風是軟的，劍招使出去都輕飄飄的。師父說，這叫順勢。', season: 0 },
    { t: '熱死了！我要去溪裡泡著練劍！……你不准跟來。', season: 1 },
    { t: '下雪了！青嵐山的雪比這裡大十倍，我們都在雪地裡站樁，站到變成雪人。', season: 3 },
    { t: '下雨天練劍最好，雨滴就是靶子。我今天刺中了一百三十滴！', rain: true },
    { t: '……{P}。往後你走夜路，我走你前面。不是因為你弱，是我想。', aff: [85, 100] },
  ],
  mo: [
    '今日有位客人付了一枚前朝的銅錢。在下沒捨得找開，自己墊了。',
    '掌櫃的字，橫不平、豎不直。若不嫌棄，在下每日教掌櫃寫十個。',
    '算盤珠子該上油了。打起來不脆，帳也跟著糊塗。',
    '在下數過，本月來客最多的是初四，下雨。可見下雨天，人更想吃口熱的。',
    '阿蓮姑娘問在下「鹽少許」的少許是多少。在下翻遍群書，答不上來。',
    '在下昨夜讀書讀到三更，蠟燭錢……記在下自己帳上。',
    '鐵山兄的酒帳又賒了三筆。在下替他記成了「灶房耗材」。掌櫃可別說出去。',
    '書上說「治大國若烹小鮮」。在下看阿蓮姑娘煎魚，才知道這話不假：不可亂翻。',
    '在下的字寫在菜單上，被油煙一燻，倒比寫在卷子上更有人看。',
    '有客人問在下，讀書人怎麼甘心打算盤？在下說，算盤上的數，比文章老實。',
    '掌櫃，下月的柴價要漲。在下已先訂了三十擔。',
    '夜深了，掌櫃早些歇息。帳，在下明早再對。',
    { t: '「春眠不覺曉」……在下今晨確實睡過頭了，掌櫃恕罪。', season: 0 },
    { t: '秋闈的日子近了。在下聽見趕考的車馬聲，心裡已經不亂了。', season: 2 },
    { t: '呵氣成霜。在下的硯台都凍住了，得放在灶邊烘一烘。', season: 3 },
    { t: '佳節當前，在下寫了副對聯貼在門口。橫批是「客似雲來」。', fest: true },
    { t: '在下近日記帳，筆下常多出一個名字。……是掌櫃的名字。帳本只好重抄。', aff: [85, 100] },
  ],
  miao: [
    '今天有一隻蝴蝶停在我頭上！牠說我很香！',
    '蘿蔔在土裡會偷偷講話喔。它們在比誰比較胖。',
    '人類睡覺為什麼要蓋被子？我都蓋土。',
    '阿蓮姊姊切菜的時候，我有跟菜說「謝謝」。',
    '鐵山叔叔打呼的聲音，跟打雷一樣。雷來了會下雨，他打呼什麼都沒有。',
    '我今天長高了一片葉子那麼多！',
    '為什麼大人吃苦的東西要說「回甘」？苦就是苦呀。',
    '九娘姊姊的尾巴好軟。她說再摸要收錢。',
    '月亮今天是彎的。是不是被誰咬了一口？',
    '我把銅板種在土裡了。會長出很多銅板嗎？',
    '白墨說我三百歲應該很有學問。可是我三百年都在睡覺呀。',
    '你們人類的手是暖的。樹的手是涼的。我的手……你摸摸看？',
    { t: '春天！大家都醒了！土裡好吵好吵！', season: 0 },
    { t: '太陽好大，葉子都捲起來了。我要喝很多很多水。', season: 1 },
    { t: '葉子黃了會掉下來。不要難過喔，它們是回去睡覺。', season: 2 },
    { t: '下雪了……好睏。可是我不要睡，睡了就看不到你們了。', season: 3 },
    { t: '下雨了！下雨了！我可以出去站著嗎？', rain: true },
  ],
  shan: [
    '俺今天擦桌子，把桌面擦出一個印子。……是俺手勁太大了。',
    '走鏢的時候，俺一頓能吃十個饅頭。現在只吃六個，俺覺得俺老了。',
    '小掌櫃，門栓俺換了根新的，碗口粗，誰也撞不開。',
    '那個客人的馬蹄鐵鬆了，俺順手給他敲緊了。沒收錢。',
    '阿蓮那丫頭說俺偷喝料酒。俺那是替她試味道！',
    '俺以前覺得，掃地是娘們幹的活。現在俺覺得，掃乾淨了，心裡亮堂。',
    '江湖上的事，十件有九件是為了一口氣。剩下一件，是為了一口飯。',
    '俺這雙手，劈過人，也劈過柴。還是劈柴踏實。',
    '小掌櫃，夜裡要是聽到屋頂有動靜，別怕。八成是蘇嵐那孩子又在練劍。',
    '俺年輕時候也想過娶媳婦。後來走鏢，就不敢想了，怕人家等門。',
    '酒是好東西。可是一個人喝，越喝越涼。',
    '俺娘說，吃飯的時候不許嘆氣。所以俺的氣，都留到喝酒的時候嘆。',
    { t: '這天熱得，俺想把井水整桶澆頭上。', season: 1 },
    { t: '入冬了，鏢路上最難熬的就是這時候。俺給大夥兒的門窗都糊了新紙。', season: 3 },
    { t: '過節嘛，酒管夠！小掌櫃，今天不許攔俺。', fest: true },
    { t: '下雨天，舊傷就犯酸。沒事，俺扛得住。', rain: true },
    { t: '小掌櫃，俺是個粗人，不會說話。就一句：你在的地方，俺就守著。', aff: [85, 100] },
  ],
  jiu: [
    '那桌書生盯著我看了半個時辰，菜都涼了。你該謝我，他們多點了兩壺茶暖手。',
    '人間的胭脂越做越好了。五百年前，只有紅的和更紅的。',
    '小掌櫃，你身上有灶火的味道。……別躲，是誇你。',
    '道士的符？呵，那個{小道姑|小道士}的符，我拿來當書籤。',
    '我見過三個朝代的月亮。老實說，還是今晚的最圓，因為酒好。',
    '青苗那孩子，三百歲了還信銅板會發芽。真讓狐狸羨慕。',
    '狐狸不吃素。不過阿蓮那道豆腐，我可以裝作沒看見裡頭沒有肉。',
    '你們人說「狐媚」，是罵人的話。我聽著，倒覺得是本事。',
    '活得久了才知道，記性太好是件麻煩事。',
    '今天有個孩子問我是不是仙女。我說是。他娘把他拎走了。',
    '小掌櫃，替我梳個頭？……逗你的，臉紅什麼。',
    '客棧的屋頂，瓦片有一千三百二十七片。我數過，很多次。',
    { t: '春天的狐狸愛睏。今天誰也別叫我招呼客人。', season: 0 },
    { t: '秋天的月亮最勾人。小掌櫃，上屋頂陪我喝一杯？', season: 2 },
    { t: '冷？狐狸不怕冷。不過你要是想借尾巴取暖……一條十文。', season: 3 },
    { t: '人間的節慶我最喜歡。燈一亮，誰是人誰是妖，都分不清了。', fest: true },
    { t: '五百年裡，我只等過一個人。現在……我好像不用再等了。', aff: [85, 100] },
  ],
  tie: [
    '少掌櫃！鍋鏟的柄我換成鐵的了！……會燙手？啊。',
    '今天有個客人的劍鞘裂了，我三下就修好了，他嚇得不敢收。',
    '打鐵的人手上都是疤。你看這個，是我七歲偷打第一把刀燙的！',
    '阿蓮姊說我切菜像劈柴。可是劈柴很快啊？',
    '我爹說，好鐵要千錘百鍊。我覺得人也是，就是比較怕痛。',
    '後院的井繩快斷了，我打了條鐵鍊換上。現在打水有點重，鐵山大哥說剛好練臂力。',
    '隕鐵燒紅的時候是藍色的。很漂亮，像把天空燒化了。',
    '我力氣大，小時候沒有人敢跟我玩。這裡的人都不怕我，真好。',
    '少掌櫃的菜刀，我磨到能剃鬍子了。……你沒有鬍子？那削水果吧！',
    '聽聲音就知道鐵好不好。你敲敲這口鍋——噹！多脆！',
    '我不會繡花，不會梳頭，只會掄錘。……這樣是不是嫁不出去啊？算了，不管！',
    '今天的辣椒不夠辣！我要去跟艾山大哥借他的！',
    { t: '夏天打鐵最要命，爐子一開，我能流掉三斤汗。然後吃五碗飯補回來！', season: 1 },
    { t: '冬天最好了！全客棧最暖的地方就是我的爐子邊，大家都來烤手。', season: 3 },
    { t: '下雨天鐵容易鏽。我把大家的刀都上了一層油。', rain: true },
    { t: '少掌櫃……我打了個東西給你。不是刀，也不是鍋。是個、是個鐵環……你別問尺寸我怎麼知道的！', aff: [85, 100] },
  ],
  xuan: [
    '少掌櫃，貧道今日替三位客人算卦，三位都說不準。可見貧道道行深不可測。',
    '師父說過午不食。貧道想了想，早飯吃晚一點，就不算過午了。',
    '貧道的桃木劍可以切豆腐。阿蓮姑娘不許貧道再這麼做了。',
    '九娘前輩總拿貧道的符當書籤……貧道敢怒不敢言。',
    '道觀的鐘，每天寅時敲。貧道下山以後，第一次知道什麼叫睡到自然醒。',
    '貧道夜觀天象，明日……呃，有雲，看不清。',
    '畫符的硃砂用完了。貧道拿辣椒粉試了試，符還沒畫完，貧道先哭了。',
    '師兄們背經一遍就會。貧道背一百遍，第二天還是忘。可貧道背得出阿蓮姑娘的菜單。',
    '少掌櫃若是夜裡怕黑，貧道可以在門口念經。……太吵？好吧。',
    '貧道想通了一件事：鬼怕惡人，惡人怕餓。所以開飯館的，功德最大。',
    '今日有孩童問貧道會不會飛。貧道跳了一下。',
    '修道之人不該有口腹之慾……可是紅燒肉不算慾，算緣分。',
    { t: '春日陽氣生發，正是修行的好時候。貧道決定……從明天開始。', season: 0 },
    { t: '中元前後陰氣重，少掌櫃夜裡少出門。要出門，把貧道帶上，貧道……站你後面。', season: 2 },
    { t: '天寒地凍，道袍不擋風。貧道在裡頭多穿了兩件，師父看不見。', season: 3 },
    { t: '過節要祭祖，貧道替客棧寫了疏文。字……比符端正些。', fest: true },
    { t: '少掌櫃，貧道昨夜卜了一卦，問姻緣。卦象說「近在眼前」。……貧道道行淺，不知準不準。', aff: [85, 100] },
  ],
  jinling: [
    '今天的火候差了半息。……沒人吃得出來？我吃得出來！',
    '哼，阿蓮的湯是不錯。我只是剛好路過灶台，剛好喝了三碗。',
    '金鼎樓的碗是官窯的。這裡的碗缺了口，可是缺口的那只，盛的飯好像比較香。奇怪。',
    '{P}，你拿筷子的姿勢不對。……過來，我教你。只教一次！',
    '有客人說我的蝦餃「有家的味道」。我家才不是那個味道。……不過，謝謝他。',
    '我不是在等你吃完。我只是剛好站在這裡。',
    '糖放多了會膩，放少了會寡。做人也是。……我在說什麼啊。',
    '艾山那個大鬍子居然說我的刀工「還可以」。還可以？我要跟他比切羊肉！',
    '今天不小心把甜品做多了一份。扔了可惜，你吃掉。',
    '我爹要是看到我蹲在這種小灶前面顛勺，大概會氣昏。……想到就有點開心。',
    '點心要趁熱吃。你每次都放涼了才吃，是不是故意氣我？',
    '這個月我想出了三道新菜。兩道失敗了。不准問是哪兩道。',
    { t: '春天的蝦最嫩。今天的蝦餃，是我這個月最滿意的一籠。', season: 0 },
    { t: '天這麼熱還守著蒸籠，我真是瘋了。……冰鎮的杏仁豆腐，在井裡，自己拿。', season: 1 },
    { t: '過節的點心要做一百二十個。你來幫忙包，包醜的自己吃。', fest: true },
    { t: '冬天手冷，擀皮的時候指頭都是僵的。……你、你幹嘛握過來！', season: 3 },
    { t: '我做了十年菜，都是做給「客人」吃的。現在每一道，都會先想你喜不喜歡。……煩死了。', aff: [85, 100] },
  ],
  shenyan: [
    '今日巡街，無事。無事最好。',
    '鎮東王家的雞又跑到李家院子裡了。這案子我斷了三次。',
    '少掌櫃，後門的鎖舌鬆了。我已經修好。',
    '有人問我為什麼端菜的時候手按著鐵尺。……習慣。',
    '那個說書的總拿我當段子。我沒有「一腳踹飛三個山賊」，是兩個。',
    '鐵山前輩的拳腳是真功夫。我向他請教了擒拿，學到不少。',
    '公門中人不可收禮。你們灶房每次多給我的那勺辣油……我記在帳上了。',
    '我不擅長說笑。昨天試著說了一個，青苗哭了。',
    '捕快的靴子最費。這雙是今年的第三雙。',
    '夜裡有動靜，我會先醒。你們安心睡。',
    '查案和做菜有一點像：急不得，線頭要一根一根理。',
    '今天有個孩子說長大要當捕快。我告訴他，先學會吃飽。',
    { t: '開春，流民多。我在鎮口多巡了兩趟。客棧若有剩飯，別倒。', season: 0 },
    { t: '入秋了。十七年前也是這個時節……沒事。再來一碗麵。', season: 2 },
    { t: '雪夜最容易出事。今晚我守前門。', season: 3 },
    { t: '節慶人雜，扒手多。少掌櫃的錢袋，繫緊些。', fest: true },
    { t: '雨天腳印清楚，是查案的好日子。……也是容易想起舊事的日子。', rain: true },
    { t: '我這人，不會說好聽的話。只會站在你看得到的地方。……這樣，算不算？', aff: [85, 100] },
  ],
  ruyan: [
    '今天那位客人說的鬼故事，漏洞有三個。我替他補上了，現在是我的了。',
    '少掌櫃，你知道一個故事最要緊的是什麼？是「後來呢」。',
    '醒木是棗木的，跟了我十二年。上頭的裂紋，每一道都是一場滿堂彩。',
    '我把鐵山大哥走鏢的事編成了書。他聽了，說主角比他本人威風，很滿意。',
    '說書人的嗓子是吃飯的傢伙。阿蓮給我燉的梨湯，比什麼潤喉丸都靈。',
    '沈捕快不許我再說「一腳踹飛三個山賊」那段。我改成了五個。',
    '你發現沒有？客人聽書聽到緊要處，筷子會停在半空中。我就愛看那個。',
    '故事裡的掌櫃都是配角。我偏要寫一本，掌櫃是主角的。',
    '每個人心裡都有一段不肯說的書。我啊，專門等人說。',
    '今天說到一半忘詞了。我一拍醒木：「欲知後事如何——」全場還叫好。嘻。',
    '摺扇上的字是我自己題的：「信不信由{你}」。',
    '我問九娘活了五百年有什麼故事。她說一個故事一壺酒。我破產了。',
    { t: '春天適合說才子佳人，秋天適合說俠客，冬天嘛——圍著爐子說鬼。', season: 3 },
    { t: '夏夜納涼，最好賣的是鬼故事。今晚我備了三段，保證沒人敢獨自上茅房。', season: 1 },
    { t: '逢年過節，要說團圓的書。散場的時候，客人會多給賞錢，也會早點回家。', fest: true },
    { t: '雨聲是最好的鑼鼓點。今晚這場書，老天爺替我伴奏。', rain: true },
    { t: '我寫過一百個結局，沒有一個是寫給自己的。……少掌櫃，這一個，我想跟你一起寫。', aff: [85, 100] },
  ],
  aishan: [
    '少掌櫃，你們的筷子太難了！我今天夾掉了七次豆腐。',
    '在沙漠，水比金子貴。你們這裡的人用水洗地，我第一次看到的時候差點哭出來。',
    '我的鬍子裡有孜然的味道。不是沒洗，是洗不掉！',
    '駱駝會記仇，也會記恩。跟人一樣。',
    '金鈴小師傅說我的刀工粗。我的刀是切整隻羊的，她的刀是切蝦的！',
    '我們那裡，客人進了帳篷，三天之內不問他從哪裡來。先吃飯。',
    '今天我教青苗唱歌。她唱的調子，連駱駝都會迷路。',
    '饢要貼在土爐壁上烤。我在後院挖了一個，鐵山大哥以為我要埋什麼。',
    '你們說「人是鐵，飯是鋼」。我們說「肚子空的人，耳朵也是空的」。',
    '沙漠的星星很低，伸手好像抓得到。這裡的遠一點……不過屋頂上，總有人陪我看。',
    '我會說四種話。罵人的話會七種。',
    '少掌櫃太瘦了！來，這塊肥的給你。不許說不要。',
    { t: '這裡的春天會下「毛毛的雨」。我們那裡的雨，一年下一次，一次下完。', season: 0 },
    { t: '熱？哈！這不叫熱。我們那裡的夏天，雞蛋放在沙子上就熟了。', season: 1 },
    { t: '冬天了。在綠洲，這時候全家圍著火爐，一鍋手抓飯，吃到天亮。今晚我來煮！', season: 3 },
    { t: '過節要跳舞！不會？沒關係，跟著我的腳，一、二、轉——', fest: true },
    { t: '我們那裡，男人把第一塊烤好的肉給誰，就是把心給誰。……少掌櫃，你吃了我很多第一塊了。', aff: [85, 100] },
  ],
  baizhi: [
    '舌頭伸出來。……舌苔厚，今晚不許吃宵夜。',
    '鐵山大哥的腰傷是老毛病了。我每三天給他貼一次膏藥，他每次都喊得像殺豬。',
    '今天有位大娘硬要塞診金給我。我收了她兩顆雞蛋，給灶房了。',
    '青苗把我曬的陳皮當零嘴吃了半斤。算了，至少不會咳嗽。',
    '大夫最怕的不是重病，是病人不說實話。你也一樣，哪裡不舒服要講。',
    '藥碾子借灶房磨過一次花椒，現在我的藥都帶麻味。誰幹的，我心裡有數。',
    '行醫的人看慣了生死，照理說心該硬了。可我每次還是會難過，大概是我學藝不精。',
    '你這個時辰還不睡，肝是不要了？',
    '我的藥方字太醜，藥鋪掌櫃說像鬼畫符。玄塵聽了很高興，說總算有人跟{她|他}一樣。',
    '甘草是藥裡的和事佬，哪一帖都少不了它。你在這間客棧，就是那味甘草。',
    '我走過十七個縣。水最甜的是這裡，人最吵的也是這裡。',
    '把手伸出來。……不是把脈，是你手上的燙傷該換藥了。',
    { t: '春天百草發芽，也是百病發作的時候。我備了預防風寒的茶，每人一碗，不准剩。', season: 0 },
    { t: '暑氣重，我讓灶房每天熬酸梅湯。看到誰臉發白，立刻叫我。', season: 1 },
    { t: '秋燥傷肺。梨、百合、蜂蜜……阿蓮知道怎麼燉，我只負責逼你們喝。', season: 2 },
    { t: '天冷了，把這個藥囊掛在身上，驅寒的。……我替每個人都縫了，不是只有你有。你的那個，針腳細一點而已。', season: 3 },
    { t: '雨天濕氣重，關節不好的人要遭罪。我去看看鐵山大哥。', rain: true },
    { t: '我替人把了一輩子脈，自己的心跳得快不快，從來不管。……最近，有點管不住了。', aff: [85, 100] },
  ],
  moyu: [
    '……今天，客人很多。耳朵有點累。',
    '後院有刺蝟。別趕牠，牠吃蟲。',
    '弓弦要常換。舊弦會騙人，拉滿的時候才斷。',
    '鐵山大哥問我能不能射中銅錢的眼。……能。可是浪費箭。',
    '你們說話，我在聽。只是不知道什麼時候該接。',
    '山裡的路，我閉著眼睛也能走。鎮上的巷子，我迷路了三次。',
    '獵物的眼睛不要看。看了，手會慢。',
    '阿蓮給我的飯，肉總是比別人多。我沒有說，可是我知道。',
    '風從東邊來，帶著桂花的味道。……是白芷在曬藥。',
    '打獵要等。等很久。所以我不怕等。',
    '今天端菜，沒有灑。……比昨天好。',
    '城裡的人說話繞。山裡，鹿就是鹿，狼就是狼。',
    { t: '春天不打獵。母獸帶著崽。', season: 0 },
    { t: '蟬太吵了。山裡的蟬，沒有這麼吵。', season: 1 },
    { t: '秋天的鹿最肥。……我會留一條腿給灶房。', season: 2 },
    { t: '雪地上的腳印最清楚。今早有兔子來過後門，三隻。', season: 3 },
    { t: '下雨的時候，山是香的。……我想帶你去聞一次。', rain: true },
    { t: '我不太會說話。……可是，你走路的聲音，我隔著整條街都認得出來。', aff: [85, 100] },
  ],
  aniu: [
    '少掌櫃！米缸俺添滿了，水缸也挑滿了，柴也劈好了！還有啥？',
    '今天碼頭的老張問俺，客棧的飯是不是真的管飽。俺說，管！俺就是證人！',
    '俺學會寫「牛」字了。阿蓮姊說，上面那一撇像牛角，俺一下就記住了。',
    '鐵山大哥教俺的馬步，俺能蹲一炷香了！腿抖得跟篩子一樣。',
    '有個客人的扁擔斷了，俺替他把兩擔貨挑到了鎮口。他要給俺錢，俺沒要。',
    '俺娘說，力氣是老天爺給的，不能拿來欺負人，只能拿來幫人。',
    '白墨先生讓俺幫忙搬帳本。俺一看，那麼多字，頭都暈了。',
    '嘿嘿，今天的滷肉飯，阿蓮姊給俺澆了兩勺滷汁。',
    '俺睡覺打呼嗎？墨羽哥昨晚睡到屋頂上去了。',
    '少掌櫃，你的肩膀太薄了，挑不了擔子。沒事，俺挑。',
    '俺小妹托人帶了一雙鞋墊給俺，上面繡了一頭牛。醜死了。俺天天墊著。',
    '碼頭的船老大說俺傻，工錢都往家裡寄。俺覺得俺不傻，俺娘笑了，俺就賺了。',
    { t: '插秧的時候到了。俺有點想回去幫忙……不過二弟信上說，今年請得起幫工了！', season: 0 },
    { t: '大熱天扛貨，汗把衣裳都醃鹹了。少掌櫃，井水俺能喝三瓢不？', season: 1 },
    { t: '天冷了，俺不怕冷！俺娘說俺從小就跟個小火爐一樣。少掌櫃手冷不？俺幫你搓搓。', season: 3 },
    { t: '過節了！俺託人帶了一包糖回家。弟妹們肯定搶破頭，嘿嘿。', fest: true },
    { t: '少掌櫃，俺嘴笨。俺就是……每天收工，最想看到的不是飯，是你。……飯也想啦。', aff: [85, 100] },
  ],
});

// ============================================================
//  住客追加台詞
// ============================================================
Object.assign(LODGER_LINES_MORE, {
  farmer: ['今年雨水足，莊稼長得好。就是來鎮上一趟，鞋又磨破一雙。', '掌櫃的，你們後院那幾畦菜，種得比俺還講究。', '俺閨女要出嫁了，來鎮上扯幾尺紅布。', '鎮上的東西樣樣貴，就你這兒的飯給得實在。', '這枕頭裡塞的是蕎麥殼吧？俺一聞就知道。', '俺帶的乾糧硬得能砸狗。幸好有你們這口熱湯。', '聽說荒山那頭夜裡不太平，俺趕路都繞著走。'],
  kid: ['我可以摸那隻貓嗎？', '爹說住客棧要聽話，不然會被掌櫃的留下來洗碗。是真的嗎？', '你們的包子裡面有湯！燙到我舌頭了！', '我長大也要開客棧，天天吃好吃的。', '樓梯會嘎吱嘎吱叫，好好玩！', '那個{姊姊|哥哥}端盤子跑好快，{她|他}是不是會武功？', '我睡不著……可以再吃一塊糕嗎？'],
  scholar: ['一個人在外地，最怕半夜下雨。貴店的燈一直亮著，看了就安心。', '在下的書箱比行李重。讓店家見笑了。', '剛才聽貴店帳房吟了半句詩，下半句在下想了一夜也對不上。', '這次要是考上了，在下一定回來替貴店題一塊匾。', '同窗都說考場如戰場。在下看，考前的這頓飯才是糧草。', '家母臨行前縫的衣裳，袖口留得太長，說是怕我再長高。', '讀書人不該貪口腹之慾。……那個，再來一碟花生。'],
  wanderer: ['刀口上舔血的日子過久了，聞到飯香都覺得不真實。', '掌櫃的，你們那位擦桌子的大漢，下盤很穩，是練家子吧。', '江湖上的客棧十間有九間是黑店。你這間，是第十間。', '這把劍跟了我十年，今晚頭一回離手，放在你們櫃檯，我放心。', '我欠過一個人一頓飯，找了他三年。找到的時候，墳頭草都高了。', '夜裡要是聽見屋頂有腳步聲，不用慌，多半是同道路過。', '好酒。趕明日的路，夠了。'],
  taoist: ['貧道看這地方，後院有一股生氣，三百年都不散，真是稀奇。', '修行之人餐風飲露……不過貴店的素麵，偶爾破例也沒關係。', '掌櫃可信命？貧道不信。貧道只信吃飽了才有力氣改命。', '貴店門口那道符畫得歪歪扭扭，卻真有靈。畫符的人，心是正的。', '山中無甲子。貧道下山才知道，米價又漲了。', '半夜子時，別照鏡子。……說笑的，早點休息吧。', '近來東南方妖氣浮動，掌櫃的夜裡出門，多帶個人。'],
  merchant: ['這一趟的貨壓了我半副身家，夜裡總睡不踏實。你們的安神茶不錯。', '掌櫃的，我走南闖北，看店先看茅房。你們這兒乾淨，生意差不了。', '京城現在時興吃辣，你們可以多備些烈陽菜。', '做買賣的人，最想吃的反而是一碗不要錢的家常飯。可惜回不去。', '你們那位帳房的算盤打得真利索，借我用三天，我出雙倍工錢？……說笑、說笑。', '上回在別的客棧丟了一匹綢。你這兒的夥計，眼神都正。', '路上聽說有支沙海駝隊要來，香料的價怕是要跌。'],
  lady: ['窗外那棵桃樹真好看。開花的時候，一定更美吧。', '我是偷偷跑出來的……掌櫃的可別告訴別人。', '你們的廚娘手真巧，那朵蘿蔔雕的花，我都捨不得吃。', '家裡給我說了一門親，我連那人的面都沒見過。……不說了，這甜湯真好喝。', '夜裡有點怕，可以把走廊的燈留著嗎？', '我想學做菜。在家裡，他們連灶房都不讓我進。', '這裡的月亮，跟我家後花園的是同一個呢。'],
  official: ['本官一路走來，問民間疾苦，聽到最多的是一個「餓」字。', '你們這兒的米是今年的新米。看來桃溪鎮收成不差。', '衙門的公文堆得跟山一樣高，還是坐在你們店裡喝茶舒服。', '你們店裡那位捕快做事很有分寸，衙門裡難得有這樣的人。', '本官做官二十年，赴過無數的宴。最難忘的，還是老母親煮的一碗麵。', '貴店收留的夥計，各有來歷吧？掌櫃放心，本官只吃飯，不問案。', '這裡的百姓待人和氣。回京以後，本官會照實往上報。'],
  critic: ['這道湯，火候過了半刻。不過……算了，還是好喝。', '老夫年輕時也想當廚子，可惜舌頭太刁，手太笨。', '天下的館子，老夫只記兩種：想再來的，和不想再提的。', '好廚子做菜，是做給人吃的；匠人做菜，是做給自己看的。', '你們那位廚娘的刀工有來歷。老夫不問，但老夫吃得出來。', '盤子邊上的油星，擦了。很好，講究就在這些地方。', '老夫寫食評三十年，得罪的人能坐滿你這大堂。'],
  immortal: ['這棵桃樹下埋著一個很老的願望。它還在，很好。', '小友，你灶裡的火，比許多洞府的丹爐還旺。', '我上回路過的時候，這裡還是個賣麵的草棚子。……是多久以前了？', '成仙之後，舌頭就鈍了。難得在你這兒，又嚐出了鹹淡。', '屋樑上有位老朋友的氣息。替我向那位八條尾巴的問聲好。', '凡人總求長生。可我見過的長生之人，都羨慕你們一頓飯的工夫。', '今夜的星象有些亂。天門那邊，怕是又不安分了。'],
  traveler: ['我的家鄉在很北的地方，這時節已經下雪了。', '一路上遇到的客棧，有的只給冷飯。你這兒連洗腳水都是熱的。', '我在找一個人。找到了，就回家。', '鞋底磨穿了，你們鎮上哪裡有修鞋的？', '出門在外才知道，家裡那口破鍋有多好。', '你們的夥計笑起來，不像是裝的。這很難得。', '明天又要趕路了。下回路過，還住你這兒。'],
});

// 住客台詞：交談前確保追加的台詞已併入（無頭測試也適用）
(function () {
  if (typeof State === 'undefined' || !State.lodgerTalk) return;
  const lt0 = Layers.below('State.lodgerTalk', 'v25quests', State);
  Layers.add('State.lodgerTalk', 'v25quests', function () { MateQuest.mergeChat(); return lt0.apply(this, arguments); }, State);
})();
if (typeof GenderText !== 'undefined' && GenderText.add) GenderText.add(MATE_QUESTS);

;
// ===== [v25questsb.js] 後半十五位的專屬支線與夜聊 =====
// ============================================================
//  v25：隊友專屬支線（後半 15 位的資料）與夜晚閒聊追加
//  框架在 v25quests.js（MATE_QUESTS／CHAT_MORE／MateQuest）；這裡只有資料。
//  負責：sunpo hongxiao xiaoqi qiushui laohuai xiefu yaoguang yan lubu haire mohui tiangu hailao zhongwan guqu
// ============================================================
const MQB_Q = typeof MATE_QUESTS !== 'undefined' ? MATE_QUESTS : (globalThis.MATE_QUESTS = {});
const MQB_C = typeof CHAT_MORE !== 'undefined' ? CHAT_MORE : (globalThis.CHAT_MORE = {});

Object.assign(MQB_Q, {
  // ---------- 孫婆婆 ----------
  sunpo: {
    title: '四十年的茶餅', teaser: '櫃子最裡面，有一塊誰也不准碰的茶餅。',
    start: { aff: 35 },
    steps: [
      { hint: '婆婆好像在找什麼舊東西', aff: 35,
        lines: [['narr', '孫婆婆從櫃子最裡頭抱出一只發黑的錫罐，小心翼翼地揭開蓋子，裡面躺著一塊用紅紙包著的茶餅。'], ['sunpo', '別看這罐子黑不溜秋的，婆婆可是藏得死緊，怕店裡手腳不老實的小夥子拿去墊桌腳，更怕哪個力氣大的當成鐵餅拿去壓酸菜。'], ['sunpo', '這塊餅啊，是我家那口子最後一趟出門前焙的。四十年前他沒能回來。同一年，街上最好的那間茶館「聽雨軒」也關了門。我就把這塊餅收進了這只錫罐。'], ['sunpo', '那時候整條街十七間茶館，一年之內關了十六間。'], ['player', '剩下的那一間呢？'], ['sunpo', '剩下的那一間，就是婆婆的「一壺春」。可是撐到第四十年，最後也還是關門嘍。'], ['sunpo', '這塊餅我一直捨不得開。我總覺得一開了它，那條街和我家那口子，就都真的不在了。'],
        ['narr', '她把紅紙重新包好，動作慢得很，像在替誰細細掖著被角。']],
        reward: { aff: 4 } },
      { hint: '她想再聞一次當年的茶香', aff: 50, need: { item: { tea: 4 } },
        lines: [['narr', '你請婆婆教你照聽雨軒的法子焙茶。她把茶葉一片一片地揀，你手快想一把抓，馬上被她拿竹筷輕輕敲了下手背。'], ['sunpo', '急什麼？聽雨軒的掌櫃姓顧，手比誰都巧。他說，好茶要「三揀三焙」，連茶梗都得哄著挑。'], ['sunpo', '那年鬧旱災，茶價翻了五倍，大家為了撐下去，都往茶裡摻樹葉。只有他不肯。'], ['sunpo', '他說：「客人花錢買的是茶，不是我的難處。」結果第一個關門的就是他。'], ['narr', '揀好的茶葉攤在竹篩上，放在灶邊慢慢焙，滿屋子都是茶香。茶沏好以後，你先倒了一杯給婆婆。'], ['sunpo', '嗯，手藝還行，沒偷摻後院的桃樹葉。乖孫，老實做生意的人是會吃虧的。可是都過了四十年，鎮上的人還記得聽雨軒。這筆帳要怎麼算，你自己算算看。']],
        reward: { aff: 5, attr: ['charm', 3] } },
      { hint: '等一個人多的日子，她有東西要給大家', aff: 65,
        lines: [['narr', '這天打烊後，孫婆婆把夥計們都叫到大堂，桌上擺著那塊紅紙茶餅。'], ['sunpo', '老婆子想通了。茶是拿來喝的，不是拿來供的。'], ['narr', '孫婆婆用茶刀把收了四十年的老茶餅撬開，再用滾水一沖，茶湯紅得像琥珀。'], ['lian', '好香……這味道，像是很久以前的下雨天。'], ['sunpo', '這一壺，敬那條街上的十七間茶館。'],
        ['sunpo', '也敬我家那口子。他說等他回來再一起喝，婆婆今天替他喝了。'], ['sunpo', '剩下的半塊，就留在雲來客棧。以後要是有誰吵架了、想家了，就沖一壺來喝。'], ['narr', '那天晚上，沒有人急著去睡。茶喝到第七泡，還是甜的。']],
        reward: { aff: 8, rep: 60, items: { tea: 6 } } },
    ],
    backstory: [
      '孫婆婆本名孫采薇，十九歲嫁進桃溪鎮，丈夫是茶商，婚後第十一年在運茶的路上遇了山洪。她沒有改嫁，用丈夫留下的半車茶，在街尾開了一間只有四張桌子的茶館。',
      '那條街最熱鬧的時候有十七間茶館。大旱那年茶價飛漲，同行紛紛摻假或關門，她靠著替人說合、作保、寫家書，硬是把茶館撐了四十年。鎮上有一半的親事是在她的茶桌上談成的。',
      '少掌櫃的爹和叔父小時候常來偷茶點吃，她從來不揭穿，只是每次都多擺一塊在窗台上。茶館收了以後，那塊招牌也不知去向。',
    ],
  },
  // ---------- 紅綃 ----------
  hongxiao: {
    title: '沒跳完的那一折', teaser: '她每次練到同一個地方，都會停下來。',
    start: { aff: 40 },
    steps: [
      { hint: '夜裡的大堂，有人反覆練著同一段舞', aff: 40,
        lines: [['narr', '紅綃的舞總是停在同一個轉身。她站在原地喘氣，瞪著自己的腳尖。'], ['hongxiao', '……你又偷看。縮在柱子後頭，衣角都露出來半截了，還當姑奶奶眼瞎？'], ['hongxiao', '算了，看就看吧。這一折叫《焚衣》，是我娘編的。可是最後一個動作，她沒來得及教我。'], ['hongxiao', '戲班裡的人都說，那個動作根本跳不出來，是我娘病糊塗了才亂編的。'], ['hongxiao', '我不信。她一輩子沒有亂跳過一步。']],
        reward: { aff: 4 } },
      { hint: '她需要一個肯陪她熬夜的人', aff: 55,
        lines: [['narr', '你陪紅綃把整折《焚衣》從頭拆了一遍。她跳，你數拍子，數到嗓子都啞得像破鑼。'], ['hongxiao', '慢了半拍！少掌櫃，你是打算讓姑奶奶在半空中懸著等你喘勻氣嗎？……不對，這裡要是往左轉，袖子還是會纏住。'], ['player', '那如果不是往左，也不是往右呢？'], ['hongxiao', '……什麼意思？'], ['player', '妳娘編這一折的時候，身邊有沒有別人？'], ['narr', '紅綃愣住了。她想起來，娘教她的時候，手總是虛虛地搭著，像是在等另一隻手。'], ['hongxiao', '……這是雙人舞。最後那個動作，是要有人接住她。'], ['hongxiao', '可是我爹在我出生以前就走了。她等了一輩子，都沒等到人來接。'],
        ['player', '那最後這一下，我來接。'],
        ['hongxiao', '……你接得住再說。明天開始練，要是敢摔著姑奶奶，我就把你的算盤珠子一顆一顆崩進灶裡！']],
        reward: { aff: 6, attr: ['art', 3] } },
      { hint: '找一個熱鬧的晚上，讓她把這折跳完', aff: 70,
        lines: [['narr', '表演台上只點了一盞燈。紅綃一身紅衣，從第一拍跳起。'], ['narr', '跳到那個轉身的時候，她沒有停下來，整個人向後倒了下去。'], ['narr', '你伸手接住了她。紅袖像火一樣散開，又慢慢落下來。'], ['hongxiao', '……接得還行。就是手抖什麼抖，姑奶奶很重嗎？'], ['hongxiao', '娘，我跳完了。妳沒有編錯。'], ['narr', '大堂裡靜了好一會兒，接著叫好聲一下子炸開了。紅綃低著頭謝幕，沒讓人看見她的臉。']],
        reward: { aff: 8, rep: 70, attr: ['art', 4] } },
    ],
    backstory: [
      '紅綃生在戲船上，沒見過父親。母親是「順水班」的頭牌舞娘，靠一支《焚衣》在煙水兩岸出了名，可是她始終只肯跳到倒數第二拍。',
      '母親病逝那年她十四歲，接下了母親的紅衣和舞鞋。班主嫌她脾氣硬、不肯陪酒，戲份越排越少；她就每天散戲後在船頭自己跳，跳給河水看。',
      '後來順水班散夥，班主捲走了最後一筆包銀。那天晚上她睡不著，在河邊跳了一整夜。天亮的時候她打定主意，下一次落腳的地方，一定要有人等她回來吃飯。',
    ],
  },
  // ---------- 陸小七 ----------
  xiaoqi: {
    title: '第七枚銅板', teaser: '他疊銅板的時候，總是數到六就停。',
    start: { aff: 40 },
    steps: [
      { hint: '他口袋裡那串銅板，好像少了一枚', aff: 40,
        lines: [['narr', '陸小七把六枚磨得發亮的銅板排在桌上，每一枚上都刻著一個小字。'], ['xiaoqi', '大師兄、二師姐、三師兄……師父每收一個徒弟，就刻一枚銅板給他。'], ['xiaoqi', '等到出師那天，銅板要還給師父。意思是「藝學成了，不欠師父了」。'], ['xiaoqi', '結果這六個全是半夜翻牆跑的！大師兄還留字條說「師父{你}打呼震得瓦片掉渣」，銅板往桌上一摔，連頭都沒磕一個。'], ['player', '那第七枚呢？'], ['xiaoqi', '……師父還沒來得及刻我的，就掉進河裡了。所以我啊，其實還不算「入門」。']],
        reward: { aff: 4 } },
      { hint: '夜市裡有個攤子，賣的東西讓他臉色變了', aff: 55,
        lines: [['narr', '夜市的角落，一個賣舊貨的攤子上擺著一只雜耍用的彩漆木箱。小七盯著它，半天沒動。'], ['xiaoqi', '這是我師父的箱子。箱底有個暗格，他都把最要緊的東西藏在那裡。'], ['narr', '攤主開價不低。小七翻遍了口袋，把今晚的賞錢全掏了出來，還差一截。'], ['player', '剩下的算我的。以後從你的月俸裡慢慢扣。'], ['xiaoqi', '……少掌櫃，你這人做生意真不行。哪有老闆搶著幫夥計付帳、連價都不砍半文的？剛才那攤主嘴角都快裂到耳根了。'],
        ['narr', '他抱著箱子蹲在路邊，摸到箱底，手指停了好一會兒，才把暗格推開。'], ['narr', '暗格裡是一枚沒刻完的銅板，上面只有半個「七」字，旁邊壓著一張發黃的紙條。']],
        reward: { aff: 6, money: -200 } },
      { hint: '那張紙條，他一直不敢看', aff: 70,
        lines: [['narr', '小七把紙條攤在燈下。字歪歪扭扭的，是喝醉的人寫的。'], ['narr', '「小七：前面那六個，是我沒有教好，他們才會跑。{你}不一樣，{你}是我教得最好的一個。這枚銅板我只刻一半，剩下的一半{你}自己刻。哪一天{你}覺得自己夠格了，就算出師。」'], ['xiaoqi', '……這個老酒鬼。'], ['xiaoqi', '他哪裡是喝醉了掉進河裡。那天晚上，他是下去撈我掉進河裡的飛刀。'],
        ['xiaoqi', '我一直跟人說他是喝醉的。這樣講，就不用說是我害的。'], ['narr', '小七借了把刻刀，一筆一筆把那半個字補完。刻好之後，他把七枚銅板疊成一座小塔，放在表演台的角落。'], ['xiaoqi', '師父，徒弟出師了。以後這座台子，就是咱們「陸家班」的地盤！……對了少掌櫃，要是日後真有哪位江湖高手來搶台子，就請你替我頂著啦！']],
        reward: { aff: 8, rep: 60, attr: ['speed', 4] } },
    ],
    backstory: [
      '陸小七是被丟在夜市戲台底下的棄嬰，被走江湖的雜耍師父陸老酒撿回去，用米湯兌酒糟餵大。「陸」是師父的姓，「小七」是因為師父說他前頭有六個師兄師姐。',
      '陸老酒手藝極好、酒品極差，六個徒弟學成之後都受不了他，連夜走人。只有小七留了下來，白天賣藝，晚上把醉倒的師父從酒館拖回破廟。',
      '三年前的中元夜，師父為了撈他失手掉進河裡的飛刀落水，再也沒上來。小七從此逢人就說自己「排行第七」。只要還有人問起前面六個，師父的戲班就不算散。',
    ],
  },
  // ---------- 秋水 ----------
  qiushui: {
    title: '下游的燈', teaser: '她每天收網前，都會朝下游看一眼。',
    start: { aff: 40 },
    steps: [
      { hint: '她的船上有一盞從不點的燈', aff: 40,
        lines: [['narr', '秋水的船頭掛著兩盞燈。一盞天天點，另一盞的燈芯是新的，卻從來沒亮過。'], ['qiushui', '……那盞是我哥的。'], ['qiushui', '六年前漲大水，他撐船去下游救人，就沒有回來。'], ['qiushui', '爹說，把燈點了，就等於認了人已經不在了。所以不准點。'], ['qiushui', '我每天收網，都往下游看一眼。……習慣了。'],
        ['player', '（那盞燈從來沒亮過，燈芯卻是新的。她一直在換。）']],
        reward: { aff: 4 } },
      { hint: '陪她去下游走一趟', aff: 55, need: { item: { fish: 3 } },
        lines: [['narr', '你在船頭烤了三尾魚。秋水盯著翻面的魚身看了一會兒，平靜地開口。'], ['qiushui', '……這面焦了。沒事，留給我吃。焦掉的魚刺比較脆。'], ['narr', '你陪她順流而下，把另外兩尾烤得金黃的魚分給沿岸的人家，一戶一戶地打聽她哥哥的事。'], ['narr', '問到第九戶，一位瞎了一隻眼的老婦人摸著船舷，忽然哭了。'], ['narr', '「這船我認得。六年前，一個撐這種船的後生，把我和孫子推上了屋頂。水退了以後，人就不見了。」'], ['qiushui', '……他有沒有說什麼？'], ['narr', '「他說，他妹子的網還沒補完，他得趕回去。」'], ['narr', '秋水握著船槳的手抖得厲害。回程的路上，她一句話也沒說。'], ['narr', '你留給她的那塊魚，她慢慢吃完了。']],
        reward: { aff: 6 } },
      { hint: '那盞燈，也許該亮了', aff: 70,
        lines: [['narr', '秋水把那盞舊燈從船頭拿下來，擦了很久。'], ['qiushui', '我以前覺得，點了燈就是不等他了。'], ['qiushui', '現在我知道他最後在做什麼了。……他沒有白走。'], ['narr', '她把燈點亮，掛回船頭。兩盞燈一起照著水面，溪水看起來寬了許多。'], ['qiushui', '哥，網我早就補好了。'], ['qiushui', '以後下游有誰被水困住，換我去。{你}在天上替我看著水色。'], ['narr', '那年之後，桃溪下游的人都說，夜裡看見兩盞燈的船，就知道不用怕了。']],
        reward: { aff: 8, rep: 80, attr: ['str', 4] } },
    ],
    backstory: [
      '秋水家三代都在桃溪打魚。母親早逝，父親沉默寡言，從小帶她的是大她八歲的哥哥春舟。她認水色、補漁網、看雲識天的本事，全是哥哥教的。',
      '六年前桃溪決堤，春舟撐著家裡唯一的船去下游救人，一去不回。父親從此不許任何人在家裡提「下游」兩個字，自己卻在一次次尋人時摔壞了腿。',
      '十三歲的秋水接過了船槳。她話少。從那年起她就知道，在水上多說一句話的工夫，可能就錯過一聲呼救。',
    ],
  },
  // ---------- 槐伯 ----------
  laohuai: {
    title: '接在老樹上的新枝', teaser: '他的包袱裡有一把很舊的小鋤頭，不是他的尺寸。',
    start: { aff: 35 },
    steps: [
      { hint: '那把小鋤頭，是給誰用的？', aff: 35,
        lines: [['narr', '槐伯坐在田埂上，手裡摩挲著一把巴掌大的小鋤頭，木柄被握得發亮。'], ['laohuai', '這是老頭子給孫女打的。她五歲那年，說要跟爺爺一起種樹。'], ['laohuai', '種了一棵。她說，等樹結果了，要第一個摘給爺爺吃。'], ['laohuai', '……六年前大水來的那天，她爹娘帶著她去走親戚了。老頭子在果園裡，躲過了。他們沒有躲過。'], ['laohuai', '老天爺留錯了人。'],
        ['narr', '你想不出該說什麼，只好在田埂上坐下來，陪他坐到天黑。']],
        reward: { aff: 4 } },
      { hint: '後院那棵小桃樹病了', aff: 50, need: { item: { honey: 2 } },
        lines: [['narr', '後院的小桃樹葉子捲了邊。槐伯守著它一夜沒睡，天亮時你沖了一碗溫蜜水端給他。'], ['laohuai', '咳……少掌櫃，你這蜜水沖得忒甜，是打算把老頭子醃成蜜餞哪？……嗯，剩下的給它吧，它比老頭子渴。'],
          ['narr', '他把剩下的蜜水一點一點抹在枝幹上。'], ['laohuai', '這是土法子。蜜能封住樹的傷口，也能招來益蟲。'], ['miao', '槐爺爺，樹會好嗎？'], ['laohuai', '會好。這棵樹……是從被水沖過的老樹上剪下來的枝。'], ['laohuai', '就是我孫女種的那一棵。整片果園，只有它的一截枝還活著。'], ['narr', '你這才明白，他為什麼每天要來看這棵樹三次。']],
        reward: { aff: 6, attr: ['str', 3] } },
      { hint: '等那棵小桃樹緩過來', aff: 65,
        lines: [['narr', '捲起的葉子重新舒展開來。枝頭上，掛著一顆青色的小桃。'], ['laohuai', '結果了……第一年就結果了！這些天老頭子天天拿竹竿守著，連巷口那幾隻最精的野麻雀都不敢靠近三步，總算沒白守！'], ['narr', '槐伯等了許多天，等到那顆桃子泛起紅暈。他摘下來，用袖子擦了又擦，卻遞給了青苗。'], ['laohuai', '丫頭說過，第一顆要摘給爺爺。這份心意，老頭子收到了。'], ['laohuai', '所以這一回，換爺爺摘給小輩吃。這樣才對，這樣才接得上。'], ['miao', '好甜！槐爺爺，核我要留著，明年種在旁邊！'], ['narr', '槐伯笑得滿臉皺紋都擠在了一起。那把小鋤頭，從此掛在了青苗的鋤頭旁邊。']],
        reward: { aff: 8, rep: 50, items: { honey: 4 } } },
    ],
    backstory: [
      '槐伯本名槐守田，祖上三代都是果農。他年輕時走遍南北學嫁接，能讓一棵樹上同時結三種果子，鎮上的人都叫他「槐半仙」。',
      '比起手藝，他更得意的是那個總愛蹲在樹下問「爺爺，樹會不會痛」的小孫女。大水那年，兒子一家三口都沒能回來，四十畝果園也只剩爛泥。',
      '他在廢園裡坐了七天，最後從孫女種的那棵倒樹上剪下一截還有綠意的枝條，揣在懷裡出了門。他要找的，是一塊能讓那截枝條活下去的地。',
    ],
  },
  // ---------- 謝夫 ----------
  xiefu: {
    title: '第一千零一道菜', teaser: '機關人的心核裡，有一段它自己也讀不出來的記錄。',
    start: { aff: 40 },
    steps: [
      { hint: '它最近做菜，總是多擺一副碗筷', aff: 40,
        lines: [['narr', '謝夫每天收工前都會做一道沒人點的菜，擺上一副碗筷，然後站在旁邊等到菜涼。'], ['xiefu', '稟報：這是銘刻在心核首條的例行規矩，編號「零」，排在所有事項的最前面。'], ['xiefu', '內容：每日為主人備妥晚膳。'], ['player', '可是你的主人……'], ['xiefu', '主人在二百九十七年前就已經停止進食，推算誤差不超過三日。照人間說法，這叫「過世」，謝夫知道。'], ['xiefu', '只是銘文裡沒有寫到什麼時候可以停手。謝夫……不知道該怎麼停。'],
        ['narr', '菜涼了以後，它把菜收走，再把那副沒有人用過的碗筷洗了一遍。']],
        reward: { aff: 4 } },
      { hint: '它想做一道「沒有食譜」的菜', aff: 55, need: { item: { egg: 3, flour: 3 } },
        lines: [['narr', '謝夫的心核深處有一段鎖住的記錄。你陪它試了三個晚上，中間它還差點把自己改名成「炒麵」，總算讀出了最後一行。'], ['narr', '「謝夫：我教了{你}一千道菜，還差一道沒有教。因為這一道沒有食譜。等到有一天{你}想替某個人做菜，不是為了規矩，只是因為{你}自己想做，{你}就會做這一道了。」'], ['xiefu', '……難以理解。「想」不是偃師留下的敕令。'], ['player', '雞蛋和麵粉我都準備好了。今晚你不用照食譜做，做壞了算我的。'], ['narr', '它的手第一次停了一下，像是拿不定主意。這一次火候不是固定的七分，翻鍋也不是固定的三次。'], ['narr', '端出來的是一塊煎得有點焦的蛋餅，形狀歪歪的。'], ['xiefu', '稟報：火候失準、成色偏黑、蛋殼殘留率約百分之三。但是謝夫……想讓少掌櫃嚐嚐看。'], ['narr', '蛋餅太鹹了，可是你還是把它吃完了。謝夫把「鹹了」兩個字記下來，一共記了三遍。']],
        reward: { aff: 6, attr: ['cook', 3] } },
      { hint: '編號「零」的規矩，也許可以改寫', aff: 70,
        lines: [['narr', '這一天收工以後，謝夫照例做了菜、擺了碗筷。但是這一次，它擺了滿滿一整桌。'], ['xiefu', '首條規矩「零」已改寫。新內容：每日為「家人」備妥晚膳。'], ['xiefu', '「家人」的定義：會說「謝夫，辛苦了」，以及偶爾撞壞桌子但事後會幫忙撿木屑的人。目前已記下：雲來客棧全員。'], ['lian', '謝夫……{你}這個笨機關，蛋餅又煎焦了啦。'], ['xiefu', '稟報：是故意的。第一千零一道菜，就應該是這個味道。'], ['narr', '它胸口的心核亮了一下，顏色比平常暖了一些。那天晚上，沒有一道菜放到涼。']],
        reward: { aff: 8, rep: 60, attr: ['cook', 4] } },
    ],
    backstory: [
      '三百年前，偃師謝無咎的妻子病重，再也嚐不出味道。他耗盡半生造出一具會做菜的機關人，想讓妻子再吃一口「好吃」的東西。機關人完工那天，妻子已經走了三個月。',
      '謝無咎沒有拆掉它，而是給它取名「謝夫」，「謝」是自己的姓，「夫」是他再也當不成的身分。他把畢生的一千道菜一道一道教給它，每晚讓它做一道，擺兩副碗筷。',
      '謝無咎後來出海找一種食材，再也沒有回來。機關人照著那條沒寫何時停手的規矩，在封閉的地宮裡獨自做了二百九十七年的晚膳。心核裡那段鎖住的留言，謝無咎只留了一個開鎖的法子：等它第一次「不照食譜」做菜。',
    ],
  },
  // ---------- 瑤光 ----------
  yaoguang: {
    title: '人間的第七種味道', teaser: '她有一本小冊子，上面記著「還不懂的事」。',
    start: { aff: 45 },
    steps: [
      { hint: '她的小冊子上，有一頁被畫了很多圈', aff: 45,
        lines: [['narr', '瑤光的冊子上寫著：「酸、甜、苦、辣、鹹、鮮。凡人說還有第七種味道，可是沒有人告訴我那是什麼。」'], ['yaoguang', '我問過阿蓮，她說是「鍋氣」。我也問過孫婆婆，她說是「回甘」。'], ['yaoguang', '我還問過呂布，他說是「天下無雙」。這個應該不對吧。'], ['yaoguang', '{P}，星星是嚐不出味道的。我化了凡身落到人間，才頭一回嚐得到酸甜苦辣。'], ['yaoguang', '所以我想知道，我是不是還少嚐了一種。'],
        ['player', '那就一樣一樣嚐。灶房每天都開火，不用急。']],
        reward: { aff: 4 } },
      { hint: '她想親手煮一碗最簡單的東西', aff: 60, need: { item: { rice: 3, egg: 2 } },
        lines: [['narr', '瑤光堅持要自己煮一碗蛋粥，誰也不准幫忙。'], ['narr', '第一鍋焦了。第二鍋太稀。第三鍋忘了放鹽。她的袖子上全是米湯，眼睛卻越來越亮。'], ['yaoguang', '在天上的時候，我想要什麼，只要念頭一動就有了。'], ['yaoguang', '可是這鍋米，我瞪了它三次、還偷偷對它唸了兩遍星訣，它還是自顧自地燒焦了！凡間的米真倔。'], ['narr', '第四鍋終於像樣了。那天剛好有個趕夜路的小販進來，他又冷又餓，瑤光就把粥端了過去。'], ['narr', '小販喝完，抹了抹眼睛說：「跟我娘煮的一個味道。」'], ['yaoguang', '……{P}，他哭了。可是他說好吃。這是什麼味道？']],
        reward: { aff: 6, attr: ['cook', 3] } },
      { hint: '冊子上的那一頁，她有答案了', aff: 75,
        lines: [['narr', '瑤光把那一頁的圈圈全部塗掉，在旁邊寫下了答案，卻用手遮著不給你看。'], ['yaoguang', '我知道第七種是什麼了。'], ['yaoguang', '是「等」。'], ['yaoguang', '煮粥要等它滾，客人要等菜上桌，大家打烊以後，也要等最後一個人回來才吃飯。'], ['yaoguang', '星星不用等任何東西，所以星星嚐不出味道。'], ['player', '那妳現在嚐得出來了？'], ['yaoguang', '嗯。每天晚上你出門的時候，我都嚐得到。……有一點苦，可是你回來以後就會變甜。'], ['narr', '她把冊子合上。封面上「還不懂的事」幾個字，被她改成了「想慢慢懂的事」。']],
        reward: { aff: 8, rep: 60, attr: ['charm', 4] } },
    ],
    backstory: [
      '北斗七星各司其職：天樞主生、天璇主察、天璣主祿……第七星瑤光主的是「破」，也就是破舊立新，她也是七星裡唯一可以「改變」的一顆。',
      '她在天上看了人間三千年。別的星只看王朝興替，她卻總盯著夜裡還亮著燈的小鋪子：為什麼那些人明明很累了，還要替晚歸的人留一盞燈、熱一碗湯？',
      '星宮的規矩是「觀而不涉」。她問了天璇三百次「熱湯是什麼味道」，天璇答不上來。於是在一個沒有月亮的晚上，瑤光鬆開了手。那是她頭一回自己拿主意。',
    ],
  },
  // ---------- 劍無歸 ----------
  yan: {
    title: '劍無歸三字', teaser: '沒有人知道他原本叫什麼名字。',
    start: { aff: 45 },
    steps: [
      { hint: '他的茶杯有兩只，另一只從來不用', aff: 45,
        lines: [['narr', '劍無歸泡茶的時候總是擺兩只杯子，兩杯都倒滿，然後只喝其中的一杯。'], ['yan', '另一杯是給我師弟的。'], ['yan', '三百年前，孤峰上的劍氣失控了。有一劍是衝著我來的，師弟替我擋了下來。'], ['yan', '他平常做什麼都比我慢半拍，只有那一次比我快。他就這樣死了。'], ['yan', '劍氣還在往外衝，必須有一個人留在劍冢裡，從裡面把門封上。所以我留下了。'], ['yan', '那小子愛喝茶。所以我每次泡茶，都替他倒一杯。'],
        ['narr', '他說完，替那杯沒有人喝的茶又添了一點熱水。']],
        reward: { aff: 4 } },
      { hint: '他想泡一壺像樣的茶', aff: 60, need: { item: { tea: 5 } },
        lines: [['narr', '劍無歸難得親自挑茶葉、燒水、溫杯子，中途還嫌你的水壺嘴太粗，自己重燒了一壺。'], ['yan', '……行了，別盯著看。坐下。我原本不叫劍無歸，師門給我的名字是「燕知還」，意思是知道要回來。'], ['yan', '劍冢的門只要封上幾年，劍氣就壓得住了。所以幾年以後，我也真的出來過一次。'], ['yan', '可是師弟早就不在了，連山下擺茶攤的那位故人，也在那幾年裡老死了。外面沒有人在等我。'], ['yan', '所以我又回到劍冢，在石壁上刻了「劍無歸」三個字，把舊的名字劃掉了。姓也不要了，只留下一把劍。既然沒有地方可以回去，那就不回去了。'], ['narr', '茶泡好了。這一次，他把第二杯往你面前推了推。'], ['yan', '喝吧。已經三百年了，這一杯總算有人喝了。']],
        reward: { aff: 6, attr: ['str', 3] } },
      { hint: '有位年老的客人，帶來了一句三百年前的話', aff: 75,
        lines: [['narr', '一位白髮蒼蒼的道人來投宿，進門就盯著劍無歸看。'], ['narr', '「貧道是青冥劍派第十四代掌門。本派的祖師留下了一段話，交代每一代弟子，如果有一天見到一位白頭髮、少年長相的劍客，一定要轉告給他。」'], ['yan', '……說。'], ['narr', '「祖師說，這是{你}師弟斷氣以前託他帶的話：『師兄，那一劍是我自己要擋的，{你}不欠我。門封好了就出來，不要讓我白擋。』」'], ['narr', '劍無歸端著茶杯的手，三百年來第一次抖了一下。'], ['yan', '……這個臭小子。門早就封好了，是我自己又躲了回去。'], ['narr', '那天夜裡，他在後院的石頭上重新刻了三個字：燕知還。刻完以後他又看了很久，才在旁邊補上一行小字：「還於雲來」。']],
        reward: { aff: 10, rep: 100, attr: ['str', 5] } },
    ],
    backstory: [
      '三百年前的青冥劍派有兩位最出色的弟子：師兄燕知還劍快，師弟沈青冥心細。兩人從小一起偷師父的茶喝，約好將來一個當掌門，一個當掌門的茶童，輪流當。',
      '孤峰劍冢裡封著歷代劍修的殘餘劍意，那一年忽然失控，劍氣直衝山下的十幾個村鎮。封門需要一位劍修留在裡面，拿自己當鎖。',
      '劍氣失控那天，師弟替他擋下一劍，沒有救回來。他一個人走進劍冢，從裡面把門封上。劍冢裡沒有日夜，他的頭髮在第一年就全白了，容貌卻被劍意凝在了二十多歲。「劍無歸」是他給自己取的名字，也是一道他以為永遠不會有人來解的鎖。',
    ],
  },
  // ---------- 呂布 ----------
  lubu: {
    title: '赤兔不肯吃的草', teaser: '那匹紅馬最近總是對著東邊嘶鳴。',
    start: { aff: 40 },
    steps: [
      { hint: '後院的馬槽，草料一口沒動', aff: 40,
        lines: [['narr', '赤兔已經三天不肯吃草了，只是朝著東邊一聲一聲地嘶鳴。'], ['lubu', '赤兔啊赤兔，汝也想回去嗎？'], ['lubu', '少掌櫃，吾跟汝說實話吧。吾其實不是「迷路」才來到這裡的。'], ['lubu', '在白門樓上，繩子勒進脖子的那一刻，吾聽見赤兔在城下叫。然後吾眼前一片白，等到再睜開眼睛，人已經躺在一片陌生的菜田裡了。'], ['lubu', '吾在那邊，已經是個死人。'],
        ['narr', '赤兔又叫了一聲。呂布伸手按在牠的脖子上，很久都沒有放開。']],
        reward: { aff: 4 } },
      { hint: '他想做一頓「那邊」的飯', aff: 55, need: { item: { pork: 3, flour: 3 } },
        lines: [['narr', '你陪呂布揉麵、剁肉。因為他的手勁太大，肉餅被他拍得又厚又硬，敲在案板上噹噹作響，簡直能拿去當盾牌使。'], ['lubu', '這是并州的軍糧！行軍的時候揣在懷裡，放三天也不會壞，遇襲還能擋一箭！'], ['lubu', '……吾這輩子，拜過兩位義父，換過四面旗。天下人罵吾「三姓家奴」。'], ['lubu', '他們罵得對。吾只會打仗，所以誰給吾的官大，吾就替誰打。'], ['lubu', '可是在汝這裡，吾端了一天的盤子，客人會跟吾說「多謝」。就算吾打翻了桌子——雖然那桌子明明是自己腿軟——阿蓮罵完以後還是會給吾留飯。'], ['lubu', '這裡沒有人問吾值多少兵馬。這樣的日子，吾在那邊連一天都沒有過上。'], ['narr', '他把第一塊肉餅掰成兩半，一半餵給了赤兔。赤兔聞了聞，終於低頭吃了。']],
        reward: { aff: 6, attr: ['str', 3] } },
      { hint: '東邊的天空，夜裡出現了一道裂開的光', aff: 70,
        lines: [['narr', '這天夜裡，東邊的天上裂開了一道細細的白光，看起來像一扇半開的門。赤兔朝著它不停地嘶叫。'], ['lubu', '那是來接吾的。……要是從那裡回去，等著吾的大概還是白門樓，還是那根繩子。'], ['player', '那就別回去。'], ['lubu', '哈哈哈！少掌櫃說得輕巧。大丈夫生於天地間——'], ['narr', '他說到一半停住了，低頭看著自己手裡的托盤。'], ['lubu', '……大丈夫生於天地間，怎麼能把還沒上完的菜丟下不管。靠窗那桌的湯還沒有送。'], ['narr', '呂布翻身上了馬，可是他沒有朝著那道光跑過去。他騎著馬繞著客棧跑了三圈，然後對著東邊的天空，把頭上的雉雞翎拔下一根，用力丟了出去。'], ['lubu', '去告訴那邊的人，溫侯呂布已經死在白門樓了！活下來的這一個，是雲來客棧的跑堂！'], ['narr', '白光閃了閃，慢慢合上了。赤兔打了個響鼻，低頭大口啃起青苗的菜。遠處立刻傳來青苗一聲慘叫：「呂布大哥，{你}家馬又偷吃我白菜啦——！」']],
        reward: { aff: 8, rep: 80, attr: ['speed', 4] } },
    ],
    backstory: [
      '史書上的呂布死於建安三年冬的白門樓。這個呂布也記得那根繩子，可是他斷氣前最後一個念頭是：「赤兔還沒餵。」',
      '歸墟海眼會吞掉時光，偶爾也會把不屬於這裡的東西吐出來。一人一馬就這樣被吐在了一千多年後的菜田裡。他花了三天才相信世上已經沒有曹操、劉備，又花了三個月才學會「客官」兩個字怎麼念。',
      '他對外說自己「迷路」，是因為說不出口：一個被天下人唾罵的人，竟然在一間小客棧裡，頭一次不靠武力就被人留了下來。',
    ],
  },
  // ---------- 海若 ----------
  haire: {
    title: '燈塔上的名冊', teaser: '她記得每一個名字，卻不記得自己的。',
    start: { aff: 40 },
    steps: [
      { hint: '她的袖子裡，藏著一卷很長很長的紙', aff: 40,
        lines: [['narr', '海若攤開一卷望不到頭的紙，一路滾到大堂門邊，差點把剛端湯路過的阿蓮絆個踉蹌。紙上密密麻麻全是人名，有些墨跡已經淡得看不清了。'], ['haire', '這是被我的燈引出漩渦的人。一共四千一百二十七個。'], ['haire', '我每救起一個人，就會問他的名字，然後記下來。因為歸墟會吞掉人的記性，我怕自己忘了他們。'], ['player', '那妳自己的名字呢？'], ['haire', '「海若」是海神的名字，是第一個被我救起的老船工替我取的。'], ['haire', '我原本叫什麼……寫在名冊的最前面。可是最前面那一段，早就被海水泡爛了。'],
        ['player', '泡爛了，字也還在紙上。改天我們攤開來慢慢看。']],
        reward: { aff: 4 } },
      { hint: '她想嚐嚐「岸上的魚湯」', aff: 55, need: { item: { fish: 2, tofu: 2 } },
        lines: [['narr', '你燉的鮮魚豆腐湯在灶上滾著。海若守著鍋，像在守一盞燈。中途還差點順手把燈油當香油往鍋裡添，幸好你手快攔住了。'], ['haire', '這三百年，常常有人問我同一個問題：「妳為什麼一個人守在那裡？」'], ['haire', '我每次都答不上來。我只記得，很久以前有一艘船沒有回來。'], ['narr', '湯好了。她喝了一口，忽然愣住，湯勺停在半空。'], ['haire', '……這個味道，以前有人煮給我喝過。那是在一艘船上，船艙很小，那個人一邊煮一邊唱歌。'], ['haire', '我唱的那首漁歌，不是我編的。是那個人教我的。']],
        reward: { aff: 6, attr: ['art', 3] } },
      { hint: '名冊最前面的那一段，也許還讀得出來', aff: 70,
        lines: [['narr', '你們從燈塔的石縫裡取回了名冊泡爛的頭幾頁，攤在燈下，用米湯一點一點托平。墨跡浮了出來，只有兩行。'], ['narr', '「阿螺，娘出海了。妳替娘把燈點著，娘只要看見燈，就回得來。」'], ['haire', '……阿螺。'], ['haire', '我叫阿螺。我在等我娘。'], ['narr', '她沒有哭，只是把那兩行字看了很久很久。'], ['haire', '她沒有回來。可是靠著我替她點的那盞燈，有四千一百二十七個人回到了自己家裡。'], ['haire', '這樣算起來，我沒有白等。'],
        ['player', '阿螺。這個名字我記下了，以後不會再讓它被忘掉。'], ['narr', '那天晚上她唱了一首誰也沒聽過的歌，是漁家哄孩子睡覺的調子。唱完，她在名冊的最後添了一行：「阿螺，已上岸。」']],
        reward: { aff: 8, rep: 80, attr: ['art', 4] } },
    ],
    backstory: [
      '很久以前，歸墟邊上還有漁村。村裡有個叫阿螺的小女孩，母親是遠近聞名的船娘，出海前總會教她唱一段漁歌，說聽見歌聲就知道家在哪個方向。',
      '那一年海眼忽然擴大，母親的船被捲了進去。七歲的阿螺爬上廢棄的燈塔，點起了燈，從此再也沒有下來。歸墟吞掉了她的年歲，也一點一點吞掉了她的記憶。',
      '她忘了母親的臉、忘了自己的名字，卻始終沒忘記點燈和唱歌。海眼邊上的時光是亂的，她記得以前發生的事，偏偏記不起自己是誰。',
    ],
  },
  // ---------- 莫回 ----------
  mohui: {
    title: '碎掉的另一半', teaser: '鏡子只有半面。另外半面，在誰的手裡？',
    start: { aff: 40 },
    steps: [
      { hint: '他照鏡子的時候，鏡子裡沒有倒影', aff: 40,
        lines: [['narr', '莫回站在銅鏡前替客人整理衣領，鏡子裡卻只有客人自己立起來的領子，嚇得那位大叔以為見了鬼，茶錢都慌得塞了雙倍。'], ['mohui', '……失禮了。鏡子照不出鏡子，不過我照不出來，是因為我只剩下一半。'], ['mohui', '我以前的主人是一位掌櫃，姓溫，開的也是客棧。他的妻子在一個下雪天出門買鹽，之後就再也沒有回來。'], ['mohui', '他求我把那一天倒回去。我倒了。可是他的妻子還是出了門。'], ['mohui', '他又求。我又倒。一共倒了九百九十九次。'], ['mohui', '第一千次，我裂開了。']],
        reward: { aff: 4 } },
      { hint: '他說，另外半面鏡子「還在等」', aff: 55, cond: () => typeof Story === 'undefined' || !Story.boss || Story.boss('qianhui') || G.day >= 60,
        lines: [['narr', '莫回把手攤開給你看。他的掌心裡，有一道一直沒有癒合的鏡痕。'], ['mohui', '鏡淵最底下的那隻千悔魘，就是我的另外半面。'], ['mohui', '我是「想讓他往前走」的那一半，它是「想替他倒回去」的那一半。'], ['mohui', '其實在那九百九十九次裡，溫掌櫃試過攔住她，試過替她去買，也試過先把鹽罐裝滿。'], ['mohui', '都沒有用。因為她不是真的要去買鹽。她知道自己病得快不行了，不想讓他看著自己走。'], ['mohui', '我早就知道。可是我不敢告訴他。我怕他知道了，就不再需要鏡子了。'],
        ['player', '那現在呢？你還怕嗎？'],
        ['mohui', '怕。……不過這句話，我還是想找一天跟他說。']],
        reward: { aff: 6, attr: ['charm', 3] } },
      { hint: '有一句話，他欠了那位掌櫃三百年', aff: 70,
        lines: [['narr', '從鏡淵回來的那天晚上，莫回在後院擺了一張空椅子，對著它坐下。'], ['mohui', '溫掌櫃。這句話，我在第一次的時候就該跟{你}說了。'], ['mohui', '「她出門以前回頭看了{你}一眼，還笑了。那一眼，不管{你}倒回去多少次，都是一樣的。因為那就是她想留給{你}的最後一樣東西。」'], ['mohui', '我把{你}困在那一天，困了九百九十九次。對不起。'], ['narr', '他掌心的鏡痕亮了一下，慢慢淡去。銅鏡裡，第一次映出了一個白衣人的身影，有些模糊，可是真的照出來了。'], ['mohui', '……原來我長這個樣子。'], ['mohui', '……鬢角好像翹起來一撮。難怪剛才大堂裡的小丫頭一直盯著我笑。'], ['mohui', '少掌櫃，以後要是有客人跟我說起後悔的事，我會勸他們回頭看一眼就好，不要一直停在那裡。']],
        reward: { aff: 8, rep: 70, attr: ['charm', 4] } },
    ],
    backstory: [
      '「太虛回溯鏡」本來是一位煉器師替早夭的女兒鑄的，鑄好那天，他卻只看了一眼就把鏡子封進了匣子裡，留下一句話：「能倒回去的東西，最會害人。」',
      '鏡子輾轉落到一位姓溫的客棧掌櫃手中。九百九十九次回溯之後，鏡身撐不住，裂成兩半：執著的那一半沉入鏡淵，化成千悔魘；不忍的那一半化成人形，就是莫回。',
      '「莫回」是溫掌櫃替他取的名字。他起初以為，這兩個字是說給所有照鏡子的人聽的。在雲來客棧站了一陣子櫃檯之後，他才發現，最需要聽這兩個字的，是他自己。',
    ],
  },
  // ---------- 甜姑 ----------
  tiangu: {
    title: '起沙', teaser: '她的銅鍋底下，刻著一個不是她的名字。',
    start: { aff: 40 },
    steps: [
      { hint: '她那口銅鍋，從不讓別人洗', aff: 40,
        lines: [['narr', '甜姑抱著她那口銅鍋刷得鋥亮，誰要伸手幫忙就拿木勺敲人手背。昨天有位好心的跑堂想幫她拎鍋，都差點被敲出火星子。刷完，她總會用拇指摩挲鍋底的一行小字：「阿滿糖水」。'], ['tiangu', '阿滿是我娘。這口鍋是她的嫁妝，也是她的招牌。'], ['tiangu', '渡口那間鋪子，本來叫「阿滿糖水」。我接手以後，才把它改成「甜姑」。'], ['tiangu', '鎮上的人都說我不孝，說我連娘的招牌都敢換。'], ['tiangu', '……他們不知道，是我娘自己叫我換的。']],
        reward: { aff: 4 } },
      { hint: '她想熬一鍋最費工夫的糖水', aff: 55, need: { item: { honey: 3 } },
        lines: [['narr', '紅豆在銅鍋裡滾了兩個時辰。甜姑握著長勺一圈一圈地攪，手臂上全是汗。'], ['narr', '你接過勺子替她攪，也照她說的，把蜂蜜分成三次下鍋。'], ['tiangu', '我娘熬了一輩子糖水，把手腕熬壞了，到最後連勺子都握不住。'], ['tiangu', '她躺在床上教我：「豆子要熬到它自己裂開，不能用勺子去壓。壓出來的豆沙是死的。」'], ['tiangu', '我那時候才十五歲，嫌這樣太慢，就偷偷壓了。客人都吃不出來，可是我娘吃一口就吐掉了。'], ['tiangu', '她說：「阿甜，這口鍋是妳的了。可是如果還掛我的名字，妳一輩子都會覺得自己是在替我熬。把招牌換成妳自己的名字吧。」'],
        ['tiangu', '我那時候聽不懂，只知道點頭。招牌換上去那天，我在鋪子門口站了好久。'], ['narr', '紅豆終於起沙了。她舀了第一碗，卻沒有給你，而是擺在了灶台上。'], ['narr', '第二碗她自己喝了，喝完瞪了你一眼說：「蜜下得太早了，甜得差點把本姑娘的牙都黏住。……不過算你過關，今晚的碗歸你洗。」']],
        reward: { aff: 6, attr: ['cook', 3] } },
      { hint: '她心裡其實還藏著一件事', aff: 70,
        lines: [['tiangu', '少掌櫃，我跟你說個祕密喔。踢館那天，我是故意挑你們的。'], ['tiangu', '我接手鋪子快十年了，頭幾年娘臥病在床還能替我試味，可自打她七年前走了，我一個人守著鋪子，熬出來的糖水人人都說好，我自己卻已經嚐不出好壞了。'], ['tiangu', '因為再也沒有人會像她那樣，吃一口就吐出來罵我。'], ['tiangu', '所以我想找個地方輸一次。輸了，我才會知道自己還差在哪裡。'], ['player', '那妳現在知道了？'], ['tiangu', '知道了。差在……我一個人吃飯吃太久了。糖水是要熬給人喝的，不是熬給帳本看的。'], ['narr', '她把灶台上那碗紅豆沙端下來，推到你面前，兇巴巴地瞪著你。'], ['tiangu', '吃！不好吃就要老實說。……你要是敢說客套話，我就把鍋扣在你頭上。'], ['narr', '很甜，甜裡面還有一點點焦香。你老實地說了。甜姑轉過身去刷鍋，肩膀一抖一抖的，不知道她是在笑還是在哭。']],
        reward: { aff: 8, rep: 60, attr: ['cook', 4] } },
    ],
    backstory: [
      '甜姑本名田小甜，母親阿滿是渡口最有名的糖水娘子。她從會走路起就蹲在銅鍋邊上看火，五歲能分辨七種糖的焦香。',
      '母親的手腕在她十五歲那年徹底壞了。臥床的三年裡，母親每天嚐她熬的糖水，好就點頭，不好就吐掉，從不留情面。那是她們母女之間最親密的對話。',
      '母親走後，她的糖水越賣越好，卻再也沒有人敢對她說一句「不好吃」。她嘴甜、脾氣衝，其實都是在虛張聲勢：一個多年沒被人罵過的廚子，心裡比誰都慌。',
    ],
  },
  // ---------- 海老大 ----------
  hailao: {
    title: '破浪號的空舵', teaser: '他把船交給了大副，卻每天都往港口的方向看。',
    start: { aff: 40 },
    steps: [
      { hint: '颳大風的晚上，他一個人站在屋頂', aff: 40,
        lines: [['narr', '風大得快把屋瓦掀翻了。海老大卻兩腿叉開站在屋頂上，像站在甲板上似的，剛才還扯著嗓子吼了句「左滿舵」，把巷口路過的野貓嚇得直接竄上了樹。'], ['hailao', '別笑！這種風，在海上叫「收人風」。'], ['hailao', '十二年前也是颳這種風。那時候破浪號上有三十一個弟兄，我為了抄近路，下令闖礁門。'], ['hailao', '貨是保住了。可是回港以後一點人頭，只剩二十四個。'], ['hailao', '少了七個弟兄，就只是因為我想早一天交貨。'], ['hailao', '從那以後，我的拳頭越練越硬，嗓門也越來越大。船上的人都說老大天不怕地不怕。……放屁。我怕得要命。']],
        reward: { aff: 4 } },
      { hint: '他想煮一鍋「船上的湯」', aff: 55, need: { item: { fish: 3, chili: 2 } },
        lines: [['narr', '你和海老大用一口大鐵鍋燉了滿滿一鍋辣魚，湯紅得嚇人。'], ['hailao', '這叫「七碗湯」。照船上的規矩，出了事的弟兄，每年都要替他們留一碗。'], ['narr', '他擺了七只空碗，一碗一碗地盛滿，嘴裡念著名字。念到第七個，聲音啞了。'], ['hailao', '最小的那個小名叫豆子，才十六歲，上船才三個月。他娘把他交給我的時候說：「海老大，{你}把他當兒子帶。」'], ['hailao', '我會上岸，不是因為比武輸給你們。'], ['hailao', '是因為大副來問我：「老大，下個月又要過礁門，我們闖不闖？」我張開嘴，卻一個字都說不出來。'], ['hailao', '一個不敢下令的船老大，不配掌舵。'],
        ['player', '（我想說點什麼，可是看著那七碗湯，什麼話都太輕了。）'], ['narr', '鍋裡剩下的湯，他盛了一碗推給你，自己端著另一碗，悶頭喝完。']],
        reward: { aff: 6, attr: ['str', 3] } },
      { hint: '港口來了一封信', aff: 70,
        lines: [['narr', '你們在桃溪河口來回等了幾趟，總算等到一個曬得黝黑的年輕水手。他把一封信和一只布包交給海老大。'], ['narr', '信是大副寫的：「老大，礁門我們沒有闖。我們繞了三天的遠路，貨主氣得罵娘，可是弟兄一個都沒少。這就是{你}十二年前想下的命令吧？{你}不敢說，我就替{你}說了。舵我們替{你}留著。」'], ['narr', '布包裡是七塊小木牌，刻著七個名字，邊角都磨圓了。'], ['hailao', '這是……掛在我艙房裡的。這幫兔崽子，連這個都翻出來了。'], ['narr', '送信的水手撓了撓頭說：「老大，我叫豆苗，豆子是我哥。我娘說，我哥最後一封家書上寫著：『海老大待我像親爹，娘別擔心。』」'], ['narr', '海老大蹲在地上，抱著頭，嚎得像一頭受傷的鯨。'],
        ['narr', '豆苗嚇得不敢動。你遞了一條布巾過去，他抹了好幾把臉才站起來。'], ['hailao', '……回去告訴大副，老子要在這裡再學半年。等老子學會了怎麼當一個「不闖礁門也不丟臉」的老大，就回去。'], ['hailao', '還有，下次出海以前，全船的人都給我來雲來客棧吃一頓！老子請客！……少掌櫃，到時候記得給老子打個八折啊！']],
        reward: { aff: 8, rep: 80, attr: ['str', 4] } },
    ],
    backstory: [
      '海老大本名海大潮，漁村孤兒，十歲上船當雜役，二十五歲靠一雙拳頭和不要命的膽子當上了「破浪號」的船老大。東海上流傳著他空手揍退鯊魚的故事。那是真的，那年他是為了救落水的廚子。',
      '十二年前他為趕貨期強闖礁門，折了七個弟兄。貨主多付了三成賞錢，他一文沒留，全分給了七戶人家，然後在艙房裡掛了七塊木牌。',
      '從此他比誰都兇、比誰都吵，因為只要船上夠吵，他就聽不見那七個人的聲音。跑來雲來客棧踢館，是他這十二年裡第一次做「不是為了船」的事。',
    ],
  },
  // ---------- 鍾晚 ----------
  zhongwan: {
    title: '十二月的最後一天', teaser: '她每晚都在報更，卻從來沒有看過天亮。',
    start: { aff: 40 },
    steps: [
      { hint: '她在牆上畫正字，一天一筆', aff: 40,
        lines: [['narr', '鍾晚的房間牆上畫滿了「正」字，每天睡前添一筆。'], ['zhongwan', '我在數我離開天闕幾天了。'], ['zhongwan', '我不在的這段日子，天闕就沒有人報更了。所以我原本打算，只要找到一道好吃的菜，就帶回去給仙人。'], ['zhongwan', '可是阿蓮問我，仙人愛吃甜的還是鹹的，我卻答不出來。'], ['zhongwan', '我才發現，我替仙人報了那麼久的更，卻沒有看過任何一位仙人的臉，也沒有聽過他們說話。'],
        ['player', '妳一次都沒有敲過嗎？仙人總會有醒著出門的時候吧。'],
        ['zhongwan', '我只在夜裡巡更，看到門都關著，就當他們睡了。更夫的規矩，不能敲門。']],
        reward: { aff: 4 } },
      { hint: '她想學一件「需要很多天」才能做成的事', aff: 55, need: { item: { rice: 5 } },
        lines: [['narr', '你端給鍾晚一碗甜酒釀。她吃了兩口，問這要做幾天。'], ['player', '酒釀只要三天。如果要釀成米酒，就得等四十天。'], ['zhongwan', '那我要學四十天的那種。'], ['zhongwan', '因為仙人睡得很久，所以我想帶一樣放得久的東西回去，等他們醒了就能喝到。'], ['narr', '她每天都去看那只罈子，把耳朵貼在上面聽。'], ['zhongwan', '少掌櫃，它在冒泡。很小聲，可是每天的聲音都不一樣。'], ['zhongwan', '天闕的門，我也把耳朵貼上去聽過。裡面什麼聲音都沒有，我以為仙人睡覺本來就沒有聲音。'], ['zhongwan', '可是客棧的人睡著了以後，聲音可熱鬧了：有人打呼像打雷，有人半夜翻身把被子捲成麻花，昨晚還聽見樓上有人說夢話喊「加辣、再來一碗」。就連這一罈米，釀著的時候都在咕嘟咕嘟唱歌。'], ['zhongwan', '少掌櫃，睡著的人，真的會一點聲音都沒有嗎？'],
        ['player', '不會的。屋裡只要有人在，就一定會有聲音。如果妳想知道門後面是怎麼回事，就只能回天闕把門打開來看了。'],
        ['zhongwan', '照規矩，更夫是不能開仙人的門的。可是少掌櫃，我想知道門後面到底有沒有人，所以我要回天闕一趟。'],
        ['player', '那我陪妳一起去吧。等客棧這幾天忙完了，我們就找一個晚上一起上天闕。']],
        reward: { aff: 6, attr: ['str', 3] } },
      { hint: '陪她回天闕，把那些門打開來看看', aff: 70,
        lines: [['narr', '從天闕回來的隔天，鍾晚解下腰間的銅鈴，放在掌心。那枚銅鈴是用她那口小鐘的鐘舌碎片做的。'], ['zhongwan', '鐘舌是很久以前裂的。我一直沒有修，因為聲音啞一點，比較不會吵醒仙人。'], ['zhongwan', '可是現在我知道了，天闕早就沒有人可以吵醒了。這枚銅鈴跟著我，白白小聲了這麼多年。'], ['player', '那妳打算怎麼辦？'], ['zhongwan', '我要把它掛在客棧的門上。'], ['narr', '她踮起腳，把銅鈴繫在門楣下。風一吹，叮鈴一聲，清清脆脆。'], ['zhongwan', '以後它不用再小聲了。它只需要做一件事，就是在有人推門進來的時候，好好地響一聲。'], ['zhongwan', '天闕的門我敲過了，可是沒有人應我。客棧這扇門的鈴只要一響，裡面就一定會有人抬起頭來看。'], ['narr', '米酒開罈那天，她倒了兩杯。她自己那一杯只喝了一小口，臉就紅到了耳根，還一臉正經地對著門柱鞠了個躬，小聲喊了句「天乾物燥，小心火燭」，才端起另一杯放到窗台上，朝著天闕的方向放了一夜。'],
        ['narr', '牆上的「正」字她還是每天畫。她說以前是數離開天闕幾天，現在是數在客棧住了幾天。']],
        reward: { aff: 8, rep: 80, attr: ['charm', 4] } },
    ],
    backstory: [
      '雲海天闕原本住著仙人。很久以前，仙人一個接一個搬走了，只留下一頭看家的雷獸，和一個只在夜裡出來的更夫。更夫的規矩是不敲門、不進屋，所以搬走的那一天，沒有人想到要告訴她。',
      '鍾晚每晚提著一口小鐘，在雲階上一級一級往上走，每走一段就輕輕敲一下。鐘舌裂了她也不修，因為聲音啞一點，比較不會吵醒仙人。她替漏刻長廊的幾只漏壺添水，從窗外看雷閣那盤沒下完的棋，報完五更就把小鐘掛回望更樓頂的木架，回去睡覺。她從來沒有看過天亮。',
      '她一直以為門關著，是因為仙人睡了。那座空城裡的每一更，都是她一個人報給沒有人聽的。後來她走下雲階，住進一間很吵的客棧，第一次在報更的時候，聽見有人翻了個身。',
    ],
  },
  // ---------- 顧曲 ----------
  guqu: {
    title: '第四根弦', teaser: '他說斷掉的弦不打算接回去。可是他把斷弦留著。',
    start: { aff: 40 },
    steps: [
      { hint: '他的琵琶盒裡，收著一截斷弦', aff: 40,
        lines: [['narr', '顧曲的琴盒夾層裡，盤著一截斷掉的絲弦，用素絹仔細包著。'], ['guqu', '這是第四根弦。它不是磨斷的，是我自己挑斷的。'], ['guqu', '瑤闕的《暮歸》一共九疊。三百年來，我只能彈前八疊。'], ['guqu', '第九疊要用到第四弦的最高音。只要彈了，黃昏就會過去，夜就會來。'], ['guqu', '可是鸞鳥怕黑。所以天上永遠停在黃昏，我也永遠停在第八疊。'], ['guqu', '有一天，我忍不住想把它彈完。可是在手指落下之前，我自己把弦挑斷了。我不敢。'],
        ['player', '那你為什麼還留著這截斷弦？'],
        ['guqu', '……大概是還想彈完吧。只是那時候，不知道要在哪裡彈。']],
        reward: { aff: 4 } },
      { hint: '他在聽客棧的聲音，聽得很認真', aff: 55,
        lines: [['narr', '顧曲閉著眼坐在大堂角落，手指在桌面上輕輕點著，眉頭時皺時鬆。'], ['guqu', '少掌櫃，你聽。阿蓮切菜是工整的四拍子，孫婆婆倒茶永遠慢半拍，至於呂布跑堂，根本沒在拍子上，偶爾還附帶一聲瓷盤落地的定音鼓。'], ['guqu', '奇了，合在一起，倒一點都不亂。'], ['guqu', '瑤闕的曲子每一個音都不能錯。只要錯一個，晚霞的顏色就不對了。'], ['guqu', '這裡的每一天都在「彈錯」。湯灑了、帳算錯了、客人吵架了——'], ['guqu', '可是到了打烊，你們還是會坐下來一起吃飯。'], ['guqu', '原來曲子彈錯了，是可以接著往下彈的。']],
        reward: { aff: 6, attr: ['art', 3] } },
      { hint: '那截斷弦，他終於拿了出來', aff: 70,
        lines: [['narr', '打烊後的大堂，顧曲抱著琵琶坐在表演台上。那截斷弦被他接了回去，接口打了一個小小的結。'], ['guqu', '接過的弦，音會有一點啞。瑤闕的樂官聽了一定會皺眉。'], ['guqu', '可是我想，第九疊本來就不該是完美的。它寫的是「天黑了，該回家了」。'], ['narr', '《暮歸》第九疊在客棧裡響起。那個有點沙啞的最高音落下時，窗外最後一抹晚霞正好沉了下去。'], ['narr', '夜來了。然後，不知道是誰先點起了一盞燈，接著是第二盞、第三盞。'], ['guqu', '……原來黃昏過去之後，是這樣的。'], ['guqu', '鸞鳥啊，{你}怕了三百年的黑夜裡，其實會有人替{你}點燈。可惜{你}沒有看到。'], ['narr', '從那天起，雲來客棧每晚打烊前都會響起一段琵琶。鎮上的人聽見了，就知道該回家吃飯了。']],
        reward: { aff: 8, rep: 90, attr: ['art', 5] } },
    ],
    backstory: [
      '顧曲本來是人間的宮廷樂師，以「曲有誤，顧曲必回頭」出名。任何人彈錯一個音，他隔著三重殿門都聽得出來。二十七歲那年，他被九霄鸞鳥的鳴聲引上了瑤闕。',
      '鸞鳥是掌管晚霞的神禽，卻很怕黑夜，於是要他每天彈《暮歸》前八疊，把天色永遠留在黃昏。他得到了不老的容顏，代價是三百年只能彈同一支沒有結尾的曲子。',
      '比重複更難熬的，是他漸漸聽不出「錯」了。每個音都對，耳朵也就沒用了。他來到雲來客棧，是想找回那個會為一個錯音回頭的自己。',
    ],
  },
});

Object.assign(MQB_C, {
  sunpo: ['今天櫃檯那位客人眉頭鎖著，八成是家裡有事。你多給他添碗熱湯。', '茶要趁熱喝，話要趁早說。乖孫，有心事別悶著。', '阿蓮那丫頭手藝好，就是太急。婆婆年輕時也這樣。', '春天的茶嫩、秋天的茶香，冬天嘛——冬天就喝陳的，暖胃。', '鎮東頭王家的閨女要出嫁了，婆婆替她挑的人，錯不了。', '你叔父走之前來找過我，說「孫姨，孩子就拜託您看著點」。婆婆答應了的。', '老婆子這把年紀，最怕的不是老，是沒人要我嘮叨。', '青苗那孩子種的茶樹發芽了，她天天蹲在那兒看，像看寶貝似的。', '算帳要算得清，待人要算得糊塗一點。這是四十年的心得。', '下雨天客人少，正好。來，陪婆婆揀茶梗。', '呂布那大個子昨天幫我搬茶罈，搬完非要我誇他「天下無雙」。婆婆誇了，他樂得像個孩子。', '人啊，嘴裡有口熱的，心裡就不慌。開客棧的，做的就是這門功德。'],
  hongxiao: ['今天有個客人往台上丟銅板。我撿起來丟回去了。姑奶奶跳舞不是要飯。', '如煙說書的時候，我在後面替她打拍子。她沒發現，嘿。', '腳尖疼……才不是練太久，是鞋子太舊了。', '我娘說，舞娘的腰可以彎，脖子不能彎。', '你們客棧的地板太滑了！……好啦，是我自己轉太快。', '小七那傢伙說要跟我合演，他頂碗我跳舞。碗要是砸到我，我就把他塞進鍋裡。', '夏天跳舞一身汗，冬天跳舞凍腳趾。春秋最好，可惜太短。', '台下坐滿人的時候，我其實會緊張。這件事你要是敢說出去——', '顧曲的琵琶真好聽。跟著他的曲子跳，像踩在水上。', '以前在戲船上，一覺醒來就換了個碼頭。現在每天醒來都是同一扇窗，我還在習慣。', '阿蓮給我留了一碗紅豆湯，說跳舞費力氣。……她人怎麼這麼好啊，煩死了。', '哼，今天的舞你只看了一半就跑去算帳了。別以為我沒看到。'],
  xiaoqi: ['少掌櫃你看！一、二、三……五個碗！啊——別躲，接住！', '今天有個小孩看我吞火，回家拿蠟燭學，被他娘追著打。這可不賴我啊！', '我師父說，雜耍的祕訣就三個字：別眨眼。', '紅綃姐今天瞪了我七次。我數了。', '夜市的糖葫蘆攤換人了，新來的大嬸給的山楂比較大顆。', '飛刀練久了，切菜也準。阿蓮姐不信，我切了一根蘿蔔。她現在信了，但不准我再進廚房。', '下雨天沒法擺攤的時候，我以前就躲在橋洞裡數銅板。現在有屋頂了，真好。', '你猜我袖子裡有什麼？……錯！什麼都沒有。騙你的才是把戲。', '呂布大哥說要跟我學頂碗。他一上手就把碗捏碎了。', '客人笑的時候我最有勁。客人不笑……那就再翻一個跟斗！', '孫婆婆說我瘦，天天塞茶餅給我。我都胖了，再胖就翻不動跟斗了。', '說真的，少掌櫃。能有個地方每天喊「我回來了」，比賞錢還值。'],
  qiushui: ['今天的魚眼睛很亮。新鮮。', '風從東邊來，後天有大魚。', '……網眼要再補小一點。蝦都跑了。', '阿牛幫我扛魚簍。他力氣大，可是把魚晃暈了。', '水涼了。入秋以後，魚會往深處去。', '你今天說話比平常多。……有好事？', '海若的歌，魚會聽。我看見牠們浮上來。', '我不太會說話。可是你說的，我都有聽。', '船底該上桐油了。明天不打魚。', '小時候我哥教我，撒網要像撒一把米。手要鬆。', '阿蓮煮的魚湯，我喝了兩碗。……別跟她說，她會得意。', '月亮很圓的晚上，溪水會發亮。下次，帶你去看。'],
  laohuai: ['今天的雲厚，明早有露水。露水重，菜就甜。', '青苗那丫頭手快，就是性子急。老頭子慢慢教。', '嫁接這門手藝，講究的是「門當戶對」。桃接杏，活；桃接柳，死。', '蜂箱今天分了一窩。蜂王老了，小蜂王要出去另立門戶囉。', '老頭子早上巡田，看見呂布那匹紅馬又在啃菜。唉，馬也是張嘴。', '樹要修枝才長得好。捨不得剪，就結不出好果子。', '入冬前要給樹根培土，像給孩子蓋被子一樣。', '孫婆婆的茶，老頭子喝得慣。兩個老的坐在一起，話不多，挺好。', '你們年輕人睡得晚。老頭子天一黑就睏，雞一叫就醒。', '這後院的土，一把抓起來是鬆的、香的。有這種土的地方，日子差不了。', '以前賣桃子，老伴管秤，總要多添一兩個。她說，秤頭讓一點，福氣就多一點。', '少掌櫃，累了就到樹下坐坐。樹不會說話，可是它會陪你。'],
  xiefu: ['今日洗碗數量：二百一十四只。破損：零。謝夫，感到「滿意」。', '偵測到少掌櫃的腳步聲比平常沉重。建議：喝湯，然後睡覺。', '阿蓮主廚說謝夫的菜「沒有靈魂」。請問，靈魂的單位是什麼？幾錢？', '呂布先生今日撞倒桌子三張。謝夫已修復。修復速度：比他撞倒的速度快。', '主人的筆記第四十二頁：「鹽，少許。」謝夫研究了三百年，仍不知道「少許」是多少。', '孫婆婆替謝夫的關節上了茶油。香氣數值上升。機能：無變化。心情：上升。', '瑤光小姐問謝夫會不會做夢。謝夫關機時，會看見灶火。這算是夢嗎？', '今日有客人稱讚「好吃」。已記錄。這是第三千零六十次。每一次，心核溫度都上升零點二度。', '下雨天，關節會響。這不是故障，謝夫認為這是「年紀」。', '少掌櫃，謝夫學會了一個新詞：「隨便」。這個詞，非常困難。', '青苗小姐把花插在謝夫的頭上。謝夫沒有拿下來。理由：不明。', '如果有一天謝夫的心核熄了，請把謝夫放在廚房。那裡，比較溫暖。'],
  yaoguang: ['{P}，「趕工」是一種法術嗎？大家說完這兩個字，臉色都會變。', '我今天學會了「討價還價」。賣菜的大嬸說我學得太快了，不肯再教。', '下雨的時候，天上其實是晴的。所以雨是人間自己的東西。', '謝夫說他不會做夢。我分了一個夢給他，是關於糖葫蘆的。', '阿蓮切菜的聲音，跟星宮的更漏一樣準。', '我數過了，客棧的燈一共二十三盞。比北斗多十六顆。', '天璇姊姊以前說，凡人壽命太短，不值得記住。可是我已經記住好多個了。', '今天有個小孩問我星星幾歲。我說了實話，他笑我吹牛。', '冬天的被子為什麼會越睡越暖？這個天上沒有，我覺得很厲害。', '呂布說他是從一千年前來的。我是從三千年前就在看的。所以我比較大，他應該叫我姊姊。', '孫婆婆教我包茶餅。她說我的手太冷了，握著我的手搓了好久。', '{P}，你知道嗎？從天上往下看，雲來客棧的燈，是整個鎮上最晚熄的。我以前，就是看著這一盞。'],
  yan: ['今天水滾過了頭。泡茶的水，要聽「松風」，不能等「魚眼」。', '那個叫呂布的，力氣有餘、收束不足。不過，心是直的。', '瑤光那孩子問我活了多久。我說忘了。其實記得，只是不想算。', '劍冢裡聽不到雨聲。我在這裡，每逢下雨都會多坐一會兒。', '你今天端盤子，重心比上個月穩了。別得意。', '孫婆婆的陳茶不錯。她叫我「小劍」。……算了，隨她。', '年輕人，劍最難的不是出鞘，是知道什麼時候不出。', '後院那棵桃樹抽新枝了。三百年前，我師門後山也有一片。', '客人吵嚷，我本來嫌煩。現在聽不到，反而睡不著。', '青苗在田裡學我的劍式劈柴。姿勢全錯。……明天我去教她。', '白髮不是老，是劍氣入了髮根。再叫我老前輩，後院的柴就歸你。', '茶涼了可以再續。人走了，就續不上了。所以你們幾個，都給我好好活著。'],
  lubu: ['少掌櫃！吾今日只撞翻兩張桌子，比昨日少一張！可有賞？', '三號桌的客官誇吾「好快的身手」。哈哈哈，他有眼光！', '謝夫那鐵人修桌子比吾撞得還快，吾不服！明日再戰！', '這「算盤」比方天畫戟難使多了。吾撥了半天，只算出個「一」。', '赤兔近日胖了。牠偷吃青苗的菜，吾替牠賠罪，被罰挑了三天水。', '想當年吾轅門射戟，百五十步外一箭中的！……今日吾扔抹布進水桶，也是一擲即中。', '孫婆婆說吾「是個好孩子」。吾活了這麼大，頭一回有人這麼說。', '汝等這裡的「辣椒」是何方神物？吾在并州從未嚐過，痛快！', '劍先生說吾「力氣有餘」。吾覺得是誇獎。是誇獎吧？', '夜裡沒有更鼓聲，吾起初睡不慣。現在聽阿蓮剁菜的聲音也能睡了。', '吾問瑤光姑娘，天上能不能看見并州。她說能，草原上的星星特別低。', '少掌櫃，汝這客棧雖小，卻比吾住過的任何一座城都安穩。'],
  haire: ['今天的湯不鹹了。魚說，有進步。', '以前有一年的這個時候，你在後院摔了一跤。今年沒有。我有點失望。', '岸上的月亮比較小。海眼邊上的月亮，大得像要掉下來。', '秋水的船很乾淨。看得出來，她很愛那條船。', '我唱歌的時候，莫回會站在門邊聽。他以為我沒發現。', '孫婆婆問我幾歲。我說不記得了，她就說「那就算十八」。好，我十八。', '客棧的燈油味道，跟燈塔上的不一樣。這裡的比較暖。', '你皺眉算帳的樣子，跟以前一模一樣。我看了很多次，還是覺得好笑。', '下雨天我會想回海邊。不是想家，是怕燈沒人添油。……啊，已經不用添了。', '小七的把戲，我每次都知道碗會掉在哪。可是我還是會嚇一跳。', '鍾晚以前也是一個人守夜。我們不太聊這個，可是坐在一起，會安心。', '等人這件事，我做了三百年。等你們打烊吃飯，是最短、也最開心的一種。'],
  mohui: ['今天有位客人在鏡子前站了很久。我沒有幫他整理頭髮。他需要的不是那個。', '擦鏡布該換了。要軟的，上次那塊太粗。', '昨天下了一整天的雨，今天是晴天。我很高興它們不一樣。', '櫃檯是個好位置。每個進門的人，第一眼看到的都是「現在」。', '海若唱歌的時候，鏡面會起一點漣漪。別告訴她。', '少掌櫃，你今天回頭看了三次門口。在等誰嗎？', '碎掉的東西拼回去，裂痕還在。不過照起人來，一樣清楚。', '甜姑問我能不能照出她瘦一點的樣子。我說鏡子不說謊。她三天沒理我。', '鍾晚說她在數「明天」。我在數「沒有倒回去的今天」。數到現在，一天都沒少。', '人們總問鏡子「我好看嗎」。很少有人問「我今天過得好嗎」。', '呂布照鏡子的時候會擺架勢。擺很久。', '後悔這種東西，不必丟掉。把它擦乾淨，收在抽屜裡就好。'],
  tiangu: ['少掌櫃，張嘴——今天試的是薑汁撞奶。辣不辣？辣就對了！', '阿蓮的刀工我偷學到第三式了。別說出去。', '今天有個小孩哭著進來，喝了我一碗糖水就不哭了。這才叫本事！', '糖要分三次下。一次下完，甜是死的。', '莫回那面鏡子，死活不肯把我照瘦一點。小氣。', '冬天賣熱的，夏天賣冰的，春秋兩季嘛——賣我的笑臉。', '渡口的老主顧託人帶話，問我什麼時候回去。我說，等我贏你們一次再說。', '孫婆婆的茶配我的糖水，絕了。我們倆打算合開一桌「茶點」。', '我嘴甜是做生意，脾氣衝是天生的。你要兩樣一起收。', '熬糖水的時候不能分心。我一分心就會想起我娘，一想就會放太多糖。', '呂布一口氣喝了我八碗紅豆沙。八碗！我的鍋都見底了！', '喂，你今天臉色不好。坐下，不准動，喝完這碗再去忙。'],
  hailao: ['哈哈哈！今天扛了二十袋米，痛快！比收帆輕鬆多了！', '你們岸上的床不會晃，老子頭三天根本睡不著。', '秋水那丫頭撒網的手法，漂亮！放在海上也是一把好手。', '呂布那小子跟我掰手腕，掰斷了一張桌子。桌子錢他出！', '在海上，老子看天是怕起風浪丟了命。上了岸，看天只是看要不要收衣服，舒服多了！', '阿蓮的魚做得細，可是不夠鹹！……好吧，是老子口太重。', '我那大副每個月來一封信，囉哩囉嗦的，像個老媽子。', '颳風的晚上，別讓我一個人待著。來，陪老子喝兩碗。', '小七的飛刀準頭不錯。老子教他打繩結，他教我變銅板，公平！', '劍老……劍先生看了我的拳，只說了兩個字：「太吵。」', '海酒快喝完了。岸上的酒太甜，喝不慣，不過甜姑的糖水倒是不賴。', '少掌櫃，船上有句話：「同一口鍋吃飯的，就是一條命。」老子現在吃你家的鍋了。'],
  zhongwan: ['今天是第……我看看牆上。嗯，又多了一筆。', '原來客人會記得昨天吃過什麼。「昨天」真是個好東西。', '海若守了三百年的燈，我報了很久的更。她說別老是想以前，我在學。', '我第一次看到菜放到隔天會壞。很難過，可是也很……真實。', '顧曲的琵琶沒有鐘聲那麼響，可是聽完了，心裡會留著餘音。', '少掌櫃，「習慣」是什麼感覺？我好像開始有了。', '我今天打了一個呵欠。在天闕上，我都是報完五更才會睏。', '孫婆婆教我納鞋底。一雙鞋要縫好多天才做得完，我很喜歡這種慢慢來的事。', '下雪了。天闕在雲的上面，雪都落在雲底下。這是我第一次站在雪裡面。', '莫回說他在數沒有倒回去的今天。我們兩個，數的是同一件事。', '瑤光問我天闕和星宮哪個高。我們爭了一個晚上，最後決定客棧的屋頂最高。', '明天見。……我今天說得比昨天自然了，對不對？'],
  guqu: ['今天大堂的「合奏」不錯。只有呂布摔盤子那一聲，進得早了半拍。', '紅綃的舞步很準。她自己不知道，她其實是在用腳彈琴。', '我試著把阿蓮切菜的節奏寫成曲子。寫到一半，她改切蘿蔔絲了。', '人間的雨聲沒有調，可是每一場都不重複。我聽不膩。', '柳姑娘說書到緊要處，我會替她墊一個音。她說那叫「托」。', '少掌櫃，你今天的算盤聲亂了。心裡有事？', '瑤闕的晚霞很美，可是我已經想不起是什麼顏色了。來到這裡以後，每天看到的晚霞我都記得很清楚。', '海若的歌沒有譜。我想記下來，她說記下來就不是海的歌了。', '彈錯一個音，在天上是罪過。在這裡，客人只會說「再來一段」。', '鍾晚說我的琴聲有餘音。這是我聽過最好的誇獎。', '孫婆婆叫我教她彈〈茉莉花〉。她學了三天，只會第一句，可是每天都彈得很高興。', '打烊前那一曲，我每天都會換個彈法，看當天的黃昏是什麼樣子再決定。'],
});

// ---------- 支線專屬兵器：掛到對應隊友支線的最後一步（v25stats 的 ONLY_WEAPONS，src.quest） ----------
(function () {
  const give = { qing: 'qinglan', xuan: 'songfeng', shenyan: 'tiechi', baizhi: 'xuanhu' };
  for (const id in give) {
    const q = MQB_Q[id], w = give[id];
    if (!q || !q.steps || !q.steps.length || typeof WEAPONS === 'undefined' || !WEAPONS[w]) continue;
    const last = q.steps[q.steps.length - 1];
    last.reward = last.reward || {};
    if (!last.reward.gear) last.reward.gear = ['weapon', w];
  }
})();

;
// ===== [v25saga.js] 四條主線、臘月初八抉擇與年底話 =====
// ============================================================
//  v25：四條仙俠主線
//  ・舊三條主線（林家沉冤／古墓夜哭／狐仙舊約）改列為角色支線（story.js 裡 kind 改成 side）
//  ・新主線：
//      x1 仙魔之約——太清仙盟與玄冥宗都盯著桃溪底下的靈脈，客棧是兩邊都能落腳的中立地；臘月初八要選一邊（或第三條路）
//      x2 仙脈暴走——六根鎮脈釘（熔岩深淵的地火、將軍墳堂的陰墓、青丘、劍心崖、摘星台、雲頂瑤池）鬆了，仙脈在漏（v52 改；劇情在 v52saga.js；v166 從四根改成六根）
//      x3 雲來舊事——匾額、地窖的石井、叔父出門的真相：雲來子是少掌櫃的父親、雲伯的大哥，二十年前立約後離開
//      x4 天門將開——二十年一開的天門；二十年前接引使來接雲來子回天上，他沒有走
//    四條在十二月初八匯成一場抉擇（saga_finale）。真結局＝四條都不是「未竟」＋名聲 2500。
//  ・夜裡上門的客人（Saga.guests）：仙盟、魔宗、老跑堂、接引使——交談花一個行動點
//    v107：交談不花行動點；衛清商在三月初二那一晚的三天後、殷照夜六天後才上門（sxDay 記開始那天，舊存檔沒有就不擋）
//    v107：天門將開改稿（代寫，等作者確認）：天門一開就把仙脈往上拉＝二十年前的暴走，所以雲來之約照著天門訂在二十年；
//          雲家每一代守井的人都被接引使問過要不要走（拿掉「雲來子是天上派下來的」）
//  旗標都放在 G.dungeon.flags（sx* 仙魔、sv* 地脈、sg* 舊事、st* 天門、sagaFinale）
//  （載入順序：… → v25questsb → v25saga → v25arena → …）
// ============================================================

const SAGA_IDS = ['x1', 'x2', 'x3', 'x4'];
const SAGA_OLD = ['m1', 'm2', 'm3'];
const SAGA_NAILS = ['lavagolem', 'zombieking', 'blackfox', 'swordsoul', 'skywolf', 'xiadragon'];   // v52：鎮脈釘＝守著它們的頭目；v166（作者 2026-12-20）：多了陰墓（殭屍王）、瑤池（流霞蛟王），一共六根
const SAGA_FINALE = SD(12, 8);
const SAGA_TRUST = 3;       // v139：臘月初八選仙盟或玄冥宗，那一邊的信任要到這個數
const SAGA_TRUST_REN = 2;
const SAGA_WAIT_THINK = '（兩邊都還信不過我。現在不管我說要把井交給誰，都不會有人照做。）';   // v139：只剩第四個選項時，少掌櫃心裡的話   // v139：「自己守這口井」要仙脈暴走圓滿（靈脈恢復），而且兩邊的信任都到這個數
const SAGA_KEY = 'yunlai_saga_v1';   // 上一輪的抉擇（下一輪會有人覺得似曾相識）

Object.assign(NPCS, {
  wei: { name: '衛清商', look: { skin: '#f6d3b3', hair: '#1a1a24', style: ['topknot'], acc: '#e8f0ff', cloth: '#eef2fa', clothS: '#c0cce0', accent: '#6a9ad0', pants: '#8a94a8' } },
  yin: { name: '殷照夜', look: { skin: '#f3cba8', hair: '#2a1018', style: ['long', 'flower'], acc: '#a01828', cloth: '#7a1a2a', clothS: '#521018', accent: '#1a1418', pants: '#2a1418' } },
  qinlao: { name: '秦老', look: { skin: '#d8a880', hair: '#d8d4cc', style: ['bald', 'beard'], cloth: '#6a6a5a', clothS: '#4a4a3e', accent: '#a08a5a', pants: '#3a3428' } },
  heshi: { name: '鶴使', look: { skin: '#f8f0e8', hair: '#f4f4fa', style: ['bun'], acc: '#d04040', cloth: '#fafafa', clothS: '#d0d4e0', accent: '#d04040', pants: '#2a2a34' } },
});
// 2026-12-17：三月初二那一晚兩個人還沒報上名字，少掌櫃只知道一個穿白衣、一個穿紅衣（樣子照衛清商、殷照夜）
NPCS.wei0 = { name: '白衣的客人', look: NPCS.wei.look };
NPCS.yin0 = { name: '紅衣的客人', look: NPCS.yin.look };

const Saga = {
  f(k) { return G.dungeon.flags[k]; },
  set(k, v = true) { G.dungeon.flags[k] = v; },
  add(k, n = 1) { G.dungeon.flags[k] = (G.dungeon.flags[k] || 0) + n; },
  // v139：仙魔之約，兩邊對客棧的信任（sxTX 太清仙盟、sxTM 玄冥宗），可以是負的
  //   tx/tm：目前的數；trust(x, m)：加減以後回傳要寫在旁白括號裡的字，例如「太清仙盟的信任 +1、玄冥宗的信任 −1」
  tx() { const v = Saga.f('sxTX'); return Number.isFinite(v) ? v : 0; },
  tm() { const v = Saga.f('sxTM'); return Number.isFinite(v) ? v : 0; },
  trust(x, m) {
    if (x) Saga.add('sxTX', x);
    if (m) Saga.add('sxTM', m);
    const s = (n) => (n > 0 ? '+' : '−') + Math.abs(n), a = [];
    if (x) a.push(`太清仙盟的信任 ${s(x)}`);
    if (m) a.push(`玄冥宗的信任 ${s(m)}`);
    return a.join('、');
  },
  // 臘月初八能選哪幾個：仙盟／玄冥宗要那一邊的信任到 SAGA_TRUST；自己守井要靈脈恢復，兩邊都到 SAGA_TRUST_REN；
  //   三個都不能選的時候才有第四個「今天給不了答案」（wait）
  canChoose(k) {
    const x = Saga.tx(), m = Saga.tm();
    if (k === 'xian') return x >= SAGA_TRUST;
    if (k === 'mo') return m >= SAGA_TRUST;
    if (k === 'ren') return Saga.thirdWay() && x >= SAGA_TRUST_REN && m >= SAGA_TRUST_REN;
    if (k === 'wait') return !Saga.canChoose('xian') && !Saga.canChoose('mo') && !Saga.canChoose('ren');
    return false;
  },
  // 荒山古墓的斷劍、殘旗交給了誰（sxSword／sxBanner：wei、yin、keep），第二次夜談照這個說
  //   舊存檔只記了 sxRelic（兩樣一起看到）：照以前的台詞
  // 斷劍、殘旗什麼時候找得到：兩次夜談都聽過、隔天以後；七月初六以前；找到一樣以後隔天才找得到另一樣（舊存檔兩樣一起找過的就不再出現）
  relicOpen(x) {
    return !!x.flag('sxMo1') && !Story.f('sxBrawl') && !Story.f('sxRelic') && Story.dayAfter('sxHeardDay') && Story.dayAfter('sxRelicDay');
  },
  // 找到其中一樣：記下交給誰、哪一天；兩樣都找到了，最後補一句當年的事
  relicPick(x, key, who, text, tx = 0, tm = 0) {
    x.flag(key, who); Story.set('sxRelicDay', G.day);
    const n = who === 'keep' ? 12 : 20; x.exp(n);
    const t = Saga.trust(tx, tm), both = Story.f('sxSword') && Story.f('sxBanner');
    return text + (both ? '二十年前的那三天，一邊為了斷妖物的路燒了村子，一邊拿人血去餵仙脈。兩邊的人都有份，兩邊的卷宗裡大概都沒有這一頁。' : '') + `（${t ? t + '、' : ''}經驗 +${n}）`;
  },
  relicTalk(who) {
    const f = Saga.f, sw = f('sxSword'), bn = f('sxBanner'), old = !sw && !bn && !!f('sxRelic');
    if (who === 'wei') {
      if (old) return [['wei', '可是林子裡那面殘旗，我前些天去看過了。當年燒掉西村的那一把火，盟裡的卷宗居然一個字都沒有記。']];
      const L = [];
      if (sw === 'wei') L.push(['wei', '掌櫃送來的那把斷劍，我收下了。拿人血去餵仙脈的，果然是玄冥宗的人。']);
      if (sw === 'yin') L.push(['wei', '聽說掌櫃在古墓撿到一把斷劍，卻送去了玄冥宗。那把劍上沾的是誰的血，掌櫃應該很清楚。']);
      if (bn === 'wei') L.push(['wei', '掌櫃送來的那面殘旗，我也看過了。西村那一把火是盟裡放的，可是盟裡的卷宗一個字都沒有記。']);
      else if (bn === 'yin') L.push(['wei', '還有古墓裡那面殘旗，聽說到了玄冥宗的手上。旗上寫的事，我回山上查過了。西村那一把火是盟裡放的，卷宗卻一個字都沒有記。']);
      else L.push(['wei', '可這一年我重翻盟裡的舊卷宗，才發現有些當年的血帳，上頭居然被撕得乾乾淨淨。']);
      return L;
    }
    if (old) return [['yin', '可是林子裡那把斷劍，我前些天去看過了。當年拿人血去餵仙脈的，是我們自己的人。長老從來不提這件事。']];
    const L = [];
    if (bn === 'yin') L.push(['yin', '你送來的那面殘旗，我看過了。仙盟燒掉西村七十三口，他們的卷宗裡一個字都沒有。']);
    if (bn === 'wei') L.push(['yin', '聽說你在古墓撿到一面殘旗，送去給姓衛的了。那上面寫的是仙盟自己做過的事，你倒是很替他們著想。']);
    if (sw === 'yin') L.push(['yin', '你送來的那把斷劍，我也看過了。當年拿人血去餵仙脈的，是我們自己的人。長老從來不提這件事。']);
    else if (sw === 'wei') L.push(['yin', '那把斷劍到了仙盟手上，我也聽說了。我不怪你。那把劍上的血，是我們自己的人放的。長老從來不提這件事。']);
    else L.push(['yin', '可是這一年我在鎮上看著那些賣菜的、挑水的，還有你們店裡這群吵吵鬧鬧的人，我心裡頭反倒沒那麼篤定了。']);
    return L;
  },
  nails() { return SAGA_NAILS.filter(k => G.dungeon.bosses[k]).length; },
  ng() { return typeof Cycle !== 'undefined' && Cycle.ng(); },
  done(MR) { MR = MR || Story.mainResults(); return SAGA_IDS.filter(k => MR[k] && MR[k] !== 'fail').length; },
  // v52：靈脈恢復＝鎮脈釘都插緊之後的隔天早上（v166 起六根）（v52 以前選過第三條路的存檔當成已恢復）
  vein() { return !!(Saga.f('svVein') || (Saga.f('sxChoice') === 'ren' && !Saga.f('sv52'))); },
  thirdWay() { return Saga.vein(); },
  // v52：年底的主結局（good 客似雲來／well 守井一生／chose 靈脈恢復卻選了封脈或開脈／lost 匾額亮過、靈脈沒恢復／none 兩樣都沒有）
  route() {
    const k = Saga.f('sxChoice') || null, vein = Saga.vein(), ward = !!Saga.f('sgWard');
    return { k, vein, ward, kind: k === 'ren' ? (ward ? 'good' : 'well') : (k === 'xian' || k === 'mo') ? (vein ? 'chose' : ward ? 'lost' : 'none') : k === 'wait' ? 'wait' : null };   // v139：wait＝沒能做出抉擇（壞結局）
  },
  prev() { try { return localStorage.getItem(SAGA_KEY) || null; } catch (e) { return null; } },
  // 現在做得出來、符合條件的菜裡最好的一道
  dish(pred) {
    const L = Object.keys(G.recipes).filter(id => RECIPE[id] && pred(RECIPE[id]) && State.canMake(id));
    L.sort((a, b) => RECIPE[b].tier - RECIPE[a].tier || RECIPE[b].price - RECIPE[a].price);
    return L.length ? RECIPE[L[0]] : null;
  },
  serve(r) { State.consume(r.id); const rec = G.recipes[r.id]; if (rec) rec.mastery = Math.min(100, rec.mastery + 1); },

  // ---------- 夜裡上門的客人 ----------
  // v107：三月初二那一晚之後過了幾天（舊存檔沒有記開始那天，就不擋）
  sxWait(n) { const d = Saga.f('sxDay'); return typeof d !== 'number' || G.day >= d + n; },
  guests() {
    const out = [], f = Saga.f;
    if (!(G.day >= SAGA_FINALE && f('sagaFinale'))) {
      if (f('sgSign') && !f('sgElder') && G.day >= SD(2, 5)) out.push({ id: 'qinlao', npc: 'qinlao', door: 'qinlao', sub: '送豆腐來的老人家，站在門口望著那塊匾額', talk: Saga.talkElder });   // v147：阿蓮說秦老每個月來送豆腐（v100hint 的 x3:1）
      // v139：第一次夜談到十月初八送帖為止，錯過了任務卡上打叉
      if (f('sxStart') && !f('sxXian1') && !f('sxOffer') && Saga.sxWait(3)) out.push({ id: 'wei1', npc: 'wei0', door: 'wei', sub: '佩著長劍，一個人站在門口', talk: Saga.talkXian1 });   // v155：door＝夜晚畫面上站在門口的人（ui-02 的 v42inn）
      // v138：同一晚先聽了白衣客的，紅衣客隔天以後才來
      if (f('sxStart') && !f('sxMo1') && !f('sxOffer') && Saga.sxWait(6) && Story.dayAfter('sxXian1Day')) out.push({ id: 'yin1', npc: 'yin0', door: 'yin', sub: '撐黑傘來的那一位，一個人站在門口', talk: Saga.talkMo1 });   // v156：秦老、殷照夜、鶴使也先站在門口
      if (f('sxOffer') && !f('sxXian2')) out.push({ id: 'wei2', npc: 'wei', door: 'wei', sub: '他今晚沒有佩劍', talk: Saga.talkXian2 });
      if (f('sxOffer') && !f('sxMo2')) out.push({ id: 'yin2', npc: 'yin', door: 'yin', sub: '她又站在門口，今晚沒有帶酒', talk: Saga.talkMo2 });
      // v138：讀到縣志的那天不會來，隔天以後才來
      if (f('stRecord') && Story.dayAfter('stRecordDay') && f('stEnvoy') !== 'pass' && !(f('stEnvoy') === 'talk' && Visit107.talked('saga:heshi')) && (G.rep >= 1800 || G.day >= SD(11, 5))) out.push({ id: 'heshi', npc: 'heshi', door: 'heshi', sub: f('stEnvoy') ? '他又站在門邊了' : '不知何時站在門邊的人，衣上沒有一點塵', talk: Saga.talkEnvoy });
    }
    // v123：支線的夜客（例如祕境深入調查的獵妖人）登記在 Saga.more：每一個函式回傳 0～n 個同樣格式的客人，
    //   另外可以有 tag（卡片上那一行小字，沒寫就是「與主線有關」）和 after（對話結束、夜晚畫面重畫以後要做的事）
    for (const fn of Saga.more) { try { const g = fn(); if (g) out.push(...[].concat(g)); } catch (e) { console.error(e); } }
    return out;
  },
  more: [],
  guestHTML() {
    const L = Saga.guests();
    if (!L.length) return '';
    return `<h3 class="saga-h">夜裡上門的客人 <small>有些話，只在打烊後說</small></h3><div class="llist">${L.map(g => {
      const N = NPCS[g.npc];
      return `<div class="lcard saga-guest"><img class="pt" src="${portraitURL(N.look, 4)}" alt=""><div class="lc-main"><b>${N.name}</b><small>${g.tag || '✦ 與主線有關'}</small><div class="sub">${g.sub}</div></div><button class="btn sm primary" data-act="sagaTalk" data-id="${g.id}">交談</button></div>`;
    }).join('')}</div>`;
  },
  talk(id) {
    const g = Saga.guests().find(x => x.id === id);
    if (!g) return;   // v107：跟主線的客人說話不花行動點
    if (typeof Visit107 !== 'undefined') Visit107.mark('saga:' + id);
    const lines = g.talk();
    UI.renderTop();
    UI.dialog(g.tag ? Seen197.s(lines, 'guest:' + g.id) : lines, () => { UI.renderTop(); UI.renderNight(); if (g.after) try { g.after(); } catch (e) { console.error(e); } });
  },

  // —— 雲來舊事：老跑堂 ——
  talkElder() {
    Saga.set('sgElder');
    return [
      // v155（2026-12-19 使用者要求）：秦老一進門，少掌櫃先向他打聽匾額背後的字，秦老才說起往事
      // v156（2026-12-19 使用者要求）：秦老先站在門口，少掌櫃過去接擔子，他才走進來
      ['narr', '秦老挑著明天要用的豆腐站在門口，抬頭望著門楣上那塊匾額，好一會兒都沒有進來。'],
      ['narr', '你走過去接過他的擔子，請他進來。他跟著你走到櫃檯邊，又回頭望了匾額一眼。'],
      ['player', '秦老，您來得正好。我有件事想跟您打聽，是門口那塊「客似雲來」的匾額。'],
      ['qinlao', '那塊老匾？我小時候它就掛在那裡了。怎麼，哪裡壞了嗎？'],
      ['player', '沒壞。一月我爬上去擦它，才發現背面有人用手指刻了字，寫著「雲來子在此立陣」。'],
      ['player', '叔父從來沒跟我提過這個名字。您跟叔父是老朋友了，知道雲來子是誰嗎？'],
      ['narr', '秦老沒有馬上回答。他抬頭看著那塊匾額，看了好一會兒。'],
      ['qinlao', '你看過匾額背後的字了？……好，那我這趟沒白來。'],
      ['qinlao', '這要從很久以前說起。你先給我倒碗茶吧。'],
      ['narr', '你倒了一碗熱茶，請他坐下來慢慢說。他卻遲遲不肯坐，伸手摸了摸櫃檯的邊角，那裡有一道很舊的刻痕。'],
      ['qinlao', '哎呀，這道淺淺的印子，居然還在呢……'],
      ['narr', '他粗糙的手指沿著木頭邊緣輕輕摸了一遍，眼裡帶了點笑。'],
      ['qinlao', '想起來那年我才九歲，偷了雲先生的小刀想刻自己的名字，才刻一個字就被逮著了。'],
      ['qinlao', '雲先生沒有打我，反倒笑著說：「{你}就刻吧。以後要是有客人問起，{你}就說這間客棧也有{你}的一份。」'],
      ['player', '雲先生……是指雲來子？'],
      ['qinlao', '不是。我說的雲先生，是上一代的老掌櫃，也就是雲來子的父親。雲來子那年跟我一樣大，我刻字的時候，他還在旁邊替我把風呢。'],
      ['qinlao', '很久很久以前，這塊地上只有一口井。那口井很怪，附近的人明明沒有事，卻老是想往井邊走。後來有一戶姓雲的人家看來的人多，就在井邊搭了鋪子做生意，一家人一代一代傳下來，才變成現在這間客棧。傳到雲來子手上，已經是第二十七代了。'],
      ['qinlao', '後來大家才知道，井底下有一條仙脈，它會把跟這裡有緣的人一個一個叫過來。來的是人還好，就怕來的是妖，是魔。'],
      ['qinlao', '雲來子從小就跟別人不一樣。只要他待在客棧裡，井水就很安分。老掌櫃過世以後，客棧就由他接了下來。'],
      ['qinlao', '二十年前的臘月，天上裂了一道口子，井水往天上流，山裡的妖物全往鎮上跑。仙盟的人來了，魔教的人也來了，兩邊都想要這口井。'],
      ['qinlao', '他們在客棧裡談了三天。談了什麼，我一個賣豆腐的不清楚。我只知道第四天早上，兩邊的人都走了，雲來子也背著包袱走了。'],
      ['qinlao', '他走之前，把還在襁褓裡的孩子交給了他弟弟，只留下一句話：「燈別讓它滅，門別關上。」'],
      ['player', '襁褓裡的孩子……'],
      ['qinlao', '孩子，地窖那道石門的鑰匙在你叔父手上。等他覺得你可以知道了，自然會交給你。'],
      ['narr', '秦老喝完一碗熱茶就走了。櫃檯邊角的那道刻痕，是一個歪歪扭扭的「秦」字。'],
    ];
  },
  // —— 仙魔之約：仙盟 ——
  // 2026-12-17 使用者要求：少掌櫃是什麼都不知道的外人，聽到這些事要有自己的反應（會問、會吃驚、會想），不是只會端茶。
  //   照少掌櫃這時候已經知道多少來說：K 0＝只看過匾額背後的名字、1＝聽秦老說過那口井、2＝打開過地窖的石門
  talkXian1() {
    Saga.set('sxXian1'); Saga.set('sxXian1Day', G.day); Saga.set('sxHeardDay', G.day);   // v138：記下聽到的那天（紅衣客、荒山殘旗都隔天以後）
    const f = Saga.f, K = f('sgCellar') ? 2 : f('sgElder') ? 1 : 0;
    // v178（作者 2026-12-22）：真的是茶才寫「沏一壺」；泡不出茶的時候端一道清淡的菜，衛清商的話跟著變（以前會寫成沏一壺豆腐、沏一壺酒）
    const tea = Saga.dish(r => r.cat === '茶酒' && /茶|茗|烏龍/.test(r.name));
    const light = tea ? null : Saga.dish(r => r.cat !== '茶酒' && r.tags.includes('清'));
    const L = [
      // v155（2026-12-19 使用者要求）：衛清商先站在門口，少掌櫃過去招呼，他才走進來坐下
      ['narr', '白衣的客人一個人站在門口，腰上還佩著那把長劍。他沒有走進來，像是在等你。'],
      ['narr', '你走過去請他進來坐。他跟著你走進大堂，在靠窗的位子坐了下來。你先替他倒了一杯粗茶。'],
      ['wei', '我是太清仙盟的執律使，衛清商。那天晚上在店裡失禮了。'],
      ['player', '衛仙長。那天晚上您說的「雲來之約」，到底是什麼？您跟那位紅衣的客人一看到門口那塊匾，就不吵了。'],
      ['wei', '……掌櫃果然什麼都不知道。'],
      ['wei', '你知道這間客棧的底下有什麼嗎？'],
      K === 2 ? ['player', '地窖的石門後面有一口井。井邊的手札說，那是桃溪仙脈的脈眼。']
        : K === 1 ? ['player', '秦老跟我說過，這塊地上本來就有一口井，井底下有一條仙脈。我猜井就在地窖那道石門後面，可是鑰匙在我叔父手上，我還沒打開過。']
          : ['player', '底下？地窖裡放的是醬缸跟酒罈，還有一道從來沒打開過的石門。'],
      K === 0 ? ['wei', '石門後面有一口井，那是桃溪仙脈的脈眼。方圓三百里的靈氣，都是從那裡進出的。']
        : ['wei', '沒錯。那就是桃溪仙脈的脈眼，方圓三百里的靈氣，都是從那裡進出的。'],
      K > 0 ? null : Story.f('svStart') ? ['player', '仙脈……青苗也說過，地底下的仙脈在往外漏。原來就在我們家底下？']
        : ['player', '（仙脈……一月擦匾額的時候，腳底下那一聲水響，原來不是我聽錯。）'],
      ['wei', '二十年前天門打開的時候，仙脈暴走了三天。山裡的妖物全被引到鎮上，桃溪每十個人裡就有四個病倒，有些人再也沒有好起來。'],
      ['wei', '那時候是你們客棧的雲來子出面，跟仙盟和玄冥宗約好了二十年，這就是雲來之約。現在二十年快到了，他卻沒有回來。'],
      K === 2 ? ['player', '（跟手札上寫的一樣。他說要趁這段時間出去找真正的辦法，到現在都還沒有回來。）']
        : K === 1 ? ['player', '（秦老說過，那年兩邊的人在客棧裡談了三天，雲來子就背著包袱走了。原來他們談的就是這件事。）']
          : ['player', '雲來子……匾額背後刻的就是這個名字。他是什麼人？'],
      K === 0 ? ['wei', '那要問你們自己家的人。我只知道，當年是他站出來，兩家才肯停手。'] : null,
      ['wei', '所以盟裡的意思是，這一次要把脈眼整個封起來，再派人長年守在這裡。'],
      ['player', '封起來？那口井就在我們家地窖裡……封起來以後，桃溪會變成什麼樣子？'],
      ['wei', '……田裡的收成會變差，井水會變淺。再過三代，這裡就只是一座普通的荒鎮。可是住在這裡的人都能活著。'],
      ['wei', '我師父就死在二十年前的那三天裡。掌櫃，我今天不是來跟你討價還價的，只是先把話說清楚。'],
      ['player', '仙長跟我說這些，是要我做什麼？'],
      ['wei', '現在什麼都不用做。等到約滿的那一天，你就知道了。'],
      ['player', '（我只是想把這間客棧顧好，怎麼一轉眼，腳底下就多了一口兩家都在搶的井？）'],
    ].filter(Boolean);
    const ch = [];
    if (tea) ch.push(C(`沏一壺「${tea.name}」給他`, () => { Saga.serve(tea); G.rep += 20;
      return [['narr', '衛清商端起來聞了聞，眉頭鬆開了一點。'], ['wei', '……山上的茶，端到手裡的時候都已經涼了。'],
        ['player', '仙長，二十年前那三天……您也在桃溪嗎？'], ['wei', '……改天再談吧。今天晚上，已經說得夠多了。'],   // v155（2026-12-19 使用者指定）
        ['wei', '這一杯茶，我會記得。'], ['narr', `（${Saga.trust(1, 0)}、名聲 +20）`]]; }));
    else if (light) ch.push(C(`端上一份「${light.name}」給他`, () => { Saga.serve(light); G.rep += 20;
      return [['narr', '衛清商先看了一眼熱氣，才拿起筷子。吃了幾口，他的眉頭鬆開了一點。'], ['wei', '……山上的飯菜，端到手裡的時候都已經涼了。'],
        ['player', '仙長，二十年前那三天……您也在桃溪嗎？'], ['wei', '……改天再談吧。今天晚上，已經說得夠多了。'],
        ['wei', '這一頓飯，我會記得。'], ['narr', `（${Saga.trust(1, 0)}、名聲 +20）`]]; }));
    ch.push(C('「這些事，我得自己想一想。」', () => [['wei', '應該的。換作是我，也不會因為一個外人說了幾句話，就點頭答應。'], ['wei', '夜路我已經走慣了，掌櫃不用送。']]));
    // v139：也可以當面頂回去（仙盟的信任 −1）
    ch.push(C('「那口井在我們家的地窖裡，要封還是要開，總得先問過我們吧。」', () => [['wei', '……掌櫃說得也有道理。只是盟裡的人不會這樣想。'],
      ['wei', '今天就先告辭了。'], ['narr', `他把茶錢放在桌上就走了，一文也沒有多給。（${Saga.trust(-1, 0)}）`]]));
    L.push(['narr', '他說完以後，低頭看了看面前那只空杯子。', ch]);
    return L;
  },
  talkMo1() {
    Saga.set('sxMo1'); Saga.set('sxHeardDay', G.day);   // v138：荒山殘旗隔天以後才找得到
    const f = Saga.f, x = !!f('sxXian1'), K = f('sgCellar') ? 2 : f('sgElder') ? 1 : 0;
    // v178：先挑菜，做不出菜才給酒，酒寫「倒上」和「喝」
    const spicy = r => r.tags.includes('辣') || r.tags.includes('醇');
    const food = Saga.dish(r => r.cat !== '茶酒' && spicy(r)), hot = food || Saga.dish(spicy);
    const L = [
      // v156（2026-12-19 使用者要求）：先站在門口，少掌櫃請她進來才坐下
      ['narr', '紅衣的客人一個人站在門口，手裡提著一小壺酒，沒有要進來的意思。'],
      ['narr', '你走過去請她進來。她在最西邊的位子坐下，給自己倒了一杯，把酒杯轉了一圈又一圈。等你在對面坐下，她才把杯子放下。'],
      ['yin', '我是玄冥宗的殷照夜。外面的人都叫我們「魔教」。掌櫃要是害怕，我現在就走。'],
      ['player', '……說不怕是騙人的。可是那天晚上妳沒有在店裡動手，今天也是好好地坐著喝酒。'],
      ['player', '妳特地來找我，是要說什麼？'],
      ['yin', '呵。難怪那個姓衛的也願意坐在這裡。'],
      x ? ['yin', '他一定跟你說過，二十年前仙脈暴走的時候死了多少人。可是他沒有告訴你三百年前的事。'] : null,
      x ? null : ['yin', K ? '你應該知道，你家地窖底下那口井通著桃溪的仙脈。' : '你腳底下有一口井，通著桃溪的仙脈。'],
      x || K ? null : ['player', '仙脈？我們家底下？'],
      x ? null : ['yin', '二十年前它暴走過一次，死了不少人。後來這間客棧的雲來子跟仙盟、玄冥宗約好二十年，這二十年裡誰都不准碰那口井。現在快到期了。'],
      x ? null : ['yin', '那個姓衛的要是來找你，一定會說那一次死了多少人。可是他不會告訴你三百年前的事。'],
      ['yin', '三百年前，仙盟封了另一處脈眼，那個地方叫歸墟。他們把那裡封死了，一點縫都沒有留。'],
      x ? ['player', '衛仙長說，封起來以後只是收成變差、井水變淺，住在這裡的人都能活著。'] : ['player', '封死了……會怎麼樣？'],
      x ? ['yin', '他是這樣說的嗎？那我告訴你，歸墟後來變成什麼樣子。'] : null,
      ['yin', '第一年，井乾了。到了第十年，田裡什麼都長不出來。到了第三十年，生下來的孩子十個裡有三個活不過冬天。'],
      // v178（作者 2026-12-22）：為了活下去才接受魔的力量，所以被叫做魔教
      ['yin', '靈氣斷了，底下的魔氣沒有東西壓著，就一點一點冒了上來。一般人碰到會生病，碰久了就會死。'],
      ['yin', '可是那時候，那片地上什麼都沒有了，只剩下它。身子骨撐得住的人，就把魔氣吸進身體裡，當成靈氣來用。這樣才有力氣走出那片乾地，去外面找吃的。'],
      ['player', '魔氣吸進身體裡……不會有事嗎？'],
      ['yin', '會。到了晚上，骨頭會一陣一陣地疼。吸得太多的人，到最後連自己的家人都認不得。'],
      ['yin', '可是當年要是不吸，歸墟的人早就死光了。玄冥宗就是那些走出來的人建的。外面的人看我們身上有魔氣，就叫我們「魔教」。'],
      ['yin', '叫得也沒有錯，我們用的確實是魔的力量。只是從來沒有人問過，我們為什麼要用。'],
      ['yin', '老人和小孩撐不住魔氣，走不出來，到現在還守在那片乾地裡熬著。'],
      x ? ['player', '（這跟衛仙長說的，完全是兩回事。）'] : null,
      ['yin', '我們不想要誰的命。我們只想在約滿的那一天把這口井整個打開，讓仙脈的氣流回歸墟。靈氣回來了，以後的孩子就不用再碰魔氣。'],
      ['player', '打開以後，桃溪會變成什麼樣子？'],
      ['yin', '……山裡的妖物可能會變得更多，身體比較弱的人也許會生病。'],
      ['yin', '這是實話，我不會瞞著你。'],
      x ? ['player', '（一個說封起來大家才活得下去，一個說封起來她的族人就活不下去。兩邊說的，好像都是真的。）']
        : ['player', '（封起來，有人活不下去；打開了，又有人會生病。這種事，為什麼要特地來跟我說？）'],
    ].filter(Boolean);
    const ch = [];
    if (hot) ch.push(C(food ? `端上一份「${hot.name}」` : `倒上一杯「${hot.name}」`, () => { Saga.serve(hot); G.rep += 20;
      return [['narr', `殷照夜${food ? '吃' : '喝'}了一口，停了很久。`],
        // v198：血手以前是玄冥宗總壇的廚子，殷照夜吃得出來
        ...(food && G.companions.xueshou ? [['yin', '……這個鹹淡，我在總壇吃了很多年。'], ['xueshou', '本座沒空見客。碗放著就好。'], ['narr', '那是灶房裡傳來的聲音。殷照夜往灶房看了一眼，沒有說什麼，把碗擺得很正。']] : []),
        ['yin', `……歸墟的老人常說，從前家鄉的${food ? '菜' : '酒'}就是這個味道。我一直以為他們是在騙小孩。`],
        ['player', `歸墟以前也${food ? '吃得到這種菜' : '喝得到這種酒'}？`], ['yin', '以前。很久很久以前。'], ['narr', `（${Saga.trust(0, 1)}、名聲 +20）`]]; }));
    ch.push(C('「妳說的這些，我會自己去弄清楚。」', () => [['yin', '儘管去查。我說的話，不怕人查。'], ['narr', '她把酒錢壓在杯子底下，推開門走進了夜色。']]));
    // v139：也可以當面頂回去（玄冥宗的信任 −1）
    ch.push(C('「要拿桃溪人的命去換歸墟的命，這種事我沒辦法答應。」', () => [['yin', '……你講話倒是很直接。'],
      ['yin', '那我也直接說了。到了那一天，不管你答不答應，我都會照我的意思做。'], ['narr', `她沒有付酒錢就走了。（${Saga.trust(0, -1)}）`]]));
    L.push(['narr', '她把喝空的酒杯倒扣在桌上。', ch]);
    return L;
  },
  talkXian2() {
    Saga.set('sxXian2'); Saga.set('sxPrivDay', G.day);   // v138：三個人當面攤牌（共同支線）隔天以後
    return [
      ['narr', '衛清商又站在門口。今晚他沒有佩劍。'],   // v155：先站在門口，少掌櫃請他進來才坐下
      ['narr', '你請他進來坐。他在桌邊坐下，從懷裡拿出一枚裂成兩半的玉佩，放在桌上。'],
      ['player', '這是……？'],
      ['wei', '這是我師父的玉佩。二十年前的那三天，他為了擋住湧進鎮上的妖物，玉碎了，人也沒有回來。'],
      ['wei', '我從小聽到的道理是，封脈是大義，犧牲一個地方可以救更多的地方。這個道理我相信了三十年。'],
      // v139：荒山古墓的斷劍、殘旗交給了誰，台詞跟著變
      ...Saga.relicTalk('wei'),
      ['wei', '掌櫃，我還是會照盟裡的意思去辦，這是我身為執律使的職責。'],
      ['wei', '只是臘月初八那天，掌櫃要是真的找得出第三條活路，而且不是紙上談兵——'],
      ['wei', '我會把劍收在鞘裡，聽你把話說完。'],
      ['player', '……我現在還不知道那條路在哪裡。'],
      // v139：回他一句話，仙盟的信任 +1 或 −1
      ['wei', '我也不知道。可是二十年前，這間客棧讓兩家停過一次手。', [
        C('「您師父守過的地方，我會接著守下去。」', () => [['wei', '……好。那我就看掌櫃怎麼做。'], ['narr', `（${Saga.trust(1, 0)}）`]]),
        C('「盟裡連自己的帳都撕掉了，仙長還要照盟裡的意思去做嗎？」', () => [['wei', '我是執律使，不能只挑自己想守的規矩來守。'], ['wei', '掌櫃的意思，我明白了。'], ['narr', `（${Saga.trust(-1, 0)}）`]]),
      ]],
      Saga.tx() >= 1 ? ['narr', '他起身的時候在桌上留下了茶錢，比該給的多了一倍。'] : ['narr', '他起身走了，臨出門前又折回來，低頭把那半枚碎玉小心地收進了袖中。'],
    ];
  },
  talkMo2() {
    Saga.set('sxMo2'); Saga.set('sxPrivDay', G.day);
    return [
      ['narr', '殷照夜又站在門口。今晚她沒有帶酒。'],   // v156：先站在門口
      ['narr', '你請她進來。她走到櫃檯前，從袖子裡拿出一隻小小的布老虎，放在櫃檯上讓你看。布老虎的針腳歪歪扭扭的。'],
      ['yin', '這是我弟弟的。他今年應該十二歲了，可是看起來只有七歲。'],
      ['yin', '留在歸墟出生的孩子，骨頭裡天生少了一口靈氣。他的身子太弱，也吸不了魔氣。大夫說，再過兩個冬天，他就不會再長了。'],
      ['yin', '宗裡的長老說，開脈是大義，讓一個地方亂一陣子，可以救活我們整族的人。這句話我聽了二十年，從來沒有懷疑過。'],
      ...Saga.relicTalk('yin'),
      ['yin', '我還是會照宗裡的意思去辦，因為我弟弟等不了。'],
      ['yin', '話說在前頭，臘月初八那天，你要是真端得出別的法子，別拿些哄小孩的空話來敷衍我——'],
      ['yin', '只要走得通，我會讓我的人先把刀放下，聽你把話說完。'],
      ['player', '我會想辦法。可是我不敢跟妳保證，一定找得到。'],
      // v139：回她一句話，玄冥宗的信任 +1 或 −1
      ['yin', '至少你沒有拿空話哄我。這樣就夠了。', [
        C('「妳弟弟的事，我會一直放在心上。」', () => [['yin', '你記得就好。我不需要你可憐他。'], ['narr', `（${Saga.trust(0, 1)}）`]]),
        C('「為了妳弟弟，就要讓桃溪的孩子跟著生病嗎？」', () => [['yin', '……你以為我沒有想過？'], ['yin', '我每天晚上都在想。'], ['narr', `（${Saga.trust(0, -1)}）`]]),
      ]],
      Saga.tm() >= 1 ? ['narr', '她走的時候，把布老虎從櫃檯上拿了回去，收進袖子裡。她說：「現在還不能給你。」'] : ['narr', '她把布老虎收回袖子裡，推開門走進了夜色。'],
    ];
  },
  // —— 天門將開：接引使 ——
  talkEnvoy() {
    const d = Saga.dish(r => r.tier >= 4);
    if (Saga.f('stEnvoy') === 'talk') {   // 第二次以後：灶上有東西了再來
      const IN = [['narr', '鶴使又站在門邊。你請他進來，他還是坐到角落那個位子。']];   // v156：先站在門邊
      if (!d) return [...IN, ['heshi', '灶還是冷的。不急，我在上面已經等了二十年，不差這幾天。'], ['narr', '（要是做得出一道四星以上的菜就好了……）']];
      Saga.serve(d); Saga.set('stEnvoy', 'pass'); G.rep += 60;
      return [...IN, ['narr', `你把「${d.name}」端到他面前。鶴使吃得很慢，連一粒米都沒有剩下。`], ['heshi', '火候是凡人的火候，食材也是凡間的食材。'], ['heshi', '可是做這道菜的人，一直在想吃的人吃不吃得慣。……過了二十年，這一點還是沒有變。'],
        ['heshi', '臘月初八，天門會開在你們的屋頂上。到時候我再來問你一句話。'], ['narr', '一眨眼，位子上已經沒有人了，桌上只留下一根白色的羽毛。（名聲 +60）']];
    }
    const L = [
      // v156（2026-12-19 使用者要求）：先站在門邊，少掌櫃請他進來才坐下；門閂沒動過，所以他說自己是從上面下來的
      ['narr', '有個人站在門邊。門閂還好好地插著，你不記得有誰替他開過門。'],
      ['narr', '你請他進來坐。他在大堂角落的位子坐下，面前沒有茶，也沒有酒。'],
      ['heshi', '掌櫃不用想了。門是關著的，我是從上面下來的。'],
      ...(Story.f('stSky') ? [['player', '我在水晶裡看過那道門的另一邊。沒有仙宮，只有一條往上流的河，源頭就在桃溪。'],
        ['heshi', '……凡人能看到那條河的不多。對，那就是我們要收回去的東西。']] : []),
      ['heshi', '天門每二十年開一次。門一開，天上就會把地上的仙脈往回拉。二十年前那三天的暴走，就是這樣來的。'],
      ['heshi', '開門之前，照例要有人先下來走一趟，看看這條仙脈還有沒有人守著。沒人守，就整條收回去。'],
      ['heshi', '雲家守這口井守了二十幾代。每一代守井的人身上都有一條跟它相通的靈脈，照規矩，天門開的時候都可以跟我上去。'],
      ['heshi', '二十年前那一位就站在你現在站的地方。他跟我說，他不走。'],
      ['player', Story.f('sgTruth') ? '……那個人就是我爹。' : '……雲來子。'],
      ['heshi', '他說：「我這口鍋還熱著，客人還沒吃飽。」他要是跟我走，這條仙脈也會跟著他被拉上去，桃溪就什麼都不剩了。'],
      Saga.nails() >= SAGA_NAILS.length ? ['heshi', '他在山裡插的那幾根釘子，現在都插得好好的。這一回天門再開，仙脈被拉走不了多少。']
        : (Saga.nails() >= 1 || Story.f('sgTruth')) ? ['heshi', '他在山裡插了幾根釘子，把仙脈釘在地上，天門才拉不走。只是這二十年，那些釘子鬆了。']
          : ['heshi', '他走之前在山裡做了些安排，把仙脈留在地上。只是過了二十年，那些安排撐得有點吃力了。'],
      ['heshi', '仙盟和玄冥宗也在等這一天。天門開著的時候，井才封得死，也才開得透，所以他們的約才會訂在臘月初八。'],
      ['heshi', '這一回我不急著問誰想走。我只想先吃一頓飯，看看守這口井的是什麼樣的人。'],
    ];
    if (d) L.push(['heshi', '把你們店裡最拿得出手的東西端上來吧。', [
      C(`端上「${d.name}」`, () => { Saga.serve(d); Saga.set('stEnvoy', 'pass'); G.rep += 60;
        return [['narr', '鶴使吃得很慢，連一粒米都沒有剩下。'], ['heshi', '火候是凡人的火候，食材也是凡間的食材。'], ['heshi', '可是做這道菜的人，一直在想吃的人吃不吃得慣。……過了二十年，這一點還是沒有變。'],
          ['heshi', '臘月初八，天門會開在你們的屋頂上。到時候我再來問你一句話。'], ['narr', '一眨眼，位子上已經沒有人了，桌上只留下一根白色的羽毛。（名聲 +60）']]; }),
      C('「小店只有家常菜。」', () => { Saga.set('stEnvoy', 'talk');
        return [['heshi', '家常菜也是菜。可惜今天晚上灶已經冷了。'], ['heshi', '過幾天我再來。'], ['narr', '一眨眼，位子上已經沒有人了。']]; }),
    ]]);
    else { Saga.set('stEnvoy', 'talk'); L.push(['heshi', '……今天晚上的灶上，沒有拿得出手的東西啊。'], ['heshi', '沒關係。過幾天我再來。'], ['narr', '一眨眼，位子上已經沒有人了。（要是當時做得出一道四星以上的菜就好了……）']); }
    return L;
  },

  // ---------- 臘月初八：四條線匯在一起 ----------
  finaleLines() {
    const f = Saga.f, n = Saga.nails(), tx = f('sxTX') || 0, tm = f('sxTM') || 0;
    const L = [
      ['narr', '臘月初八。天還沒有亮，整個桃溪鎮就被照醒了。'],
      ['narr', '客棧屋頂的上方，夜空裂開了一道淡金色的口子，像是有人從裡面把天幕掀起了一角。地窖裡的井水嗡嗡作響。'],
    ];
    if (f('stStart')) L.push(['narr', '那道你們看了大半年的裂痕終於全部打開了。那就是天門。地窖的井水跟著往上湧，像是被那道門吸著。']);
    L.push(['narr', '門板還沒有卸下來，門外已經站滿了人。左邊的人全穿白衣，右邊的人全穿玄紅色的衣服，中間隔著雲來客棧的門檻。']);
    L.push(['wei', f('sxXian1') ? '掌櫃，二十年的期限到了。' : '我是太清仙盟的執律使，衛清商。掌櫃，二十年的期限到了，你腳下這口井今天必須封起來。']);
    L.push(['yin', f('sxMo1') ? '掌櫃，我也到了。' : '我是玄冥宗的殷照夜。掌櫃，二十年的期限到了，你腳下這口井今天必須打開。']);
    L.push(['wei', '照當年的約定，雲來子今天應該帶著他的辦法回來。可是他沒有回來。']);
    L.push(['yin', '界碑上寫得很清楚。他沒有回來，這口井要交給誰，就由現在的掌櫃決定。']);
    if (n >= SAGA_NAILS.length) L.push(['narr', '地窖裡的井水漲到了井口，卻一滴也沒有溢出來。六根鎮脈釘都已經插緊，仙脈的氣流得又穩又慢。']);
    else if (n >= 1) L.push(['narr', `地窖裡的井水一下子漲起來，一下子又落下去。鎮脈釘只插緊了 ${n} 根，仙脈的氣還在別的地方漏。`]);
    else L.push(['narr', '地窖裡的井水劇烈地翻湧。六根鎮脈釘沒有一根插緊，整條仙脈都在發抖。']);
    if (f('stEnvoy')) L.push(['narr', '屋脊上不知道什麼時候多了一個白衣人。他手裡捏著一根羽毛，像是在等一齣戲開場。']);
    if (f('sgWard')) L.push(['narr', '門楣上「客似雲來」四個字一筆一筆地亮了起來。光並不刺眼，像灶膛裡的火。兩邊的人都往後退了半步。']);
    else L.push(['narr', '門楣上的舊匾額一點動靜也沒有。客棧的人氣還不夠，老匾額裡的護陣根本喚不醒。']);
    const third = Saga.thirdWay();
    // v139：兩邊的信任決定能選哪幾個（Saga.canChoose）；不能選的照樣列出來，按鈕上寫為什麼。三個都不能選，才有第四個選項
    const off = (o, why) => { o.off = why; return o; };
    const low = (x, m) => x && m ? '兩邊都還不夠信任你' : x ? '仙盟還不夠信任你' : '玄冥宗還不夠信任你';
    const opts = [
      Saga.canChoose('xian') ? C('「請仙盟封脈。」', () => Saga.choose('xian')) : off(C('「請仙盟封脈。」', null), '仙盟還不夠信任你'),
      Saga.canChoose('mo') ? C('「讓玄冥宗開脈。」', () => Saga.choose('mo')) : off(C('「讓玄冥宗開脈。」', null), '玄冥宗還不夠信任你'),
    ];
    if (third) opts.push(Saga.canChoose('ren') ? C('「這口井誰都不用讓。你們先進來吃飯。」', () => Saga.choose('ren'))
      : off(C('「這口井誰都不用讓。你們先進來吃飯。」', null), low(Saga.tx() < SAGA_TRUST_REN, Saga.tm() < SAGA_TRUST_REN)));
    const wait = Saga.canChoose('wait');
    if (wait) { const o = C('「我……沒辦法做出這個抉擇。」', () => Saga.choose('wait')); o.wait = true; opts.push(o); }
    const say = third ? '所有人都在等你開口。' : '所有人都在等你開口。（老匾額沒起反應，仙脈也還不穩，客棧現在還扛不起第三條路。）';
    if (wait) L.push(['narr', say], ['player', SAGA_WAIT_THINK, opts]);
    else L.push(['narr', say, opts]);
    return L;
  },
  choose(k) {
    const f = Saga.f, n = Saga.nails(), tx = f('sxTX') || 0, tm = f('sxTM') || 0;
    Saga.set('sxChoice', k);
    try { localStorage.setItem(SAGA_KEY, k); } catch (e) { Dbg.err(e); }
    if (typeof Journal !== 'undefined' && Journal.add) Journal.add('✦', `臘月初八的抉擇：${{ xian: '請仙盟封脈', mo: '讓玄冥宗開脈', ren: '續雲來之約', wait: '沒能做出抉擇' }[k]}`);
    const L = [];
    if (k === 'xian') {
      G.rep += 250; G.potions.elixir = (G.potions.elixir || 0) + 3; G.money += 2000;
      L.push(['wei', '……多謝掌櫃成全。'],
        ['narr', '穿白衣的人一個接一個走進地窖。四十九道符落在井口，井水一寸一寸地沉了下去，最後只剩下井底一小灘清水。'],
        n >= SAGA_NAILS.length ? ['wei', '六根釘子都在，所以我替你留了一條縫，井不會一夜就乾。可是仙脈的氣會一年比一年少。我能做的只有這麼多。'] : ['wei', '釘子不齊，我只能把它封死。桃溪以後……就是一座普通的鎮子了。抱歉。'],
        ['yin', tm >= 1 ? '……掌櫃，那天的菜很好吃。可惜以後歸墟的人吃不到了。' : '好，好得很。這筆帳，歸墟的人會一直記著。'],
        ['narr', '穿玄紅衣服的人像退潮一樣，很快就走光了。殷照夜走在最後面，沒有回頭。'],
        ['wei', '盟裡的謝禮晚一點會送到。……掌櫃，這間客棧以後就只是一間客棧了。'],
        ['narr', '【主線「仙魔之約」——太清封脈】名聲 +250、2000 文、九轉還魂丹 ×3。']);
    } else if (k === 'mo') {
      G.rep += 120; G.stone += 40; if (typeof Soul !== 'undefined') Soul.give(300); else G.po = (G.po || 0) + 300;
      for (const id of U.shuffle(State.rareIds().filter(x => !INGREDIENTS[x].xian)).slice(0, 4)) G.stock[id] = (G.stock[id] || 0) + 2;
      L.push(['yin', '……掌櫃，你今天這句話，歸墟的人會記三百年。'],
        ['narr', '穿玄紅衣服的人走進了地窖。井口的舊封條一張一張燒成了灰，井水轟的一聲漲了起來，變成一條看不見的河，往西北方流過去。'],
        n >= SAGA_NAILS.length ? ['yin', '六根釘子都在，水流得很穩。山裡的妖物會一年比一年多，只是不會一下子衝下山。我會留一隊人在鎮外，守到明年開春。'] : ['yin', '釘子不齊，水流得太急了……山裡的妖物會多出很多。晚上記得把門關好。'],
        ['wei', tx >= 1 ? '掌櫃。……我還是會回來喝茶。只是下一次，我得帶著劍來。' : '掌櫃，你今天放出去的東西，以後要拿命來還。'],
        ['narr', '穿白衣的人御劍離開了。衛清商走在最後面，在門檻外站了一會兒才走。'],
        ['yin', '後院那塊地，明年不管種什麼都會長得很好。這算是歸墟的一點心意。'],
        ['narr', `【主線「仙魔之約」——玄冥開脈】名聲 +120、石材 +40、魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(300) : 300}、珍稀食材數種。`]);
    } else if (k === 'wait') {
      // v139：兩邊都不夠信任少掌櫃，少掌櫃做不出抉擇（作者 2026-12-18 定的走向）：兩邊回去稟告（仙盟的長老、玄冥宗的宗主），約滿以後要用刀劍解決，少掌櫃攔不住（沒有謝禮，年底是壞結局）
      L.push(['narr', '大堂裡安靜了很久，久到灶上的水都燒乾了。'],
        ['wei', '……既然少掌櫃做不出抉擇，這件事，終究只能用刀劍來解決了。'],
        ['yin', '我也是這麼想的。我這就回去稟告宗主，請宗主定奪。'],
        ['wei', '我也會回山上稟告盟裡的長老。少掌櫃，二十年之約到今天就結束了。往後盟裡要做什麼，你已經攔不住了。'],
        ['yin', '這頓飯，我們就不吃了。'],
        ['narr', '穿白衣的人和穿玄紅衣服的人，一前一後走出了雲來客棧的大門，誰也沒有回頭。'],
        ['narr', '【主線「仙魔之約」——刀劍相向】你沒能做出抉擇，兩邊都沒有留下謝禮。']);
    } else {
      G.rep += 400; G.money += 3000; G.potions.elixir = (G.potions.elixir || 0) + 1; if (typeof Soul !== 'undefined') Soul.give(150); else G.po = (G.po || 0) + 150;
      L.push(['player', '二十年前，我爹雲來子跟兩位的前輩立了約。他說要出去找一個不用封井、也不用開井的辦法。'],
        ['player', '他找到了，仙脈的源頭已經被他鎮住。現在只剩下這口井需要有人守著。我是他的孩子，身上有跟他一樣的靈脈，這個約由我來續。'],
        ['narr', '衛清商和殷照夜同時看向你，又同時抬頭看了門楣上的匾額。'],
        ['player', '那六根鎮脈釘我都插緊了，我的靈脈也已經順了。這口井就交給雲來客棧來壓，由我來守，我有把握守得住。'],
        ['narr', '匾額上的光漫過了門檻，像一鍋湯慢慢滾開。地窖裡的井水不再往天上流，也不再往下沉。它順著舊河道，一半流向桃溪的田，一半流向西北方。'],
        ['yin', '……歸墟那邊有水聲了。聲音很小，可是真的有了。'],
        ['wei', '脈眼沒有封，仙脈也沒有暴走。這不符合盟裡任何一條律令。……不過也沒有違反任何一條。'],
        ['narr', '衛清商把劍收進了鞘裡。殷照夜抬了抬手，她身後的人也把刀放下了。'],
        ['player', '那就進來吧。大家站了一個早上，應該都餓了。不過在雲來客棧，誰先動手誰就去洗碗。'],
        ['narr', '那天早上，穿白衣的和穿紅衣的擠在同一間大堂裡吃陽春麵。他們誰也不看誰，可是誰也沒有先走。'],
        f('stEnvoy') ? ['heshi', '二十年前他不肯跟我走，我想了二十年都沒有想明白。……吃了今天這碗麵，我大概明白了。'] : ['narr', '屋頂上的天門無聲地合了起來，像是有人輕輕把門帶上。'],
        ['narr', `【主線「仙魔之約」——雲來續約】你接下了父親立的約。名聲 +400、3000 文、九轉還魂丹 ×1、魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(150) : 150}。`]);
    }
    if (f('stEnvoy') === 'pass') {
      L.push(['heshi', '掌櫃。你身上也有那條靈脈，照規矩我得問你一句：天門還開著，你要不要跟我走？'],
        // v202：沒能做出抉擇的那一天，兩邊的人都走了，沒有人留下來吃飯
        ...(k === 'wait' ? [['player', '……不走。今天我什麼都沒有做好，可是這間店還在這裡，明天總要有人把門打開。'],
          ['heshi', '當年他也沒有跟我走。你們家的人，都放不下這間店。'], ['narr', '鶴使一步踏上屋脊，走進了那道金色的口子。天門在他身後合了起來，天上落下一場很輕的雪。']]
        : [['player', '我這口鍋還熱著，客人還沒吃飽。'],
          ['heshi', '……跟他說的一個字都不差。'], ['narr', '鶴使大笑著一步踏上屋脊，走進了那道金色的口子。天門在他身後合了起來，天上落下一場很輕的雪。']]));
    } else if (f('stStart')) L.push(['narr', { xian: '井封死了，天門那頭什麼也拉不上去。正午的時候，門合了起來，天上落下一場很輕的雪。', mo: '井開著，仙脈的氣順著舊河道往西北流。天門那頭拉了一陣，到了正午，門合了起來，天上落下一場很輕的雪。' }[k] || '沒有人被接走，仙脈也沒有被拉走。天門在正午合了起來，天上落下一場很輕的雪。']);
    if (Saga.ng()) { Saga.set('stEcho'); L.push(['narr', '雪落下來的時候，你聽見很遠的地方傳來一聲鐘響。'], ['player', '（這一幕……我是不是已經經歷過一次了？）']); }
    Saga.set('sagaFinale');
    return L;
  },
  // 年底叔父的話
  endingLines(MR) {
    const k = Saga.f('sxChoice'), L = [];
    if (Saga.f('sgTruth')) L.push(...FatherNews178.lines());
    if (k === 'xian') L.push(['uncle', '封脈的事，我在回來的路上就感覺到了，腳下的地變安靜了。'], ['uncle', '你爹當年不肯封，是因為他守得住。你把它封起來，是想保護眼前這些人。……換成我站在那裡，大概也會這樣選。']);
    else if (k === 'mo') L.push(['uncle', '回來的路上，我看到西北邊那條乾掉的河又有水了。……是你開的吧。'], ['uncle', '你爹守了一輩子的那口井，你把它打開，讓水流回缺水的地方去了。你的膽子比叔父大多了。往後夜裡山頭不會平靜，叔父會陪著你一起顧。']);
    else if (k === 'ren') L.push(['uncle', '我在鎮口就感覺到了，老匾額裡的護陣已經喚醒了。'], ['uncle', '你爹守了二十年，我也守了二十年，可是我們都只是苦撐著。你是第一個真正把這個約續下去的人。'], ['uncle', '這塊招牌，我可以放心交給你了。']);
    else if (k === 'wait') L.push(['uncle', '臘月初八那一天的事，我在路上就聽說了。'],   // v139：沒能做出抉擇（作者 2026-12-18 定的走向）
      ['player', '叔父，兩邊都不肯信我。到了最後，我連一句話都說不出來。'],
      ['uncle', '你已經盡力了。這件事，本來就不該讓你一個年輕人來扛。']);
    else L.push(['uncle', '仙盟和玄冥宗的人都還在鎮外等著。……這件事，明年我們叔姪兩個得一起扛。']);
    return L;
  },
};

// ---------- 舊三條主線：支線的收集條件（圓滿才算完成）、提示、文字 ----------
for (const id of SAGA_OLD) { const q = QUEST[id]; if (q) { q.kind = 'side'; q.wasMain = true; q.full = () => q.result() === 'best'; if (!q.reward) q.reward = { m1: '林家秘傳菜、名聲', m2: '夥伴、荒山的安寧', m3: '叔父的平安' }[id]; } }
if (typeof SIDE_VEIL !== 'undefined' && typeof MAIN_VEIL !== 'undefined') for (const id of SAGA_OLD) if (MAIN_VEIL[id]) SIDE_VEIL[id] = MAIN_VEIL[id];
if (typeof STORY_SRC !== 'undefined') for (const k in STORY_SRC) if (typeof STORY_SRC[k] === 'string') STORY_SRC[k] = STORY_SRC[k].replace(/主線(「(林家沉冤|古墓夜哭|狐仙舊約)」)/, '支線$1');
for (const id in CHAR_SKILLS) for (const s of CHAR_SKILLS[id].skills || []) {
  const full = typeof s.reqFull === 'string' ? s.reqFull : '';
  if (/林家沉冤|古墓夜哭|狐仙舊約|九娘|玄尾|將軍家書/.test(full)) { s.reqFull = full.replace(/^主線/, '支線'); if (typeof s.reqText === 'string') s.reqText = '完成支線任務獲得'; }
}

// ---------- 四條新主線 ----------
const SAGA_QUESTS = [
  { id: 'x1', kind: 'main', name: '仙魔之約', cast: [],
    teaser: '三月，會有兩位不該坐在同一間屋子裡的客人……',
    // v198（作者決定 77：三月初二那晚少掌櫃還什麼都不知道）：聽過哪一邊的話，才寫哪一邊
    get desc() { const x = QD('sxXian1'), m = QD('sxMo1');
      return (x && m) || QD('sxOffer') ? '太清仙盟想把桃溪底下的仙脈封起來，玄冥宗想把它整個打開。兩邊的人都常來雲來客棧，因為二十年之約還沒到期，在這裡誰也不能先動手。'
        : x ? '白衣的衛清商說，太清仙盟想把桃溪底下的仙脈封起來。紅衣的那位還沒說過她想做什麼。'
          : m ? '紅衣的殷照夜說，玄冥宗想把桃溪底下的仙脈整個打開。白衣的那位還沒說過他想做什麼。'
            : '一個下雨的晚上，一位白衣、一位紅衣的客人同時走進門，差一點就在大堂裡動手。兩個人看到門口的舊匾額，才各自收了手。'; },
    started: () => !!Story.f('sxStart'),
    steps: [
      { text: '白衣與紅衣的客人同一晚上門', done: () => !!Story.f('sxStart') },
      // v139：miss＝錯過了（劇情已經往下走），任務卡上打叉
      { text: '聽衛清商說仙盟的道理', done: () => !!Story.f('sxXian1'), miss: () => !!Story.f('sxOffer') },
      { text: '聽殷照夜說玄冥宗的道理', done: () => !!Story.f('sxMo1'), miss: () => !!Story.f('sxOffer') },
      // v139：斷劍和殘旗在荒山古墓的兩個地方，分開找（舊存檔的 sxRelic 算兩樣都找到了）；七月初六以後打叉
      { text: '陰森幽林裡的斷劍', done: () => !!(Story.f('sxSword') || Story.f('sxRelic')), miss: () => !!Story.f('sxBrawl') },
      { text: '墓園深處的殘旗', done: () => !!(Story.f('sxBanner') || Story.f('sxRelic')), miss: () => !!Story.f('sxBrawl') },
      { text: '七月初六・大堂裡的刀光', done: () => !!Story.f('sxBrawl') },
      { text: '兩張帖子，與兩個人的私心', done: () => !!(Story.f('sxXian2') && Story.f('sxMo2')), miss: () => !!Story.f('sagaFinale') },
      { text: '臘月初八・抉擇', done: () => !!Story.f('sxChoice'), hint: '那一天能怎麼選，要看兩邊有多信任你' },
    ],
    info: () => Story.f('sxXian1') || Story.f('sxMo1') ? `太清仙盟的信任 ${Saga.tx()}　玄冥宗的信任 ${Saga.tm()}` : '',
    result: () => !Story.f('sagaFinale') ? null : ((Story.f('sxRelic') || (Story.f('sxSword') && Story.f('sxBanner'))) && Story.f('sxXian2') && Story.f('sxMo2')) ? 'best' : (Story.f('sxXian1') && Story.f('sxMo1')) ? 'good' : 'fail',
    endText: {
      best: () => ({ xian: '你聽完了兩邊的話，然後請仙盟封了脈。桃溪往後應該會很平安，也會變得很尋常。每到冬天，衛清商大概都會來討一杯熱茶吧。', mo: '你聽完了兩邊的話，然後讓玄冥宗開了脈。歸墟的枯河有了水聲，桃溪的夜裡，往後恐怕得多守一道門。', ren: Saga.route().kind === 'well' ? '你聽完了兩邊的話，最後誰也沒幫，硬是靠自己把守井的擔子扛了下來。' : '你聽完了兩邊的話，然後誰也沒幫。雲來之約又續了二十年，白衣和紅衣的人在同一間大堂裡吃了一碗麵。', wait: '你聽完了兩邊的話，也找到了當年留下的東西，可是到了臘月初八，兩邊都還不肯讓你作主。二十年之約一滿，剩下的就只能交給刀劍了。' }[Story.f('sxChoice')] || ''),
      good: () => ({ xian: '脈封了。你始終沒弄清楚，那位紅衣客人最後回頭時想說什麼。', mo: '脈開了。你始終沒弄清楚，那位白衣客人在門檻外站著時在想什麼。', ren: '約續上了，雖然兩邊的心事你只聽了一半。', wait: '你沒能做出抉擇。白衣和紅衣的人各自回去稟告了，二十年之約就這樣到了頭。' }[Story.f('sxChoice')] || ''),
      fail: () => Story.f('sxChoice') === 'wait' ? '那一天，你什麼也沒能決定。兩邊的人走的時候，都沒有再看客棧一眼。' : '那一天，你替一件自己並不明白的事做了決定。兩邊的人走的時候，都沒有再看客棧一眼。',
    } },
  { id: 'x2', kind: 'main', name: '仙脈暴走', cast: ['miao'],
    teaser: '二月，井水的味道好像變了……',
    desc: '井水變澀，剛種下的菜一個晚上就黑了根。青苗說，塞住仙脈的塞子鬆了，仙脈的氣正從地底下漏出去。',
    started: () => !!Story.f('svStart'),
    // v52：鎮脈釘第一根之後順序不拘；都插緊的隔天早上靈脈恢復（svVein）
    // v133：裂隙那一步移到「四個名字」後面（打倒熔岩石魔以後才遇得到），舊存檔的步驟編號在 Saga52.migrate 換過
    // v166（作者 2026-12-20）：四根改成六根，多了「陰墓」（第 5 步）、「瑤池」（第 9 步），舊存檔的步驟編號在 Saga52.migrate 換過；
    //   四根時就已經恢復靈脈的舊存檔，這兩步不列出來
    steps: [
      { text: '井水變澀，剛種下的菜黑了根', done: () => !!Story.f('svStart') },
      { text: '客人說起後山礦坑的傳聞', done: () => !!(Story.f('svRumor') || Story.boss('lavagolem')) },
      { text: '鎮脈釘「地火」歸位', done: () => Story.boss('lavagolem') },
      { text: '石柱背面的六個名字', done: () => !!Story.f('svFour') },
      // 2026-12-17：裂隙改到打倒熔岩石魔以後；不擋下一步，遇到了才列出來
      { text: '礦坑岩壁上的裂隙', done: () => !!Story.f('svCrack'), show: () => !!Story.f('svCrack') },
      { text: '鎮脈釘「陰墓」歸位', done: () => Story.boss('zombieking'), show: () => !Story.f('svVein') || Story.boss('zombieking') },
      { text: '鎮脈釘「青丘」歸位', done: () => Story.boss('blackfox') },
      { text: '鎮脈釘「劍心」歸位', done: () => Story.boss('swordsoul') },
      { text: '鎮脈釘「摘星」歸位', done: () => Story.boss('skywolf') },
      { text: '鎮脈釘「瑤池」歸位', done: () => Story.boss('xiadragon'), show: () => !Story.f('svVein') || Story.boss('xiadragon') },
      { text: '仙脈穩住，靈脈恢復', done: () => !!Story.f('svVein') },
    ],
    result: () => Saga.vein() ? 'best' : !Story.f('sagaFinale') ? null : Saga.nails() >= 3 ? 'good' : 'fail',   // v166：六根插緊一半以上算穩住大半
    endText: {
      best: '六根鎮脈釘都插緊了。井水清了，老桃樹在臘月裡開了一枝花。',
      good: '地脈穩住了大半。井水還有一點澀，青苗說，再養幾年就好了。',
      fail: '仙脈的氣還在漏。後院的老桃樹，這個冬天一片葉子也沒留住。',
    } },
  { id: 'x3', kind: 'main', name: '雲來舊事', cast: [],
    teaser: '一月，打掃時也許該看看高一點的地方。',
    desc: '「客似雲來」的舊匾額背後刻著字，地窖裡有一道打不開的石門。叔父出遠門，真的只是去見一位故人嗎？',
    started: () => !!Story.f('sgSign'),
    steps: [
      { text: '匾額背後的字', done: () => !!Story.f('sgSign') },
      { text: '摸著櫃檯刻痕的老人', done: () => !!Story.f('sgElder') },
      { text: '地窖的石門與雲來子的手札', done: () => !!Story.f('sgCellar') },
      { text: '桃溪河畔的界碑', done: () => !!Story.f('sgStele') },
      { text: '叔父信裡沒寫完的話', done: () => !!Story.f('sgTruth') },
      { text: '老匾額顯靈的那一夜', done: () => !!Story.f('sgWard') },
    ],
    result: () => !Story.f('sagaFinale') ? null : (Story.f('sgWard') && Story.f('sgTruth')) ? 'best' : Story.f('sgTruth') ? 'good' : 'fail',
    endText: {
      best: '你知道了父親是誰，也聽見了他的聲音。雲來客棧的燈，從此由你來守。',
      good: '你知道了這間客棧為什麼蓋在這裡，也知道了父親是誰。只是那塊匾額還在等更多的客人。',
      fail: '匾額背後的字，你只讀懂了一半。',
    } },
  { id: 'x4', kind: 'main', name: '天門將開', cast: [],
    teaser: '五月的某個夜裡，抬頭看看天。',
    get desc() { return '夜空裡多了一道淡金色的裂痕，正好掛在雲來客棧的屋頂上，一天比一天寬。' + (QD('stSky', 'stRecord') ? '地底下的仙脈，好像也被它往上拉。' : ''); },
    started: () => !!Story.f('stStart'),
    steps: [
      { text: '夜空裡的裂痕', done: () => !!Story.f('stStart') },
      { text: '水晶裡映出的另一片天', done: () => !!Story.f('stSky'), miss: () => !!Story.f('stRecord') },
      { text: '縣志：桃溪三日無晝', done: () => !!Story.f('stRecord') },
      { text: '不請自來的接引使', done: () => !!Story.f('stEnvoy'), miss: () => !!Story.f('sagaFinale') },
      { text: '臘月初八・天門開', done: () => !!Story.f('sagaFinale') },
      { text: '（二周目起）雪裡的鐘聲', done: () => !!Story.f('stEcho'), show: () => Saga.ng() || !!Story.f('stEcho') },
    ],
    result: () => !Story.f('sagaFinale') ? null : (Story.f('stEnvoy') === 'pass' && Story.f('stSky')) ? 'best' : (Story.f('stRecord') && Story.f('stEnvoy')) ? 'good' : 'fail',
    endText: {
      best: '接引使問了和二十年前一樣的話，也聽到了和二十年前一樣的回答。',
      good: '天門開了又合。接引使吃過你們的飯，卻沒有開口問那句話。',
      fail: '天門開了又合，像一場沒人看懂的煙火。',
    } },
];
QUESTS.unshift(...SAGA_QUESTS);
SAGA_QUESTS.forEach(q => { QUEST[q.id] = q; });

// v161（作者 2026-12-20）：季節照遊戲的分法（1～3 月春、4～6 夏、7～9 秋、10～12 冬）對過一次：七月初六的刀光是秋天、十月初八的帖子是冬天、五月初八的裂痕是夏天
if (typeof MAIN_VEIL !== 'undefined') Object.assign(MAIN_VEIL, {
  x1: ['春天，會有兩位水火不容的客人。', '白衣的那位，夜裡會獨自坐著。', '紅衣的那位，夜裡也會獨自坐著。', '兩邊的話都聽過之後，去荒山古墓的林子裡走走。', '荒山古墓的墓園深處，好像也留著當年的東西。', '天氣熱，兩邊的火氣也大。這陣子多留意大堂。', '約滿的日子近了，他們會再來找你。到時候，夜裡再陪他們坐一次。', '臘月初八。'],
  x2: ['井水的味道變了。', '過幾天，聽聽店裡客人的閒話。', '後山礦坑的最底下，熔岩深淵。', '回客棧睡一晚。', '礦坑的岩壁上，好像還有東西在漏。', '荒山古墓的最深處，將軍墳堂。', '狐仙古林最裡面的祭壇。', '孤峰劍冢的上面，劍心崖。', '摘星這個地方，也許店裡的客人聽說過。', '瑤池在哪裡，也許哪天會有人說起。', '六根都插緊之後，好好睡一覺。'],   // v166：多了陰墓、瑤池
  x3: ['櫃檯上方那塊匾，很久沒人擦了。', '送豆腐的秦老，每個月會來一趟。', '鑰匙在出遠門的人手上，等信。', '手札裡提到河邊的一塊石頭。', '秋天的信，會比春天的長。', '店要夠大、名聲要夠響，老匾額裡的護陣才會甦醒。'],
  x4: ['剛入夏，夜裡的天色就不太對。', '會發亮的石頭照得出天上的東西，在礦坑深處，或古林的溪谷。', '入秋，翻翻舊書。', '名聲夠響，或冬天夠深，自然有人來。', '臘月初八。', '……鐘聲？'],
});

// ---------- 固定日子的劇情 ----------
STORY_DAYS.push(
  // —— 雲來舊事 ——
  { id: 'sg_sign', day: SD(1, 6),
    lines: () => [
      ['narr', `${State.dateStr()}。開門前，你搬來梯子，想把門楣上那塊「客似雲來」的舊匾額擦一擦。`],
      ['narr', '匾額比看起來重得多。你把它掀開一角，背面的積灰撲了你一臉。'],
      ['narr', '灰底下有字，是用手指一筆一筆刻進木頭裡的。'],
      ['narr', '「雲來子在此立陣。只要燈還亮著，門還開著，客人還肯上門，這座護陣就不會破。」'],
      ['lian', '少掌櫃？你在上面發什麼呆呀……咦，這後面有字？'],
      ['lian', '阿蓮來了這麼多年，都不知道這件事。雲伯每年臘月都自己擦這塊匾，從來不讓別人碰。'],
      ['player', '（雲來子是誰？他立下的護陣，又是用來鎮住什麼的？）'],
      ['narr', '你把匾額掛回去。下梯子的時候，腳下的石板傳來很輕的一聲水響。你想起來，地窖裡有一道你從來沒打開過的石門。'],
    ], now: () => Story.set('sgSign') },
  { id: 'sg_cellar', day: SD(4, 2), cond: () => !!Story.f('sgElder'),
    lines: () => [
      ['narr', '叔父又捎來一封信，是另外託人送來的，信封比平常厚了不少。你把信紙抖開，一把青銅鑰匙掉在櫃檯上。'],
      ['uncle', '「如果你已經見過秦老，那麼這把鑰匙也該交給你了。地窖的石門，你自己去開吧。」'],
      ['narr', '石門後面沒有酒，也沒有醬缸，只有一口井。'],
      ['narr', '井欄是用整塊青石鑿出來的，水面離井口不到一尺，平得像鏡子。可是你站在井邊，腳底能感覺到底下有東西一下一下地往上頂。'],
      ['narr', '你的手心跟著燙了起來，頭也有一點暈。你往後退了一步，才覺得好一些。'],
      ['narr', '井邊的石龕裡，放著一卷用油布包好的手札。'],
      ['narr', '「這口井是桃溪仙脈的脈眼。把它封起來，這一帶的土地會慢慢死掉。放著不管，妖和魔都會被它引過來，住在這裡的人會先遭殃。」'],
      ['narr', '「我還想不出兩全的辦法，只能先用這間客棧壓住它。灶裡有火，門口有人進出，仙脈的氣每天就會散掉一點，不會越積越多。」'],
      ['narr', '「我和仙盟、玄冥宗約好了二十年。這二十年裡，客棧的燈不滅、門不關，兩家都不能靠近這口井。我會趁這段時間出去找真正的辦法。」'],
      ['narr', '「約定刻在溪邊的界碑上。以後看到這卷手札的人如果不相信，可以去看。——雲來子」'],
      ['player', '（原來這間客棧不是蓋在井的旁邊，它本身就是井蓋。）'],
    ], now: () => { Story.set('sgCellar'); Story.set('sgCellarDay', G.day); } },   // v138：河畔界碑隔天以後才找得到
  { id: 'sg_truth', day: SD(8, 2), eve: true, cond: () => !!Story.f('sgStele'),
    lines: () => [
      ['narr', '收拾櫃檯的時候，你又拿起叔父八月初一寄來的那封厚信封，對著燈火一照，才發現封底壓著暗蠟，裡頭還藏著一張摺得很小的信紙。看來他是怕信在路上被外人看到。'],
      ['uncle', '「{P}，溪邊的界碑你大概已經看過了。有些事情，叔父本來該早點告訴你的。」'],
      ['uncle', '「我想你也猜到了……雲來子是我的大哥，也是你的親生父親。他離開的那一年，你還不會走路。」'],
      ['player', '（襁褓裡的孩子。秦老那天晚上說的，原來就是我。）'],
      ['uncle', '「大哥生下來身上就帶著一條跟這口井相通的靈脈，所以只有他壓得住脈眼。他走之前，把自己一半的靈脈留在那塊匾額裡，替他守著這口井。」'],
      ['uncle', '「那六根鎮脈釘，也是他二十年前親手插的。你要是見過刻著『雲來客棧掌櫃立』的石柱，那就是他的字。」'],
      ['uncle', '「剛開始那幾年，他每年都託人帶一封信回來，信裡只問你長高了沒有，還交代我要好好照顧你，別等他回來。可到了八年前，他就突然斷了消息。」'],
      ['uncle', '「今年年初，食仙的徒弟季冬告訴我，他在西邊的雪山裡見到了大哥。我這趟出門就是去找他，現在人已經見到了。」'],
      ['uncle', '「他找到辦法了。可是那個辦法需要有人一直守在仙脈的源頭，所以這些年他一步也走不開。」'],
      ['uncle', '「碑上的日子就是今年臘月初八。約一到期，仙盟和玄冥宗都會回來爭這口井，大哥又趕不回去，到時候還是得由你來面對。」'],
      ['uncle', '「你身上流著跟他一樣的血，也有這股靈脈。我嘴上說要你名揚四方，其實走的時候只盼著你別把本錢賠光。」'],
      ['uncle', '「可現在我盼的不只這樣了。我希望你把雲來客棧越做越興旺。」'],
      ['narr', '信的最後一行，墨跡被水暈開了一點：「你爹要我帶句話給你：他沒能陪著你長大，可你現在這副當家的模樣，夠讓他放心，也夠讓他驕傲了。」'],
      ['player', '（爹這個字，我從小到大沒有對誰叫過。）'],
    ], now: () => { Story.set('sgTruth'); Story.set('sgTruthDay', G.day); } },   // v138：匾額顯靈不會在同一個早上接著演
  // v53：十二月初八的抉擇做完以後就不會再亮（不然「雲來舊事」年底會在「匾額沒亮」走完之後才算圓滿）
  // v175（作者 2026-12-21）：要聽到父親的聲音，客棧得先升到五級（原本是三級加名聲 1500）
  { id: 'sg_ward', eve: true, cond: () => !!Story.f('sgTruth') && Story.dayAfter('sgTruthDay') && G.innLevel >= 5 && !Story.f('sagaFinale') && !Story.f('sxChoice'),
    lines: () => [
      ['narr', '打烊以後，最後一桌客人很晚才走。你把他們送到門口，轉身正要關門——'],
      ['narr', '門楣上「客似雲來」四個字正透著暖黃的光。燈籠早就熄了，是字自己在發光，像灶膛裡還沒燒完的火。'],
      ['narr', '你伸手去摸，匾額是溫的。'],
      ['narr', '你聽見一個很輕的聲音。你分不清它是從匾額裡傳來的，還是從地窖的井裡傳來的。'],
      ['narr', '「……今天來了幾桌客人？」'],
      ['player', '……來了很多。位子不夠坐，還有人站著吃。'],
      ['narr', '「那就好……{P}。」'],
      ['player', '（這個聲音我明明沒有聽過，卻覺得很熟。）'],
      ['player', '……爹？'],
      ['narr', '「……嗯。你長得比我想的還高。」'],
      // v166（作者 2026-12-20 改稿）：爹這八年在源頭用自己的靈脈壓著仙脈，所以離不開；仙脈靠少掌櫃的靈脈加上客人帶來的靈氣就穩得住，要少掌櫃別走他的老路
      ['narr', '「這八年，我一直在源頭用自己的靈脈壓著仙脈，所以一步也離不開，只能借這塊匾額回來看你一眼。」'],
      ['narr', '「這些年辛苦你叔父了。這盞燈和這口井，以後就交給你。」'],
      ['player', '好。燈我不會讓它滅，門我也不會關。'],
      ['narr', '「{P}，這條仙脈只要有你的靈脈引著，再加上客人一直上門帶來的靈氣，就不會輕易暴走。」'],
      ['narr', '「所以你可別走爹的老路，拿自己的一輩子去守這口井啊。」'],
      ['narr', '光慢慢暗了下去，可是你知道它還在。整條街的風吹到客棧門口，都繞了一下才過去。'],
      ['narr', '【主線・雲來舊事】你聽見了父親的聲音。（名聲 +100）'],
    ], now: () => { Story.set('sgWard'); G.rep += 100; } },
  // —— 仙脈暴走（v52：傳聞、鎮脈釘（v166 起六根）、靈脈恢復的劇情在 v52saga.js） ——
  { id: 'sv_start', day: SD(2, 2), cond: () => !!G.companions.miao,
    lines: () => [
      ['narr', `${State.dateStr()}。阿蓮舀了一瓢井水嚐了一口，皺起了眉頭。`],
      ['lian', '少掌櫃，井水有點澀。剛剛熬的湯，味道也不太對。'],
      ['narr', '後院裡，青苗蹲在田邊。昨天才下種的菜一個晚上長了半尺，她拔起一棵來看，根卻是黑的。'],
      ['miao', '少掌櫃……地底下的仙脈在往外漏了，還漏得特別急！'],
      ['miao', '我睡了三百年，一直聽得見仙脈流過去的聲音，嘩啦嘩啦的，像一條小河。可是現在它像沖破了堤的水，到處亂竄。'],
      ...(Story.boss('lavagolem') ? [   // v202：第二輪起，二月以前就可能打倒石魔（那時候還沒演插回釘子的那一段）
        ['miao', '好像是塞住仙脈的「塞子」鬆掉了，而且不只一個。離我們最近的那一個熱熱的，在後山很深的地方。它本來漏得最兇，前陣子忽然就不漏了。'],
        ['player', '（後山很深的地方……打倒石魔那天，熔岩深淵最裡面有一根歪掉的石柱，那時看它一直往外冒青氣，大夥兒就合力把它推正了。難道那就是塞子？）'],
      ] : [['miao', '好像是塞住仙脈的「塞子」鬆掉了。我只聽得出離我們最近的那一個，它熱熱的，在後山很深的地方。']]),
      ['player', Story.boss('lavagolem') ? '那別的塞子呢？如果一直這樣漏下去，會怎麼樣？' : '如果一直這樣漏下去，會怎麼樣？'],
      ['miao', '田裡會種不出菜，漏出去的靈氣還會把山裡的妖物越引越多，牠們早晚會跑下山來。'],
      ['miao', '對了，少掌櫃，你這幾天是不是常常頭暈，手心也燙燙的？'],
      ['player', '咦，妳怎麼知道？我還以為只是這幾天沒睡好而已。'],
      ['miao', '你身上有一條跟那口井連在一起的靈脈呀。外頭漏出來的仙脈之氣把你的靈脈沖亂了，要是仙脈不穩下來，你的靈脈就順不回去。'],
      ['player', '（我身上怎麼會有那種東西？）'],
      ...(Story.boss('lavagolem') ? [['miao', '別的塞子在哪裡，我現在還聽不出來。讓我再仔細聽一個晚上。'], ['player', '好。妳聽到了，就馬上告訴我。']]
        : [['miao', '那個塞子在很深很深的地方，我一個人下不去。你們晚上要是往後山礦坑走，多留意地底下的動靜。'], ['player', '好，下回往後山礦坑走，我會多留意。']]),
    ], now: () => Story.set('svStart') },
  // 十一月初三的養脈事件 sv_ritual 已刪除。主線在鎮脈釘都插緊時就完成了，這場會再宣布一次仙脈恢復，還多給一次名聲。
  // —— 仙魔之約 ——
  // 2026-12-17：這一晚兩個人還沒報上名字，說話的人寫成「白衣的客人」「紅衣的客人」（wei0、yin0）；少掌櫃只聽過說書裡的仙盟和魔教
  { id: 'sx_start', day: SD(3, 2), eve: true,   // v155：快打烊時上門，打烊後演（story-09 的 v155eve）
    lines: () => [
      ['narr', `${G.day === SD(3, 2) ? '三月初二，' : ''}傍晚下起了雨。快要打烊的時候，門口同時進來了兩位客人。`],
      ['narr', '左邊那位穿著一身白衣，腰上掛著長劍，衣角連一滴雨都沒有沾到。右邊那位穿著火紅的衣服，撐著一把黑傘，傘上的雨水一落地就不見了。'],
      ['narr', '兩個人在門檻上互看了一眼。大堂裡的燭火全都矮了一截。'],
      ['wei0', '……玄冥宗的人居然也敢進桃溪。'],
      ['yin0', '太清仙盟管天管地，現在連別人吃飯也要管嗎？'],
      ['narr', '白衣人的手按在了劍柄上，紅衣人的傘尖也點在了地上。'],
      ['player', '（太清仙盟……玄冥宗？那不就是說書先生嘴裡的仙盟和魔教？怎麼會跑到我們這間小店來？）'],
      ['player', '兩、兩位客官，小店有個規矩，進了這道門就是客人。要吃飯的話裡面請，要動手的話……外面雨很大。'],
      ['narr', '門楣上那塊舊匾額不知道為什麼「喀」地響了一聲。'],
      ['narr', '兩個人同時抬頭看了匾額一眼，臉色都變了。白衣人鬆開了劍柄，紅衣人也收起了傘。'],
      ['wei0', '……雲來之約還在。是我失禮了。請給我一碗素麵。'],
      ['yin0', '給我一壺酒，要最烈的。'],
      ['narr', '那天晚上，他們一個坐在最東邊，一個坐在最西邊，誰也沒有再說話。臨走的時候，白衣人先開了口。'],
      ['wei0', '掌櫃，三天後的晚上，我再來打擾。'],
      ['yin0', '那我晚他三天再來。省得我們兩個又在你店裡大眼瞪小眼。'],
      ['narr', '兩個人一前一後走進了雨裡。你站在門口，抬頭看著那塊匾額，看了很久。'],
      Story.f('sgSign') ? ['player', '（雲來之約……匾額背後刻的，就是雲來子這個名字。他們一看到匾額就停手，到底跟我們客棧有什麼關係？）']
        : ['player', '（雲來之約？他們一看到匾額就停手，這塊匾到底有什麼來頭？）'],
    ], now: () => { Story.set('sxStart'); Saga.set('sxDay', G.day); } },
  // v156（2026-12-19 使用者要求）：中午營業時的事，改成打烊後回想（回想的那幾句畫面褪色、大堂坐滿客人，見 ui-06 的演出表）
  { id: 'sx_brawl', day: SD(7, 6), eve: true, cond: () => !!Story.f('sxStart'),
    lines: () => [
      ['narr', `${G.day === SD(7, 6) ? '七月初六，' : ''}打烊以後，你蹲在門口撿碗盤的碎片，想起了中午那一場。`],
      ['narr', '中午生意正忙的時候，靠門的兩桌客人忽然同時掀了桌子。'],
      ['narr', '一邊是三個穿白衣的年輕人，另一邊是兩個穿紅衣的少年。碗盤碎了一地。'],
      ['narr', '「你們這些魔教的人，也配跟我們坐在同一間屋子裡！」「{你}師兄去年在歸墟殺了我爹，今天就在這裡算清楚！」'],
      ['narr', '劍拔出了一半，刀也拔出了一半。滿屋子的客人都縮到了牆角。'],
      ['narr', '你把抹布往肩上一搭，走到了兩桌的中間。', [
        C('「在雲來客棧，誰先動手，誰洗碗。」', () => { Story.set('sxBrawl', 'both'); G.rep += 80; G.buffs.push({ kind: 'guests', v: 0.06, until: G.day + 20 });
          return [['narr', '大堂安靜了一下。接著不知道是哪一桌的老客人先笑出了聲音。'], ['narr', '半個時辰以後，五個修行人在後院的水井邊挽起袖子，蹲成一排洗碗。穿白衣的嫌穿紅衣的洗不乾淨，穿紅衣的嫌穿白衣的手腳太慢。'],
            ...(Here202.in('lian') ? [['lian', '少掌櫃……他們把碗洗得比阿蓮洗的還亮呢。']] : []), ['narr', '這件事很快就傳遍了桃溪鎮。大家都說：「在雲來客棧，就算是神仙打架也得先洗碗。」（名聲 +80，接下來二十天客人變多）']]; }),
        // v139：請一邊先走，另一邊的信任會掉
        C('請玄冥宗的少年先離開', () => { Story.set('sxBrawl', 'xian'); G.rep += 30;
          return [['narr', '紅衣少年咬著牙把刀收了起來。他臨走前在門檻上啐了一口，說：「這算什麼中立的地方。」'], ['narr', '穿白衣的年輕人向你拱手道謝，還留下一錠銀子賠碗盤。'], ['narr', `（仙盟記下了這份人情，玄冥宗也記下了這筆帳。${Saga.trust(1, -1)}、名聲 +30）`]]; }),
        C('請仙盟的弟子先離開', () => { Story.set('sxBrawl', 'mo'); G.rep += 30;
          return [['narr', '穿白衣的年輕人臉色鐵青地說：「掌櫃的，你知道你護著的是什麼人嗎？」不過他們還是走了。'], ['narr', '紅衣少年愣了很久。他把身上所有的銅板都掏出來放在桌上，發現不夠賠，又把刀鞘上的玉扣解了下來。'], ['narr', `（玄冥宗記下了這份人情，仙盟也記下了這筆帳。${Saga.trust(-1, 1)}、名聲 +30）`]]; }),
      ]],
    ] },
  { id: 'sx_offer', day: SD(10, 8), cond: () => !!Story.f('sxStart'),
    lines: () => [
      ['narr', '十月初八的清早，櫃檯上並排放著兩張帖子。沒有人看見是誰送來的。'],
      ['narr', '白色的那一張，字寫得像刻的一樣端正：「臘月初八是二十年之約期滿的日子。太清仙盟想在貴店的地窖布陣封脈。事成之後，會送上靈丹三枚、白銀二千，並且保證桃溪二十年沒有妖禍。」'],
      ['narr', '紅色的那一張，墨裡摻了硃砂：「臘月初八是二十年之約期滿的日子。玄冥宗想在貴店的地窖破脈放流。事成之後，會送上魂魄三百、良石四十，還有歸墟出產的奇珍。」'],
      ['mo', '掌櫃……這兩張帖子在下讀了三遍。兩張寫的是同一天，要的也是同一口井。'],
      ['lian', '少掌櫃，他們是不是要拆我們的地窖？'],
      ['player', '（一邊要封，一邊要開。兩邊都把價錢開好了，卻沒有人問過守井的人怎麼想。）'],
      ['player', '（今天打烊以後，白衣和紅衣的那兩位大概又會來吧。）'],   // v155：原本寫「傍晚的時候，兩位客人又各自出現在大堂兩頭」，早上演完又回到白天；他們晚上的卡片（wei2、yin2）照舊
    ].filter(l => (l[0] !== 'mo' && l[0] !== 'lian') || Here202.in(l[0])), now: () => Story.set('sxOffer') },
  // —— 天門將開 ——
  { id: 'st_start', day: SD(5, 8), eve: true,   // v155：夜裡爬上屋頂，打烊後演
    lines: () => [
      ['narr', `${G.day === SD(5, 8) ? '五月初八，' : ''}夜裡很悶熱。你爬上屋頂去收晾著的桌布，一抬頭就愣住了。`],
      ['narr', '正上方的夜空裡有一道很細的淡金色的線，像瓷碗上的一道裂紋。星星經過那裡的時候，會微微抖一下。'],
      ...(Here202.in('xuan') ? [['xuan', '少掌櫃也看見了嗎？貧道已經盯著它看了三個晚上。'], ['xuan', '師父的書上畫過這個東西，叫做「天門裂」。書上說它二十年開一次，開的時候……後面的書頁被蟲蛀掉了，看不清楚。']]
        : Here202.in('mo') ? [['mo', '掌櫃也看見了嗎？在下原本以為是自己眼花。'], ['mo', '古書上把它叫做「天門裂」，二十年才出現一次。至於它打開以後會怎麼樣，在下得去翻一翻縣志。']]
          : [['player', '（那是什麼？昨天還沒有的。）']]),
      ['narr', '你盯著它看的這一會兒，那道線好像又變長了一點。它的正下方不偏不倚，就是雲來客棧的屋脊。'],
      ...(Here202.in('miao') && Story.f('svStart') ? [['miao', '少掌櫃，地底下的仙脈本來就漏得很急，這幾天還一直往上跑。'], ['miao', '我原本想不通它要跑去哪裡。現在知道了，是那道線在上面拉它。']] : []),
      ['player', '（為什麼偏偏是我們家的屋頂……）'],
      ['narr', '遠處的山裡，有什麼東西朝著那道光長長地叫了一聲。'],
    ], now: () => { Story.set('stStart'); Story.set('stStartDay', G.day); } },   // v138：水晶裡的天隔天以後才看得到
  { id: 'st_record', day: SD(9, 8), cond: () => !!Story.f('stStart'),
    lines: () => [
      ['narr', '九月初八。入秋以後，那道裂痕已經寬到白天也看得見，像是天上多了一彎不會動的月牙。'],
      ...(Here202.in('mo') ? [['mo', '掌櫃！在下把縣衙庫房裡的舊縣志借出來了。二十年前的那一卷在這裡，你翻到臘月那一頁看看！'], ['mo', '「是年臘月初八，天門開在桃溪的上空。井水往天上流，仙脈暴走，一連三天沒有白晝，十個人裡有四個人病倒。仙盟與玄冥宗的人都來了。」']]
        : Here202.in('ruyan') ? [['ruyan', '掌櫃的，我在舊書攤上買到一本二十年前的縣志殘卷。你翻到臘月那一頁，聽我念這一段：'], ['ruyan', '「是年臘月初八，天門開在桃溪的上空。井水往天上流，仙脈暴走，一連三天沒有白晝，十個人裡有四個人病倒。仙盟與玄冥宗的人都來了。」']]
          : [['narr', '一位老茶客把一本發黃的縣志殘卷留在了桌上，是二十年前的那一卷。你翻到臘月那一頁，上面被人用指甲劃了一道。'], ['narr', '「是年臘月初八，天門開在桃溪的上空。井水往天上流，仙脈暴走，一連三天沒有白晝，十個人裡有四個人病倒。仙盟與玄冥宗的人都來了。」']]),
      ['narr', '後面還有一行小字，墨色跟前面不一樣，像是後來有人補上去的。'],
      ['narr', '「那天夜裡有一個人站在井上。從天上下來的人問了他三次，他三次都回答不去，天門就合起來了。」'],
      ['narr', '「天門合起來以後，他跟兩家的人說好：等天門下一次打開，再來決定這口井。」'],
      ...(Story.f('sgTruth') ? [['player', '（站在井上的那個人就是我爹。那一年，我還不會走路。）']] : []),   // v202：八月初二已經讀過信的夾層
      ['player', '（下一次天門打開……二十年之約，原來是照著天門算的。）'],
      // v139：看過水晶裡那條往上流的河，這裡會對上
      Story.f('stSky') ? ['player', '（原來我在水晶裡看到的那條河，二十年前真的往天上流了三天。）'] : null,
      Story.f('sgStele') ? ['player', '（界碑上寫的期滿那天是臘月初八。天門也會在那一天打開。）'] : ['narr', '縣志上寫的是臘月初八。從那一年算起，到今年臘月初八剛好滿二十年，離現在不到三個月。'],
    ].filter(Boolean), now: () => { Story.set('stRecord'); Story.set('stRecordDay', G.day); } },   // v138：接引使隔天以後才來
  // —— 四線匯流 ——
  { id: 'saga_finale', day: SAGA_FINALE,
    lines: () => Saga.finaleLines(), now: () => {} },
  // —— 二周目起：似曾相識 ——
  // v139：上一輪「今天給不了答案」（wait）的沒有回音
  { id: 'saga_echo', day: SD(3, 3), cond: () => Saga.ng() && ['xian', 'mo', 'ren'].includes(Saga.prev()) && !!Story.f('sxStart'),
    lines: () => {
      const k = Saga.prev();
      return k === 'xian' ? [['narr', '清早開門，門檻上放著一小罐茶葉，罐底壓著一張沒有署名的字條。'], ['narr', '「昨天晚上第一次見到掌櫃，卻覺得好像在哪裡見過，還覺得欠了貴店一杯茶。冒昧送來，請收下。」'], ['narr', '（獲得茶葉 ×6、回春丹 ×1）']]
        : k === 'mo' ? [['narr', '清早開門，門檻上放著一隻針腳歪歪扭扭的布老虎，肚子裡塞著一小包東西。'], ['narr', '「昨天晚上第一次見到掌櫃，總覺得以前託你保管過什麼東西。我想不起來，就先放在你這裡。」'], ['narr', `（獲得 魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(60) : 60}、辣椒 ×6）`]]
          : [['narr', '清早開門，門檻上並排放著兩樣東西，一罐茶葉和一隻布老虎。'], ['narr', '兩張字條的字跡一白一紅，寫的卻是同一句話：「昨天晚上第一次見面，卻想起了一碗陽春麵。」'], ['narr', `（獲得茶葉 ×6、魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(60) : 60}、回春丹 ×1）`]];
    }, now: () => {
      const k = Saga.prev();
      if (k !== 'mo') { G.stock.tea = (G.stock.tea || 0) + 6; G.potions.pill = (G.potions.pill || 0) + 1; }
      if (k !== 'xian') { if (typeof Soul !== 'undefined') Soul.give(60); else G.po = (G.po || 0) + 60; if (k === 'mo') G.stock.chili = (G.stock.chili || 0) + 6; }
      Saga.add(k === 'xian' ? 'sxTX' : k === 'mo' ? 'sxTM' : 'sxTX'); if (k === 'ren') Saga.add('sxTM');
    } },
);

// ---------- 夜探事件 ----------
Object.assign(EX_EVENTS, {
  sg_stele: { floors: ['river'], flag: 'sgCellar', noflag: 'sgStele', weight: 40, cond: () => Story.dayAfter('sgCellarDay'), make: (x) => ({
    title: '溪畔的界碑', text: '月光下，溪邊的蘆葦叢裡露出半截青石。撥開一看，是一塊齊腰高的石碑，三面都有字，每一面的筆跡都不一樣。',
    choices: [
      { text: '把三面的字都讀完', fn: () => { x.flag('sgStele', true); x.exp(20);
        return '正面的字是用手指刻的：「雲來之約，以二十年為期。期滿之日我若沒有回來，這口井交給誰，由當時守著客棧的掌櫃決定。」左面的字像劍一樣工整：「太清仙盟　同意」。右面的字很潦草：「玄冥宗　就信{你}這一回」。碑腳還有一行小字，是立約的日期。從那天算起，期滿的日子正好是今年臘月初八。（經驗 +20）'; } },
    ] }) },
  // 2026-12-17 作者決定：塞子（地火鎮脈釘）只有在熔岩石魔待的地方看得到，所以裂隙改成打倒熔岩石魔以後才會遇到；
  //   裂縫裡漏出來的是以前漏掉、還卡在石頭裡的氣，不再從裂縫看見塞子。仙脈暴走做完或主線結局演過以後就不再出現。
  sv_crack: { floors: ['q2', 'q3'], flag: 'svStart', noflag: 'svCrack', weight: 40, cond: () => Story.boss('lavagolem') && !Story.f('svVein') && !Story.f('sagaFinale'), make: (x) => ({
    title: '地脈的裂隙', text: '坑道的岩壁上有一道跟人一樣高的裂縫。裂縫裡透出淡青色的光，跟熔岩深淵那根石柱腳下冒出來的氣一模一樣。走近一點，身上的疲倦竟然減輕了。',
    choices: [
      { text: '湊近往裂縫深處看', fn: () => { x.flag('svCrack', true); x.stamina(15); x.exp(20);
        return '裂縫一路往下，看不到底。青光是從底下一點一點滲上來的，越往下越淡。地火那根石柱插回去以後，底下已經不再往上冒了。這些是以前漏出來的氣，一直卡在石頭縫裡出不去。（全隊體力 +15、經驗 +20）'; } },
      { text: '用石塊把裂縫堵上', fn: () => { x.flag('svCrack', true); x.stone(4);
        return '你們把裂縫旁邊鬆掉的石塊撬下來，一塊一塊塞進去，青光暗了下去。氣散不出去，大概會慢慢滲回地底。多出來的幾塊好石頭，就順手帶回客棧。（石材 +4）'; } },
    ] }) },
  // v139：斷劍在陰森幽林、殘旗在墓園深處，分開找；找到一樣以後，隔天才找得到另一樣。七月初六刀光以後就都找不到了（任務卡上打叉）
  //   交給衛清商：仙盟 +1、玄冥宗 −1；交給殷照夜：玄冥宗 +1、仙盟 −1；不去動它：不加不減。sxSword／sxBanner 記交給誰（第二次夜談照這個說）
  sx_sword: { floors: ['g2'], flag: 'sxXian1', noflag: 'sxSword', weight: 40, cond: (x) => Saga.relicOpen(x), make: (x) => ({
    title: '林子裡的斷劍', text: '林子深處有一片寸草不生的空地，土是焦黑的。地上插著半截斷劍。劍格上有太清仙盟的雲紋，劍刃上的血槽卻是用來放血的，那是玄冥宗的手法。血槽裡的血早就乾成了黑色。',
    choices: [
      { text: '把斷劍帶回去，交給衛清商', fn: () => Saga.relicPick(x, 'sxSword', 'wei',
        '你用布把斷劍包好帶走。玄冥宗的人拿人血去餵仙脈，這把劍就是證據，仙盟的人一定會想看。', 1, -1) },
      { text: '把斷劍帶回去，交給殷照夜', fn: () => Saga.relicPick(x, 'sxSword', 'yin',
        '你用布把斷劍包好帶走。這是玄冥宗自己的人留下的東西，應該讓玄冥宗的人自己來看。', -1, 1) },
      { text: '不去驚動，默默記下位置', fn: () => Saga.relicPick(x, 'sxSword', 'keep',
        '你們沒有去動它，只把劍格上的雲紋和血槽的形狀記在心裡。') },
    ] }) },
  sx_banner: { floors: ['g3'], flag: 'sxXian1', noflag: 'sxBanner', weight: 40, cond: (x) => Saga.relicOpen(x), make: (x) => ({
    title: '墓園深處的殘旗', text: '墓園深處有一排燒過的舊墳，墳頭的土到現在還是黑的。最後一座墳前壓著一面燒到只剩一角的旗子，是太清仙盟的旗。旗上還認得出幾個字：「……桃溪西村七十三口，為了斷妖物的路，燒掉。」',
    choices: [
      { text: '把殘旗帶回去，交給殷照夜', fn: () => Saga.relicPick(x, 'sxBanner', 'yin',
        '你把殘旗小心捲起來帶走。仙盟燒掉了一整個村子，這面旗就是證據，玄冥宗的人一定會想看。', -1, 1) },
      { text: '把殘旗帶回去，交給衛清商', fn: () => Saga.relicPick(x, 'sxBanner', 'wei',
        '你把殘旗小心捲起來帶走。這是仙盟自己留下的東西，應該讓仙盟的人自己來看。', 1, -1) },
      { text: '不去驚動，默默記下位置', fn: () => Saga.relicPick(x, 'sxBanner', 'keep',
        '你們沒有去動它。旗角上「燒掉」那兩個字，已經看得清清楚楚。') },
    ] }) },
  // v139：九月初八讀到縣志以後就看不到了（任務卡上打叉）
  st_sky: { floors: ['q4', 'f3'], flag: 'stStart', noflag: 'stSky', weight: 40, cond: () => !Story.f('stRecord') && Story.dayAfter('stStartDay'), make: (x) => ({
    title: '映在裡面的天', text: '這裡每一塊會發光的石頭裡，都映著同一道淡金色的裂痕。可是抬頭一看，頭頂上明明只有岩壁和樹影。',
    choices: [
      { text: '盯著其中最大的一塊看', fn: () => { x.flag('stSky', true); x.exp(25);
        return '石頭裡的裂痕慢慢張開了。門的另一邊沒有仙宮，也沒有雲海，只有一條很長很長、往上流的河。河水是淡青色的，跟地窖那口井裡的水是同一個顏色。往下看，河的源頭就在桃溪，越靠近裂痕，水流得越急。原來那道門一打開，就會把整條仙脈往上拉。（經驗 +25）'; } },
    ] }) },
});

// ---------- 接上既有的結算、頁面 ----------
(function () {
  // 主線結果：四條新主線＋舊三條（叔父年底的話還會提到它們）
  Story.mainResults = function () {
    const res = {};
    for (const id of [...SAGA_IDS, ...SAGA_OLD]) { const q = QUEST[id]; if (q) res[id] = q.result() || 'fail'; }
    return res;
  };
  // endText 可以是函式
  for (const q of SAGA_QUESTS) {
    const E = q.endText; q.endText = {};
    for (const k of ['best', 'good', 'fail']) Object.defineProperty(q.endText, k, { enumerable: true, get: () => (typeof E[k] === 'function' ? E[k]() : E[k]) });
  }
  if (typeof GenderText !== 'undefined' && GenderText.add) GenderText.add(SAGA_QUESTS.map(q => ({ name: q.name, teaser: q.teaser, desc: q.desc })));

  // 結局畫廊：主結局改看四條新主線，多三種抉擇結局
  if (typeof ENDINGS !== 'undefined') {
    const cat = END_CATS.find(c => c.id === 'main'); if (cat) cat.sub = '四條主線的結果，與臘月初八的抉擇';
    const E = ENDING;
    if (E.true) { E.true.desc = '仙脈穩住了，客棧的護陣也已經喚醒，井由整間客棧幫你一起鎮著。'; E.true.hint = '仙脈穩住、喚醒老匾額的護陣，臘月初八決定由客棧守住這口井';
      E.true.lines = () => [['uncle', '井還在，燈還亮著，六根釘子都插緊了，你爹的話你也聽到了……這一年你做的事，比我這一輩子做的還要多。'], ['uncle', '「客似雲來」這塊匾額，從今以後總算名副其實了。'],
      ['uncle', '光靠這間客棧，本來是壓不住那口井的。你爹把自己的靈脈留在源頭鎮著，這邊有你，還有天天上門的客人，兩頭一起壓，它就不會再鬧了。你不用再把自己綁在井邊。'],
      ['player', '那明年換我出一趟遠門，客棧交給你顧，可以嗎？'],
      ['uncle', '啥？叔父才剛回來，椅子都還沒坐熱呢！'],
      ['lian', '少掌櫃要出門的話，灶房就交給阿蓮吧。爺爺的事已經有了交代，阿蓮現在可以安心做菜了。'],
      ['xuan', '荒山上已經聽不到哭聲了，貧道夜裡不用再上山，少掌櫃出門的時候，晚上的門就由貧道來守！'],
      ['jiu', '呵，小掌櫃放心去吧。青丘的舊帳已經了結了，我哪裡也不用去，正好留下來替你盯著雲伯。'], ['narr', '那天晚上叔父喝多了，硬是要爬上梯子再把匾額擦一遍。']]; }
    if (E.three) { E.three.name = '守井一生'; E.three.icon = '◎'; E.three.desc = '井由你自己的靈脈壓著，一輩子離不開這間客棧。'; E.three.hint = '仙脈穩住了，卻還沒喚醒老匾額的護陣，臘月初八仍決定自己守住這口井'; E.three.cond = () => Saga.route().kind === 'well';
      E.three.lines = () => [['uncle', '六根釘子都插緊了，仙盟跟玄冥宗那邊你也硬是扛了下來。可是我在鎮口看了很久，門上那塊老匾額一點反應也沒有。'], ['uncle', '店裡的人氣還不夠，喚不醒老匾額裡的護陣，所以現在只能靠你自己的靈脈死死壓著那口井。'], ['uncle', '你爹剛接手的那幾年也是這樣，一步都不敢離開這間店。他後來想通的辦法，我沒學會，也沒法子教你。'],
      ['player', '我昨天想走到溪邊去看界碑，可是才走出鎮口，井水就漲了起來，我只好折回來。'],
      ['uncle', '那個辦法，你爹本來可以親口告訴你的。只要這間店夠熱鬧，老匾額一顯靈，他留下的話就能傳到你的耳朵裡。'],
      ['player', '那我就留在店裡守著這口井。這間店總有一天會熱鬧起來的。'],
      ['uncle', '……你爹當年也是這樣跟我說的。'], ['narr', '叔父摸了摸那塊舊招牌，很久沒有說話。'],
      ['narr', '我想，往後的許多年裡，桃溪鎮的人大概都會記得，雲來客棧的掌櫃從來不出遠門吧。'],
      ['narr', '有客人說起外面的見聞時，掌櫃大概也會聽得很仔細；只是被問到自己想不想出去看看時，八成只會笑一笑，轉身去替客人添茶。']]; }
    if (E.partial) { E.partial.hint = '四條主線沒有全部完成'; E.partial.cond = (c) => c.done < SAGA_IDS.length; }
    const extra = [
      { id: 'sx_xian', cat: 'main', name: '太清封脈', icon: '☁', desc: '井封了。桃溪往後大概會很平安，也會很尋常。', hint: '臘月初八，站在仙盟那一邊',
        cond: () => G.dungeon.flags.sxChoice === 'xian',
        lines: () => [['narr', '臘月初十的雪夜，地窖裡那口井安安靜靜的，再也沒有傳來過一點水聲。鎮上的老人喝過今天的井水，都說味道沒有以前甜了。'], ['narr', '不過這幾天夜裡，山裡頭一隻妖物也沒有下來。孩子們傍晚居然也敢跑到溪邊去玩了。'],
          ['wei', '掌櫃，給我一杯茶。'], ['player', '衛大人怎麼又回來了？'], ['wei', '……盟裡怕這道封印以後出什麼變故，要我下山巡視十年。我選了桃溪。'],
          ['player', '那只要這間店還開著，我每天都會替你留一壺熱茶。'], ['narr', '他坐在靠窗的老位子上。窗外下著安靜的雪。'],
          ['narr', '我想，等明年開春，田裡的秧苗大概會比往年矮上一截吧；過沒幾年，沒事就想往桃溪走的客人，恐怕也會一天比一天少了。']] },
      { id: 'sx_mo', cat: 'main', name: '玄冥開脈', icon: '🔥', desc: '井開了。歸墟有了水聲，桃溪多了要守的門。', hint: '臘月初八，站在玄冥宗那一邊',
        cond: () => G.dungeon.flags.sxChoice === 'mo',
        lines: () => [['narr', '臘月初十的雪夜，後院的冬菜才兩天沒看，竟然又竄高了一截；只是鎮外的深山裡，入夜以後總有東西在低低地叫。'], ['narr', '雲來客棧的門口新掛起了兩盞紅燈籠，那是玄冥宗留下來的人掛的。據說只要燈還亮著，山裡的妖物就不敢靠近。'],
          ['yin', '掌櫃，給我一壺酒。今天不要最烈的。'], ['player', '妳弟弟那邊，收到消息了嗎？'], ['yin', '……傳信回來說，歸墟那邊的井裡有靈氣了，大夫說我弟弟今年冬天撐得過去。'], ['narr', '她把那隻布老虎放在桌上，推到你的面前，說：「替我收著。等他長得比櫃檯還高，我就帶他來吃麵。」'],
          ['narr', '你收下了布老虎，沒有告訴她心裡的擔憂。我想，往後晚上敢出門的客人大概會越來越少吧，這間店也不知道還能撐到哪一天。']] },
      { id: 'sx_ren', cat: 'main', name: '雲來續約', icon: '🏮', desc: '誰也沒幫。約又續了二十年，由你接下父親的位置。', hint: '臘月初八，走出第三條路（仙脈要穩住，老匾額的護陣也要喚醒）',
        cond: () => G.dungeon.flags.sxChoice === 'ren' && Saga.route().kind === 'good',
        lines: () => [['narr', '臘月初九一早，你拿著菜刀在溪邊界碑的第四面，一筆一筆刻下了歪歪扭扭的新字。'], ['narr', '「雲來之約，再續二十年。燈不滅，門不關，誰先動手誰洗碗。」'],
          ['wei', '……最後那一句，我傳信回盟裡，長老恐怕要看三遍，還會問我是不是抄錯了。'], ['yin', '我們宗主倒是一定會很喜歡，搞不好還會讓人刻在山門上。'], ['narr', '今晚大堂裡，穿白衣的和穿紅衣的依然一個坐在最東邊，一個坐在最西邊。'],
          ['narr', '我想，往後每個月初八，他們大概都會照這樣上門吃麵吧。說不定過沒幾年，東邊的桌子往西挪一尺，西邊的桌子往東挪一尺。再過二十年，他們也許就坐到同一張桌上了。']] },
    ];
    const at = ENDINGS.findIndex(e => e.id === 'partial');
    for (const e of extra) if (!ENDING[e.id]) { ENDINGS.splice(at + 1 + extra.indexOf(e), 0, e); ENDING[e.id] = e; }
    if (E.again) E.again.hint = '客棧評價只有一顆星，而且主線最多只完成一條';
    // 年底：抉擇的那一段接在後面播
    const ev0 = Layers.below('Endings.evaluate', 'v25saga', Endings);
    Layers.add('Endings.evaluate', 'v25saga', function () {
      const out = ev0.apply(this, arguments);
      const k = G.dungeon.flags.sxChoice, id = k && 'sx_' + k;
      if (out && id && ENDING[id] && out.got.includes(id)) out.lines.unshift(['narr', `——　${Endings.label(ENDING[id])}　——`], ...ENDING[id].lines(Endings.flags(ENDING[id])));
      return out;
    }, Endings);
  }
})();

// ---------- 介面：夜晚的客人、劇情頁 ----------
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  const rn0 = Layers.below('UI.renderNight', 'v25saga', UI);
  Layers.add('UI.renderNight', 'v25saga', function () {
    const out = rn0.apply(this, arguments);
    try {
      const h = Saga.guestHTML(), panel = document.querySelector('#panel .night-panel');
      if (h && panel && !panel.querySelector('.saga-h')) {
        const bar = panel.querySelector('.outing-bar');
        const box = document.createElement('div'); box.className = 'saga-box'; box.innerHTML = h;
        if (bar && bar.nextSibling) panel.insertBefore(box, bar.nextSibling); else panel.appendChild(box);
      }
    } catch (e) { Dbg.err(e); }
    return out;
  }, UI);
  UI.onAct('sagaTalk', function (a, ds, el, next) {
    if (a === 'sagaTalk') { Saga.talk(ds.id); return; }
    return next();
  }, 'v25saga.js');
});
