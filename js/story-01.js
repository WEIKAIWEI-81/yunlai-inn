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
    lian: [['lian', '少掌櫃，阿蓮有話想跟你說。就是還沒想好從哪裡說起……過一兩天，好不好？']],
    qing: [['qing', '等、等一下！你先別問啦！我想好要怎麼說，就去找你。']],
    mo: [['mo', '掌櫃的，有件事在下尚未理清，現在說出來，只怕顛三倒四。請再容在下一兩天。']],
    miao: [['miao', '吶，再等一下下。我想先跟老桃樹說說話，想好了再告訴你。']],
    shan: [['shan', '小掌櫃，俺心裡有件事還沒擺平。你再等俺一兩天，成不？']],
    jiu: [['jiu', '急什麼呀，小掌櫃。奴家的妝還沒上好，話怎麼說得漂亮？過一陣子再來找奴家。']],
    tie: [['tie', '少掌櫃你先別問！我腦子亂得很，等我在爐子前面蹲一晚，想通了就跟你說。']],
    xuan: [['xuan', '少掌櫃莫急。貧道這會兒心不靜，得先打坐一晚。坐通了自然跟你說。']],
    jinling: [['jinling', '催什麼催！本小姐……本小姐還沒決定要不要講。過兩天再來問！']],
    shenyan: [['shenyan', '有件事我得自己先從頭捋一遍。捋清楚了再跟你說。']],
    ruyan: [['ruyan', '少掌櫃別急嘛。這一段我自己都還沒順過，講到一半卡住多難看。等我順一順。']],
    aishan: [['aishan', '少掌櫃，這話我在肚子裡翻來翻去，還沒翻好！再等我一兩天！']],
    baizhi: [['baizhi', '別急。我還沒想好從哪裡講。過兩天再來找我。']],
    moyu: [['moyu', '……再等等。話還沒想好。']],
    aniu: [['aniu', '少掌櫃，俺、俺還得再想想該怎麼開口……你再等俺一下下！']],
    sunpo: [['sunpo', '哎喲，別催嘍。婆婆年紀大了，做什麼都慢，再讓婆婆緩一緩。']],
    hongxiao: [['hongxiao', '急什麼？姑奶奶今天不想講。哪天想講了，自然會叫你。']],
    xiaoqi: [['xiaoqi', '嘿嘿，少掌櫃別急嘛！我還得先把肚子裡的話排排隊，過兩天再說！']],
    qiushui: [['qiushui', '……我說話慢。過兩天等我想好了再說。']],
    laohuai: [['laohuai', '急不得，急不得。老頭子還在想怎麼開頭，再等一等，再等一等。']],
    xiefu: [['xiefu', '少掌櫃。謝夫還在準備下一件事，進度尚未完成。請再稍候。']],
    lubu: [['lubu', '少掌櫃，吾還沒想好。等吾想清楚了，再跟汝說。']],
    haire: [['haire', '我還得先翻一翻名冊，把該想的想清楚。再等我一兩天吧。']],
    mohui: [['mohui', '……再等一等。有些話，我得先對著自己照一照，才說得出口。']],
    tiangu: [['tiangu', '少掌櫃，先不要問嘛。話到嘴邊又不見了，我再想想。等我一兩天喔！']],
    hailao: [['hailao', '催什麼催！老子還沒想好。過兩天，過兩天再說！']],
    zhongwan: [['zhongwan', '讓我再數一數日子。數好了我就告訴你。']],
    guqu: [['guqu', '弦還沒調好，話也還沒想好。請再等我兩天。']],
    huiming: [['huiming', '施主有心了。貧僧還得再想一想，過兩天再說吧。']],
    xueshou: [['xueshou', '本座的意思是，本座還在想。想好了本座自己會去找你。']],
  },
  // 這一步要備料、而且料已經齊了的時候改說這一句（沒有寫的人照上面那一句）
  PREP_ITEM: {
    lian: [['lian', '少掌櫃，東西都齊了呀，謝謝你。阿蓮、阿蓮還有點慌。再想個一兩天，好不好？']],
    mo: [['mo', '東西都備齊了？多謝掌櫃的。只是在下還不知如何開口，請容在下再想一兩天。']],
    shan: [['shan', '小掌櫃，東西俺都瞧見啦。先擱著，俺心裡還沒擺平，過一兩天再動手，成不？']],
    tie: [['tie', '少掌櫃，石材夠了！可是爐子還沒燒熱，再等我一兩天，馬上就能開工！']],
    jinling: [['jinling', '東西備齊了又怎樣？本小姐今天沒有心情。過兩天再來問！']],
    shenyan: [['shenyan', '東西都齊了？多謝。先放著，過兩天等我忙完再來找我。']],
    aishan: [['aishan', '少掌櫃，料都齊了！可是好饢要先醒麵，急不得的。再等我一兩天吧！']],
    baizhi: [['baizhi', '東西都齊了？好，先放著。我把方子再看一遍，過兩天再來找我。']],
    moyu: [['moyu', '……東西夠了。再等等，還不到時候。']],
    aniu: [['aniu', '少掌櫃，東西都有了！可是俺、俺得先練習一下怎麼講……你再等俺一下下！']],
    sunpo: [['sunpo', '都備好啦？哎喲，你這孩子比婆婆還急。先放著，過兩天婆婆再叫你。']],
    qiushui: [['qiushui', '謝謝。東西先放著，過兩天再用。']],
    lubu: [['lubu', '東西都齊了？好！先擺著，等吾把話想好了再叫汝來。']],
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
  // 還要等幾晚（1＝明天晚上）。v218：帶去當地的步驟今晚才跑完的，也要等到明天（MQTask.rest）
  gapLeft(id) { const d = (G && G.mqDay || {})[id]; return Math.max(0, d == null ? 0 : MateQuest.GAP - (G.day - d), MQTask.rest(id)); },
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
  gapOK(id) { return MateQuest.gapLeft(id) <= 0; },
  needText(s) {
    const nd = s && s.need; if (!nd) return '';
    const p = [];
    if (nd.item) for (const k in nd.item) p.push(`${INGREDIENTS[k] ? INGREDIENTS[k].name : k}×${nd.item[k]}`);
    if (nd.stone) p.push(`石材 ${nd.stone}`);
    if (nd.money) p.push(`${U.n(nd.money)} 文`);
    return p.join('、');
  },
  needOK(s) {
    const nd = s && s.need; if (!nd) return true;
    if (nd.item) for (const k in nd.item) if ((G.stock[k] || 0) < nd.item[k]) return false;
    if (nd.stone && G.stone < nd.stone) return false;
    if (nd.money && G.money < nd.money) return false;
    return true;
  },
  // 這一步的條件都到了嗎（不看「今天聊過沒」）。stepOK 外面還有一層看要辦的任務（story-02 的 MQTask），condOK 不看任務
  stepOK(id) { return MateQuest.condOK(id); },
  condOK(id) {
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
  //   v233：不開口、可是一定要在場的寫在這一步的 all（孫婆婆請大家喝老茶，CG 上畫了六個人）
  missing(id) { const s = MateQuest.step(id); return s ? Here202.off(id, (typeof s.lines === 'function' ? s.lines() : s.lines).concat((s.all || []).map((x) => [x]))) : []; },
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
    // 作者 2026-12-27（「青苗的專屬任務跟槐伯聊天時，沒有冒出閒聊符號」）：別人的支線要來問這個人的，今晚一聊就演那一場（story-02 的 MQTask.askOf）
    if (MQTask.askOf(id)) return 'ask';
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
  MARK_TIP: { ask: '有事想問問對方', qing: '今晚，蘇嵐心裡有事', teach: '今晚有話想對你說', confess: '今晚有話想對你說', quest: '今晚有心事想說', bond: '今晚會有特別的事', heart: '今晚有話想對你說' },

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
    if (rw.money) { G.money = Math.max(0, G.money + rw.money); got.push(`${U.n(rw.money)} 文`); }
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
    const L = q && q.hold ? q.hold.map(l => [...l]) : [['narr', `${nm}看著你，嘴張了張。`], ['narr', '話到嘴邊又嚥了回去。']];
    L.push(['narr', `（走完${nm}的專屬支線以後，再找對方聊聊。）`]);
    return L;
  },
  // 蘇嵐傳授蘇嵐劍訣（v52：實際播的是 story.json 的 nz-4-9，見 v52bell.js；這裡保留舊句子當備用）
  teachLines() {
    return [
      ['narr', '夜深了，後院還有破風聲。蘇嵐收了劍，朝你招招手。'],
      ['qing', '{P}，過來。把這根竹枝拿好。'],
      ['qing', '青嵐劍訣是師門的，不能外傳。這一招可是我自己琢磨的，我想教誰就教誰！'],
      ['qing', '看好了，肩膀放鬆，手腕要活，劍尖跟著呼吸走。一、二、刺！'],
      ['narr', '{她|他}握著你的手腕，一招一式帶你練了三遍。到了第三遍，竹枝「咻」地響了一聲。'],
      ['qing', '嘿嘿，有模有樣嘛！以後晚上出門，不准再躲在我後面了。'],
    ];
  },
  // now：告白演完當晚接著教（開頭是兩個人剛從屋頂下來）。沒有 now 的是更新前就告白過的存檔，之後找蘇嵐閒聊時補教
  teach(after, now) {
    G.dungeon.flags.qingSkill = true;
    if (G.partner === 'qing') G.dungeon.flags.lv45s_qinglan = true;   // 學到的已經是戀人的加強版，不必再提示一次（跟 Teach45.show 一樣）
    if (G.pskillSeen) G.pskillSeen.qinglan = true; else G.pskillSeen = { qinglan: true };
    const s = PLAYER_SKILLS.qinglan;
    UI.dialog(Seen197.s(MateQuest.teachLines(now), 'teach:qing'), () => {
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
      if (m && slp) { el.insertAdjacentHTML('beforeend', Mark42.star('moon')); el.title = `${State.name(id0)}現在還在睡，${Life.hh(Life.of(id0).sleep[1])} 才會醒`; }
      else if (m) { el.insertAdjacentHTML('beforeend', Mark42.star('gold')); el.title = MateQuest.MARK_TIP[m] || ''; }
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
    const pre = [['narr', R && R.family ? `${State.name(id)}叫住了你，說上次沒講完的話，今天想好好說。` : `${State.name(id)}叫住了你。這一回沒再把話嚥回去。`]];
    UI.dialog(Seen197.s(pre.concat(hv.lines), 'heart:' + id), () => {
      hv.after && hv.after();
      if (c && c.bonds < 4) c.bonds = 4;
      UI.renderTop();
      try { if (typeof Skills !== 'undefined' && Skills.fresh && G.skSeen && G.skSeen[id]) Skills.fresh(id); } catch (e) { Dbg.err(e); }
      // 2026-12-28（作者「告白演完接著教劍，當場學會」）：蘇嵐劍訣看的是 flags.qingSkill，下面的 fresh 找不到，要另外接教劍那一場
      if (id === 'qing' && MateQuest.teachReady('qing')) return MateQuest.teach(() => after && after(), true);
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
const SUNPO_TEA = ['shan', 'lian', 'jiu', 'jinling', 'laohuai', 'miao'];   // 圍著桌子喝老茶的六個人

Object.assign(MATE_QUESTS, {
  // ---------- 阿蓮 ----------
  lian: {
    title: '缺了口的刀', teaser: '阿蓮的刀架上，有一把刀從來不用。',
    start: { aff: 40 },
    steps: [
      { hint: '刀架最裡面的那把舊刀', aff: 40,
        lines: [['narr', '收拾灶台的時候，你在刀架最裡面摸到一把舊菜刀。刀刃上缺了一塊，指甲那麼大。'], ['lian', '啊！少、少掌櫃別碰那把——哪一把你都能拿去削蘋果，就這一把不行！'],
          ['lian', '……對不起，我剛才太急了。那是我爹的刀。家裡被抄的那天夜裡，灶房的柴門從外頭鎖上了。爹就拿這把刀，往門上掛鎖的地方一下一下地劈，劈開了就把我從那扇門推了出去。'],
          ['lian', '這個缺口就是那時候崩的。爹說：「刀壞了還能磨，人散了就找不回來了。快跑，別回頭。」'], ['lian', '我就真的沒回頭，一次都沒有。所以這把刀我不敢用，也不敢拿去磨。'],
          ['player', '那就放著。最裡面那一格留給它，誰都不准動。']],
        reward: { aff: 3 } },
      { hint: '她想再試一次那道「千絲豆腐」', aff: 55, need: { item: { tofu: 4 } },
        lines: [['narr', '你備了四塊豆腐，今晚算你請客。她管切，你管燒湯。'], ['lian', '林家的孩子都要先切這個。一塊嫩豆腐切成一千根細絲，放進水裡一根都不能斷。切成了才准碰灶台。'],
          ['lian', '我七歲開始切，切到家散掉那一年，爹一次都沒點過頭。'], ['narr', '第一塊豆腐切斷了。第二塊有粗有細。第三塊切到一半，刀尖在砧板上直磕，她只好停下來。'],
          ['player', '還有一塊。我替妳扶著砧板。'], ['narr', '第四塊豆腐放進水裡，一絲一絲散開，開成一朵白菊。只有最外面那一圈，斷了三根。'], ['lian', '……斷了三根。爹，就差三根了。'], ['narr', '她捧著湯碗，笑著笑著，抬起袖子往眼睛上抹。'], ['narr', '她把湯喝得一滴不剩，連斷掉的豆腐絲都撈起來吃了。']],
        reward: { attr: ['cook', 2], aff: 3 } },
      { hint: '一個從南邊寄來的包袱', aff: 70,
        lines: [['narr', '趕車的把一個舊包袱往櫃檯上一擱，說是南邊一位姓許的老婆婆託他捎來的。老婆婆打聽了三年，才打聽到阿蓮在這裡。'], ['lian', '許婆？是許婆！以前在我家灶房燒火的許婆！'],
          ['narr', '包袱裡是一塊磨刀石，中間已經磨凹了，底下壓著一張字條，字寫得東倒西歪。'], ['lian', '「老爺被帶走前交代過我，小姐要是還拿刀，就把這塊石頭給她。老爺還說，刀缺了口不要緊，人好好的就好。」'],
          ['lian', '……都那個時候了，爹還在管我的刀。'], ['narr', '灶裡的火熄了。阿蓮抱著磨刀石，在灶房的小凳子上坐到半夜。']],
        reward: { aff: 4, rep: 30 } },
      { hint: '那把刀該磨一磨了', aff: 80, need: { item: { tofu: 2 } },
        lines: [['narr', '天還沒亮，後院沙、沙、沙地響。阿蓮蹲在井邊，把那把缺口的刀按在舊磨刀石上，推過去，拉回來。'],
          ['player', '（我披著衣服出來看。井邊就點著一盞小燈，她磨得很專心，連我走近了都沒發現。）'],
          ['lian', '啊，少掌櫃。吵醒你啦？……我睡不著，想趁天亮以前把它磨好。'],
          ['narr', '她往石頭上淋了一點水，又把刀貼上去。磨刀石中間凹了一塊，刀放下去剛剛好。'],
          ['lian', '這一塊是我爹磨凹的。小時候只要聽到這個聲音，我就知道天快亮了，該起來切豆腐了。'],
          ['lian', '以前是他磨刀，我在旁邊打瞌睡。……現在換我磨了呀。'],
          ['lian', '少掌櫃你看。缺口太深了，磨不平。毛刺倒是磨順了，摸上去不割手喔。'],
          ['player', '豆腐我備好了。妳就用這把刀切，我來煮。這碗我請。'],
          ['narr', '她一刀一刀切下去，豆腐落進清水，散開了。數了一遍，一千根，一根都沒斷。'], ['lian', '爹，我切出來了。用的是{你}的刀。'],
          ['narr', '羹煮好了。阿蓮喝了兩口，又給你舀了半碗。'],
          ['lian', '以後雲來客棧的主刀就是它了。缺口不補，留著當個念想。對了，下回我要是切斷了，你不准拿今天來笑我。不然明天的紅燒肉沒你的份喔。'],
          ['narr', '那天晚上，阿蓮把許婆託人送來的字條摺了又摺，摺到不能再摺，縫進一只舊香囊，掛在腰帶上。'],   // v159：專屬道具改成字條香囊
          ['lian', '刀放灶房，字條我帶在身上。這樣出門的時候，爹的話也一起去呀。']],
        reward: { attr: ['cook', 4], aff: 5, rep: 60 } },
    ],
    backstory: [
      '阿蓮本姓林。林家三代御廚。十二年前，她爺爺承辦的一桌壽宴出了事，林家一夜之間被抄了家，族人也散了。',
      '林家的規矩，孩子要先過「千絲豆腐」這一關才准上灶。父親林守拙一輩子沒誇過她一句。抄家那晚，他拿自己的主刀劈開反鎖的柴門，把她推了出去。',
      '她一路往南逃，在大大小小的飯鋪裡洗過碗、剝過蒜，問她姓什麼，她不說。後來在桃溪鎮的橋邊，雲伯看見她拿一把借來的鈍刀切蘿蔔，片片薄得透光，就把她帶回了客棧。',
      '那把缺了口的刀跟了她十二年，一次也沒用過。如今它插在雲來客棧刀架的第一格，每天清早頭一個沾水。',
    ],
  },
  // ---------- 蘇嵐 ----------
  qing: {
    title: '山門外的木劍', teaser: '蘇嵐有時會對著青嵐山的方向發呆。',
    start: { aff: 45, cond: () => Story.f('qingChoice') === 'stay' },
    steps: [
      { hint: '蘇嵐的包袱裡，有一把斷掉的木劍', aff: 45,
        lines: [['narr', '蘇嵐在後院抖開包袱曬東西，「咚」一聲，掉出一把小木劍，只剩半截。'], ['qing', '哇啊！不准看！還我還我——這、這不是小孩子玩的木頭劍，是絕世神兵的胚子！'],
          ['qing', '好啦，我說。我是棄嬰，被人放在青嵐山門口的。師父撿到我的時候，襁褓裡就塞著這把木劍，撿來就是斷的。'],
          ['qing', '師兄弟們都有爹娘寄家書來。我就只有這個。'], ['qing', '所以我才那麼想贏嘛。贏了就能跟把我放在山門口的那個人說，你沒放錯地方！'],
          ['narr', '你把木劍撿起來，拍掉上面的土，放回{她|他}手裡。']],
        reward: { aff: 3 } },
      { hint: '青嵐山來信，要{她|他}回去參加劍試', aff: 60,
        lines: [['narr', '一隻青羽信鴿落在屋簷上。蘇嵐拆開信，才看了兩行，信紙就捏皺了。'], ['qing', '師父要我回山參加今年的劍試。對手……是上次贏我的那位師姊。'],
          ['qing', '{P}，我老實跟你說。上次我才不是打不過師姊！最後一劍都刺出去了，我看見師姊手腕上有舊傷，就把劍收回來了。'],
          ['qing', '結果師父說，劍修出劍的時候不可以猶豫。我沒臉待下去，就跑下山了。'], ['qing', '後來師父託人帶話，說就當是下山歷練，叫我自己想清楚。所以我才跟人家說，我是下山歷練的嘛。'], ['player', '那一劍收得好。對面站的是{妳|你}師姊，又不是木樁。'], ['qing', '你這個人，怎麼老是說這種話。']],
        reward: { aff: 4 } },
      { hint: '陪{她|他}在屋頂上練一夜的劍', aff: 72,
        lines: [['narr', '那一夜，你提著燈籠坐在屋脊上。蘇嵐把同一招練了三百遍，你燈籠裡的蠟燭換了兩根。'], ['qing', '我端盤子的時候就在想，湯不能灑，腳又不能停，那要怎麼走？'],
          ['qing', '劍也一樣吧？出得快，也要收得回來。別亂就好！'], ['narr', '最後一劍，{她|他}直刺你面門，到三寸外停住了。你手上的燈籠火苗晃都沒晃。'],
          ['qing', '看到沒！這一招就叫「三碗辣麵不灑湯」，是跑堂教我的！欸，不准笑，這名字多威風啊！']],
        reward: { attr: ['speed', 3], aff: 4 } },
      { hint: '劍試之後', aff: 85,
        lines: [['narr', '青嵐山的劍試排在入夜以後。蘇嵐一打烊就跑上山去。回來的時候，{她|他}站在客棧門口，衣角讓山上的露水打得透濕。'], ['qing', '我輸了半招。'],
          ['qing', '可是！師父當著所有人的面說：「蘇嵐這一劍，收得比誰都穩。青嵐劍派教了三十年，總算教出一個懂得收劍的弟子。」'],
          ['qing', '師父還把這個給我了。另外半截木劍！當年就放在襁褓裡，師父一直替我收著，說要等我哪天不光想著贏了，才拿給我。'],
          ['narr', '兩截木劍一對，斷口嚴絲合縫。劍身上有兩個小字：「平安」。'], ['qing', '搞了半天，把我放在山門口的那個人，就只要我平安。……{P}，我現在很平安喔。'],
          ['narr', '{她|他}紅著耳根，從包袱裡掏出一大包青嵐山的雲霧茶塞進你懷裡，小聲補了一句：「這是我趁師父不注意……咳，師父准我帶下山的！」']],
        reward: { attr: ['speed', 3], aff: 5, rep: 50, items: { tea: 6 } } },
    ],
    backstory: [
      '蘇嵐是個棄嬰。十九年前的冬天，青嵐劍派的掌門在山門外的石階上撿到一個襁褓，裡頭除了孩子，只有半截小木劍。',
      '「嵐」是掌門取的名，「蘇」是那天山下蘇家村施粥的人家的姓。掌門說，總得讓孩子有個吃過飯的地方當老家。',
      '{她|他}在山上長大。別的師兄弟收家書，{她|他}練劍。去年劍試，最後一招{她|他}看見對手的舊傷，收了劍，輸了。{她|他}沒臉待下去，自己跑下了山。師父託人帶話，說就當是歷練。盤纏快花光的時候，又打破了雲來客棧的花瓶，欠下三百文。',
      '那三百文，{她|他}用三十天的跑堂還清了。另外半截木劍{她|他}後來也拿到了。兩截合起來，刻的是「平安」。',
    ],
  },
  // ---------- 白墨 ----------
  mo: {
    title: '青石村的帳', teaser: '白墨的書箱底下，壓著一本不是客棧的帳。',
    start: { aff: 40 },
    steps: [
      { hint: '書箱底下那本發黃的帳冊', aff: 40,
        lines: [['narr', '白墨對帳，抽書抽得急了，書箱裡滑出一本發黃的帳冊。封面寫著「青石村賑糧」。'], ['mo', '……掌櫃看見了。那也好，在下就說了吧。'],
          ['mo', '在下是青石村人。九年前大旱，朝廷撥下賑糧三千石，送到村裡的，三百石。陳米，還摻了沙。'],
          ['mo', '家父是村裡的塾師。哪一戶領了多少，他一筆一筆都記著。就是這一本。'], ['mo', '那年冬天，村裡一共走了四十一個人。家父是第四十二個。'],
          ['player', '（{她|他}報數的口氣，跟平日對帳一模一樣。我一句話都接不上。）'],
          ['narr', '白墨撿起帳冊，拍掉封面上的灰，又把它放回了書箱最底下。']],
        reward: { aff: 3 } },
      { hint: '每年這個時候，白墨都想煮一鍋粥', aff: 55, need: { item: { rice: 6 } },
        lines: [['narr', '白墨說今天的粥要親自熬。書上寫「文火慢燉」，灶裡就只塞了半根細柴，三息不到火就熄了，人燻了一臉鍋灰。你憋著笑接過勺子，熬了一大鍋白粥，抬到客棧門口。'], ['mo', '當年青石村開倉放糧，就是今天。每年這一天，在下都施一鍋粥。說是一鍋，往年的錢只夠買半鍋的米。'],
          ['narr', '挑夫領了一碗，小乞丐領了一碗，趕路的腳夫也停下來領了一碗。白墨每盛一碗，嘴唇就動一動，唸的是人名。'],
          ['mo', '在下赴考的策論，回回寫的都是這本帳。考官說：「{你}一個書生，管得了天下的糧倉？」'], ['mo', '糧倉，在下確實管不了。四十二個名字，在下還背得出來。'],
          ['narr', '鍋底還剩最後一碗。你盛給白墨。'],
          ['narr', '天快黑了，領粥的人都走光了。灶裡的柴還紅著，鍋沿冒著白氣。'],
          ['mo', '賑災有個規矩，粥要熬到筷子插得住才算數。掌櫃這一鍋，插得住。'],
          ['mo', '小時候家裡也是這樣。家父要等最後一戶領完了糧，才肯坐下來吃飯。'],
          ['mo', '那年冬天，他每天都說自己在外頭吃過了。……在下信了。'],
          ['narr', '{她|他}就站在門口，一口一口喝完了。']],
        reward: { aff: 4, rep: 30 } },
      { hint: '一位過路的客人，翻了那本帳', aff: 70,
        lines: [['narr', '一位中年客人在櫃檯等房，鞋上全是塵土。那本舊帳冊剛從箱底拿出來晾，就擱在櫃檯角上。白墨起身去拿房門鑰匙，袖子一帶，把它掃到了地上。客人彎腰撿起來正要還，瞧見封面，手又收了回去。他就站在櫃檯前一頁一頁看，一頁也沒跳。'],
          [NPCQ('中年客人'), '這位帳房，這本帳能不能借本官——借在下抄一份？'], ['mo', '……閣下是？'],
          [NPCQ('中年客人'), '在下是巡按御史，奉旨來查九年前煙水三府賑糧虧空的案子。查了半年，各縣的帳冊都「恰好」走了水，一本不剩。'],
          ['mo', '這一本沒燒著。家父臨終前，把它縫進了在下的棉襖。'],
          [NPCQ('中年客人'), '三府賑糧，就剩令尊這一本帳了。在下抄完一定原樣奉還。'], ['narr', '那一夜，白墨房裡的燈亮到雞叫。{她|他}把四十二個名字工工整整另抄了一頁，夾在帳冊後面。']],
        reward: { aff: 4, attr: ['charm', 2] } },
      { hint: '京城來的消息', aff: 82,
        lines: [['narr', '邸報傳到了桃溪鎮。煙水三府的賑糧案查清了，前任知府革職下獄，朝廷補發了撫卹，青石村也立了一塊碑。'], ['mo', '碑上刻了四十二個名字。最後一個，是家父。'],
        ['mo', '往後施粥，在下就是唸漏了哪一個，也不要緊了。石頭上都有。'],
          ['mo', '御史大人來信，說可以保舉在下進都察院，當一名書吏。'], ['player', '{妳|你}要去嗎？'],
          ['mo', '在下回信說，帳已經交出去了，這場試在下就算考完了。'], ['mo', '這本舊帳，也不壓箱底了，就擺在客棧的帳冊旁邊。往後誰想剋扣伙食，或是掌櫃偷拿廚房的桂花糕沒入帳，先問問它。'],
          ['narr', '白墨把舊帳冊端端正正地擺上了帳房的架子。']],
        reward: { attr: ['charm', 4], aff: 5, rep: 80 } },
    ],
    backstory: [
      '白墨生在煙水的青石村，父親是村裡唯一的塾師，教{她|他}的第一件事是記帳：「字寫醜了不打緊，數目不能錯。」',
      '九年前大旱，賑糧層層剋扣。父親把每一戶實領的數目記成一本帳，想遞到府城。那年冬天他又病又餓，沒撐過去，臨終前把帳冊縫進了孩子的棉襖。',
      '白墨{女扮男裝、|}三次赴考，每一次的策論都繞不開那本帳，每一次都落榜。第三次，考官當場撕了卷子。{她|他}揣著僅剩的盤纏走到桃溪鎮，暈倒在雲來客棧門口。一碗熱湯把人救醒，從此就留下來管帳了。',
      '如今那本舊帳就放在客棧帳冊的旁邊。{她|他}說，聖賢書教人治天下，帳冊教人別餓著眼前的人。治天下沒考上，後面這一樣{她|他}還過得去。',
    ],
  },
  // ---------- 青苗 ----------
  miao: {
    title: '埋桃核的人', teaser: '青苗常常夢見一個聲音。',
    start: { aff: 40 },
    steps: [
      { hint: '青苗說她夢見有人在樹下說話', aff: 40,
        lines: [['miao', '吶，我昨天又作夢了。'], ['miao', '有個人蹲在地上用手挖土，挖一下說一句。說什麼呀，我聽不清楚。'],
          ['miao', '我睡了三百年，每年都夢到一次。醒來以後，胸口這裡暖暖的。'], ['miao', '人類的夢也是這樣嗎？還是……那個不是夢？'],
          ['player', '我的夢洗把臉就忘了。每年都夢到同一個人，怕不只是夢吧。']],
        reward: { aff: 3 } },
      { hint: '老桃樹的樹根底下，好像埋著東西', aff: 55,
        lines: [['narr', '青苗拉著你蹲在老桃樹下，把耳朵貼在樹根上。'], ['miao', '就是這裡！這裡的土味道不一樣，有鐵鏽的味道，還有一點點甜——欸，你別攔我，我才沒用舌頭舔，是用樹根聞的啦！'],
          ['narr', '怕磕壞了，你們拿手一點一點扒開土，扒出一只巴掌大的陶罐。罐裡是一枚生了綠鏽的小銅鈴，還有一塊刻了字的瓦片。'],
          ['narr', '瓦片上的字一筆深一筆淺，是小孩子刻的：「阿爹說種樹的時候要許願。我的願望是，這裡永遠都有人來吃飯。——桃兒」'], ['miao', '桃兒……是誰呀？'],
          ['miao', '吶，好奇怪喔。我又不認識她，胸口怎麼又暖暖的，跟作完夢一樣。']],
        reward: { aff: 4 } },
      { hint: '問問鎮上最老的人', aff: 68,
        lines: [['narr', '照槐伯說的，你帶著青苗去了鎮口，找到那位常在那裡曬太陽的九十歲老翁。聽到「桃兒」兩個字，老翁瞇起眼睛，拐杖在地上劃了好幾圈才開口。'], [NPCQ('老翁'), '這話是我太爺爺的太爺爺那一輩傳下來的。三百年前天下剛亂，雲來客棧叫兵火燒了好幾回，有一陣子就剩官道旁一間小麵鋪，勉強遮風擋雨。'],
          [NPCQ('老翁'), '東家有個小閨女，就叫桃兒。有一年鬧兵災，路上全是餓肚子的人。她爹把最後一袋麵粉全下了鍋，分給過路的吃。'],
          [NPCQ('老翁'), '小閨女沒東西可以給人，就把自己捨不得吃的一顆桃子，連著桃核埋在後院。後來……後來那個冬天，那孩子沒熬過去。'],
          ['miao', '……'], ['narr', '青苗沒吭聲。回客棧一路，她攥著你的袖子，攥得皺成一團。']],
        reward: { aff: 4, rep: 30 } },
      { hint: '那個聲音這一次聽清楚了', aff: 80,
        lines: [['narr', '夜裡，青苗抱著那枚小銅鈴坐在老桃樹下。風一吹，鈴響了。'], ['miao', '我聽清楚了。'],
          ['miao', '她說：「你要長得很高很高喔，走路的人老遠就看得到，就知道這裡有飯吃。」'], ['miao', '吶，我不是自己長出來的耶。我是桃兒許的願。'],
          ['miao', '桃兒許完願，我就在樹下睡，一睡三百年……她的願望，我有沒有做到呀？'], ['player', '妳去大堂數數，哪天沒坐滿人？'],
          ['miao', '嗯！那我要繼續長，長到比屋頂還高！吶，少掌櫃，要長高的話，今晚可以多添一碗飯嗎？'], ['narr', '青苗把銅鈴繫在桃樹最低的枝頭。從那天起，有客人進門，那枚鈴就叮地響一聲。']],
        reward: { attr: ['str', 4], aff: 5, rep: 60, items: { peach: 3 } } },
    ],
    backstory: [
      '三百年前，雲來客棧好幾次被兵火燒壞，有一陣子縮成官道旁一間小麵鋪。當時的東家有個七歲的女兒，小名桃兒。',
      '兵荒馬亂的那一年，麵鋪把最後一袋麵粉煮給了逃難的人。桃兒把自己捨不得吃的一顆桃連核埋在後院，刻了一塊瓦片許願：願這裡永遠有人來吃飯。她沒能看到那顆桃核發芽。',
      '桃核長成了樹。麵鋪一代傳一代，變成飯館，又變成客棧；每一代掌櫃也不知道為什麼，就是捨不得砍後院那棵從不開花的老桃樹。',
      '三百年的炊煙，把那個願望養成了靈。青苗在樹下睜開眼睛，聞到的第一個味道是灶房裡的麵湯。',
    ],
  },
  // ---------- 鐵山 ----------
  shan: {
    title: '平安鏢', teaser: '鐵山每個月發了月俸，總會出門一趟。',
    start: { aff: 40 },
    steps: [
      { hint: '鐵山的月俸，總是剩不下幾個錢', aff: 40,
        lines: [['narr', '月初發俸的隔天，你看見鐵山在鎮口的車馬行，把一個沉甸甸的布包交給趕車的。'], ['shan', '咳！小掌櫃！俺、俺這是託車馬行捎點桃溪土產……罷了，土產哪有叮噹響的。你都瞧見啦。'],
          ['shan', '俺有個兄弟，老周。那年他替俺擋山賊，沒回來。鏢是俺接的，路也是俺挑的。'], ['shan', '他家裡有媳婦，有個娃。俺沒臉去見人家，就每個月託人捎錢過去，名字也不敢留。'],
          ['shan', '十一年了。那娃今年該有十七歲了。'],
          ['player', '沒想過去看看他們？'],
          ['shan', '……想過。見了面，頭一句說啥？俺想到現在也沒想出來。']],
        reward: { aff: 3 } },
      { hint: '一個揹著刀的少年來投宿，打聽一個人', aff: 55,
        lines: [['narr', '傍晚，一個揹著舊單刀的少年走進客棧，開口就問：「這裡有沒有一個叫鐵山的鏢師？」'], [NPCQ('少年'), '我姓周。我爹十一年前死在鏢路上。鏢局的人說，帶隊的鏢頭丟下他，自己跑了。'],
          ['narr', '鐵山端著的一摞碗「嘩啦」一聲全碎在地上。'], ['shan', '……是俺。帶隊的是俺。'],
          [NPCQ('少年'), '我找了{你}兩年。那天到底怎麼回事，我要聽{你}親口說。'], ['shan', '小掌櫃，給這孩子開間上房，記俺帳上。……容俺想想怎麼開口。想好了，一個字都不瞞他。']],
        reward: { aff: 3 } },
      { hint: '鐵山要說出那一天的事', aff: 68, need: { item: { wine: 2 } },
        lines: [['narr', '你溫了兩碗米酒擺在石桌上。酒都涼了，鐵山那碗還是滿的。'], ['shan', '那趟押的是藥材。走到黑風口，遇上四十多個山賊。東家派來的人先跑了。'],
          ['shan', '俺腿上中了箭。{你}爹把俺推上馬，自己提著刀回頭去擋。他說：「這批藥是要救人的，總得有人送到。山哥，{你}的馬快。」'],
          ['shan', '藥，俺送到了。再回頭去找他……就只找回這個。'], ['narr', '鐵山從懷裡摸出一塊磨得發亮的銅牌，上面刻著「周」字。'],
          [NPCQ('少年'), '……那每個月捎來的錢——'], ['shan', '是俺捎的。俺沒丟下他，可活著回來的是俺。這筆帳俺欠一輩子。'],
          ['narr', '少年把銅牌翻過來，又翻過去，再開口時嗓子啞了：「我娘說，寄錢的人一定是我爹信得過的人。」'],
          ['narr', '鐵山這才端起那碗酒，一口喝乾了。']],
        reward: { aff: 4, attr: ['str', 2] } },
      { hint: '那孩子臨走前，留了一句話', aff: 80,
        lines: [['narr', '少年在客棧住了五天。鐵山每天清早拿著根擀麵杖教他刀法，罵得比當年當鏢頭還兇，罵完又悄悄叫阿蓮多給少年盛兩勺肉。'], [NPCQ('少年'), '鐵山叔，我要去縣城的鏢局當趟子手了。我爹的刀我想接著用。'],
          ['shan', '走鏢苦啊。{你}娘捨得？'], [NPCQ('少年'), '我娘說：「{你}是{你}爹信得過的人教出來的，我放心。」她還有句話帶給{你}，往後別再捎錢了，逢年過節回家吃頓飯。'],
          ['narr', '鐵山蹲在客棧門口，袖子捂著臉，肩膀一抽一抽的。那麼大的個子，縮成了一團。'],
          ['narr', '少年走到街尾，又回過頭來，朝這邊用力揮了揮手。鐵山不敢抬頭看。'],
          ['shan', '小掌櫃……俺這趟鏢押了十一年，今天總算送到了。'],
          ['shan', '老周啊，{你}看見沒有？{你}兒子比{你}還高半個頭。'],
          ['narr', '他另一隻手攥著少年留下的銅牌，攥得緊緊的，怎麼也不肯鬆開。'],
          ['player', '過年你就回去吃那頓飯。店裡有我們，少操心。'], ['narr', '鐵山吸了吸鼻子：「今兒個風真大，吹得俺眼睛疼。」說完，他把少年留下的那塊銅牌釘在自己的房門上，左看右看，釘得端端正正。']],
        reward: { attr: ['str', 4], aff: 5, rep: 70, gear: ['weapon', 'gauntlet'] } },
    ],
    backstory: [
      '鐵山年輕時在擂台上打出了名號，後來進了鏢局，從趟子手一路做到鏢頭，沒丟過一趟貨。同行都叫他「鐵秤砣」：沉、穩、壓得住。',
      '十一年前的黑風口，他押一批救疫的藥材遇上山賊。結義兄弟老周把中箭的他推上馬，自己回頭斷後。藥送到了，人沒回來。',
      '鏢局對外說是「鏢頭先走」，他一句也沒辯。他辭了鏢頭，半輩子的積蓄和往後每個月的工錢，都不署名捎給老周的遺孀。自己走到哪裡算哪裡，走到桃溪鎮，在雲來客棧坐下來喝了一碗熱湯，就沒再往前走。',
      '那把刻著「平安」的玄鐵刀，原本是一對，另一把在老周手裡。如今老周的兒子揹著它，走的還是那條鏢路。',
    ],
  },
});

Object.assign(MATE_QUESTS, {
  // ---------- 胡九娘 ----------
  jiu: {
    title: '第九條尾巴', teaser: '月圓的夜裡，九娘一個人坐著，不知在數什麼。',
    start: { aff: 45 },
    steps: [
      { hint: '月圓的夜裡，屋頂上的影子', aff: 45, cond: () => G.weather !== 'rain' && G.weather !== 'snow',
        lines: [['narr', '打烊以後，你推開大門，想到外頭吹吹風。'],
          ['narr', '才走出幾步，頭頂上有人輕輕笑了一聲。'],
          ['narr', '月圓的夜裡，胡九娘坐在屋頂上，影子在瓦片上拖出老長。影子裡有一條一條的狐尾，正來回掃著。'],
          ['player', '（我揉了揉眼睛。影子是真的，尾巴也是真的，雪白的一條一條，就攤在瓦片上。）'],
          ['jiu', '小掌櫃，偷看姑娘家的尾巴，可是要負責的。'],
          ['jiu', '你數數看。……對，只有八條。'],
          ['player', '（我數了兩遍，兩遍都是八條。最邊上空著一塊，剛好還放得下一條。）'],
          ['narr', '一片雲飄過來，月亮暗了一下。九娘臉上還在笑，好一會兒沒有說話。'],
          ['jiu', '人人都喊九娘，奴家也懶得糾正。想問少的那條哪去了，是吧？'], ['jiu', '呵，大堂那種兩文錢一碗的糙酒，打發不了奴家。等你請得起一壺夠好的，再來問。']],
        reward: { aff: 3 } },
      { hint: '她說要一壺夠好的酒', aff: 60, need: { item: { wine: 3, osmanthus: 1 } },
        lines: [['narr', '你用月桂花泡了一壺米酒，溫好了端上屋頂。九娘接過去先聞，聞了兩回才捨得沾唇。'], ['jiu', '桂花酒啊。那個人也泡過，手藝嘛，比你差遠了。'],
          ['jiu', '五百年前奴家渡劫沒渡過去，拖著半條命倒在一間麵鋪的後門口。掌櫃的年紀輕輕，眉頭老皺著，把奴家當野狗，餵了一碗麵。'],
          ['jiu', '奴家在他灶邊養了一整個冬天的傷。開春他染上時疫，燒得人事不省，鎮上的大夫都叫人備棺材了。'],
          ['jiu', '狐族的尾巴，一條就是一條命，修起來要好多年。'], ['jiu', '奴家咬斷了一條尾巴，塞進他的被窩裡就走了。第九條呢，那一年才剛修出來。']],
        reward: { aff: 4, attr: ['charm', 2] } },
      { hint: '灶房的樑上，好像藏著什麼', aff: 72,
        lines: [['narr', '九娘難得走進灶房一次。她站在灶前仰著臉，盯住那根讓油煙燻黑的主樑。'], ['jiu', '小掌櫃，搬張梯子來。別看奴家，油煙燻壞了毛，你賠？那上頭有奴家的味道。'],
          ['narr', '樑上有個暗格，裡頭一只小木匣。掀開匣蓋，一綹雪白的狐毛，五百年了還是又軟又亮。狐毛底下壓著一張泛黃的紙。'],
          ['narr', '「不知是哪一位仙家救了我一命，只留下這樣東西。我拿不出什麼報答，只能把這間鋪子好好開下去，也交代子子孫孫，凡是有客人上門，不問來歷，先奉上一碗熱食。恩人哪天路過，請進來坐一坐。——雲氏」'],
          ['jiu', '……這個傻子。'], ['jiu', '奴家還當他早忘了。不問來歷，先上一碗熱的。這規矩守了五百年，敢情是等奴家來吃的。'],
          ['narr', '她把那張紙照著原來的摺痕摺回去，摺錯了一道，又攤開重摺。']],
        reward: { aff: 5, rep: 40 } },
      { hint: '那條尾巴要不要拿回來', aff: 85,
        lines: [['narr', '九娘捧著木匣，在屋頂上坐了一整夜。'], ['jiu', '小掌櫃，這條尾巴還認得主人。奴家點個頭它就回來了。九條齊全，再去渡一次劫，說不定就成仙了呢。'],
          ['jiu', '可它在這根樑上待了五百年。客棧讓兵火燒壞過好幾次，就這根主樑沒倒，灶火也沒斷過。路過的道士都說，這裡氣運旺得很。'],
          ['jiu', '你說，奴家要是把它拿走了，這屋頂還撐不撐得住？'], ['player', '撐得住。真塌了，還有我們幾個拿肩膀頂著。'],
          ['jiu', '呵，嘴倒是越來越甜了。'], ['narr', '她把木匣放回樑上的暗格，拿袖口抹了抹匣蓋，合上了。'],
          ['jiu', '成仙有什麼好？天上可沒人皺著眉頭，端麵給一隻野狗。八條就八條吧，梳起來還省事。']],
        reward: { attr: ['charm', 4], aff: 5, rep: 70 } },
    ],
    // v160：玄尾在擺酒之前就倒下的（G.dungeon.flags.jiuLate，story-05 那一段設的），最後一句換掉
    get backstory() { return MATE_QUESTS.jiu.story160(typeof G !== 'undefined' && G && G.dungeon && G.dungeon.flags && G.dungeon.flags.jiuLate); },
    story160: (late) => [
      '胡九娘活了五百多年。狐族修尾，修滿九尾就要渡劫，過了就是天狐。她是族裡三千年來修得最快的一個。',
      '第一次渡劫她敗了，拖著重傷倒在人間一間麵鋪的後門。麵鋪的年輕東家姓雲，把她當成受傷的野狗，餵了一碗麵，說：「吃飽了，就不疼了。」',
      '那年開春，東家染上時疫，病得快不行了。她咬斷剛修成的第九條尾巴，換回他一條命，不告而別。從此只有八尾，別人喊她九娘，她照樣應。',
      '雲家的祖訓「凡有來客，不問來歷，皆奉熱食一碗」，傳了五百年。那綹狐毛至今藏在灶房的主樑上，護著這間客棧的灶火不滅。她說，就讓它待在那裡吧。',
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
        lines: [['narr', '鐵兒攤開一張圖紙，紙都脆了，邊角一碰就掉渣。上面畫著一把劍，劍身修長，有一處拿墨塗掉了，旁邊批了兩個字：「不對」。'], ['tie', '這是我爹最後那把劍的圖。他畫了十幾年，改了一百多次。'],
          ['tie', '我爹的眼睛是爐火燻壞的。看不見了，他就天天摸著這張圖，說缺一塊隕鐵。'],
          ['tie', '我就想不通！後來我們真找到過一小塊隕鐵，他摸了摸，還是說「不對」。到底哪裡不對啊！']],
        reward: { aff: 3 } },
      { hint: '她想在後院起一座像樣的爐子', aff: 55, need: { stone: 12 },
        lines: [['narr', '鐵兒向你要了一批石材，三天就在後院砌起一座半人高的鍛爐。爐口本來要對著老桃樹，是你死命攔下來的。'], ['tie', '好了！風箱是我自己做的，火能燒到發白，拿來烤地瓜肯定一息就焦！'],
          ['tie', '少掌櫃，我要把我爹那把劍打出來。照著圖打，一錘都不差！'], ['narr', '爐火燒了七個晚上。第七夜，一把修長的劍胚浸進水裡淬火，「嗤」的一聲，白氣還沒散，劍身已經從中間裂成兩截。'],
          ['tie', '又裂了。我爹當年也是照著圖打，打一把裂一把。'], ['tie', '是我的錘不夠穩？還是這張圖，根本就打不出來？'],
          ['player', '我在旁邊看了七個晚上，妳的錘穩得很。把圖拿來，再看一次。']],
        reward: { aff: 4, attr: ['str', 2] } },
      { hint: '圖紙的背面，好像還有字', aff: 70,
        lines: [['narr', '你把那張圖紙拿到燈下。火光從背面透過來，塗黑的那一塊底下，浮出了原本的線條。'], ['player', '鐵兒，妳看。塗掉的這塊是劍刃。這把劍原本畫的就沒開鋒。'],
          ['tie', '沒有鋒？那還算什麼劍……等等。'], ['narr', '圖紙背面的角落，有一行快褪光的小字：「送給阿蘅。妳說這輩子不想再傷人了，那我就打一把不傷人的劍給妳。」'],
          ['tie', '阿蘅……是我娘的名字。'], ['tie', '我娘是走江湖的劍客，生下我沒多久就走了，再也沒回來。我爹從來不提她。'],
          ['tie', '要送的人不在了，劍打得再好也沒人收啊。難怪他怎麼打都說「不對」。'],
          ['tie', '我爹真是的。這種事跟我說一聲不就好了。']],
        reward: { aff: 5 } },
      { hint: '最後一爐火', aff: 82, need: { stone: 6 },
        lines: [['narr', '這一次，鐵兒沒有照圖。她閉著眼睛，一錘一錘地敲，敲一下就側過耳朵聽一下。'], ['tie', '我爹看不見以後，都是用聽的。他說，鐵想變成什麼樣子，它自己會告訴你。'],
          ['narr', '天亮的時候，劍打好了。沒有鋒，也沒有尖，握在手裡沉甸甸的。'],
          ['narr', '她把劍橫過來，讓剛升起來的日頭照著看。劍身很亮，兩邊都是圓的，摸上去不扎手。'],
          ['tie', '不傷人的劍……爹，我替{你}打完了！阿娘哪天要是路過，進門就看得到。'],
          ['player', '妳爹要是摸到這一把，總不會再說「不對」了吧。'],
          ['tie', '……嗯。他會從劍柄一路摸到劍尖，摸完再摸一遍，然後說：「就是這個。」'],
          ['tie', '少掌櫃，這把劍掛大堂好不好？掛高一點！大家吃飯抬頭就看得見！'], ['narr', '無鋒劍掛上了大堂的橫樑。來往的江湖客抬頭瞧見它，嗓門都收了收，有人還把擱在桌上的刀挪到凳子底下。'],
          ['tie', '嘿嘿，下一把打什麼呢……先把阿蓮姊那把歪了柄的鍋鏟修好吧！這次我給她鍛成玄鐵實心的，保證再也撬不歪——咦，少掌櫃你幹嘛替她捏把汗？']],
        reward: { attr: ['str', 4], aff: 5, rep: 80 } },
    ],
    backstory: [
      '姜家世代鑄劍，傳到鐵兒的父親姜爐生，已經是第七代。姜爐生年輕時打的劍吹毛斷髮，江湖上很多人求都求不到。',
      '他娶了個女劍客，名叫阿蘅。阿蘅厭了廝殺，說這輩子不想再傷人，他就答應給她打一把「不傷人的劍」。光是圖就畫了十幾年。',
      '鐵兒出生後不久，阿蘅為了了結一樁舊怨獨自離家，從此音訊全無。姜爐生再也沒提過妻子，只是一把接一把地打那把劍，打到爐火燻瞎了眼，還在說「不對」。',
      '鐵兒以為父親缺的是一塊天外隕鐵，為此闖進了後山礦坑。後來她在燈下看懂了那張圖。那把無鋒的劍，如今掛在雲來客棧的大堂。',
    ],
  },
  // ---------- 玄塵 ----------
  xuan: {
    title: '亂葬崗的三天三夜', teaser: '玄塵一直想不通，那三天屍群為什麼沒有撲上來。',
    start: { aff: 40 },
    steps: [
      { hint: '那三天三夜，有一件怪事', aff: 40,
        lines: [['xuan', '少掌櫃，貧道有件事，越想越不對，打坐都坐不安穩。'], ['xuan', '上次在亂葬崗，屍群圍了貧道三天三夜。貧道的符第一晚就快貼光了，剩一張捏在手裡沒敢貼。'],
          ['xuan', '一張符哪擋得住那麼多。可後頭那兩天，它們就圍在那裡，一步也沒再靠近。'], ['xuan', '貧道本來以為，是自己道行高深、一身正氣，鎮住了妖邪……咳。可貧道出門前替自己卜了個「大吉」，一頭就撞進亂葬崗。傳音符都能畫成鬼畫符，哪來的正氣。'],
          ['xuan', '那它們到底在怕什麼？還是說，在讓著什麼？']],
        reward: { aff: 3 } },
      { hint: '給師父的傳音符，這次要畫得端正', aff: 55,
        lines: [['narr', '玄塵淨了手點上香，蘸飽硃砂，屏著氣畫了一道傳音符。這一回一筆都沒歪。'], ['xuan', '師父！徒兒想問，當年您是在哪裡撿到徒兒的？'],
          ['narr', '符紙燒成了灰，青煙繞著屋樑轉了兩圈，裡頭才傳出一個蒼老的聲音。'], [NPCQ('師父的聲音'), '咦？這道傳音符居然沒燒著為師的鬍子，看來{你}是認真了。{你}終於問了。二十年前，荒山上不太平，為師上山收屍，在亂葬崗聽見了{你}的哭聲。'],
          [NPCQ('師父的聲音'), '那裡有一座新墳，墳前放著個襁褓。四周趴著幾十具行屍，圍成一圈，沒有一具越過那座墳。'],
          [NPCQ('師父的聲音'), '說{你}是死人堆裡抱回來的，為師沒騙{你}。至於那座墳是誰的……{你}自己回去看吧。'], ['xuan', '……'],
          ['narr', '青煙散了。玄塵還跪在原地，手裡捏著燒剩的符灰。']],
        reward: { aff: 4, attr: ['charm', 2] } },
      // v156（2026-12-19 使用者要求）：寫清楚是白天去上墳，不是夜裡去探亂葬崗（演出在 art-08 的亂葬崗白天）
      { hint: '白天陪玄塵回亂葬崗上墳', aff: 70, need: { item: { tea: 2, rice: 2 } },
        lines: [['narr', '挑了個晴朗的上午，你煮了兩碗清茶泡飯裝進食盒，陪玄塵回了一趟亂葬崗。大白天的，就是一片荒坡，野草長到膝蓋。'], ['narr', '{她|他}當初被困的那塊空地，正中央有一座小墳，塌了半邊。墓碑上的字風化得差不多了，只認得出兩行：「……氏之墓」「願吾兒平安長大」。'],
          ['xuan', '那三天，貧道就是背靠著這塊碑才撐過來的。'], ['xuan', '那時候貧道還嫌它硌背。'],
          ['narr', '玄塵跪下去，雙手捧起一碗泡飯。'],
          ['narr', '飯還是熱的。風從山坡上吹過來，把墳頭的草吹得沙沙響。'],
          ['xuan', '……娘。孩兒來晚了。孩兒現在頓頓都吃得飽，您不用擔心。'],
          ['xuan', '師父待孩兒很好。孩兒畫符，十張歪九張，他罵歸罵，從來沒讓孩兒餓過一頓。'],
          ['player', '（碑上寫著「願吾兒平安長大」。{她|他}真的平安長大了。）'],
          ['xuan', '這碗是少掌櫃煮的。您趁熱吃，孩兒陪您。'],
          ['narr', '{她|他}把泡飯端端正正擺在墳前，磕了三個頭。另一碗{她|他}就坐在墳邊吃完了。'],
          ['player', '（我沒有催{她|他}。食盒空了，我們在墳邊坐到太陽偏西才回去。）']],
        reward: { aff: 5 } },
      { hint: '一道從來沒畫成過的符', aff: 82,
        lines: [['narr', '接連三個晚上，玄塵一下工就把自己關在房裡。門再開的時候，袖口上全是硃砂，手裡捧著一道符。一筆到底，中間沒斷過。'], ['xuan', '這是「安魂符」。道觀裡最難畫的就是它，師兄們都說，貧道一輩子也畫不出來。'],
          ['xuan', '師父說，畫這道符，道行深淺不頂用，得真心想讓一個人安息。貧道以前心裡沒有這個人。'],
          ['narr', '那天夜裡，亂葬崗上亮起一點金光，亮到三更才暗下去。從那以後，這一帶的遊魂行屍再沒靠近過桃溪鎮半步，那座小墳上長滿了青草。'],
          ['xuan', '少掌櫃，貧道當初下山，是想證明自己不笨。那三天沒死成，還當是自己本事大。是有人替貧道擋著那一圈行屍，擋了二十年。'],
          ['xuan', '往後貧道也得替她好好護著別人。先從這間客棧護起！'], ['narr', '玄塵在客棧門口那道歪歪扭扭的鎮宅符旁邊，又貼上了一道端端正正的新符。至於舊的那張，{她|他}說撕了可惜，剛好當作「前後對照」。']],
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
        lines: [['narr', '半夜，灶房飄出一股焦甜的香氣。金鈴守著一只小砂鍋，鍋裡是再普通不過的白糖粥。'], ['jinling', '看什麼看！半夜三更不睡覺，本小姐只是、只是在試這口破砂鍋受火勻不勻！'],
          ['jinling', '……好啦。這是我娘以前煮的粥。金鼎樓的菜譜上找不到，我爹說上不了檯面。'],
          ['jinling', '我七歲那年，我娘離開了家。走的前一晚，就煮了這麼一鍋粥，坐在旁邊看我吃完。'], ['jinling', '我煮了十幾年，怎麼煮都不對。明明就米、水、糖，三樣東西！'],
          ['player', '下回煮就叫我來嚐。多一條舌頭，總比妳一個人猜強。']],
        reward: { aff: 3 } },
      { hint: '她想再煮一次，這次要你幫忙嚐', aff: 55, need: { item: { rice: 4, sugar: 3 } },
        lines: [['narr', '金鈴一口氣煮了四鍋白糖粥，盯著你一鍋一鍋地嚐。喝到第四碗，你的牙根都甜軟了。'], ['jinling', '不許擺那張臉！怎麼樣？這鍋我用了三種糖，米是泡過的，火候分三段——'],
          ['player', '好吃。就是太講究了，哪有人煮這個哄孩子。'], ['jinling', '那你煮！'],
          ['narr', '你煮第五鍋，她在旁邊挑毛病，從水多挑到勺子拿反。你一分心，鍋底燒焦了。她舀起一口送進嘴裡，勺子就含在那裡沒拿出來。'],
          ['jinling', '……就是這個味道。我娘煮粥的時候，手上還抱著我，哪顧得了火。那鍋粥，鍋底本來就是焦的！'],
          ['jinling', '我爹嫌她連粥都煮不好。我、我就愛刮鍋底那一層焦糖，不行嗎。'], ['narr', '她低著頭把那鍋粥吃完，勺子刮著鍋底，刮得乾乾淨淨。你背過身去刷那四只鍋，沒回頭。']],
        reward: { aff: 4, attr: ['cook', 2] } },
      { hint: '一位獨自投宿的婦人，點了一籠蝦餃', aff: 70,
        lines: [['narr', '一位穿著樸素的婦人獨自來投宿，別的都不點，只要了一籠蝦餃。她夾一顆，擱下筷子坐一坐，再夾一顆。剩最後一顆的時候，她看了又看，才送進嘴裡。'], ['narr', '第二天清早，婦人已經退了房。枕頭上留著幾枚銅錢，和一張摺得整整齊齊的字條。'],
          ['jinling', '「蝦餃的皮妳多擀了三遍。跟小時候一個樣，做什麼都要比別人多做三遍。妳的菜有味道了。鄰縣的柳橋頭有個賣粥的攤子，妳要是路過的話——不路過也不要緊。」'],
          ['jinling', '……這個字。這個字是……'], ['jinling', '她來過了。她吃了我做的蝦餃。她、她怎麼不叫我一聲！'],
          ['narr', '金鈴攥著字條追到鎮口。官道上不見人影，只有早晨的霧。'],
          ['narr', '她連圍裙都沒解，站在路中間直喘氣。霧很厚，路的那一頭什麼也看不見。'],
          ['jinling', '一籠蝦餃，她吃了快一個時辰。我還在灶房裡嫌她慢，說這位客人是不是來佔位子的。'],
          ['player', '字條上寫了地方。鄰縣，柳橋頭。'],
          ['jinling', '我看得懂字！……「不路過也不要緊」，哪有人這樣寫的。'],
          ['narr', '她把字條重新摺好，按在胸口上，一直站到日頭出來，霧都散了。']],
        reward: { aff: 5 } },
      { hint: '柳橋頭的粥攤', aff: 82,
        lines: [['narr', '金鈴向你告了一天假。傍晚回來的時候，她的眼睛是腫的，手裡提著一只舊砂鍋。'], ['jinling', '我去了柳橋頭。那個粥攤就一丁點大，三張板凳。'],
          ['jinling', '我站了半個時辰，一句話都說不出來。她看了我一眼，就舀了碗粥放在我面前。鍋底燒焦的那一層，全刮給我了。'],
          ['jinling', '她說，當年是我爹放的話，她要走可以，孩子得留下來學手藝，不然金家的灶沒人接。……她沒有不要我。'],
          ['jinling', '她還說：「妳爹教妳怎麼贏。娘沒什麼本事，就會叫妳吃飽。」'], ['jinling', '哼，她煮的粥比我差多了，米沒泡透，鍋底也還是焦的。我吃了兩碗。你笑什麼，我餓了不行啊！'],
          ['player', '灶台上給妳空一個位子，那只砂鍋就放那兒。'],
          ['narr', '那只舊砂鍋就這麼擱在了雲來客棧的灶台上。每個月總有一天，客棧的早點是一鍋白糖粥，鍋底有點焦。不賣錢，誰來了都能舀一碗。']],
        reward: { attr: ['cook', 4], aff: 5, rep: 80 } },
    ],
    backstory: [
      '金鼎樓的東家金大福白手起家，信奉的只有一個字：贏。他娶了一個擺粥攤的女子，卻嫌她的手藝上不了檯面。',
      '金鈴七歲那年，母親離開了金家。條件是孩子留下。臨走的前一晚，母親抱著她煮了一鍋白糖粥，鍋底煮焦了。',
      '之後十五年，金鈴學刀工、學火候、學擺盤，十六歲掌勺，二十二歲名震一方。食客說她的菜「挑不出毛病」，她卻最恨另一句評語：「只有技巧，沒有味道。」',
      '她圍裙口袋裡總藏著幾顆糖，心煩就偷偷含一顆。這毛病是跟母親學來的，她自己還沒發現。鄰縣柳橋頭的粥攤，如今每個月都會收到一籠雲來客棧的蝦餃。',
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
          ['shenyan', '醒來，阿墨不見了。他才五歲。'],
          ['shenyan', '搜山的人只找回這把鐮刀，旁邊有狼的腳印。衙門說是狼叼走的。三天，結案。'],
          ['narr', '沈硯從懷裡摸出一塊舊木牌，上面刻著一個「硯」字，最後一筆多拖了一道小尾巴。'],
          ['shenyan', '我爹刻的，一人一塊。他說，硯跟墨要放在一起才寫得出字。阿墨那塊掛在脖子上，沒找到。'],
          ['shenyan', '我爹進山找他，殉職了。家裡剩我和我娘。'], ['shenyan', '我當捕快，查了七年的案子。就這一件查不到。']],
        reward: { aff: 3 } },
      { hint: '沈硯想回一趟老家', aff: 55, need: { item: { flour: 4, chili: 2 } },
        lines: [['narr', '沈硯要回鎮外的老家一趟。你揉好麵團、包了一把辣椒，跟{她|他}一起去。'], ['narr', '那是兩間舊瓦房。一位頭髮花白的婦人坐在門檻上挑菜，屋裡的桌上擺著三副碗筷。'],
          [NPCQ('沈大娘'), '硯兒回來啦？快點快點，阿墨的麵要多放辣，他採完藥回來就要吃的。'], ['shenyan', '……好，娘。我來放。'],
          ['player', '（{她|他}接得很順，連頓都沒頓。這句話不知道答過多少年了。）'],
          ['narr', '你擀麵、下鍋。沈硯往第三只碗裡加辣油，一勺，兩勺，碗邊濺了一滴也拿指頭抹乾淨。'],
          ['shenyan', '那一年以後，我娘就這樣了。清楚一陣，糊塗一陣。糊塗的時候，阿墨就只是上山還沒回來。'], ['shenyan', '我吃麵都加兩勺辣油……是替他吃的。他最愛吃辣。'],
          ['narr', '第三碗麵涼透了。沈硯把它端過來，吃得一根都不剩。']],
        reward: { aff: 4 } },
      { hint: '那一天其實是誰該上山', aff: 70,
        lines: [['narr', '從山上下來，沈硯順路帶你回了一趟老家。夜裡，沈大娘難得清醒，拉著你的手不肯放。沈硯在門外劈柴，隔著一扇門板，屋裡說什麼都聽得見。'], [NPCQ('沈大娘'), '掌櫃的，硯兒心裡有個疙瘩，擱了十七年了。'],
          [NPCQ('沈大娘'), '硯兒總當是{她|他}睡著了，才沒看住弟弟。其實是我。那天夜裡我燒糊塗了，嘴裡直念，要是有後山那種退燒的草就好了。'],
          [NPCQ('沈大娘'), '天快亮的時候，阿墨跑到我床邊說：「娘，我去採那個草。別叫醒{阿姊|哥}，{她|他}守了一整夜。我採一把就回來。」'],
          [NPCQ('沈大娘'), '我聽見了。我燒得手都抬不起來，沒攔住他。'],
          [NPCQ('沈大娘'), '這些話我不敢講。怕一講出來，自己先撐不住。可也不能再讓硯兒一個人扛了。'],
          ['narr', '門外的劈柴聲停了，再沒響起來。'], ['shenyan', '……娘。十七年，妳也是一個人扛的。'],
          ['narr', '沈硯走進屋裡，在母親面前跪了下來。'],
          ['narr', '母{女|子}兩個抱在一起，哭出了聲。十七年來這是第一次。'],
          [NPCQ('沈大娘'), '娘糊塗的時候，嘴裡只唸著阿墨。……委屈{妳|你}了，硯兒。'],
          ['shenyan', '不委屈。他是我弟弟。妳唸他，我也想聽。'],
          [NPCQ('沈大娘'), '下次回來，娘給{妳|你}煮一碗不辣的。{妳|你}從小一點辣都不敢碰，娘記得的。'],
          ['narr', '沈硯的帽子滾到桌腳邊，沒有人去撿。桌上那盞燈，一直亮到半夜。']],
        reward: { aff: 5, attr: ['str', 2] } },
      { hint: '那把鐮刀該放在哪裡', aff: 82,
        lines: [['narr', '沈硯把母親接到了桃溪鎮，在客棧後街租了一間小屋。'], ['shenyan', '少掌櫃。那把鐮刀我已經磨乾淨了。'],
          ['shenyan', '我當捕快，是想給自己一個交代。人越抓越多，欠阿墨的一點也沒少。'],
          ['shenyan', '現在我就想多巡一條街。鎮上說不定就有一戶人家，不必替回不來的人多擺一副碗筷。'],
          ['narr', '{她|他}把鐮刀掛在客棧的柴房門口。從此鎮上的孩子上山摘野果，都得先在沈捕快面前站成一排點名，帶了幾個饅頭都要記進簿子。盤查江洋大盜，也就這個陣仗。'],
          ['shenyan', '我娘說，桌上還是擺三副碗筷。第三副是留給你的。……辣油自己加。'],
          ['player', '好。那我每次都加兩勺。'],
          ['narr', '沈硯的嘴角彎了一下，馬上又板回去：「辣油貴。兩勺以上，自帶辣椒。」']],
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
      { hint: '有一段書她從來不說完', aff: 40,
        lines: [['narr', '柳如煙說《鎖麟囊》，說到「一霎時把七情俱已昧盡」那一句時，醒木猛地一拍，硬生生拐成了「且說張三在酒樓偷喝了三碗老醋」，拐得滿堂看客手裡的瓜子都停在半空。'], ['ruyan', '噗，少掌櫃耳朵真尖，我拐得這麼硬，還是叫你聽出來了。……那一折我說不下去。'],
          ['ruyan', '那是我師姊的戲。我們戲班叫「慶雲班」，她是當家花旦。我嘛，台邊打板的小丫頭一個。'],
          ['ruyan', '戲班散的那一天，台上唱的就是這一折。師姊唱到一半，台塌了。'], ['ruyan', '後來的事記不清了。就記得師姊那一句沒唱完。我一說到那裡，嗓子也跟著卡住。']],
        reward: { aff: 3 } },
      { hint: '她的本子裡，夾著一張戲單', aff: 55,
        lines: [['narr', '柳如煙的小本子裡夾著一張戲單，燒焦了半邊。上面十幾個名字，大半拿硃筆圈了起來。'], ['ruyan', '圈起來的都找著了。琴師在煙水澤開了間胡琴鋪，武生改行押鏢去了，丑角……丑角前年過世了，我去給他上了香。'],
          ['ruyan', '少掌櫃當我到處收集故事，是圖好玩？我是在打聽他們。說書的走到哪裡都有人搭話，打聽人最方便。'],
          ['ruyan', '就剩這一個還沒圈。我師姊，雲秋聲。'], ['ruyan', '戲台塌下來的時候，是她把我推出去的。是死是活我都不知道。別人的結局我說過幾百個，自己這一個我不敢聽。'],
          ['player', '那就先不聽。哪天有了消息，我陪妳一塊聽。']],
        reward: { aff: 4 } },
      { hint: '一位住客，哼著一段熟悉的調子', aff: 70,
        lines: [['narr', '夜裡，樓上客房傳來一段低低的哼唱。柳如煙手裡的茶杯「噹」地落在桌上。'], ['ruyan', '這個過門！這是慶雲班自己改的過門，外頭沒人會！'],
          ['narr', '哼歌的是個獨自跑買賣的貨郎。他說，調子是在北邊三百里外的臨河鎮學來的。那裡茶館有位女先生，眼睛看不見，不唱戲只說書，每次開場前都要哼這麼一段。'],
          [NPCQ('貨郎'), '那位女先生有個怪規矩，說到最精彩的地方，一定留半句不說。她說，另外那半句在她師妹那裡。'],
          ['ruyan', '……'], ['narr', '柳如煙「唰」地展開摺扇，擋住了臉。扇骨在她手裡咯咯地響，扇子一直沒放下來。'],
          ['ruyan', '少掌櫃，我想去一趟臨河鎮。……這一回的結局，我得自己去聽。']],
        reward: { aff: 5 } },
      { hint: '把那半句接上', aff: 82,
        lines: [['narr', '柳如煙去了一趟臨河鎮。回來的那天晚上，她歇都沒歇，換了身素淨衣裳，就走上了大堂的書台。'], ['ruyan', '各位看官，今晚說一段新書。這段書得兩個人說，一個在三百里外，一個就在這兒。'],
          ['ruyan', '從前有個戲班子，戲台塌下來的那一瞬，當家花旦把台邊打板的小丫頭推了出去，自己卻被橫樑砸傷，從此雙目失明。她怕拖累旁人，一個人悄悄走了，往後改行說書，每回說到緊要處總留半句。'],
          ['ruyan', '小丫頭找了她十二年。見著面那天，花旦伸手摸她的臉，從額頭摸到下巴，說：「妳的板還是打快了半拍。」'],
          ['narr', '說到這裡，她停住了。台下有人小聲問：「後來呢？」'],
          ['ruyan', '後來啊，小丫頭說：「師姊，妳每回都留半句。那半句，今天晚上我來說。」'],
          ['narr', '她把醒木一拍。這一次，那一折《鎖麟囊》從頭說到尾，一個字都沒換。滿堂連瓜子都沒人嗑。'],
          ['narr', '等她合上扇子，叫好聲差點把屋頂掀掉。'],
          ['ruyan', '少掌櫃，師姊不搬過來，她說臨河鎮的茶客離不開她。不過我們說好了，往後靠書信往來，她寫上半句，我寫下半句，湊一部《慶雲班》出來。'],
          ['ruyan', '對了，信差的腳錢先記在客棧帳上。放心，書裡我把少掌櫃寫成英明神武的大東家，這筆潤筆費你穩賺不賠！']],
        reward: { attr: ['charm', 4], aff: 5, rep: 90 } },
    ],
    backstory: [
      '柳如煙是「慶雲班」班主在柳樹下撿來的孩子，所以姓柳。她在戲台邊長大，五歲學打板，七歲就能把整本戲文背下來。',
      '當家花旦雲秋聲大她九歲，把她當親妹妹帶。她的說書底子，其實是雲秋聲哄她睡覺時一段一段講出來的。',
      '十二年前，戲班在一座年久失修的廟台上演《鎖麟囊》，台塌了。雲秋聲把她推了出去。混亂之後戲班散了，她以為師姊死了，又不敢信。',
      '她改行說書，走遍南北，一邊收集奇聞，一邊在一張燒焦的戲單上圈名字。最後一個名字，是在雲來客棧的樓梯口，靠一段只有慶雲班的人才會哼的過門找到的。',
    ],
  },
  // ---------- 艾山 ----------
  aishan: {
    title: '第三段歌', teaser: '艾山母親的那首歌，他每回只唱兩段。',
    start: { aff: 40 },
    steps: [
      { hint: '那首歌總是唱到一半就停', aff: 40,
        lines: [['narr', '艾山在後院烤肉，哼著母親的歌。唱完第二段，他停了一下，又從頭唱起。'], ['aishan', '少掌櫃聽出來了？對，這首歌有三段，我只會兩段！'],
          ['aishan', '第三段我娘只在沒人的時候唱。我小時候裝睡偷聽過，調子記住了，詞一句都聽不懂。那不是我們那邊的話。'],
          ['aishan', '她走得早。駝隊裡的老人，我一個一個問過，沒人會唱。'], ['aishan', '所以每回唱完第二段，我就不曉得往哪裡走了。只好從頭再來！']],
        reward: { aff: 3 } },
      { hint: '香料袋的夾層裡，縫著東西', aff: 55,
        lines: [['narr', '艾山想了幾天，還是把香料袋夾層的線一針一針挑開了。裡頭縫著一小塊硬東西。'], ['narr', '是一塊桃木小牌，磨得很薄，上面刻著一個漢字「蓁」。背面刻著水波，水上一座三孔石橋。'],
          ['aishan', '漢字？我娘……她頭髮是黑的，眼睛也是黑的。駝隊的人都說她是東邊嫁過來的，她自己從來不提。'],
          ['lian', '艾山大哥，這座三孔橋，怎麼跟我們鎮口桃溪上的那一座一模一樣呀？'], ['aishan', '……什麼？']],
        reward: { aff: 4 } },
      { hint: '烤一隻羊腿，請鎮上的老人來吃', aff: 68, need: { item: { lamb: 3, cumin: 2 } },
        lines: [['narr', '你和艾山烤了一整隻羊腿，把鎮上六十歲以上的老人全都請來了。艾山怕老人家啃不動，特地拿切羊大刀把肉片得跟紙一樣薄，又順手撒了半罐孜然，嗆得幾位大爺邊打噴嚏邊喊香。酒過三巡，艾山站起來，哼出了第三段的調子。'], ['narr', '幾位老人的筷子都停了。角落裡，一位老婆婆抖著嗓子跟著唱了起來。'],
          [NPCQ('老婆婆'), '「桃溪水，三孔橋，橋下的阿妹洗衣裳……」這是我們桃溪的採菱歌呀！後生，{你}打哪兒學來的？'],
          [NPCQ('老婆婆'), '等等，三十多年前，橋頭葉家有個閨女叫阿蓁，跟著一支過路的駝隊走了。她娘哭了半年。全鎮的採菱歌，就數那閨女唱得最好聽。'],
          ['aishan', '阿蓁……蓁。'], ['narr', '艾山手裡的鐵籤掉進了炭火裡，濺起一蓬火星。駝道上的城他全走遍了，最後留下來的這個小鎮，是他娘長大的地方。']],
        reward: { aff: 5, rep: 40 } },
      { hint: '橋頭的那戶人家', aff: 80,
        lines: [['narr', '橋頭的葉家只剩一座空院子，院裡一棵老桃樹。鄰居說，葉家的老太太十年前過世了，臨終還在念那個遠嫁的女兒。'], ['aishan', '我來晚了十年。'],
          ['narr', '艾山在空院子裡走了一圈，對著那棵老桃樹站定，把母親的歌從頭唱到尾。三段，一句也沒少。第三段的詞是老婆婆一句一句教給他的。'],
          ['aishan', '阿娜說，迷路的時候唱這首歌，駱駝就會帶你回家。'], ['aishan', '我還以為她說的家是沙漠。她教我的，是回她家的路。'],
          ['aishan', '少掌櫃，駱駝沒有騙人。我到家了。'],
          ['player', '回來就好。今晚的火我來生。'],
          ['narr', '後來，艾山用沙海的孜然烤了桃溪的鮮魚。阿蓮站在一旁看得眉頭打結，鎮上的人嘴上也直喊味道好怪，可是到了打烊，連魚骨頭都沒剩下一根。']],
        reward: { attr: ['cook', 4], aff: 5, rep: 80, items: { cumin: 4, lamb: 2 } } },
    ],
    backstory: [
      '三十多年前，桃溪鎮橋頭葉家的女兒阿蓁，愛上了一個隨駝隊路過的沙海廚子，跟著駝鈴走了，再也沒有回來。',
      '她在沙漠邊的綠洲生下艾山，教他烤肉、認香料，也教他一首歌。前兩段是丈夫的話，第三段是桃溪的採菱歌，那一段她只在想家的時候唱。',
      '艾山十歲那年，阿蓁病逝，留給他一只香料袋。袋子的夾層裡縫著一枚桃木牌，一面刻著「蓁」字，另一面刻著一座三孔橋。',
      '艾山跟著駝隊走了二十年，在桃溪鎮弄丟了香料袋，為了找它才留了下來。他逢人就說是湊巧，直到那天，他在鎮上的老人面前哼出了第三段歌。',
    ],
  },
  // ---------- 白芷 ----------
  baizhi: {
    title: '師父的藥箱', teaser: '白芷的藥箱最底下那一格，從來不打開。',
    start: { aff: 40 },
    steps: [
      { hint: '藥箱最底下的那一格', aff: 40,
        lines: [['narr', '白芷在整理藥箱，最底下的那一格用麻繩捆著。你多看了一眼，她的手就停住了。'], ['baizhi', '那一格是師父的。裡面是他的針包。我沒資格用。'],
          ['baizhi', '鬧瘟疫那年，村裡的藥見了底。師父叫我翻山去鄰縣求藥，說三天就能來回。'],
          ['baizhi', '大雨把山路沖斷了，我走了七天才回來。到了村口，白幡已經掛上了。'], ['baizhi', '我揹著一整箱的藥，站在師父的墳前。虧我還是個大夫。'],
          ['player', '（我沒有接話，只是幫她把散在桌上的藥包一包一包收好。）']],
        reward: { aff: 3 } },
      { hint: '鎮上有人病了，她卻遲遲不下針', aff: 55, need: { item: { dates: 3, ginseng: 1 } },
        lines: [['narr', '鎮東有個孩子發高燒，全身抽搐，孩子的娘抱著他衝進客棧。白芷三根手指搭上孩子的手腕，搭了一會兒，自己的臉先白了。'], ['baizhi', '急驚風一定要下針。可我的針法只學了一半，師父沒教完。'],
          ['player', '那就用師父的針。'], ['baizhi', '我說了我沒資格——'], ['player', '白芷。那回妳在山上耽擱了七天。這回孩子就躺在妳面前。'],
          ['narr', '白芷咬著牙，解開了麻繩。針包攤開，九根銀針一根挨著一根。她捏起頭一根，針尖晃了一下，穩住了。'],
          ['narr', '三針下去，孩子「哇」地哭出聲來。白芷靠著牆滑坐在地上，兩根手指還捏成拿針的樣子，忘了鬆開。'],
          ['narr', '你燉了兩碗參棗湯，一碗給孩子，一碗塞進白芷手裡。她捧著喝完，才站得起來。']],
        reward: { aff: 4, rep: 40 } },
      { hint: '針包的夾層裡，有一張紙', aff: 70,
        lines: [['narr', '白芷從古林採回了師父教她認的那味藥。清洗銀針的時候，她在針包的夾層裡摸到兩張紙，摺得很小。一張寫滿了師父的字，筆畫抖得厲害，是病著的時候寫的。'], ['baizhi', '「芷兒，師父算過了。鄰縣的藥就算三天內送到，也救不了這一整個村子。把妳支開，是怕妳守著病人不肯走，連自己也賠進去。」'],
          ['baizhi', '「師父教了妳十二年，就怕妳把醫不好的人全記在自己頭上。大夫不是神仙。醫得了的就醫，醫不了的，陪他走一程也算是醫。」'],
          ['baizhi', '「這個針包給妳。往後就妳來下針，手別抖。」'],
          ['narr', '唸到最後一句，她的聲音斷了。'],
          ['baizhi', '他是故意的。他打從一開始就知道我趕不回來。'], ['baizhi', '這個老頭子……到最後一刻還在替我開方子。'],
          ['narr', '白芷把那張紙按在心口，哭出了聲，眼淚鼻涕都顧不上擦。這是你第一次看見她哭。'],
          ['baizhi', '那七天，我沒有好好睡過。我一直想，走快一點就來得及，再走快一點……'],
          ['player', '妳師父都知道。所以他才寫了這封信。'],
          ['narr', '白芷點點頭，說不出話。你坐到旁邊，把她洗到一半的銀針一根一根擦乾，插回針包裡。'],
          ['baizhi', '……針要順著針尖擦。不要來回擦。'],
          ['narr', '另一張只寫了半張藥方。她看了一眼，先收了起來。']],
        reward: { aff: 5 } },
      { hint: '她想寫一本書', aff: 82, need: { item: { lingzhi: 1 } },
        lines: [['narr', '白芷把師父的針包掛回了腰間。那條麻繩，她沒有再捆上去。'], ['baizhi', '這些年我到處走，嘴上說是行醫，其實是在逃。哪裡都不敢久待，怕待久了，又有誰是我來不及救的。'],
          ['baizhi', '師父說，醫不了的，陪他走一程也算是醫。要陪人，人就得在。我留下來。'],
          ['baizhi', '我要寫一本書，叫《灶邊方》。名貴的藥一味都不寫，就寫薑、棗、蘿蔔、小米，家家灶房裡都有的。請不起大夫的人，自己照著煮。'],
          ['narr', '那晚她寫到三更。你泡了一壺靈芝茶，放在她的硯台旁邊。'], ['baizhi', '靈芝太貴，書裡不寫這個。都三更天了，少掌櫃自己的肝是不要了？算了，這一壺我收下。'],
          ['baizhi', '第一個方子就寫客棧的參棗湯。參貴，買不起的多放幾顆棗也行。我一筆一畫寫端正了，免得鄉親照著抓藥看成鬼畫符。還有，那天你說的那句話，我也寫進去了。哪一頁，不告訴你。'],
          ['narr', '《灶邊方》的第一頁寫著：「師父陳濟安口授，弟子白芷在雲來客棧記錄」。']],
        reward: { attr: ['cook', 3], aff: 5, rep: 90, potions: { pill: 2 } } },
    ],
    backstory: [
      '白芷是個棄嬰，被鄉下大夫陳濟安撿回藥鋪（鎮上人都叫他陳老拐），用一味藥材給她取了名。她三歲認藥，七歲抓方，十二歲就能替師父出診。',
      '陳老拐看病不收窮人的錢，一輩子沒攢下家當，只有一只藥箱、一包銀針。他常說：「醫者走到哪，哪裡就是醫館。」',
      '白芷十七歲那年，村裡鬧瘟疫。師父支她翻山求藥，她被大雨困了七天，回來時師父已經染疫過世。她認定是自己來遲了，從此揹著藥箱四處行醫，哪裡都不久留，師父的針包捆著麻繩，一次也不敢用。',
      '後來在雲來客棧，她在針包的夾層裡讀到師父的遺言，才知道那一趟就是為了把她支開。如今她的《灶邊方》已經寫到第四十三個方子，每一個在尋常灶房裡都煮得出來。',
    ],
  },
  // ---------- 墨羽 ----------
  moyu: {
    title: '斷弦的弓', teaser: '墨羽背上有兩把弓，其中一把沒有弦。',
    start: { aff: 40 },
    steps: [
      { hint: '那把沒有弦的弓', aff: 40,
        lines: [['narr', '墨羽擦弓，總是先擦那把沒有弦的。弓身烏黑，握把上磨出了幾道指印。'], ['moyu', '……我爹的。'],
          ['moyu', '八年前，大雪封山。鎮上有人來敲門，說有個孩子在山裡走丟了。'], ['moyu', '我爹指指山，又拍拍自己的胸口。獵人認得山，獵人不去誰去。他就去了。孩子找回來了。他沒有回來。'],
          ['moyu', '弓是後來在崖底找到的，弦斷了。……我沒再上過弦。'], ['moyu', '後來鎮上沒人來過。一句謝都沒有。所以我以前不肯下山。'],
          ['player', '（他說得很平，手卻一直按在那把沒有弦的弓上。）']],
        reward: { aff: 3 } },
      { hint: '每到下雪，都有人在山腳放東西', aff: 55, cond: () => State.season() === 3 || MateQuest.n('moyu') > 1 || G.day > 60,
        lines: [['narr', '墨羽帶你去看他山腳的舊屋。屋前的石頭上，擺著一罈封好的酒、一包鹽、一雙新納的棉鞋。'], ['moyu', '每年下雪都有人放在這兒。大概是過路人落下的。山裡的過路人記性都很差，連鞋都會忘。'],
          ['moyu', '鞋每年都大一點。每一雙都合我的腳。'], ['player', '墨羽，會不會是——'], ['moyu', '不知道。我不想知道。'],
          ['narr', '嘴上這麼說，他還是把那雙棉鞋拿起來，翻過來看。鞋底納著一個「安」字，他拿拇指來回摸了幾遍。']],
        reward: { aff: 4 } },
      { hint: '守一夜，看看是誰', aff: 68, need: { item: { wine: 2 } },
        lines: [['narr', '你溫了兩壺酒，陪墨羽在舊屋後守了一夜。酒喝完了，天也快亮了。雪地裡咯吱、咯吱地響，一個年輕人提著包袱，一瘸一拐地走到石頭前面。'], ['narr', '他放下東西，對著空屋深深鞠了一躬，轉身要走。'],
          ['moyu', '站住。'], [NPCQ('年輕人'), '……！墨、墨羽大哥。'],
          [NPCQ('年輕人'), '我叫安生。八年前在山裡走丟的那個孩子，就是我。這條腿也是那時候凍壞的。'],
          // v168：墨老山是啞巴，那句話是比手勢比出來的（作者決定第 26 條的意思不變）
          [NPCQ('年輕人'), '墨大叔把我塞進樹洞，皮襖脫下來裹在我身上。他不會說話，就拿手比了個跟我差不多高的孩子，指指山腳，又拍拍我的頭。'],
          [NPCQ('年輕人'), '後來我才懂，他是說：「別怕，我兒子跟{你}差不多大，他一個人在家都不哭。」比完他就出去把狼引開了。'],
          [NPCQ('年輕人'), '我每年都想敲門，手抬起來又放下去。我活下來了，{你}卻沒了爹……我娘說，好歹讓那個孩子冬天有鞋穿。'],
          ['moyu', '……'],
          ['narr', '墨羽什麼也沒說。他把石頭上那雙棉鞋拿起來，抱在懷裡。'],
          ['narr', '安生又鞠了一個躬，拄著木杖，一步一步往山下走。'],
          ['moyu', '……他怎麼知道我的腳多大。'],
          ['player', '{你}每年都會在雪地上踩出腳印。他大概蹲下來量過。'],
          ['narr', '兩個人都沒有再說話。雪地上的腳印一深一淺，一直通到山下。'],
          ['narr', '日頭照到雪地上了，他還站在那兒。']],
        reward: { aff: 5 } },
      { hint: '弓弦', aff: 80,
        lines: [['narr', '墨羽好幾天沒開口。有一天清早，他拿夜裡帶回來的獸筋搓了一根新的弓弦，搓一截，扯一扯。'], ['moyu', '我恨了八年。恨他們會來敲門求救，不會來敲門道謝。'],
          ['moyu', '……他每年都來。瘸著腿，十里的雪路。'], ['moyu', '我爹最後比給別人看的，是我。……他在誇我。'],
          ['narr', '他把新弦掛上那把烏黑的舊弓，一寸一寸拉滿，鬆手。弓身「嗡」地一聲，響了好一陣才停。'],
          ['moyu', '少掌櫃。我想請安生來客棧吃飯，可以嗎。菜我來做。泥烤雞。'], ['narr', '那頓飯，兩個年輕人埋頭把一整隻泥烤雞啃得乾乾淨淨，全程只說了兩句話：安生說「雞皮真脆」，墨羽說「嗯」。臨走的時候，墨羽把自己獵的一張狼皮塞進了安生懷裡。'],
          ['moyu', '腿不好，冬天床要鋪厚一點。明年來，敲門。']],
        reward: { attr: ['speed', 4], aff: 5, rep: 70, gear: ['weapon', 'ironbow'] } },
    ],
    backstory: [
      // v168：墨羽是十七年前被狼叼走的沈墨，獵戶在山那邊救下他；遊戲裡不說破（docs/沈硯與墨羽身世線-2026-12-20.md）
      '墨羽的父親是荒山深處最好的獵戶，認得每一條獸徑。他是個啞巴，說不出自己的名字，鎮上的人就照兒子的名字叫他墨老山。',
      '十七年前的秋天，他在山那邊從一頭狼的嘴裡搶下一個五歲的孩子。孩子醒來以後什麼都記不得，身上只有一塊刻著「墨」字的木牌。墨老山背著他走遍山那邊的村子，沒有人認得這個孩子，就把他留下來養，叫他墨羽，比著手勢教他認腳印。墨羽十歲那年，父子倆搬到荒山這一側的山腳，很少下山。',
      '八年前的大雪天，鎮上一個孩子在山裡走失。墨老山連夜進山，把孩子藏進樹洞，自己引開狼群，墜下了山崖。',
      '十四歲的墨羽在崖底找回父親斷了弦的弓。鎮上辦了喪事，卻沒有人敢上門去見那個少年。他只當山下的人涼薄，獨自在山腳住了八年。',
      '被救的孩子每年冬天都拖著凍壞的腿，走十里雪路，在他屋前放下一雙合腳的棉鞋。他一直當是過路人落下的。那把舊弓，如今上了新弦。',
    ],
  },
  // ---------- 阿牛 ----------
  aniu: {
    title: '第五碗飯', teaser: '阿牛最近飯添得少了。',
    start: { aff: 40 },
    steps: [
      { hint: '一頓能吃五碗的人，只添了兩碗', aff: 40,
        lines: [['narr', '這幾天，一頓能吃五碗飯的阿牛，只添了兩碗就放下筷子，拍著肚子說飽了。'], ['lian', '阿牛，{你}是不是哪裡不舒服？還是阿蓮姊的菜不好吃了？'],
          ['aniu', '沒、沒有！好吃！俺就是……就是不餓！'], ['narr', '他的肚子咕嚕一聲，整張桌子都聽見了。'],
          ['aniu', '少掌櫃，俺老實說。俺二弟來信，說鎮上的先生誇他是讀書的料，他想去縣學唸書。束脩一年要三兩銀子。'],
          ['aniu', '俺掰著指頭算過了，一頓少吃三碗，一天就少吃……呃，指頭不夠用，反正能省一點是一點！'],
          ['lian', '傻瓜，飯哪是能省的東西。{你}餓壞了，阿蓮姊可不幫{你}扛米。']],
        reward: { aff: 3 } },
      { hint: '他半夜還在碼頭扛貨', aff: 55,
        lines: [['narr', '半夜，你發現阿牛的鋪蓋是空的。你順著燈火一路找到碼頭，他正一個人扛著夜船的貨踩在跳板上，腳步都是飄的。'], ['player', '阿牛！你白天在客棧幹一天活，晚上還來扛貨？'],
          ['aniu', '少掌櫃……俺、俺沒耽誤客棧的活！俺就是想多掙幾個——'], ['narr', '話沒說完，他腿一軟，連人帶麻袋坐在了地上。'],
          ['shan', '臭小子！力氣是這樣使的？{你}人要是垮了，{你}弟弟唸書的錢誰來供！'], ['aniu', '鐵山大哥……俺也是大哥啊。俺爹走的時候俺答應過，弟妹的事，都是俺的事。'],
          ['aniu', '俺自己要啥？俺沒想過。俺只會扛東西。'],
          ['player', '先回去睡。錢的事明天大家一起想，沒有叫你一個人扛的道理。']],
        reward: { aff: 4, attr: ['str', 2] } },
      { hint: '大家偷偷湊了一樣東西', aff: 68, need: { money: 300 },
        lines: [['narr', '你先出了第一份，夥計們也你一把、我一把地湊錢。阿蓮拿出私房錢，鐵山摸出藏在鞋底的酒錢，就連青苗都從後院土裡刨出一把沾著泥巴的銅板，她說還沒發芽，先借阿牛用。'], ['narr', '錢袋放在阿牛面前。他看看錢袋，又看看大家，嘴巴張著忘了合上。'],
          ['aniu', '這、這俺不能收！俺娘說，不能拿別人的——'], ['lian', '什麼別人。這是客棧的人，湊給自家人的。'],
          ['shan', '算借{你}的！以後從{你}月俸裡扣。先說好，飯{你}得給俺照樣吃五碗！'],
          ['narr', '阿牛抱著錢袋，「哇」的一聲哭了出來，哭得比他吃飯的聲音還響。'], ['aniu', '俺、俺一定還！這輩子還不完，俺也還！'],
          ['lian', '先把臉擦一擦。飯都盛好了，再哭就要涼啦。'],
          ['shan', '哭啥！再哭，這碗飯都要讓{你}哭鹹了！'],
          ['miao', '吶，他臉上下雨了耶。澆完水是不是就會長高呀？'],
          ['narr', '阿牛一邊抽噎一邊扒飯。那天晚上他吃了五碗，一碗都沒少。']],
        reward: { aff: 6, rep: 40 } },
      { hint: '問問他：你自己想要什麼', aff: 80, need: { item: { flour: 3, veg: 2 } },
        lines: [['narr', '二弟進了縣學，阿牛又是一頓五碗。有一天打烊以後，你照著他第一次來客棧那天吃的，給他下了一碗兩文錢的陽春麵。'],
          ['player', '你二弟的事安頓好了。你自己呢，想要什麼？'], ['aniu', '俺？俺……俺沒想過。'],
          ['narr', '他捧著碗想，麵都快坨了，臉從耳根一路紅到脖子。'], ['aniu', '俺想……學煮這碗麵。'],
          ['aniu', '俺第一次來客棧那天，身上就兩文錢。阿蓮姊給俺下了一碗麵，吃到底下，還臥著一個蛋。俺這輩子沒吃過那麼好吃的東西。'],
          ['aniu', '要是哪天也有人身上只剩兩文錢，俺想煮一碗那樣的麵給他吃。'],
          ['narr', '阿蓮手把手教了他三天。第一碗鹹得發苦，第七碗糊成了麵疙瘩，阿牛怕浪費糧食，硬是含著淚自己全吃光了。到了第二十碗端出來，總算湯清、麵韌、蔥花碧綠。'],
          ['lian', '嗯，及格了。蛋要臥在麵底下喔，客人吃到最後才會發現。'], ['aniu', '嘿嘿，俺會了！俺以前只會扛別人的東西，這碗是俺自己做的！'],
          ['narr', '從那以後，有衣服破舊的人在客棧門口張望，阿牛就下一碗麵端出去。麵底下總臥著一個蛋。']],
        reward: { attr: ['cook', 5], aff: 5, rep: 80 } },
    ],
    backstory: [
      '阿牛是下游石灘村人，家裡六口：爹、娘、他，底下一個弟弟、兩個妹妹。他十三歲那年，爹在碼頭被貨箱砸傷，沒熬過冬天，臨終前只說了一句：「牛兒，{你}是大哥。」',
      '他十四歲到桃溪鎮的碼頭扛貨，力氣是全碼頭最大的。工錢一文不留，都託人帶回家。問他自己缺什麼，他說不缺。',
      '他不識字、不會算帳，唯一的享受是每天收工後到雲來客棧吃一碗兩文錢的陽春麵。那碗麵從第一天起，底下就多臥了一個蛋。',
      '二弟後來考進了縣學，束脩是整間客棧湊出來的。阿牛這輩子頭一個為自己許的願望，是學會煮一碗陽春麵。',
    ],
  },
});

// ============================================================
//  夜晚閒聊追加台詞（字串＝隨時會說；物件＝合乎情境時比較常說）
// ============================================================
Object.assign(CHAT_MORE, {
  lian: [
    '今天的蔥切得特別齊喔。少掌櫃……沒發現呀？那下次我切歪一點好了。',
    '湯裡多放了一片薑。夜裡涼，少掌櫃喝了再睡。',
    '鐵山大哥又偷喝料酒了。我在瓶子上畫了線，他不知道。',
    '我爹說，廚子的手不能戴戒指。我、我就是忽然想到而已！',
    '客人剩下的菜，我都會嚐一口。才、才不是嘴饞。總要知道哪裡沒做好嘛。',
    '青苗說菜會說話，我怎麼聽都聽不見。鍋裡的我聽得懂，咕嘟聲一變，就該退火了。',
    '少掌櫃今天只吃了半碗飯。是菜不好吃，還是有心事呀？',
    '灶王爺的畫像，燻得鬍子都看不見了。過年的時候換一張新的，好不好？',
    '金鈴姑娘的蝦餃有十三道摺子，我數過了。我只摺得出十二道，再練練。',
    '以前在別的飯鋪洗碗，沒人問我會不會做菜。這裡的灶台，是叔父讓給我的。',
    '明天想吃什麼？不准說「都好」喔，阿蓮最怕聽到這兩個字了。',
    '鹽罐又見底了。上一罐不是才剛開封嗎？',
    { t: '春筍冒頭了。要趁露水沒乾的時候挖，挖回來馬上下鍋，晚一刻都不鮮了喔。', season: 0 },
    { t: '天熱，我熬了綠豆湯鎮在井裡。少掌櫃自己去撈，不許說是我熬的。', season: 1 },
    { t: '桂花開了。收一些做糖桂花，冬天沖水喝，好香的。', season: 2 },
    { t: '下雪天就是要燉湯。爐火一整天不熄，灶房可暖了，少掌櫃進來坐呀。', season: 3 },
    { t: '過節的菜要做得圓圓滿滿。我娘說，盤子裡不留缺口，一年才不缺人。', fest: true },
    { t: '少掌櫃……手借我一下。嗯，是熱的。那就不是作夢。', aff: [85, 100] },
    { t: '外頭下雨了。雨天的柴火潮，我多備了一綑在灶邊。', rain: true },
  ],
  qing: [
    '今天有個客人說我端盤子像在舞劍！這是誇我吧？是誇我吧！',
    '我數過了，從灶房到最遠那桌，一共二十七步。我的紀錄是三息！',
    '青嵐山的早飯，白粥配鹹菜，我連吃了十年！這裡每天都不一樣，太奢侈了吧！',
    '師兄說我的劍太直。直的哪裡不好？直的最快啊！',
    '那個客人把辣椒挑出來不吃。我差點拔劍。',
    '{P}，你手上長繭了！跟我的不一樣耶。你看，握劍的繭在這裡，你那個是握鍋鏟的。',
    '我昨晚夢到師父拿戒尺追我，嚇醒了。',
    '鐵山大哥說要教我喝酒。我喝了一口就倒了。不准笑！',
    '後院那棵桃樹是很好的梅花樁。青苗不讓我踩，小氣。',
    '我的月俸都存起來了。存夠了要買一把新劍鞘——不對，先買十斤辣椒。',
    '練劍的人，手要穩，心要靜。欸，你先不要走過來啦！你一過來我的劍尖就亂晃。',
    '今天沒摔盤子！連續第九天！',
    { t: '春天的風是軟的，劍招使出去都輕飄飄的。師父說，這叫順勢。', season: 0 },
    { t: '熱死了！我要去溪裡泡著練劍！你、你不准跟來！', season: 1 },
    { t: '下雪了！這算什麼，青嵐山的雪比這裡大十倍！我們在雪地裡站樁，站到鼻子上都積雪。', season: 3 },
    { t: '下雨天練劍最好，雨滴就是靶子。我今天刺中了一百三十滴！', rain: true },
    { t: '{P}。往後你走夜路，我走你前面。沒有說你弱啦，我就是想走前面。', aff: [85, 100] },
  ],
  mo: [
    '今日有位客人付了一枚前朝的銅錢。在下沒捨得找開，自己墊了。',
    '掌櫃的字，橫不平、豎不直。若不嫌棄，在下每日教掌櫃寫十個。',
    '算盤珠子該上油了。方才打到一半卡住，這一筆在下得從頭來過。',
    '在下數過，本月來客最多的是初四，那日下雨。掌櫃，下回落雨，灶上多備些熱湯。',
    '阿蓮姑娘問在下「鹽少許」的少許是多少。在下翻遍群書，答不上來。',
    '在下昨夜讀書讀到三更，蠟燭錢……記在下自己帳上。',
    '鐵山兄的酒帳又賒了三筆。在下替他記成「灶房雜支」了。掌櫃可別說出去。',
    '書上說「治大國若烹小鮮」，不可亂翻。阿蓮姑娘守著鍋煎魚，就翻了一次面。古人誠不欺我。',
    '在下寫的菜單，叫油煙燻得發黃了。也好，總歸比寫在卷子上有人看。',
    '有客人問在下，讀書人怎麼甘心打算盤？在下請他稍候，先把他那桌的帳結了。',
    '掌櫃，下月的柴價要漲。在下已先訂了三十擔。',
    '夜深了，掌櫃早些歇息。帳，在下明早再對。',
    { t: '「春眠不覺曉」……在下今晨確實睡過頭了，掌櫃恕罪。', season: 0 },
    { t: '秋闈的日子近了。趕考的車馬從門前過去，在下的算盤，一顆珠子都沒撥錯。', season: 2 },
    { t: '呵氣成霜。在下的硯台都凍住了，得放在灶邊烘一烘。', season: 3 },
    { t: '佳節當前，在下寫了副對聯貼在門口。橫批是「客似雲來」。', fest: true },
    { t: '在下近日記帳，筆下常多出一個名字，是掌櫃的名字。帳本只好重抄。', aff: [85, 100] },
  ],
  miao: [
    '今天有一隻蝴蝶停在我頭上！牠說我很香！',
    '蘿蔔在土裡會偷偷講話喔。它們在比誰比較胖。',
    '人類睡覺為什麼要蓋被子？我都蓋土。',
    '阿蓮姊姊切菜的時候，我有跟菜說「謝謝」。',
    '鐵山叔叔打呼好大聲，我以為打雷了，跑出去等下雨。等到天亮都沒有！',
    '我今天長高了一片葉子那麼多！',
    '為什麼大人吃苦的東西要說「回甘」？苦就是苦呀。',
    '九娘姊姊的尾巴好軟。她說再摸要收錢。',
    '吶，月亮今天是彎的。剩下的那邊去哪裡了？',
    '我把銅板種在土裡了。會長出很多銅板嗎？',
    '白墨說我三百歲應該很有學問。可是我三百年都在睡覺呀。',
    '你們人類的手是暖的。樹的手是涼的。我的手……你摸摸看？',
    { t: '春天！大家都醒了！土裡好吵好吵！', season: 0 },
    { t: '太陽好大，葉子都捲起來了。我要喝很多很多水。', season: 1 },
    { t: '葉子黃了，掉得滿地都是。噓，它們回去睡覺了，掃的時候小聲一點喔。', season: 2 },
    { t: '下雪了，好睏。我不要睡，睡了就看不到你們了。', season: 3 },
    { t: '下雨了！下雨了！我可以出去站著嗎？', rain: true },
  ],
  shan: [
    '俺今天擦桌子，把桌面擦出一個印子。小掌櫃，要扣就扣。',
    '走鏢那會兒，俺一頓能吃十個饅頭。如今六個就飽了。老了，罷了。',
    '小掌櫃，門栓俺換了根新的，碗口粗，誰也撞不開。',
    '那個客人的馬蹄鐵鬆了，俺順手給他敲緊了。沒收錢。',
    '阿蓮那丫頭說俺偷喝料酒。俺那是替她試味道！',
    '掃地這活俺以前瞧不上。現在一天不掃就渾身不自在。',
    '江湖上的事，十件有九件是為了一口氣，剩下一件是搶飯吃。不說了，小掌櫃，喝一杯？',
    '俺這雙手劈過人，也劈過柴。還是劈柴踏實。',
    '小掌櫃，夜裡要是聽到屋頂有動靜，別怕。八成是蘇嵐那孩子又在練劍。',
    '俺年輕時候也想過娶媳婦。後來走鏢，就不敢想了，怕人家等門。',
    '酒是好東西。一個人喝就沒意思了，喝到後來，酒都是涼的。',
    '俺娘說，吃飯的時候不許嘆氣。俺就留著等喝酒的時候一塊嘆。',
    { t: '這天熱得，俺想把井水整桶澆頭上。', season: 1 },
    { t: '入冬了，鏢路上最難熬的就是這時候。俺給大夥兒的門窗都糊了新紙。', season: 3 },
    { t: '過節嘛，酒管夠！小掌櫃，今天不許攔俺。', fest: true },
    { t: '下雨天舊傷就犯酸。沒事，兩杯下肚就好了。', rain: true },
    { t: '小掌櫃，俺是個粗人，不會說話。就一句。你在哪兒，俺就守在哪兒。', aff: [85, 100] },
  ],
  jiu: [
    '那桌書生盯著奴家看了半個時辰，菜都涼了。你該謝謝奴家，他們多點了兩壺茶暖手。',
    '人間的胭脂越做越好了。五百年前只有紅的和更紅的。',
    '小掌櫃，你身上有灶火的味道。躲什麼，過來讓奴家再聞聞。',
    '道士的符？呵，那個{小道姑|小道士}的符，奴家拿來當書籤。',
    '三個朝代的月亮奴家都見過。今晚的嘛……酒好，算它最圓。',
    '青苗那孩子，三百歲了還信銅板會發芽。真讓狐狸羨慕。',
    '狐狸不吃素。不過阿蓮那道豆腐，奴家可以裝作沒看見裡頭沒有肉。',
    '你們人說「狐媚」，是罵人的話。奴家聽著倒覺得是本事。',
    '活得久了，旁的都好，就是記性太好，麻煩。',
    '今天有個孩子問奴家是不是仙女。奴家說是。他娘把他拎走了。',
    '小掌櫃，替奴家梳個頭？逗你的，臉紅什麼。',
    '客棧屋頂的瓦片有一千三百二十七片。奴家數過很多次。',
    { t: '春天的狐狸愛睏。今天誰也別叫奴家招呼客人。', season: 0 },
    { t: '秋天的月亮最勾人。小掌櫃，上屋頂陪奴家喝一杯？', season: 2 },
    { t: '冷？狐狸不怕冷。不過你要是想借尾巴取暖……一條十文。', season: 3 },
    { t: '人間的節慶奴家最喜歡。燈一亮，誰是人誰是妖，哪個分得清？去，替奴家買盞燈來。', fest: true },
    { t: '五百年裡，奴家就等過一個人。如今不等了。小掌櫃，過來坐。', aff: [85, 100] },
  ],
  tie: [
    '少掌櫃！鍋鏟的柄我換成鐵的了！咦，會燙手？啊。',
    '今天有個客人的劍鞘裂了，我三下就修好了，他嚇得不敢收。',
    '打鐵的人手上都是疤。你看這個，是我七歲偷打第一把刀燙的！',
    '阿蓮姊說我切菜像劈柴。可是劈柴很快啊？',
    '我爹說，好鐵要千錘百鍊，人也一樣！可是人會痛啊。',
    '後院的井繩快斷了，我打了條鐵鍊換上。現在打水有點重，鐵山大哥說剛好練臂力。',
    '隕鐵燒紅的時候是藍色的！藍得……哎呀，我不會講，反正很漂亮！',
    '我力氣大，小時候沒有人敢跟我玩。這裡倒好，搬重的全喊我！',
    '少掌櫃的菜刀，我磨到能剃鬍子了！你沒有鬍子？那削水果吧！',
    '聽聲音就知道鐵好不好。你敲敲這口鍋——噹！多脆！',
    '我不會繡花，也不會梳頭，只會掄錘。嫁不出去？哼，嫁不出去就算了，我去打鐵！',
    '今天的辣椒不夠辣！我要去跟艾山大哥借他的！',
    { t: '夏天打鐵最要命，爐子一開，我能流掉三斤汗。然後吃五碗飯補回來！', season: 1 },
    { t: '冬天最好了！全客棧最暖的地方就是我的爐子邊，大家都來烤手。', season: 3 },
    { t: '下雨天鐵容易鏽。我把大家的刀都上了一層油。', rain: true },
    { t: '少、少掌櫃！我打了個東西給你。不是刀，也不是鍋。是個、是個鐵環……你別問尺寸我怎麼知道的！', aff: [85, 100] },
  ],
  xuan: [
    '少掌櫃，貧道今日替三位客人算卦，三位都說不準。可見貧道道行深不可測。',
    '師父說過午不食。貧道想了想，早飯吃晚一點，就不算過午了。',
    '貧道的桃木劍可以切豆腐。阿蓮姑娘不許貧道再這麼做了。',
    '九娘前輩總拿貧道的符當書籤……貧道敢怒不敢言。',
    '道觀的鐘每天寅時就敲。下山以後沒人敲鐘，貧道睡到了日上三竿。無量天尊，真舒服。',
    '貧道夜觀天象，明日……呃，有雲，看不清。',
    '畫符的硃砂用完了。貧道拿辣椒粉試了試，符還沒畫完，貧道先哭了。',
    '師兄們背經一遍就會，貧道背一百遍，第二天還是忘。阿蓮姑娘的菜單倒是全記得，要不要背給你聽？',
    '少掌櫃若是夜裡怕黑，貧道可以在門口念經。太吵？好吧。',
    '貧道想通了！鬼怕惡人，惡人怕餓，所以開飯館的功德最大。師父怎麼沒教過？',
    '今日有孩童問貧道會不會飛。貧道跳了一下。',
    '修道之人不該有口腹之慾……咳，紅燒肉不算。紅燒肉是緣分。',
    { t: '春日陽氣生發，正是修行的好時候。貧道決定……從明天開始。', season: 0 },
    { t: '中元前後陰氣重，少掌櫃夜裡少出門。要出門就把貧道帶上，貧道……站你後面。', season: 2 },
    { t: '天寒地凍，道袍不擋風。貧道在裡頭多穿了兩件，師父看不見。', season: 3 },
    { t: '過節要祭祖，貧道替客棧寫了疏文。字……比符端正些。', fest: true },
    { t: '少掌櫃，貧道昨夜卜了一卦，問姻緣。卦象說「近在眼前」。貧道道行淺，不、不知準不準。', aff: [85, 100] },
  ],
  jinling: [
    '今天的火候差了半息。沒人吃得出來？我吃得出來！',
    '哼，阿蓮的湯是不錯。我只是剛好路過灶台，剛好喝了三碗。',
    '金鼎樓的碗是官窯的，這裡的碗缺了口。偏偏缺口的那只，盛的飯比較香。奇怪。',
    '{P}，你拿筷子的姿勢不對！過來，我教你。只教一次！',
    '有客人說我的蝦餃「有家的味道」。哼，我家才不是那個味道。算他會說話。',
    '看什麼，吃你的。我站在這裡，又、又不是在等你吃完！',
    '糖放多了會膩，放少了會寡。今天這鍋……算了，重煮！',
    '艾山那個大鬍子居然說我的刀工「還可以」。還可以？我要跟他比切羊肉！',
    '今天不小心把甜品做多了一份。扔了可惜，你吃掉。',
    '我爹要是看到我蹲在這種小灶前面顛勺，大概會氣昏。哼，明天多顛兩勺。',
    '點心要趁熱吃。你每次都放涼了才吃，是不是故意氣我？',
    '這個月我想出了三道新菜。兩道失敗了。不准問是哪兩道。',
    { t: '春天的蝦最嫩。今天的蝦餃，是我這個月最滿意的一籠。', season: 0 },
    { t: '天這麼熱還守著蒸籠，我真是瘋了。喂，井裡有冰鎮的杏仁豆腐，自己拿。', season: 1 },
    { t: '過節的點心要做一百二十個。你來幫忙包，包醜的自己吃。', fest: true },
    { t: '冬天手冷，擀皮的時候指頭都是僵的。你、你幹嘛握過來！', season: 3 },
    { t: '我做了十年菜，都是做給「客人」吃的。現在每一道，都會先想你喜不喜歡。……煩死了。', aff: [85, 100] },
  ],
  shenyan: [
    '今日巡街，無事。無事最好。',
    '鎮東王家的雞又跑到李家院子裡了。這案子我斷了三次。',
    '少掌櫃，後門的鎖舌鬆了。我已經修好。',
    '有人問我為什麼端菜的時候手按著鐵尺。……習慣。',
    '那個說書的總拿我當段子。我沒有「一腳踹飛三個山賊」，是兩個。',
    '鐵山前輩的拳腳是真功夫。我請教了一手擒拿，摔得不輕。值得。',
    '公門中人不可收禮。你們灶房每次多給我的那勺辣油……我記在帳上了。',
    '我不擅長說笑。昨天試著說了一個，青苗哭了。',
    '捕快的靴子最費。這雙是今年的第三雙。',
    '夜裡有動靜，我會先醒。你們安心睡。',
    '查案跟做菜差不多。急不得，線頭一根一根理。',
    '今天有個孩子說長大要當捕快。我叫他先把飯吃完。',
    { t: '開春流民多。我在鎮口多巡了兩趟。客棧若有剩飯，別倒。', season: 0 },
    { t: '入秋了。十七年前也是這個時節……沒事。再來一碗麵。', season: 2 },
    { t: '雪夜最容易出事。今晚我守前門。', season: 3 },
    { t: '節慶人雜，扒手多。少掌櫃的錢袋繫緊些。', fest: true },
    { t: '雨天腳印清楚，好查案。也容易想起舊事。', rain: true },
    { t: '我不會說好聽的話。只會站在你看得到的地方。這樣算不算？', aff: [85, 100] },
  ],
  ruyan: [
    '今天那位客人說的鬼故事，漏洞有三個。我替他補上了，現在是我的了。',
    '少掌櫃，你知道說書的最怕什麼？怕說完了沒人問一句「後來呢」。',
    '醒木是棗木的，跟了我十二年，都拍出裂紋了。再拍下去得換塊新的嘍。',
    '我把鐵山大哥走鏢的事編成了書。他聽了，說主角比他本人威風，很滿意。',
    '說書人的嗓子是吃飯的傢伙。阿蓮給我燉的梨湯，比藥鋪裡什麼方子都靈。',
    '沈捕快不許我再說「一腳踹飛三個山賊」那段。我改成了五個。',
    '你發現沒有？客人聽書聽到緊要處，筷子會停在半空中。我就愛看那個。',
    '故事裡的掌櫃，出場就一句「客官裡邊請」。我偏要寫一本，掌櫃從頭演到尾的。',
    '人人肚子裡都有一段不肯說的書。不急，我泡壺茶等著。',
    '今天說到一半忘詞了。我一拍醒木：「欲知後事如何——」全場還叫好。嘻。',
    '摺扇上的字是我自己題的：「信不信由{你}」。',
    '我問九娘活了五百年有什麼故事。她說一個故事一壺酒。我荷包都掏空了，她才講了個開頭。',
    { t: '春天適合說才子佳人，秋天適合說俠客，冬天嘛——圍著爐子說鬼。', season: 3 },
    { t: '夏夜納涼，最好賣的是鬼故事。今晚我備了三段，保證沒人敢獨自上茅房。', season: 1 },
    { t: '逢年過節就得說團圓的書。一散場，客人賞錢扔得爽快，都急著回家呢。', fest: true },
    { t: '聽見沒，這雨點多齊。今晚這場書的鑼鼓錢省了。', rain: true },
    { t: '我寫過一百個結局，沒有一個是自己的。……少掌櫃，這一個我想跟你一塊寫。', aff: [85, 100] },
  ],
  aishan: [
    '少掌櫃，你們的筷子太難了！我今天夾掉了七次豆腐。',
    '你們這裡的人拿水洗地！我第一次看到，差點哭出來。在沙漠，水比金子貴啊！',
    '我的鬍子裡有孜然的味道。不是沒洗，是洗不掉！',
    '駱駝會記仇，也會記恩。你餵過牠一次，牠老遠就認得你！',
    '金鈴小師傅說我的刀工粗。我的刀是切整隻羊的，她的刀是切蝦的！',
    '我們那裡，客人進了帳篷，三天之內不問他從哪裡來。先吃飯。',
    '今天我教青苗唱歌。她唱的調子，連駱駝都會迷路。',
    '饢要貼在土爐壁上烤。我在後院挖了一個，鐵山大哥以為我要埋什麼。',
    '你們說「人是鐵，飯是鋼」。我們說「肚子空的人，耳朵也是空的」。',
    '沙漠的星星很低，伸手就抓得到！這裡的掛得高。沒關係，屋頂上有人陪我看！',
    '我會說四種話。罵人的話會七種。',
    '少掌櫃太瘦了！來，這塊肥的給你。不許說不要。',
    { t: '這裡的春天會下「毛毛的雨」。我們那裡的雨一年下一次，一次下完。', season: 0 },
    { t: '熱？哈！這不叫熱。我們那裡的夏天，雞蛋放在沙子上就熟了。', season: 1 },
    { t: '冬天了。在綠洲，這時候全家圍著火爐，一鍋手抓飯吃到天亮。今晚我來煮！', season: 3 },
    { t: '過節要跳舞！不會？沒關係，跟著我的腳，一、二、轉——', fest: true },
    { t: '我們那裡，男人把第一塊烤好的肉給誰，就是把心給誰。少掌櫃，你吃了我很多第一塊了！', aff: [85, 100] },
  ],
  baizhi: [
    '舌頭伸出來。舌苔厚，今晚不許吃宵夜。',
    '鐵山大哥的腰傷是老毛病了。我每三天給他貼一次膏藥，他每次都喊得像殺豬。',
    '今天有位大娘硬要塞診金給我。我收了她兩顆雞蛋，給灶房了。',
    '青苗把我曬的陳皮當零嘴吃了半斤。算了，至少不會咳嗽。',
    '重病我不怕，就怕病人不說實話。你也一樣，哪裡不舒服就講。',
    '藥碾子借灶房磨過一次花椒，現在我的藥都帶麻味。誰幹的我心裡有數。',
    '行醫的人看慣了生死，照理說心該硬了。我還是每次都睡不著，大概是學藝不精。',
    '你這個時辰還不睡，肝是不要了？',
    '我的藥方字太醜，藥鋪掌櫃說是鬼畫符。玄塵聽了，端著碗就坐過來，說總算有人跟{她|他}一樣。',
    '甘草是藥裡的和事佬，哪一帖都少不了它。……看什麼，在說你。',
    '我走過十七個縣。水最甜的是這裡，人最吵的也是這裡。',
    '把手伸出來。這回不把脈，你手上的燙傷該換藥了。',
    { t: '開春了，百病都跟著發。防風寒的茶在灶上，每人一碗，不准剩。', season: 0 },
    { t: '暑氣重，我讓灶房每天熬酸梅湯。看到誰臉發白，立刻叫我。', season: 1 },
    { t: '秋燥傷肺。梨、百合、蜂蜜……阿蓮知道怎麼燉，我只負責逼你們喝。', season: 2 },
    { t: '天冷了，這個藥囊掛在身上，驅寒的。每個人都有，不是特地替你縫的。你的那個……針腳細一點而已。', season: 3 },
    { t: '雨天濕氣重，關節不好的人要遭罪。我去看看鐵山大哥。', rain: true },
    { t: '我替人把脈把了這麼多年，沒把過自己的。……剛才試了一下。你先出去。', aff: [85, 100] },
  ],
  moyu: [
    '今天客人很多。耳朵有點累。',
    '後院有刺蝟。別趕牠，牠吃蟲。',
    '弓弦要常換。舊弦會騙人，拉滿的時候才斷。',
    '鐵山大哥問我能不能射中銅錢的眼。……能。浪費箭。',
    '你們說話，我在聽。只是不知道什麼時候該接。',
    '山裡的路我閉著眼睛也能走。鎮上的巷子，我迷路了三次。',
    '獵物的眼睛不要看。看了手會慢。',
    '阿蓮給我的飯，底下總是多埋兩塊肉。我知道。',
    '風從東邊來，帶著桂花的味道。是白芷在曬藥。',
    '打獵要等。一等就是一夜。……我不怕等。',
    '今天端菜沒有灑。比昨天好。',
    '城裡的人說話繞。聽到一半我就出去了。',
    { t: '春天不打獵。母獸帶著崽。', season: 0 },
    { t: '蟬太吵了。山裡的蟬沒有這麼吵。', season: 1 },
    { t: '秋天的鹿最肥。獵到了，留一條腿給灶房。', season: 2 },
    { t: '雪地上的腳印最清楚。今早有兔子來過後門，三隻。', season: 3 },
    { t: '下雨的時候，山是香的。……我想帶你去聞一次。', rain: true },
    { t: '我不太會說話。……你走路的聲音，隔著整條街我也認得。', aff: [85, 100] },
  ],
  aniu: [
    '少掌櫃！米缸俺添滿了，水缸也挑滿了，柴也劈好了！還有啥？',
    '今天碼頭的老張問俺，客棧的飯是不是真的管飽。俺說，管！俺就是證人！',
    '俺學會寫「牛」字了。阿蓮姊說，上面那一撇像牛角，俺一下就記住了。',
    '鐵山大哥教俺的馬步，俺能蹲一炷香了！腿抖得跟篩子一樣。',
    '有個客人的扁擔斷了，俺替他把兩擔貨挑到了鎮口。他要給俺錢，俺沒要。',
    '俺娘說，力氣是老天爺給的，要拿來幫人，不能拿來欺負人。俺、俺一個都沒欺負過！',
    '白墨先生讓俺幫忙搬帳本。俺一看那麼多字，頭都暈了。',
    '嘿嘿，今天的滷肉飯，阿蓮姊給俺澆了兩勺滷汁。',
    '俺睡覺打呼嗎？墨羽哥昨晚睡到屋頂上去了。',
    '少掌櫃，你的肩膀太薄了，挑不了擔子。沒事，俺挑。',
    '俺小妹托人帶了一雙鞋墊給俺，上面繡了一頭牛。醜死了。俺天天墊著。',
    '碼頭的船老大說俺傻，工錢都往家裡寄。俺娘收到錢會笑啊，傻就傻唄！',
    { t: '插秧的時候到了。俺有點想回去幫忙，二弟信上說不用，今年請得起幫工了！', season: 0 },
    { t: '大熱天扛貨，汗把衣裳都醃鹹了。少掌櫃，井水俺能喝三瓢不？', season: 1 },
    { t: '天冷了，俺不怕冷！俺娘說俺從小就跟個小火爐一樣。少掌櫃手冷不？俺幫你搓搓。', season: 3 },
    { t: '過節了！俺託人帶了一包糖回家。弟妹們肯定搶破頭，嘿嘿。', fest: true },
    { t: '少、少掌櫃，俺嘴笨。俺就是……每天收工就想先看到你。飯、飯也想啦！', aff: [85, 100] },
  ],
});

// ============================================================
//  住客追加台詞
// ============================================================
Object.assign(LODGER_LINES_MORE, {
  farmer: ['今年雨水足，莊稼長得好。就是來鎮上一趟，鞋又磨破一雙。', '掌櫃的，你們後院那幾畦菜，種得比俺還講究。', '俺閨女要出嫁了，來鎮上扯幾尺紅布。', '鎮上的東西樣樣貴，就你這兒的飯給得實在。', '這枕頭裡塞的是蕎麥殼吧？俺一聞就知道。', '俺帶的乾糧硬得能砸狗。幸好有你們這口熱湯。', '聽說荒山那頭夜裡不太平，俺趕路都繞著走。'],
  kid: ['我可以摸那隻貓嗎？', '爹說住客棧要聽話，不然會被掌櫃的留下來洗碗。是真的嗎？', '你們的包子裡面有湯！燙到我舌頭了！', '我長大也要開客棧，天天吃好吃的。', '樓梯會嘎吱嘎吱叫，好好玩！', '那個{姊姊|哥哥}端盤子跑好快，{她|他}是不是會武功？', '我睡不著……可以再吃一塊糕嗎？'],
  scholar: ['一個人在外地，最怕半夜下雨。方才醒了一回，看見貴店的燈還亮著，又躺下了。', '在下的書箱比行李重。讓店家見笑了。', '剛才聽貴店帳房吟了半句詩，下半句在下想了一夜也對不上。', '這次要是考上了，在下一定回來替貴店題一塊匾。', '同窗都說考場如戰場。那在下先屯些糧草，勞駕，再添一碗飯。', '家母臨行前縫的衣裳，袖口留得太長，說是怕我再長高。', '讀書人不該貪口腹之慾。咳，那個，再來一碟花生。'],
  wanderer: ['刀口上舔血的日子過久了，聞到飯香，先疑心裡頭下了藥。沒下？那再來一碗。', '掌櫃的，你們那位擦桌子的大漢，下盤很穩，是練家子吧。', '江湖上的客棧十間有九間是黑店。你這間是第十間。', '這把劍跟了我十年，沒離過手。今晚擱在你們櫃檯，替我看著。', '我欠過一個人一頓飯，找了他三年。找到的時候，墳頭草都高了。', '夜裡要是聽見屋頂有腳步聲，不用慌，多半是同道路過。', '好酒。趕明日的路，夠了。'],
  taoist: ['怪了。貧道看這後院有一股生氣，怕有三百年了，還沒散。', '修行之人，餐風飲露。這碗素麵……咳，下不為例。', '掌櫃可信命？貧道不信。不過要改命，也得先吃飽。勞煩來碗麵。', '貴店門口那道符畫得歪歪扭扭，貧道還當是孩子塗的。伸手一探，竟真有靈。', '山中無甲子。貧道下山才知道，米價又漲了。', '半夜子時，別照鏡子。說笑的，早點休息吧。', '近來東南方妖氣浮動，掌櫃的夜裡出門，多帶個人。'],
  merchant: ['這一趟的貨壓了我半副身家，夜裡總睡不踏實。你們的安神茶不錯。', '掌櫃的，我走南闖北，看店先看茅房。你們這兒乾淨，生意差不了。', '京城現在時興吃辣，你們可以多備些烈陽菜。', '做買賣的，天天在外頭吃席。最想的還是家裡那碗不要錢的飯。可惜回不去。', '你們那位帳房的算盤打得真利索，借我用三天，我出雙倍工錢？說笑、說笑。', '上回在別的客棧丟了一匹綢。你這兒的夥計，眼神都正。', '路上聽說有支沙海駝隊要來，香料的價怕是要跌。'],
  lady: ['窗外那棵桃樹真好看。什麼時候開花呀？', '我是偷偷跑出來的。掌櫃的，可別告訴別人。', '你們的廚娘手真巧，那朵蘿蔔雕的花，我都捨不得吃。', '家裡給我說了一門親，我連那人的面都沒見過。不說了，這甜湯真好喝。', '走廊那盞燈，夜裡能不能別吹？我……我有點怕。', '我想學做菜。在家裡他們連灶房都不讓我進。', '這裡的月亮，跟我家後花園的是同一個呢。'],
  official: ['本官一路走來，問民間疾苦，聽到最多的是一個「餓」字。', '你們這兒的米是今年的新米。看來桃溪鎮收成不差。', '衙門的公文堆得跟山一樣高，還是坐在你們店裡喝茶舒服。', '你們店裡那位捕快做事很有分寸，衙門裡難得有這樣的人。', '本官做官二十年，赴過的宴數不清，菜名一道也沒記住。老母親煮的那碗麵，倒是現在還記得味道。', '貴店收留的夥計，各有來歷吧？掌櫃放心，本官只吃飯，不問案。', '這裡的百姓待人和氣。回京以後，本官會照實往上報。'],
  critic: ['這道湯火候過了半刻。罷，再盛一碗。', '老夫年輕時也想當廚子，可惜舌頭太刁，手太笨。', '天下的館子，老夫只記兩種：想再來的，和不想再提的。', '好廚子做菜，是做給人吃的。有些匠人哪，是做給自己看的。……老夫沒說你們。', '你們那位廚娘的刀工有來歷。老夫不問，但老夫吃得出來。', '盤子邊上的油星，擦了。嗯，再上一道。', '老夫寫食評三十年，得罪的人能坐滿你這大堂。'],
  immortal: ['這棵桃樹底下埋著一個很老的願望。隔著樹皮摸得到，還在。', '小友，你灶裡的火，比許多洞府的丹爐還旺。', '我上回路過的時候，這裡還是個賣麵的草棚子。那是哪一年來著？', '成仙之後，舌頭就鈍了。難得在你這兒又嚐出了鹹淡。', '屋樑上有位老朋友的氣息。替我向那位八條尾巴的問聲好。', '凡人總求長生。我認得幾位長生的，成天閉關打坐，連坐下來吃頓飯的工夫都沒有。', '今夜的星象有些亂。天門那邊怕是又不安分了。'],
  traveler: ['我的家鄉在很北的地方，這時節已經下雪了。', '一路上遇到的客棧，有的只給冷飯。你這兒連洗腳水都是熱的。', '我在找一個人。找到了就回家。', '鞋底磨穿了，你們鎮上哪裡有修鞋的？', '出門在外，什麼都吃過了。夜裡作夢，夢到的還是家裡那口破鍋。', '你們的夥計笑起來，不像是裝的。我住過的店多，看得出來。', '明天又要趕路了。下回路過，還住你這兒。'],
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
      { hint: '婆婆在翻櫃子，不知在找什麼舊東西', aff: 35,
        lines: [['narr', '孫婆婆半個身子探進櫃子，從最裡頭抱出一只發黑的錫罐。她拿袖口擦過罐口才揭蓋，裡面是一塊茶餅，包著紅紙。'], ['sunpo', '別嫌它黑不溜秋的。婆婆要是不藏緊點，早讓店裡那幾個小夥子拿去墊桌腳、壓酸菜嘍。'], ['sunpo', '這塊餅啊，是我家那口子最後一趟出門前焙的。四十年前的事嘍，人沒回來。同一年，街上最好的茶館「聽雨軒」也關了門，我就把餅收進罐子裡了。'], ['sunpo', '那條街上十七間茶館，後來一間一間關，關了十六間。'], ['player', '剩下的那一間呢？'], ['sunpo', '不就是婆婆的「一壺春」嘛。撐了四十年，到頭來還是關門嘍。'], ['sunpo', '這餅我捨不得開。一開，那條街就沒了，我家那口子……也就真沒了。'],
        ['narr', '她照原來的摺痕把紅紙包回去，四個角一個一個掖平，又拿掌心捂了捂。']],
        reward: { aff: 4 } },
      { hint: '她想再聞一次當年的茶香', aff: 50, need: { item: { tea: 4 } },
        lines: [['narr', '你請婆婆教你照聽雨軒的法子焙茶。她揀茶葉一片一片地來。你伸手想抓一把，手背上先挨了一竹筷。'], ['sunpo', '急什麼？聽雨軒的掌櫃姓顧，整條街數他手最巧，焙茶也得「三揀三焙」，連茶梗都要哄著挑。'], ['sunpo', '那年大旱，茶價翻了五倍。街坊都往茶裡摻樹葉，好歹撐下去，就他不肯。'], ['sunpo', '他說：「客人掏的是茶錢，我的難處關人家什麼事。」結果呢，頭一個關門的就是他。'], ['narr', '揀好的茶葉攤在竹篩上，擱在灶邊焙。一炷香的工夫，滿屋子都是茶香。茶沏好，頭一杯你先端給婆婆。'], ['sunpo', '嗯，還行，沒偷摻後院的桃樹葉。乖孫，老實做生意是要吃虧的，顧掌櫃就虧到關門。可你去鎮上問問，四十年了，誰不記得聽雨軒？']],
        reward: { aff: 5, attr: ['charm', 3] } },
      // v233：等 CG 上的六個人都住進客棧才演；八月還湊不齊就照舊演，只是沒有那張圖
      { hint: '等一個人多的日子，她有東西要給大家', aff: 65, all: SUNPO_TEA, cond: () => SUNPO_TEA.every((x) => G.companions[x]) || G.day >= SD(8, 1),
        lines: [['narr', '這天打了烊，孫婆婆把夥計們一個個叫到大堂。桌上擺著那塊紅紙茶餅。'], ['sunpo', '老婆子想通了。茶嘛，供著它做什麼，喝！'], ['narr', '孫婆婆拿茶刀貼著餅邊一撬，收了四十年的老茶餅裂成兩半。滾水沖下去，茶湯紅得透亮。'],
          ['narr', '壺小，碗多。她兩隻手捧著茶壺，挨著一碗一碗地倒。倒滿八碗，一滴也沒灑在桌上。'],
          ['lian', '好香喔。是下雨天的味道呀。'], ['sunpo', '這一壺，敬那條街上的十七間茶館。'],
        ['sunpo', '也敬我家那口子。他說等他回來再一塊喝。四十年嘍，不等了，婆婆替他喝了。'],
          ['sunpo', '他那個人嘴刁，只肯喝頭一泡。喏，今天這碗就是頭一泡。……死老頭子，便宜{你}嘍。'],
          ['sunpo', '剩下半塊就擱在雲來客棧。往後誰吵架了、想家了，自己掰一角沖來喝，不用問婆婆。'], ['narr', '三更敲過了，沒有人喊睏。茶沖到第七泡，還是甜的。']],
        reward: { aff: 8, rep: 60, items: { tea: 6 } } },
    ],
    backstory: [
      '孫婆婆本名孫采薇，十九歲嫁進桃溪鎮。丈夫是茶商，婚後第十一年，運茶的路上遇了山洪。她沒有改嫁，拿丈夫留下的半車茶，在街尾開了間茶館，統共四張桌子。',
      '那條街最熱鬧的時候有十七間茶館。大旱那年茶價飛漲，同行摻假的摻假，關門的關門。她賣茶之外還替人說合、作保、寫家書，就這麼撐了四十年。鎮上有一半的親事，是在她的茶桌上談成的。',
      '少掌櫃的爹和叔父小時候常來偷茶點吃。她不揭穿，每回在窗台上多擺一塊。茶館收了以後，那塊招牌也不知去向。',
    ],
  },
  // ---------- 紅綃 ----------
  hongxiao: {
    title: '沒跳完的那一折', teaser: '她每次練到同一個地方，都會停下來。',
    start: { aff: 40 },
    steps: [
      { hint: '夜裡的大堂，有人反覆練著同一段舞', aff: 40,
        lines: [['narr', '紅綃的舞又斷在同一個轉身上。她站在原地喘氣，瞪著自己的腳尖。'], ['hongxiao', '又偷看。柱子後頭那半截衣角是誰的？當姑奶奶眼瞎？'], ['hongxiao', '算了，要看就看。這折叫《焚衣》，我娘編的。最後一個動作她沒來得及教我。'], ['hongxiao', '戲班裡的人都說，那一下根本跳不出來，是我娘病糊塗了瞎編的。'], ['hongxiao', '我不信。她跳了一輩子，沒亂過一步。']],
        reward: { aff: 4 } },
      { hint: '她需要一個肯陪她熬夜的人', aff: 55,
        lines: [['narr', '你陪紅綃把整折《焚衣》從頭拆了一遍。她跳，你數拍子。燈油添了兩回，你的嗓子也啞了。'], ['hongxiao', '慢了半拍！少掌櫃，姑奶奶還懸在半空呢，你喘什麼氣？等等，不對，這裡往左轉，袖子還是會纏住。'], ['player', '那不往左，也不往右呢？'], ['hongxiao', '……什麼意思？'], ['player', '妳娘編這一折的時候，旁邊有沒有別人？'], ['narr', '紅綃的袖子垂了下來。她想起娘教這一折的時候，手總是虛虛地搭在半空，給另一隻手留著位置。'], ['hongxiao', '……這是雙人舞。最後那一下，得有人接住她。'], ['hongxiao', '我爹在我出生前就走了。她等了一輩子，沒人來接。'],
        ['player', '那最後這一下我來接。'],
        ['hongxiao', '接得住再說。明天開始練。敢摔著姑奶奶，我就拆了你的算盤，珠子一顆一顆扔進灶裡！']],
        reward: { aff: 6, attr: ['art', 3] } },
      { hint: '找一個熱鬧的晚上，讓她把這折跳完', aff: 70,
        lines: [['narr', '表演台上只點了一盞燈。紅綃一身紅衣，從第一拍跳起。'], ['narr', '到了那個轉身，她沒停，整個人向後倒了下去。'],
          ['narr', '你伸手接住了她。兩幅紅袖甩上半空散開。'],
          ['narr', '她仰著臉，眼睛還閉著。過了一會兒，才慢慢吐出一口氣。'],
          ['hongxiao', '還行。手抖什麼？姑奶奶很重嗎？'],
          ['player', '不重。我是怕接不住。'],
          ['hongxiao', '……難怪我一個人怎麼跳都會亂。最後這一下，得信得過後頭那個人，才敢往下倒。'],
          ['hongxiao', '娘，我跳完了。妳沒編錯。'],
          ['narr', '袖子慢慢飄下來，落了你一肩。'],
          ['narr', '滿堂沒人出聲。不知是誰先拍了桌子，跟著整間大堂都在叫好，樑上的灰簌簌往下掉。紅綃低頭謝幕，頭一直沒抬起來。']],
        reward: { aff: 8, rep: 70, attr: ['art', 4] } },
    ],
    backstory: [
      '紅綃生在戲船上，沒見過父親。母親是「順水班」的頭牌舞娘，一支《焚衣》跳得煙水兩岸都知道她的名字，卻回回只肯跳到倒數第二拍。',
      '母親病逝那年她十四歲，接下了紅衣和舞鞋。班主嫌她脾氣硬，不肯陪酒，戲份越排越少。散了戲她就到船頭自己跳，跳給河水看。',
      '後來順水班散夥，班主捲走了最後一筆包銀。那晚她沒睡，在河邊的空戲台上跳到天亮，收了袖子，打定主意：下一個落腳的地方，得有人等她回來吃飯。',
    ],
  },
  // ---------- 陸小七 ----------
  xiaoqi: {
    title: '第七枚銅板', teaser: '他疊銅板的時候，總是數到六就停。',
    start: { aff: 40 },
    steps: [
      { hint: '他口袋裡那串銅板，數來數去少一枚', aff: 40,
        lines: [['narr', '陸小七把六枚銅板排在桌上，枚枚磨得發亮，上頭都刻著一個小字。'], ['xiaoqi', '大師兄、二師姐、三師兄……師父收一個徒弟，就刻一枚銅板。'], ['xiaoqi', '出師那天，銅板得還給師父。意思是手藝學成了，不欠師父了。'], ['xiaoqi', '結果這六個全是半夜翻牆跑的！大師兄還留了張字條，說「師父{你}打呼，瓦片都掉渣」。銅板往桌上一扔，頭都沒磕一個。'], ['player', '那第七枚呢？'], ['xiaoqi', '師父還沒來得及刻我的，就掉進河裡了。所以我啊，嘿嘿，連「入門」都不算。']],
        reward: { aff: 4 } },
      { hint: '夜市裡有個攤子，賣的東西讓他臉色變了', aff: 55,
        lines: [['narr', '夜市角落有個舊貨攤，攤上擺著一只雜耍用的彩漆木箱。小七盯著它，後頭有人擠過去，他也沒挪腳。'], ['xiaoqi', '這是我師父的箱子。箱底有個暗格，他最要緊的東西都塞在那兒。'], ['narr', '攤主開價不低。小七把口袋翻了個底朝天，今晚的賞錢全掏了出來，還差一截。'], ['player', '剩下的算我的。回頭從你月俸裡扣。'], ['xiaoqi', '少掌櫃，你這生意怎麼做的？哪有老闆搶著替夥計付帳，價都不砍半文。那攤主嘴都咧到耳根了。'],
        ['narr', '他抱著箱子蹲在路邊，摸到箱底，手指縮了回來。在褲腿上蹭了兩下，才又伸進去把暗格推開。'], ['narr', '暗格裡是一枚沒刻完的銅板，上面只有半個「七」字。旁邊壓著一張發黃的紙條。']],
        reward: { aff: 6, money: -200 } },
      { hint: '那張紙條他一直不敢看', aff: 70,
        lines: [['narr', '小七把紙條攤在燈下。字歪歪扭扭，有幾個還疊在一塊，是喝醉的人寫的。'], ['narr', '「小七：前頭那六個會跑，是我沒教好。{你}不一樣，{你}是我教得最好的一個。這枚銅板我只刻一半，剩下一半{你}自己刻。哪天{你}覺得夠格了，刻完它就算出師。」'], ['xiaoqi', '……這個老酒鬼。'], ['xiaoqi', '他哪是喝醉了掉進河裡。那天晚上，我的飛刀掉下去，他是下去撈刀的。'],
        ['xiaoqi', '我逢人就說他喝醉了。這樣講就不用說是我害的。'],
          ['narr', '小七借了把刻刀，一筆一筆把那半個字補完，吹掉銅屑。'],
          ['narr', '七枚銅板疊成一座小塔，放在表演台的角落。'],
          ['xiaoqi', '大師兄、二師姐、三師兄……你們六個看清楚啦，最上面這一枚是我小七的。'],
          ['player', '（那個「七」字，前半是他師父刻的，後半是他刻的。不湊近看，看不出來是兩個人刻的。）'],
          ['xiaoqi', '規矩說，出師那天，銅板要還給師父。……師父，我先替{你}收著。七枚都在，一枚也沒少。'],
          ['xiaoqi', '師父，徒弟出師了！'],
          ['xiaoqi', '往後這座台子，就是咱們「陸家班」的地盤！對了少掌櫃，要是真有江湖高手來搶台子，你先替我頂著啊。']],
        reward: { aff: 8, rep: 60, attr: ['speed', 4] } },
    ],
    backstory: [
      '陸小七是個棄嬰，丟在夜市的戲台底下。走江湖耍雜耍的陸老酒把他撿回去，用米湯兌酒糟餵大。「陸」是師父的姓，前頭有六個師兄師姐，他就叫小七。',
      '陸老酒手藝極好，酒品極差，六個徒弟學成了都受不了他，連夜走人。小七沒走。他白天賣藝，晚上去酒館把醉倒的師父拖回破廟。',
      '三年前的中元夜，小七失手把飛刀掉進河裡，師父下去撈，再也沒上來。從那以後，他逢人就說自己「排行第七」。有人問前面六個哪去了，他就掰著指頭一個一個說給人聽。',
    ],
  },
  // ---------- 秋水 ----------
  qiushui: {
    title: '下游的燈', teaser: '她每天收網前，都會朝下游看一眼。',
    start: { aff: 40 },
    steps: [
      { hint: '她的船上有一盞從不點的燈', aff: 40,
        lines: [['narr', '秋水的船頭掛著兩盞燈。一盞天天點，另一盞的燈芯是新的，卻從來沒亮過。'], ['qiushui', '……那盞是我哥的。'], ['qiushui', '六年前漲大水，他撐船去下游救人，沒回來。'], ['qiushui', '爹說，燈一點就是認了人不在。所以不准點。'], ['qiushui', '我每天收網，都往下游看一眼。……習慣了。'],
        ['player', '（那盞燈從來沒亮過，燈芯卻是新的。她一直在換。）']],
        reward: { aff: 4 } },
      { hint: '陪她去下游走一趟', aff: 55, need: { item: { fish: 3 } },
        lines: [['narr', '你在船頭烤了三尾魚。給魚翻了個面，秋水的眼睛就停在上頭。'], ['qiushui', '這面焦了。這尾給我。焦的，刺比較脆。'], ['narr', '你陪她順流而下，另外兩尾烤得金黃的魚，分給了沿岸的人家。你們一戶一戶敲門，打聽她哥哥的事。'], ['narr', '問到第九戶，一位瞎了一隻眼的老婦人摸著船舷，摸到船頭，眼淚就下來了。'], ['narr', '「這船我認得。六年前，有個後生撐的就是這種船，把我和孫子推上了屋頂。等水退了，人就找不著了。」'], ['qiushui', '……他有沒有說什麼？'], ['narr', '「他說他妹子的網還沒補完，他得趕回去。」'], ['narr', '秋水的槳在水面上打空了兩下。回程一路只有水聲。'], ['narr', '你留給她的那尾焦魚，她吃完了，連刺都嚼了下去。']],
        reward: { aff: 6 } },
      { hint: '那盞燈也許該亮了', aff: 70,
        lines: [['narr', '秋水把那盞舊燈從船頭拿下來，用袖子擦。燈罩都透亮了，她還在擦。'], ['qiushui', '我以前覺得，點了燈就是不等他了。'], ['qiushui', '現在知道了。他最後還在推人上屋頂。他沒有白走。'], ['narr', '她把燈點亮，掛回船頭。兩團光落在水面上，連對岸的蘆葦都照出來了。'],
          ['qiushui', '……亮了。'],
          ['narr', '她的手還扶在燈籠底下，沒有放開。這盞燈的燈芯換了六年，今天才頭一回點著。'],
          ['qiushui', '哥，網我早就補好了。'], ['qiushui', '以後下游有人被水困住，我去。{你}在天上，替我看著水色。'], ['narr', '那年之後，桃溪下游的人夜裡聽見漲水，就先推開窗，找那條點著兩盞燈的船。']],
        reward: { aff: 8, rep: 80, attr: ['str', 4] } },
    ],
    backstory: [
      '秋水家三代都在桃溪打魚。母親走得早，父親話少，帶大她的是大她八歲的哥哥春舟。認水色、補漁網、看雲識天，都是哥哥手把手教的。',
      '六年前桃溪決堤，春舟撐著家裡唯一的船去下游救人，一去不回。父親從此不許家裡提「下游」兩個字，自己卻一趟一趟往那邊找人，找到摔壞了腿。',
      '十三歲的秋水接過了船槳。她話少，就是那年落下的。撐著船，耳朵得空出來。',
    ],
  },
  // ---------- 槐伯 ----------
  laohuai: {
    title: '接在老樹上的新枝', teaser: '他的包袱裡有一把很舊的小鋤頭，不是他的尺寸。',
    start: { aff: 35 },
    steps: [
      { hint: '那把小鋤頭，是給誰用的？', aff: 35,
        lines: [['narr', '槐伯坐在田埂上，拇指來回蹭著一把小鋤頭。鋤頭才巴掌大，木柄已經握得發亮。'], ['laohuai', '這是老頭子給孫女打的。她五歲那年，吵著要跟爺爺種樹。'], ['laohuai', '就種了一棵。她說等樹結了果，頭一顆要摘給爺爺吃。'], ['laohuai', '六年前大水來的那天，她爹娘帶她走親戚去了。老頭子在果園裡往坡上跑，躲過了。他們沒躲過。'], ['laohuai', '老天爺留錯了人。'],
        ['narr', '你在田埂上坐下來，陪他坐到天黑。田裡的蛙一隻接一隻叫了起來。']],
        reward: { aff: 4 } },
      { hint: '後院那棵小桃樹病了', aff: 50, need: { item: { honey: 2 } },
        lines: [['narr', '半夜你起來關窗，看見後院還亮著一盞小燈籠。槐伯搬了張矮凳，坐在小桃樹旁邊。'],
          ['player', '槐伯，夜裡涼，先進屋睡吧。樹又不會跑。'],
          ['laohuai', '老頭子不睏。少掌櫃先去睡，先去睡。'],
          ['narr', '後院的小桃樹葉子捲了邊。槐伯守了它一夜，肩頭全是露水。'],
          ['narr', '燈籠早就燒完了。他兩根手指捏著一片捲起來的葉子，看了很久，沒聽見你走過來。'],
          ['laohuai', '昨天是五片，今天是八片。……乖，撐著點，天就快亮了。'],
          ['laohuai', '那年水來的時候，老頭子跑得快。這一回我不跑了，我就坐在這兒陪{你}。'],
          ['narr', '天亮時，你沖了一碗溫蜜水端給他。'],
          ['laohuai', '咳，忒甜了，少掌櫃這是要醃蜜餞哪？剩下的給它吧，它比老頭子渴。'],
          ['narr', '他拿手指蘸著剩下的蜜水，往枝幹的裂口上抹。'], ['laohuai', '土法子，土法子。蜜能封住樹的傷口，還能招益蟲。'], ['miao', '槐爺爺，樹會好嗎？'], ['laohuai', '會好，會好。這棵啊，是從老樹上剪下來的一截枝。老樹讓大水沖過。'], ['laohuai', '就是我孫女種的那一棵。整片果園，就剩它這一截還活著。'], ['narr', '難怪他一天要來看這棵樹三次。']],
        reward: { aff: 6, attr: ['str', 3] } },
      { hint: '等那棵小桃樹緩過來', aff: 65,
        lines: [['narr', '捲邊的葉子舒展開了。枝頭上掛著一顆小桃，還是青的。'], ['laohuai', '結果了！第一年就結果了！老頭子天天拿竹竿守著，巷口那幾隻野麻雀賊精賊精的，三步之內都沒敢來！'], ['narr', '槐伯天天來看，看到桃子從青裡透出紅來，才伸手摘下。他用袖子擦了又擦，遞給了青苗。'], ['laohuai', '丫頭說過，第一顆要摘給爺爺。好，好，爺爺收到嘍。'], ['laohuai', '這一回換爺爺摘給小輩吃。這樣才對……這樣才接得上。'], ['miao', '好甜！槐爺爺，核我要留著，明年種在旁邊！'], ['narr', '槐伯滿臉的皺紋都擠到了一塊。那把小鋤頭，後來就掛在青苗的鋤頭旁邊。']],
        reward: { aff: 8, rep: 50, items: { honey: 4 } } },
    ],
    backstory: [
      '槐伯本名槐守田，祖上三代種果樹。他年輕時走南闖北學嫁接，能讓一棵樹上同時結三種果子，鎮上的人都叫他「槐半仙」。',
      '手藝他不大提，逢人只誇孫女。那孩子愛蹲在樹下問：「爺爺，樹會不會痛？」大水那年，兒子一家三口都沒能回來，四十畝果園也只剩爛泥。',
      '他在廢園裡坐了七天。孫女種的那棵樹倒了，枝上還有一截是綠的。他剪下來揣進懷裡，出了門去找一塊能讓它活的地。',
    ],
  },
  // ---------- 謝夫 ----------
  xiefu: {
    title: '第一千零一道菜', teaser: '機關人的心核裡，有一段它自己也讀不出來的記錄。',
    start: { aff: 40 },
    steps: [
      { hint: '它最近做菜，總是多擺一副碗筷', aff: 40,
        lines: [['narr', '謝夫每天收工前，都要做一道沒人點的菜。它擺上一副碗筷，站在旁邊，等到菜不冒熱氣了。'], ['xiefu', '稟報：此為心核首條規矩，編號「零」。排在所有事項，最前面。'], ['xiefu', '內容：每日為主人備妥晚膳。'], ['player', '可是你的主人……'], ['xiefu', '主人，於二百九十七年前停止進食，推算誤差，不超過三日。照人間說法，這叫「過世」。謝夫，知道。'], ['xiefu', '只是銘文裡，沒有寫幾時可以停手。謝夫……不知道該怎麼停。'],
        ['narr', '菜涼透了。它把菜收走，再把那副沒人用過的碗筷洗了一遍，擦乾。']],
        reward: { aff: 4 } },
      { hint: '它想做一道「沒有食譜」的菜', aff: 55, need: { item: { egg: 3, flour: 3 } },
        lines: [['narr', '謝夫的心核深處鎖著一段記錄。你陪它試了三個晚上，有一晚試岔了，它差點把自己改名叫「炒麵」。最後一行總算讀出來了。'], ['narr', '「謝夫：我教了{你}一千道菜，還差一道沒教。這一道沒有食譜。哪天{你}想給誰做頓飯，規矩裡沒寫，{你}還是想做，做出來的就是它了。」'], ['xiefu', '難以理解。偃師留下的敕令裡，沒有「想」。'], ['player', '雞蛋、麵粉都在這兒。今晚別管食譜，做壞了算我的。'], ['narr', '它的手懸在鍋上，頭一回停住了。這一次火候沒按七分，翻鍋也沒按三次。'], ['narr', '端出來的是一塊蛋餅，邊上焦了一圈，形狀也是歪的。'], ['xiefu', '稟報：火候失準，成色偏黑，蛋殼殘留率，約百分之三。但是，謝夫，「想」讓少掌櫃嚐嚐看。'], ['narr', '蛋餅太鹹了。你吃得一口不剩，焦的那圈也吃了。謝夫把「鹹了」兩個字記下來，一共記了三遍。']],
        reward: { aff: 6, attr: ['cook', 3] } },
      { hint: '編號「零」的規矩也許可以改寫', aff: 70,
        lines: [['narr', '這一天收工以後，謝夫照例做菜、擺碗筷。一副，兩副，三副……'],
          ['narr', '擺了滿滿一整桌。'],
          ['player', '謝夫，今天有客人要來？'],
          ['xiefu', '稟報：沒有客人。以前，每天擺一副。今天，每個人都有。'],
          ['xiefu', '首條規矩「零」已改寫。新內容：每日為「家人」備妥晚膳。'], ['xiefu', '「家人」的定義：會說「謝夫，辛苦了」的人。以及，撞壞桌子，事後會幫忙撿木屑的人。目前已記下：雲來客棧，全員。'],
          ['narr', '它胸口的心核亮了一下，靈光比平常暖。'],
          ['lian', '謝夫{你}這個笨機關，蛋餅又煎焦了啦。'], ['xiefu', '稟報：是故意的。第一千零一道菜，就是這個味道。'],
          ['narr', '那天晚上沒有一道菜放到涼。']],
        reward: { aff: 8, rep: 60, attr: ['cook', 4] } },
    ],
    backstory: [
      '三百年前，偃師謝無咎的妻子病重，再也嚐不出味道。他耗了半生造出一具會做菜的機關人，想讓她再吃一口「好吃」的東西。完工那天，妻子已經走了三個月。',
      '謝無咎沒有拆掉它，給它取名「謝夫」。「謝」是自己的姓，「夫」是他再也當不成的丈夫。他把會做的一千道菜一道一道教給它，每晚讓它做一道，擺兩副碗筷。',
      '謝無咎後來出海找一種食材，再也沒有回來。規矩裡沒寫何時停手，機關人就在封死的地宮裡，獨自做了二百九十七年的晚膳。心核裡那段鎖住的留言，開鎖的法子只有一個：等它第一次「想」做一道沒有食譜的菜。',
    ],
  },
  // ---------- 瑤光 ----------
  yaoguang: {
    title: '人間的第七種味道', teaser: '她有一本小冊子，上面記著「還不懂的事」。',
    start: { aff: 45 },
    steps: [
      { hint: '她的小冊子上，有一頁畫滿了圈', aff: 45,
        lines: [['narr', '瑤光的冊子上寫著：「酸、甜、苦、辣、鹹、鮮。凡人說還有第七種味道。問了一圈，沒有人知道是什麼。」'], ['yaoguang', '阿蓮說是「鍋氣」。孫婆婆說是「回甘」。'], ['yaoguang', '我還問過呂布，他說是「天下無雙」。這個應該不對吧？'], ['yaoguang', '{P}，星星是嚐不出味道的。我化了凡身落到人間，才頭一回知道什麼叫酸，什麼叫辣。'], ['yaoguang', '我是不是……還漏嚐了一種呀？'],
        ['player', '那就一樣一樣嚐。灶房天天開火，急什麼。']],
        reward: { aff: 4 } },
      { hint: '她想親手煮一碗最簡單的東西', aff: 60, need: { item: { rice: 3, egg: 2 } },
        lines: [['narr', '瑤光要自己煮一碗蛋粥。誰來幫忙，她就拿勺子擋誰。'], ['narr', '第一鍋焦了。第二鍋太稀。第三鍋忘了放鹽。她袖子上全是米湯，轉身又去淘米。'], ['yaoguang', '在天上的時候，想要什麼，動個念頭就有了。'], ['yaoguang', '這鍋米我瞪了它三次，還偷偷捻訣對它唸了兩遍星訣，它照樣燒焦！凡間的米好倔喔。'], ['narr', '第四鍋終於像樣了。剛好有個趕夜路的小販進來，縮著脖子直搓手，肚子咕嚕咕嚕叫。瑤光把粥端了過去。'], ['narr', '小販喝到碗底，拿袖子抹了把眼睛：「跟我娘煮的一個味道。」'], ['yaoguang', '{P}，他哭了，可碗是空的。這是什麼味道？']],
        reward: { aff: 6, attr: ['cook', 3] } },
      { hint: '冊子上的那一頁，她有答案了', aff: 75,
        lines: [['narr', '瑤光把那一頁的圈圈全部塗掉，在旁邊寫下一個字，拿手遮著不給你看。'], ['yaoguang', '我知道第七種是什麼了。'], ['yaoguang', '是「等」。'], ['yaoguang', '煮粥要等它滾。客人要等菜上桌。打烊了，大家還要等最後一個人回來才開飯。'], ['yaoguang', '星星什麼都不用等，所以才嚐不出來。'], ['player', '那妳現在嚐得出來了？'], ['yaoguang', '嗯。晚上你一出門我就嚐到了，有一點苦。等你回來，又變甜了。'], ['narr', '她把冊子合上。封面上「還不懂的事」幾個字劃掉了，旁邊新寫了一行：「想慢慢懂的事」。']],
        reward: { aff: 8, rep: 60, attr: ['charm', 4] } },
    ],
    backstory: [
      '北斗七星各司其職：天樞主生、天璇主察、天璣主祿……第七星瑤光主「破」，破舊立新。七星裡頭，只有她這一顆可以「改變」。',
      '她在天上看了人間三千年。別的星看王朝興替，她總盯著夜裡還亮著燈的小鋪子。鋪子裡的人哈欠連天，還替晚歸的人留一盞燈、熱一碗湯。她看不懂。',
      '星宮的規矩是「觀而不涉」。她問天璇「熱湯是什麼味道」，問了三百次，天璇答不上來。一個沒有月亮的晚上，瑤光頭一回自己拿了主意，鬆開了手。',
    ],
  },
  // ---------- 劍無歸 ----------
  yan: {
    title: '劍無歸三字', teaser: '沒有人知道他原本叫什麼名字。',
    start: { aff: 45 },
    steps: [
      { hint: '他的茶杯有兩只，另一只從來不用', aff: 45,
        lines: [['narr', '劍無歸泡茶，總要擺兩只杯子。兩杯都倒滿，他只喝其中一杯。'], ['yan', '那杯是我師弟的。'], ['yan', '三百年前，孤峰上劍氣失控。有一劍衝著我來，師弟替我擋了。'], ['yan', '他平常做什麼都比我慢半拍，就那一次比我快。……人就這麼沒了。'], ['yan', '劍氣還在往外衝，劍冢的門得有人從裡面封上。我就留下了。'], ['yan', '那小子愛喝茶。我泡一壺就替他倒一杯。'],
        ['narr', '那杯沒有人喝的茶已經涼了。他提起壺，又往裡頭添了點熱水。']],
        reward: { aff: 4 } },
      { hint: '他想泡一壺像樣的茶', aff: 60, need: { item: { tea: 5 } },
        lines: [['narr', '劍無歸親自挑茶葉、燒水、溫杯子。水燒到一半，他嫌你的水壺嘴太粗，倒掉又自己重燒了一壺。'], ['yan', '行了，別盯著看。坐。我原本不叫劍無歸，師門給的名字是「燕知還」，知道要回來的意思。'], ['yan', '劍冢的門只消封上幾年，劍氣就壓得住。封滿了，我也真出來過一回。'], ['yan', '師弟早就不在了。山下擺茶攤的那位故人，也在那幾年裡老死了。外面沒有人等我。'], ['yan', '我又回了劍冢，把舊名字劃掉，在石壁上刻了「劍無歸」三個字。姓也不要了，只留一把劍。沒地方可以回去，那就不回了。'], ['narr', '茶泡好了。第二杯，他推到了你面前。'], ['yan', '喝吧。三百年了，這一杯總算有人喝。']],
        reward: { aff: 6, attr: ['str', 3] } },
      { hint: '有位年老的客人，帶來了一句三百年前的話', aff: 75,
        lines: [['narr', '一位白髮蒼蒼的道人來投宿，進門連包袱都沒卸，眼睛就定在了劍無歸身上。'], ['narr', '「貧道青冥劍派第十四代掌門，稽首了。本派祖師留下一段話，一代一代交代下來：哪天見到一位白頭髮、少年長相的劍客，一定要轉告給他。」'], ['yan', '……說。'], ['narr', '「祖師說，這是前輩的師弟斷氣以前託他帶的話：『師兄，那一劍是我自己要擋的，{你}不欠我。門封好了就出來，別讓我白擋。』」'], ['narr', '劍無歸手裡端著的茶晃了出來，燙了他一手。三百年，這隻手沒抖過。'], ['yan', '臭小子。門早就封好了，是我自己又躲了回去。'], ['narr', '那天夜裡，他以指作劍，在後院的石頭上重新刻了三個字：燕知還。他拂去石粉，看了看，又在旁邊補上一行小字：「還於雲來」。']],
        reward: { aff: 10, rep: 100, attr: ['str', 5] } },
    ],
    backstory: [
      '三百年前，青冥劍派最出色的弟子有兩位：師兄燕知還劍快，師弟沈青冥心細。兩人從小一塊偷師父的茶喝，約好將來一個當掌門，一個當掌門的茶童，輪流當。',
      '孤峰劍冢裡封著歷代劍修的殘餘劍意。那一年忽然失控，劍氣直衝山下的十幾個村鎮。要封門，得有一位劍修留在裡面，拿自己當鎖。',
      '劍氣失控那天，師弟替他擋下一劍，沒有救回來。他一個人走進劍冢，從裡面把門封上。劍冢裡沒有日夜，第一年他的頭髮就全白了，劍意卻把容貌凝在了二十多歲。「劍無歸」是他給自己取的名字，他沒想過還會有人來喊。',
    ],
  },
  // ---------- 呂布 ----------
  lubu: {
    title: '赤兔不肯吃的草', teaser: '那匹紅馬最近總是對著東邊嘶鳴。',
    start: { aff: 40 },
    steps: [
      { hint: '後院的馬槽，草料一口沒動', aff: 40,
        lines: [['narr', '赤兔三天沒碰草料了，梗著脖子朝東，一聲接一聲地嘶鳴。'], ['lubu', '赤兔啊赤兔，汝也想回去嗎？'], ['lubu', '少掌櫃，吾跟汝說實話。吾不是「迷路」才來到這裡的。'], ['lubu', '白門樓上，繩子勒進脖子的時候，吾聽見赤兔在城下叫。接著眼前一片白。再睜開眼，人已經躺在一片菜田裡了。'], ['lubu', '吾在那邊已經是個死人。'],
        ['narr', '赤兔又叫了一聲。呂布伸手按在牠的脖子上，順著鬃毛捋到底，再從頭捋一遍。']],
        reward: { aff: 4 } },
      { hint: '他想做一頓「那邊」的飯', aff: 55, need: { item: { pork: 3, flour: 3 } },
        lines: [['narr', '你陪呂布揉麵、剁肉。他手勁大，一掌一掌把肉餅拍得又厚又硬，往案板上一敲，噹噹作響。'], ['lubu', '這是并州的軍糧！行軍揣在懷裡，放三天都不壞，遇襲還能擋一箭！'], ['lubu', '……吾這輩子拜過兩位義父，換過四面旗。天下人罵吾「三姓家奴」。'], ['lubu', '罵得對。吾只會打仗，誰給的官大，吾就替誰打。'], ['lubu', '在汝這裡，吾端一天盤子，客人會跟吾說「多謝」。吾打翻了桌子——是那桌子自己腿軟——阿蓮罵完了，還是給吾留飯。'], ['lubu', '沒有人問吾值多少兵馬。這樣的日子，吾在那邊連一天都沒過上。'], ['narr', '他把第一塊肉餅掰成兩半，一半遞到赤兔嘴邊。赤兔聞了聞，噴了他一手熱氣，低頭吃了。']],
        reward: { aff: 6, attr: ['str', 3] } },
      { hint: '東邊的天空，夜裡出現了一道裂開的光', aff: 70,
        lines: [['narr', '這天夜裡，子時剛過，東邊的天上裂開一道細細的白光，半扇門似的虛掩著。赤兔朝著它嘶叫，前蹄把地都刨開了。'], ['lubu', '那是來接吾的。從那裡回去，等著吾的怕還是白門樓，還是那根繩子。'], ['player', '那就別回去。'], ['lubu', '哈哈哈！少掌櫃說得輕巧。大丈夫生於天地間——'], ['narr', '話說到一半斷了。他低頭看著自己手裡的托盤。'], ['lubu', '……大丈夫生於天地間，豈能丟下沒上完的菜！靠窗那桌的湯還沒送。'],
          ['narr', '呂布翻身上馬，沒有往那道光去。'],
          ['narr', '他騎著赤兔繞客棧跑了三圈，在門口勒住韁繩。'],
          ['narr', '托盤還穩穩地端在他手上，湯一滴也沒灑。'],
          ['lubu', '赤兔，汝看清楚了。那扇門後面有仗可以打，有大官可以當，還有一根繩子在等吾。'],
          ['narr', '白光靜靜地停在天上。赤兔刨了刨地，一步也沒有往前。'],
          ['lubu', '這扇門後面，有一桌客人在等湯。……吾選這一扇。'],
          ['narr', '他拔下頭上一根雉雞翎，對著東邊的天空用力丟了出去。'],
          ['lubu', '告訴那邊的人，溫侯呂布已經死在白門樓了！活下來的這個，是雲來客棧的跑堂！'], ['narr', '白光閃了閃，合上了。赤兔打了個響鼻，低頭就啃青苗的菜。遠處立刻傳來青苗一聲慘叫：「呂布大哥，{你}家馬又偷吃我白菜啦——！」']],
        reward: { aff: 8, rep: 80, attr: ['speed', 4] } },
    ],
    backstory: [
      '史書上的呂布，死在建安三年冬的白門樓。這個呂布也記得那根繩子。他斷氣前最後一個念頭是：「赤兔還沒餵。」',
      '歸墟海眼吞時光，偶爾也把別處的東西吐出來。一人一馬，就這麼吐到了一千多年後的菜田裡。他花了三天才相信世上沒有曹操、劉備了，又花了三個月才把「客官」兩個字喊順。',
      '他對外只說自己「迷路」。天下人罵了他一輩子，到了一間小客棧，沒動一刀一戟，就有人留他住下。這話他說不出口。',
    ],
  },
  // ---------- 海若 ----------
  haire: {
    title: '燈塔上的名冊', teaser: '她記得每一個名字，卻不記得自己的。',
    start: { aff: 40 },
    steps: [
      { hint: '她的袖子裡，藏著一卷很長很長的紙', aff: 40,
        lines: [['narr', '海若攤開一卷紙。紙捲一路滾到大堂門邊，還沒到頭，端湯路過的阿蓮差點絆個踉蹌。紙上密密麻麻全是人名，有些墨跡已經淡得認不出了。'], ['haire', '這些人困在漩渦裡，看見我的燈，才出來的。一共四千一百二十七個。'], ['haire', '救起一個人，我就問他的名字，記下來。歸墟會吞掉人的記性。我怕忘了他們。'], ['player', '那妳自己的名字呢？'], ['haire', '「海若」是海神的名字。我救起的第一個人是個老船工，他替我取的。'], ['haire', '我原本的名字寫在名冊的最前面。那一段早就讓海水泡爛了。'],
        ['player', '爛了也還是紙，字跑不掉。改天攤開來，我們一個一個認。']],
        reward: { aff: 4 } },
      { hint: '她想嚐嚐「岸上的魚湯」', aff: 55, need: { item: { fish: 2, tofu: 2 } },
        lines: [['narr', '你燉的鮮魚豆腐湯在灶上滾著。海若守在鍋邊，眼睛只看著火，手上差點把燈油當香油往鍋裡添。幸好你手快，攔住了。'], ['haire', '這三百年，常有人問我：「妳怎麼一個人守在那裡？」'], ['haire', '我答不上來。只記得以前有一艘船，沒有回來。'], ['narr', '湯好了。她喝了一口，湯勺停在半空，湯順著勺邊滴回碗裡。'], ['haire', '這個味道以前有人煮給我喝過。在一艘船上。船艙很小，那個人一邊煮一邊唱歌。'], ['haire', '我唱的那首漁歌，就是那個人教的。']],
        reward: { aff: 6, attr: ['art', 3] } },
      { hint: '名冊最前面的那一段，也許還讀得出來', aff: 70,
        lines: [['narr', '你們從燈塔的石縫裡取回名冊泡爛的頭幾頁，攤在燈下，用米湯一點一點托平。墨跡浮了上來，只有兩行。'], ['narr', '「阿螺，娘出海了。妳替娘把燈點著，娘只要看見燈就回得來。」'], ['haire', '……阿螺。'], ['haire', '我叫阿螺。我在等我娘。'], ['narr', '她沒有哭。燈花爆了兩回，她的手指還按在那兩行字旁邊。'], ['haire', '她沒有回來。那盞燈我是替她點的。四千一百二十七個人看著它，回了自己家。'], ['haire', '這樣算起來，不算白等。'],
        ['player', '阿螺。這個名字我記下了。往後妳要是又忘了，就來問我。'], ['narr', '那天晚上她唱了一首誰也沒聽過的歌，是漁家哄孩子睡覺的調子。唱完，她在名冊的最後添了一行：「阿螺，已上岸。」']],
        reward: { aff: 8, rep: 80, attr: ['art', 4] } },
    ],
    backstory: [
      '從前，歸墟邊上還有漁村。村裡有個小女孩叫阿螺，母親是遠近聞名的船娘，每回出海前都教她唱一段漁歌，說在海上聽見了就曉得家在哪一頭。',
      '那一年海眼忽然擴大，捲走了母親的船。七歲的阿螺爬上廢棄的燈塔，點起了燈，從此再也沒有下來。歸墟吞掉了她的年歲，又一口一口吞她的記性。',
      '母親的臉、自己的名字，她都忘了。天一黑，手還是會去點燈，嘴裡還是哼著那支歌。海眼邊上的時光是亂的，她記得以前發生的事，偏偏記不起自己是誰。',
    ],
  },
  // ---------- 莫回 ----------
  mohui: {
    title: '碎掉的另一半', teaser: '鏡子只有半面。另外半面在誰的手裡？',
    start: { aff: 40 },
    steps: [
      { hint: '{她|他}照鏡子的時候，鏡子裡沒有倒影', aff: 40,
        lines: [['narr', '莫回站在銅鏡前替客人整理衣領。鏡子裡沒有{她|他}，只見客人的領子自己立了起來。那位大叔連唸三聲佛，茶錢塞了雙倍。'], ['mohui', '失禮了。鏡子本來就照不出鏡子。不過我照不出來，是因為只剩下一半。'], ['mohui', '我以前的主人姓溫，是位掌櫃，開的也是客棧。有個下雪天，他的妻子出門買鹽，沒有回來。'], ['mohui', '他求我把那一天倒回去。我倒了。她還是出了門。'], ['mohui', '他又求。我又倒。一共倒了九百九十九次。'], ['mohui', '第一千次，我裂開了。']],
        reward: { aff: 4 } },
      { hint: '{她|他}說另外半面鏡子「還在等」', aff: 55, cond: () => typeof Story === 'undefined' || !Story.boss || Story.boss('qianhui') || G.day >= 60,
        lines: [['narr', '莫回把手攤開給你看。{她|他}的掌心裡有一道鏡痕，從來沒有癒合過，燈火一照，還會反光。'], ['mohui', '鏡淵最底下的那隻千悔魘，就是我的另外半面。'], ['mohui', '我這一半想讓他往前走。它那一半還想替他再倒一次。'], ['mohui', '那九百九十九次裡，溫掌櫃攔過她，也替她去買過。有一回，他先把鹽罐裝滿了。'], ['mohui', '都沒有用。她本來就不是去買鹽。她病得快不行了，自己知道，不想讓他看著她走。'], ['mohui', '我早就知道，沒敢告訴他。……他知道了就不需要鏡子了。'],
        ['player', '現在呢？還怕嗎？'],
        ['mohui', '怕。……不過這句話，還是得找一天跟他說。']],
        reward: { aff: 6, attr: ['charm', 3] } },
      { hint: '有一句話，{她|他}欠了那位掌櫃三百年', aff: 70,
        lines: [['narr', '從鏡淵回來以後，有一天晚上，莫回在後院擺了一張空椅子，對著它坐下。'], ['mohui', '溫掌櫃。這句話我第一次就該跟{你}說的。'], ['mohui', '「她出門以前回頭看了{你}一眼，還笑了。{你}倒回去多少次，那一眼都是一樣的。她想留給{你}的，就是那一眼。」'], ['mohui', '我把{你}困在那一天，困了九百九十九次。對不起。'],
          ['narr', '椅子是空的。後院裡只有風吹過的聲音。'],
          ['narr', '{她|他}掌心的鏡痕亮了一下，淡了下去。'],
          ['narr', '銅鏡裡第一次映出一個白衣人的身影，邊上還有些模糊，眉眼已經看得清了。'],
          ['mohui', '……原來我長這個樣子。'], ['mohui', '鬢角翹起來一撮。難怪剛才大堂裡的小丫頭盯著我笑。'], ['mohui', '少掌櫃，以後有客人跟我說起後悔的事，我就勸他回頭看一眼。一眼就好。看完了就回來喝湯。']],
        reward: { aff: 8, rep: 70, attr: ['charm', 4] } },
    ],
    backstory: [
      '「太虛回溯鏡」是一位煉器師替早夭的女兒鑄的。鑄好那天，他只看了一眼，就把鏡子封進匣子裡，留下一句話：「能倒回去的東西，最會害人。」',
      '鏡子輾轉落到一位姓溫的客棧掌櫃手中。回溯了九百九十九次，鏡身撐不住，裂成兩半。執著的那一半沉入鏡淵，化成千悔魘；不忍的那一半化成人形，就是莫回。',
      '「莫回」是溫掌櫃替{她|他}取的名字。{她|他}起初以為，這兩個字是說給照鏡子的人聽的。在雲來客棧站了一陣子櫃檯，天天有人喊{她|他}「莫回」，{她|他}才聽出來，溫掌櫃是在跟{她|他}說話。',
    ],
  },
  // ---------- 甜姑 ----------
  tiangu: {
    title: '起沙', teaser: '她的銅鍋底下，刻著一個不是她的名字。',
    start: { aff: 40 },
    steps: [
      { hint: '她那口銅鍋，從不讓別人洗', aff: 40,
        lines: [['narr', '甜姑把她那口銅鍋刷得鋥亮，誰伸手幫忙，木勺就敲誰的手背。昨天有個跑堂想替她拎鍋，手背到今天還紅著。刷完，她拿拇指去蹭鍋底的一行小字：「阿滿糖水」。'], ['tiangu', '阿滿是我娘。這口鍋是她的嫁妝，也是她的招牌。'], ['tiangu', '渡口那間鋪子本來就叫「阿滿糖水」。我接手以後才改成「甜姑」的。'], ['tiangu', '鎮上的人都說我不孝，連娘的招牌都敢換。'], ['tiangu', '是我娘自己叫我換的。他們又不知道。']],
        reward: { aff: 4 } },
      { hint: '她想熬一鍋最費工夫的糖水', aff: 55, need: { item: { honey: 3 } },
        lines: [['narr', '紅豆在銅鍋裡滾了兩個時辰。甜姑握著長勺一圈一圈地攪，汗順著胳膊往下淌。'], ['narr', '你接過勺子替她攪。蜂蜜照她說的，分成三次下鍋。'], ['tiangu', '我娘熬了一輩子糖水，手腕都熬壞了。到後來連勺子都握不住。'], ['tiangu', '她就躺在床上教我：「豆子要熬到它自己裂開，不准拿勺子去壓。壓出來的豆沙是死的。」'], ['tiangu', '我那時候才十五歲嘛，嫌慢，就偷偷壓了。客人都吃不出來。我娘吃一口就吐掉了。'], ['tiangu', '她說：「阿甜，這口鍋是妳的了。招牌也換成妳自己的名字。還掛著我的，妳一輩子都會覺得是在替我熬。」'],
        ['tiangu', '我那時候聽不懂，就一直點頭。招牌換上去那天，我在鋪子門口站到天都黑了。'], ['narr', '紅豆起沙了。她舀了第一碗，沒有給你，擺在了灶台上。'], ['narr', '第二碗她自己喝了，喝完瞪了你一眼：「蜜下得太早啦，牙都要黏住了！不過算你過關。今晚的碗歸你洗。」']],
        reward: { aff: 6, attr: ['cook', 3] } },
      { hint: '她心裡還藏著一件事', aff: 70,
        lines: [['tiangu', '少掌櫃，跟你說個祕密喔。踢館那天，我是故意挑上你們的。'], ['tiangu', '我接手鋪子快十年了。頭幾年娘躺在床上，還能替我試味。七年前她走了，鋪子就剩我一個。熬出來的糖水人人都說好，好在哪？我自己舀一勺，嚐不出來了。'], ['tiangu', '再沒有人像她那樣，吃一口就吐出來罵我。'], ['tiangu', '我就想找個地方輸一次。輸了才知道自己還差在哪裡。'], ['player', '那妳現在知道了？'], ['tiangu', '知道了。差在……我一個人吃飯吃太久了。天天對著帳本，都忘了糖水是要端給人喝的。'], ['narr', '她端下灶台上那碗紅豆沙，往你面前一推，兩手叉腰瞪著你。'], ['tiangu', '吃！不好吃就老實說。敢說客套話，這口鍋就扣你頭上。'],
          ['narr', '很甜，底下壓著一點焦香。你照實說了。'],
          ['narr', '甜姑轉過身去刷鍋，肩膀一抖一抖的。'],
          ['tiangu', '……七年了耶。好久沒有人跟我說，哪裡還差一點。'],
          ['player', '那以後每一鍋都先給我嚐。難吃，我就說難吃。'],
          ['tiangu', '哼，這是你自己說的喔。漏掉一次，我就拿木勺敲你手背。'],
          ['narr', '鍋刷了兩遍，她還沒轉回來。']],
        reward: { aff: 8, rep: 60, attr: ['cook', 4] } },
    ],
    backstory: [
      '甜姑本名田小甜，母親阿滿是渡口最有名的糖水娘子。她剛會走路就蹲在銅鍋邊上看火，到了五歲，七種糖的焦香一聞就分得出來。',
      '她十五歲那年，母親的手腕徹底壞了。臥床的三年裡，母親每天嚐她熬的糖水，好就點頭，不好就吐掉，從不留情面。母女倆那三年的話，大半都在這一口糖水裡。',
      '母親走後，她的糖水越賣越好，卻再也沒有人敢對她說一句「不好吃」。她嘴甜、脾氣衝，都是撐出來的場面。每回有人誇好喝，她心裡就咯噔一下。',
    ],
  },
  // ---------- 海老大 ----------
  hailao: {
    title: '破浪號的空舵', teaser: '他把船交給了大副，一天還要往港口望好幾回。',
    start: { aff: 40 },
    steps: [
      { hint: '颳大風的晚上，他一個人站在屋頂', aff: 40,
        lines: [['narr', '風大得快把屋瓦掀了。海老大兩腿叉開站在屋頂上，腳下紮得跟踩著甲板一樣穩。他扯開嗓子吼了一句「左滿舵」，巷口路過的野貓嗖地竄上了樹。'], ['hailao', '別笑！這種風在海上叫「收人風」。'], ['hailao', '十二年前也是颳這種風。破浪號上三十一個弟兄，我想抄近路，下令闖礁門。'], ['hailao', '貨保住了。回港一點人頭，二十四個。'], ['hailao', '七個弟兄啊。就為了我想早一天交貨。'], ['hailao', '從那以後，我的拳頭越練越硬，嗓門也越來越大。船上的人都說老大天不怕地不怕。……放屁。我怕得要命。']],
        reward: { aff: 4 } },
      { hint: '他想煮一鍋「船上的湯」', aff: 55, need: { item: { fish: 3, chili: 2 } },
        lines: [['narr', '你和海老大用一口大鐵鍋燉了滿滿一鍋辣魚。湯紅得嚇人，隔著三步都嗆鼻子。'], ['hailao', '這叫「七碗湯」。船上的規矩，出了事的弟兄，每年都得替他們留一碗。'], ['narr', '他擺開七只空碗，盛滿一碗就念一個名字。念到第七個，嗓子啞了。'], ['hailao', '最小的那個小名叫豆子，十六歲，上船才三個月。他娘把他交到我手上，說：「海老大，{你}把他當兒子帶。」'], ['hailao', '我上岸可不是因為比武輸給你們。'], ['hailao', '是大副來問我：「老大，下個月又要過礁門，闖不闖？」我張開嘴，一個字都出不來。'], ['hailao', '不敢下令的船老大，還掌什麼舵。'],
        ['player', '（我想說點什麼。看看那七碗湯，又嚥回去了。）'], ['narr', '鍋裡剩下的湯，他盛了一碗推給你，自己端著另一碗，悶頭喝到見底。']],
        reward: { aff: 6, attr: ['str', 3] } },
      { hint: '港口來了一封信', aff: 70,
        lines: [['narr', '你們在桃溪河口來回等了幾趟，總算等到一個年輕水手，曬得黝黑。他把一封信和一只布包交給海老大。'], ['narr', '信是大副寫的：「老大，礁門我們沒闖，繞了三天的遠路。貨主氣得罵娘，弟兄一個都沒少。這就是{你}十二年前想下的命令吧？{你}不敢說，我替{你}說了。舵給{你}留著。」'], ['narr', '布包裡是七塊小木牌，刻著七個名字，邊角都磨圓了。'], ['hailao', '這是……掛在我艙房裡的。這幫兔崽子，連這個都翻出來了。'], ['narr', '送信的水手撓撓後腦勺：「老大，我叫豆苗，豆子是我哥。我娘說，我哥最後一封家書上寫著：『海老大待我像親爹，娘別擔心。』」'],
          ['narr', '海老大蹲在地上，抱著頭嚎了起來。'],
          ['narr', '蘆葦叢裡的水鳥撲啦啦飛起一片。'],
          ['hailao', '豆子啊……老子沒把{你}帶回來啊！'],
          ['narr', '七塊小木牌在布上排成一排，他的眼淚一滴一滴掉在旁邊。'],
          ['hailao', '老子躲了十二年，就怕有人來跟老子要{你}！{你}倒好，還在信上說老子像親爹……'],
          ['player', '（我沒有過去拉他。這一場哭，他憋了十二年。）'],
          ['narr', '豆苗嚇得不敢動。你遞了一條布巾過去，海老大抹了好幾把臉，才站起來。'], ['hailao', '回去告訴大副，老子要在這裡再學半年。等老子學會了怎麼當一個不闖礁門也不丟臉的老大，就回去。'], ['hailao', '還有，下次出海以前，全船的人都給我來雲來客棧吃一頓！老子請客！少掌櫃，到時候記得給老子打個八折啊！']],
        reward: { aff: 8, rep: 80, attr: ['str', 4] } },
    ],
    backstory: [
      '海老大本名海大潮，漁村孤兒，十歲上船當雜役，二十五歲靠一雙拳頭和不要命的膽子，當上了「破浪號」的船老大。東海上都說他空手揍退過鯊魚。這事是真的，那年廚子落了水，他下去救人。',
      '十二年前他為趕貨期強闖礁門，折了七個弟兄。貨主多付了三成賞錢，他一文沒留，全分給了七戶人家，然後在艙房裡掛了七塊木牌。',
      '從此他比誰都兇、比誰都吵。船上一靜下來，他就聽見那七個人的聲音。跑來雲來客棧踢館，是他這十二年裡頭一回做一件跟船沒關係的事。',
    ],
  },
  // ---------- 鍾晚 ----------
  zhongwan: {
    title: '十二月的最後一天', teaser: '她每晚都在報更，天亮是什麼樣子，她沒看過。',
    start: { aff: 40 },
    steps: [
      { hint: '她在牆上畫正字，一天一筆', aff: 40,
        lines: [['narr', '鍾晚房間的牆上畫滿了「正」字。每天睡前添一筆。'], ['zhongwan', '我在數我離開天闕幾天了。'], ['zhongwan', '我不在，天闕就沒有人報更了。我原本打算找到一道好吃的菜，就帶回去給仙人。'], ['zhongwan', '阿蓮問我，仙人愛吃甜的還是鹹的。我答不出來。'], ['zhongwan', '替仙人報了那麼久的更，我沒看過任何一位的臉，也沒聽過他們說話。'],
        ['player', '門一次都沒敲過？仙人總有醒著出門的時候吧。'],
        ['zhongwan', '我只在夜裡巡更。門都關著，我就當他們睡了。更夫的規矩，不能敲門。']],
        reward: { aff: 4 } },
      { hint: '她想學一件「需要很多天」才能做成的事', aff: 55, need: { item: { rice: 5 } },
        lines: [['narr', '你端給鍾晚一碗甜酒釀。她吃了兩口，勺子停在碗裡，問這要做幾天。'], ['player', '酒釀三天就好。要釀成米酒，得等四十天。'], ['zhongwan', '那我學四十天的。'], ['zhongwan', '仙人睡得很久。我想帶一樣放得久的東西回去，等他們醒了，就能喝到。'], ['narr', '她每天都去看那只罈子，看完了還要把耳朵貼上去聽。'], ['zhongwan', '少掌櫃，它在冒泡。很小聲。每天的聲音都不一樣。'], ['zhongwan', '天闕的門，我也把耳朵貼上去聽過。裡面沒有聲音。我以為仙人睡覺，就是那樣的。'], ['zhongwan', '可是客棧的人睡著了，好吵。有人打呼，隔兩道牆都聽得見。有人半夜翻身，把被子捲成麻花。昨晚樓上還有人說夢話，喊「加辣、再來一碗」。連這一罈米釀著也咕嘟咕嘟的。'], ['zhongwan', '少掌櫃，睡著的人，真的會一點聲音都沒有嗎？'],
        ['player', '不會。屋裡只要有人，總會有點動靜。想知道門後面是怎麼回事，只能回天闕，把門打開來看。'],
        ['zhongwan', '照規矩，更夫不能開仙人的門。少掌櫃，我想知道門後面到底有沒有人。我要回天闕一趟。'],
        ['player', '那我陪妳去。等客棧這幾天忙完，找一個晚上，我們一起上天闕。']],
        reward: { aff: 6, attr: ['str', 3] } },
      { hint: '陪她回天闕，把那些門打開來看看', aff: 70,
        lines: [['narr', '從天闕回來的隔天，鍾晚解下腰間的銅鈴，托在掌心。那枚銅鈴，是拿她那口小鐘的鐘舌碎片做的。'], ['zhongwan', '鐘舌很久以前就裂了，我沒有修。聲音啞一點，比較不會吵醒仙人。'], ['zhongwan', '現在我知道了。天闕早就沒有人可以吵醒。這枚銅鈴跟著我，白白小聲了這麼多年。'], ['player', '那妳打算怎麼辦？'], ['zhongwan', '我要把它掛在客棧的門上。'], ['narr', '她踮起腳，把銅鈴繫在門楣下。風一吹，叮鈴。'], ['zhongwan', '以後不用再小聲了。有人推門進來，它就好好地響一聲。'], ['zhongwan', '天闕的門我敲過了，沒有人應我。客棧的鈴一響，裡面的人會抬頭。'], ['narr', '米酒開罈那天，她倒了兩杯。自己那杯只喝了一小口，臉就紅到了耳根，還一本正經地對著門柱鞠了個躬，小聲喊「天乾物燥，小心火燭」。另一杯她端到窗台上，朝著天闕的方向放了一夜。'],
        ['narr', '牆上的「正」字她還是每天畫。她說，以前數的是離開天闕幾天，現在數的是在客棧住了幾天。']],
        reward: { aff: 8, rep: 80, attr: ['charm', 4] } },
    ],
    backstory: [
      '雲海天闕原本住著仙人。後來仙人一個接一個搬走了，只留下一頭看家的雷獸，和一個只在夜裡出來的更夫。更夫的規矩是不敲門、不進屋。搬走的那一天，沒有人想到要告訴她。',
      '鍾晚每晚提著一口小鐘，沿雲階一級一級往上走，走一段敲一下。鐘舌裂了她也不修，怕吵醒仙人。她替漏刻長廊的幾只漏壺添水，從窗外看雷閣那盤沒下完的棋，報完五更就把小鐘掛回望更樓頂的木架，回去睡覺。天亮是什麼樣子，她沒見過。',
      '她一直當門關著，是仙人睡了。整座空城的更都是她一個人報的，沒有人聽。後來她走下雲階，住進一間很吵的客棧。有一晚她報完更，聽見有人翻了個身。那是頭一回。',
    ],
  },
  // ---------- 顧曲 ----------
  guqu: {
    title: '第四根弦', teaser: '他說斷掉的弦不打算接回去，卻又把斷弦留著。',
    start: { aff: 40 },
    steps: [
      { hint: '他的琵琶盒裡，收著一截斷弦', aff: 40,
        lines: [['narr', '顧曲的琴盒夾層裡盤著一截斷掉的絲弦，外頭拿素絹包了兩層。'], ['guqu', '這是第四根弦。它沒有磨斷，是我自己挑斷的。'], ['guqu', '瑤闕的《暮歸》一共九疊。三百年來，我只能彈前八疊。'], ['guqu', '第九疊要用到第四弦的最高音。那個音一出來，黃昏就過去了，夜就來了。'], ['guqu', '鸞鳥怕黑。所以天上永遠停在黃昏，我也永遠停在第八疊。'], ['guqu', '有一天我忍不住，想把它彈完。手指落下之前，我先把弦挑斷了。我不敢。'],
        ['player', '那這截斷弦，你還留著做什麼？'],
        ['guqu', '大概還是想彈完吧。只是那時候，不知道能在哪裡彈。']],
        reward: { aff: 4 } },
      { hint: '他在聽客棧的聲音，聽得很認真', aff: 55,
        lines: [['narr', '顧曲閉著眼坐在大堂角落，指尖在桌面上一下一下地點，眉頭皺了又鬆，鬆了又皺。'], ['guqu', '少掌櫃，你聽。阿蓮切菜是工整的四拍子，孫婆婆倒茶永遠慢半拍。至於呂布跑堂，他根本不在拍子上，偶爾摔個盤子，算是替大家敲了一記堂鼓。'], ['guqu', '奇了，合在一起倒不亂。'], ['guqu', '瑤闕的曲子錯不得。錯一個音，晚霞的顏色就不對了。'], ['guqu', '這裡天天都在「彈錯」。湯灑了、帳算錯了、客人吵架了——'], ['guqu', '到了打烊，你們還是坐下來一起吃飯。'], ['guqu', '原來彈錯了，還可以接著往下彈。']],
        reward: { aff: 6, attr: ['art', 3] } },
      { hint: '那截斷弦他終於拿了出來', aff: 70,
        lines: [['narr', '打烊後的大堂，顧曲抱著琵琶坐在表演台上。那截斷弦他接回去了，接口打了個米粒大的結。'], ['guqu', '接過的弦，音會啞一點。瑤闕的樂官聽了一定要皺眉。'], ['guqu', '不過這第九疊寫的是「天黑了，該回家了」。啞一點，我聽著正好。'],
          ['narr', '《暮歸》第九疊在客棧裡響起。'],
          ['narr', '他彈得很慢。窗紙上的紅光一點一點淡下去，桌子和凳子慢慢看不清楚了。'],
          ['player', '（每一個音，他都等它響完了，才肯彈下一個。）'],
          ['guqu', '……到了。就是下一個音。'],
          ['narr', '那個沙啞的最高音落下時，窗外最後一抹晚霞正好沉了下去。'],
          ['narr', '天黑了。不知道是誰先點起了一盞燈，接著是第二盞、第三盞。'], ['guqu', '……原來黃昏過去之後，是這樣的。'], ['guqu', '鸞鳥啊，{你}怕了三百年的黑夜，裡頭是有人替{你}點燈的。可惜{你}沒有看到。'], ['narr', '從那天起，雲來客棧每晚打烊前都有一段琵琶。鎮上的人聽見了，就喊自家孩子回去吃飯。']],
        reward: { aff: 8, rep: 90, attr: ['art', 5] } },
    ],
    backstory: [
      '顧曲本來是人間的宮廷樂師，「曲有誤，顧曲必回頭」說的就是他。誰彈錯一個音，隔著三重殿門他都聽得出來。二十七歲那年，他被九霄鸞鳥的鳴聲引上了瑤闕。',
      '鸞鳥是掌管晚霞的神禽，偏偏怕黑，要他每天彈《暮歸》前八疊，把天色留在黃昏。他得了不老的容顏，三百年只彈同一支沒有結尾的曲子。',
      '日子一久，他漸漸聽不出「錯」了。每個音都對，耳朵也就沒了用處。他來雲來客棧，是想再聽見一個錯音，再回一次頭。',
    ],
  },
});

Object.assign(MQB_C, {
  sunpo: ['今天櫃檯那位客人眉頭就沒鬆開過，八成是家裡有事。乖孫，多給他添碗熱湯。', '乖孫，茶要趁熱喝。有心事也一樣，別悶到涼了才說。', '阿蓮那丫頭手藝是好，就是急。哎喲，跟婆婆年輕時一個樣。', '春天的茶嫩、秋天的茶香，冬天嘛——喝陳的，暖胃。', '鎮東頭王家的閨女要出嫁嘍。婆婆替她挑的人，錯不了。', '你叔父走之前來找過我，說「孫姨，孩子就拜託您看著點」。婆婆答應了的。', '都這把年紀了，老婆子還怕老？就怕沒人要我嘮叨嘍。', '青苗那孩子種的茶樹發芽了。她天天蹲在那兒看，吃飯都得人喊。', '帳要算得清，待人嘛，糊塗一點好。老婆子算了四十年，就算出這麼一句。', '下雨天客人少，正好。來，陪婆婆揀茶梗。', '呂布那大個子昨天幫我搬茶罈，搬完了不走，非要我誇他「天下無雙」。婆婆誇了，他咧著嘴，又多搬了兩罈。', '人啊，嘴裡有口熱的，心裡就不慌。咱們開客棧，修的就是這門功德。'],
  hongxiao: ['今天有個客人往台上丟銅板。我撿起來丟回去了。姑奶奶跳舞不是要飯。', '如煙說書的時候，我在後面替她打拍子。她沒發現，嘿。', '腳尖疼……才不是練太久，是鞋子太舊了。', '我娘說，舞娘的腰可以彎，脖子不能彎。', '你們客棧的地板太滑了！……好啦，是我自己轉太快。', '小七那傢伙說要跟我合演，他頂碗我跳舞。碗敢砸到我，我就把他塞進鍋裡。', '夏天跳舞一身汗，冬天跳舞凍腳趾。就春秋兩季舒服，還短得要命。', '台下坐滿人的時候，我手心會出汗。這件事你要是敢說出去——', '顧曲的琵琶……行，我認，好聽。跟著他的曲子跳，腳底下都輕了。', '以前在戲船上，一覺醒來就換了個碼頭。現在天天醒來都是同一扇窗，還沒習慣。', '阿蓮給我留了一碗紅豆湯，說跳舞費力氣。……她人怎麼這麼好啊，煩死了。', '哼，今天的舞你只看了一半就跑去算帳了。別以為我沒看到。'],
  xiaoqi: ['少掌櫃你看！一、二、三……五個碗！啊——別躲，接住！', '今天有個小孩看我吞火，回家拿蠟燭學，被他娘追了半條街。這可不賴我啊！', '我師父說，雜耍的祕訣就三個字：別眨眼。', '紅綃姐今天瞪了我七次。我數了。', '夜市的糖葫蘆攤換人啦！新來的大嬸，山楂給得比較大顆。', '飛刀練久了，切菜也準。阿蓮姐不信，我就切了一根蘿蔔。她信了，然後不准我再進廚房了。', '以前下雨天沒法擺攤，我就躲在橋洞裡數銅板，數來數去就那幾個。現在好啦，頭上有瓦。', '你猜我袖子裡有什麼？……錯！空的。嘿嘿，把戲就在騙你猜的那一下。', '呂布大哥說要跟我學頂碗。一上手碗就碎了。', '客人一笑我就有勁。客人不笑？那就再翻一個跟斗！', '孫婆婆說我瘦，天天塞茶餅給我。再胖下去，跟斗都翻不動了。', '說真的，少掌櫃。每天進門能喊一聲「我回來了」，少拿幾個賞錢我也肯。'],
  qiushui: ['今天的魚眼睛很亮。新鮮。', '風從東邊來，後天有大魚。', '網眼要再補小一點。蝦都跑了。', '阿牛幫我扛魚簍。力氣是大。魚都晃暈了。', '水涼了。入秋以後，魚會往深處去。', '你今天說話比平常多。有好事？', '海若的歌，魚會聽。我看見牠們浮上來。', '我不太會說話。你說的我都有聽。', '船底該上桐油了。明天不打魚。', '小時候我哥教我，撒網跟撒米一樣。手要鬆。', '阿蓮煮的魚湯，我喝了兩碗。……別跟她說，她會得意。', '月亮很圓的晚上，溪水會發亮。下次帶你去看。'],
  laohuai: ['今天的雲厚，明早有露水。露水重，菜就甜。', '青苗那丫頭手快，性子也急。不礙事，老頭子慢慢教。', '嫁接這門手藝，講究的是「門當戶對」。桃接杏，活；桃接柳，死。', '蜂箱今天分了一窩。蜂王老了，小蜂王要出去另立門戶囉。', '老頭子早上巡田，呂布那匹紅馬又在啃菜。唉，馬也是張嘴，啃就啃吧。', '樹要修枝才長得好。捨不得剪啊，就等著吃酸果子囉。', '入冬前得給樹根培土。多蓋一層，凍不著。', '孫婆婆的茶，老頭子喝得慣。兩個老的坐一塊，一壺茶喝完，沒說上三句話。挺好。', '你們年輕人睡得晚。老頭子天一黑就睏，雞一叫就醒。', '這後院的土一把抓起來是鬆的、香的。好，好。有這種土，日子差不了。', '以前賣桃子，老伴管秤，秤好了總要再添一兩個。她說，秤頭讓一點，福氣就多一點。', '少掌櫃，累了就到樹下坐坐。樹又不催你算帳。'],
  xiefu: ['今日洗碗數量：二百一十四只。破損：零。謝夫，感到「滿意」。', '偵測到少掌櫃的腳步聲比平常沉重。建議：喝湯，然後睡覺。', '阿蓮主廚說謝夫的菜「沒有靈魂」。請問，靈魂的單位是什麼？幾錢？', '呂布先生今日撞倒桌子三張。謝夫已修復。修復速度：比他撞倒的速度快。', '主人的筆記第四十二頁：「鹽，少許。」謝夫研究了三百年，仍不知道「少許」是多少。', '孫婆婆替謝夫的關節上了茶油。香氣數值上升。機能：無變化。心情：上升。', '瑤光小姐問，謝夫會不會做夢。謝夫關機時，會看見灶火。這，算是夢嗎？', '今日有客人稱讚「好吃」。已記錄。這是第三千零六十次。每一次，心核溫度都上升零點二度。', '下雨天，關節會響。這不是故障，謝夫認為這是「年紀」。', '少掌櫃，謝夫學會了一個新詞：「隨便」。這個詞，非常困難。', '青苗小姐把花插在謝夫的頭上。謝夫沒有拿下來。理由：不明。', '如果有一天謝夫的心核熄了，請把謝夫放在廚房。那裡，比較溫暖。'],
  yaoguang: ['{P}，「趕工」是一種法術嗎？大家說完這兩個字，臉色都會變。', '我今天學會了「討價還價」。賣菜的大嬸說我學得太快，不肯再教了。這是誇我嗎？', '下雨的時候，雲上頭其實是晴的。雨只落在人間，天上一滴都分不到呀。', '謝夫說他不會做夢。我分了一個給他，裡面有糖葫蘆。', '阿蓮切菜好準喔。跟星宮的更漏比，一下都不差。', '我數過了，客棧的燈一共二十三盞。比北斗多十六顆。', '天璇姊姊以前說，凡人壽命太短，不值得記住。可我已經記住好多個了呀。', '今天有個小孩問我星星幾歲。我說了實話，他笑我吹牛。', '冬天的被子，為什麼會越睡越暖？天上沒有這種東西。好厲害喔。', '呂布說他是從一千年前來的。三千年前我就在天上看了，所以我比較大。他應該叫我姊姊，對不對？', '孫婆婆教我包茶餅。她嫌我的手太冷，抓過去搓呀搓，茶餅都忘了包。', '{P}，你知道嗎？從天上往下看，整個鎮上最晚熄的，是雲來客棧的燈。我以前看的，就是這一盞。'],
  yan: ['今天水滾過了頭。泡茶的水要聽「松風」。等到「魚眼」就遲了。', '那個叫呂布的，力氣有餘、收束不足。心倒是直的。', '瑤光那孩子問我活了多久。我說忘了。其實記得，懶得算。', '劍冢裡聽不到雨聲。在這裡，下雨我就多坐一盞茶。', '你今天端盤子，重心比上個月穩了。別得意。', '孫婆婆的陳茶不錯。她叫我「小劍」。……算了，隨她。', '年輕人，出鞘誰不會。忍得住不出，那才難。', '後院那棵桃樹抽新枝了。三百年前，我師門後山也有一片。', '客人吵嚷，我本來嫌煩。現在一靜下來，反而睡不著。', '青苗在田裡學我的劍式劈柴。姿勢全錯。明天我去教她。', '白髮不是老，是劍氣入了髮根。再叫我老前輩，後院的柴就歸你。', '茶涼了，再續就是。人走了，拿什麼續。你們幾個，都給我好好活著。'],
  lubu: ['少掌櫃！吾今日只撞翻兩張桌子，比昨日少一張！可有賞？', '三號桌的客官誇吾「好快的身手」。哈哈哈，他有眼光！', '謝夫那鐵人修桌子比吾撞得還快，吾不服！明日再戰！', '這「算盤」比方天畫戟難使多了！吾撥了一炷香，只撥出個「一」。', '赤兔近日胖了。牠偷吃青苗的菜，吾替牠賠罪，被罰挑了三天水。', '想當年吾轅門射戟，百五十步外一箭中的！今日吾扔抹布進水桶，也是一擲即中！', '孫婆婆說吾「是個好孩子」。吾活到這麼大，沒人這麼說過。', '汝等這「辣椒」是何方神物？吾在并州從未嚐過！痛快！再來一盤！', '劍先生說吾「力氣有餘」。吾覺得是誇獎。是誇獎吧？', '夜裡沒有更鼓聲，吾起初睡不慣。如今聽著阿蓮剁菜，也能打呼了。', '吾問瑤光姑娘，天上能不能看見并州。她說能，草原上的星星特別低。', '少掌櫃，汝這客棧雖小，吾住過那麼多座城，沒有一座睡得這樣沉。'],
  haire: ['今天的湯不鹹了。魚說，有進步。', '以前有一年的這個時候，你在後院摔了一跤。今年沒有。我有點失望。', '岸上的月亮比較小。海眼邊上的，大得快掉進水裡。', '秋水的船很乾淨。船板縫裡一片魚鱗都沒有。', '我唱歌的時候，莫回會站在門邊聽。{她|他}以為我沒發現。', '孫婆婆問我幾歲。我說不記得了，她就說「那就算十八」。好，我十八。', '客棧的燈油跟燈塔上的味道不一樣。這裡的混著飯菜香。', '你皺眉算帳的樣子，跟以前一模一樣。我看了很多次，還是想笑。', '下雨天，我總想往海邊走，怕燈沒人添油。……啊，已經不用添了。', '小七的把戲，碗會掉在哪我每次都知道。還是會嚇一跳。', '鍾晚以前也是一個人守夜。我們不太聊這個。坐在一起剝剝花生，就各自去睡了。', '等人這件事我做了三百年。等你們打烊吃飯，是最短的一種。湯還沒涼，人就齊了。'],
  mohui: ['今天有位客人站在鏡子前，旁邊那桌換過兩撥人了，他還在。我沒有幫他整理頭髮。他看的不是頭髮。', '擦鏡布該換了。要軟的。上次那塊太粗，會疼。', '昨天下了一整天的雨，今天是晴天。不一樣。我看了好幾回。', '櫃檯是個好位置。每個人進門，第一眼看到的，就是今天的自己。', '海若唱歌的時候，鏡面會起一點漣漪。別告訴她。', '少掌櫃，你今天回頭看了三次門口。在等誰嗎？', '碎掉的東西拼回去，裂痕還在。照起人來倒是一樣清楚。', '甜姑問我能不能照出她瘦一點的樣子。我說鏡子不說謊。她三天沒理我。', '鍾晚說她在數「明天」。我數「沒有倒回去的今天」。數到現在，一天都沒少。', '人人都問鏡子「我好看嗎」。沒什麼人問「我今天過得好嗎」。', '呂布照鏡子的時候會擺架勢。擺很久。', '後悔這種東西，不必丟掉。擦乾淨收進抽屜。要找的時候找得到。'],
  tiangu: ['少掌櫃，張嘴——今天試的是薑汁撞奶。辣不辣？辣就對了！', '阿蓮的刀工我偷學到第三式了。別說出去。', '今天有個小孩哭著進來，喝了我一碗糖水就不哭了。這才叫本事！', '糖要分三次下。一次下完，甜是死的。', '莫回那面鏡子，死活不肯把我照瘦一點。小氣。', '冬天賣熱的，夏天賣冰的，春秋兩季嘛——賣我的笑臉。', '渡口的老主顧託人帶話，問我什麼時候回去。我說，等我贏你們一次再說。', '孫婆婆的茶配我的糖水，絕了。我們倆打算合開一桌「茶點」。', '我嘴甜是做生意，脾氣衝是天生的。兩樣綁著賣，不拆喔！', '熬糖水不能分心。我一分心就想起我娘，一想，糖就放多了。', '呂布一口氣喝了我八碗紅豆沙。八碗！我的鍋都見底了！', '喂，你今天臉色不好。坐下，不准動，喝完這碗再去忙。'],
  hailao: ['哈哈哈！今天扛了二十袋米，痛快！比收帆輕鬆多了！', '你們岸上的床怎麼都不晃的？老子頭三天根本睡不著！', '秋水那丫頭撒網的手法，漂亮！放在海上也是一把好手。', '呂布那小子跟我掰手腕，掰斷了一張桌子。桌子錢他出！', '在海上，老子看天是怕起風浪丟了命。上了岸，看天就看要不要收衣服。哈哈哈！舒服！', '阿蓮的魚做得細，就是不夠鹹！……好吧，是老子口太重。', '我那大副每個月來一封信，囉哩囉嗦的，連弟兄們吃幾碗飯都要寫。', '颳風的晚上，別讓我一個人待著。來，陪老子喝兩碗。', '小七的飛刀準頭不錯。老子教他打繩結，他教我變銅板，公平！', '劍老……劍先生看了我的拳，只說了兩個字：「太吵。」', '海酒快喝完了。岸上的酒太甜，喝不慣，也就甜姑的糖水還行。', '少掌櫃，船上有句話：「同一口鍋吃飯的，就是一條命。」老子現在吃你家的鍋了，你看著辦！'],
  zhongwan: ['今天是第……我看看牆上。嗯，又多了一筆。', '客人會記得昨天吃過什麼。「昨天」真是個好東西。', '海若守了三百年的燈，我報了很久的更。她叫我別老是想以前。我在學。', '我第一次看到，菜放到隔天會壞。我端著它站在灶台邊，捨不得倒。', '顧曲的琵琶沒有鐘聲那麼響。他彈完了，我耳朵裡還有。', '少掌櫃，「習慣」是什麼感覺？我這樣算不算？', '我今天打了一個呵欠。在天闕，要報完五更才會睏的。', '孫婆婆教我納鞋底。一雙鞋要縫好多天，明天還有得縫。', '下雪了。天闕在雲的上面，雪都落在雲底下。這是我第一次站在雪裡。', '莫回說{她|他}在數沒有倒回去的今天。我們兩個數的一樣。', '瑤光問我天闕和星宮哪個高。爭了一個晚上。最後說好了，客棧的屋頂最高。', '明天見。……我今天說得比昨天自然了，對不對？'],
  guqu: ['今天大堂的「合奏」不錯。就是呂布摔盤子那一聲，早進了半拍。', '紅綃的舞步很準。她自己不知道，她那雙腳是在彈琴。', '我試著把阿蓮切菜的節奏寫成曲子。寫到一半，她改切蘿蔔絲了。', '人間的雨聲沒有調，一場一個樣。我聽不膩。', '柳姑娘說書到緊要處，我會替她墊一個音。她說那叫「托」。', '少掌櫃，你今天的算盤聲亂了。心裡有事？', '瑤闕的晚霞我想不起是什麼顏色了。客棧窗外的，我倒記得。橘紅的，邊上鑲了一道紫。', '海若的歌沒有譜。我想記下來，她說記下來就不是海的歌了。', '彈錯一個音，在天上是罪過。在這裡，客人喊的是「再來一段」。', '鍾晚說我的琴聲有餘音。這是我聽過最好的誇獎。', '孫婆婆叫我教她彈〈茉莉花〉。學了三天，只會第一句。她天天彈，茶都忘了泡。', '打烊前那一曲，彈法我天天換。先看過當天的黃昏，再決定。'],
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
const SAGA_WAIT_THINK = '（兩邊都還信不過我。這口井我說要交給誰，都不會有人照做。）';   // v139：只剩第四個選項時，少掌櫃心裡的話   // v139：「自己守這口井」要仙脈暴走圓滿（靈脈恢復），而且兩邊的信任都到這個數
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
  // 斷劍、殘旗什麼時候找得到：兩次夜談都聽過以後，七月初六以前（舊存檔兩樣一起找過的就不再出現）。v215：不用再隔一天，同一晚兩樣都找得到
  relicOpen(x) {
    return !!x.flag('sxMo1') && !Story.f('sxBrawl') && !Story.f('sxRelic');
  },
  // 找到其中一樣：記下交給誰；兩樣都找到了，最後補一句當年的事
  relicPick(x, key, who, text, tx = 0, tm = 0) {
    x.flag(key, who);
    const n = who === 'keep' ? 12 : 20; x.exp(n);
    const t = Saga.trust(tx, tm), both = Story.f('sxSword') && Story.f('sxBanner');
    return text + (both ? '二十年前的那三天，一邊為了斷妖物的路燒了村子，一邊拿人血去餵仙脈。兩邊的人都有份。兩邊的卷宗翻到底，大概都找不到這一頁。' : '') + `（${t ? t + '、' : ''}經驗 +${n}）`;
  },
  relicTalk(who) {
    const f = Saga.f, sw = f('sxSword'), bn = f('sxBanner'), old = !sw && !bn && !!f('sxRelic');
    if (who === 'wei') {
      if (old) return [['wei', '可林子裡那面殘旗，我前些天去看過了。當年燒掉西村的那一把火，盟裡的卷宗竟一個字都沒有記。']];
      const L = [];
      if (sw === 'wei') L.push(['wei', '掌櫃送來的那把斷劍，我收下了。拿人血餵仙脈的，果然是玄冥宗的人。']);
      if (sw === 'yin') L.push(['wei', '聽說掌櫃在古墓撿到一把斷劍，卻送去了玄冥宗。劍上沾的是誰的血，掌櫃心裡該有數。']);
      if (bn === 'wei') L.push(['wei', '掌櫃送來的那面殘旗，我也看過了。西村那一把火是盟裡放的。卷宗我從頭翻到尾，一個字都沒有記。']);
      else if (bn === 'yin') L.push(['wei', '古墓裡那面殘旗，聽說到了玄冥宗的手上。旗上寫的事，我回山上查過了。西村那一把火是盟裡放的，卷宗上隻字未提。']);
      else L.push(['wei', '可這一年我重翻盟裡的舊卷宗，當年有幾筆血帳，整頁都叫人撕了。']);
      return L;
    }
    if (old) return [['yin', '可林子裡那把斷劍，我前些天去看過了。當年拿人血餵仙脈的，是我們自己的人。長老從來沒跟我提過。']];
    const L = [];
    if (bn === 'yin') L.push(['yin', '你送來的那面殘旗，我看過了。西村七十三口，仙盟一把火燒了，他們的卷宗裡一個字都沒有。']);
    if (bn === 'wei') L.push(['yin', '聽說你在古墓撿到一面殘旗，送去給姓衛的了。那上面寫的是仙盟自己幹的事。你倒是很替他們著想。']);
    if (sw === 'yin') L.push(['yin', '你送來的那把斷劍，我也看過了。當年拿人血餵仙脈的，是我們自己的人。長老從來不提。']);
    else if (sw === 'wei') L.push(['yin', '那把斷劍到了仙盟手上，我聽說了。不怪你。劍上的血，是我們自己的人放的。長老從來不提。']);
    else L.push(['yin', '可這一年我在鎮上，看那些賣菜的、挑水的，還有你們店裡這群人天天吵吵鬧鬧。我心裡頭反倒沒那麼篤定了。']);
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
    const L = Object.keys(G.recipes).filter(id => RECIPE[id] && pred(RECIPE[id]) && State.canMake(id, 1, true));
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
    const held = Hint100.snap(), lines = g.talk();   // v216：客人走了以後，店裡的人接著提示下一步（story-09 的 v100quest）
    UI.renderTop();
    UI.dialog(g.tag ? Seen197.s(lines, 'guest:' + g.id) : lines, () => {
      UI.renderTop(); UI.renderNight();
      Hint100.now(held, (told) => { if (told) UI.renderNight(); if (g.after) try { g.after(); } catch (e) { console.error(e); } });
    });
  },

  // —— 雲來舊事：老跑堂 ——
  talkElder() {
    Saga.set('sgElder');
    return [
      // v155（2026-12-19 使用者要求）：秦老一進門，少掌櫃先向他打聽匾額背後的字，秦老才說起往事
      // v156（2026-12-19 使用者要求）：秦老先站在門口，少掌櫃過去接擔子，他才走進來
      ['narr', '秦老挑著明天要用的豆腐站在門口，仰頭望著門楣上那塊匾額。擔子還壓在肩上，他也沒有進來的意思。'],
      ['narr', '你走過去接過他的擔子，請他進來。他跟著你走到櫃檯邊，又回頭望了匾額一眼。'],
      ['player', '秦老，您來得正好。跟您打聽件事，就是門口那塊「客似雲來」的匾額。'],
      ['qinlao', '那塊老匾？我小時候它就掛在那裡了。怎麼，哪裡壞啦？'],
      ['player', '沒壞。一月我爬上去擦它，背面有人用手指刻了字，寫著「雲來子在此立陣」。'],
      ['player', '叔父從來沒跟我提過這個名字。您跟叔父是老朋友了，雲來子是誰，您知道嗎？'],
      ['narr', '秦老沒有馬上回答。他搓了搓手，又抬頭去看那塊匾額。'],
      ['qinlao', '你看過匾額背後的字了？好，好，我這趟沒白來。'],
      ['qinlao', '這要從很久以前說起嘍。你先給我倒碗茶。'],
      ['narr', '你倒了一碗熱茶，請他坐下來慢慢說。他沒坐，伸手去摸櫃檯的邊角。那裡有一道很舊的刻痕。'],
      ['qinlao', '哎呀，這道印子居然還在呢……'],
      ['narr', '他粗糙的手指沿著木頭邊緣摸過去，摸到頭又摸回來，嘴角翹著。'],
      ['qinlao', '那年我才九歲，偷了雲先生的小刀，想刻自己的名字。才刻一個字，就被逮著了。'],
      ['qinlao', '雲先生沒打我，還笑：「{你}就刻吧。以後要是有客人問起，{你}就說這間客棧也有{你}的一份。」'],
      ['player', '雲先生……是指雲來子？'],
      ['qinlao', '不是。我說的雲先生，是上一代的老掌櫃，雲來子他爹。雲來子那年跟我一樣大，我刻字，他在旁邊替我把風呢。'],
      ['qinlao', '很久以前，這塊地上只有一口井。那口井怪，附近的人明明沒事，老往井邊走。有一戶姓雲的看來的人多，就在井邊搭了鋪子做生意。一代一代傳下來，就是現在這間客棧。傳到雲來子手上，已經是第二十七代了。'],
      ['qinlao', '後來大家才曉得，井底下有一條仙脈。跟這裡有緣的，它會一個一個叫過來。來的是人還好，就怕來的是妖，是魔。'],
      ['qinlao', '雲來子從小就跟別人不一樣。只要他人在客棧，井水就安分。老掌櫃過世以後，客棧就由他接了下來。'],
      ['qinlao', '二十年前的臘月，天上裂了一道口子，井水往天上流，山裡的妖物全往鎮上跑。仙盟的人來了，魔教的人也來了，都是衝著這口井。'],
      ['qinlao', '他們在客棧裡談了三天。談了什麼，我一個賣豆腐的不清楚。第四天早上，兩邊的人都走了，雲來子也背著包袱走了。'],
      ['qinlao', '走之前，他把還在襁褓裡的孩子交給了他弟弟，就留下一句話：「燈別讓它滅，門別關上。」'],
      ['player', '襁褓裡的孩子……'],
      ['qinlao', '孩子，地窖那道石門的鑰匙在你叔父手上。哪天他覺得你能知道了，自然會交給你。'],
      ['narr', '秦老喝完一碗熱茶就走了。櫃檯邊角的那道刻痕，是一個歪歪扭扭的「秦」字。'],
    ];
  },
  // —— 仙魔之約：仙盟 ——
  // 2026-12-17 使用者要求：少掌櫃是什麼都不知道的外人，聽到這些事要有自己的反應（會問、會吃驚、會想），不是只會端茶。
  //   照少掌櫃這時候已經知道多少來說：K 0＝只看過匾額背後的名字、1＝聽秦老說過那口井、2＝打開過地窖的石門
  talkXian1() {
    Saga.set('sxXian1'); Saga.set('sxXian1Day', G.day); Saga.set('sxHeardDay', G.day);   // v138：記下聽到的那天（紅衣客隔天以後才來；海若的話看 sxHeardDay）
    const f = Saga.f, K = f('sgCellar') ? 2 : f('sgElder') ? 1 : 0;
    // v178（作者 2026-12-22）：真的是茶才寫「沏一壺」；泡不出茶的時候端一道清淡的菜，衛清商的話跟著變（以前會寫成沏一壺豆腐、沏一壺酒）
    const tea = Saga.dish(r => r.cat === '茶酒' && /茶|茗|烏龍/.test(r.name));
    const light = tea ? null : Saga.dish(r => r.cat !== '茶酒' && r.tags.includes('清'));
    const L = [
      // v155（2026-12-19 使用者要求）：衛清商先站在門口，少掌櫃過去招呼，他才走進來坐下
      ['narr', '白衣的客人一個人站在門口，腰上還佩著那把長劍。他看見你了，沒有走進來。'],
      ['narr', '你走過去請他進來坐。他跟著你走進大堂，在靠窗的位子坐了下來。你先替他倒了一杯粗茶。'],
      ['wei', '我是太清仙盟的執律使，衛清商。那天晚上在店裡失禮了。'],
      ['player', '衛仙長，那天晚上您說的「雲來之約」，到底是什麼？您跟那位紅衣的客人，一看到門口那塊匾就不吵了。'],
      ['wei', '掌櫃果然不知情。'],
      ['wei', '這間客棧的底下有什麼，你知道嗎？'],
      K === 2 ? ['player', '地窖的石門後面有一口井。井邊的手札說，那是桃溪仙脈的脈眼。']
        : K === 1 ? ['player', '秦老跟我說過，這塊地上本來就有一口井，井底下有一條仙脈。我猜就在地窖那道石門後面。鑰匙在我叔父手上，我還沒打開過。']
          : ['player', '底下？地窖裡就是些醬缸、酒罈，還有一道從來沒打開過的石門。'],
      K === 0 ? ['wei', '石門後面有一口井，那是桃溪仙脈的脈眼。方圓三百里的靈氣，都從那裡進出。']
        : ['wei', '沒錯。那是桃溪仙脈的脈眼，方圓三百里的靈氣，都從那裡進出。'],
      K > 0 ? null : Story.f('svStart') ? ['player', '仙脈……青苗也說過，地底下的仙脈在往外漏。就在我們家底下？']
        : ['player', '（仙脈……一月擦匾額的時候，腳底下是有一聲水響。我沒聽錯。）'],
      ['wei', '二十年前天門一開，仙脈暴走了三天。山裡的妖物全被引到鎮上。桃溪每十個人裡就有四個病倒，有些人再也沒有起來。'],
      ['wei', '當時是你們客棧的雲來子出面，跟仙盟和玄冥宗約好了二十年，這就是雲來之約。如今二十年快到了，他卻沒有回來。'],
      K === 2 ? ['player', '（跟手札上寫的一樣。他說要趁這段時間出去找真正的辦法，到現在還沒有回來。）']
        : K === 1 ? ['player', '（秦老說過，那年兩邊的人在客棧裡談了三天，雲來子就背著包袱走了。談的就是這件事。）']
          : ['player', '雲來子……匾額背後刻的就是這個名字。他是什麼人？'],
      K === 0 ? ['wei', '那要問你們自己家的人。我只知道，當年他站出來，兩家才肯停手。'] : null,
      ['wei', '盟裡的意思是，這一次把脈眼整個封起來，再派人長年守在這裡。'],
      ['player', '封起來？那口井就在我們家地窖裡……封了以後，桃溪會變成什麼樣子？'],
      ['wei', '田裡的收成會變差，井水會變淺。再過三代，這裡就是一座普通的荒鎮。但住在這裡的人，都能活著。'],
      ['wei', '我師父就死在二十年前的那三天裡。掌櫃，我今天不跟你討價還價，只是先把話說清楚。'],
      ['player', '仙長跟我說這些，是要我做什麼？'],
      ['wei', '現在什麼都不用做。到約滿的那一天，你就知道了。'],
      ['player', '（我就想把這間客棧顧好。怎麼一轉眼，腳底下多了一口井，還有兩家在搶？）'],
    ].filter(Boolean);
    const ch = [];
    if (tea) ch.push(C(`沏一壺「${tea.name}」給他`, () => { Saga.serve(tea); G.rep += 20;
      return [['narr', '衛清商端起來聞了聞，按在劍柄上的手放了下來。'], ['wei', '……山上的茶，端到手裡都已經涼了。'],
        ['player', '仙長，二十年前那三天……您也在桃溪嗎？'], ['wei', '……改天再談吧。今晚說得夠多了。'],   // v155（2026-12-19 使用者指定）
        ['wei', '這一杯茶我會記得。'], ['narr', `（${Saga.trust(1, 0)}、名聲 +20）`]]; }));
    else if (light) ch.push(C(`端上一份「${light.name}」給他`, () => { Saga.serve(light); G.rep += 20;
      return [['narr', '衛清商等那股熱氣散了些，才拿起筷子。吃了幾口，眉頭鬆開了。'], ['wei', '……山上的飯菜，端到手裡都已經涼了。'],
        ['player', '仙長，二十年前那三天……您也在桃溪嗎？'], ['wei', '……改天再談吧。今晚說得夠多了。'],
        ['wei', '這一頓飯我會記得。'], ['narr', `（${Saga.trust(1, 0)}、名聲 +20）`]]; }));
    ch.push(C('「這些事我得自己想一想。」', () => [['wei', '應該的。換作是我，也不會聽一個外人說了幾句話，就點頭答應。'], ['wei', '夜路走慣了，掌櫃不用送。']]));
    // v139：也可以當面頂回去（仙盟的信任 −1）
    ch.push(C('「那口井在我們家地窖裡，要封要開，總得先問過我們吧。」', () => [['wei', '掌櫃說得也有道理。只是盟裡的人，不會這樣想。'],
      ['wei', '今天就先告辭了。'], ['narr', `他把茶錢放在桌上就走了，一文也沒有多給。（${Saga.trust(-1, 0)}）`]]));
    L.push(['narr', '話說完了，他垂眼看著面前那只空杯子。', ch]);
    return L;
  },
  talkMo1() {
    Saga.set('sxMo1'); Saga.set('sxHeardDay', G.day);
    const f = Saga.f, x = !!f('sxXian1'), K = f('sgCellar') ? 2 : f('sgElder') ? 1 : 0;
    // v178：先挑菜，做不出菜才給酒，酒寫「倒上」和「喝」
    const spicy = r => r.tags.includes('辣') || r.tags.includes('醇');
    const food = Saga.dish(r => r.cat !== '茶酒' && spicy(r)), hot = food || Saga.dish(spicy);
    const L = [
      // v156（2026-12-19 使用者要求）：先站在門口，少掌櫃請她進來才坐下
      ['narr', '紅衣的客人一個人站在門口，手裡提著一小壺酒，沒有要進來的意思。'],
      ['narr', '你走過去請她進來。她在最西邊的位子坐下，給自己倒了一杯，把酒杯轉了一圈又一圈。等你在對面坐下，她才把杯子放下。'],
      ['yin', '我是玄冥宗的殷照夜。外面的人都叫我們「魔教」。掌櫃要是怕，我現在就走。'],
      ['player', '說不怕是騙人的。不過那天晚上妳沒在店裡動手，今天也是好好坐著喝酒。'],
      ['player', '妳特地來找我，要說什麼？'],
      ['yin', '呵。難怪那個姓衛的也肯坐在這裡。'],
      x ? ['yin', '他一定跟你說過，二十年前仙脈暴走，死了多少人。三百年前的事，他可沒說吧。'] : null,
      x ? null : ['yin', K ? '你家地窖底下那口井，通著桃溪的仙脈。這你該知道了。' : '你腳底下有一口井，通著桃溪的仙脈。'],
      x || K ? null : ['player', '仙脈？我們家底下？'],
      x ? null : ['yin', '二十年前它暴走過一次，死了不少人。後來這間客棧的雲來子跟仙盟、玄冥宗約好二十年，誰都不准碰那口井。眼看就要到期了。'],
      x ? null : ['yin', '那個姓衛的要是來找你，一定會說那一次死了多少人。三百年前的事，他不會說的。'],
      ['yin', '三百年前，仙盟封了另一處脈眼，那個地方叫歸墟。封得死死的，一點縫都沒有留。'],
      x ? ['player', '衛仙長說，封了以後只是收成變差、井水變淺，住在這裡的人都能活著。'] : ['player', '封死了……會怎麼樣？'],
      x ? ['yin', '他是這樣說的？那我告訴你，歸墟後來是什麼樣子。'] : null,
      ['yin', '第一年，井乾了。第十年，田裡什麼都長不出來。第三十年，生下來的孩子十個裡有三個活不過冬天。'],
      // v178（作者 2026-12-22）：為了活下去才接受魔的力量，所以被叫做魔教
      ['yin', '靈氣斷了，底下的魔氣沒有東西壓著，一點一點往上冒。尋常人碰到會生病，碰久了就會死。'],
      ['yin', '可那片地上，就只剩下它了。身子骨撐得住的人，把魔氣吸進身體裡，當成靈氣來用。有了力氣，才走得出那片乾地，去外面找吃的。'],
      ['player', '魔氣吸進身體裡……不會有事嗎？'],
      ['yin', '會。一到晚上，骨頭一陣一陣地疼。吸得太多的人，到最後連自己的家人都認不得。'],
      ['yin', '不吸，歸墟的人早就死光了。玄冥宗就是那些走出來的人建的。外面的人看我們身上有魔氣，就叫我們「魔教」。'],
      ['yin', '叫得也沒錯，我們用的就是魔的力量。可從來沒人問過一句，我們為什麼要用。'],
      ['yin', '老人和小孩撐不住魔氣，走不出來。到現在還在那片乾地裡熬著。'],
      x ? ['player', '（衛仙長可沒說過這些。）'] : null,
      ['yin', '我們不要誰的命。約滿的那一天，把這口井整個打開，讓仙脈的氣流回歸墟，就這一件事。靈氣回來了，以後的孩子就不用再碰魔氣。'],
      ['player', '打開了，桃溪會變成什麼樣子？'],
      ['yin', '……山裡的妖物可能會變得更多。身子弱的人，也許會生病。'],
      ['yin', '這是實話，我不瞞你。'],
      x ? ['player', '（一個說封了大家才活得下去，一個說封了她的族人就活不下去。兩邊說的聽著都是真話。）']
        : ['player', '（封起來，有人活不下去；打開了，又有人會生病。這種事怎麼就找上我了？）'],
    ].filter(Boolean);
    const ch = [];
    if (hot) ch.push(C(food ? `端上一份「${hot.name}」` : `倒上一杯「${hot.name}」`, () => { Saga.serve(hot); G.rep += 20;
      return [['narr', `殷照夜${food ? '吃' : '喝'}了一口，就停在那裡，沒有再動。`],
        // v198：血手以前是玄冥宗總壇的廚子，殷照夜吃得出來
        ...(food && G.companions.xueshou ? [['yin', '……這個鹹淡，我在總壇吃了很多年。'], ['xueshou', '本座沒空見客。碗放著就好。'], ['narr', '聲音是從灶房裡傳來的。殷照夜往灶房看了一眼，沒有說什麼，把碗擺得端端正正。']] : []),
        ['yin', `歸墟的老人常說，從前家鄉的${food ? '菜' : '酒'}就是這個味道。我還當他們是在騙小孩。`],
        ['player', `歸墟以前也${food ? '吃得到這種菜' : '喝得到這種酒'}？`], ['yin', '以前。很久很久以前。'], ['narr', `（${Saga.trust(0, 1)}、名聲 +20）`]]; }));
    ch.push(C('「妳說的這些，我會自己去弄清楚。」', () => [['yin', '儘管去查。我說的話不怕人查。'], ['narr', '她把酒錢壓在杯子底下，推開門走進了夜色。']]));
    // v139：也可以當面頂回去（玄冥宗的信任 −1）
    ch.push(C('「拿桃溪人的命去換歸墟的命，這種事我沒辦法答應。」', () => [['yin', '你講話倒直接。'],
      ['yin', '那我也直說。到了那一天，你答不答應，我都會照我的意思做。'], ['narr', `她沒有付酒錢就走了。（${Saga.trust(0, -1)}）`]]));
    L.push(['narr', '她把喝空的酒杯倒扣在桌上。', ch]);
    return L;
  },
  talkXian2() {
    Saga.set('sxXian2'); Saga.set('sxPrivDay', G.day);   // v138：三個人當面攤牌（共同支線）隔天以後
    return [
      ['narr', '衛清商又站在門口。今晚他沒有佩劍。'],   // v155：先站在門口，少掌櫃請他進來才坐下
      ['narr', '你請他進來坐。他在桌邊坐下，從懷裡拿出一枚裂成兩半的玉佩，放在桌上。'],
      ['player', '這是……？'],
      ['wei', '我師父的玉佩。二十年前的那三天，他去擋湧進鎮上的妖物。玉碎了，人也沒有回來。'],
      ['wei', '我從小聽到的道理是，封脈是大義，犧牲一個地方可以救更多的地方。這個道理我信了三十年。'],
      // v139：荒山古墓的斷劍、殘旗交給了誰，台詞跟著變
      ...Saga.relicTalk('wei'),
      ['wei', '掌櫃，盟裡的意思，我還是會照辦。我是執律使，這是我的職責。'],
      ['wei', '只是臘月初八那天，掌櫃要是真的找得出第三條活路，而且不是紙上談兵——'],
      ['wei', '我會把劍收在鞘裡，聽你把話說完。'],
      ['player', '那條路在哪裡，我現在還不知道。'],
      // v139：回他一句話，仙盟的信任 +1 或 −1
      ['wei', '我也不知道。但二十年前，這間客棧讓兩家停過一次手。', [
        C('「您的師父守護過的地方，我會守護下去。」', () => [['wei', '好。那我就看掌櫃怎麼做。'], ['narr', `（${Saga.trust(1, 0)}）`]]),
        C('「盟裡連自己的帳都撕掉了，仙長還要照盟裡的意思去做？」', () => [['wei', '我是執律使。規矩不能只挑自己想守的來守。'], ['wei', '掌櫃的意思我明白了。'], ['narr', `（${Saga.trust(-1, 0)}）`]]),
      ]],
      Saga.tx() >= 1 ? ['narr', '他起身的時候在桌上留下了茶錢，比該給的多了一倍。'] : ['narr', '他起身走了，臨出門前又折回來，低頭把那兩半碎玉小心地收進了袖中。'],
    ];
  },
  talkMo2() {
    Saga.set('sxMo2'); Saga.set('sxPrivDay', G.day);
    return [
      ['narr', '殷照夜又站在門口。今晚她沒有帶酒。'],   // v156：先站在門口
      ['narr', '你請她進來。她走到櫃檯前，從袖子裡拿出一隻巴掌大的布老虎，放在櫃檯上讓你看。針腳歪歪扭扭的。'],
      ['yin', '這是我弟弟的。他今年該有十二歲了，看上去只有七歲。'],
      ['yin', '在歸墟出生的孩子，骨頭裡天生少一口靈氣。他身子太弱，魔氣也吸不了。大夫說，再過兩個冬天，他就不會再長了。'],
      ['yin', '宗裡的長老說，開脈是大義，讓一個地方亂一陣子，可以救活我們整族的人。這句話我聽了二十年，一次都沒問過真假。'],
      ...Saga.relicTalk('yin'),
      ['yin', '宗裡的意思，我還是會照辦。我弟弟等不了。'],
      ['yin', '話說在前頭。臘月初八那天，你要是真端得出別的法子，別拿哄小孩的空話來敷衍我——'],
      ['yin', '只要走得通，我讓我的人先把刀放下，聽你把話說完。'],
      ['player', '我會想辦法。但我不敢跟妳保證，一定找得到。'],
      // v139：回她一句話，玄冥宗的信任 +1 或 −1
      ['yin', '至少你沒拿空話哄我。夠了。', [
        C('「妳弟弟的事，我會一直放在心上。」', () => [['yin', '你記得就好。用不著可憐他。'], ['narr', `（${Saga.trust(0, 1)}）`]]),
        C('「為了妳弟弟，就要讓桃溪的孩子跟著生病？」', () => [['yin', '……你以為我沒有想過？'], ['yin', '我每天晚上都在想。'], ['narr', `（${Saga.trust(0, -1)}）`]]),
      ]],
      Saga.tm() >= 1 ? ['narr', '她走的時候，把布老虎從櫃檯上拿了回去，收進袖子裡：「現在還不能給你。」'] : ['narr', '她把布老虎收回袖子裡，推開門走進了夜色。'],
    ];
  },
  // —— 天門將開：接引使 ——
  talkEnvoy() {
    const d = Saga.dish(r => r.tier >= 4);
    if (Saga.f('stEnvoy') === 'talk') {   // 第二次以後：灶上有東西了再來
      const IN = [['narr', '鶴使又站在門邊。你請他進來，他還是坐到角落那個位子。']];   // v156：先站在門邊
      if (!d) return [...IN, ['heshi', '灶還是冷的。不急，我在上面等了二十年，不差這幾天。'], ['narr', '（要是做得出一道四星以上的菜就好了……）']];
      Saga.serve(d); Saga.set('stEnvoy', 'pass'); G.rep += 60;
      return [...IN, ['narr', `你把「${d.name}」端到他面前。鶴使吃得很慢，連一粒米都沒有剩下。`], ['heshi', '火候是凡人的火候，食材也是凡間的食材。'], ['heshi', '可這做菜的人，手在鍋上，還惦記著人家吃不吃得慣。二十年了，這一點沒有變。'],
        ['heshi', '臘月初八，天門會開在你們的屋頂上。到時候我再來問你一句話。'], ['narr', '一眨眼，位子上已經沒有人了，桌上只留下一根白色的羽毛。（名聲 +60）']];
    }
    const L = [
      // v156（2026-12-19 使用者要求）：先站在門邊，少掌櫃請他進來才坐下；門閂沒動過，所以他說自己是從上面下來的
      ['narr', '有個人站在門邊。門閂還好好地插著，你不記得有誰替他開過門。'],
      ['narr', '你請他進來坐。他在大堂角落的位子坐下，面前沒有茶，也沒有酒。'],
      ['heshi', '掌櫃不用想了。門是關著的，我從上面下來。'],
      ...(Story.f('stSky') ? [['player', '那道門的另一邊，我在水晶裡看過。沒有仙宮，只有一條往上流的河，源頭就在桃溪。'],
        ['heshi', '看得到那條河的凡人不多。對，我們要收回去的，就是它。']] : []),
      ['heshi', '天門每二十年開一次。門一開，天上就會把地上的仙脈往回拉。二十年前暴走的那三天，就是這麼來的。'],
      ['heshi', '開門之前，照例有人先下來走一趟，看看這條仙脈還有沒有人守著。沒人守，就整條收回去。'],
      ['heshi', '雲家守這口井，守了二十幾代。每一代守井的人，身上都有一條跟它相通的靈脈。照規矩，天門開的時候可以跟我上去。'],
      ['heshi', '二十年前那一位就站在你現在站的地方。他說，他不走。'],
      ['player', Story.f('sgTruth') ? '……那個人就是我爹。' : '……雲來子。'],
      ['heshi', '他說：「我這口鍋還熱著，客人還沒吃飽。」他要是跟我走，這條仙脈也會跟著他被拉上去，桃溪就什麼都不剩了。'],
      Saga.nails() >= SAGA_NAILS.length ? ['heshi', '他在山裡插的那幾根釘子，現在都插得好好的。這一回天門再開，拉不走多少仙脈。']
        : (Saga.nails() >= 1 || Story.f('sgTruth')) ? ['heshi', '他在山裡插了幾根釘子，把仙脈釘在地上，天門才拉不走。二十年下來，釘子鬆了。']
          : ['heshi', '他走之前在山裡做了些安排，把仙脈留在地上。二十年下來，那些安排撐得有些吃力了。'],
      ['heshi', '仙盟和玄冥宗等的也是這一天。天門開著，井才封得死，也才開得透。所以他們的約訂在臘月初八。'],
      ['heshi', '這一回我不急著問誰想走。先吃一頓飯，看看守這口井的是什麼樣的人。'],
    ];
    if (d) L.push(['heshi', '把你們店裡最拿得出手的端上來吧。', [
      C(`端上「${d.name}」`, () => { Saga.serve(d); Saga.set('stEnvoy', 'pass'); G.rep += 60;
        return [['narr', '鶴使吃得很慢，連一粒米都沒有剩下。'], ['heshi', '火候是凡人的火候，食材也是凡間的食材。'], ['heshi', '可這做菜的人，手在鍋上，還惦記著人家吃不吃得慣。二十年了，這一點沒有變。'],
          ['heshi', '臘月初八，天門會開在你們的屋頂上。到時候我再來問你一句話。'], ['narr', '一眨眼，位子上已經沒有人了，桌上只留下一根白色的羽毛。（名聲 +60）']]; }),
      C('「小店只有家常菜。」', () => { Saga.set('stEnvoy', 'talk');
        return [['heshi', '家常菜也是菜。可惜今晚灶已經冷了。'], ['heshi', '過幾天我再來。'], ['narr', '一眨眼，位子上已經沒有人了。']]; }),
    ]]);
    else { Saga.set('stEnvoy', 'talk'); L.push(['heshi', '今晚這灶上，沒有拿得出手的東西啊。'], ['heshi', '不要緊。過幾天我再來。'], ['narr', '一眨眼，位子上已經沒有人了。（要是當時做得出一道四星以上的菜就好了……）']); }
    return L;
  },

  // ---------- 臘月初八：四條線匯在一起 ----------
  finaleLines() {
    const f = Saga.f, n = Saga.nails(), tx = f('sxTX') || 0, tm = f('sxTM') || 0;
    const L = [
      ['narr', '臘月初八。天還沒有亮，整個桃溪鎮就被照醒了。狗叫成一片。'],
      ['narr', '客棧屋頂的上方，夜空裂開了一道淡金色的口子，天幕從裡面掀起了一角。地窖裡的井水嗡嗡作響。'],
    ];
    if (f('stStart')) L.push(['narr', '那道你們看了大半年的裂痕，這回全打開了。那就是天門。地窖的井水被它吸著，一個勁往上湧。']);
    L.push(['narr', '門板還沒有卸下來，門外已經站滿了人。左邊一片白衣，右邊一片玄紅，中間隔著雲來客棧的門檻。']);
    if (f('stEnvoy')) L.push(['narr', '屋脊上不知道什麼時候多了一個白衣人。他手裡捏著一根羽毛，挑了個看得最清楚的位置。']);
    L.push(['wei', f('sxXian1') ? '掌櫃，二十年的期限到了。' : '我是太清仙盟的執律使，衛清商。掌櫃，二十年的期限到了。你腳下這口井，今天必須封起來。']);
    L.push(['yin', f('sxMo1') ? '掌櫃，我也到了。' : '我是玄冥宗的殷照夜。掌櫃，二十年的期限到了。你腳下這口井，今天必須打開。']);
    L.push(['wei', '照當年的約定，雲來子今天應該帶著他的辦法回來。他沒有回來。']);
    L.push(['yin', '界碑上寫得很清楚。他沒回來，這口井交給誰，由現在的掌櫃決定。']);
    if (n >= SAGA_NAILS.length) L.push(['narr', '地窖裡的井水漲到了井口，一滴也沒有溢出來。六根鎮脈釘都插緊了，仙脈的氣流得又穩又慢。']);
    else if (n >= 1) L.push(['narr', `地窖裡的井水忽漲忽落。鎮脈釘只插緊了 ${n} 根，仙脈的氣還在別的地方漏。`]);
    else L.push(['narr', '地窖裡的井水翻湧不止，拍得井欄咚咚響。六根鎮脈釘沒有一根插緊，整條仙脈都在發抖。']);
    if (f('sgWard')) L.push(['narr', '門楣上「客似雲來」四個字，一筆一筆地亮了起來。光不刺眼，跟灶膛裡的火一個顏色。'], ['narr', '兩邊的人都往後退了半步。']);
    else L.push(['narr', '門楣上的舊匾額半點動靜也沒有。客棧的人氣還不夠，老匾額裡的護陣喚不醒。']);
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
      L.push(['wei', '多謝掌櫃成全。'],
        ['narr', '穿白衣的人一個接一個走進地窖。四十九道符落在井口，井水一寸一寸往下沉，最後只剩井底一小灘清水。'],
        n >= SAGA_NAILS.length ? ['wei', '六根釘子都在，我替你留了一條縫，井不會一夜就乾。只是仙脈的氣會一年比一年少。我能做的只有這麼多。'] : ['wei', '釘子不齊，我只能把它封死。桃溪以後……就是一座普通的鎮子了。抱歉。'],
        ['yin', tm >= 1 ? '掌櫃，那天的菜很好吃。可惜以後歸墟的人吃不到了。' : '好，好得很。這筆帳，歸墟的人會一直記著。'],
        ['narr', '穿玄紅衣服的人很快就走光了，門外只剩一地踩亂的腳印。殷照夜走在最後面，沒有回頭。'],
        ['wei', '盟裡的謝禮晚一點會送到。掌櫃，往後這裡就只是一間客棧了。'],
        ['narr', '【主線「仙魔之約」——太清封脈】名聲 +250、2000 文、九轉還魂丹 ×3。']);
    } else if (k === 'mo') {
      G.rep += 120; G.stone += 40; if (typeof Soul !== 'undefined') Soul.give(300); else G.po = (G.po || 0) + 300;
      for (const id of U.shuffle(State.rareIds().filter(x => !INGREDIENTS[x].xian)).slice(0, 4)) G.stock[id] = (G.stock[id] || 0) + 2;
      L.push(['yin', '掌櫃，你今天這句話，歸墟的人會記三百年。'],
        ['narr', '穿玄紅衣服的人走進了地窖。井口的舊封條一張一張燒成了灰，井水轟的一聲漲起來，化成一條看不見的河，往西北方流去。'],
        n >= SAGA_NAILS.length ? ['yin', '六根釘子都在，水流得很穩。山裡的妖物會一年比一年多，但不會一下子衝下山。我留一隊人在鎮外，守到明年開春。'] : ['yin', '釘子不齊，水流得太急了……山裡的妖物會多出很多。夜裡把門閂好。'],
        ['wei', tx >= 1 ? '掌櫃，我還是會回來喝茶。只是下一次，得帶著劍來。' : '掌櫃，你今天放出去的東西，往後要拿命來還。'],
        ['narr', '穿白衣的人御劍離開了。衛清商走在最後面，在門檻外站到同門的劍光都遠了才走。'],
        ['yin', '後院那塊地，明年種什麼都會長得很好。算是歸墟的一點心意。'],
        ['narr', `【主線「仙魔之約」——玄冥開脈】名聲 +120、石材 +40、魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(300) : 300}、珍稀食材數種。`]);
    } else if (k === 'wait') {
      // v139：兩邊都不夠信任少掌櫃，少掌櫃做不出抉擇（作者 2026-12-18 定的走向）：兩邊回去稟告（仙盟的長老、玄冥宗的宗主），約滿以後要用刀劍解決，少掌櫃攔不住（沒有謝禮，年底是壞結局）
      L.push(['narr', '大堂裡沒有人開口。灶上的水滾了又滾，最後燒乾了。'],
        ['wei', '……既然少掌櫃做不出抉擇，這件事只能用刀劍來解決了。'],
        ['yin', '我也是這個意思。我這就回去稟告宗主，請宗主定奪。'],
        ['wei', '我也會回山上稟告盟裡的長老。少掌櫃，二十年之約，到今天為止。往後盟裡要做什麼，你攔不住了。'],
        ['yin', '這頓飯我們就不吃了。'],
        ['narr', '穿白衣的人和穿玄紅衣服的人，一前一後走出了雲來客棧的大門，誰也沒有回頭。'],
        ['narr', '【主線「仙魔之約」——刀劍相向】你沒能做出抉擇，兩邊都沒有留下謝禮。']);
    } else {
      G.rep += 400; G.money += 3000; G.potions.elixir = (G.potions.elixir || 0) + 1; if (typeof Soul !== 'undefined') Soul.give(150); else G.po = (G.po || 0) + 150;
      L.push(['player', '二十年前，我爹雲來子跟兩位的前輩立了約。他說要出去找一個辦法，井不用封，也不用開。'],
        ['player', '他找到了，仙脈的源頭已經被他鎮住。現在就差這口井，得有人守著。我是他的孩子，身上有跟他一樣的靈脈。這個約由我來續。'],
        ['narr', '衛清商和殷照夜同時看向你，又同時抬頭，去看門楣上的匾額。'],
        ['player', '那六根鎮脈釘我都插緊了，我的靈脈也順了。這口井就交給雲來客棧來壓，由我來守。我守得住。'],
        ['narr', '匾額上的光漫過了門檻，一直淌進地窖。井水不再往天上流，也不再往下沉。它順著舊河道分成兩股，一半流向桃溪的田，一半流向西北方。'],
        ['yin', '……歸墟那邊有水聲了。很小，可是真的有了。'],
        ['wei', '脈眼沒有封，仙脈也沒有暴走。盟裡沒有哪一條律令寫過這種事。倒也沒有哪一條不准。'],
        ['narr', '衛清商把劍收進了鞘裡。殷照夜抬了抬手，她身後的刀一把一把放了下來。'],
        ['player', '那就進來吧。站了一個早上，都餓了吧？話說在前頭，在雲來客棧，誰先動手誰就去洗碗。'],
        ['narr', '那天早上，穿白衣的和穿紅衣的擠在同一間大堂裡吃陽春麵。誰也不看誰，誰也不肯先走，麵湯添了又添。'],
        f('stEnvoy') ? ['heshi', '二十年前他不肯跟我走，我想了二十年，沒想明白。吃了今天這碗麵，大概明白了。'] : ['narr', '屋頂上的天門無聲地合攏，最後一線金光也收了進去。'],
        ['narr', `【主線「仙魔之約」——雲來續約】你接下了父親立的約。名聲 +400、3000 文、九轉還魂丹 ×1、魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(150) : 150}。`]);
    }
    if (f('stEnvoy') === 'pass') {
      L.push(['heshi', '掌櫃。你身上也有那條靈脈，照規矩，我得問你一句：天門還開著，你要不要跟我走？'],
        // v202：沒能做出抉擇的那一天，兩邊的人都走了，沒有人留下來吃飯
        ...(k === 'wait' ? [['player', '不走。今天我什麼都沒有做好。可這間店還在，明天總要有人把門打開。'],
          ['heshi', '當年他也沒有跟我走。你們家的人啊，都放不下這間店。'], ['narr', '鶴使一步踏上屋脊，走進了那道金色的口子。天門在他身後合了起來，天上落下一場很輕的雪。']]
        : [['player', '我這口鍋還熱著，客人還沒吃飽。'],
          ['heshi', '跟他說的一個字都不差。'], ['narr', '鶴使大笑著一步踏上屋脊，走進了那道金色的口子。天門在他身後合了起來，天上落下一場很輕的雪。']]));
    } else if (f('stStart')) L.push(['narr', { xian: '井封死了，天門那頭拉了個空。正午的時候門合了起來，天上落下一場很輕的雪。', mo: '井開著，仙脈的氣順著舊河道往西北流。天門那頭拉了一陣，到了正午就拉不動了。門合了起來，天上落下一場很輕的雪。' }[k] || '沒有人被接走，仙脈也還在地底下。正午，天門合了起來，天上落下一場很輕的雪。']);
    if (Saga.ng()) { Saga.set('stEcho'); L.push(['narr', '雪落下來的時候，很遠的地方傳來一聲鐘響。'], ['player', '（這一幕……我是不是已經經歷過一次了？）']); }
    Saga.set('sagaFinale');
    return L;
  },
  // 年底叔父的話
  endingLines(MR) {
    const k = Saga.f('sxChoice'), L = [];
    if (Saga.f('sgTruth')) L.push(...FatherNews178.lines());
    if (k === 'xian') L.push(['uncle', '封脈的事，我在回來的路上就感覺到了。腳底下的地靜得很。'], ['uncle', '你爹當年不肯封，那是他守得住。你把它封了，是想護著眼前這些人。換我站在那裡，大概也會這樣選。']);
    else if (k === 'mo') L.push(['uncle', '回來的路上，我看到西北邊那條乾掉的河又有水了。是你開的吧。'], ['uncle', '你爹守了一輩子的那口井，你給打開了，讓水流回缺水的地方去。你膽子比叔父大多了。往後夜裡山頭不會平靜，叔父陪著你一起顧。']);
    else if (k === 'ren') L.push(['uncle', '我在鎮口就感覺到了，老匾額裡的護陣已經喚醒了。'], ['uncle', '你爹守了二十年，我也守了二十年，都是苦撐。真正把這個約續下去的，你是頭一個。'], ['uncle', '這塊招牌，我可以放心交給你了。']);
    else if (k === 'wait') L.push(['uncle', '臘月初八那一天的事，我在路上就聽說了。'],   // v139：沒能做出抉擇（作者 2026-12-18 定的走向）
      ['player', '叔父，兩邊都不肯信我。到了最後我連一句話都說不出來。'],
      ['uncle', '你盡力了。這件事本來就不該讓你一個年輕人來扛。']);
    else L.push(['uncle', '仙盟和玄冥宗的人都還在鎮外等著。明年，咱們叔姪兩個一起扛。']);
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
      return (x && m) || QD('sxOffer') ? '太清仙盟想把桃溪底下的仙脈封起來，玄冥宗想把它整個打開。兩邊的人都常來雲來客棧。二十年之約還沒到期，在這裡誰也不能先動手。'
        : x ? '白衣的衛清商說，太清仙盟想把桃溪底下的仙脈封起來。紅衣的那位還沒說過她想做什麼。'
          : m ? '紅衣的殷照夜說，玄冥宗想把桃溪底下的仙脈整個打開。白衣的那位還沒說過他想做什麼。'
            : '一個下雨的晚上，一位白衣、一位紅衣的客人同時走進門，差一點就在大堂裡動手。看到門口的舊匾額，兩個人才各自收了手。'; },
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
      { text: '兩張帖子與兩個人的私心', done: () => !!(Story.f('sxXian2') && Story.f('sxMo2')), miss: () => !!Story.f('sagaFinale') },
      { text: '臘月初八・抉擇', done: () => !!Story.f('sxChoice'), hint: '那一天能怎麼選，要看兩邊有多信任你' },
    ],
    info: () => Story.f('sxXian1') || Story.f('sxMo1') ? `太清仙盟的信任 ${Saga.tx()}　玄冥宗的信任 ${Saga.tm()}` : '',
    result: () => !Story.f('sagaFinale') ? null : ((Story.f('sxRelic') || (Story.f('sxSword') && Story.f('sxBanner'))) && Story.f('sxXian2') && Story.f('sxMo2')) ? 'best' : (Story.f('sxXian1') && Story.f('sxMo1')) ? 'good' : 'fail',
    endText: {
      best: () => ({ xian: '兩邊的話你都聽完了，最後請仙盟封了脈。桃溪往後會很平安，也會很尋常。每到冬天，衛清商大概都會來討一杯熱茶。', mo: '兩邊的話你都聽完了，最後讓玄冥宗開了脈。歸墟的枯河有了水聲。桃溪的夜裡，往後得多守一道門。', ren: Saga.route().kind === 'well' ? '兩邊的話你都聽完了，最後誰也沒幫，守井的擔子自己扛了下來。' : '兩邊的話你都聽完了，最後誰也沒幫。雲來之約又續了二十年，白衣和紅衣的人在同一間大堂裡吃了一碗麵。', wait: '兩邊的話你都聽完了，當年留下的東西也找到了。到了臘月初八，兩邊還是不肯讓你作主。二十年之約一滿，剩下的只能交給刀劍了。' }[Story.f('sxChoice')] || ''),
      good: () => ({ xian: '脈封了。那位紅衣客人走在最後面，嘴動了一下，到底沒有說出口。是什麼話你始終沒弄清楚。', mo: '脈開了。那位白衣客人在門檻外站著時在想什麼，你始終沒弄清楚。', ren: '約續上了。兩邊的心事，你只聽了一半。', wait: '你沒能做出抉擇。白衣和紅衣的人各自回去稟告了，二十年之約就這樣到了頭。' }[Story.f('sxChoice')] || ''),
      fail: () => Story.f('sxChoice') === 'wait' ? '那一天，你什麼也沒能決定。兩邊的人走的時候，都沒有再看客棧一眼。' : '那一天，你替一件自己都沒弄明白的事做了決定。兩邊的人走的時候，都沒有再看客棧一眼。',
    } },
  { id: 'x2', kind: 'main', name: '仙脈暴走', cast: ['miao'],
    teaser: '二月，井水的味道變了……',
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
      good: '地脈穩住了大半。井水還帶點澀，青苗說再養幾年就好了。',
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
      good: '這間客棧為什麼蓋在這裡，父親是誰，你都知道了。那塊匾額還在等更多的客人。',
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
      best: '接引使問了一句二十年前問過的話，聽到的回答，也和二十年前一樣。',
      good: '天門開了又合。接引使吃過你們的飯，那句話卻沒有開口問。',
      fail: '天門開了又合。滿鎮的人仰著頭，誰也沒看懂。',
    } },
];
QUESTS.unshift(...SAGA_QUESTS);
SAGA_QUESTS.forEach(q => { QUEST[q.id] = q; });

// v161（作者 2026-12-20）：季節照遊戲的分法（1～3 月春、4～6 夏、7～9 秋、10～12 冬）對過一次：七月初六的刀光是秋天、十月初八的帖子是冬天、五月初八的裂痕是夏天
if (typeof MAIN_VEIL !== 'undefined') Object.assign(MAIN_VEIL, {
  x1: ['春天，會有兩位水火不容的客人。', '白衣的那位，夜裡會獨自坐著。', '紅衣的那位，夜裡也會獨自坐著。', '兩邊的話都聽過之後，去荒山古墓的林子裡走走。', '荒山古墓的墓園深處，好像也留著當年的東西。', '天氣熱，兩邊的火氣也大。這陣子多留意大堂。', '約滿的日子近了，他們會再來找你。到時候夜裡再陪他們坐一次。', '臘月初八。'],
  x2: ['井水的味道變了。', '過幾天聽聽店裡客人的閒話。', '後山礦坑的最底下，熔岩深淵。', '回客棧睡一晚。', '礦坑的岩壁上，好像還有東西在漏。', '荒山古墓的最深處，將軍墳堂。', '狐仙古林最裡面的祭壇。', '孤峰劍冢的上面，劍心崖。', '摘星這個地方，也許店裡的客人聽說過。', '瑤池在哪裡，也許哪天會有人說起。', '六根都插緊之後，好好睡一覺。'],   // v166：多了陰墓、瑤池
  x3: ['櫃檯上方那塊匾，很久沒人擦了。', '送豆腐的秦老，每個月會來一趟。', '鑰匙在出遠門的人手上，等信。', '手札裡提到河邊的一塊石頭。', '秋天的信會比春天的長。', '店要夠大、名聲要夠響，老匾額裡的護陣才會甦醒。'],
  x4: ['剛入夏，夜裡的天色就不太對。', '會發亮的石頭照得出天上的東西，在礦坑深處，或古林的溪谷。', '入秋，翻翻舊書。', '名聲夠響，或冬天夠深，自然有人來。', '臘月初八。', '……鐘聲？'],
});

// ---------- 固定日子的劇情 ----------
STORY_DAYS.push(
  // —— 雲來舊事 ——
  { id: 'sg_sign', day: SD(1, 6),
    lines: () => [
      ['narr', `${State.dateStr()}。開門前，你搬來梯子，要擦門楣上那塊「客似雲來」的舊匾額。`],
      ['narr', '匾額比看著重得多。你把它掀開一角，背面的積灰撲了你一臉。'],
      ['narr', '灰底下有字，是用手指一筆一筆刻進木頭裡的。'],
      ['narr', '「雲來子在此立陣。只要燈還亮著，門還開著，客人還肯上門，這座護陣就不會破。」'],
      ['lian', '少掌櫃？你在上面發什麼呆呀……咦，後面有字？'],
      ['lian', '阿蓮來了這麼多年，都不知道這件事。雲伯每年臘月都自己擦這塊匾，誰都不讓碰。'],
      ['player', '（雲來子是誰？他立這座護陣，又是要鎮住什麼？）'],
      ['narr', '你把匾額掛回去。下梯子的時候，腳下的石板底下響了一聲，是水聲。你想起地窖裡那道石門，從來沒打開過。'],
    ], now: () => Story.set('sgSign') },
  { id: 'sg_cellar', day: SD(4, 2), cond: () => !!Story.f('sgElder'),
    lines: () => [
      ['narr', '叔父又捎來一封信，是另外託人送來的，信封比平常厚了不少。你把信紙一抖，一把青銅鑰匙噹啷掉在櫃檯上。'],
      ['uncle', '「要是你已經見過秦老，這把鑰匙也該交給你了。地窖的石門，你自己去開吧。」'],
      ['narr', '石門後面沒有酒，也沒有醬缸，只有一口井。'],
      ['narr', '井欄是整塊青石鑿出來的，水面離井口不到一尺，平得能照見人。你站在井邊，底下有東西一下一下地頂著你的腳底。'],
      ['narr', '你的手心跟著燙了起來，頭也發暈。往後退了一步才好些。'],
      ['narr', '井邊的石龕裡放著一卷手札，外頭拿油布包得嚴嚴實實。'],
      ['narr', '「這口井是桃溪仙脈的脈眼。把它封起來，這一帶的土地會慢慢死掉。放著不管，妖和魔都會被它引過來，先遭殃的是住在這裡的人。」'],
      ['narr', '「兩全的辦法，我還想不出來，只能先用這間客棧壓住它。灶裡有火，門口有人進出，仙脈的氣每天散掉一點，就不會越積越多。」'],
      ['narr', '「我和仙盟、玄冥宗約好了二十年。這二十年裡，客棧的燈不滅、門不關，兩家都不能靠近這口井。我趁這段時間出去，找真正的辦法。」'],
      ['narr', '「約定刻在溪邊的界碑上。以後看到這卷手札的人如果不信，自己去看。——雲來子」'],
      ['player', '（難怪客棧蓋在這裡。它自己就是井蓋。）'],
    ], now: () => { Story.set('sgCellar'); } },
  { id: 'sg_truth', day: SD(8, 2), eve: true, cond: () => !!Story.f('sgStele') && Story.rested('sgStele'),
    lines: () => [
      ['narr', '收拾櫃檯的時候，你又拿起叔父八月初一寄來的那封厚信封，對著燈火一照，封底壓著暗蠟，裡頭還藏著一張摺得很小的信紙。看來他是怕信在路上被外人看到。'],
      ['uncle', '「{P}，溪邊的界碑，你大概已經看過了。有些事叔父本來該早點告訴你的。」'],
      ['uncle', '「我想你也猜到了……雲來子是我的大哥，也是你的親生父親。他離開那年，你還不會走路。」'],
      ['player', '（襁褓裡的孩子。秦老那天晚上說的，是我。）'],
      ['uncle', '「大哥生下來就帶著一條跟這口井相通的靈脈，只有他壓得住脈眼。走之前，他把自己一半的靈脈留在那塊匾額裡，替他守著這口井。」'],
      ['uncle', '「那六根鎮脈釘，也是他二十年前親手插的。你要是見過石柱上刻的『雲來客棧掌櫃立』，那就是他的字。」'],
      ['uncle', '「頭幾年，他每年都託人帶一封信回來，信裡只問你長高了沒有，還交代我好好照顧你，別等他回來。八年前，信就斷了。」'],
      ['uncle', '「今年年初，食仙的徒弟季冬告訴我，他在西邊的雪山裡見到了大哥。我這趟出門就是去找他。人，我見到了。」'],
      ['uncle', '「辦法他找到了。只是那個辦法，得有人一直守在仙脈的源頭，這些年他一步也走不開。」'],
      ['uncle', '「碑上的日子就是今年臘月初八。約一到期，仙盟和玄冥宗都會回來爭這口井。大哥趕不回去，到時候還是得由你來面對。」'],
      ['uncle', '「你身上流著跟他一樣的血，也有這股靈脈。我嘴上說要你名揚四方，走的時候啊，只盼你別把本錢賠光。」'],
      ['uncle', '「現在我貪心了。雲來客棧，你給我越做越興旺。」'],
      ['narr', '信的最後一行，墨跡被水暈開了一點：「你爹要我帶句話給你：他沒能陪著你長大。你如今當了家，他放心，也驕傲。」'],
      ['player', '（爹。這個字我從小到大沒有對誰叫過。）'],
    ], now: () => { Story.set('sgTruth'); Story.set('sgTruthDay', G.day); } },   // v138：匾額顯靈不會在同一個早上接著演
  // v53：十二月初八的抉擇做完以後就不會再亮（不然「雲來舊事」年底會在「匾額沒亮」走完之後才算圓滿）
  // v175（作者 2026-12-21）：要聽到父親的聲音，客棧得先升到五級（原本是三級加名聲 1500）
  { id: 'sg_ward', eve: true, cond: () => !!Story.f('sgTruth') && Story.dayAfter('sgTruthDay') && G.innLevel >= 5 && !Story.f('sagaFinale') && !Story.f('sxChoice'),
    lines: () => [
      ['narr', '打烊以後，最後一桌客人坐到燈油快見底了才走。你把他們送到門口，轉身正要關門——'],
      ['narr', '門楣上「客似雲來」四個字正透著暖黃的光。燈籠早就熄了，是字自己在亮。'],
      ['narr', '你伸手去摸，匾額是溫的。'],
      ['narr', '有人說話，聲音很輕。是從匾額裡傳來的，還是從地窖的井裡傳來的，你分不清。'],
      ['narr', '「……今天來了幾桌客人？」'],
      ['player', '……來了很多。位子不夠坐，還有人站著吃。'],
      ['narr', '「那就好……{P}。」'],
      ['player', '（這個聲音我明明沒有聽過。）'],
      ['player', '……爹？'],
      ['narr', '「……嗯。你長得比我想的還高。」'],
      // v166（作者 2026-12-20 改稿）：爹這八年在源頭用自己的靈脈壓著仙脈，所以離不開；仙脈靠少掌櫃的靈脈加上客人帶來的靈氣就穩得住，要少掌櫃別走他的老路
      ['narr', '「這八年，我一直在源頭用自己的靈脈壓著仙脈，一步也離不開。只能借這塊匾額回來看你一眼。」'],
      ['narr', '「這些年，辛苦你叔父了。這盞燈和這口井，以後就交給你。」'],
      ['player', '好。燈我不會讓它滅，門我也不會關。'],
      ['narr', '「{P}，這條仙脈有你的靈脈引著，再加上客人天天上門帶來的靈氣，就不會輕易暴走。」'],
      ['narr', '「你可別走爹的老路，拿自己的一輩子去守這口井。」'],
      ['narr', '光一點一點暗了下去。你的手還按在匾額上，木頭是溫的。整條街的風吹到客棧門口，都繞了一下才過去。'],
      ['narr', '【主線・雲來舊事】你聽見了父親的聲音。（名聲 +100）'],
    ], now: () => { Story.set('sgWard'); G.rep += 100; } },
  // —— 仙脈暴走（v52：傳聞、鎮脈釘（v166 起六根）、靈脈恢復的劇情在 v52saga.js） ——
  { id: 'sv_start', day: SD(2, 2), cond: () => !!G.companions.miao,
    lines: () => [
      ['narr', `${State.dateStr()}。阿蓮舀了一瓢井水嚐了一口，咂咂嘴，又嚐了一口。`],
      ['lian', '少掌櫃，井水有點澀。剛剛熬的湯，味道也怪怪的。'],
      ['narr', '後院裡，青苗蹲在田邊。昨天才下種的菜，一個晚上長了半尺。她拔起一棵來看，根是黑的。'],
      ['miao', '少掌櫃，地底下的仙脈在往外漏，漏得好急！'],
      ['miao', '我睡了三百年，一直聽得見仙脈流過去的聲音，嘩啦嘩啦的，跟小河一樣。現在它到處亂竄，吵死了啦！'],
      ...(Story.boss('lavagolem') ? [   // v202：第二輪起，二月以前就可能打倒石魔（那時候還沒演插回釘子的那一段）
        ['miao', '好像是塞住仙脈的「塞子」鬆掉了，還不只一個。離我們最近的那個熱熱的，在後山很深的地方。它本來漏得最兇，前陣子忽然就不漏了。'],
        ['player', '（後山很深的地方……打倒石魔那天，熔岩深淵最裡面有根石柱歪了，一直往外冒青氣，大夥兒合力把它推正了。那就是塞子？）'],
      ] : [['miao', '好像是塞住仙脈的「塞子」鬆掉了。我只聽得出離我們最近的那個，熱熱的，在後山很深的地方。']]),
      ['player', Story.boss('lavagolem') ? '那別的塞子呢？一直這樣漏下去，會怎麼樣？' : '一直這樣漏下去，會怎麼樣？'],
      ['miao', '田裡會種不出菜。漏出去的靈氣還會把山裡的妖物越引越多，牠們早晚會跑下山來喔。'],
      ['miao', '對了，少掌櫃，你這幾天是不是常常頭暈，手心也燙燙的？'],
      ['player', '咦，妳怎麼知道？我還當是這幾天沒睡好。'],
      ['miao', '你身上有一條靈脈，跟那口井連在一起的呀。漏出來的仙脈之氣把它沖亂了，要等仙脈穩下來，它才順得回去。'],
      ['player', '（我身上怎麼會有那種東西？）'],
      ...(Story.boss('lavagolem') ? [['miao', '別的塞子在哪裡，我還聽不出來。讓我再聽一個晚上。'], ['player', '好。一聽到就馬上告訴我。']]
        : [['miao', '那個塞子在好深好深的地方，我一個人下不去。你們晚上要是往後山礦坑走，多留意地底下的動靜喔。'], ['player', '好，下回往後山礦坑走，我會多留意。']]),
    ], now: () => Story.set('svStart') },
  // 十一月初三的養脈事件 sv_ritual 已刪除。主線在鎮脈釘都插緊時就完成了，這場會再宣布一次仙脈恢復，還多給一次名聲。
  // —— 仙魔之約 ——
  // 2026-12-17：這一晚兩個人還沒報上名字，說話的人寫成「白衣的客人」「紅衣的客人」（wei0、yin0）；少掌櫃只聽過說書裡的仙盟和魔教
  { id: 'sx_start', day: SD(3, 2), eve: true,   // v155：快打烊時上門，打烊後演（story-09 的 v155eve）
    lines: () => [
      ['narr', `${G.day === SD(3, 2) ? '三月初二，' : ''}傍晚下起了雨。快要打烊的時候，門口同時進來了兩位客人。`],
      ['narr', '左邊那位一身白衣，腰上掛著長劍，衣角連一滴雨都沒有沾到。右邊那位一身火紅，撐著一把黑傘，傘上的雨水落到地上就不見了。'],
      ['narr', '兩個人在門檻上對了一眼。大堂裡的燭火，齊齊矮了一截。'],
      ['wei0', '……玄冥宗的人，居然也敢進桃溪。'],
      ['yin0', '太清仙盟管天管地，連別人吃飯也要管？'],
      ['narr', '白衣人的手按在了劍柄上。紅衣人的傘尖，在地上點了一下。'],
      ['player', '（太清仙盟……玄冥宗？說書先生嘴裡的仙盟和魔教？跑到我們這間小店來做什麼？）'],
      ['player', '兩、兩位客官，小店有個規矩，進了這道門就是客人。要吃飯的話裡面請，要動手的話……外面雨很大。'],
      ['narr', '門楣上那塊舊匾額「喀」地響了一聲。'],
      ['narr', '兩個人同時抬頭去看匾額，誰也不說話了。白衣人鬆開了劍柄，紅衣人也收起了傘。'],
      ['wei0', '……雲來之約還在。是我失禮了。請給我一碗素麵。'],
      ['yin0', '一壺酒，要最烈的。'],
      ['narr', '那天晚上，他們一個坐在最東邊，一個坐在最西邊。麵吃完了，酒也喝乾了，誰也沒有再說話。臨走的時候，白衣人先開了口。'],
      ['wei0', '掌櫃，三天後的晚上，我再來打擾。'],
      ['yin0', '那我晚他三天再來。省得我們兩個又在你店裡大眼瞪小眼。'],
      ['narr', '兩個人一前一後走進了雨裡。你站在門口，抬頭看著那塊匾額，屋簷水把半邊肩膀都滴濕了。'],
      Story.f('sgSign') ? ['player', '（雲來之約……匾額背後刻的，就是雲來子這個名字。他們一看到匾額就停手，跟我們客棧到底有什麼關係？）']
        : ['player', '（雲來之約？他們一看到匾額就停手，這塊匾什麼來頭？）'],
    ], now: () => { Story.set('sxStart'); Saga.set('sxDay', G.day); } },
  // v156（2026-12-19 使用者要求）：中午營業時的事，改成打烊後回想（回想的那幾句畫面褪色、大堂坐滿客人，見 ui-06 的演出表）
  { id: 'sx_brawl', day: SD(7, 6), eve: true, cond: () => !!Story.f('sxStart'),
    lines: () => [
      ['narr', `${G.day === SD(7, 6) ? '七月初六，' : ''}打烊以後，你蹲在門口撿碗盤的碎片，想起了中午那一場。`],
      ['narr', '中午生意正忙，靠門的兩桌客人忽然同時掀了桌子。'],
      ['narr', '一邊是三個穿白衣的年輕人，另一邊是兩個穿紅衣的少年。碗盤碎了一地。'],
      ['narr', '「你們這些魔教的人，也配跟我們坐在同一間屋子裡！」「{你}師兄去年在歸墟殺了我爹，今天就在這裡算清楚！」'],
      ['narr', '劍拔出了一半，刀也拔出了一半。滿屋子的客人全縮到了牆角，手裡還端著碗。'],
      ['narr', '你把抹布往肩上一搭，走到了兩桌中間。', [
        C('「在雲來客棧，誰先動手，誰洗碗。」', () => { Story.set('sxBrawl', 'both'); G.rep += 80; G.buffs.push({ kind: 'guests', v: 0.06, until: G.day + 20 });
          return [['narr', '大堂裡沒了聲音。也不知是哪一桌的老客人，先噗哧笑了出來。'], ['narr', '半個時辰以後，五個修行人在後院的水井邊挽起袖子，蹲成一排洗碗。穿白衣的嫌穿紅衣的洗不乾淨，穿紅衣的嫌穿白衣的手腳太慢。'],
            ...(Here202.in('lian') ? [['lian', '少掌櫃……他們洗的碗，比阿蓮洗的還亮呢。']] : []), ['narr', '這件事很快就傳遍了桃溪鎮。街坊逢人就說：「在雲來客棧，神仙打架也得先洗碗。」（名聲 +80，接下來二十天客人變多）']]; }),
        // v139：請一邊先走，另一邊的信任會掉
        C('請玄冥宗的少年先離開', () => { Story.set('sxBrawl', 'xian'); G.rep += 30;
          return [['narr', '紅衣少年咬著牙把刀收了起來。臨走前，他在門檻上啐了一口：「這算什麼中立的地方。」'], ['narr', '穿白衣的年輕人向你拱手道謝，留下一錠銀子賠碗盤。'], ['narr', `（仙盟記下了這份人情，玄冥宗也記下了這筆帳。${Saga.trust(1, -1)}、名聲 +30）`]]; }),
        C('請仙盟的弟子先離開', () => { Story.set('sxBrawl', 'mo'); G.rep += 30;
          return [['narr', '穿白衣的年輕人臉色鐵青：「掌櫃的，你知道你護著的是什麼人嗎？」話撂下了，人還是走了。'], ['narr', '紅衣少年張了張嘴，一個字也沒說出來。他把身上所有的銅板都掏出來放在桌上，數了數，不夠賠，又把刀鞘上的玉扣解了下來。'], ['narr', `（玄冥宗記下了這份人情，仙盟也記下了這筆帳。${Saga.trust(-1, 1)}、名聲 +30）`]]; }),
      ]],
    ] },
  { id: 'sx_offer', day: SD(10, 8), cond: () => !!Story.f('sxStart'),
    lines: () => [
      ['narr', '十月初八的清早，櫃檯上並排放著兩張帖子。沒有人看見是誰送來的。'],
      ['narr', '白色的那一張，一筆一劃都端端正正：「臘月初八，二十年之約期滿。太清仙盟想在貴店的地窖布陣封脈。事成之後，奉上靈丹三枚、白銀二千，並保桃溪二十年沒有妖禍。」'],
      ['narr', '紅色的那一張，墨裡摻了硃砂：「臘月初八，二十年之約期滿。玄冥宗想在貴店的地窖破脈放流。事成之後，奉上魂魄三百、良石四十，還有歸墟出產的奇珍。」'],
      ['mo', '掌櫃，這兩張帖子，在下讀了三遍。寫的是同一天，要的也是同一口井。'],
      ['lian', '少掌櫃，他們是不是要拆我們的地窖？'],
      ['player', '（一邊要封，一邊要開，價錢都開好了。守井的人怎麼想，倒沒有人問。）'],
      ['player', '（今天打烊以後，白衣和紅衣的那兩位，八成又會來。）'],   // v155：原本寫「傍晚的時候，兩位客人又各自出現在大堂兩頭」，早上演完又回到白天；他們晚上的卡片（wei2、yin2）照舊
    ].filter(l => (l[0] !== 'mo' && l[0] !== 'lian') || Here202.in(l[0])), now: () => Story.set('sxOffer') },
  // —— 天門將開 ——
  { id: 'st_start', day: SD(5, 8), eve: true,   // v155：夜裡爬上屋頂，打烊後演
    lines: () => [
      ['narr', `${G.day === SD(5, 8) ? '五月初八，' : ''}夜裡很悶熱。你爬上屋頂去收晾著的桌布，收到一半，抬頭看見一樣東西，手就停住了。`],
      ['narr', '正上方的夜空裡有一道很細的線，淡金色，跟瓷碗磕出來的裂紋一個樣。星星走到那裡會抖一下。'],
      ...(Here202.in('xuan') ? [['xuan', '少掌櫃也看見了？貧道已經盯著它看了三個晚上了！'], ['xuan', '師父的書上畫過這個東西，叫「天門裂」！書上說它二十年開一次，開的時候……咳，後面的書頁叫蟲給蛀了，看不清楚。']]
        : Here202.in('mo') ? [['mo', '掌櫃也看見了？在下還以為是自己眼花。'], ['mo', '古書上叫它「天門裂」，二十年才出現一次。至於打開以後會怎麼樣，在下得去翻一翻縣志。']]
          : [['player', '（那是什麼？昨天還沒有的。）']]),
      ['narr', '就這麼一會兒工夫，那道線看著又長了一點。它的正下方不偏不倚，就是雲來客棧的屋脊。'],
      ...(Here202.in('miao') && Story.f('svStart') ? [['miao', '少掌櫃，地底下的仙脈本來就漏得好急，這幾天還一直往上跑。'], ['miao', '我本來想不通它要跑去哪裡。現在知道了，是那道線在上面拉它呀！']] : []),
      ['player', '（為什麼偏偏是我們家的屋頂……）'],
      ['narr', '遠處的山裡，不知是什麼東西，朝著那道光長長地叫了一聲。'],
    ], now: () => { Story.set('stStart'); } },
  { id: 'st_record', day: SD(9, 8), cond: () => !!Story.f('stStart'),
    lines: () => [
      ['narr', '九月初八。入秋以後，那道裂痕已經寬到白天也看得見。天上多了一彎月牙，掛在那裡，一整天都不動。'],
      ...(Here202.in('mo') ? [['mo', '掌櫃！縣衙庫房裡的舊縣志，在下借出來了。二十年前的那一卷在這裡，你翻到臘月那一頁看看！'], ['mo', '「是年臘月初八，天門開在桃溪的上空。井水往天上流，仙脈暴走，一連三天沒有白晝，十個人裡有四個人病倒。仙盟與玄冥宗的人都來了。」']]
        : Here202.in('ruyan') ? [['ruyan', '掌櫃的，我在舊書攤上淘到一本二十年前的縣志殘卷。翻到臘月那一頁，聽我念這一段：'], ['ruyan', '「是年臘月初八，天門開在桃溪的上空。井水往天上流，仙脈暴走，一連三天沒有白晝，十個人裡有四個人病倒。仙盟與玄冥宗的人都來了。」']]
          : [['narr', '一位老茶客把一本發黃的縣志殘卷留在了桌上，是二十年前的那一卷。你翻到臘月那一頁，有人拿指甲在上面劃了一道。'], ['narr', '「是年臘月初八，天門開在桃溪的上空。井水往天上流，仙脈暴走，一連三天沒有白晝，十個人裡有四個人病倒。仙盟與玄冥宗的人都來了。」']]),
      ['narr', '後面還有一行小字，墨色跟前面不一樣，是後來才補上去的。'],
      ['narr', '「那天夜裡有一個人站在井上。天上下來的人問了他三次，他三次都說不去，天門就合起來了。」'],
      ['narr', '「天門合起來以後，他跟兩家的人說好：等天門下一次打開，再來決定這口井。」'],
      ...(Story.f('sgTruth') ? [['player', '（站在井上的那個人，是我爹。那一年我還不會走路。）']] : []),   // v202：八月初二已經讀過信的夾層
      ['player', '（下一次天門打開……二十年之約，是照著天門算的。）'],
      // v139：看過水晶裡那條往上流的河，這裡會對上
      Story.f('stSky') ? ['player', '（我在水晶裡看到的那條河，二十年前真的往天上流了三天。）'] : null,
      Story.f('sgStele') ? ['player', '（界碑上寫的期滿那天，也是臘月初八。天門就在那一天打開。）'] : ['narr', '從縣志上的那個臘月初八算起，到今年臘月初八，剛好滿二十年。離現在不到三個月。'],
    ].filter(Boolean), now: () => { Story.set('stRecord'); Story.set('stRecordDay', G.day); } },   // v138：接引使隔天以後才來
  // —— 四線匯流 ——
  { id: 'saga_finale', day: SAGA_FINALE,
    lines: () => Saga.finaleLines(), now: () => {} },
  // —— 二周目起：似曾相識 ——
  // v139：上一輪「今天給不了答案」（wait）的沒有回音
  // 2026-12-26：字條寫「昨晚第一次見到掌櫃」，過了三月初五就不演了。Saga.prev() 到臘月初八會換成這一輪的抉擇，
  //   以前上一輪是 wait 的人，臘月初九才收到這一份
  { id: 'saga_echo', day: SD(3, 3), until: SD(3, 5), cond: () => Saga.ng() && !Story.f('sxChoice') && ['xian', 'mo', 'ren'].includes(Saga.prev()) && !!Story.f('sxStart'),
    lines: () => {
      const k = Saga.prev();
      return k === 'xian' ? [['narr', '清早開門，門檻上放著一小罐茶葉，罐底壓著一張字條，沒有署名。'], ['narr', '「昨晚第一次見到掌櫃，總覺得在哪裡見過，還欠了貴店一杯茶。冒昧送來，請收下。」'], ['narr', '（獲得茶葉 ×6、回春丹 ×1）']]
        : k === 'mo' ? [['narr', '清早開門，門檻上放著一隻布老虎，針腳歪歪扭扭的，肚子裡塞著一小包東西。'], ['narr', '「昨晚第一次見到掌櫃，總覺得以前託你保管過什麼東西。想不起來。先放在你這裡。」'], ['narr', `（獲得 魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(60) : 60}、辣椒 ×6）`]]
          : [['narr', '清早開門，門檻上並排放著兩樣東西，一罐茶葉和一隻布老虎。'], ['narr', '兩張字條一白一紅，寫的卻是同一句話：「昨晚第一次見面，卻想起了一碗陽春麵。」'], ['narr', `（獲得茶葉 ×6、魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(60) : 60}、回春丹 ×1）`]];
    }, now: () => {
      const k = Saga.prev();
      if (k !== 'mo') { G.stock.tea = (G.stock.tea || 0) + 6; G.potions.pill = (G.potions.pill || 0) + 1; }
      if (k !== 'xian') { if (typeof Soul !== 'undefined') Soul.give(60); else G.po = (G.po || 0) + 60; if (k === 'mo') G.stock.chili = (G.stock.chili || 0) + 6; }
      Saga.add(k === 'xian' ? 'sxTX' : k === 'mo' ? 'sxTM' : 'sxTX'); if (k === 'ren') Saga.add('sxTM');
    } },
);

// ---------- 夜探事件 ----------
Object.assign(EX_EVENTS, {
  sg_stele: { hunt: true, floors: ['river'], flag: 'sgCellar', noflag: 'sgStele', weight: 40, make: (x) => ({
    title: '溪畔的界碑', text: '月光下，溪邊的蘆葦叢裡露出半截青石。撥開一看，是一塊齊腰高的石碑，三面都有字，三個人的筆跡。',
    choices: [
      { text: '把三面的字都讀完', fn: () => { x.flag('sgStele', true); x.exp(20);
        return '正面的字是用手指刻的：「雲來之約，以二十年為期。期滿之日我若沒有回來，這口井交給誰，由當時守著客棧的掌櫃決定。」左面的字橫平豎直，刀裁的一樣：「太清仙盟　同意」。右面的字很潦草：「玄冥宗　就信{你}這一回」。碑腳還有一行小字，是立約的日期。從那天算起，期滿正好是今年臘月初八。（經驗 +20）'; } },
    ] }) },
  // 2026-12-17 作者決定：塞子（地火鎮脈釘）只有在熔岩石魔待的地方看得到，所以裂隙改成打倒熔岩石魔以後才會遇到；
  //   裂縫裡漏出來的是以前漏掉、還卡在石頭裡的氣，不再從裂縫看見塞子。仙脈暴走做完或主線結局演過以後就不再出現。
  sv_crack: { hunt: true, floors: ['q2', 'q3'], flag: 'svStart', noflag: 'svCrack', weight: 40, cond: () => Story.boss('lavagolem') && !Story.f('svVein') && !Story.f('sagaFinale'), make: (x) => ({
    title: '地脈的裂隙', text: '坑道的岩壁上裂了一道縫，有一人高，裡頭透出淡青色的光，跟熔岩深淵那根石柱腳下冒出來的氣一模一樣。走近一點，兩條腿都沒那麼沉了。',
    choices: [
      { text: '湊近往裂縫深處看', fn: () => { x.flag('svCrack', true); x.stamina(15); x.exp(20);
        return '裂縫一路往下，看不到底。青光從底下滲上來，越往下越淡。地火那根石柱插回去以後，底下不再往上冒了。這些是以前漏出來的氣，卡在石頭縫裡出不去。（全隊體力 +15、經驗 +20）'; } },
      { text: '用石塊把裂縫堵上', fn: () => { x.flag('svCrack', true); x.stone(4);
        return '你們把裂縫旁邊鬆掉的石塊撬下來，一塊一塊塞進去，青光暗了下去。氣散不出去，大概會慢慢滲回地底。多出來幾塊好石頭，順手帶回客棧。（石材 +4）'; } },
    ] }) },
  // v139：斷劍在陰森幽林、殘旗在墓園深處，分開找。七月初六刀光以後就都找不到了（任務卡上打叉）
  //   交給衛清商：仙盟 +1、玄冥宗 −1；交給殷照夜：玄冥宗 +1、仙盟 −1；不去動它：不加不減。sxSword／sxBanner 記交給誰（第二次夜談照這個說）
  sx_sword: { hunt: true, floors: ['g2'], flag: 'sxXian1', noflag: 'sxSword', weight: 40, cond: (x) => Saga.relicOpen(x), make: (x) => ({
    title: '林子裡的斷劍', text: '林子深處有一片空地，寸草不生，土是焦黑的，地上插著半截斷劍。劍格上刻著太清仙盟的雲紋，劍刃上的血槽卻是用來放血的，那是玄冥宗的手法。血槽裡的血早就乾成了黑色。',
    choices: [
      { text: '把斷劍帶回去，交給衛清商', fn: () => Saga.relicPick(x, 'sxSword', 'wei',
        '你用布把斷劍包好帶走。玄冥宗的人拿人血餵仙脈，這把劍就是證據。仙盟的人一定會想看。', 1, -1) },
      { text: '把斷劍帶回去，交給殷照夜', fn: () => Saga.relicPick(x, 'sxSword', 'yin',
        '你用布把斷劍包好帶走。玄冥宗自己人留下的東西，該讓玄冥宗的人自己來看。', -1, 1) },
      { text: '不去驚動，默默記下位置', fn: () => Saga.relicPick(x, 'sxSword', 'keep',
        '你們沒有動它，只把劍格上的雲紋和血槽的形狀記了下來。') },
    ] }) },
  sx_banner: { hunt: true, floors: ['g3'], flag: 'sxXian1', noflag: 'sxBanner', weight: 40, cond: (x) => Saga.relicOpen(x), make: (x) => ({
    title: '墓園深處的殘旗', text: '墓園深處有一排燒過的舊墳，墳頭的土到現在還是黑的。最後一座墳前壓著一面太清仙盟的旗，燒得只剩一角。旗上還認得出幾個字：「……桃溪西村七十三口，為了斷妖物的路，燒掉。」',
    choices: [
      { text: '把殘旗帶回去，交給殷照夜', fn: () => Saga.relicPick(x, 'sxBanner', 'yin',
        '你把殘旗小心捲起來帶走。仙盟燒掉了一整個村子，這面旗就是證據。玄冥宗的人一定會想看。', -1, 1) },
      { text: '把殘旗帶回去，交給衛清商', fn: () => Saga.relicPick(x, 'sxBanner', 'wei',
        '你把殘旗小心捲起來帶走。仙盟自己留下的東西，該讓仙盟的人自己來看。', 1, -1) },
      { text: '不去驚動，默默記下位置', fn: () => Saga.relicPick(x, 'sxBanner', 'keep',
        '你們沒有動它。旗子燒得只剩一角，「燒掉」那兩個字倒還清清楚楚。') },
    ] }) },
  // v139：九月初八讀到縣志以後就看不到了（任務卡上打叉）
  st_sky: { hunt: true, floors: ['q4', 'f3'], flag: 'stStart', noflag: 'stSky', weight: 40, cond: () => !Story.f('stRecord'), make: (x) => ({
    title: '映在裡面的天', text: '這裡每一塊會發光的石頭裡，都映著同一道淡金色的裂痕。抬頭一看，頭頂上只有岩壁和樹影。',
    choices: [
      { text: '盯著其中最大的一塊看', fn: () => { x.flag('stSky', true); x.exp(25);
        return '石頭裡的裂痕張開了。門的另一邊沒有仙宮，也沒有雲海，只有一條往上流的河，長得看不到頭。河水是淡青色的，跟地窖那口井裡的水一個顏色。往下看，河的源頭就在桃溪，越靠近裂痕，水流得越急。那道門一打開，整條仙脈都會被它往上拉。（經驗 +25）'; } },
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
      E.true.lines = () => [['uncle', '井還在，燈還亮著，六根釘子都插緊了，你爹的話你也聽到了……你這一年做的事，頂得過我一輩子。'], ['uncle', '「客似雲來」這塊匾額，往後可算名副其實啦。'],
      ['uncle', '光靠這間客棧，本來壓不住那口井。你爹把自己的靈脈留在源頭鎮著，這邊有你，還有天天上門的客人。兩頭一起壓，它就鬧不起來了，你也不用把自己綁在井邊。'],
      ['player', '那明年換我出一趟遠門，客棧給你顧？'],
      ['uncle', '啥？叔父才剛回來，椅子都還沒坐熱呢！'],
      ['lian', '少掌櫃要出門的話，灶房就交給阿蓮吧。爺爺的事有了交代，阿蓮可以好好做菜了。'],
      ['xuan', '荒山上聽不到哭聲了，貧道夜裡不用再上山。少掌櫃出門的時候，晚上的門就由貧道來守！'],
      ['jiu', '呵，小掌櫃只管去。青丘的舊帳了結了，奴家哪裡也不用去，正好留下來替你盯著雲伯。'], ['narr', '那天晚上叔父喝多了，扶著梯子晃了三晃，硬是要爬上去再把匾額擦一遍。']]; }
    if (E.three) { E.three.name = '守井一生'; E.three.icon = '◎'; E.three.desc = '井由你自己的靈脈壓著，一輩子離不開這間客棧。'; E.three.hint = '仙脈穩住了，卻還沒喚醒老匾額的護陣，臘月初八仍決定自己守住這口井'; E.three.cond = () => Saga.route().kind === 'well';
      E.three.lines = () => [['uncle', '六根釘子都插緊了，仙盟跟玄冥宗那邊，你也硬是扛了下來。可我在鎮口瞧了又瞧，門上那塊老匾額，一點反應也沒有。'], ['uncle', '店裡的人氣還不夠，喚不醒老匾額裡的護陣。那口井現在全靠你自己的靈脈死死壓著。'], ['uncle', '你爹剛接手的那幾年也是這樣，一步都不敢離開這間店。後來他想通了一個辦法。我沒學會，也沒法子教你。'],
      ['player', '昨天我想走到溪邊去看界碑。才走出鎮口，井水就漲了起來，只好折回來。'],
      ['uncle', '那個辦法，你爹本來可以親口告訴你的。只要這間店夠熱鬧，老匾額一顯靈，他留下的話就能傳到你耳朵裡。'],
      ['player', '那我就留在店裡守著這口井。這間店早晚會熱鬧起來的。'],
      ['uncle', '……你爹當年也是這樣跟我說的。'], ['narr', '叔父拿袖口去抹那塊舊招牌，抹了兩遍，沒有再開口。'],
      ['narr', '往後許多年，桃溪鎮的人說起雲來客棧的掌櫃，大概都會添上一句：從來不出遠門。'],
      ['narr', '有客人說起外面的見聞，掌櫃大概會聽得忘了手上的活。被問到自己想不想出去看看，八成只是笑一笑，轉身去替客人添茶。']]; }
    if (E.partial) { E.partial.hint = '四條主線沒有全部完成'; E.partial.cond = (c) => c.done < SAGA_IDS.length; }
    const extra = [
      { id: 'sx_xian', cat: 'main', name: '太清封脈', icon: '☁', desc: '井封了。桃溪往後大概會很平安，也會很尋常。', hint: '臘月初八，站在仙盟那一邊',
        cond: () => G.dungeon.flags.sxChoice === 'xian',
        lines: () => [['narr', '臘月初十的雪夜，地窖裡那口井再也沒有傳來過一點水聲。鎮上的老人喝了今天的井水，都說沒有以前甜了。'], ['narr', '不過這幾天夜裡，山裡頭一隻妖物也沒有下來。傍晚時分，孩子們居然敢跑到溪邊去玩了。'],
          ['wei', '掌櫃，給我一杯茶。'], ['player', '衛仙長怎麼又回來了？'], ['wei', '盟裡怕這道封印往後出什麼變故，要我下山巡視十年。我選了桃溪。'],
          ['player', '這間店開著一天，我就替你留一壺熱茶。'], ['narr', '他坐在靠窗的老位子上。窗外在下雪。'],
          ['narr', '等明年開春，田裡的秧苗大概會比往年矮上一截。過沒幾年，沒事就愛往桃溪走的客人，恐怕也會一天比一天少。']] },
      { id: 'sx_mo', cat: 'main', name: '玄冥開脈', icon: '🔥', desc: '井開了。歸墟有了水聲，桃溪多了要守的門。', hint: '臘月初八，站在玄冥宗那一邊',
        cond: () => G.dungeon.flags.sxChoice === 'mo',
        lines: () => [['narr', '臘月初十的雪夜，後院的冬菜才兩天沒看，竟然又竄高了一截。鎮外的深山裡，入夜以後總有東西在低低地叫。'], ['narr', '雲來客棧的門口新掛了兩盞紅燈籠，是玄冥宗留下來的人掛的。據說燈只要亮著，山裡的妖物就不敢靠近。'],
          ['yin', '掌櫃，給我一壺酒。今天不要最烈的。'], ['player', '妳弟弟那邊，有消息了嗎？'], ['yin', '……歸墟傳信來，說那邊的井裡有靈氣了。大夫說，我弟弟今年冬天撐得過去。'], ['narr', '她把那隻布老虎放在桌上，推到你的面前：「替我收著。等他長得比櫃檯還高，我帶他來吃麵。」'],
          ['narr', '你收下了布老虎，心裡擔憂的事沒有告訴她。往後，晚上敢出門的客人大概會越來越少。沒有人知道這間店還能撐多久。']] },
      { id: 'sx_ren', cat: 'main', name: '雲來續約', icon: '🏮', desc: '誰也沒幫。約又續了二十年，由你接下父親的位置。', hint: '臘月初八，走出第三條路（仙脈要穩住，老匾額的護陣也要喚醒）',
        cond: () => G.dungeon.flags.sxChoice === 'ren' && Saga.route().kind === 'good',
        lines: () => [['narr', '臘月初九一早，你拿著菜刀蹲在溪邊，在界碑的第四面一筆一筆刻下了新字，歪歪扭扭的。'], ['narr', '「雲來之約，再續二十年。燈不滅，門不關，誰先動手誰洗碗。」'],
          ['wei', '最後那一句傳回盟裡，長老恐怕要看三遍，還會問我是不是抄錯了。'], ['yin', '我們宗主倒是一定會喜歡，搞不好還要讓人刻在山門上。'], ['narr', '今晚大堂裡，穿白衣的和穿紅衣的依然一個坐在最東邊，一個坐在最西邊。'],
          ['narr', '往後每個月初八，他們大概都會照這樣上門吃麵。說不定過沒幾年，東邊的桌子往西挪一尺，西邊的桌子往東挪一尺。再過二十年，也許就坐到同一張桌上了。']] },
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
