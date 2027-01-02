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
    qing: [['qing', '等、等一下！你先別問啦！等我想好要怎麼說，就會去找你。']],
    mo: [['mo', '掌櫃的，有件事在下還沒有想清楚，現在說出來，只怕講得顛三倒四。請再等在下一兩天。']],
    miao: [['miao', '吶，再等一下下。我想先跟老桃樹說說話，想好了再告訴你。']],
    shan: [['shan', '小掌櫃，俺心裡有件事還沒理清楚。你再等俺一兩天，好不好？']],
    jiu: [['jiu', '急什麼呀，小掌櫃。奴家的妝都還沒畫好，話怎麼說得漂亮？過一陣子再來找奴家。']],
    tie: [['tie', '少掌櫃你先別問！我現在腦子很亂，讓我在爐子前面蹲一個晚上，想通了就跟你說。']],
    xuan: [['xuan', '少掌櫃別急。貧道現在心裡不靜，得先打坐一個晚上。等貧道想通了，自然會跟你說。']],
    jinling: [['jinling', '催什麼催！本小姐……本小姐還沒決定要不要講。過兩天再來問！']],
    shenyan: [['shenyan', '有件事，我得自己先從頭想一遍。想清楚了再跟你說。']],
    ruyan: [['ruyan', '少掌櫃別急嘛。這一段我自己都還沒有準備好，要是講到一半卡住，那多難看。再給我一點時間。']],
    aishan: [['aishan', '少掌櫃，這話我在肚子裡翻來翻去，還沒想好要怎麼說！再等我一兩天！']],
    baizhi: [['baizhi', '別急。我還沒想好從哪裡講。過兩天再來找我。']],
    moyu: [['moyu', '……再等等。要怎麼說，我還沒有想好。']],
    aniu: [['aniu', '少掌櫃，俺、俺還得再想想該怎麼開口……你再等俺一下下！']],
    sunpo: [['sunpo', '哎喲，別催嘍。婆婆年紀大了，做什麼都慢，你再讓婆婆準備一下。']],
    hongxiao: [['hongxiao', '急什麼？姑奶奶今天不想講。哪天想講了，自然會叫你。']],
    xiaoqi: [['xiaoqi', '嘿嘿，少掌櫃別急嘛！我肚子裡的話太多了，要先排個隊，過兩天再跟你說！']],
    qiushui: [['qiushui', '……我還沒想好要怎麼說。過兩天等我想好了，再跟你說。']],
    laohuai: [['laohuai', '急不得，急不得。這事老頭子還在想要怎麼開口，再等一等，再等一等。']],
    xiefu: [['xiefu', '少掌櫃。謝夫還在準備下一件事，進度尚未完成。請再稍候。']],
    lubu: [['lubu', '少掌櫃，吾還沒想好。等吾想清楚了，再跟汝說。']],
    haire: [['haire', '我還得先翻一翻名冊，把該想的事情想清楚。再等我一兩天吧。']],
    mohui: [['mohui', '……再等一等。有些話，我得先對著自己照一照，才說得出口。']],
    tiangu: [['tiangu', '少掌櫃，先不要問嘛。話到嘴邊又不見了，我再想想。等我一兩天喔！']],
    hailao: [['hailao', '催什麼催！老子還沒想好要怎麼說。過兩天，過兩天再說！']],
    zhongwan: [['zhongwan', '讓我再數一數日子。數好了我就告訴你。']],
    guqu: [['guqu', '我的弦還沒調好，要說的話也還沒想好。請再等我兩天。']],
    huiming: [['huiming', '施主有心了。貧僧還得再想一想，過兩天再說吧。']],
    xueshou: [['xueshou', '本座的意思是，本座還在想。想好了本座自己會去找你。']],
  },
  // 這一步要備料、而且料已經齊了的時候改說這一句（沒有寫的人照上面那一句）
  PREP_ITEM: {
    lian: [['lian', '少掌櫃，東西都齊了呀，謝謝你。可是阿蓮心裡還有點慌……讓阿蓮再想個一兩天，好不好？']],
    mo: [['mo', '東西都準備好了？多謝掌櫃的。只是在下還不知道該怎麼開口，請讓在下再想一兩天。']],
    shan: [['shan', '小掌櫃，東西俺都看到了。先放著吧，俺心裡還沒準備好，過一兩天再動手，好不好？']],
    tie: [['tie', '少掌櫃，石材夠了！可是爐子還沒燒熱，再等我一兩天，馬上就能開工！']],
    jinling: [['jinling', '東西準備好了又怎樣？本小姐今天沒有心情。過兩天再來問！']],
    shenyan: [['shenyan', '東西都備齊了？多謝。先放著吧，過兩天等我忙完，你再來找我。']],
    aishan: [['aishan', '少掌櫃，料都齊了！可是好饢要先醒麵，急不得的。再等我一兩天吧！']],
    baizhi: [['baizhi', '東西都齊了？好，先放著。我把方子再看一遍，過兩天再來找我。']],
    moyu: [['moyu', '……東西夠了。過兩天，你再來找我。']],
    aniu: [['aniu', '少掌櫃，東西都有了！可是俺、俺得先練習一下怎麼講……你再等俺一下下！']],
    sunpo: [['sunpo', '東西都準備好啦？哎喲，你這孩子比婆婆還急。先放著，過兩天婆婆再叫你。']],
    qiushui: [['qiushui', '謝謝。東西先放在我這裡，過兩天再用。']],
    lubu: [['lubu', '東西都齊了？好！先擺著，等吾把話想好了再叫汝來。']],
    haire: [['haire', '謝謝你，東西都齊了。我想挑一個安靜的晚上，再等我一兩天吧。']],
    tiangu: [['tiangu', '少掌櫃，料都齊了，可是熬糖水不能急嘛。你再等我一兩天喔。']],
    hailao: [['hailao', '材料都湊齊啦？別催別催，出海以前也要先看天色。過兩天就動手！']],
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
  ready(id) { return MateQuest.stepOK(id) && MateQuest.gapOK(id) && State.available(id) && !Grief245.on(id) && !MateQuest.missing(id).length; },   // v245：剛經過難過的事先等兩天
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
    return (!R.family && !!R.ask) || !!R.both;
  },
  // 今晚找他閒聊會發生的特別事件（沒有就回傳 null）：'qing' 蘇嵐的去留｜'teach' 傳授劍訣｜'confess' 告白｜'quest' 專屬支線｜'bond' 羈絆事件｜'heart' 心意事件
  mark(id) {
    const c = G && G.companions[id];
    if (!c || id === 'player' || !State.available(id)) return null;
    // 作者 2026-12-27（「青苗的專屬任務跟槐伯聊天時，沒有冒出閒聊符號」）：別人的支線要來問這個人的，今晚一聊就演那一場（story-02 的 MQTask.askOf）
    if (MQTask.askOf(id)) return 'ask';
    if (Grief245.on(id)) return null;   // v245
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
  // 今晚一聊就會定下關係的（告白、結義……），是哪一種；先嚥回去一次的那一晚不算，還是掛星
  relOf(id, m = MateQuest.mark(id)) { return m === 'confess' || (m === 'heart' && !MateQuest.holdNow(id)) ? Story.heartKind(id, m === 'confess') : null; },
  tip: (m, rel) => (rel ? `今晚有話想對你說・${rel}` : MateQuest.MARK_TIP[m] || ''),
  MARK_TIP: { ask: '有事想問問對方', qing: '今晚，蘇嵐好像有心事', teach: '今晚有話想對你說', confess: '今晚有話想對你說', quest: '今晚有心事想說', bond: '今晚會有特別的事', heart: '今晚有話想對你說' },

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
    if (typeof s.now === 'function') s.now();   // v243：這一步走完要記的事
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
      if (typeof Fanfare !== 'undefined' && Fanfare.show) Fanfare.show({ kind: 'quest', title: '專屬支線完成', name: q.title, sub: `${State.name(id)}・${COMPANIONS[id].title}`, desc: `夥伴卡上多了「身世」可以讀${MateQuest.romantic(id) || (G.mqHold && G.mqHold[id]) ? '；之前沒有說出口的話，現在可以說了' : ''}。`, who: id, icon: '✦' }, fin);
      else { if (typeof Note42 !== 'undefined') Note42.mateDone(id, q.title); else UI.toast(`✦ ${State.name(id)}的專屬支線「${q.title}」完成！夥伴卡上多了「身世」`, 'good'); fin(); }
    });
  },
  holdLines(id) {
    const q = MATE_QUESTS[id], nm = State.name(id);
    const L = q && q.hold ? q.hold.map(l => [...l]) : [['narr', `${nm}看著你，好像有話想跟你說。`], ['narr', '可是話到了嘴邊，又嚥了回去。']];
    L.push(['narr', `（走完${nm}的專屬支線以後，再找對方聊聊。）`]);
    return L;
  },
  // 蘇嵐傳授蘇嵐劍訣（v52：實際播的是 story.json 的 nz-4-9，見 v52bell.js；這裡保留舊句子當備用）
  teachLines() {
    return [
      ['narr', '夜深了，後院還有破風聲。蘇嵐收了劍，朝你招招手。'],
      ['qing', '{P}，過來。把這根竹枝拿好。'],
      ['qing', '青嵐劍訣是師門的，不能外傳。可是這一招是我自己想出來的，我想教誰就教誰！'],
      ['qing', '看好了，肩膀要放鬆，手腕要靈活，劍尖要跟著呼吸走。一、二、刺！'],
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
    UI.modal(`<div class="mq-story"><img class="pt" src="${portraitURL(LOOKS[id], 6)}" alt=""><h2>${U.esc(State.name(id))}的身世</h2><div class="mq-sub">${U.esc(COMPANIONS[id].title)}・「${U.esc(q.title)}」</div>${(q.backstory || []).map(p => `<p>${tx(p)}</p>`).join('')}${typeof After171 !== 'undefined' ? After171.storyHTML(id, tx) : ''}</div>`, [{ text: '關閉' }], { cls: 'mq-modal' });   // v171：後話做完，身世多一段（story-10 的 v171after）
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
      else if (m) { const rel = MateQuest.relOf(id0, m); el.insertAdjacentHTML('beforeend', Mark42.star(rel || 'gold')); el.title = MateQuest.tip(m, rel); }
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
    const pre = [['narr', R && R.family ? `${State.name(id)}叫住了你，說上次沒講完的話，今天想好好說。` : `${State.name(id)}叫住了你。這一次，沒有再把話嚥回去。`]];
    UI.dialog(pre.concat(hv.lines), () => {   // v241（作者 2026-12-31「告白不算重複劇情」）：告白每一輪都照常演，不包 Seen197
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
      // v243（作者 2026-12-31）：這一步演到天亮的（dawn：槐伯守樹、鐵兒打劍、墨羽陪安生、金鈴追字條），演完直接到隔天早上，體力照平常睡一晚算
      const dawn = m === 'quest' && !!(MateQuest.step(id) || {}).dawn;
      const back = () => (dawn ? Game.sleep() : UI.checkBond(id, () => UI.renderNight()));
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
// v245：專屬支線補到五步時新出場的人，樣子固定
const NPC245 = (() => { const n = (name, look) => ({ name, look }); return {
  guest: n('老先生', { skin: '#e8c4a0', hair: '#dcd8cc', style: ['topknot', 'beard'], cloth: '#5a6a80', clothS: '#42506a', acc: '#3a3a4a', accent: '#c8a868', pants: '#3a3a42', g: 'm', fig: { outfit: 'elder', bangs: 'part', eye: 'gentle', eyeCol: '#2a2018', trait: null } }),
  clerk: n('府城的書吏', { skin: '#f0d0b0', hair: '#2b2230', style: ['scholarcap', 'goatee'], cloth: '#6a7a8a', clothS: '#4c5a6a', acc: '#2a2a34', accent: '#b8a070', pants: '#34343c', g: 'm', fig: { outfit: 'scholar', bangs: 'part', eye: 'sharp', eyeCol: '#28303a', trait: 'book' } }),
  du: n('老杜', { skin: '#cf9a72', hair: '#a8a29a', style: ['topknot', 'mustache'], cloth: '#7a6648', clothS: '#5a4a34', acc: '#5a4a38', accent: '#a08858', pants: '#4a3c2c', g: 'm', fig: { outfit: 'short', bangs: 'neat', eye: 'gentle', eyeCol: '#2a2018', trait: 'towel' } }),
  bro: n('阿牛的二弟', { skin: '#dca67c', hair: '#2b2230', style: ['short'], cloth: '#8a9aa8', clothS: '#687888', acc: '#4a5a6a', accent: '#d8c8a0', pants: '#4a4438', g: 'm', fig: { outfit: 'kid', bangs: 'spiky', eye: 'bright', eyeCol: '#2a1810', trait: 'book' } }),
  gu: n('顧家的孫女', { skin: '#f6d6ba', hair: '#3b2a22', style: ['ponytail'], cloth: '#8aa882', clothS: '#688664', acc: '#c8a868', accent: '#f0e4c0', pants: '#4a5a44', g: 'f', fig: { outfit: 'short', bangs: 'soft', eye: 'bright', eyeCol: '#3a281c', trait: 'bundle' } }),
  xu: n('老徐', { skin: '#dcae88', hair: '#b8b4ac', style: ['topknot', 'goatee'], cloth: '#6a4a5a', clothS: '#4e3442', acc: '#3a2a34', accent: '#d8b060', pants: '#3a2e34', g: 'm', fig: { outfit: 'elder', bangs: 'part', eye: 'smile', eyeCol: '#2a2018', trait: null } }),
  boat: n('船家', { skin: '#c88a62', hair: '#3a3028', style: ['hat', 'beard'], cloth: '#5a7080', clothS: '#42545f', acc: '#b89858', accent: '#d8c8a0', pants: '#3a3a34', g: 'm', fig: { outfit: 'short', bangs: 'neat', eye: 'smile', eyeCol: '#2a2018', trait: 'towel' } }),
  down: n('下游的少年', { skin: '#dca67c', hair: '#33281f', style: ['short', 'headband'], cloth: '#6a9a98', clothS: '#4c7674', acc: '#e0c070', accent: '#e8dcc0', pants: '#4a4a3c', g: 'm', fig: { outfit: 'kid', bangs: 'spiky', eye: 'bright', eyeCol: '#2a1810', trait: null } }),
  orchard: n('挑樹的果農', { skin: '#cc946a', hair: '#3a3028', style: ['kerchief', 'mustache'], cloth: '#7a8a52', clothS: '#5a683a', acc: '#c8a868', accent: '#e0d0a0', pants: '#4a4030', g: 'm', fig: { outfit: 'short', bangs: 'neat', eye: 'gentle', eyeCol: '#2a2018', trait: 'towel' } }),
}; })();
const SUNPO_TEA = ['shan', 'lian', 'jiu', 'jinling', 'laohuai', 'miao'];   // 圍著桌子喝老茶的六個人

Object.assign(MATE_QUESTS, {
  // ---------- 阿蓮 ----------
  lian: {
    title: '缺了口的刀', teaser: '阿蓮的刀架上，有一把她從來不用的刀。',
    start: { aff: 40 },
    steps: [
      { hint: '刀架最裡面的那把舊刀', aff: 40,
        lines: [['narr', '收拾灶台的時候，你在刀架最裡面摸到一把舊菜刀。刀刃上缺了一塊，有指甲那麼大。'], ['lian', '啊！少、少掌櫃別碰那把——灶房裡別的刀，你要拿去削蘋果都可以，就這一把不行！'],
          ['lian', '……對不起，阿蓮剛才太急了。那是我爹的刀。家裡被抄的那天夜裡，灶房的柴門被人從外面鎖上了。爹就拿這把刀，往門上掛鎖的地方一直劈，劈開以後，把刀塞到我手裡，就把我從那扇門推了出去。'],
          ['lian', '這個缺口就是那時候崩出來的。爹說：「刀壞了還可以磨，人要是散了，就找不回來了。快跑，不要回頭。」'], ['lian', '我就真的沒有回頭，一次都沒有。後來我常常想，要是那時候回頭看爹一眼就好了。所以這把刀我不敢用，也不敢拿去磨。'],
          ['player', '那就先放著吧。刀架最裡面那一格留給它，我去跟大家說，誰都不准動。']],
        reward: { aff: 3 } },
      { hint: '她想再試一次那道「千絲豆腐」', aff: 55, need: { item: { tofu: 4 } },
        lines: [['narr', '你準備好了四塊豆腐，今晚算你請客。阿蓮負責切豆腐，你負責燒湯。'], ['lian', '林家的孩子都要先學切這個。一塊嫩豆腐要切成一千根細絲，放進水裡，一根都不能斷。切成了，大人才准我們碰灶台。'],
          ['lian', '我從七歲開始切，一直切到家裡散掉的那一年，爹一次都沒有點過頭。'], ['narr', '第一塊豆腐切斷了，第二塊切得有粗有細。第三塊才切到一半，她的手就開始發抖，只好先停下來。'],
          ['player', '還有一塊。妳慢慢切，我替妳扶著砧板。'], ['narr', '第四塊豆腐放進水裡，一根一根散開，像一朵白色的菊花。只有最外面那一圈，斷了三根。'], ['lian', '……還是斷了三根。爹，阿蓮就差三根了。'], ['narr', '她捧著湯碗笑了出來，笑著笑著，又拿袖子去擦眼睛。'], ['narr', '她把湯喝得一滴不剩，連斷掉的豆腐絲都撈起來吃了。']],
        reward: { attr: ['cook', 2], aff: 3 } },
      // v245（作者 2027-01-01「只有 3 跟 4 步的專屬支線至少 5 步」）：她第一次跟客人說自己姓林。金鈴四月就問過、六月案子翻過來，中間那幾句跟著換
      { hint: '一位南邊來的客人，問灶房的師傅貴姓', aff: 62,
        get lines() {
          const f = (k) => typeof Story !== 'undefined' && typeof G !== 'undefined' && !!G && !!Story.f(k);
          const why = f('m1Trial')
            ? [['lian', '案子都翻過來了，我知道不會再有人來鎖門了。可是他一問，我這張嘴自己就要說「我忘了」。說了十二年，它只會這一句呀。']]
            : [['lian', `${f('m1Duel') ? '金鈴問我的那一次，我在生氣，一生氣就說出來了。他這樣好好地問，我反而說不出口。' : ''}這十二年，別人一問我姓什麼，我就說我忘了。有一回那家飯鋪的老闆一直問，我連工錢都沒領，當天晚上就走了。`],
              ['lian', '我要是說了，今天晚上就別想睡了。會一直爬起來看，門有沒有被人從外面鎖上。']];
          return [['narr', '一位南邊來的老客人點了一碟家常豆腐，吃了兩口就放下筷子，夾起一塊，對著燈看。'],
            [NPC245.guest, '四面一樣平，一個角都沒有碎。掌櫃的，切豆腐的這位師傅，貴姓？'],
            ['narr', '灶房裡的切菜聲停了。你走進去，豆腐切到一半，人不見了。灶台後面露出一把蔥，蔥底下是阿蓮。'],
            ['player', '外面就他一個人，手上只有一雙筷子。妳好歹還有一把蔥。']]
            .concat(why, [['player', '那我出去跟他說，我們師傅姓豆。'],
              ['lian', '豆什麼？'],
              ['player', '豆腐。'],
              ['narr', '那把蔥抖了兩下。阿蓮從蔥後面探出頭來。'],
              ['lian', '他還在看那塊豆腐嗎？'],
              ['player', '還在看。正面看完看反面。'],
              ['lian', '我爹也是那樣，拿起來對著燈看。看完不說好，也不說壞，把碟子往回一推，就是叫我再切一塊。'],
              ['narr', '大堂那邊「喀」的一聲，有人把碟子在桌上推了一下。阿蓮站起來就去拿刀。'],
              [NPC245.guest, '掌櫃的，這個再來一碟！'],
              ['narr', '她切好一碟，沒有喊人，自己端著走了出去。'],
              ['lian', '老先生，豆腐是我切的。我、我姓林。'],
              [NPC245.guest, '林？京城的那個林家？'],
              ['narr', '阿蓮退了半步，眼睛先找到了灶房的後門。'],
              [NPC245.guest, '好，好啊！三十年前我在京城吃過一回林家的席，回家跟老伴說，人家一塊豆腐切成一千根絲。她說我吹牛，一說就說了三十年！'],
              [NPC245.guest, '姑娘，妳老實跟我說，到底有沒有一千根？'],
              ['lian', '有。……我上回切，斷了三根。'],
              [NPC245.guest, '那就是九百九十七根！我明天回南邊去，就這樣跟她說。是桃溪一位姓林的姑娘切的，我可以這樣說吧？'],
              ['narr', '阿蓮這才想起手上還端著那碟豆腐，把它放到桌上。'],
              ['lian', '可以。就說林家的阿蓮在這裡，每天都開火。'],
              ['narr', '老先生把兩碟豆腐都吃完了，付了錢才走。阿蓮站在櫃檯旁邊，還在看大門。'],
              ['player', '人都走遠了，妳在看什麼？'],
              ['lian', '門開著耶。'],
              ['player', '還沒打烊，當然開著。'],
              ['lian', '……嗯。那我去切蔥了。']]);
        },
        reward: { aff: 3, attr: ['charm', 2] } },
      { hint: '一個從南邊寄來的包袱', aff: 70,
        lines: [['narr', '趕車的把一個舊包袱往櫃檯上一擱，說這是南邊一位姓許的老婆婆託他帶來的。老婆婆打聽了三年，才打聽到阿蓮在這裡。'],
          [NPCQ('趕車的人'), '她說村裡有位老先生從桃溪回去，逢人就說自己沒有吹牛，一塊豆腐九百九十七根，切的那位姑娘姓林。她一聽到，當天晚上就把包袱打好了。'], ['lian', '許婆？是許婆！以前在我家灶房燒火的許婆！'],
          ['narr', '包袱裡是一塊磨刀石，中間已經磨凹了，底下壓著一張字條，字寫得東倒西歪。'], ['lian', '「老爺被帶走以前交代過我，小姐要是還在拿刀，就把這塊石頭交給她。老爺還說，刀缺了口不要緊，只要人好好的就好。」'],
          ['lian', '……自己都要被抓走了，爹還在惦記我的刀。他以前明明一次都沒有誇過我。'], ['narr', '灶裡的火已經熄了。阿蓮抱著那塊磨刀石，一個人在灶房的小凳子上坐到半夜。']],
        reward: { aff: 4, rep: 30 } },
      { hint: '那把刀該磨一磨了', aff: 80, need: { item: { tofu: 2 } },
        lines: [['narr', '打烊以後，後院傳來沙、沙、沙的聲音。阿蓮蹲在井邊，把那把缺了口的刀按在舊磨刀石上，推過去，再拉回來。'],
          ['player', '（我順著聲音走過來。井邊只點著一盞小燈，她磨得很專心，連我走近了都沒發現。）'],
          ['lian', '啊，少掌櫃。我吵到你了嗎？……我想今天晚上就把這把刀磨好。'],
          ['narr', '她往石頭上淋了一點水，又把刀貼上去。磨刀石中間凹了一塊，刀放下去剛剛好。'],
          ['lian', '中間凹下去的地方，是我爹磨出來的。小時候只要聽到這個聲音，我就知道天快亮了，該起來切豆腐了。'],
          ['lian', '以前都是他在磨刀，我就坐在旁邊打瞌睡。……現在換我磨了呀。'],
          ['lian', '少掌櫃你看，缺口太深了，磨不平。不過旁邊的毛刺都磨掉了，摸上去不會割手喔。'],
          ['player', '豆腐我已經準備好了。妳就用這把刀切，我來煮，這碗算我請妳的。'],
          ['narr', '她一刀一刀切下去，豆腐在清水裡散了開來。你們一起數了一遍，一千根，一根都沒有斷。'], ['lian', '爹，我切出來了。用的是{你}的刀。'], ['lian', '小時候{你}一次都沒有點過頭……這一次，總可以點頭了吧？'],
          ['narr', '羹煮好了。阿蓮喝了兩口，又給你舀了半碗。'],
          ['lian', '以後雲來客棧的主刀就是它了。缺口不補，我想留著，看到它就會想到爹。對了，下次我要是又切斷了，你不准拿今天來笑我。不然明天的紅燒肉就沒有你的份喔。'],
          ['narr', '阿蓮把許婆託人送來的字條摺了又摺，摺到不能再摺，縫進一只舊香囊，掛在腰帶上。'],   // v159：專屬道具改成字條香囊
          ['lian', '刀放在灶房，字條我帶在身上。這樣出門的時候，爹說的話也跟著我一起去呀。']],
        reward: { attr: ['cook', 4], aff: 5, rep: 60 } },
    ],
    backstory: [
      '阿蓮本姓林，林家三代都是御廚。十二年前，她爺爺承辦的一桌壽宴出了事，林家一夜之間被抄了家，族人也都散了。',
      '林家有個規矩，孩子要先過「千絲豆腐」這一關才准上灶。父親林守拙從來沒有當面誇過她一句。抄家的那天晚上，他用自己的主刀劈開反鎖的柴門，把她推了出去。',
      '她一路往南逃，在大大小小的飯鋪裡洗過碗、剝過蒜，別人問她姓什麼，她都不說。後來在桃溪鎮的橋邊，雲伯看見她拿一把借來的鈍刀切蘿蔔，片片薄得透光，就把她帶回了客棧。',
      '在雲來客棧，有位南邊來的老客人問起灶房的師傅姓什麼，她躲到灶台後面，後來又自己端著豆腐走出去，說她姓林。這句話傳到南邊，許婆才找到了她。',
      '那把缺了口的刀跟了她十二年，一次也沒用過。現在它插在雲來客棧刀架的第一格，每天早上開工，她第一把拿的就是它。',
    ],
  },
  // ---------- 蘇嵐 ----------
  qing: {
    title: '山門外的木劍', teaser: '蘇嵐有時會對著青嵐山的方向發呆。',
    start: { aff: 45, cond: () => Story.f('qingChoice') === 'stay' },
    steps: [
      { hint: '蘇嵐的包袱裡，有一把斷掉的木劍', aff: 45,
        lines: [['narr', '蘇嵐在後院把包袱抖開來曬東西，「咚」的一聲，掉出一把小木劍，只剩下半截。'], ['qing', '哇啊！不准看！還我還我——這、這不是小孩子玩的木頭劍，是絕世神兵的胚子！'],
          ['qing', '好啦，我說。我是被人放在青嵐山門口的棄嬰。師父撿到我的時候，襁褓裡就塞著這把木劍，那時候它就已經斷了。'],
          ['qing', '師兄弟們都有爹娘寄來的家書，我就只有這個。'], ['qing', '所以我才那麼想贏嘛。要是贏了，我就能跟把我放在山門口的那個人說，{你}沒有放錯地方！'],
          ['narr', '你把木劍撿起來，拍掉上面的土，放回{她|他}手裡。']],
        reward: { aff: 3 } },
      { hint: '青嵐山來信，要{她|他}回去參加劍試', aff: 60,
        lines: [['narr', '一隻青羽信鴿落在屋簷上。蘇嵐拆開信，才看了兩行，就緊張得把信紙都捏皺了。'], ['qing', '師父要我回山參加今年的劍試。對手……是上次贏我的那位師姊。'],
          ['qing', '{P}，我老實跟你說。上次我才不是打不過師姊！最後一劍都刺出去了，可是我看見師姊的手腕上有舊傷，就把劍收回來了。'],
          ['qing', '結果師父說，劍修出劍的時候不可以猶豫。我覺得好丟臉，待不下去，就自己跑下山了。'], ['qing', '後來師父託人帶話，說就當作是下山歷練，要我自己想清楚。所以我才跟大家說，我是下山來歷練的嘛。'], ['player', '那一劍收得好啊。站在對面的是{妳|你}師姊，又不是木樁。'], ['qing', '……你這個人，怎麼老是說這種話啦。要是師父也這樣想就好了。']],
        reward: { aff: 4 } },
      { hint: '陪{她|他}在屋頂上練一夜的劍', aff: 72,
        lines: [['narr', '那一夜，你提著燈籠坐在屋脊上，陪蘇嵐把同一招練了三百遍，燈籠裡的蠟燭都換了兩根。'], ['qing', '我端盤子的時候就一直在想，湯不能灑出來，腳又不能停，那要怎麼走才好？'],
          ['qing', '劍應該也是一樣的吧？出得快，也要收得回來。只要不亂就好了！'], ['narr', '最後一劍，{她|他}直直往你的臉上刺過來，在三寸外停住了。你手上的燈籠，火苗連晃都沒有晃。'],
          ['qing', '看到沒！這一招就叫「三碗辣麵不灑湯」，是跑堂教我的！欸，不准笑，這名字多威風啊！']],
        reward: { attr: ['speed', 3], aff: 4 } },
      { hint: '劍試之後', aff: 85,
        lines: [['narr', '青嵐山的劍試排在今天傍晚。蘇嵐提早下工跑上山去，大家打烊了才趕回來，{她|他}站在客棧門口，衣角都被山上的{季:露水|露水|露水|雪水}沾濕了。'], ['qing', '我輸了半招。'],
          ['qing', '可是！師父當著所有人的面說：「蘇嵐這一劍，收得比誰都穩。青嵐劍派教了三十年，總算教出一個懂得收劍的弟子。」'],
          ['qing', '師父還把這個給我了，是另外半截木劍！當年就放在襁褓裡，師父一直替我收著，說要等到我不再只想著贏的那一天，才要拿給我。'],
          ['narr', '兩截木劍對在一起，斷口剛好合得起來。劍身上有兩個小字：「平安」。'], ['qing', '搞了半天，把我放在山門口的那個人，根本沒有要我贏，就只要我平平安安的。……{P}，我現在很平安喔。'],
          ['narr', '{她|他}紅著耳根，從包袱裡掏出一大包青嵐山的雲霧茶塞進你懷裡，小聲補了一句：「這是我趁師父不注意……咳，師父准我帶下山的！」']],
        reward: { attr: ['speed', 3], aff: 5, rep: 50, items: { tea: 6 } } },
    ],
    backstory: [
      '蘇嵐是個棄嬰。十九年前的冬天，青嵐劍派的掌門在山門外的石階上撿到一個襁褓，裡面除了一個孩子，就只有半截小木劍。',
      '「嵐」是掌門取的名字，「蘇」是那天在山下蘇家村施粥的那戶人家的姓。掌門說，總得讓孩子有個吃過飯的地方當老家。',
      '{她|他}在山上長大，別的師兄弟在看家書的時候，{她|他}就去練劍。去年劍試，最後一招{她|他}看見對手的舊傷，收了劍，就輸了。{她|他}覺得丟臉，自己跑下了山。師父託人帶話，說就當作是歷練。盤纏快花光的時候，又打破了雲來客棧的花瓶，欠下三百文。',
      '那三百文，{她|他}用三十天的跑堂還清了。另外半截木劍，{她|他}後來也拿到了。兩截合起來，上面刻的是「平安」兩個字。',
    ],
  },
  // ---------- 白墨 ----------
  mo: {
    title: '青石村的帳', teaser: '白墨的書箱底下，壓著一本不是客棧的帳。',
    start: { aff: 40 },
    steps: [
      { hint: '書箱底下那本發黃的帳冊', aff: 40,
        lines: [['narr', '白墨對帳的時候急著找一本書，抽得太快，書箱裡滑出一本發黃的帳冊，掉在地上。封面寫著「青石村賑糧」。'], ['mo', '……掌櫃看見了啊。也好，那在下就說了吧。'],
          ['mo', '在下是青石村人。九年前鬧大旱，朝廷撥了三千石的賑糧下來救災，可是真正送到村裡的，只有三百石摻了沙的陳米。'],
          ['mo', '先父是村裡的教書先生，他把每一戶領到的數目一筆一筆記了下來。這本帳就是他記的。'], ['mo', '那年冬天，村裡一共走了四十一個人。先父是第四十二個。'],
          ['player', '（{她|他}報數的口氣，就跟平常對帳的時候一模一樣。我一時不知道該接什麼話。）'],
          ['narr', '白墨撿起帳冊，拍掉封面上的灰，又把它放回了書箱最底下。']],
        reward: { aff: 3 } },
      { hint: '每年這個時候，白墨都想煮一鍋粥', aff: 55, need: { item: { rice: 6 } },
        lines: [['narr', '白墨說今天的粥要親自熬。書上寫著「文火慢燉」，{她|他}就只往灶裡塞了半根細柴，火一下子就熄了，還燻得滿臉都是鍋灰。你憋著笑把勺子接過來，熬了一大鍋白粥，抬到客棧門口。'], ['mo', '當年青石村開倉放糧，就是今天這個日子。所以每年到了這一天，在下都會煮一鍋粥，分給路過的人。說是一鍋，其實往年的錢只夠買半鍋的米。'],
          ['narr', '挑夫領了一碗，小乞丐領了一碗，趕路的腳夫也停下來領了一碗。白墨每盛一碗，嘴裡就小聲唸一個人的名字。'],
          ['mo', '在下每次去考試，文章寫的都是這本帳上的事。考官說：「{你}只是一個書生，難道還管得了天下的糧倉嗎？」'], ['mo', '天下的糧倉，在下確實管不了。不過那四十二個人的名字，在下還背得出來。'],
          ['narr', '鍋底還剩下最後一碗粥，你盛給白墨。'],
          ['narr', '天快黑了，領粥的人都走光了。灶裡的柴還紅著，鍋沿冒著白氣。'],
          ['mo', '官府賑災有個規矩，粥要熬得夠稠，筷子插進去不會倒，才算數。掌櫃這一鍋，插得住。'],
          ['mo', '在下小時候，家裡也是這樣。先父都要等最後一戶領完了糧，才肯坐下來吃飯。'],
          ['mo', '那年冬天，他每天回到家，都說自己在外頭吃過了。……在下那時候竟然信了。'],
          ['narr', '{她|他}就站在門口，把那碗粥喝得一粒米都不剩。'], ['player', '往後每年這一天，米都由客棧出，我們煮一整鍋。不過{妳|你}自己那一碗要先盛起來，不准留到最後。'], ['mo', '……好。那明年，請掌櫃替在下盛滿一點。']],
        reward: { aff: 4, rep: 30 } },
      { hint: '一位過路的客人，翻了那本帳', aff: 70,
        lines: [['narr', '一位中年客人在櫃檯等房間，鞋上全是塵土。那本舊帳冊剛從箱底拿出來晾，就放在櫃檯角上，白墨起身去拿鑰匙，袖子把它掃到了地上。客人彎腰撿起來正要還，看見封面，手又收了回去，就站在櫃檯前一頁一頁地看，一頁也沒有跳過。'],
          [NPCQ('中年客人'), '這位帳房先生，這本帳能不能借本官——借在下抄一份？'], ['mo', '……閣下是？'],
          [NPCQ('中年客人'), '在下是巡按御史，奉旨來查九年前煙水三府賑糧虧空的案子。在下已經查了半年，可是各縣的帳冊都「恰好」失火燒掉了，一本也沒有剩下。'],
          ['mo', '這一本沒有被燒掉。因為先父臨終以前，把它縫進了在下的棉襖裡。'],
          [NPCQ('中年客人'), '三府的賑糧，就只剩下令尊這一本帳了。在下抄完以後，一定原樣奉還。'], ['narr', '這天晚上，白墨房裡的燈一直亮著。{她|他}把四十二個名字工工整整地另外抄了一頁，夾在帳冊後面，讓御史也看得見。']],
        reward: { aff: 4, attr: ['charm', 2] } },
      // v245：有人說帳是假的，府城來對原冊。工作六天的任務留在這一步（等消息），下一步另外等公文
      { hint: '府城來了一位書吏，要對那本原冊', aff: 76,
        lines: [['narr', '府城來了一位書吏，點名要看「青石村賑糧」的原冊。他從包袱裡拿出抄本、戶籍冊和兩枝筆，在櫃檯上排得整整齊齊。'],
          [NPC245.clerk, '有人往官府遞了狀子，說這本帳是假的。說寫帳的白先生早就過世了，是他的孩子三次落榜，心裡不服氣，自己編出來的。'],
          ['mo', '落榜三次，是真的。心裡不服氣，也是真的。'],
          ['player', '這兩句{妳|你}可以不用認。'],
          [NPC245.clerk, '狀子上抓的是這一點。戶籍冊寫著青石村有五十六戶，帳上只有五十五戶。真的帳，怎麼會漏掉一戶？'],
          ['mo', '漏掉的是在下家。先父說，記帳的人不寫自己家，免得別人說閒話。'],
          [NPC245.clerk, '這句話沒辦法寫進公文。這樣吧，我唸一戶，{妳|你}報一戶。村東頭，何大福家。'],
          ['mo', '五口人。該領兩石半，領到兩斗五升，裡頭還有一升是沙。'],
          [NPC245.clerk, '河邊的李寡婦。'],
          ['mo', '三口人。該領一石半，領到一斗五升。她分了一升給隔壁，先父在旁邊也記了一筆。'],
          ['narr', '書吏越翻越快，一連唸了四十幾戶。白墨一戶也沒有報錯，手上還撥著算盤，順便把客棧今天的帳也結了。'],
          [NPC245.clerk, '{妳|你}背得這麼熟，我更不好辦了。自己編的帳，當然背得出來。'],
          ['narr', '算盤聲停了。書吏舔了舔手指，接著往後翻，翻到最後面，兩根指頭在紙上搓了搓。'],
          [NPC245.clerk, '這一張怎麼特別厚？是兩張黏在一起了。掌櫃的，勞駕，給我一碗最燙的茶。'],
          ['mo', '這本帳，在下翻了九年。'],
          ['narr', '茶端來了，書吏一口也沒有喝。他把那一頁湊到碗口上燻，等紙角捲了起來，才捏住那個角，屏著氣往上揭。'],
          [NPC245.clerk, '「白家，兩口人。該領一石，領到一斗。」旁邊還有一行小字：「吃飯的，算一口。」'],
          [NPC245.clerk, '這就不對了。家裡有兩口人，吃飯的怎麼只算一口？'],
          ['mo', '……另外那一口，說他在外頭吃過了。'],
          ['narr', '書吏沒有接話，拿指甲去刮紙邊上乾掉的那一層。'],
          [NPC245.clerk, '黏紙的是米湯。那一年鬧饑荒，誰還捨得拿米湯來黏紙？'],
          ['narr', '白墨的手從算盤上拿了下來。'],
          ['mo', '有一天的粥，難得有米味。在下留了一口米湯在碗裡，叫他也嚐嚐。'],
          ['mo', '第二天早上，碗是空的。他說，很好喝。'],
          ['mo', '在下高興了一整天。'],
          ['narr', '書吏把帳冊合上，用兩隻手捧著還給白墨。'],
          [NPC245.clerk, '編帳的人，哪有不曉得自己編了哪一頁的。狀子我帶回去退掉。公文送到京城還要一些日子，請再等一等。'],
          ['narr', '櫃檯上那碗茶早就涼了。書吏端起來，站著喝得一滴也不剩，才出了門。'],
          ['player', '晚上想吃什麼？'],
          ['mo', '粥。'],
          ['mo', '……米湯不要撇掉。']],
        reward: { aff: 4, attr: ['charm', 2] } },
      { hint: '京城來的消息', aff: 82,
        lines: [['narr', '官府的公文傳到了桃溪鎮，上面說煙水三府的賑糧案已經查清楚了。前任知府被革職關進大牢，朝廷補發了一筆錢給死者的家裡，青石村也立了一塊碑。'], ['mo', '碑上刻了四十二個名字。最後一個，是先父。'], ['mo', '先父當年想把這本帳送到府城，還沒送成，人就先走了。現在朝廷總算看到了。……失禮了，在下這是高興。'],
        ['mo', '往後每年施粥，在下就算唸漏了哪一個名字，也不要緊了。那塊碑會替在下記著。'],
          ['mo', '御史大人還寫了信來，說可以保舉在下進都察院，當一名書吏。'], ['player', '{妳|你}要去嗎？'],
          ['mo', '在下回信說不去了。那本帳已經交了出去，這場試，在下就算考完了。'], ['mo', '這本舊帳，在下也不再壓在箱底了，就擺在客棧的帳冊旁邊。以後要是有誰想剋扣伙食，或是掌櫃偷拿廚房的桂花糕沒入帳，就先問問它。'], ['player', '桂花糕我就拿過那麼一塊，{妳|你}怎麼連這個都知道？'],
          ['narr', '白墨把舊帳冊端端正正地擺上了帳房的架子。']],
        reward: { attr: ['charm', 4], aff: 5, rep: 80 } },
    ],
    backstory: [
      '白墨在煙水的青石村出生，父親是村裡唯一的教書先生。父親教{她|他}的第一件事就是記帳，還說：「字可以寫得醜，數目不可以錯。」',
      '九年前鬧大旱，賑糧被一層一層剋扣。父親把每一戶實際領到的數目記成一本帳，想送到府城。那年冬天他又病又餓，沒有撐過去，臨終以前把帳冊縫進了孩子的棉襖。',
      '白墨{女扮男裝、|}三次赴考，每一次寫的文章都繞不開那本帳，每一次都落榜。第三次，考官當場把卷子撕了。{她|他}帶著僅剩的盤纏走到桃溪鎮，暈倒在雲來客棧門口。一碗熱湯把人救醒，從此就留下來管帳了。',
      '府城的書吏來對帳的那天，{她|他}才知道帳冊裡有兩張紙是黏住的，用的是一口米湯。揭開來，裡頭記的是自己家。兩口人，領到一斗，旁邊一行小字寫著：「吃飯的，算一口。」',
      '如今那本舊帳就放在客棧帳冊的旁邊。{她|他}說，聖賢書教人治理天下，帳冊教人別讓眼前的人餓著。治理天下輪不到{她|他}，後面這一樣，{她|他}覺得自己還過得去。',
    ],
  },
  // ---------- 青苗 ----------
  miao: {
    title: '埋桃核的人', teaser: '青苗每年都會夢見同一個人在說話。',
    start: { aff: 40 },
    steps: [
      { hint: '青苗說她夢見有人在樹下說話', aff: 40,
        lines: [['miao', '吶，我昨天又作夢了。'], ['miao', '有個人蹲在地上用手挖土，一邊挖一邊說話。說了什麼，我聽不清楚。'],
          ['miao', '我睡了三百年，每年都夢到一次。今天早上醒來，胸口這裡還暖暖的。'], ['miao', '人類的夢也是這樣嗎？還是……那個不是夢？'],
          ['player', '我的夢洗把臉就忘了。每年都夢到同一個人，那恐怕不只是夢吧。']],
        reward: { aff: 3 } },
      { hint: '老桃樹的樹根底下，好像埋著東西', aff: 55,
        lines: [['narr', '青苗拉著你蹲在老桃樹下，把耳朵貼在樹根上。'], ['miao', '就是這裡！這裡的土味道不一樣，有鐵鏽的味道，還有一點點甜——欸，你別攔我，我才沒用舌頭舔，是用樹根聞的啦！'],
          ['narr', '你們怕弄壞東西，就{季:用手|用手|用手|先把雪撥開，再用手}慢慢把土扒開，扒出一只巴掌大的陶罐。罐子裡裝著一枚生了綠鏽的小銅鈴，還有一塊刻了字的瓦片。'],
          ['narr', '瓦片上的字一筆深一筆淺，看起來是小孩子刻的，寫著：「阿爹說種樹的時候要許願。我的願望是，這裡永遠都有人來吃飯。——桃兒」'], ['miao', '桃兒……是誰呀？'],
          ['miao', '吶，好奇怪喔。我明明不認識她，胸口怎麼又暖暖的，跟作完夢的時候一樣？']],
        reward: { aff: 4 } },
      { hint: '問問鎮上最老的人', aff: 68,
        lines: [['narr', '照槐伯說的，你帶著青苗去了鎮口，找到那位常在那裡曬太陽的九十歲老翁。聽到「桃兒」兩個字，老翁瞇起眼睛，拐杖在地上劃了好幾圈才開口。'], [NPCQ('老翁'), '這件事是我太爺爺的太爺爺那一輩傳下來的。三百年前天下剛開始亂，雲來客棧被兵火燒了好幾次，有一陣子只剩下官道旁邊的一間小麵鋪，勉強可以遮風擋雨。'],
          [NPCQ('老翁'), '東家有個小閨女，名字就叫桃兒。有一年打仗，路上全是餓著肚子逃難的人。她爹把最後一袋麵粉全都煮成麵，分給路過的人吃。'],
          [NPCQ('老翁'), '小閨女沒有東西可以分給別人，就把自己捨不得吃的一顆桃子，連著桃核埋在後院，想種出一棵桃樹來。後來……後來那個冬天，那孩子沒有熬過去。'], ['miao', '她自己也餓著肚子呀……那顆桃子，她怎麼不吃掉？'], ['player', '她大概是想，種下去長成了樹，以後來的人就都有得吃了。'],
          ['miao', '……'], ['narr', '青苗沒有再說話。回客棧一路上，她都緊緊抓著你的袖子，把袖子抓得皺成一團。']],
        reward: { aff: 4, rep: 30 } },
      // v245：銅鈴為什麼不響。下一步「風一吹，鈴響了」就是從這裡來的
      { hint: '那枚銅鈴怎麼搖都沒有聲音', aff: 74,
        lines: [['narr', '打烊以後，青苗坐在老桃樹下，把那枚小銅鈴放在耳朵旁邊，搖了又搖。鈴沒有響。'],
          ['miao', '吶，它是不會說話，還是不想說話呀？'],
          ['player', '我看看。鈴舌好好的，是被東西黏住了。聞起來像松脂。'],
          ['narr', '松脂抹得到處都是，連鈴口外面也有一坨，上面印著一個指頭印。你比了比，比你的小指頭還要窄。'],
          ['narr', '青苗也把手指頭按上去。剛剛好。'],
          ['miao', '是桃兒黏的！她為什麼不讓它響呀？鈴不會響，不就變成小石頭了嗎？'],
          ['player', '那塊瓦片的背面還糊著泥，說不定有字。洗洗看。'],
          ['narr', '青苗端來一盆水，把瓦片背面的泥搓掉。底下真的有字，刻得歪歪扭扭的，刻到一半，改成了一幅畫。'],
          ['narr', '「鈴先不要響。外面有很多」，後面接著一個小人，手上拿著一根比他自己還高的棍子。'],
          ['miao', '這個拿棍子的是誰呀？'],
          ['player', '是兵。那時候在打仗。這個字她大概還不會寫。'],
          ['narr', '小人旁邊還擠著一行，最後幾個字都疊在一起了：「等他們走了再響，叫大家來吃飯。——桃兒」'],
          ['miao', '吶，少掌櫃，他們走了嗎？'],
          ['player', '走了。走了快三百年了。'],
          ['miao', '那就可以響了。'],
          ['narr', '你們把銅鈴放在灶邊烘。松脂化開來，沿著鈴口往下滴，那個指頭印也跟著不見了。青苗伸出一根手指頭，撥了一下。'],
          ['narr', '叮。'],
          ['narr', '樓梯上探出一個腦袋來，是樓上的住客，衣服都穿反了。'],
          [NPCQ('住客'), '開飯啦？'],
          ['miao', '還沒有！明天早上才開！'],
          ['narr', '住客「喔」了一聲，又回去睡了。青苗兩隻手捧著那枚鈴，眼睛睜得圓圓的。'],
          ['miao', '吶，少掌櫃，他聽得懂耶！'],
          ['miao', '先不要掛起來好不好？桃兒在夢裡說的話，我還沒有聽清楚。等我聽懂了，再掛上去叫大家。'],
          ['player', '好，鈴先放在妳那裡。晚上不要亂搖，會有人下來等吃飯。']],
        reward: { aff: 4, attr: ['charm', 2] } },
      { hint: '那個聲音這一次聽清楚了', aff: 80,
        lines: [['narr', '夜裡，青苗抱著那枚小銅鈴坐在老桃樹下。風一吹，鈴響了。'], ['miao', '我聽清楚了。'],
          ['miao', '她說：「你要長得很高很高喔。這樣走路的人老遠就看得到，就知道這裡有飯吃。」'], ['miao', '吶，原來我不是自己長出來的耶。我是桃兒許的願。'],
          ['miao', '桃兒許完願以後，我就在樹下睡著了，一睡就是三百年……她的願望，我有沒有做到呀？'], ['player', '做到了啊。妳去大堂數數看，哪一天沒有人來吃飯？'],
          ['miao', '嗯！那我要繼續長，長到比屋頂還高！吶，少掌櫃，要長高就要多吃。今晚可以多添一碗飯嗎？'], ['player', '可以啊，妳要吃幾碗都行。桃兒那一份，我也盛一碗。'], ['narr', '青苗把銅鈴繫在桃樹最低的枝頭。從那天起，每次有客人進門，那枚鈴就會叮地響一聲。']],
        reward: { attr: ['str', 4], aff: 5, rep: 60, items: { peach: 3 } } },
    ],
    backstory: [
      '三百年前，雲來客棧好幾次被兵火燒壞，有一陣子只剩下官道旁邊的一間小麵鋪。當時的東家有個七歲的女兒，小名叫桃兒。',
      '兵荒馬亂的那一年，麵鋪把最後一袋麵粉煮成麵，分給了逃難的人。桃兒把自己捨不得吃的一顆桃子連著桃核埋在後院，還刻了一塊瓦片許願，希望這裡永遠都有人來吃飯。家裡叫客人用的小銅鈴也一起埋了下去。她怕外面的兵聽見，用松脂把鈴舌黏住了，上面還留著她的指頭印。那年冬天她就過世了，沒有等到桃核發芽。',
      '桃核後來長成了樹。麵鋪一代一代傳下去，先變成飯館，又變回客棧。後院那棵桃樹從來不開花，可是每一代掌櫃都捨不得砍，問他們為什麼，他們自己也不知道。',
      '桃兒許的那個願望，被三百年的炊煙養著，慢慢有了靈性，變成了青苗。她在樹下醒過來的那一天，最先聞到的就是灶房裡炒菜的香味。',
    ],
  },
  // ---------- 鐵山 ----------
  shan: {
    title: '平安鏢', teaser: '鐵山每個月發了月俸，總會出門一趟。',
    start: { aff: 40 },
    steps: [
      { hint: '鐵山的月俸，總是剩不下幾個錢', aff: 40,
        lines: [['narr', '這個月的月俸發下去沒幾天，你看見鐵山在鎮口的車馬行，把一個沉甸甸的布包交給趕車的。'], ['shan', '咳！小掌櫃！俺、俺這是託車馬行捎點桃溪土產……罷了，哪有土產會叮噹響的，俺騙不過你。'],
          ['shan', '俺有個兄弟，老周。那年他替俺擋山賊，就沒有再回來。那趟鏢是俺接的，路也是俺挑的。'], ['shan', '他家裡有媳婦，有個娃。俺沒臉去見人家，只好每個月託人捎錢過去，也不敢留名字。'],
          ['shan', '已經十一年了。那個娃當年才六歲，今年該有十七歲了吧。'],
          ['player', '你沒有想過去看看他們嗎？'],
          ['shan', '……想過。可是見了面，頭一句說啥？俺想了這麼久，到現在也沒想出來。'], ['player', '那就慢慢想。哪天想好了，我陪你一起去。']],
        reward: { aff: 3 } },
      { hint: '一個揹著刀的少年來投宿，打聽一個人', aff: 55,
        lines: [['narr', '傍晚，一個揹著舊單刀的少年走進客棧，開口就問：「這裡有沒有一個叫鐵山的鏢師？」'], [NPCQ('少年'), '我姓周。我爹十一年前死在鏢路上。鏢局的人說，帶隊的鏢頭丟下我爹，自己先跑了。'],
          ['narr', '鐵山手上一鬆，端著的一疊碗「嘩啦」一聲全碎在地上。'], ['shan', '……是俺。帶隊的是俺。'],
          [NPCQ('少年'), '我找了{你}兩年。我要聽{你}親口告訴我，那天到底是怎麼回事。'], ['shan', '小掌櫃，給這孩子開間上房，房錢記在俺帳上。……讓俺先想想該怎麼開口。等俺想好了，一個字都不會瞞他。']],
        reward: { aff: 3 } },
      { hint: '鐵山要說出那一天的事', aff: 68, need: { item: { wine: 2 } },
        lines: [['narr', '你溫了兩碗米酒擺在石桌上，鐵山和周家少年面對面坐著。酒都放涼了，鐵山那碗還是滿的。'], ['shan', '那一趟押的是藥材。俺們走到黑風口的時候，遇上了四十多個山賊，東家派來的人先跑了。'],
          ['shan', '俺腿上中了箭，是{你}爹把俺推上馬，自己提著刀回頭去擋山賊。他說：「這批藥是要救人的，總得有人把它送到。山哥，{你}的馬快。」'],
          ['shan', '藥，俺送到了。等俺再回頭去找他……就只找回這個。'], ['narr', '鐵山從懷裡摸出一塊磨得發亮的銅牌，遞給少年。牌子上刻著一個「周」字。'],
          [NPCQ('少年'), '……那每個月捎到我家來的錢——'], ['shan', '是俺捎的。俺沒丟下他，可是最後活著回來的人是俺。這筆帳，俺欠你們家一輩子。'],
          ['narr', '少年把銅牌翻過來，又翻過去，再開口的時候，嗓子都啞了：「我娘說，每個月寄錢來的人，一定是我爹信得過的人。」'], ['shan', '……俺想了十一年，見到你們家的人，頭一句該說啥。孩子，是俺對不住{你}，也對不住{你}娘。'],
          ['narr', '鐵山這才端起那碗酒，一口喝乾了。']],
        reward: { aff: 4, attr: ['str', 2] } },
      // v245：當年說「鏢頭丟下人先跑」的是誰。縣城鏢局缺人（下一步那孩子去當學徒）從這裡來；練刀、教刀法留給後山礦坑那兩趟
      { hint: '縣城的鏢局，來了一個認得鐵山的人', aff: 74,
        lines: [['narr', '傍晚，一個老漢牽著一輛空車，在客棧門口繞了三圈。你問他要不要歇腳，他說只是路過。可是他看見了鐵山，又看見鐵山對面那個吃麵的少年，手上的韁繩就掉了。'],
          [NPC245.du, '山哥。……這孩子是老周家的吧？這兩道眉毛，賴都賴不掉。'],
          ['shan', '老杜！鏢局散了以後，{你}上哪裡去了？還在喊鏢嗎？{你}那一嗓子，隔兩座山頭的賊都聽得見。'],
          [NPC245.du, '喊不出來了。那趟鏢回來以後，就喊不出來了。我在縣城另一家鏢局餵馬。'],
          ['shan', '坐。俺叫灶房再下一碗麵。'],
          [NPC245.du, '不坐了，我說完就走。孩子，那天在黑風口，東家的人先跑，我是跟在他們後面跑的。'],
          [NPC245.du, '回到鏢局，他們問我鏢頭在哪裡。我怕丟了飯碗，就說……就說鏢頭自己先跑了。'],
          ['narr', '少年的筷子還插在麵裡，另一隻手已經按在刀柄上，眼睛卻看著鐵山。'],
          [NPCQ('少年'), '鐵山叔，{你}怎麼一點都不吃驚？'],
          ['shan', '那天俺送完藥，走到鏢局門口，就聽見他在裡頭說了。他那個嗓門，隔一條街都聽得見。'],
          [NPCQ('少年'), '那{你}怎麼不進去說！{你}讓人家罵了十一年！'],
          ['shan', '說了，他就沒飯吃了。他家五張嘴，俺就一張。'],
          ['narr', '鐵山把桌上的醋瓶往旁邊挪了挪，又挪了回來。'],
          ['shan', '再說，有人罵，俺才睡得著。'],
          ['narr', '老杜膝蓋一彎就要跪下去。鐵山一把抓住他的後領，把他拎了起來。'],
          ['shan', '要跪就去老周的牌位前面跪。俺這裡只管飯。'],
          ['narr', '少年把手從刀柄上收回來，把自己那碗麵推到老杜面前。'],
          [NPCQ('少年'), '……吃吧。再不吃就糊了。'],
          ['narr', '老杜坐了半張凳子，一口一口把麵吃完，連湯也喝了。'],
          [NPC245.du, '當年的老兄弟還有幾個在縣城，我回去就一家一家說清楚。孩子，我們鏢局正缺人手。{你}哪天想走{你}爹那條路，就來找我，我替{你}牽馬。'],
          ['narr', '老杜牽著車走到街心，站住了，吸了一大口氣。第一聲破了，第二聲整條街都聽得見。'],
          [NPC245.du, '黑風口那天，先跑的是我老杜！鐵山沒有跑！鐵山沒有跑！'],
          ['narr', '街上的狗全叫了起來，對面樓上有人推開窗子罵。'],
          ['shan', '大晚上的，喊什麼喊。嗓子這不是還在嘛。'],
          ['narr', '那天晚上，少年在後院練刀。鐵山說要去關後門，關到半夜才回來。']],
        reward: { aff: 4, attr: ['str', 2] } },
      { hint: '那孩子臨走前，留了一句話', aff: 80,
        lines: [['narr', '少年在客棧住了好些天。鐵山每天清早拿著一根擀麵杖教他刀法，罵得比當年當鏢頭的時候還兇，罵完又悄悄叫阿蓮多給少年盛兩勺肉。'], [NPCQ('少年'), '鐵山叔，我要去縣城的鏢局當學徒了。我爹的刀，我想接著用下去。'],
          ['shan', '走鏢苦啊。{你}娘捨得讓{你}去？'], [NPCQ('少年'), '我寫信問過我娘了。她說：「{你}是{你}爹信得過的人教出來的，我放心。」她還有句話要我帶給{你}，往後別再捎錢了，逢年過節，回家吃頓飯。'],
          ['narr', '鐵山蹲在客棧門口，用袖子捂著臉，肩膀一抽一抽的。那麼大的個子，縮成了一團。'],
          ['narr', '少年走到街尾，又回過頭來，朝這邊用力揮了揮手，喊著要鐵山叔過年一定回家。鐵山不敢抬頭看，怕被他看見自己哭成這樣。'],
          ['shan', '小掌櫃……俺這趟鏢押了十一年，今天總算送到了。'],
          ['shan', '老周啊，{你}看見沒有？{你}兒子長大了，比{你}還高半個頭。'],
          ['narr', '他的另一隻手握著少年留給他的銅牌，握得緊緊的，怎麼也不肯鬆開。'],
          ['player', '那今年過年，你就回去吃那頓飯吧。店裡有我們在，你不用操心。'], ['narr', '鐵山吸了吸鼻子：「今天風真大，吹得俺眼睛疼。」說完，他就上樓把那塊銅牌釘在自己的房門上，左看右看，一定要釘得端端正正的。']],
        reward: { attr: ['str', 4], aff: 5, rep: 70, gear: ['weapon', 'gauntlet'] } },
    ],
    backstory: [
      '鐵山年輕的時候在擂台上打出了名號，後來進了鏢局，從學徒一路做到鏢頭，沒有丟過一趟貨。同行都叫他「鐵秤砣」，說他又沉又穩，壓得住場面。',
      '十一年前，他押一批治瘟疫的藥材經過黑風口，遇上了山賊。結義兄弟老周把中箭的他推上馬，自己回頭去擋。藥送到了，老周卻沒有回來。',
      '鏢局對外說是「鏢頭先走」，他一句也沒有辯解。那句話是喊鏢的老杜說的，他站在鏢局門口親耳聽見了，可是老杜家裡有五張嘴要吃飯。他辭掉鏢頭，把半輩子的積蓄和後來每個月的工錢都捎給老周的妻子，也不敢留名字。他走到哪裡算哪裡，走到桃溪鎮，在雲來客棧坐下來喝了一碗熱湯，就沒再往前走。',
      '那把刻著「平安」的玄鐵刀，原本是一對，另一把在老周手裡。如今老周的兒子揹著它，走的還是那條鏢路。',
    ],
  },
});

Object.assign(MATE_QUESTS, {
  // ---------- 胡九娘 ----------
  jiu: {
    title: '第九條尾巴', teaser: '月圓的夜裡，九娘一個人坐著，不知道在數什麼。',
    start: { aff: 45 },
    steps: [
      { hint: '月圓的夜裡，屋頂上的影子', aff: 45, cond: () => G.weather !== 'rain' && G.weather !== 'snow',
        lines: [['narr', '打烊以後，你推開大門，想到外面透透氣。'],
          ['narr', '你才走出幾步，就聽見頭頂上有人輕輕笑了一聲。'],
          ['narr', '月圓的夜裡，胡九娘坐在屋頂上，影子被月光拉得很長。影子裡有一條一條的狐尾，正在那裡掃來掃去。'],
          ['player', '（我揉了揉眼睛。影子是真的，尾巴也是真的，雪白的一條一條，就攤在她身後。）'],
          ['jiu', '小掌櫃，偷看姑娘家的尾巴，可是要負責的。'],
          ['jiu', '你數數看。……對，只有八條。'],
          ['player', '（我數了兩遍，兩遍都是八條。最邊上空著一塊，剛好還放得下一條。）'],
          ['narr', '一片雲飄過來，月亮暗了下去。九娘臉上還在笑，眼睛卻一直看著空的那一塊。'],
          ['jiu', '人人都喊九娘，奴家也懶得跟他們說其實少一條。你想問少的那條到哪裡去了，是吧？'], ['jiu', '呵，大堂裡那種兩文錢一碗的酒，可打發不了奴家。等你請得起一壺夠好的酒，再來問吧。']],
        reward: { aff: 3 } },
      { hint: '她說要一壺夠好的酒', aff: 60, need: { item: { wine: 3, osmanthus: 1 } },
        lines: [['narr', '你用月桂花泡了一壺米酒，溫好以後端上屋頂。九娘接過去先聞，聞了兩次才捨得喝一口。'], ['jiu', '桂花酒啊。以前也有個人替奴家泡過，手藝嘛，比你差遠了。'],
          ['jiu', '五百年前奴家渡劫沒渡過去，拖著半條命倒在一間麵鋪的後門口。那個掌櫃年紀輕輕，眉頭老是皺著，把奴家當成受傷的野狗，餵了一碗麵。'],
          ['jiu', '奴家在他的灶邊養了一整個冬天的傷。到了春天，換他染上瘟疫，燒得昏了過去，鎮上的大夫都叫人去準備棺材了。'],
          ['jiu', '狐族的尾巴，一條就是一條命，每一條都要修好多年。'], ['jiu', '奴家咬斷了一條尾巴，塞進他的被窩裡，沒跟他說就走了。咬斷的是第九條，那一年才剛修出來的。'], ['player', '那他後來呢？有沒有活下來？']],
        reward: { aff: 4, attr: ['charm', 2] } },
      { hint: '灶房的樑上，好像藏著什麼', aff: 72,
        lines: [['narr', '九娘難得走進灶房。她站在灶前仰著頭，一直盯著那根被油煙燻黑的主樑。'], ['jiu', '小掌櫃，搬張梯子來，那上面有奴家的味道。別看奴家，奴家的毛要是被油煙燻壞了，你賠？'],
          ['narr', '樑上有個暗格，裡頭放著一只小木匣。掀開匣蓋，是一綹雪白的狐毛，放了五百年還是又軟又亮。狐毛底下壓著一張泛黃的紙。'],
          ['narr', '「不知是哪一位仙家救了我一命，只留下這樣東西。我拿不出什麼報答，只能把這間鋪子好好開下去，也交代子子孫孫，凡是有客人上門，不問來歷，先奉上一碗熱食。恩人哪天路過，請進來坐一坐。——雲氏」'],
          ['jiu', '……這個傻子。'], ['jiu', '奴家走的時候一聲都沒說，還以為他早就忘了。不問來歷，先上一碗熱的……這條規矩，你們家守了五百年，原來是在等奴家回來吃。'],
          ['narr', '她把那張紙照著原來的摺痕摺回去，摺錯了一道，又攤開重摺。'], ['player', '妳餓不餓？我現在就去下一碗麵，今天不記帳。'], ['jiu', '……要加蛋。']],
        reward: { aff: 5, rep: 40 } },
      { hint: '那條尾巴要不要拿回來', aff: 85,
        lines: [['narr', '九娘捧著木匣，坐在屋頂上。'], ['jiu', '小掌櫃，這條尾巴還認得奴家，只要奴家點個頭，它就回來了。九條齊全了，再去渡一次劫，說不定就成仙了呢。'],
          ['jiu', '可是它在灶房那根樑上待了五百年。這五百年裡，客棧被兵火燒壞過好幾次，只有那根主樑一直沒有倒，灶火也沒有斷過。連路過的道士都說，這裡的氣運很旺。'],
          ['jiu', '你說，奴家要是把它拿走了，這屋頂還撐不撐得住？'], ['player', '撐得住的。就算真的塌了，還有我們幾個拿肩膀頂著。'],
          ['jiu', '呵，你這張嘴倒是越來越甜了。'], ['narr', '她把木匣放回樑上的暗格，拿袖子擦了擦匣蓋，才把暗格合上。'],
          ['jiu', '成仙有什麼好？天上可沒有人會皺著眉頭，端一碗麵給一隻野狗吃。八條就八條吧，梳起來還省事。']],
        reward: { attr: ['charm', 4], aff: 5, rep: 70 } },
    ],
    // v160：玄尾在擺酒之前就倒下的（G.dungeon.flags.jiuLate，story-05 那一段設的），最後一句換掉
    get backstory() { return MATE_QUESTS.jiu.story160(typeof G !== 'undefined' && G && G.dungeon && G.dungeon.flags && G.dungeon.flags.jiuLate); },
    story160: (late) => [
      '胡九娘活了五百多年。狐族要修尾巴，修滿九條就得渡劫，渡過去就是天狐。她是族裡三千年來修得最快的一個。',
      '第一次渡劫她沒有渡過去，拖著重傷倒在人間一間麵鋪的後門口。麵鋪的年輕掌櫃姓雲，把她當成受傷的野狗，餵了一碗麵，說：「吃飽了，就不疼了。」',
      '到了春天，掌櫃染上瘟疫，病得快不行了。她咬斷剛修成的第九條尾巴，換回他一條命，沒有說一聲就走了。從此她只剩八條尾巴，別人喊她九娘，她還是照樣答應。',
      '雲家有一條祖訓：「凡有來客，不問來歷，皆奉熱食一碗」，傳了五百年。那綹狐毛到現在還藏在灶房的主樑上，護著這間客棧，灶火從來沒有滅過。她說，就讓它待在那裡吧。',
      late ? '五百年後，青丘祭壇底下的玄尾妖狐倒下了。過了一些日子，她對著狐仙古林擺了一桌酒，把牠那一杯也替牠喝完。天快亮的時候，她的第九條尾巴重新長了出來。'
        : '五百年後，青丘祭壇底下的玄尾妖狐倒下了。那天夜裡，她的第九條尾巴重新長了出來。',
    ],
  },
  // ---------- 姜鐵兒 ----------
  tie: {
    title: '沒打完的劍', teaser: '姜鐵兒的枕頭底下，壓著一張舊圖紙。',
    start: { aff: 40 },
    steps: [
      { hint: '那張一直沒有畫完的劍圖', aff: 40,
        lines: [['narr', '鐵兒攤開一張圖紙。紙已經很脆了，邊角一碰就掉碎屑。上面畫著一把修長的劍，有一個地方用墨塗掉了，旁邊寫著兩個字：「不對」。'], ['tie', '這是我爹最後那把劍的圖。他畫了十幾年，改了一百多次。'],
          ['tie', '我爹的眼睛是爐火燻壞的。看不見以後，他就天天摸著這張圖，說還缺一塊隕鐵。'],
          ['tie', '我就想不通！後來我們明明找到過一小塊隕鐵，拿給他摸，他摸了摸，還是說「不對」。到底是哪裡不對啊！']],
        reward: { aff: 3 } },
      { hint: '她想在後院砌一座像樣的爐子', aff: 55, need: { stone: 12 },
        lines: [['narr', '鐵兒向你要了一批石材，當天下午就在後院砌好了一座半人高的鍛爐。爐口本來要對著老桃樹，是你拚命攔下來的。'], ['tie', '好了！風箱是我自己做的，火可以燒到發白，拿來烤地瓜的話，一眨眼就焦了！'],
          ['tie', '少掌櫃，我要把我爹那把劍打出來。照著圖打，一錘都不差！'], ['narr', '爐火一直燒到半夜，鐵兒才把打好的劍胚浸進水裡淬火。「嗤」的一聲，白氣還沒散，劍身已經從中間裂成了兩截。'],
          ['tie', '又裂了……我爹當年也是照著這張圖打，打一把，裂一把。'], ['tie', '是我的錘不夠穩嗎？還是照著這張圖，根本就打不出來？'],
          ['player', '我在旁邊看了一整晚，妳的錘穩得很。把圖拿來，我們再看一次。']],
        reward: { aff: 4, attr: ['str', 2] } },
      { hint: '圖紙的背面，好像還有字', aff: 70,
        lines: [['narr', '你把那張圖紙拿到燈下。火光從背面透過來，塗黑的那一塊底下，浮出了原本的線條。'], ['player', '鐵兒，妳看，塗掉的這一塊是劍刃。這把劍，原本就沒有要開鋒。'],
          ['tie', '沒有鋒？那還算什麼劍……等等，背面好像有字。'], ['narr', '圖紙背面的角落，有一行快褪光的小字：「送給阿蘅。妳說這輩子不想再傷人了，那我就打一把不傷人的劍給妳。」'],
          ['tie', '阿蘅……是我娘的名字。'], ['tie', '我娘是走江湖的劍客，生下我沒多久就走了，再也沒有回來。我爹從來不跟我提她。'],
          ['tie', '原來他打了十幾年，都是要送給我娘的。可是要送的人不在了，劍打得再好也沒人收啊。難怪他怎麼打都說「不對」。'],
          ['tie', '我爹真是的……這種事跟我說一聲，不就好了嘛。'], ['player', '他大概是怕妳聽了會難過。'], ['tie', '我才不會難過！……好啦，是有一點點。']],
        reward: { aff: 5 } },
      { hint: '最後一爐火', aff: 82, dawn: true, need: { stone: 6 },
        lines: [['narr', '這一次，鐵兒沒有照圖打。她閉著眼睛，一錘一錘地敲，每敲一下，就側過耳朵聽一聽。'], ['tie', '我爹眼睛看不見以後，打鐵都是用聽的。他說，鐵想變成什麼樣子，它自己會告訴你。'],
          ['narr', '天亮的時候，劍打好了。{季:|||爐子燒了一整夜，棚子旁邊的雪都化光了。}這把劍沒有鋒，也沒有尖，握在手裡沉甸甸的，很穩。'],
          ['narr', '她把劍橫過來，對著剛升起來的太陽看。劍身很亮，兩邊都磨成圓的，摸上去不會割手。'],
          ['tie', '不傷人的劍……爹，我替{你}打完了！哪天阿娘要是路過這裡，一進門就看得到。'],
          ['player', '妳爹要是摸到這一把，總不會再說「不對」了吧。'],
          ['tie', '……嗯。他會從劍柄一路摸到劍尖，摸完再摸一遍，然後說：「就是這個。」'], ['player', '他一定會這樣說。鐵兒，妳打得真好。'],
          ['tie', '那、那少掌櫃，這把劍掛大堂好不好？掛高一點！大家吃飯的時候，一抬頭就看得見！'], ['narr', '無鋒劍掛上了大堂的橫樑。來往的江湖客一抬頭看見它，說話的聲音都變小了，有人還把放在桌上的刀收到凳子底下。'],
          ['tie', '嘿嘿，下一把要打什麼呢……先把阿蓮姊那把歪了柄的鍋鏟修好吧！這次我給她打成玄鐵實心的，保證再也不會歪——咦，少掌櫃，你怎麼一臉擔心？']],
        reward: { attr: ['str', 4], aff: 5, rep: 80 } },
    ],
    backstory: [
      '姜家世世代代都在鑄劍，傳到鐵兒的父親姜爐生，已經是第七代。姜爐生年輕時打的劍鋒利得很，江湖上有很多人來求，都求不到。',
      '他娶了一位女劍客，名叫阿蘅。阿蘅厭倦了打打殺殺，說這輩子不想再傷人了，他就答應給她打一把「不傷人的劍」。光是那張圖，他就畫了十幾年。',
      '鐵兒出生後沒多久，阿蘅為了了結一樁舊怨，一個人離開了家，從此再也沒有消息。姜爐生沒有再提過妻子，只是一把接著一把地打那把劍，打到眼睛被爐火燻瞎了，還在說「不對」。',
      '鐵兒以為父親缺的是一塊天外隕鐵，為了找它才闖進後山礦坑。後來她在燈下看懂了那張圖，親手把劍打了出來。那把沒有鋒的劍，如今就掛在雲來客棧的大堂。',
    ],
  },
  // ---------- 玄塵 ----------
  xuan: {
    title: '亂葬崗的三天三夜', teaser: '玄塵一直想不通，那三天屍群為什麼沒有撲上來。',
    start: { aff: 40 },
    steps: [
      { hint: '那三天三夜，有一件怪事', aff: 40,
        lines: [['xuan', '少掌櫃，貧道有一件事越想越不對，連打坐都坐不安穩。'], ['xuan', '上次在亂葬崗，屍群圍了貧道三天三夜。貧道的符第一晚就快貼光了，剩一張捏在手裡，不敢貼出去。'],
          ['xuan', '照理說，剩一張符是擋不住的。可是後面那兩天，它們就圍在那裡，一步也沒有再靠近。'], ['xuan', '貧道本來以為，是自己道行高深、一身正氣，鎮住了那些妖邪……咳。不過貧道出門前替自己卜了一個「大吉」，結果一頭撞進亂葬崗。連傳音符都會畫成鬼畫符的人，哪裡來的正氣。'],
          ['xuan', '那它們到底在怕什麼？還是說，它們是在讓著誰？']],
        reward: { aff: 3 } },
      { hint: '給師父的傳音符，這次要畫得端正', aff: 55,
        lines: [['narr', '玄塵洗了手，點上香，把筆蘸滿硃砂，屏著氣畫了一道傳音符。這一次，一筆都沒有畫歪。'], ['xuan', '師父！徒兒想問，當年您是在哪裡撿到徒兒的？'],
          ['narr', '符紙燒成了灰，青煙繞著屋樑轉了兩圈，裡頭才傳出一個蒼老的聲音。'], [NPCQ('師父的聲音'), '咦？這道傳音符居然沒把為師的鬍子燒著，看來{你}這次是認真的。……{你}終於問了。二十年前，荒山上很不太平，為師上山去收屍，在亂葬崗聽見了{你}的哭聲。'],
          [NPCQ('師父的聲音'), '那裡有一座新墳，墳前放著一個襁褓。四周趴著幾十具行屍，可是它們只圍成一圈，沒有一具敢越過那座墳。'],
          [NPCQ('師父的聲音'), '為師沒有騙{你}，{你}真的是為師從死人堆裡抱回來的。至於那座墳是誰的……{你}自己回去看吧。'], ['xuan', '……'],
          ['narr', '青煙散了。玄塵還跪在原地，手裡捏著燒剩的符灰。'], ['xuan', '師父以前也這樣說過，貧道一直當他是在說笑。'], ['player', '先起來吧，地上涼。{妳|你}想去看的時候，我陪{妳|你}去。']],
        reward: { aff: 4, attr: ['charm', 2] } },
      // v156（2026-12-19 使用者要求）：寫清楚是白天去上墳，不是夜裡去探亂葬崗（演出在 art-08 的亂葬崗白天）
      { hint: '白天陪玄塵回亂葬崗上墳', aff: 70, need: { item: { tea: 2, rice: 2 } },
        lines: [['narr', '今天上午天氣好，你煮了兩碗清茶泡飯裝進食盒，陪玄塵回了一趟亂葬崗。大白天的，就是一片荒坡，野草長到膝蓋{季:。|。|。|，草上積了一層雪。}'], ['narr', '{她|他}當初被困的那塊空地，正中央有一座小墳，塌了半邊。墓碑上的字都模糊了，只認得出兩行：「……氏之墓」「願吾兒平安長大」。'],
          ['xuan', '那三天，貧道就是背靠著這塊碑才撐過來的。'], ['xuan', '那時候貧道還嫌它太硬，靠得背都痛了。'], ['xuan', '……原來那時候，貧道是靠在娘身上。'],
          ['narr', '玄塵跪下去，雙手捧起一碗泡飯。'],
          ['narr', '飯還是熱的。風從山坡上吹過來，{季:把墳頭的草吹得沙沙響|把墳頭的草吹得沙沙響|把墳頭的草吹得沙沙響|把枯草上的雪吹了下來}。'],
          ['xuan', '……娘，孩兒來晚了。孩兒現在每一頓都吃得很飽，您不用擔心。'],
          ['xuan', '師父對孩兒很好。孩兒畫十張符，有九張是歪的，他罵歸罵，從來沒讓孩兒餓過一頓。'],
          ['player', '（碑上寫著「願吾兒平安長大」。{她|他}真的平安長大了。）'],
          ['xuan', '這一碗是少掌櫃煮的，孩兒一路上都沒有偷吃。您趁熱吃，孩兒陪您。'],
          ['narr', '{她|他}把泡飯端端正正擺在墳前，磕了三個頭。另一碗{她|他}就坐在墳邊吃完了。'], ['xuan', '娘，孩兒下次再來看您。下次給您帶包子。'],
          ['player', '（我沒有催{她|他}。食盒空了，我們在墳邊坐到太陽偏西才回去。）']],
        reward: { aff: 5 } },
      { hint: '一道從來沒畫成過的符', aff: 82,
        lines: [['narr', '玄塵一下工就把自己關在房裡，門縫底下推出來十幾張揉成一團的黃紙。等到門再打開的時候，{她|他}袖口上全是硃砂，手裡捧著一道符，從頭到尾一筆畫完，中間沒有斷過。'], ['xuan', '這是「安魂符」。道觀裡最難畫的就是它，師兄們都說，貧道一輩子也畫不出來。'],
          ['xuan', '師父說，畫這道符，道行再高都沒有用，要真心想讓一個人安息才行。貧道以前心裡沒有這個人。'],
          ['narr', '{她|他}連夜把符送上山，你跟在後面，看著{她|他}把符貼在碑上。亂葬崗上亮起一點金光，亮了很久才慢慢暗下去。從頭到尾，沒有一具行屍靠過來。'],
          ['xuan', '少掌櫃，貧道當初下山，是想證明自己不笨。在亂葬崗沒有死成，貧道還以為是自己本事大。其實是娘在替貧道擋著那一圈行屍，一擋就是二十年。'],
          ['xuan', '以後貧道也要替娘好好護著別人，先從這間客棧護起！'], ['narr', '玄塵在客棧門口那道歪歪扭扭的鎮宅符旁邊，又貼上了一道端端正正的新符。至於舊的那張，{她|他}說撕掉太可惜，剛好留著當「前後對照」。']],
        reward: { attr: ['charm', 4], aff: 5, rep: 70 } },
    ],
    backstory: [
      '二十年前，荒山上很不太平，桃溪鎮也病倒了很多人。有一個年輕婦人就是那時候走的，留下一個剛滿月的孩子。墓碑是她病重的時候託人刻的：「願吾兒平安長大」。那時候家家戶戶都有病人，沒有人養得了這個孩子，襁褓就被留在亂葬崗，放在她的墳前。',
      '她的執念沒有散，一直守著那個孩子。亂葬崗的行屍再多，二十年來也沒有一具越過那座墳。老道士上山收屍的那天晚上，就是在那裡聽見了嬰兒的哭聲。',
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
        lines: [['narr', '大家都回房以後，灶房飄出一股焦甜的香氣。金鈴守著一只小砂鍋，鍋裡煮的是再普通不過的白糖粥。'], ['jinling', '看什麼看！這麼晚了還不睡，本小姐只是、只是在試這口破砂鍋熱得均不均勻！'],
          ['jinling', '……好啦。這是我娘以前煮的粥。金鼎樓的菜譜上找不到，我爹說這種東西上不了檯面。'],
          ['jinling', '我七歲那年，我娘離開了家。走的前一天晚上，她就煮了這麼一鍋粥，坐在旁邊看著我吃完。'], ['jinling', '我煮了十幾年，怎麼煮都不對。明明就只有米、水、糖三樣東西！'],
          ['player', '下回煮就叫我來嚐。多一個人嚐，總比妳一個人在這裡猜好。']],
        reward: { aff: 3 } },
      { hint: '她想再煮一次，這次要你幫忙嚐', aff: 55, need: { item: { rice: 4, sugar: 3 } },
        lines: [['narr', '金鈴一口氣煮了四鍋白糖粥，盯著你一鍋一鍋地嚐。喝到第四碗的時候，你甜得連牙根都軟了。'], ['jinling', '不准擺那張臉！到底怎麼樣？這一鍋我用了三種糖，米先泡過，火候還分成三段——'],
          ['player', '很好吃。可是這一鍋太講究了，不像是煮來哄小孩子的粥。'], ['jinling', '那你煮！'],
          ['narr', '你煮第五鍋，她在旁邊挑毛病，一下嫌水放太多，一下嫌你勺子拿反了。你一分心，鍋底就燒焦了。她舀起一口送進嘴裡，勺子就這麼含著，沒拿出來。'],
          ['jinling', '……就是這個味道。我娘煮粥的時候，手上還抱著我，哪裡顧得了火。她那鍋粥，鍋底本來就是焦的！'], ['player', '難怪妳怎麼煮都不對。妳的手藝太好了，從來沒有把粥煮焦過。'],
          ['jinling', '我爹嫌她連粥都煮不好。可是我、我就愛刮鍋底那一層焦糖，不行嗎！'], ['narr', '她低著頭把那鍋粥吃完，連鍋底都刮得乾乾淨淨。你背過身去刷另外那四只鍋，沒有回頭看她。'], ['jinling', '……喂，下次煮這個粥，火還是你來顧。']],
        reward: { aff: 4, attr: ['cook', 2] } },
      { hint: '一位獨自投宿的婦人，點了一籠蝦餃', aff: 70, dawn: true,
        lines: [['narr', '一位穿著樸素的婦人獨自來投宿，別的菜都不點，只要了一籠蝦餃。她吃得很慢，夾一顆，放下筷子坐一下，再夾下一顆。剩下最後一顆的時候，她看了又看，才送進嘴裡。'], ['narr', '第二天清早，婦人已經退了房。枕頭上留著幾枚銅錢，還有一張摺得整整齊齊的字條。'],
          ['jinling', '「蝦餃的皮，妳多擀了三遍。妳從小就是這樣，做什麼都要比別人多做三遍。妳的菜有味道了。我在鄰縣的柳橋頭擺了個賣粥的攤子，妳要是路過的話——不路過也不要緊。」'],
          ['jinling', '……這個字。這個字是……'], ['jinling', '我娘來過了。她吃了我做的蝦餃。她、她怎麼不叫我一聲！'],
          ['narr', '金鈴抓著字條追到鎮口。官道上看不到半個人影，只有早晨的霧。'],
          ['narr', '她跑得連圍裙都沒解，站在路中間直喘氣。霧很濃，路的那一頭什麼也看不見。'], ['jinling', '娘！……妳走那麼快做什麼！'],
          ['jinling', '昨天那一籠蝦餃，她吃了快一個時辰。我還在灶房裡嫌她慢，說這位客人是不是來佔位子的。'],
          ['player', '字條上有寫地方，鄰縣的柳橋頭。妳想去的時候，隨時都可以去。'],
          ['jinling', '我看得懂字！……「不路過也不要緊」，哪有人這樣寫的。想叫我去，就直接寫啊。'],
          ['narr', '她把字條重新摺好，按在胸口上，一直站到日頭出來，霧都散了。']],
        reward: { aff: 5 } },
      { hint: '柳橋頭的粥攤', aff: 82,
        lines: [['narr', '金鈴向你告了一天假。傍晚回來的時候，她的眼睛是腫的，手裡提著一只舊砂鍋。'], ['jinling', '我去了柳橋頭。她那個粥攤好小，只擺了三張板凳。'],
          ['jinling', '我站了半個時辰，一句話都說不出來。後來她看了我一眼，就舀了一碗粥放在我面前。鍋底燒焦的那一層，她全都刮給我了。'],
          ['jinling', '她說，當年是我爹放的話，她要走可以，孩子一定要留下來學手藝，不然金家的灶沒有人接。……她沒有不要我。'], ['player', '她要是不要妳，就不會特地走半天的路，來吃妳做的蝦餃了。'],
          ['jinling', '她還說：「妳爹教妳怎麼贏。娘沒什麼本事，只會叫妳吃飽。」'], ['jinling', '哼，她煮的粥比我差多了，米沒泡透，鍋底也還是焦的。……我吃了兩碗。你笑什麼，我餓了不行啊！'],
          ['player', '灶台上給妳空一個位子，那只砂鍋就放在那裡。'],
          ['narr', '那只舊砂鍋就這麼留在了雲來客棧的灶台上。每個月總有一天，客棧的早點是一鍋白糖粥，鍋底有一點焦。這鍋粥不賣錢，誰來了都能舀一碗。']],
        reward: { attr: ['cook', 4], aff: 5, rep: 80 } },
    ],
    backstory: [
      '金鼎樓的東家金大福白手起家，這輩子只相信一個字，贏。他娶了一個擺粥攤的女子，卻嫌她的手藝上不了檯面。',
      '金鈴七歲那年，母親離開了金家，條件是孩子要留下。臨走的前一晚，母親抱著她煮了一鍋白糖粥，鍋底煮焦了。',
      '之後的十五年，金鈴學刀工、學火候、學擺盤，十六歲掌勺，二十二歲名震一方。客人都說她的菜「挑不出毛病」，她最恨的卻是另一句評語：「只有技巧，沒有味道。」',
      '她圍裙的口袋裡總是藏著幾顆糖，心煩的時候就偷偷含一顆。這個習慣是跟母親學來的，她自己還沒發現。鄰縣柳橋頭的粥攤，現在每個月都會收到一籠雲來客棧的蝦餃。',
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
          ['shenyan', '十七年前的秋天，我娘燒得很厲害，我爹又在衙門值夜。我守了娘一整夜，天快亮的時候睡著了。'],
          ['shenyan', '等我醒來，阿墨已經不見了。他那時候才五歲。'],
          ['shenyan', '搜山的人只找回了這把鐮刀，旁邊有狼的腳印。衙門說他是被狼叼走的，三天就結了案。'],
          ['narr', '沈硯從懷裡摸出一塊舊木牌，上面刻著一個「硯」字，最後一筆多拖了一道小尾巴。'],
          ['shenyan', '這是我爹刻的，我跟阿墨一人一塊。他說，硯跟墨要放在一起，才寫得出字。阿墨那塊一直掛在脖子上，沒有找到。'],
          ['shenyan', '我爹就是進山找他的時候殉職的。從那以後，家裡就只剩下我和我娘。'], ['shenyan', '我當了捕快，查了七年的案子。就只有這一件，怎麼查都查不到。']],
        reward: { aff: 3 } },
      { hint: '沈硯想回一趟老家', aff: 55, need: { item: { flour: 4, chili: 2 } },
        lines: [['narr', '沈硯要回鎮外的老家一趟。你揉好麵團、包了一把辣椒，跟{她|他}一起去。'], ['narr', '那是兩間舊瓦房。一位頭髮花白的婦人坐在門檻上挑菜，屋裡的桌上擺著三副碗筷。'],
          [NPCQ('沈大娘'), '硯兒回來啦？快點快點，阿墨的麵要多放一點辣，他等一下採完藥回來就要吃的。'], ['shenyan', '……好，娘。我來放。'],
          ['player', '（{她|他}接得很順，連停都沒停。這句話，{她|他}不知道已經答過多少年了。）'],
          ['narr', '你擀好麵，下鍋去煮。沈硯往第三只碗裡加辣油，一勺，兩勺，碗邊濺到一滴，{她|他}也用手指抹乾淨。'],
          ['shenyan', '那一年以後，我娘就這樣了。她有時候清楚，有時候糊塗。糊塗的時候，她就當作阿墨只是上山去，還沒有回來。'], ['shenyan', '我吃麵都加兩勺辣油……其實是替他吃的。他最愛吃辣了。'],
          ['narr', '第三碗麵放到都涼了，還是沒有人來吃。沈硯把它端過來，吃得一根都不剩，眼睛都被辣紅了。']],
        reward: { aff: 4 } },
      { hint: '十七年前，阿墨上山的那一天', aff: 70,
        lines: [['narr', '打烊以後，沈硯帶你回了一趟老家。這天晚上，沈大娘難得清醒過來，拉著你的手不肯放。沈硯在門外劈柴，只隔著一扇門板，屋裡說什麼都聽得見。'], [NPCQ('沈大娘'), '掌櫃的，硯兒這孩子心裡有個結，放了十七年了，一直沒有解開。'],
          [NPCQ('沈大娘'), '硯兒一直以為，是{她|他}睡著了，才沒有看好弟弟。其實是我害的。那天夜裡我燒糊塗了，嘴裡一直念著，要是有後山那種退燒的草就好了。'],
          [NPCQ('沈大娘'), '天快亮的時候，阿墨跑到我床邊說：「娘，我去採那個草。不要叫醒{阿姊|哥}，{她|他}守了一整夜。我採一把就回來。」'],
          [NPCQ('沈大娘'), '我聽見了。可是我燒得連手都抬不起來，沒有攔住他。'],
          [NPCQ('沈大娘'), '這些話我一直不敢講，怕一講出來，自己就先撐不住了。可是我不能再讓硯兒一個人扛著了。'],
          ['narr', '門外的劈柴聲停了，後來就沒有再響起來。'], ['shenyan', '……娘。這十七年來，妳也是一個人扛著的啊。'],
          ['narr', '沈硯走進屋裡，在母親面前跪了下來。'],
          ['narr', '母{女|子}兩個抱在一起，哭出了聲。這是十七年來的第一次。'],
          [NPCQ('沈大娘'), '娘糊塗的時候，嘴裡只念著阿墨。……這些年委屈{妳|你}了，硯兒。'],
          ['shenyan', '不委屈。他是我弟弟。妳念著他，我也想聽。'],
          [NPCQ('沈大娘'), '下次回來，娘給{妳|你}煮一碗不辣的。{妳|你}從小一點辣都不敢碰，娘都記得的。'], ['shenyan', '……好。娘，我很久沒有吃過不辣的麵了。'],
          ['narr', '沈硯的帽子滾到了桌腳邊，沒有人去撿。兩個人就在燈下說話，說了很久很久。']],
        reward: { aff: 5, attr: ['str', 2] } },
      { hint: '那把鐮刀該放在哪裡', aff: 82,
        lines: [['narr', '沈硯把母親接到了桃溪鎮，在客棧後街租了一間小屋。'], ['shenyan', '少掌櫃。那把鐮刀我已經磨乾淨了。'],
          ['shenyan', '我當捕快，是想給自己一個交代。可是人抓得越來越多，我欠阿墨的，一點也沒有少。'],
          ['shenyan', '現在我只想多巡一條街。說不定這樣，鎮上就會有一戶人家，不用像我娘那樣，替回不來的人多擺一副碗筷。'],
          ['narr', '{她|他}把鐮刀掛在客棧的柴房門口。從那天起，鎮上的孩子要上山，都得先在沈捕快面前站成一排點名，連帶了幾個饅頭都要記進簿子裡。這個陣仗，跟盤查江洋大盜差不多。'],
          ['shenyan', '我娘說，家裡的桌上還是擺三副碗筷，第三副是留給你的。……辣油你自己加。'],
          ['player', '好。那我每次都加兩勺。'],
          ['narr', '沈硯的嘴角彎了一下，馬上又板起臉來：「辣油很貴。超過兩勺，就要自己帶辣椒。」']],
        reward: { attr: ['str', 4], aff: 5, rep: 80 } },
    ],
    backstory: [
      '沈硯是桃溪鎮外沈家坳的人。父親原本是縣衙的老捕快，弟弟叫沈墨，比{她|他}小五歲，最愛吃辣。爹替兩個孩子各刻了一塊木牌，一塊刻「硯」，一塊刻「墨」。',
      '十七年前的秋天，母親發高燒，五歲的沈墨一個人上荒山採退燒的草，再也沒有回來。搜山的人只找到他的小鐮刀，旁邊有狼的腳印。衙門三天就結了案，說阿墨是被狼叼走了。父親進山找兒子的時候殉職，母親從此時好時壞，桌上永遠擺著三副碗筷。',
      '沈硯考進縣衙當了捕快。{她|他}辦案一板一眼、從不通融，同僚都怕{她|他}三分。沒有人知道{她|他}每次吃麵加的兩勺辣油，是替另一個人吃的。',
      '那把小鐮刀磨掉了鏽，現在掛在雲來客棧的柴房門口。桃溪鎮的孩子要上山，都得先過沈捕快那一關，{她|他}會數清楚有幾個人，問清楚什麼時候回來。',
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
        lines: [['narr', '今晚柳如煙說《鎖麟囊》，講一位富家小姐遇上大水，一夜之間什麼都沒有了。說到小姐開口要唱的那一句，醒木猛地一拍，硬生生拐成了「且說張三在酒樓偷喝了三碗老醋」，滿堂的客人都聽得一頭霧水。'], ['ruyan', '噗，少掌櫃耳朵真尖，我拐得這麼硬，還是被你聽出來了。……那一折，我每次說到那裡就說不下去。'],
          ['ruyan', '那是我師姊的戲。我們戲班叫「慶雲班」，她是當家花旦，我只是坐在台邊打板的小丫頭。'],
          ['ruyan', '戲班散掉的那一天，台上唱的就是這一折。師姊唱到一半，台塌了。'], ['ruyan', '後來的事情，我都記不清楚了，只記得師姊那一句沒有唱完。所以我每次說到那裡，嗓子也跟著卡住。'], ['player', '說不下去就不要勉強。客人要是問起來，就說張三的醋還沒喝完。'], ['ruyan', '嘻，三碗老醋，他可有得喝了。……謝謝你，少掌櫃。']],
        reward: { aff: 3 } },
      { hint: '她的本子裡，夾著一張戲單', aff: 55,
        lines: [['narr', '柳如煙的小本子裡夾著一張燒焦了半邊的戲單，上面有十幾個名字，大半都被她用硃筆圈了起來。'], ['ruyan', '圈起來的，都是已經找到的人。琴師在煙水澤開了一間胡琴鋪，武生改行押鏢去了，丑角……丑角前年過世了，我去給他上了香。'],
          ['ruyan', '少掌櫃是不是以為，我到處收集故事，是因為好玩？其實我是在打聽他們。說書的走到哪裡都有人搭話，要打聽人最方便了。'],
          ['ruyan', '現在就剩這一個還沒圈，是我師姊，雲秋聲。夜市裡我都問遍了，還是沒有人知道她在哪裡。'], ['ruyan', '戲台塌下來、火燒起來的時候，是她把我推出去的。她後來是死是活，我到現在都不知道。別人的結局我說過幾百個，自己這一個，我不敢聽。'],
          ['player', '那就先不聽。等哪一天有了消息，我陪妳一起聽。']],
        reward: { aff: 4 } },
      { hint: '一位住客，哼著一段熟悉的調子', aff: 70,
        lines: [['narr', '夜裡，樓上客房傳來一段低低的哼唱。柳如煙正在喝茶，手裡的茶杯「噹」的一聲掉在桌上。'], ['ruyan', '這個調子！這是慶雲班自己改的過門，外面的人不可能會！'],
          ['narr', '哼歌的是個獨自跑買賣的貨郎。他說，這調子是在北邊三百里外的臨河鎮學來的。那裡的茶館有一位女先生，眼睛看不見，不唱戲，只說書，每次開場以前都要先哼這麼一段。'],
          [NPCQ('貨郎'), '那位女先生有個怪規矩，每次說到最精彩的地方，一定會留下半句不說。她說，另外那半句在她師妹那裡。'],
          ['ruyan', '……'], ['narr', '柳如煙「唰」地展開摺扇，擋住了臉。她的手抖得很厲害，連扇骨都跟著咯咯地響。'],
          ['ruyan', '……她還活著。少掌櫃，我師姊還活著！我想去一趟臨河鎮。這一回的結局，我要自己去聽。']],
        reward: { aff: 5 } },
      { hint: '把那半句接上', aff: 82, cond: () => Trip245.home(), hold: () => Trip245.wait(),   // v245：先真的離開兩天（下面的 Trip245），回來的晚上才演
        lines: [['narr', '柳如煙從臨河鎮回來了。問她見到人了沒有，她只說晚上再講。天一黑，她換了一身素淨的衣裳，就走上了大堂的書台。'], ['ruyan', '各位看官，今晚說一段新書。這段書要兩個人才說得完，一個在三百里外，另一個就在這裡。'],
          ['ruyan', '從前有個戲班子，有一天戲唱到一半，戲台塌了。當家花旦把台邊打板的小丫頭推了出去，自己卻被橫樑砸傷，從此雙目失明。她怕拖累別人，一個人悄悄走了，後來改行說書。'], ['ruyan', '她說書說到最精彩的地方，總是留下半句不說。茶客問起來，她就說，那半句在她師妹那裡。'],
          ['ruyan', '小丫頭找了她十二年。見到面的那天，花旦看不見，就伸手摸她的臉，從額頭摸到下巴，又叫她打一段板來聽。聽完了，花旦說：「妳的板還是打快了半拍。」'],
          ['narr', '說到這裡，她停住了，眼眶有點紅。台下有人小聲問：「後來呢？」'],
          ['ruyan', '後來啊，小丫頭跟她說：「師姊，妳每次都留半句不說，害得茶客等了這麼多年。那半句，今天晚上換我來說。」'],
          ['narr', '她把醒木一拍。這一次說《鎖麟囊》，張三沒有再跑出來喝老醋。當年師姊沒唱完的那一句，她一個字一個字，清清楚楚地說了出來，然後一直說到最後。滿堂的客人聽得連瓜子都忘了嗑。'],
          ['narr', '等她全部說完，合上扇子，叫好聲差點把屋頂掀掉。'],
          ['ruyan', '少掌櫃，師姊不搬過來，她說臨河鎮的茶客離不開她。不過我們說好了，以後靠書信往來，她寫上半句，我寫下半句，兩個人一起寫一部《慶雲班》出來。'],
          ['ruyan', '對了，信差的腳錢先記在客棧帳上。放心，我在書裡把少掌櫃寫成了英明神武的大東家，這筆帳你穩賺不賠！']],
        reward: { attr: ['charm', 4], aff: 5, rep: 90 } },
    ],
    backstory: [
      '柳如煙是「慶雲班」班主在柳樹下撿來的孩子，所以姓柳。她在戲台邊長大，五歲學打板，七歲就能把整本戲文背下來。',
      '當家花旦雲秋聲比她大九歲，把她當親妹妹照顧。她說書的底子，其實是小時候雲秋聲哄她睡覺，一段一段講給她聽，她才學會的。',
      '十二年前，戲班在一座年久失修的廟台上演《鎖麟囊》，演到一半，戲台塌了，還起了火。雲秋聲把她推了出去。那天以後戲班就散了，她以為師姊死了，又不敢相信。',
      '她改行說書，走遍南北，一邊收集奇聞，一邊打聽戲班裡的人，找到一個，就在燒焦的戲單上圈一個名字。最後一個名字，是在雲來客棧的樓梯口，靠一段只有慶雲班的人才會哼的過門找到的。',
    ],
  },
  // ---------- 艾山 ----------
  aishan: {
    title: '第三段歌', teaser: '艾山的娘教過他一首歌，他每次都只唱兩段。',
    start: { aff: 40 },
    steps: [
      { hint: '那首歌總是唱到一半就停', aff: 40,
        lines: [['narr', '艾山在後院烤肉，嘴裡哼著他娘教的那首歌。唱完第二段，他停了一下，又從頭唱起。'], ['aishan', '少掌櫃聽出來了？對，這首歌有三段，可是我只會兩段！'],
          ['aishan', '第三段，我娘只在沒有人的時候唱。我小時候裝睡偷聽過，調子是記住了，詞卻一句都聽不懂。那不是我們那邊的話。'],
          ['aishan', '她走得早。駝隊裡的老人，我全都問過了，沒有一個人會唱。'], ['aishan', '所以每回唱完第二段，我就不知道接下來要往哪裡走了，只好從頭再唱一遍！']],
        reward: { aff: 3 } },
      { hint: '香料袋的夾層裡，縫著東西', aff: 55,
        lines: [['narr', '艾山想了好幾天，最後還是把香料袋夾層的線一針一針拆開了。裡面縫著一塊小小的、硬硬的東西。'], ['narr', '那是一塊桃木小牌，已經磨得很薄了，上面刻著一個漢字「蓁」。背面刻著水波，水波上面還有一座三孔石橋。'], ['player', '這個字唸「蓁」。'],
          ['aishan', '蓁？我娘就叫阿蓁！……她頭髮是黑的，眼睛也是黑的。駝隊的人都說她是從東邊嫁過來的，她自己卻從來不提。'],
          ['lian', '艾山大哥，這座三孔橋，怎麼跟我們鎮口桃溪上的那一座一模一樣呀？'], ['aishan', '……什麼？']],
        reward: { aff: 4 } },
      { hint: '烤一隻羊腿，請鎮上的老人來吃', aff: 68, need: { item: { lamb: 3, cumin: 2 } },
        lines: [['narr', '你和艾山烤了一整隻羊腿，把鎮上六十歲以上的老人全都請來了。艾山怕老人家咬不動，特地拿切羊的大刀把肉片得跟紙一樣薄，又順手撒了半罐孜然，嗆得幾位大爺一邊打噴嚏一邊喊香。'], ['narr', '酒過三巡，艾山站了起來，把第三段的調子哼給大家聽。'], ['narr', '幾位老人的筷子都停了。角落裡，一位老婆婆抖著嗓子跟著唱了起來，而且連詞都會唱。'],
          [NPCQ('老婆婆'), '「桃溪水，三孔橋，橋下的阿妹洗衣裳……」這是我們桃溪的採菱歌呀！年輕人，{你}是從哪裡學來的？'], ['aishan', '是我娘教我的！她只在沒有人的時候才唱這一段。我問過好多人，誰都不會！'],
          [NPCQ('老婆婆'), '{你}娘？等一等……三十多年前，橋頭葉家有個女兒叫阿蓁，跟著一支路過的駝隊走了。她娘哭了半年。全鎮的採菱歌，就數阿蓁唱得最好聽。'],
          ['aishan', '阿蓁……蓁。老婆婆，阿蓁就是我娘！'], ['narr', '艾山手裡的鐵籤掉進了炭火裡，濺起一片火星。駝道上的每一座城他都走遍了，最後讓他停下來的這個小鎮，原來就是他娘長大的地方。']],
        reward: { aff: 5, rep: 40 } },
      { hint: '橋頭的那戶人家', aff: 80,
        lines: [['narr', '橋頭的葉家只剩一座空院子，院裡有一棵老桃樹。鄰居說，葉家的老太太十年前就過世了，臨終前還在念著那個嫁到遠方的女兒。'], ['aishan', '……我來晚了十年。少掌櫃，我手都洗乾淨了，那句「外婆好」也練了好多天。'], ['player', '那就在這裡說吧。她等了那麼多年，一定會想聽的。'], ['aishan', '外婆好！我是阿蓁的兒子，我叫艾山！……我娘教我的歌，我現在全都會唱了，我唱給您聽。'],
          ['narr', '艾山在空院子裡走了一圈，對著那棵老桃樹站定，把他娘的歌從頭唱到尾。三段都唱完了，一句也沒有少。第三段的詞，是老婆婆一句一句教給他的。'],
          ['aishan', '阿娜說，迷路的時候唱這首歌，駱駝就會帶你回家。'], ['aishan', '我一直以為，她說的家是沙漠。原來她教我的，是回她家的路。'],
          ['aishan', '少掌櫃，駱駝沒有騙人。我到家了。'],
          ['player', '回來就好。今晚的火我來生，{你}想烤什麼都行。'],
          ['narr', '後來，艾山用沙海的孜然烤了桃溪的鮮魚。阿蓮站在旁邊，看得眉頭都打結了，鎮上的人也直喊味道好怪，可是到了打烊，連魚骨頭都沒剩下一根。']],
        reward: { attr: ['cook', 4], aff: 5, rep: 80, items: { cumin: 4, lamb: 2 } } },
    ],
    backstory: [
      '三十多年前，桃溪鎮橋頭葉家的女兒阿蓁，愛上了一個隨駝隊路過的沙海廚子，跟著駝鈴走了，再也沒有回來。',
      '她在沙漠邊的綠洲生下艾山，教他烤肉、認香料，也教他一首歌。前兩段用的是丈夫家鄉的話，第三段是桃溪的採菱歌，她只有想家的時候才會唱那一段。',
      '艾山十歲那年，阿蓁病逝，留給他一只香料袋。袋子的夾層裡縫著一枚桃木牌，一面刻著「蓁」字，另一面刻著一座三孔橋。',
      '艾山跟著駝隊走了二十年，在桃溪鎮弄丟了香料袋，為了找它才留了下來。他一直以為這只是湊巧，直到那天，他在鎮上的老人面前哼出了第三段歌。',
    ],
  },
  // ---------- 白芷 ----------
  baizhi: {
    title: '師父的藥箱', teaser: '白芷的藥箱最底下那一格，從來不打開。',
    start: { aff: 40 },
    steps: [
      { hint: '藥箱最底下的那一格', aff: 40,
        lines: [['narr', '白芷在整理藥箱，最底下的那一格用麻繩捆著。你多看了一眼，她的手就停了下來。'], ['baizhi', '那一格我都跟人家說是毒藥，誰都不准碰。其實裡面是師父的針包。我沒資格用。'],
          ['baizhi', '鬧瘟疫那年，村裡的藥見了底。師父叫我翻山去鄰縣求藥，說三天就能來回。'],
          ['baizhi', '可是山路被大雨沖斷了，我走了七天才回來。走到村口的時候，白幡已經掛上了。'], ['baizhi', '我揹著一整箱的藥，站在師父的墳前。我是個大夫，卻連自己的師父都沒有救到。'],
          ['player', '（我沒有接話，只是幫她把散在桌上的藥包一包一包收好。）']],
        reward: { aff: 3 } },
      { hint: '鎮上有人病了，她卻遲遲不下針', aff: 55, need: { item: { dates: 3, ginseng: 1 } },
        lines: [['narr', '鎮東有個孩子發高燒，全身抽搐，孩子的娘抱著他衝進客棧。白芷用三根手指按住孩子的手腕，替他把了脈，自己的臉先白了。'], ['baizhi', '這是急驚風，一定要下針。可是這一套針法，師父只來得及教我一半。'],
          ['player', '那就用妳師父的針。他教過妳的那一半，妳總還記得吧。'], ['baizhi', '我說了我沒資格——'], ['player', '白芷，上次妳被困在山路上，再怎麼趕都來不及，那不是妳的錯。這次孩子就躺在妳面前，妳來得及。'],
          ['narr', '白芷咬著牙，解開了麻繩。針包攤開來，裡面九根銀針排得整整齊齊。她拿起第一根，手抖了一下，然後就穩住了。'],
          ['narr', '三針下去，孩子「哇」地哭出聲來。白芷靠著牆滑坐在地上，這時候兩隻手才又抖了起來。'], ['baizhi', '……哭出來就好。哭出來，就是救回來了。'],
          ['narr', '你燉了兩碗參棗湯，一碗給孩子，一碗塞進白芷手裡。她捧著喝完，才站得起來。'], ['baizhi', '剛才下針的時候，師父教過的每一句話，我都還記得。……我以為我早就忘了。']],
        reward: { aff: 4, rep: 40 } },
      { hint: '針包的夾層裡，有一張紙', aff: 70,
        lines: [['narr', '白芷從古林採回了師父教她認的那味藥。清洗銀針的時候，她在針包的夾層裡摸到兩張紙，摺得很小。一張寫滿了師父的字，寫得歪歪斜斜，看得出來是生病的時候寫的。'], ['baizhi', '「芷兒，師父算過了。鄰縣的藥就算三天內送到，也救不了這一整個村子。師父把妳支開，是怕妳守著病人不肯走，最後連自己也賠進去。」'],
          ['baizhi', '「師父教了妳十四年，最怕的就是妳把醫不好的人，全都算在自己頭上。大夫不是神仙。醫得了的就醫，醫不了的，陪他走一程也算是醫。」'],
          ['baizhi', '「這個針包就留給妳。往後就妳來下針，手不要抖。」'],
          ['narr', '唸到最後一句，她的聲音啞了，差一點唸不下去。'],
          ['baizhi', '……他是故意的。他打從一開始就知道我趕不回來。'], ['baizhi', '這個老頭子……自己都病成那樣了，到最後一刻還在替我開方子。'],
          ['narr', '白芷把那張紙按在心口，放聲大哭，眼淚鼻涕都顧不上擦。這是你第一次看見她哭。'],
          ['baizhi', '那七天，我沒有好好睡過一覺。我一直在想，只要我再走快一點，就來得及了……'],
          ['player', '妳師父都知道。他知道妳一定會怪自己，所以才寫了這封信。'],
          ['narr', '白芷點點頭，說不出話。你坐到旁邊，把她洗到一半的銀針一根一根擦乾，插回針包裡。'],
          ['baizhi', '……針要順著針尖擦。不要來回擦。'], ['player', '好，記住了。以後妳下針，我就幫妳擦針。'],
          ['narr', '另一張只寫了半張藥方，後面都是空白的。她看了一眼，先收了起來。']],
        reward: { aff: 5 } },
      { hint: '她想寫一本書', aff: 82, need: { item: { lingzhi: 1 } },
        lines: [['narr', '白芷把師父的針包掛回了腰間。這一次，她沒有再捆上那條麻繩。'], ['baizhi', '這些年我到處走，嘴上說是行醫，其實是在逃。我在哪裡都不敢待太久，因為我怕又有誰是我來不及救的。'],
          ['baizhi', '師父說，醫不了的，陪他走一程也算是醫。要陪人，人就得在。所以我想留下來。'],
          ['baizhi', '我要寫一本書，叫《灶邊方》。名貴的藥一味都不寫，只寫薑、棗、蘿蔔、小米這些家家灶房裡都有的東西。這樣請不起大夫的人，自己也能照著煮。'],
          ['narr', '那晚她寫到三更。你泡了一壺靈芝茶，放在她的硯台旁邊。'], ['baizhi', '靈芝太貴了，書裡不寫這個。……都三更天了，少掌櫃自己的肝是不要了嗎？算了，這一壺我收下。'],
          ['baizhi', '第一個方子就寫客棧的參棗湯。人參貴，買不起的人多放幾顆棗也可以。我會一筆一畫寫端正，免得鄉親照著抓藥的時候，看成鬼畫符。'], ['baizhi', '還有，那天你跟我說「妳來得及」，這句話我也寫進去了。寫在哪一頁，不告訴你。'],
          ['narr', '《灶邊方》的第一頁寫著：「師父陳濟安口授，弟子白芷在雲來客棧記錄」。']],
        reward: { attr: ['cook', 3], aff: 5, rep: 90, potions: { pill: 2 } } },
    ],
    backstory: [
      '白芷是個棄嬰，被鄉下大夫陳濟安撿回藥鋪養大，村裡人都叫他陳老拐。他用一味藥材給她取了名字。她三歲認藥，七歲抓藥，十二歲就能替師父出診。',
      '陳老拐替窮人看病不收錢，一輩子沒存下什麼家當，只有一個藥箱和一包銀針。他常說：「大夫走到哪裡，哪裡就是醫館。」',
      '白芷十七歲那年，村裡鬧瘟疫。師父叫她翻山去鄰縣求藥，她被大雨困在路上，第七天才趕回來，師父已經染病過世了。她認定是自己來遲了，從此揹著藥箱四處行醫，在哪裡都不久留。師父的針包她用麻繩捆著，一次也不敢用。',
      '後來在雲來客棧，她在針包的夾層裡找到師父留給她的信，才知道那一趟是師父故意把她支開的。如今她的《灶邊方》已經寫到第四十三個方子，每一個都是一般人家的灶房煮得出來的。',
    ],
  },
  // ---------- 墨羽 ----------
  moyu: {
    title: '斷弦的弓', teaser: '墨羽背上有兩把弓，其中一把沒有弦。',
    start: { aff: 40 },
    steps: [
      { hint: '那把沒有弦的弓', aff: 40,
        lines: [['narr', '墨羽擦弓的時候，總是先擦那把沒有弦的。那把弓的弓身烏黑，握把上磨出了幾道指印。'], ['moyu', '……我爹的。'],
          ['moyu', '八年前，大雪封山。鎮上有人來敲門，說有個孩子在山裡走丟了。'], ['moyu', '我爹指了指山，又拍拍自己的胸口。他的意思是，獵人認得山，獵人不去，誰去。他就這樣去了。孩子找回來了，他沒有回來。'],
          ['moyu', '這把弓是後來在崖底找到的，弦已經斷了。……我沒有再替它上過弦。'], ['moyu', '後來，鎮上一個人都沒有來過，連一句謝謝都沒有。所以我以前不肯下山。'],
          ['player', '（他說得很平，手卻一直按在那把沒有弦的弓上。）']],
        reward: { aff: 3 } },
      { hint: '墨羽想帶你去看他山腳的舊屋', aff: 55, cond: () => State.season() === 3 || MateQuest.n('moyu') > 1 || G.day > 60,
        lines: [['narr', '墨羽帶你去看他山腳的舊屋。屋前的地上積了雪，石頭上擺著一罈封好的酒、一包鹽、一雙新納的棉鞋。'], ['moyu', '每年一下雪，就有人把這些東西放在這裡。大概是過路人忘了帶走的。山裡的過路人記性都很差，連鞋子都會忘。'],
          ['moyu', '鞋子每年都大一點，每一雙都合我的腳。'], ['player', '墨羽，會不會是——'], ['moyu', '我不知道。……我也不想知道。'],
          ['narr', '嘴上這麼說，他還是把那雙棉鞋拿起來，翻過來看。鞋底納著一個「安」字，他用拇指來回摸了好幾遍。']],
        reward: { aff: 4 } },
      { hint: '陪墨羽守一夜，看看是誰放的', aff: 68, dawn: true, need: { item: { wine: 2 } }, cond: () => State.season() === 3 || MateQuest.n('moyu') > 2,   // v235：等下雪的晚上（提示在 HINT39_PEND）
       
        lines: [['narr', '你溫了兩壺酒，陪墨羽在舊屋後守了一夜。酒喝完的時候，天也快亮了。雪地裡傳來咯吱、咯吱的腳步聲，一個年輕人提著包袱，一瘸一拐地走到石頭前面。'], ['narr', '他放下東西，對著空屋深深鞠了一躬，轉身要走。'],
          ['moyu', '站住。'], [NPCQ('年輕人'), '……！墨、墨羽大哥。'],
          [NPCQ('年輕人'), '我叫安生。八年前在山裡走丟的那個孩子，就是我。這條腿也是那時候凍壞的。'],
          [NPCQ('年輕人'), '鎮上的人說，墨羽大哥今年住到客棧去了。我怕東西放著{你}沒有看到，今年就多跑了幾趟。'],
          // v168：墨老山是啞巴，那句話是比手勢比出來的（作者決定第 26 條的意思不變）
          [NPCQ('年輕人'), '走丟的那天，墨大叔把我塞進樹洞裡，又脫下他的皮襖裹在我身上。他不會說話，就用手比了一個跟我差不多高的孩子，指了指山腳，又拍拍我的頭。'],
          [NPCQ('年輕人'), '後來我才懂，他是在說：「別怕，我兒子跟{你}差不多大，他一個人在家都不哭。」比完，他就出去把狼引開了。'],
          [NPCQ('年輕人'), '我每年都想敲門，可是手抬起來，又放下去了。我活下來了，{你}卻沒有了爹……我娘說，好歹要讓那個孩子冬天有鞋穿。'],
          ['moyu', '……'],
          ['narr', '墨羽沒有回答。他把石頭上那雙棉鞋拿起來，拍掉鞋面上的雪，抱在懷裡。'], ['moyu', '……鞋子我都收著。每一雙都很合腳。'],
          ['narr', '安生又鞠了一個躬，拄著木杖，一步一步往山下走。'],
          ['moyu', '……他怎麼知道我的腳有多大。'],
          ['player', '{你}每年都會在雪地上踩出腳印。他大概是蹲下來量過了。'],
          ['narr', '日頭照到雪地上了，他還抱著那雙鞋站在那裡。雪上的腳印一深一淺，一直通到山下。']],
        reward: { aff: 5 } },
      // v245：到荒山古墓的陰森幽林，在當地演（story-02 的 MQ27_TASKS 第 4 步）
      { hint: '安生說的那個樹洞', aff: 74,
        lines: [['narr', '墨羽走在前頭，走到一棵老樹跟前停了下來。樹幹底下有個洞，剛好塞得下一個小孩。洞口旁邊的樹皮上有幾道舊刀痕，邊上都長出了新皮。'],
          ['moyu', '是這裡。這是我爹刻的。'],
          ['player', '{你}看得懂？'],
          ['moyu', '他不會說話。進了山，有事就刻在樹上。'],
          ['moyu', '這一道，是「人在這裡」。這一道，「往山下走」。刻得高，是給上山找人的人看的。'],
          ['player', '底下還有一道。'],
          ['narr', '最後一道刻得很低，離地只有三尺。墨羽蹲下去，蹲到眼睛跟它一樣高。'],
          ['moyu', '「別跟來」。'],
          ['player', '這也是給他們看的？'],
          ['moyu', '給我的。小時候我常偷偷跟著他進山。他發現了就刻這一道，刻在我看得到的地方。看到了，我就得回家。'],
          ['moyu', '……那年我都十四了，他還刻這麼低。'],
          ['narr', '他的手指順著刀痕摸過去。最後一刀拖得老長，一直拖到樹皮的邊上。'],
          ['moyu', '這一刀，是跑開的時候帶出去的。狼已經到了。'],
          ['player', '那天晚上，{你}有跟來嗎？'],
          ['moyu', '沒有。那天我很聽話，在家裡等。'],
          ['moyu', '……他不知道。'],
          ['narr', '墨羽從懷裡拿出小刀，挨著那一道，在一樣低的地方，又刻了短短的一道。'],
          ['player', '這一道是什麼意思？'],
          ['moyu', '「知道了」。']],
        reward: { aff: 4, attr: ['speed', 2] } },
      { hint: '替那把舊弓換一根新弦', aff: 80,
        lines: [['narr', '墨羽這幾天都沒怎麼開口。打烊以後，他坐在後院，用夜裡帶回來的獸筋搓一根新的弓弦，搓一截，就拉一拉，試試牢不牢。'], ['moyu', '我恨了八年。我恨他們只會來敲門求救，不會來敲門道謝。'],
          ['moyu', '……可是他每年都來。他瘸著腿，走十里的雪路來。'], ['moyu', '我爹最後比給別人看的，是我。……他是在誇我，誇我一個人在家都不哭。'], ['moyu', '可是他沒有回來的那天晚上，我哭了。'],
          ['narr', '他把新弦掛上那把烏黑的舊弓，慢慢拉滿，再鬆手。弓身「嗡」地一聲，響了好一陣才停。'],
          ['moyu', '少掌櫃。我想請安生來客棧吃飯，可以嗎？菜我來做，就做泥烤雞。'], ['player', '當然可以。{你}請他過兩天打烊以後來，灶房留給{你}用。']],
        now: () => Story.set('moyuMeal', G.day),   // v243：請客那一頓兩天後打烊再演（下面的 moyu_meal）
        reward: { attr: ['speed', 4], aff: 5, rep: 70, gear: ['weapon', 'ironbow'] } },
    ],
    backstory: [
      // v168：墨羽是十七年前被狼叼走的沈墨，獵戶在山那邊救下他；遊戲裡不說破（docs/沈硯與墨羽身世線-2026-12-20.md）
      '墨羽的父親是荒山深處最好的獵戶，認得每一條獸徑。他是個啞巴，說不出自己的名字，鎮上的人就照兒子的名字叫他墨老山。',
      '十七年前的秋天，他在山那邊從一頭狼的嘴裡搶下一個五歲的孩子。孩子醒來以後什麼都不記得，身上只有一塊刻著「墨」字的木牌。墨老山背著他走遍了山那邊的村子，沒有人認得這個孩子。他就把孩子留下來養，取名叫墨羽，比著手勢教他認腳印。墨羽十歲那年，父子兩人搬到荒山這一側的山腳，很少下山。',
      '八年前的大雪天，鎮上一個孩子在山裡走失。墨老山連夜進山，把孩子藏進樹洞，自己引開狼群，墜下了山崖。',
      '十四歲的墨羽在崖底找回父親斷了弦的弓。鎮上辦了喪事，卻沒有人敢上門去見那個少年。他以為鎮上的人沒有把這件事放在心上，就一個人在山腳住了八年。',
      '藏過那個孩子的樹洞旁邊，有墨老山刻的三道刀痕。最底下那一道刻得特別低，是給兒子看的，意思是「別跟來」。那一年兒子已經十四歲了。墨羽在旁邊補了一道，意思是「知道了」。',
      '被救的孩子每年冬天都拖著凍壞的腿，走十里雪路，在他屋前放下一雙合腳的棉鞋。他一直以為是過路人忘了帶走的。現在他知道是誰放的了，那把舊弓也上了新弦。',
    ],
  },
  // ---------- 阿牛 ----------
  aniu: {
    title: '第五碗飯', teaser: '阿牛最近飯添得少了。',
    start: { aff: 40 },
    steps: [
      { hint: '一頓能吃五碗的人，只添了兩碗', aff: 40,
        lines: [['narr', '這幾天，一頓能吃五碗飯的阿牛，只添了兩碗就放下筷子，拍著肚子說飽了。'], ['lian', '阿牛，{你}是不是哪裡不舒服？還是阿蓮姊的菜不好吃了？'],
          ['aniu', '沒、沒有！好吃！俺就是……就是不餓！'], ['narr', '話才說完，他的肚子咕嚕一聲，整張桌子的人都聽見了。'],
          ['aniu', '少掌櫃，俺老實說。俺二弟來信，說鎮上的先生誇他是讀書的料，他想去縣學唸書。可是縣學的學費，一年就要三兩銀子。'],
          ['aniu', '俺掰著指頭算過了，一頓少吃三碗，一天就少吃……呃，指頭不夠用，反正能省一點是一點！'],
          ['lian', '傻瓜，飯哪是能省的東西。{你}要是餓壞了，阿蓮姊可不會幫{你}扛米喔。']],
        reward: { aff: 3 } },
      { hint: '他半夜還在碼頭扛貨', aff: 55,
        lines: [['narr', '半夜，你發現阿牛的鋪蓋是空的。你順著燈火一路找到碼頭，他正一個人扛著夜船的貨踩在跳板上，腳步都是飄的。'], ['player', '阿牛！你白天在客棧做了一天的活，晚上還跑來扛貨？'],
          ['aniu', '少掌櫃……俺、俺沒有耽誤客棧的活！俺就是想多賺幾個——'], ['narr', '話沒說完，他腿一軟，連人帶麻袋坐在了地上。'],
          ['shan', '臭小子！俺就曉得{你}在這裡！力氣是這樣用的嗎？{你}人要是垮了，{你}弟弟唸書的錢誰來供？'], ['aniu', '可是鐵山大哥……俺也是大哥啊。俺爹走的時候，俺答應過他，弟弟妹妹的事，都是俺的事。'],
          ['aniu', '俺沒想過自己要什麼。俺只會扛東西，那就多扛一點嘛。'],
          ['player', '先回去睡。錢的事，明天大家一起想辦法，哪有讓你一個人扛的道理。']],
        reward: { aff: 4, attr: ['str', 2] } },
      { hint: '大家偷偷湊了一樣東西', aff: 68, need: { money: 300 },
        lines: [['narr', '你先出了第一份，夥計們也你一把、我一把地湊錢。阿蓮拿出私房錢，鐵山摸出藏在鞋底的酒錢，連青苗都從後院的土裡挖出一把沾著泥巴的銅板，她說還沒發芽，先借給阿牛用。'], ['narr', '錢袋放在阿牛面前。他看看錢袋，又看看大家，嘴巴張著忘了合上。'],
          ['aniu', '這、這俺不能收！俺娘說，不能拿別人的——'], ['lian', '什麼別人呀。這是客棧的人湊給自家人的。'],
          ['shan', '這錢算借{你}的！以後從{你}的月俸裡慢慢扣。不過先說好，飯{你}得給俺照樣吃五碗！'], ['player', '那天在碼頭你說，弟弟妹妹的事都是你的事。那你的事，也是我們大家的事。'],
          ['narr', '阿牛抱著錢袋，「哇」的一聲哭了出來，哭得比他吃飯的聲音還響。'], ['aniu', '俺、俺一定還！就算這輩子還不完，俺也還！'],
          ['lian', '先把臉擦一擦。飯都盛好了，再哭就要涼啦。'],
          ['shan', '哭啥！再哭下去，這碗飯都要被{你}哭鹹了！'],
          ['miao', '吶，他臉上下雨了耶。澆完水是不是就會長高呀？'],
          ['narr', '阿牛一邊抽噎一邊扒飯。那天晚上他吃了五碗，一碗都沒少。']],
        reward: { aff: 6, rep: 40 } },
      // v245：二弟自己跑來退學費
      { hint: '二弟揹著書箱，一個人走到客棧來了', aff: 74,
        lines: [['narr', '打烊前，一個瘦瘦的少年揹著書箱站在客棧門口，鞋子上都是泥。他把一個布包放在桌上，裡面是大家湊的學費，一文都沒有少。'],
          [NPC245.bro, '哥，這錢還給{你}。我不唸了。'],
          ['aniu', '啊？學、學堂不收{你}嗎？'],
          [NPC245.bro, '收了。可是碼頭的人跟我說，{你}半夜去扛貨，扛到坐在跳板上站不起來。'],
          ['aniu', '那是……那是俺在歇腳！'],
          [NPC245.bro, '歇腳歇到要人扶著走？我書唸得再好，把哥哥累倒了，有什麼用！'],
          ['narr', '阿牛從來不跟人大聲說話。這一次他一巴掌拍在桌上，碗都跳了起來。'],
          ['aniu', '不行！{你}敢不唸，俺就、俺就……俺就不吃飯了！'],
          ['lian', '阿牛，這句話{你}自己相信嗎？'],
          ['aniu', '……不相信。'],
          ['aniu', '可是俺不識字啊。每個月領工錢，簿子推過來，俺看不懂，就按個手印。家裡總要有一個人看得懂吧。'],
          ['narr', '二弟走到櫃檯前面，翻開那本工錢簿，找到阿牛那一頁，一個字一個字唸了出來。'],
          [NPC245.bro, '「阿牛。本月上工，一天也沒有缺。打破碗，三個。」'],
          ['aniu', '那個不用唸！'],
          [NPC245.bro, '「搬貨又快又穩，另外加十文。」'],
          ['aniu', '上、上面寫了這個？'],
          ['narr', '二弟往前翻了一頁，又往前翻了一頁。'],
          [NPC245.bro, '上個月也有。上上個月也有。'],
          ['player', '每個月都有寫。是{你}按完手印就跑去吃飯了。'],
          ['aniu', '……二弟，{你}再唸一次給俺聽。'],
          [NPC245.bro, '「搬貨又快又穩。」'],
          ['aniu', '再一次。'],
          ['narr', '二弟又唸了一次。唸完，他把簿子合上，把桌上的布包收回了書箱裡。'],
          [NPC245.bro, '哥，我去唸。以後我每個月寫信回來，{你}請人唸給{你}聽。可是{你}不准再去碼頭扛夜貨了。'],
          ['aniu', '好，俺答應{你}。{你}吃過飯沒有？'],
          [NPC245.bro, '吃過了。'],
          ['narr', '話才說完，他的肚子咕嚕一聲。'],
          ['aniu', '這招俺用過啦！沒有用的！'],
          ['narr', '那天晚上兄弟兩個一人抱著一個大碗，把灶房的飯鍋吃到見了底。阿蓮又去洗了三升米。']],
        reward: { aff: 4, attr: ['str', 2] } },
      { hint: '問問他：你自己想要什麼', aff: 80, need: { item: { flour: 3, veg: 2 } },
        lines: [['narr', '二弟進了縣學，阿牛也恢復了一頓吃五碗。有一天打烊以後，你照著他第一次來客棧那天點的，給他煮了一碗兩文錢的陽春麵。'],
          ['player', '你二弟上學的事安頓好了。那你自己呢，你想要什麼？'], ['aniu', '俺？俺……俺沒想過。'],
          ['narr', '他捧著碗想，想到麵都快糊成一團了，臉從耳根一路紅到脖子。'], ['aniu', '俺想……學煮這碗麵。'],
          ['aniu', '俺第一次來客棧那天，身上只有兩文錢。阿蓮姊給俺煮了一碗麵，俺吃到最底下，才發現還藏著一個蛋。俺這輩子沒吃過那麼好吃的東西。'],
          ['aniu', '要是哪天也有人身上只剩兩文錢，俺想煮一碗那樣的麵給他吃。'], ['player', '那就學。阿蓮，明天起妳教他。麵粉儘管用，煮壞了都算我的。'],
          ['narr', '阿蓮手把手教了他三天。第一碗鹹得發苦，第七碗煮成了麵疙瘩，阿牛捨不得浪費，全都含著眼淚自己吃光了。到了第二十碗，端出來的湯總算是清的，麵有嚼勁，蔥花也切得整整齊齊。'],
          ['lian', '嗯，及格了。蛋要藏在麵底下喔，這樣客人吃到最後才會發現。'], ['aniu', '嘿嘿，俺會了！俺以前只會扛別人的東西，這碗是俺自己做的！'],
          ['narr', '從那以後，只要看到有衣服破舊的人在客棧門口張望，阿牛就會煮一碗麵端出去。麵底下總是藏著一個蛋。']],
        reward: { attr: ['cook', 5], aff: 5, rep: 80 } },
    ],
    backstory: [
      '阿牛是下游石灘村的人，家裡一共六口人，爹、娘、他，還有一個弟弟、兩個妹妹。他十三歲那年，爹在碼頭被貨箱砸傷，沒有熬過那個冬天，臨終前只跟他說了一句：「牛兒，{你}是大哥。」',
      '他十四歲就到桃溪鎮的碼頭扛貨，力氣是全碼頭最大的。賺來的工錢，他一文也不留，全都託人帶回家。別人問他自己缺什麼，他總說不缺。',
      '他不識字，也不會算帳，唯一的享受就是每天收工以後，到雲來客棧吃一碗兩文錢的陽春麵。從第一天起，阿蓮就在那碗麵底下多藏了一個蛋。',
      '二弟後來考進了縣學，學費是整間客棧的人湊出來的。入學以前他一度想退學，在客棧替阿牛唸完工錢簿上的那一行字，又把書箱揹了回去。阿牛這輩子頭一個替自己許的願望，是學會煮一碗陽春麵。',
    ],
  },
});

// ============================================================
//  夜晚閒聊追加台詞（字串＝隨時會說；物件＝合乎情境時比較常說）
// ============================================================
Object.assign(CHAT_MORE, {
  lian: [
    '今天的蔥切得特別整齊喔。少掌櫃……沒有發現呀？那下次我切歪一點好了。',
    '湯裡多放了一片薑。夜裡比較涼，少掌櫃喝了再去睡喔。',
    '鐵山大哥又偷喝料酒了。他不知道，我在瓶子上畫了線。',
    '我爹說，廚子的手不能戴戒指。我、我只是忽然想到而已！',
    '客人剩下的菜，我都會嚐一口。才、才不是嘴饞！因為我想知道，到底是哪裡沒有做好嘛。',
    '青苗說菜會說話，可是我怎麼聽都聽不見。不過鍋子裡的聲音我聽得懂喔，咕嘟聲一變，就知道火該轉小了。',
    '少掌櫃今天只吃了半碗飯。是菜不好吃，還是有心事呀？',
    '灶王爺的畫像，都被燻得看不見鬍子了。過年的時候，我們換一張新的，好不好？',
    '金鈴姑娘的蝦餃有十三道摺子，我數過了。我只摺得出十二道，還要再練練才行。',
    '以前在別的飯鋪洗碗，從來沒有人問我會不會做菜。這裡的灶台，是雲伯讓給我的。',
    '明天想吃什麼？不准說「都好」喔，阿蓮最怕聽到這兩個字了。',
    '鹽罐又見底了。上一罐不是才剛開封嗎？',
    { t: '春筍冒出來了。要趁露水還沒乾的時候去挖，挖回來馬上下鍋，晚一點就不鮮了喔。', season: 0 },
    { t: '天氣熱，我熬了一小鍋綠豆湯，放在井裡冰著。少掌櫃自己偷偷去撈，不要跟大家說喔。', season: 1 },
    { t: '桂花開了。我想收一些來做糖桂花，冬天的時候沖水喝，好香的喔。', season: 2 },
    { t: '下雪天就是要燉湯呀。爐火一整天都不熄，灶房裡好暖和，少掌櫃進來坐嘛。', season: 3 },
    { t: '過節的菜要做得圓圓滿滿的。我娘說，盤子裡不留缺口，家裡這一年就不會少人。', fest: true },
    { t: '少掌櫃……手借我一下。嗯，是熱的，那阿蓮就不是在作夢了。', aff: [85, 100] },
    { t: '外面下雨了。下雨天柴火容易受潮，我多搬了一綑放在灶邊。', rain: true },
  ],
  qing: [
    '今天有個客人說我端盤子像在舞劍！這是誇我吧？是誇我吧！',
    '我數過了，從灶房到最遠的那一桌，一共二十七步。我的紀錄是三息就跑到！',
    '青嵐山的早飯都是白粥配鹹菜，我連吃了十年！這裡每天吃的都不一樣，也太奢侈了吧！',
    '師兄說我的劍太直了。直有什麼不好？直的最快啊！',
    '今天有個客人把辣椒全部挑出來不吃，我差一點就拔劍了。',
    '{P}，你手上長繭了！跟我的不一樣耶。你看，握劍的繭在這裡，你那個是握鍋鏟的。',
    '我昨天晚上夢到師父拿著戒尺追我，就嚇醒了。',
    '鐵山大哥說要教我喝酒，結果我才喝一口就倒了。你不准笑！',
    '後院那棵桃樹很適合拿來練輕功，可是青苗不准我踩，好小氣喔。',
    '我把工錢都存起來了。等存夠了，我要買一個新的劍鞘——不對，先買十斤辣椒。',
    '練劍的人，手要穩，心要靜。欸，你先不要走過來啦！你一過來我的劍尖就亂晃。',
    '今天我一個盤子都沒有摔！已經連續第九天了！',
    { t: '春天的風是軟的，劍招使出去都輕飄飄的。師父說，這叫順勢。', season: 0 },
    { t: '熱死了！我要去溪裡泡著練劍！你、你不准跟來！', season: 1 },
    { t: '下雪了！不過這算什麼，青嵐山的雪比這裡大十倍！我們在雪地裡站樁，站到鼻子上都積了一層雪。', season: 3 },
    { t: '下雨天最適合練劍了，雨滴就是靶子。我今天刺中了一百三十滴！', rain: true },
    { t: '{P}，以後你要走夜路，我就走在你前面。我沒有說你弱啦，我就是想走在你前面。', aff: [85, 100] },
  ],
  mo: [
    '今天有位客人拿一枚前朝的銅錢付帳。在下捨不得找出去，就自己墊錢換下來了。',
    '掌櫃的字，橫的不平、直的不直。要是不嫌棄，在下每天教掌櫃寫十個字。',
    '算盤珠子該上油了。剛才打到一半卡住，這一筆在下得從頭算過。',
    '在下翻過帳本，下雨天來的客人會少一些，可是進門的人多半都點熱湯。掌櫃，下次下雨，灶上多準備一點吧。',
    '阿蓮姑娘問在下，食譜上寫「鹽少許」，這個少許到底是多少。在下翻遍了書，還是答不出來。',
    '在下昨晚看書看到三更，蠟燭錢……就記在下自己的帳上。',
    '鐵山兄又賒了三筆酒錢，在下替他記成「灶房雜支」了。掌櫃可別說出去。',
    '書上說「治大國若烹小鮮」，煎小魚不可以亂翻。今天看阿蓮姑娘煎魚，真的只翻了一次面。古人果然沒有騙人。',
    '在下寫的菜單被油煙燻得發黃了。也好，總比寫在考卷上有人看。',
    '有客人問在下，讀書人怎麼甘心打算盤？在下請他稍等，先把他那一桌的帳結清了再說。',
    '掌櫃，下個月的柴要漲價，在下已經先訂了三十擔。',
    '夜深了，掌櫃早點休息。剩下的帳，在下明天早上再對。',
    { t: '「春眠不覺曉」……在下今天早上真的睡過頭了，請掌櫃別見怪。', season: 0 },
    { t: '秋闈的日子近了。趕考的車馬從門前經過，在下沒有分心，算盤珠子一顆都沒有撥錯。', season: 2 },
    { t: '冷到呼出來的氣都是白的。在下的硯台也凍住了，得放在灶邊烘一烘。', season: 3 },
    { t: '過節了，在下寫了一副對聯，橫批就用「客似雲來」。掌櫃先看看，寫得還可以嗎？', fest: true },
    { t: '在下最近記帳的時候，常常會多寫出一個名字，是掌櫃的名字。帳本只好重抄一遍。', aff: [85, 100] },
  ],
  miao: [
    '今天有一隻蝴蝶停在我頭上！牠說我很香！',
    '蘿蔔在土裡會偷偷講話喔。它們在比誰比較胖。',
    '人類睡覺為什麼要蓋被子？我都蓋土。',
    '阿蓮姊姊切菜的時候，我有跟菜說「謝謝」。',
    '鐵山打呼好大聲，我以為打雷了，就跑出去等下雨。結果等到天亮都沒有下！',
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
    { t: '到處都是雪，好睏喔。可是我不要睡，睡著了就看不到你們了。', season: 3 },
    { t: '下雨了！下雨了！我可以出去站著嗎？', rain: true },
  ],
  shan: [
    '俺今天擦桌子太用力，把桌面擦出一個印子。小掌櫃，要扣月俸就扣吧。',
    '走鏢的時候，俺一頓能吃十個饅頭。如今吃六個就飽了。老了，罷了。',
    '小掌櫃，門栓俺換了一根新的，跟碗口一樣粗，誰也撞不開。',
    '今天有個客人的馬，蹄鐵鬆了，俺順手替他敲緊了，沒收錢。',
    '阿蓮那丫頭說俺偷喝料酒。俺那是替她試味道！',
    '掃地這種活，俺以前瞧不上。現在一天不掃，就渾身不自在。',
    '江湖上的事，十件有九件是為了一口氣，剩下一件是搶飯吃。不說了，小掌櫃，喝一杯？',
    '俺這雙手劈過人，也劈過柴。還是劈柴踏實。',
    '小掌櫃，夜裡要是聽到屋頂有動靜，別怕。八成是蘇嵐那孩子又在練劍。',
    '俺年輕的時候也想過娶媳婦。後來走鏢，就不敢想了，怕人家天天替俺等門。',
    '酒是好東西，就是一個人喝沒意思，喝到後來，連酒都涼了。',
    '俺娘說，吃飯的時候不許嘆氣。俺就先忍著，等喝酒的時候再一起嘆。',
    { t: '這天熱得俺想打一桶井水，整桶從頭上澆下去。', season: 1 },
    { t: '入冬了。以前走鏢，最難熬的就是這幾個月。大家房間的門窗，俺都糊上新紙了。', season: 3 },
    { t: '過節嘛，就是要喝個夠！小掌櫃，今天不許攔俺。', fest: true },
    { t: '一下雨，俺的舊傷就發酸。沒事，兩杯酒下肚就好了。', rain: true },
    { t: '小掌櫃，俺是個粗人，不會說話，就這麼一句。你在哪裡，俺就守在哪裡。', aff: [85, 100] },
  ],
  jiu: [
    '那桌書生盯著奴家看了半個時辰，菜都看涼了。你該謝謝奴家，他們後來又多點了兩壺茶。',
    '人間的胭脂越做越好了。五百年前只有紅的和更紅的。',
    '小掌櫃，你身上有灶火的味道。躲什麼，過來讓奴家再聞聞。',
    '道士的符有什麼好怕的？呵，那個{小道姑|小道士}畫的符，奴家都拿來當書籤。',
    '三個朝代的月亮奴家都見過。今晚的嘛……酒好，算它最圓。',
    '青苗那孩子，都三百歲了，還相信銅板種下去會發芽。真讓奴家羨慕。',
    '狐狸是不吃素的。不過阿蓮那道豆腐太香了，奴家可以假裝沒發現裡面沒有肉。',
    '你們人說「狐媚」，是罵人的話。奴家倒覺得，那是在誇奴家有本事。',
    '活得久了，別的都好，就是記性太好，想忘的事一件都忘不掉，真麻煩。',
    '今天有個孩子問奴家是不是仙女，奴家說是。結果他娘馬上把他拎走了。',
    '小掌櫃，替奴家梳個頭？逗你的，臉紅什麼。',
    '客棧屋頂的瓦片有一千三百二十七片。奴家數過很多次。',
    { t: '春天的狐狸愛睏。今天誰也別叫奴家招呼客人。', season: 0 },
    { t: '秋天的月亮最勾人。小掌櫃，上屋頂陪奴家喝一杯？', season: 2 },
    { t: '冷？狐狸不怕冷。不過你要是想借尾巴取暖……一條十文。', season: 3 },
    { t: '人間的節慶奴家最喜歡。燈一亮，誰是人誰是妖，哪個分得清？去，替奴家買盞燈來。', fest: true },
    { t: '這五百年裡，奴家就只等過一個人，現在不等了。小掌櫃，過來坐。', aff: [85, 100] },
  ],
  tie: [
    '少掌櫃！鍋鏟的柄我換成鐵的了！咦，會燙手？啊。',
    '今天有個客人的劍鞘裂了，我拿錘子敲三下就修好了！可是他嚇得不敢拿回去。',
    '打鐵的人手上都是疤。你看這個，是我七歲的時候偷偷打第一把刀，燙到的！',
    '阿蓮姊說我切菜像劈柴。可是劈柴很快啊？',
    '我爹說，好鐵要千錘百鍊，人也一樣！可是人會痛啊。',
    '後院的井繩快斷了，我打了條鐵鍊換上。現在打水有點重，鐵山大哥說剛好練臂力。',
    '隕鐵磨亮以後，會泛一層藍色的光！那種藍……哎呀，我不會講，反正很漂亮！',
    '我力氣大，小時候都沒有人敢跟我玩。還是這裡好，要搬重的東西，大家都會來找我！',
    '少掌櫃的菜刀，我磨到能剃鬍子了！你沒有鬍子？那削水果吧！',
    '鐵好不好，聽聲音就知道。你敲敲看這口鍋——噹！你聽，多清脆！',
    '我不會繡花，也不會梳頭，只會掄錘。嫁不出去？哼，嫁不出去就算了，我去打鐵！',
    '今天的辣椒不夠辣！我要去跟艾山大哥借他的！',
    { t: '夏天打鐵最要命，爐子一開，我能流掉三斤汗。然後吃五碗飯補回來！', season: 1 },
    { t: '冬天最好了！全客棧最暖的地方就是我的爐子邊，大家都來烤手。', season: 3 },
    { t: '這種天氣，鐵最容易生鏽了。我把大家的刀都上了一層油。', rain: true },
    { t: '少、少掌櫃！你的手借我一下，我量個尺寸。……沒、沒有要打什麼啦！你不要問！', aff: [85, 100] },
  ],
  xuan: [
    '少掌櫃，貧道今天替三位客人算卦，三位都說不準。可見貧道的道行深不可測。',
    '師父說過午不食。貧道想了想，早飯吃晚一點，就不算過午了。',
    '貧道的桃木劍可以切豆腐。阿蓮姑娘不許貧道再這麼做了。',
    '九娘前輩總拿貧道的符當書籤……貧道敢怒不敢言。',
    '道觀的鐘每天寅時就敲。下山以後沒人敲鐘，貧道睡到了日上三竿。無量天尊，真舒服。',
    '貧道夜觀天象，明日……呃，有雲，看不清。',
    '畫符的硃砂用完了。貧道拿辣椒粉試了試，符還沒畫完，貧道先哭了。',
    '師兄們背經，背一遍就會。貧道背一百遍，第二天還是會忘。不過阿蓮姑娘的菜單，貧道倒是全都記得，要不要背給你聽？',
    '少掌櫃要是晚上怕黑，貧道可以在門口念經。……太吵？好吧。',
    '貧道想通了！鬼怕惡人，惡人怕餓，所以開飯館的功德最大。師父怎麼沒教過？',
    '今天有個小孩問貧道會不會飛。貧道就跳了一下。',
    '修道之人不該有口腹之慾……咳，紅燒肉不算。紅燒肉是緣分。',
    { t: '春天到了，陽氣正旺，正是修行的好時候。貧道決定……從明天開始。', season: 0 },
    { t: '入秋以後陰氣重，少掌櫃晚上少出門。真的要出門，就把貧道帶上，貧道……站在你後面。', season: 2 },
    { t: '天寒地凍，道袍又不擋風。貧道在裡面多穿了兩件，反正師父看不見。', season: 3 },
    { t: '過節嘛，貧道替客棧寫了一篇祈福的文章。字……比畫符端正一點。', fest: true },
    { t: '少掌櫃，貧道昨天晚上卜了一卦，問的是姻緣。卦象說「近在眼前」。貧道道行淺，不、不知道準不準。', aff: [85, 100] },
  ],
  jinling: [
    '今天那道菜起鍋慢了一點點。沒有人吃得出來？我吃得出來！',
    '哼，阿蓮的湯是不錯。我只是剛好路過灶台，剛好喝了三碗。',
    '金鼎樓的碗都是官窯燒的，這裡的碗還缺了口。可是用缺口的那只碗盛飯，吃起來就是比較香。真奇怪。',
    '{P}，你拿筷子的姿勢不對！過來，我教你。只教一次！',
    '有客人說我的蝦餃「有家的味道」。哼，我家才不是那個味道。……不過算他會說話。',
    '看什麼，吃你的。我站在這裡，又、又不是在等你吃完！',
    '糖放多了會膩，放少了又沒有味道。今天這鍋……算了，重煮！',
    '艾山那個大鬍子居然說我的刀工「還可以」。還可以？我要跟他比切羊肉！',
    '今天甜品不小心多做了一份。丟掉太可惜了，你吃掉。',
    '我爹要是看到我擠在這種小灶前面炒菜，大概會氣昏。哼，想到就有點開心。',
    '點心要趁熱吃。你每次都放涼了才吃，是不是故意氣我？',
    '這個月我想了三道新菜，有兩道失敗了。不准問我是哪兩道。',
    { t: '春天的蝦最嫩。今天的蝦餃，是我這個月最滿意的一籠。', season: 0 },
    { t: '天氣這麼熱還要守著蒸籠，我真是瘋了。喂，井裡冰著杏仁豆腐，你自己去拿。', season: 1 },
    { t: '過節的點心要做一百二十個。你來幫忙包，包醜的自己吃。', fest: true },
    { t: '冬天手好冷，擀皮的時候手指頭都是僵的。……你、你幹嘛握過來！', season: 3 },
    { t: '我做了十年的菜，都是做給「客人」吃的。現在每做一道，我都會先想你喜不喜歡。……煩死了。', aff: [85, 100] },
  ],
  shenyan: [
    '今天巡街，沒有出什麼事。沒有事最好。',
    '鎮東王家的雞，又跑到李家的院子裡去了。這個案子，我已經斷了三次。',
    '少掌櫃，後門的鎖鬆了，我已經修好了。',
    '有人問我，為什麼端菜的時候手還按著鐵尺。……習慣了。',
    '那個說書的老是拿我當段子講。我沒有「一腳踹飛三個山賊」，是兩個。',
    '鐵山前輩的拳腳是真功夫。我向他請教了一手擒拿，摔得不輕，可是很值得。',
    '公門的人不可以收禮。你們灶房每次多給我的那勺辣油……我都記在帳上了。',
    '我不擅長說笑。昨天試著說了一個笑話，結果青苗哭了。',
    '捕快的靴子壞得最快。這已經是第三雙了。',
    '夜裡要是有動靜，我會先醒。你們安心睡。',
    '查案跟做菜差不多，急不得，要把線頭一根一根理清楚。',
    '今天有個孩子說長大要當捕快。我叫他先把飯吃完。',
    { t: '開春以後流民多，我在鎮口多巡了兩趟。客棧要是有剩飯，別倒掉。', season: 0 },
    { t: '入秋了。十七年前也是這個時節……沒事。再來一碗麵。', season: 2 },
    { t: '下雪的夜裡最容易出事。今晚我守前門。', season: 3 },
    { t: '節慶的時候人多，扒手也多。少掌櫃，錢袋要繫緊一點。', fest: true },
    { t: '雨天的腳印清楚，好查案。……可是也容易想起舊事。', rain: true },
    { t: '我不會說好聽的話，只會站在你看得到的地方。這樣算不算？', aff: [85, 100] },
  ],
  ruyan: [
    '今天有位客人說了一個鬼故事，裡面有三個地方說不通。我替他補好了，所以現在是我的故事了。',
    '少掌櫃，你知道說書的最怕什麼嗎？最怕說完以後，沒有人問一句「後來呢」。',
    '我這塊醒木是棗木做的，跟了我十二年，都拍出裂痕了。再拍下去，就要換一塊新的囉。',
    '我把鐵山大哥走鏢的事編成了書。他聽完很滿意，說主角比他本人還要威風。',
    '說書人就是靠嗓子吃飯的。阿蓮燉給我喝的梨湯，比藥鋪裡的什麼藥方都有效。',
    '沈捕快不准我再說「一腳踹飛三個山賊」那一段。所以我改成了五個。',
    '你有沒有發現？客人聽書聽到最緊張的地方，連菜都忘了夾。我最愛看他們那個樣子。',
    '別人書裡的掌櫃，出場只會說一句「客官裡邊請」。我偏要寫一本，讓掌櫃從頭演到尾。',
    '每個人心裡都有一段不肯說的故事。不急，我泡一壺茶，等他們自己想說。',
    '今天我說到一半忘詞了，只好把醒木一拍：「欲知後事如何——」結果全場還叫好呢，嘻。',
    '摺扇上的字是我自己題的：「信不信由{你}」。',
    '我問九娘，她活了五百年，有什麼故事可以說。她說一個故事換一壺酒。我把荷包都掏空了，她才講了一個開頭。',
    { t: '春天適合說才子佳人，秋天適合說俠客，冬天嘛——圍著爐子說鬼。', season: 3 },
    { t: '夏天晚上乘涼，大家最愛聽鬼故事。今晚我準備了三段，保證聽完以後，沒有人敢自己去上茅房。', season: 1 },
    { t: '逢年過節就要說團圓的書。一散場，客人賞錢都給得特別爽快，因為他們急著回家呢。', fest: true },
    { t: '你聽，這雨打得多整齊。今晚說書的鑼鼓錢可以省下來了。', rain: true },
    { t: '我寫過一百個結局，沒有一個是我自己的。……少掌櫃，這一個，我想跟你一起寫。', aff: [85, 100] },
  ],
  aishan: [
    '少掌櫃，你們的筷子太難用了！我今天夾豆腐，掉了七次。',
    '你們這裡的人拿水洗地！我第一次看到，差點哭出來。在沙漠，水比金子貴啊！',
    '我的鬍子裡有孜然的味道。不是沒洗，是洗不掉！',
    '駱駝會記仇，也會記恩。你只要餵過牠一次，牠老遠就認得你！',
    '金鈴小師傅說我的刀工粗。我的刀是拿來切整隻羊的，她的刀是拿來切蝦的，怎麼會一樣！',
    '在我們那裡，客人進了帳篷，三天之內都不會問他從哪裡來。先讓他吃飽飯。',
    '今天我教青苗唱歌。她唱的調子，連駱駝都會迷路。',
    '饢要貼在土爐的壁上烤，才會又脆又香。放在鍋子裡煎的，那叫餅！',
    '你們說「人是鐵，飯是鋼」。我們說「肚子空的人，耳朵也是空的」。',
    '沙漠的星星很低，好像伸手就抓得到！這裡的掛得比較高。不過沒關係，在屋頂上都有人陪我看！',
    '我會說四種話。罵人的話會七種。',
    '少掌櫃太瘦了！來，這塊肥的給你。不許說不要。',
    { t: '這裡的春天會下「毛毛的雨」。我們那裡的雨一年下一次，一次下完。', season: 0 },
    { t: '熱？哈！這不叫熱。我們那裡的夏天，雞蛋放在沙子上就熟了。', season: 1 },
    { t: '冬天了。在綠洲，這時候全家圍著火爐，一鍋手抓飯吃到天亮。今晚我來煮！', season: 3 },
    { t: '過節要跳舞！不會？沒關係，跟著我的腳，一、二、轉——', fest: true },
    { t: '我們那裡，男人把第一塊烤好的肉給誰，就是把心給誰。少掌櫃，你吃了我很多第一塊了！', aff: [85, 100] },
  ],
  baizhi: [
    '舌頭伸出來。……舌苔這麼厚，今晚不准吃宵夜。',
    '鐵山大哥的腰傷是老毛病了。我每三天給他貼一次膏藥，他每次都喊得像殺豬。',
    '今天有位大娘硬要塞診金給我。我收了她兩顆雞蛋，給灶房了。',
    '青苗把我曬的陳皮當零嘴吃了半斤。算了，至少不會咳嗽。',
    '重病我不怕，就怕病人不說實話。你也一樣，哪裡不舒服就講。',
    '藥碾子借給灶房磨過一次花椒，現在我的藥都帶著麻味。是誰幹的，我心裡有數。',
    '行醫的人看慣了生死，照理說心早就該硬了。可是每次有人沒救回來，我還是睡不著，大概是學藝不精。',
    '你這個時辰還不睡，肝是不要了？',
    '我藥方上的字太醜，藥鋪掌櫃說是鬼畫符。玄塵聽了，端著碗就坐過來，說總算有人跟{她|他}一樣了。',
    '甘草是藥裡的和事佬，哪一帖都少不了它。……看什麼，在說你。',
    '我走過十七個縣。水最甜的是這裡，人最吵的也是這裡。',
    '把手伸出來。這回不把脈，你手上的燙傷該換藥了。',
    { t: '開春了，什麼病都跟著來。我煮了防風寒的茶，就放在灶上，每人一碗，不准剩。', season: 0 },
    { t: '天氣這麼熱，我請灶房每天熬酸梅湯。看到誰的臉色發白，馬上叫我。', season: 1 },
    { t: '秋天乾燥，容易咳嗽。梨、百合、蜂蜜……阿蓮知道怎麼燉，我只負責逼你們喝。', season: 2 },
    { t: '天冷了，把這個藥囊掛在身上，可以驅寒。每個人都有，不是特地替你縫的。……你的那個，針腳細一點而已。', season: 3 },
    { t: '雨天濕氣重，關節不好的人最難受。我去看看鐵山大哥。', rain: true },
    { t: '我替人把脈把了這麼多年，很少把自己的。……剛才試了一下。你先出去。', aff: [85, 100] },
  ],
  moyu: [
    '今天客人很多。耳朵有點累。',
    '後院有刺蝟。別趕牠，牠吃蟲。',
    '弓弦要常換。舊弦會騙人，要等到拉滿的時候才斷。',
    '鐵山大哥問我能不能射中銅錢的眼。……能。可是浪費箭。',
    '你們說話，我都在聽。只是不知道什麼時候該接話。',
    '山裡的路，我閉著眼睛也能走。可是鎮上的巷子，我已經迷路三次了。',
    '不要看獵物的眼睛。看了，手會慢。',
    '阿蓮給我盛的飯，底下總是多埋了兩塊肉。我沒有說，可是我知道。',
    '風從東邊來，帶著{季:艾草|薄荷|桂花|陳皮}的味道。是白芷在{季:曬|曬|曬|烘}藥。',
    '打獵要等。一等就是一夜。……我不怕等。',
    '今天端菜沒有灑。比昨天好。',
    '城裡的人說話喜歡繞圈子。聽到一半，我就出去了。',
    { t: '春天不打獵，母獸都帶著小的。', season: 0 },
    { t: '蟬太吵了。山裡的蟬沒有這麼吵。', season: 1 },
    { t: '秋天的鹿最肥。獵到了，留一條腿給灶房。', season: 2 },
    { t: '雪地上的腳印最清楚。今早有兔子來過後門，三隻。', season: 3 },
    { t: '下雨的時候，山是香的。……我想帶你去聞一次。', rain: true },
    { t: '我不太會說話。……你走路的聲音，隔著整條街我也認得。', aff: [85, 100] },
  ],
  aniu: [
    '少掌櫃！米缸俺添滿了，水缸也挑滿了，柴也劈好了！還有啥？',
    '今天碼頭的老張問俺，客棧的飯是不是真的吃得飽。俺說，吃得飽！俺就是證人！',
    '俺學會寫「牛」字了。阿蓮姊說，上面那一撇像牛角，俺一下就記住了。',
    '俺學鐵山大哥蹲馬步，能蹲一炷香了！就是腿抖得停不下來。',
    '有個客人的扁擔斷了，俺替他把兩擔貨挑到了鎮口。他要給俺錢，俺沒要。',
    '俺娘說，力氣是老天爺給的，要拿來幫人，不能拿來欺負人。俺、俺一個都沒欺負過！',
    '白墨先生請俺幫忙搬帳本。俺一看那麼多字，頭都暈了。',
    '嘿嘿，今天的滷肉飯，阿蓮姊給俺淋了兩勺滷汁。',
    '俺睡覺打呼嗎？墨羽哥昨晚睡到屋頂上去了。',
    '少掌櫃，你的肩膀太薄了，挑不了擔子。沒事，俺挑。',
    '俺小妹託人帶了一雙鞋墊給俺，上面繡了一頭牛，醜死了！不過俺天天都墊著。',
    '碼頭的船老大說俺傻，把工錢全都寄回家。可是俺娘收到錢會笑啊，傻就傻嘛！',
    { t: '插秧的時候到了。俺有點想回去幫忙，可是二弟在信上說不用，今年家裡請得起幫工了！', season: 0 },
    { t: '大熱天扛貨，汗流得衣服都鹹了。少掌櫃，井水俺可以喝三瓢嗎？', season: 1 },
    { t: '天冷了，不過俺不怕冷！俺娘說，俺從小就像個小火爐。少掌櫃，你的手冷不冷？俺幫你搓一搓。', season: 3 },
    { t: '過節了！俺託人帶了一包糖回家。弟妹們肯定搶破頭，嘿嘿。', fest: true },
    { t: '少、少掌櫃，俺嘴笨。俺就是……每天收工就想先看到你。飯、飯也想啦！', aff: [85, 100] },
  ],
});

// ============================================================
//  住客追加台詞
// ============================================================
Object.assign(LODGER_LINES_MORE, {
  farmer: ['今年雨水夠，田裡的東西長得很好。就是來鎮上一趟太遠了，鞋子又磨破了一雙。', '掌櫃的，你們後院那幾畦菜，種得比我自己田裡的還講究。', '我女兒要出嫁了，我來鎮上幫她買幾尺紅布。', '鎮上的東西樣樣都貴，就你們這裡的飯給得最實在。', '這枕頭裡面塞的是蕎麥殼吧？我一聞就知道。', '我帶的乾糧硬得跟石頭一樣，咬都咬不動。幸好有你們這碗熱湯。', '聽說荒山那邊晚上不太平，我趕路都特地繞遠一點。'],
  kid: ['我可以摸那隻貓嗎？', '爹說住客棧要聽話，不然會被掌櫃的留下來洗碗。是真的嗎？', '你們的包子裡面有湯！燙到我舌頭了！', '我長大也要開客棧，這樣就可以天天吃好吃的。', '樓梯會嘎吱嘎吱叫，好好玩！', '那個{姊姊|哥哥}端盤子跑好快，{她|他}是不是會武功？', '我睡不著……可以再吃一塊糕嗎？'],
  scholar: ['一個人在外地，最怕半夜醒過來。剛才在下醒了一次，看到貴店的燈還亮著，心裡就踏實了。', '在下帶的書箱比行李還重，讓店家見笑了。', '傍晚的時候聽貴店的帳房念了半句詩，下半句在下想到現在，還是對不上來。', '這次要是考上了，在下一定回來替貴店題一塊匾。', '同窗都說考場跟戰場一樣。那在下得先把糧草備足，麻煩再添一碗飯。', '這件衣裳是出門前我娘縫的，袖子留得太長，她說怕我還會再長高。', '讀書人不該貪吃。……咳，那個，再來一碟花生。'],
  wanderer: ['提著刀過日子過久了，聞到飯香，第一個念頭就是有沒有人下藥。沒有？那再來一碗。', '掌櫃的，你們那位擦桌子的大漢下盤很穩，是練過武的吧？', '江湖上的客棧，十間有九間是黑店。你這間，是剩下的那一間。', '這把劍跟了我十年，從來沒有離開過我的手。今天晚上放在你們櫃檯，替我看著。', '我欠一個人一頓飯，找了他三年。等我找到的時候，他墳上的草都長得很高了。', '晚上要是聽見屋頂有腳步聲，不用怕，多半是跑江湖的路過。', '好酒。喝了這一壺，明天趕路就有力氣了。'],
  taoist: ['怪了。貧道看你們後院有一股很老的靈氣，少說有三百年了，到現在都還沒散。', '修行的人，喝風飲露就夠了。這碗素麵……咳，就吃這一次，下不為例。', '掌櫃信不信命？貧道是不信的。不過要改命，也得先吃飽才有力氣。麻煩來碗麵。', '貴店門口那道符畫得歪歪扭扭的，貧道還以為是小孩子畫著玩的。伸手一摸才知道，竟然真的有用。', '在山上住久了，日子都忘了算。貧道下山才知道，米價又漲了。', '半夜子時，千萬別照鏡子。……說笑的，早點休息吧。', '最近東南方妖氣很重，掌櫃的晚上要是出門，多帶個人一起走。'],
  merchant: ['這一趟的貨，我押了一半的家當進去，晚上都睡不安穩。你們的安神茶不錯，喝了好睡多了。', '掌櫃的，我走南闖北這麼多年，看一間店都先看茅房。你們這裡這麼乾淨，生意一定不會差。', '京城現在流行吃辣，你們可以多準備一些烈陽菜。', '我們做買賣的，天天在外面吃好的。可是最想吃的，還是家裡那碗不用錢的飯。這一趟還要走很久，一時回不去啊。', '你們那位帳房的算盤打得真快。借我用三天，我出雙倍工錢，怎麼樣？……說笑的，說笑的。', '上次我在別的客棧丟了一匹綢緞。你們這裡的夥計看起來都很老實，我放心多了。', '我在路上聽說有一支沙海駝隊要來，香料的價錢恐怕要跌了。'],
  lady: ['窗外那棵桃樹{季:開花了，真好看。|真好看。它什麼時候才開花呀？|真好看。它什麼時候才開花呀？|積了雪也好看。它什麼時候才開花呀？}', '我是偷偷跑出來的。掌櫃的，可別告訴別人。', '你們的廚娘手真巧，那朵用蘿蔔雕的花，我都捨不得吃掉。', '家裡替我訂了一門親事，可是我連那個人的面都沒有見過。……不說了，這甜湯真好喝。', '走廊上的那盞燈，晚上可以不要吹熄嗎？我……我有點怕黑。', '我想學做菜。可是在家裡，他們連灶房都不讓我進去。', '這裡看到的月亮，跟我家後花園看到的是同一個呢。……有點想家了。'],
  official: ['本官一路走來，到處問百姓過得好不好，聽到最多的就是一個「餓」字。', '你們這裡的米又香又飽滿，看來桃溪鎮的收成不差。', '衙門的公文堆得跟山一樣高，還是坐在你們店裡喝茶舒服。', '你們店裡那位捕快做事很有分寸，衙門裡難得有這樣的人。', '本官做官二十年，去過的宴席數都數不清，菜名卻一道也沒有記住。只有老母親煮的那碗麵，到現在都還記得味道。', '貴店收留的這些夥計，來歷都不簡單吧？掌櫃放心，本官今天只吃飯，不問案。', '這裡的百姓待人和氣。回京以後，本官會照實往上報。'],
  critic: ['這道湯，火候過了一點點。……算了，再盛一碗來。', '老夫年輕的時候也想當廚子，可惜舌頭太挑，手又太笨。', '天底下的館子，老夫只記得兩種：想再來的，還有不想再提的。', '好廚子做菜是做給客人吃的，有些人做菜，是做給自己看的。……放心，老夫不是在說你們。', '你們那位廚娘的刀工有來歷，老夫一吃就知道。不過你放心，老夫不會多問。', '嗯，連盤子邊上的油都擦乾淨了，講究。再上一道。', '老夫寫了三十年的食評，得罪過的人，可以坐滿你這間大堂。'],
  immortal: ['後院那棵桃樹底下，埋著一個很久以前的願望。我剛才摸了摸樹幹，它還在。', '小友，你灶裡的火，比許多洞府的丹爐還旺。', '我上次路過的時候，這裡還是一間賣麵的草棚子。那是多少年前的事了？', '成仙以後，我的舌頭就鈍了，吃什麼都沒有味道。難得在你們這裡，又嚐得出鹹淡了。', '屋樑上有一位老朋友的氣息。你替我向那位八條尾巴的問聲好。', '你們凡人總想長生不老。我認識幾位長生不老的，整天都在閉關打坐，連坐下來好好吃頓飯的工夫都沒有。', '今天晚上的星星有些亂，恐怕天門那邊又不安分了。'],
  traveler: ['我的家鄉在很北的地方，{季:現在雪都還沒融完呢|那裡的夏天很短，晚上還要蓋棉被|這時候已經在下雪了|這時候的雪積得比人還高}。', '一路上住過的客棧，有的只給冷飯吃。你們這裡連洗腳水都是熱的。', '我在找一個人。等找到了，我就可以回家了。', '我的鞋底都磨穿了，你們鎮上哪裡有人在修鞋？', '出門在外，好的壞的我都吃過了。可是晚上作夢，夢到的還是家裡那口破鍋煮出來的飯。', '你們的夥計笑起來不像是裝的。我住過的店很多，這個我看得出來。', '明天又要趕路了。下次路過的時候，我還要來住你們這裡。'],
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
      { hint: '婆婆在翻櫃子，不知道在找什麼舊東西', aff: 35,
        lines: [['narr', '孫婆婆半個身子都探進了櫃子，從最裡頭抱出一只發黑的錫罐。她先用袖口把罐口擦乾淨，才揭開蓋子，裡面是一塊用紅紙包著的茶餅。'], ['sunpo', '別看這罐子黑漆漆的，婆婆可是藏得死緊。要是不藏好，早就被店裡那幾個小夥子拿去墊桌腳、壓酸菜嘍。'], ['sunpo', '這塊餅啊，是我家那口子最後一趟出門前焙的。四十年前的事嘍，他那一趟出去，人就沒有回來。同一年，街上最好的茶館「聽雨軒」也關了門，我看了難過，就把餅收進這只罐子裡了。'], ['sunpo', '那條街上十七間茶館啊，後來一間接著一間關門，總共關了十六間。'], ['player', '剩下的那一間呢？'], ['sunpo', '那一間啊，就是婆婆的「一壺春」嘛。撐了四十年，最後也還是關門嘍。'], ['sunpo', '這塊餅我一直捨不得開。我總覺得只要一打開，那條街就真的沒了，我家那口子……也就真沒了。'], ['player', '那就先不要開。婆婆想留多久，我們就留多久。'],
        ['narr', '她照原來的摺痕把紅紙包回去，四個角都壓平了，又用手掌在上面按了按。']],
        reward: { aff: 4 } },
      { hint: '她想再聞一次當年的茶香', aff: 50, need: { item: { tea: 4 } },
        lines: [['narr', '你請婆婆教你照聽雨軒的法子焙茶。她把茶葉攤開來，一片一片地挑。你嫌太慢，伸手想抓一大把，手背上馬上挨了一竹筷。'], ['sunpo', '急什麼？聽雨軒的掌櫃姓顧，整條街就數他的手最巧。連他焙茶都要「三揀三焙」，挑一遍、焙一遍，老老實實來三回。'], ['sunpo', '那年鬧旱災，茶價翻了五倍。好多茶館為了撐下去，都往茶裡摻樹葉，就他不肯。'], ['sunpo', '他說：「客人掏的是茶錢，我的難處關人家什麼事？」結果呢，頭一個關門的就是他。'], ['narr', '揀好的茶葉攤在竹篩上，放在灶邊慢慢焙。過了一炷香的工夫，滿屋子都是茶香。茶泡好以後，你把第一杯端給了婆婆。'], ['sunpo', '……喲，香。以前一走進那條街的街口，聞到的就是這股茶香。'], ['sunpo', '嗯，還行，沒偷摻後院的桃樹葉。乖孫啊，老實做生意是會吃虧的，顧掌櫃就虧到關門了。可是都過了四十年，你去鎮上隨便找個人問，誰不記得聽雨軒？']],
        reward: { aff: 5, attr: ['charm', 3] } },
      // v245：她為什麼想通了，要把茶餅拿出來喝
      { hint: '有人聞著焙茶的香味，一路找到櫃檯來', aff: 58,
        lines: [['narr', '這陣子茶賣得多，灶邊一整天都在焙茶。下午，一個揹著行李的姑娘在門口站住，鼻子動了兩下，跟著香味一路走到櫃檯前面。'],
          [NPC245.gu, '請問，這茶是誰焙的？這個味道，我只有在家裡聞過。'],
          ['sunpo', '是婆婆教的。這是一間老茶館的法子，叫聽雨軒。妳年紀這麼輕，沒聽過吧。'],
          [NPC245.gu, '聽過。聽雨軒的掌櫃是我爺爺。'],
          ['narr', '孫婆婆手裡的茶壺歪了一下，茶水灑在櫃檯上。'],
          ['sunpo', '顧掌櫃的孫女啊。他關了門，躲到哪裡去了？也不跟老鄰居說一聲。'],
          [NPC245.gu, '回鄉下種茶。沒有茶館了，他還是天天三揀三焙，焙好就拿去送鄰居。前年冬天過世的。'],
          ['narr', '姑娘從包袱裡拿出一張包茶的紙，摺痕都快磨破了，上面用小字寫著幾個名字。'],
          [NPC245.gu, '關門那天，爺爺壓了一塊茶餅。他說哪天回桃溪來，要請這幾個老朋友一起開。'],
          ['narr', '孫婆婆把那張紙拿得遠遠的，瞇著眼睛看。'],
          ['sunpo', '賣糕的蔡胖子……走嘍。打更的阿財也走嘍。還欠婆婆七碗茶呢，溜得倒快。'],
          [NPC245.gu, '我剛才一路問過來，都不在了。最後這一個沒有寫名字，只寫「街尾的小嫂子」，問誰都不曉得是誰。婆婆，您認得她嗎？'],
          ['sunpo', '認得。小嫂子今年七十嘍。'],
          ['narr', '姑娘看看那張紙，又看看她。孫婆婆已經把水壺提起來了。'],
          ['sunpo', '那塊餅呢？妳帶來了沒有？婆婆去燒水。'],
          [NPC245.gu, '……沒有了。爺爺病的時候說想喝，我們拿出來一看，裡面早就被蟲蛀空了，手一碰就碎成了粉。'],
          ['narr', '孫婆婆提著那壺水，又放了回去。'],
          ['sunpo', '那他一口都沒有喝到？'],
          [NPC245.gu, '沒有。他倒了一碗白開水，聞著這張紙喝完的，還說火候剛好。'],
          ['sunpo', '白開水哪來的火候。……一輩子不肯騙客人，倒騙起自己的孫女來了。'],
          ['narr', '她包了一大包新焙的茶，塞進姑娘的行李裡。'],
          ['sunpo', '回去泡一碗，倒在他墳前。跟他說，帖子婆婆收到嘍。'],
          ['narr', '人走遠了。孫婆婆從櫃子最裡頭抱出那只發黑的錫罐，沒有打開，把耳朵貼了上去。'],
          ['player', '婆婆，妳在聽什麼？'],
          ['sunpo', '聽聽看有沒有蟲。'],
          ['sunpo', '……沒有。還好，還來得及。']],
        reward: { aff: 4, attr: ['charm', 2] } },
      // v233：等 CG 上的六個人都住進客棧才演；八月還湊不齊就照舊演，只是沒有那張圖
      { hint: '等一個人多的日子，她有東西要給大家', aff: 65, all: SUNPO_TEA, cond: () => SUNPO_TEA.every((x) => G.companions[x]) || G.day >= SD(8, 1),
        lines: [['narr', '這天打烊以後，孫婆婆把夥計們一個個叫到大堂。大家一看，桌上擺著那塊紅紙茶餅。'], ['sunpo', '老婆子想通了。茶焙出來就是要給人喝的，我把它供在櫃子裡四十年做什麼？今天就開來喝！'], ['narr', '孫婆婆拿茶刀貼著餅邊一撬，收了四十年的老茶餅就裂成了兩半。滾水一沖下去，茶湯紅得透亮。'],
          ['narr', '壺小，碗多。她兩隻手捧著茶壺，一碗接著一碗倒過去，一滴也沒灑在桌上。'],
          ['lian', '好香喔……聞起來是下雨天的味道呀。'], ['sunpo', '這一壺，敬那條街上的十七間茶館。'],
        ['sunpo', '也敬我家那口子。他出門的時候說，這塊餅等他回來再一起喝。婆婆等了四十年，不等嘍，今天就替他喝了。'],
          ['sunpo', '他那個人嘴刁，我泡的茶，他只肯喝第一碗。喏，今天這碗就是第一碗。……死老頭子，便宜{你}嘍。'],
          ['sunpo', '剩下半塊就擱在雲來客棧。往後誰吵了架、誰想家了，就自己掰一角泡來喝，不用問過婆婆。'], ['narr', '茶一泡接著一泡，沒有人喊睏。沖到第七泡，喝起來還是甜的。'], ['player', '婆婆，這都第七泡了，怎麼還這麼甜？'], ['sunpo', '他嘴刁嘛。自己焙的茶要是不甜，他才不肯讓婆婆收起來。']],
        reward: { aff: 8, rep: 60, items: { tea: 6 } } },
    ],
    backstory: [
      '孫婆婆本名孫采薇，十九歲嫁進桃溪鎮。丈夫是茶商，在他們成親的第十一年，運茶的路上遇到山洪，沒能回來。她沒有改嫁，用丈夫留下的半車茶，在街尾開了一間茶館，一共只有四張桌子。',
      '那條街最熱鬧的時候有十七間茶館。大旱那年茶價飛漲，同行有的摻假，有的關門。她除了賣茶，還替人說親、作保、寫家書，就這樣撐了四十年。鎮上有一半的親事，是在她的茶桌上談成的。',
      '聽雨軒的顧掌櫃也留了一塊茶餅，要請的人都寫在包茶的紙上，最後一個是「街尾的小嫂子」，就是她。他留到臨終想喝，餅早就被蟲蛀空了。孫婆婆聽他的孫女說了這件事，才把自己那一塊拿出來，泡給整間客棧的人喝。',
      '少掌櫃的爹和叔父小時候常來偷茶點吃。她看見了也不說破，每次都在窗台上多擺一塊。茶館收了以後，門口那塊招牌也不知道去了哪裡。',
    ],
  },
  // ---------- 紅綃 ----------
  hongxiao: {
    title: '沒跳完的那一折', teaser: '她每次練到同一個地方，都會停下來。',
    start: { aff: 40 },
    steps: [
      { hint: '夜裡的大堂，有人反覆練著同一段舞', aff: 40,
        lines: [['narr', '紅綃的舞又斷在同一個轉身上。她轉到一半，兩條長袖就纏在一起，差點把自己絆倒。她站在原地喘氣，瞪著自己的腳尖。'], ['hongxiao', '你又在偷看。柱子後頭那半截衣角是誰的？當姑奶奶瞎了啊？'], ['hongxiao', '算了，要看就看。這一折叫《焚衣》，是我娘編的舞。最後一個動作還沒教我，她就過世了。'], ['player', '所以妳每次跳到這裡，就停住了？'], ['hongxiao', '我不知道後面要怎麼接。往左轉，袖子會纏住。往右轉，袖子也會纏住。'], ['hongxiao', '戲班裡的人都說，那一下根本跳不出來，是我娘病得糊塗了，自己亂編的。'], ['hongxiao', '我不信。她跳了一輩子，沒亂過一步，不可能編一個跳不出來的動作。']],
        reward: { aff: 4 } },
      { hint: '她需要一個肯陪她熬夜的人', aff: 55,
        lines: [['narr', '你陪紅綃把整折《焚衣》從頭拆了一遍。她跳一拍，你數一拍，一直拆到半夜。燈油添了兩次，你的嗓子也喊啞了。'], ['hongxiao', '慢了半拍！少掌櫃，姑奶奶一隻腳還懸在半空呢，你喘什麼氣？……等等，不對。這裡往左轉，袖子還是會纏住。'], ['player', '往右轉也一樣會纏住。那如果不往左，也不往右呢？'], ['hongxiao', '……什麼意思？'], ['player', '我不懂跳舞，只是在想，妳娘編這一折的時候，旁邊有沒有別人？'], ['narr', '紅綃的袖子垂了下來。她想起娘教她這一折的時候，每次跳到這裡，手都會抬起來，掌心朝下，搭在半空中。那個高度，底下剛好放得下另一個人的手。'], ['hongxiao', '……這是雙人舞。最後那一下不用轉，是要往後倒，得有人在後面接住她。'], ['hongxiao', '可是我爹在我出生以前就走了。她等了一輩子，沒人來接。所以她每次上台，都只能跳到這裡。'], ['hongxiao', '這件事，她一個字都沒有跟我說過。我還一直以為，是我自己跳得不好。'],
        ['player', '那最後這一下，我來接。'],
        ['hongxiao', '你接得住再說。明天開始練。你敢摔到姑奶奶，我就把你的算盤拆了，珠子一顆一顆扔進灶裡！']],
        reward: { aff: 6, attr: ['art', 3] } },
      // v245：不敢往後倒 → 曲子裡少了最後一拍（到夜市找琴師老徐，在當地演）
      { hint: '最後那一下，她老是自己站住', aff: 62,
        lines: [['narr', '打烊以後，你們把最後那一下練了十幾遍。每一遍都一樣，紅綃倒到一半，腰一擰，自己又站住了。'],
          ['player', '又站住了。我手都伸出去了。'],
          ['hongxiao', '我知道！又不是我要站的，是腿自己動的。'],
          ['hongxiao', '我是在船上學的舞。船一晃，沒站穩的就掉進河裡，自己游回來，鑼鼓都不會停。'],
          ['hongxiao', '後來再大的浪我都站得住。班主到處跟人吹牛，說他班裡有個丫頭，推都推不倒。'],
          ['player', '那今天先不跳舞了。'],
          ['narr', '你從樓上搬來兩床棉被，鋪在她身後。紅綃拿腳尖踢了踢。'],
          ['hongxiao', '這誰的？怎麼一股蔥味？'],
          ['player', '我的。我昨天在床上吃餅。'],
          ['player', '不用轉圈，也不用甩袖子，就往後倒。我要是沒接好，底下還有棉被。'],
          ['hongxiao', '姑奶奶練了十幾年的舞，你叫我練摔跤？'],
          ['narr', '第一次，她站住了。第二次，她又站住了。第三次，她閉上眼睛數到三，數完又重數了一遍，才直挺挺地倒了下來。'],
          ['narr', '你是接住了，可是沒站穩，兩個人一起坐進了棉被裡。'],
          ['hongxiao', '……難看死了。'],
          ['player', '妳倒下來了。'],
          ['hongxiao', '閉嘴。再來一次。'],
          ['narr', '那天晚上她一共倒了二十幾次。最後一次你接住她，她掛在你手臂上，沒有馬上起來。'],
          ['player', '怎麼了？'],
          ['hongxiao', '腿痠。']],
        reward: { aff: 4, attr: ['art', 2] } },
      { hint: '順水班的琴師老徐，在夜市裡擺攤', aff: 70,
        lines: [['narr', '夜市的角落，琴師老徐正準備收攤。他抬頭看見紅綃，手上的琴盒又放了下來。'],
          [NPC245.xu, '紅綃丫頭！瘦了。來來來，徐叔這裡還有半個燒餅。'],
          ['hongxiao', '誰要吃{你}的燒餅！徐叔，《焚衣》最後那一拍，{你}會不會彈？'],
          ['narr', '老徐把燒餅包回紙裡，在衣服上擦了擦手。'],
          [NPC245.xu, '這支曲子是我陪妳娘編的，哪一拍我不會？……就那一拍不會。'],
          ['narr', '他掀開琴盒的襯布，底下壓著一張發黃的曲譜。整張紙寫得密密麻麻，最後一格卻只有一個字：「等」。'],
          ['hongxiao', '是我娘的字。'],
          [NPC245.xu, '我問她等誰，她就拿扇子敲我的頭。我說換個結尾算了，客人也高興，她又敲了我一下。'],
          ['hongxiao', '那{你}怎麼都不跟我說！船上的人笑我娘編錯了，笑了那麼多年，{你}就坐在旁邊聽！'],
          [NPC245.xu, '她不准我說。她說我要是敢多嘴，就把我的琴弦拆下來綁粽子。'],
          ['narr', '紅綃瞪著那個「等」字。賣糖葫蘆的在她後面喊了三次借過，她都沒有讓開。'],
          ['hongxiao', '……人到了。'],
          ['narr', '老徐轉過頭來，把你從頭看到腳，又從腳看到頭。'],
          [NPC245.xu, '就這一位？胳膊細了點。'],
          ['hongxiao', '細是細了點，接得住。'],
          ['player', '我站在這裡，聽得到喔。'],
          [NPC245.xu, '妳哪天晚上要跳，叫人來喊徐叔一聲。'],
          ['narr', '老徐說完又坐了回去，打開琴盒，把舊的弦一根一根拆下來。'],
          ['player', '徐叔，{你}不是要收攤了嗎？'],
          [NPC245.xu, '換弦。頭髮都等白了，總不能斷在那一拍上。']],
        reward: { aff: 4, attr: ['art', 2] } },
      { hint: '找一個熱鬧的晚上，讓她把這折跳完', aff: 78,
        lines: [['narr', '大堂坐滿了人，表演台上只點了一盞燈。紅綃一身紅衣，從第一拍開始跳。'], ['narr', '跳到那個轉身，她這次沒有停。她不往左，也不往右，整個人向後倒了下去。'],
          ['narr', '你伸手接住了她。兩幅紅袖甩上半空散開，這一次沒有纏在一起。'],
          ['narr', '台邊的琴聲在這時候響了。老徐留了好多年的最後一拍，一點都沒有慢。'],
          ['narr', '她仰著臉，眼睛還閉著，胸口一起一伏，喘了好幾口氣。'],
          ['hongxiao', '……接得還行。你的手抖什麼？姑奶奶很重嗎？'],
          ['player', '不重。我是怕接不住妳。'],
          ['hongxiao', '怕什麼。我往後倒的時候都沒有怕。'],
          ['hongxiao', '娘，我跳完了。妳沒有編錯。'],
          ['narr', '袖子飄下來，落在你的肩膀上。'],
          ['narr', '滿堂沒人出聲。不知道是誰先拍了桌子，跟著整間大堂都在叫好，連樑上的灰都被震了下來。紅綃低頭謝幕，頭一直沒有抬起來。'], ['hongxiao', '……你站過來一點，幫我擋著。不准讓他們看到姑奶奶在哭。']],
        reward: { aff: 8, rep: 70, attr: ['art', 4] } },
    ],
    backstory: [
      '紅綃在戲船上出生，沒有見過父親。母親是「順水班」的頭牌舞娘，一支《焚衣》跳得煙水河兩岸的人都知道她的名字，可是她每次都只肯跳到倒數第二拍。琴師老徐的曲譜上，最後一格沒有譜，只有她寫的一個「等」字。',
      '母親病逝的那一年，她十四歲，接下了母親的紅衣和舞鞋。班主嫌她脾氣硬，又不肯陪客人喝酒，排給她的戲越來越少。散戲以後，她就一個人到船頭跳舞，跳給河水看。',
      '後來順水班散了，班主捲走了最後一筆包銀。那天晚上她睡不著，在河邊的空戲台上一直跳到天亮。她收起袖子，心裡打定主意，下一個落腳的地方，一定要有人等她回來吃飯。',
    ],
  },
  // ---------- 陸小七 ----------
  xiaoqi: {
    title: '第七枚銅板', teaser: '他疊銅板的時候，總是數到六就停。',
    start: { aff: 40 },
    steps: [
      { hint: '他口袋裡那串銅板，數來數去少一枚', aff: 40,
        lines: [['narr', '陸小七把六枚銅板排在桌上，每一枚都磨得發亮，上面各刻著一個小字。'], ['xiaoqi', '大師兄、二師姊、三師兄……我師父收一個徒弟，就會刻一枚銅板給他。'], ['xiaoqi', '等到出師那天，再把銅板還給師父。意思是手藝學成了，不欠師父了。'], ['xiaoqi', '結果這六個全是半夜翻牆跑的！大師兄還留了張字條，說「師父{你}打呼太大聲，瓦片都震下來了」。銅板往桌上一扔，連頭都沒磕一個。'], ['player', '那第七枚呢？'], ['xiaoqi', '師父還沒來得及刻我的，人就掉進河裡了。所以我啊，嘿嘿，其實連「入門」都不算。']],
        reward: { aff: 4 } },
      { hint: '夜市裡有個攤子，賣的東西讓他臉色變了', aff: 55,
        lines: [['narr', '那個舊貨攤今晚總算出現在夜市角落，攤上擺著一只雜耍用的彩漆木箱。小七盯著它，後面的人推推擠擠，他也沒有動。'], ['xiaoqi', '這是我師父的箱子。箱底有個暗格，他最要緊的東西都藏在那裡。'], ['narr', '攤主開的價錢不低。小七把口袋翻了個底朝天，把這幾天的賞錢全都掏了出來，還是差一截。'], ['player', '剩下的算我的，以後再從你的月俸裡慢慢扣。'], ['xiaoqi', '……少掌櫃，你這個人做生意真的不行。哪有老闆搶著幫夥計付帳，連半文錢都不砍的？你看，那攤主嘴都咧到耳根了。'], ['xiaoqi', '……謝謝你。這筆錢我會還完，一文都不會少。'],
        ['narr', '他抱著箱子蹲在路邊，手伸進去，一摸到箱底就縮了回來。他把手在褲子上擦了兩下，才又伸進去，把暗格推開。'], ['narr', '暗格裡是一枚沒刻完的銅板，上面只有半個「七」字，旁邊還壓著一張發黃的紙條。'], ['xiaoqi', '……他有刻我的耶。刻到一半就跑去喝酒了吧，這個人真是的。']],
        reward: { aff: 6, money: -200 } },
      // v245：刀套空了一格 → 桃溪碼頭的船家撈到了東西（在當地演）。師父是下去撈刀的，留給最後一步由他自己說
      { hint: '他的刀套裡，有一格是空的', aff: 62,
        lines: [['narr', '小七上台丟飛刀，六把刀咻咻咻釘成一排。他的手又往刀套上一摸，摸了個空，順勢變出一朵紙花，扔給了最前面的客人。'],
          ['narr', '滿堂都在叫好。只有你看見，他的刀套有七格，最後一格是空的。'],
          ['player', '刀套有七格，怎麼只有六把刀？'],
          ['xiaoqi', '喔，那把掉了啦！少一把比較輕，翻跟斗翻得高！'],
          ['narr', '半夜，你聽見後門響了一聲，跟了出去。小七捲著褲管站在河裡，水淹到了大腿，兩隻手在河底摸來摸去。岸上已經擺了一排東西，半個破碗、一隻草鞋、一把沒有齒的梳子。'],
          ['player', '小七！{你}在找什麼？'],
          ['xiaoqi', '哇！嚇死我了！摸、摸魚啦！白天在客棧摸，晚上換個地方摸！'],
          ['player', '魚呢？'],
          ['xiaoqi', '魚都睡了嘛。'],
          ['player', '那這隻草鞋呢？'],
          ['xiaoqi', '牠睡得比較熟，一摸就有。'],
          ['narr', '他牙齒冷得直打架，兩隻手還泡在水裡，不肯拿出來。'],
          ['player', '快上來，{你}嘴唇都紫了。'],
          ['xiaoqi', '再一下下。這一段我摸過十一遍了，都沒有。說不定第十二遍就有了嘛。'],
          ['player', '（他師父就是在這條河裡沒的。我把話吞了回去。）'],
          ['narr', '你脫下外衣披在他肩膀上，陪他走回客棧。一路上他講了七個笑話，沒有一個好笑的。']],
        reward: { aff: 4, attr: ['speed', 2] } },
      { hint: '碼頭的船家，從河裡撈到過一樣怪東西', aff: 70,
        lines: [['narr', '碼頭上，晚歸的船正在卸魚。小七一條船一條船地問，每次開口以前，都要先翻一個跟斗。'],
          ['narr', '問到最後一條船，他翻得頭都暈了，扶著木樁才站穩。船家放下手上的魚簍。'],
          [NPC245.boat, '刀？……{你}等等。去年我撈上來一個怪東西，把我的網都割破了。{你}看看是不是這個。'],
          ['narr', '船家從艙底翻出一只酒葫蘆，塞子塞得緊緊的。葫蘆上綁著一把生鏽的飛刀，布條繞了一圈又一圈。'],
          ['xiaoqi', '……'],
          ['xiaoqi', '刀是我的。葫蘆是我師父的。'],
          ['narr', '他用指甲摳著那條布。是從袖子上撕下來的，上面還有一塊補丁，針腳歪七扭八。'],
          ['xiaoqi', '這塊補丁是我縫的。他天天嫌醜，穿了三年。'],
          [NPC245.boat, '難怪沉不下去。裡頭是空的，塞子又塞緊了，刀綁在上面，就跟著漂。'],
          ['narr', '小七把塞子拔開，往裡面看，又倒過來晃了兩下。一滴酒都沒有。'],
          ['xiaoqi', '他這個人，睡覺都抱著葫蘆的。有一次破廟失火，他先把葫蘆抱出去，才回頭來抱我。'],
          ['xiaoqi', '……他把酒倒掉了耶。'],
          ['narr', '他抱著葫蘆蹲了下去，把臉埋在膝蓋裡。碼頭上的人來來去去，你站到他前面，替他擋著。'],
          ['narr', '最後一簍魚也卸完了，他才站起來，從口袋裡掏錢要給船家。'],
          [NPC245.boat, '不用不用，拿回去吧。{你}上回在夜市變的那個戲法，我家小的笑了三天。'],
          ['xiaoqi', '少掌櫃，那張紙條，我想打開來看了。']],
        reward: { aff: 4, attr: ['speed', 2] } },
      { hint: '那張紙條他一直不敢看', aff: 78,
        lines: [['narr', '小七把紙條攤在燈下。紙上的字歪歪扭扭的，有幾個還疊在一起，一看就知道是喝醉的時候寫的。'], ['narr', '「小七：前面那六個會跑，是我沒有教好他們。只有{你}留了下來，{你}也是我教得最好的一個。這枚銅板我只刻一半，剩下的一半{你}自己刻。哪天{你}覺得自己夠格了，就把它刻完，刻完就算出師。」'], ['xiaoqi', '……這個老酒鬼。'], ['xiaoqi', '少掌櫃，他哪是喝醉了才掉進河裡的。那天晚上，我的飛刀掉進河裡，他是下去撈刀的。'],
        ['xiaoqi', '只要有人問起，我都說他喝醉了。這樣講，就不用說是我害的。'], ['xiaoqi', '他還寫我是他教得最好的一個。……我連一把刀都沒拿穩。'], ['player', '他看你練了那麼多年，你失手過多少次，他比誰都清楚。就算這樣，他還是寫你是最好的一個。'],
          ['narr', '小七借了把刻刀，低著頭，一筆一筆把剩下的半個字刻完，再把銅屑吹掉。'],
          ['narr', '他把七枚銅板疊成一座小塔，擺在桌上。最上面那一枚，就是剛刻好的「七」。'],
          ['xiaoqi', '大師兄、二師姊、三師兄……你們六個看清楚啦，最上面這一枚是我小七的。'],
          ['player', '（那個「七」字，前半是他師父刻的，後半是他刻的。不湊近看，看不出來是兩個人刻的。）'],
          ['xiaoqi', '照規矩，出師那天，銅板要還給師父。……師父，我先替{你}收著。七枚都在這裡，一枚也沒少。'],
          ['xiaoqi', '師父，徒弟出師了！'],
          ['xiaoqi', '往後這座台子，就是我們「陸家班」的地盤，這座塔就擺在台子的角落！對了少掌櫃，要是真的有江湖高手來搶台子，你要先替我頂著喔。']],
        reward: { aff: 8, rep: 60, attr: ['speed', 4] } },
    ],
    backstory: [
      '陸小七是個棄嬰，被丟在夜市的戲台底下。走江湖耍雜耍的陸老酒把他撿回去，用米湯混著酒糟把他餵大。「陸」是師父的姓，因為前面已經有六個師兄師姊，所以他就叫小七。',
      '陸老酒的手藝極好，酒品卻極差，六個徒弟學成以後都受不了他，連夜走人。只有小七留了下來，白天賣藝，晚上再去酒館把醉倒的師父拖回破廟。',
      '三年前的中元夜，小七失手讓飛刀掉進河裡，師父下去撈，就再也沒有上來。那把刀後來被碼頭的船家撈到，綁在一只倒空了的酒葫蘆上。從那以後，他逢人就說自己「排行第七」。有人問前面六個去了哪裡，他就扳著手指頭，一個一個說給人家聽。',
    ],
  },
  // ---------- 秋水 ----------
  qiushui: {
    title: '下游的燈', teaser: '她每天收網以前，都會往下游看一眼。',
    start: { aff: 40 },
    steps: [
      { hint: '她的船上有一盞從不點的燈', aff: 40,
        lines: [['narr', '秋水的船頭掛著兩盞燈。一盞天天點，另一盞的燈芯是新的，卻從來沒亮過。'], ['qiushui', '……那盞是我哥的。'], ['qiushui', '六年前漲大水，他撐船去下游救人，就沒有回來了。'], ['qiushui', '爹說，那盞燈要是點了，就是認了人不在。所以他不准我點。'], ['qiushui', '我每天收網的時候，都往下游看一眼。……看習慣了。'],
        ['player', '（從來沒有點過的燈，燈芯卻是新的。她一直在替她哥換。）']],
        reward: { aff: 4 } },
      { hint: '陪她去下游走一趟', aff: 55, need: { item: { fish: 3 } },
        lines: [['narr', '你在船頭烤了三尾魚。翻面的時候，秋水的眼睛就盯著其中一尾不放。'], ['qiushui', '……這面焦了。沒關係，這尾給我。烤焦的魚，刺比較脆。'], ['narr', '你陪她順流而下，把另外兩尾烤得金黃的魚帶去給沿岸的人家。你們一戶一戶敲門，打聽她哥哥的事。'], ['narr', '問到第九戶，一位瞎了一隻眼的老婦人摸著船舷，從船尾一路摸到船頭，眼淚就掉下來了。'], ['narr', '「這船我認得。六年前漲大水，有個後生撐的就是這種船。他把我和孫子推上了屋頂，等到水退了，人就找不到了。」'], ['qiushui', '……他有沒有說什麼？'], ['narr', '「他就只說，他妹子的網還沒補完，他得趕回去。」'], ['qiushui', '……那是我的網。'], ['narr', '秋水的槳在水面上打空了兩下。回去的路上，兩個人都沒有開口，只聽得到划水的聲音。'], ['narr', '你留給她的那尾焦魚，她後來吃完了，連刺都嚼碎了吞下去。'], ['qiushui', '……謝謝你陪我來。我自己一個人，不敢問。']],
        reward: { aff: 6 } },
      // v245：下游的人來問哥哥的名字 → 她回家跟爹說。她爹不說「下游」、沒來過客棧、不准點燈（後話「燈要掛到霧上面」）都不能破
      { hint: '下游的人，沿著碼頭在找她的船', aff: 62,
        lines: [['narr', '秋水坐在船頭補網。一個少年沿著碼頭，一條船一條船地看過來，看到她這一條，就停住不走了。'],
          [NPC245.down, '是這條！奶奶說，船舷上有一道缺口，一摸就知道。'],
          [NPC245.down, '你們上次來的時候，我在田裡，不在家。六年前把我和奶奶推上屋頂的，是妳哥哥。'],
          ['qiushui', '……{你}還記得他？'],
          [NPC245.down, '我那時候八歲，只記得他力氣好大，一隻手就把我舉上去了。他叫我把眼睛閉起來，數到一百就沒事了。'],
          [NPC245.down, '我只會數到五十，就數了兩遍。睜開眼睛，船已經不在那裡了。'],
          ['narr', '秋水手上的梭子停了下來。'],
          [NPC245.down, '我們的渡口被水沖掉，今年總算修好了。大家說，要用他的名字來取。可是沒有人知道他叫什麼，奶奶就叫我來問。'],
          ['narr', '秋水張開嘴，沒有發出聲音。她把手上那條線繞緊，又鬆開。'],
          ['player', '慢慢說，不急。'],
          ['qiushui', '……春舟。'],
          [NPC245.down, '春天的春？那是哪一個舟？'],
          ['narr', '秋水拍了拍身子底下的船板。'],
          ['qiushui', '這個舟。他叫春舟，是我哥。'],
          [NPC245.down, '春舟渡！我記性不好，我要一路唸回去，才不會忘記！'],
          ['narr', '少年沿著碼頭跑了起來，一邊跑一邊喊：「春舟！春舟！春舟！」卸貨的人都回過頭來看。跑得看不見人了，還聽得見他在喊。'],
          ['narr', '秋水站了起來，手裡還抓著那張網。'],
          ['qiushui', '我爹以前也是這樣喊的。'],
          ['qiushui', '站在岸上，喊他回來吃飯。']],
        reward: { aff: 4, rep: 20 } },
      { hint: '渡口取名的事，她還沒有跟爹說', aff: 70,
        lines: [['narr', '天黑以後，秋水把船停在自己家門前的河灣。她沒有馬上下船，坐在船頭，先把要說的話練了一遍。'],
          ['qiushui', '我說，爹，我回來了。他會說，嗯。'],
          ['player', '然後呢？'],
          ['qiushui', '我說，吃過了沒有。他會說，嗯。'],
          ['player', '再來呢？'],
          ['qiushui', '……沒有了。我們家平常就說到這裡。'],
          ['narr', '她走到家門口，把鞋底的泥刮乾淨，才推門進去。'],
          ['narr', '窗紙上有兩個影子，一個坐著，一個站著。站著的那個說一句，停一陣，再說一句。坐著的那個一直沒有動。'],
          ['narr', '你燈籠裡的蠟燭燒掉了一半，秋水才走出來。她走到船邊，沒有馬上去解繩子。'],
          ['player', '妳爹怎麼說？'],
          ['qiushui', '我說，爹，我回來了。他說，嗯。'],
          ['qiushui', '我說，哥那天救了兩個人，一個老婆婆，一個小孩。那個小孩現在快要跟我一樣高了。他也說，嗯。'],
          ['qiushui', '我說，那邊的渡口，要用哥的名字。'],
          ['qiushui', '他沒有說嗯。他站起來，到後面劈柴去了。'],
          ['player', '他生氣了？'],
          ['qiushui', '柴早上就劈完了。他把劈好的拿出來，又劈了一遍。'],
          ['narr', '她彎下腰去解繩子。繫船的木樁上，多了一小罐燈油，罐口用布塞得緊緊的。'],
          ['player', '剛才後面有腳步聲，一腳重、一腳輕的。我回頭的時候，人已經走了。'],
          ['qiushui', '是我爹。他的腿摔壞以後，就是這樣走路的。'],
          ['narr', '她把那罐油抱在懷裡。屋子後面又傳來劈柴的聲音，一下，一下。'],
          ['qiushui', '他不准我點那盞燈，說了六年。'],
          ['qiushui', '……他還是沒有說可以。'],
          ['narr', '秋水轉過身，朝屋子後面喊了一聲。'],
          ['qiushui', '爹，我走了。'],
          ['narr', '劈柴的聲音停了。屋子後面應了一聲：「嗯。」']],
        reward: { aff: 4, attr: ['str', 2] } },
      { hint: '那盞燈也許該亮了', aff: 78,
        lines: [['narr', '秋水把那盞舊燈從船頭拿下來，用袖子擦燈罩上的灰。灰早就擦乾淨了，她還在擦。'], ['qiushui', '我以前覺得，點了燈就是不等他了，所以我不敢點。'], ['qiushui', '現在我知道了。他到最後都還在推人上屋頂。他沒有白走這一趟。'],
          ['narr', '她拔開罐口的布塞，把爹給的油倒進燈裡，一滴都沒有灑出來。'], ['narr', '她把燈點亮，掛回船頭。兩盞燈的光落在水面上，連對岸的蘆葦都看得清清楚楚。'],
          ['qiushui', '……亮了。'],
          ['narr', '她的手還扶在燈籠底下，捨不得放開。這盞燈的燈芯，她換了六年，今天晚上才第一次點亮。'],
          ['qiushui', '哥，網我早就補好了。{你}不用再趕了。'], ['qiushui', '以後下游要是有人被水困住，換我去。{你}在天上，替我看著水色就好。'], ['narr', '那年之後，桃溪下游的人夜裡一聽到漲水的聲音，就會先推開窗，找那條點著兩盞燈的船。']],
        reward: { aff: 8, rep: 80, attr: ['str', 4] } },
    ],
    backstory: [
      '秋水家三代都在桃溪打魚。母親走得早，父親話少，把她帶大的是大她八歲的哥哥春舟。認水色、補漁網、看雲猜天氣，都是哥哥手把手教她的。',
      '六年前桃溪決堤，春舟撐著家裡唯一的船去下游救人，再也沒有回來。從那以後，父親不准家裡的人提「下游」兩個字，自己卻一趟一趟跑去那邊找人，找到把腿都摔壞了。後來秋水跟他說，那邊的渡口要用春舟的名字，他站起來，把劈好的柴又劈了一遍，在船邊放了一罐燈油。',
      '十三歲的秋水接過了船槳，話也是從那一年開始變少的。她知道在水上多說一句話，就可能漏聽一聲呼救。',
    ],
  },
  // ---------- 槐伯 ----------
  laohuai: {
    title: '接在老樹上的新枝', teaser: '他的包袱裡有一把很舊的小鋤頭，太小了，不像是他自己用的。',
    start: { aff: 35 },
    steps: [
      { hint: '那把小鋤頭，是給誰用的？', aff: 35,
        lines: [['narr', '槐伯坐在田埂上，拇指來回蹭著一把小鋤頭。鋤頭只有巴掌大，木柄已經被握得發亮了。'], ['laohuai', '這是老頭子給孫女打的。她五歲那年，一直吵著要跟爺爺一起種樹。'], ['laohuai', '老頭子就陪她種了一棵。她說，等樹結了果子，頭一顆要摘給爺爺吃。'], ['laohuai', '六年前大水來的那天，她爹娘帶她去下游走親戚。老頭子一個人在果園，往坡上跑，躲過了。他們三個沒有躲過。'], ['laohuai', '老天爺留錯了人。'],
        ['narr', '你想不出該說什麼，只好在田埂上坐下來，陪他坐到天黑。{季:田裡的蛙一隻接一隻叫了起來|田裡的蛙一隻接一隻叫了起來|草叢裡的蟋蟀一隻接一隻叫了起來|田裡積著雪，連一聲蟲叫都沒有}。'], ['laohuai', '……天都黑了啊。少掌櫃，謝謝你陪老頭子坐這麼久。']],
        reward: { aff: 4 } },
      // v245：不肯再拿接枝刀 → 解開孫女搓的那根麻繩 → 又肯替人接樹
      { hint: '有人挑著一棵樹，來找「槐半仙」', aff: 45,
        lines: [['narr', '一個果農挑著一棵用草繩捆好的小樹，走到客棧門口就問：「聽說槐半仙在這裡？」槐伯正在掃門口，頭也沒有抬。'],
          ['laohuai', '沒有這個人，沒有這個人。這裡只有一個種菜的老頭子。'],
          [NPC245.orchard, '那老伯{你}幫我看看這棵樹嘛。整片園子就它結的桃子最甜，可是根爛了。'],
          ['laohuai', '不懂，不懂。'],
          ['narr', '果農把樹放下來，伸手去拍根上的土。'],
          ['laohuai', '別拍！土拍掉了，根要著涼的！'],
          [NPC245.orchard, '喔，好好好。那我把草繩再綁緊一點。'],
          ['laohuai', '綁錯了，綁錯了！那是捆豬的綁法，{你}要勒死它啊？'],
          [NPC245.orchard, '老伯，{你}不是說{你}不懂嗎？'],
          ['laohuai', '……不懂，不懂。'],
          ['narr', '他轉過身去掃地，掃了兩下，又轉了回來。'],
          ['laohuai', '根爛了，就剪一截好枝，接到別的樹頭上去。要快，再慢幾天，連枝都保不住嘍。'],
          [NPC245.orchard, '老伯{你}果然懂！那{你}會不會接？'],
          ['narr', '槐伯的手伸了出去，快要碰到樹皮的時候，又縮了回來。'],
          ['laohuai', '不會，不會。老頭子的手會抖，接不了嘍。{你}去縣城南門外找姓方的，他是個老實人。'],
          ['narr', '果農嘆了口氣，挑起樹走了。槐伯站在門口，一直看到他轉過街角。掃帚還握在手裡，地上的灰一點都沒有少。'],
          ['player', '槐伯，你的手不抖啊。早上你端那碗熱豆漿，一滴都沒有灑出來。'],
          ['laohuai', '接枝啊，老的切一刀，新的切一刀，綁在一起，它們自己就長成一家了。'],
          ['laohuai', '老頭子接了一輩子，經過這雙手的樹，每一棵都接住了。'],
          ['narr', '他看著自己的手，翻過來，又翻過去。'],
          ['laohuai', '樹都接得住。還是掃地好，掃地好。'],
          ['narr', '他低下頭繼續掃。你另外拿了一把掃帚，從街的那一頭掃過來。']],
        reward: { aff: 4 } },
      { hint: '後院那棵小桃樹病了', aff: 50, dawn: true, need: { item: { honey: 2 } },
        lines: [['narr', '半夜你起來關窗，看見後院還亮著一盞小燈籠。槐伯搬了張矮凳，坐在小桃樹旁邊。'],
          ['player', '槐伯，夜裡涼，先進屋睡吧。樹又不會跑。'],
          ['laohuai', '老頭子不睏。少掌櫃先去睡，先去睡。'],
          ['narr', '後院的小桃樹葉子捲了邊。槐伯守了它一夜，肩膀上全是{季:露水|露水|露水|白霜}。'],
          ['narr', '燈籠早就燒完了。他用兩根手指捏著一片捲起來的葉子，湊到眼前看，連你走過來都沒有發現。'],
          ['laohuai', '昨天捲了五片，今天捲了八片。……乖，撐著點，天就快亮了。'],
          ['laohuai', '那年大水來的時候，老頭子只顧著自己跑。這一回老頭子不跑了，就坐在這裡陪{你}。'],
          ['narr', '天亮的時候，你沖了一碗溫蜜水端給他。'],
          ['laohuai', '咳……少掌櫃，你這蜜水沖得太甜了，是想把老頭子醃成蜜餞啊？……剩下的給它吧，它比老頭子渴。'],
          ['narr', '他用手指沾著剩下的蜜水，往枝幹的裂口上抹。'], ['laohuai', '土法子，土法子。蜜能封住樹的傷口，{季:還能引來會吃害蟲的好蟲|還能引來會吃害蟲的好蟲|還能引來會吃害蟲的好蟲|冷風就鑽不進來}。'], ['miao', '槐爺爺，樹會好嗎？'], ['laohuai', '會好，會好。這棵啊，是從老樹上剪下來的一截枝。那棵老樹，被大水沖倒了。'], ['laohuai', '就是我孫女種的那一棵。整片果園，就只剩它這一截還活著。'], ['narr', '你這才明白，他為什麼一天要來看這棵樹三次。'], ['miao', '吶，槐爺爺，那我也每天來看它！兩個人一起看，它就會好得比較快喔。'], ['laohuai', '好，好。多一個人疼它，好得快，好得快。']],
        reward: { aff: 6, attr: ['str', 3] } },
      { hint: '蜜也抹了，小桃樹的葉子還是捲著', aff: 62,
        lines: [['narr', '裂口已經收起來了，小桃樹的葉子卻還是捲著。槐伯蹲在樹下，盯著枝幹上那一圈舊麻繩，看了整個下午。'],
          ['player', '槐伯，樹還沒有好嗎？'],
          ['laohuai', '毛病找到了。是這根繩子。接枝的時候綁上去的，樹長粗了，繩子沒有長，都勒進皮裡去了。'],
          ['player', '那剪掉不就好了？'],
          ['laohuai', '……這根繩子，是丫頭搓的。'],
          ['laohuai', '她種的那一棵，是接在一個老樹頭上的。老頭子在上面接枝，她就坐在旁邊搓繩子，搓得一節粗、一節細，還一直問，爺爺，樹會不會痛？'],
          ['laohuai', '樹倒了以後，老頭子把繩子解下來，又拿來綁這一棵。早就該鬆開嘍。老頭子天天來看，天天都說，明天再解，明天再解。'],
          ['player', '不剪的話，解得開嗎？'],
          ['laohuai', '解得開。慢慢解，慢慢解。'],
          ['narr', '繩結沾滿了樹膠，硬得跟石頭一樣。槐伯用指甲一點一點地摳，摳到天黑，又摳到月亮升上來。你在旁邊舉著燈籠，手痠了就換一隻手。'],
          ['narr', '最後一圈解下來了。樹皮上留著一道深深的印子，繩子還是好好的，一節粗、一節細。'],
          ['laohuai', '好嘍，好嘍。……不痛了，不痛了。'],
          ['narr', '他換了一條軟的新繩子，鬆鬆地把枝子綁好，再把孫女搓的那一截，編進自己腰上的麻繩裡。'],
          ['player', '綁得這麼鬆，不會掉嗎？'],
          ['laohuai', '掉不了。它要長，就讓它長。'],
          ['laohuai', '少掌櫃，上回挑樹來的那個果農，你還記不記得他往哪裡走？他那個綁法不行，不行。老頭子得去看看。']],
        reward: { aff: 5, attr: ['str', 2] } },
      { hint: '等那棵小桃樹緩過來', aff: 72,
        lines: [['narr', '小桃樹捲邊的葉子舒展開了。枝頭上掛著一顆小桃子，還是青的。'], ['laohuai', '結果了！第一年就結果了！老頭子天天拿著竹竿守在旁邊，連巷口那幾隻最精的野麻雀，都不敢靠近三步！'], ['narr', '槐伯每天都來看，看到桃子從青裡透出紅來，才伸手摘下來。他用袖子擦了又擦，自己沒有吃，遞給了青苗。'], ['laohuai', '丫頭說過，第一顆要摘給爺爺吃。好，好，爺爺收到嘍。'], ['laohuai', '爺爺牙不好，咬不動嘍。來，妳吃，妳吃。'], ['miao', '好甜！槐爺爺，桃核我要留起來，明年種在它旁邊！'], ['laohuai', '好，好，種在旁邊，兩棵樹有個伴。丫頭那把小鋤頭，就給妳拿去挖坑吧，大小正好。'], ['narr', '槐伯笑得滿臉的皺紋都擠到了一塊。從那天起，那把小鋤頭就掛在青苗的鋤頭旁邊。']],
        reward: { aff: 8, rep: 50, items: { honey: 4 } } },
    ],
    backstory: [
      '槐伯本名槐守田，祖上三代都種果樹。他年輕的時候走南闖北學嫁接，能讓一棵樹同時結出三種果子，鎮上的人都叫他「槐半仙」。',
      '他不太提自己的手藝，見了人只會誇孫女。那孩子老愛蹲在樹下問：「爺爺，樹會不會痛？」大水那年，兒子一家三口都沒能回來，四十畝果園也只剩下爛泥。',
      '他在荒掉的果園裡坐了七天。孫女種的那棵樹倒了，枝上還有一截是綠的。他把那截枝剪下來放進懷裡，出門去找一塊能讓它活下去的地。綁枝的麻繩是孫女搓的，勒得樹都病了，他才捨得解下來。解下來的那一截，現在編在他自己的腰繩裡。',
    ],
  },
  // ---------- 謝夫 ----------
  xiefu: {
    title: '第一千零一道菜', teaser: '機關人的心核裡，有一段它自己也讀不出來的記錄。',
    start: { aff: 40 },
    steps: [
      { hint: '它最近做菜，總是多擺一副碗筷', aff: 40,
        lines: [['narr', '謝夫每天收工以前，都要做一道沒人點的菜，擺上一副碗筷，然後站在旁邊，等到菜不冒熱氣為止。'], ['xiefu', '稟報：這是心核的第一條規矩，編號「零」，排在所有事項的最前面。'], ['xiefu', '內容：每日為主人備妥晚膳。'], ['player', '可是你的主人……'], ['xiefu', '主人，在二百九十七年前就停止進食了。推算誤差，不超過三日。照人間說法，這叫「過世」。謝夫，知道。'], ['xiefu', '只是銘文裡，沒有寫到什麼時候可以停手。謝夫……不知道該怎麼停。'],
        ['narr', '等菜涼透了，它把菜收走，再把那副沒有人用過的碗筷洗了一遍，擦乾。']],
        reward: { aff: 4 } },
      { hint: '它想做一道「沒有食譜」的菜', aff: 55, need: { item: { egg: 3, flour: 3 } },
        lines: [['narr', '謝夫的心核深處鎖著一段記錄。這陣子你陪它試過好幾回，有一回試錯了，它差點把自己的名字改成「炒麵」。今天晚上，最後一行總算讀出來了。'], ['narr', '「謝夫：我教了{你}一千道菜，還差一道沒有教，因為這一道沒有食譜。哪一天，規矩裡沒有寫，{你}自己卻想替某個人做一頓飯，做出來的就是這一道了。」'], ['xiefu', '難以理解。主人留下的規矩裡，沒有「想」這一條。'], ['player', '雞蛋和麵粉我都準備好了。今晚你不用照食譜做，做壞了算我的。'], ['narr', '它的手懸在鍋上，第一次停了下來，好像拿不定主意。這一次，火候沒有照固定的七分，翻鍋也沒有照固定的三次。'], ['narr', '它端出來的是一塊蛋餅，邊邊焦了一圈，形狀也歪歪的。'], ['xiefu', '稟報：火候失準，成色偏黑，蛋殼殘留率，約百分之三。但是，謝夫，「想」讓少掌櫃嚐嚐看。'], ['narr', '蛋餅太鹹了，可是你還是把它吃完了，連焦掉的那一圈也沒有剩。謝夫把「鹹了」兩個字記下來，一共記了三遍。']],
        reward: { aff: 6, attr: ['cook', 3] } },
      { hint: '編號「零」的規矩也許可以改寫', aff: 70,
        lines: [['narr', '這一天收工以後，謝夫照樣做菜、擺碗筷。可是它擺好一副，又擺了第二副、第三副……'],
          ['narr', '菜和碗筷，擺了滿滿一整桌。'],
          ['player', '謝夫，今天有客人要來嗎？'],
          ['xiefu', '稟報：沒有客人。以前，每天擺一副。今天，每個人都有一副。'],
          ['xiefu', '首條規矩「零」已改寫。新內容：每日為「家人」備妥晚膳。'], ['xiefu', '「家人」的定義：會說「謝夫，辛苦了」的人。以及，撞壞桌子，事後會幫忙撿木屑的人。目前已記下：雲來客棧，全員。'],
          ['narr', '它胸口的心核亮了一下，透出來的靈光比平常暖。'],
          ['lian', '謝夫，{你}這個笨機關，蛋餅又煎焦了啦。'], ['xiefu', '稟報：是故意的。第一千零一道菜，就是這個味道。'], ['player', '謝夫，辛苦了。大家都坐下吧，趁熱吃。'],
          ['narr', '那天晚上，大家把整桌菜都吃光了，沒有一道菜放到涼。']],
        reward: { aff: 8, rep: 60, attr: ['cook', 4] } },
    ],
    backstory: [
      '三百年前，偃師謝無咎的妻子病得很重，再也嚐不出味道。他用上一輩子學來的手藝，造出一具會做菜的機關人，想讓她再吃一口「好吃」的東西。可是完工那天，妻子已經走了三個月。',
      '謝無咎沒有拆掉它，還給它取名「謝夫」。「謝」是他自己的姓，「夫」是他再也當不成的丈夫。他把會做的一千道菜一道一道教給它，每天晚上讓它做一道，擺上兩副碗筷。',
      '後來謝無咎出海找一種食材，再也沒有回來。規矩裡沒有寫什麼時候可以停手，機關人就在封死的地宮裡，一個人做了二百九十七年的晚膳。心核裡鎖著一段留言，要等它第一次「想」做一道沒有食譜的菜，才打得開。',
    ],
  },
  // ---------- 瑤光 ----------
  yaoguang: {
    title: '人間的第七種味道', teaser: '她有一本小冊子，上面記著「還不懂的事」。',
    start: { aff: 45 },
    steps: [
      { hint: '她的小冊子上，有一頁畫滿了圈', aff: 45,
        lines: [['narr', '瑤光的冊子上寫著：「酸、甜、苦、辣、鹹、鮮。凡人說還有第七種味道。問了一圈，沒有人知道是什麼。」'], ['yaoguang', '我問過阿蓮，她說是「鍋氣」。我也問過孫婆婆，她說是「回甘」。'], ['yaoguang', '我還問過呂布，他說是「天下無雙」。這個應該不對吧？'], ['yaoguang', '{P}，星星是嚐不出味道的。我化成人落到人間以後，才第一次知道什麼叫酸，什麼叫辣。'], ['yaoguang', '所以我想知道，我是不是還漏嚐了一種呀？'],
        ['player', '那就一樣一樣嚐。灶房天天開火，急什麼。']],
        reward: { aff: 4 } },
      { hint: '她想親手煮一碗最簡單的東西', aff: 60, need: { item: { rice: 3, egg: 2 } },
        lines: [['narr', '瑤光要自己煮一碗蛋粥。誰來幫忙，她就拿勺子擋誰。'], ['narr', '第一鍋焦了。第二鍋太稀。第三鍋忘了放鹽。她袖子上全是米湯，轉身又去淘米。'], ['yaoguang', '在天上的時候，我想要什麼，只要動個念頭就有了。'], ['yaoguang', '這鍋米我瞪了它三次，還偷偷對它唸了兩遍星訣，它還是燒焦了！凡間的米好倔喔。'], ['narr', '第四鍋終於像樣了。剛好有個趕夜路的小販進來，縮著脖子直搓手，肚子咕嚕咕嚕叫。瑤光把粥端了過去。'], ['narr', '小販喝到碗底，用袖子擦了擦眼睛：「跟我娘煮的味道一模一樣。」'], ['yaoguang', '{P}，他哭了，可碗是空的。這是什麼味道？']],
        reward: { aff: 6, attr: ['cook', 3] } },
      { hint: '冊子上的那一頁，她有答案了', aff: 75,
        lines: [['narr', '瑤光把那一頁的圈圈全部塗掉，在旁邊寫下一個字，拿手遮著不給你看。'], ['yaoguang', '我知道第七種是什麼了。'], ['yaoguang', '是「等」。'], ['yaoguang', '煮粥要等它滾。客人要等菜上桌。打烊了，大家還要等最後一個人回來才開飯。'], ['yaoguang', '星星什麼都不用等，所以才嚐不出味道。'], ['player', '那妳現在嚐得出來了？'], ['yaoguang', '嗯。晚上你一出門，我就嚐到了，有一點苦。等你回來，又變成甜的了。'], ['narr', '她把冊子合上。封面上「還不懂的事」幾個字劃掉了，旁邊新寫了一行：「想慢慢懂的事」。']],
        reward: { aff: 8, rep: 60, attr: ['charm', 4] } },
    ],
    backstory: [
      '北斗七星各有各的差事：天樞管生、天璇管察、天璣管祿……第七星瑤光管的是「破」，把舊的打破，新的才會來。七顆星裡頭，只有她這一顆可以「改變」。',
      '她在天上看了人間三千年。別的星星看的是改朝換代，她總是盯著夜裡還亮著燈的小鋪子。鋪子裡的人哈欠連天，還是替晚回來的人留一盞燈、熱一碗湯。她看不懂他們為什麼要這樣做。',
      '星宮的規矩是「觀而不涉」，只准看，不准插手。她問天璇「熱湯是什麼味道」，問了三百次，天璇也不知道。有一個沒有月亮的晚上，瑤光第一次自己拿了主意，鬆開手，從天上掉了下來。',
    ],
  },
  // ---------- 劍無歸 ----------
  yan: {
    title: '劍無歸三字', teaser: '沒有人知道他原本叫什麼名字。',
    start: { aff: 45 },
    steps: [
      { hint: '他的茶杯有兩只，另一只從來不用', aff: 45,
        lines: [['narr', '劍無歸泡茶，總要擺兩只杯子。兩杯都倒滿，他只喝其中一杯。'], ['yan', '那杯是我師弟的。'], ['yan', '三百年前，孤峰上的劍氣失控了。有一劍是衝著我來的，師弟替我擋了下來。'], ['yan', '他平常做什麼都比我慢半拍，就那一次比我快。……人就這麼沒了。'], ['yan', '那時候劍氣還在往外衝，劍冢的門得有人從裡面封上，所以我就留下了。'], ['yan', '那小子愛喝茶。我泡一壺就替他倒一杯。'],
        ['narr', '那杯沒有人喝的茶已經涼了。他提起壺，又往裡頭添了點熱水。']],
        reward: { aff: 4 } },
      { hint: '他想泡一壺像樣的茶', aff: 60, need: { item: { tea: 5 } },
        lines: [['narr', '劍無歸親自挑茶葉、燒水、溫杯子。水燒到一半，他嫌你的水壺嘴太粗，倒掉又自己重燒了一壺。'], ['yan', '行了，別盯著看。坐。我原本不叫劍無歸，師門給的名字是「燕知還」，知道要回來的意思。'], ['yan', '劍冢的門只要封上幾年，劍氣就壓得住了。所以幾年以後，我也真的出來過一次。'], ['yan', '那時候師弟早就不在了。山下擺茶攤的那位故人，也在那幾年裡老死了。外面已經沒有人在等我。'], ['yan', '所以我又回到劍冢，把舊的名字劃掉，在石壁上刻了「劍無歸」三個字。姓我也不要了，只留下一把劍。既然沒有地方可以回去，那就不回去了。'], ['narr', '茶泡好了。這一次，他把第二杯推到了你面前。'], ['yan', '喝吧。三百年了，這一杯總算有人喝。']],
        reward: { aff: 6, attr: ['str', 3] } },
      { hint: '有位年老的客人，帶來了一句三百年前的話', aff: 75,
        lines: [['narr', '一位白髮蒼蒼的道人來投宿，進門的時候連包袱都沒有放下，眼睛就一直看著劍無歸。'], ['narr', '「貧道是青冥劍派第十四代掌門，向前輩行禮了。本派祖師留下一段話，一代一代交代下來：哪天見到一位白頭髮、少年長相的劍客，一定要轉告給他。」'], ['yan', '……說。'], ['narr', '「祖師說，這是前輩的師弟斷氣以前託他帶的話：『師兄，那一劍是我自己要擋的，{你}不欠我。門封好了就出來，別讓我白擋。』」'], ['narr', '劍無歸手裡端著的茶晃了出來，燙到了手。這三百年來，他的手從來沒有抖過。'], ['yan', '臭小子。門早就封好了，是我自己又躲了回去。'], ['narr', '那天夜裡，他用手指當劍，在後院的石頭上重新刻了三個字：「燕知還」。他把石粉撥開，看了看，又在旁邊補上一行小字：「還於雲來」。']],
        reward: { aff: 10, rep: 100, attr: ['str', 5] } },
    ],
    backstory: [
      '三百年前，青冥劍派最出色的弟子有兩位：師兄燕知還劍快，師弟沈青冥心細。兩人從小就一起偷師父的茶喝，約好將來一個當掌門，一個當掌門的茶童，兩個人輪流當。',
      '孤峰劍冢裡，封著歷代劍修留下來的劍意。那一年劍意忽然失控，劍氣直衝山下的十幾個村鎮。要把門封住，得有一位劍修留在裡面，拿自己當鎖。',
      '劍氣失控的那一天，師弟替他擋下一劍，沒有救回來。他一個人走進劍冢，從裡面把門封上。劍冢裡沒有日夜，第一年他的頭髮就全白了，長相卻被劍意留在了二十多歲。「劍無歸」是他替自己取的名字，他沒想過往後還會有人這樣叫他。',
    ],
  },
  // ---------- 呂布 ----------
  lubu: {
    title: '赤兔不肯吃的草', teaser: '那匹紅馬最近總是對著東邊嘶鳴。',
    start: { aff: 40 },
    steps: [
      { hint: '後院的馬槽，草料一口沒動', aff: 40,
        lines: [['narr', '赤兔三天沒碰草料了。牠伸直了脖子朝著東邊，一聲接一聲地嘶鳴。'], ['lubu', '赤兔啊赤兔，汝也想回去嗎？'], ['lubu', '少掌櫃，吾跟汝說實話。吾不是「迷路」才來到這裡的。'], ['lubu', '在白門樓上，繩子勒進脖子的時候，吾聽見赤兔在城下叫。接著眼前一片白。等吾再睜開眼睛，人已經躺在一片菜田裡了。'], ['lubu', '吾在那邊，已經是個死人了。'], ['player', '那邊的事，我幫不上忙。不過你現在人在這裡，赤兔的事，我們一起想辦法。'],
        ['narr', '赤兔又叫了一聲。呂布伸手按在牠的脖子上，順著鬃毛慢慢摸下去，一直摸到牠不叫為止。']],
        reward: { aff: 4 } },
      { hint: '他想做一頓「那邊」的飯', aff: 55, need: { item: { pork: 3, flour: 3 } },
        lines: [['narr', '你陪呂布揉麵、剁肉。他的手勁太大，肉餅被他拍得又厚又硬，往案板上一敲，噹噹作響，簡直可以拿去當盾牌。'], ['lubu', '這是并州的軍糧！行軍的時候放在懷裡，三天都不會壞，碰上敵人偷襲，還能擋一箭！'], ['lubu', '……吾這輩子拜過兩位義父，換過四面旗。天下人罵吾「三姓家奴」。'], ['lubu', '他們罵得對。吾只會打仗，所以誰給吾的官大，吾就替誰打。'], ['lubu', '可是在汝這裡，吾端了一天的盤子，客人會跟吾說「多謝」。就算吾打翻了桌子——那是桌子自己腿軟——阿蓮罵完以後，還是會給吾留飯。'], ['lubu', '這裡沒有人問吾值多少兵馬。吾在那邊活了一輩子，這樣的日子連一天都沒有過過。'], ['player', '那以後就天天這樣過吧。桌子少打翻幾張就好。'], ['narr', '他把第一塊肉餅掰成兩半，一半遞到赤兔嘴邊。赤兔聞了聞，噴了他一手熱氣，低頭吃了。']],
        reward: { aff: 6, attr: ['str', 3] } },
      { hint: '東邊的天空，夜裡出現了一道裂開的光', aff: 70,
        lines: [['narr', '這天夜裡，快到子時的時候，東邊的天上裂開一道細細的白光，看起來像一扇半開的門。赤兔朝著它嘶叫，前蹄把地都刨開了。'], ['lubu', '那道光是來接吾的。從那裡回去，等著吾的，怕還是白門樓，還是那根繩子。'], ['player', '那就別回去。'], ['lubu', '哈哈哈！少掌櫃說得輕巧。大丈夫生於天地間——'], ['narr', '他說到一半，忽然停住了，低頭看著自己手裡的托盤。'], ['lubu', '……大丈夫生於天地間，豈能丟下沒上完的菜！靠窗那桌點的宵夜，湯還沒有送。'],
          ['narr', '呂布翻身上馬，沒有往那道光的方向去。'],
          ['narr', '他騎著赤兔，繞著客棧跑了三圈，最後在門口勒住韁繩。'],
          ['narr', '托盤還穩穩地端在他手上，湯一滴也沒灑。'],
          ['lubu', '赤兔，汝看清楚了。那扇門後面有仗可以打，有大官可以當，可是也有一根繩子在等吾。'],
          ['narr', '白光靜靜地停在天上。赤兔刨了刨地，一步也沒有往前。'],
          ['lubu', '這扇門後面，有一桌客人在等湯。……吾選這一扇。'],
          ['narr', '他拔下頭上一根雉雞翎，對著東邊的天空用力丟了出去。'],
          ['lubu', '告訴那邊的人，溫侯呂布已經死在白門樓了！活下來的這個，是雲來客棧的跑堂！'], ['player', '好，那就說定了。快把湯端進去吧，再慢就要涼了。'], ['narr', '白光閃了閃，合上了。赤兔打了個響鼻，低頭就去啃青苗種的白菜。遠處馬上傳來青苗的慘叫：「呂布大哥，{你}家的馬又偷吃我的白菜啦——！」']],
        reward: { aff: 8, rep: 80, attr: ['speed', 4] } },
    ],
    backstory: [
      '史書上的呂布，死在建安三年冬的白門樓。這個呂布也記得那根繩子。他斷氣前最後一個念頭是：「赤兔還沒餵。」',
      '歸墟海眼會吞掉時光，偶爾也會把別處的東西吐出來。一人一馬，就這樣被吐到了一千多年後的一片菜田裡。他花了三天，才相信世上已經沒有曹操、劉備了，又花了三個月，才把「客官」兩個字喊順。',
      '他對外只說自己是「迷路」。天下人罵了他一輩子，可是到了這間小客棧，他沒有動一刀一戟，就有人留他住下來。他心裡很感激，只是嘴上說不出口。',
    ],
  },
  // ---------- 海若 ----------
  haire: {
    title: '燈塔上的名冊', teaser: '她記得每一個名字，卻不記得自己的。',
    start: { aff: 40 },
    steps: [
      { hint: '她的袖子裡，藏著一卷很長很長的紙', aff: 40,
        lines: [['narr', '海若攤開一卷紙。紙捲一路滾到大堂門邊，還沒有到底，把端著湯路過的阿蓮絆得差點跌倒。紙上密密麻麻全是人名，有些墨跡已經淡得看不出來了。'], ['haire', '這些人都困在漩渦裡，看見我的燈，才找到路出來的。一共四千一百二十七個。'], ['haire', '每救起一個人，我就問他的名字，然後記下來。因為歸墟會吞掉人的記性，我怕自己忘了他們。'], ['player', '那妳自己的名字呢？'], ['haire', '「海若」是海神的名字。我救起的第一個人是個老船工，這個名字是他替我取的。'], ['haire', '我原本的名字寫在名冊的最前面。可是那一段早就被海水泡爛了，我自己也不記得了。'],
        ['player', '泡爛了，字也還在紙上，跑不掉。改天攤開來，我們一個一個認。']],
        reward: { aff: 4 } },
      { hint: '她想嚐嚐「岸上的魚湯」', aff: 55, need: { item: { fish: 2, tofu: 2 } },
        lines: [['narr', '你燉的鮮魚豆腐湯在灶上滾著。海若守在鍋邊，眼睛只看著火，差點把燈油當成香油倒進鍋裡，幸好你手快，攔住了。'], ['haire', '這三百年，常常有人問我：「妳怎麼一個人守在那裡？」'], ['haire', '我每次都答不出來。我只記得以前有一艘船，沒有回來。'], ['narr', '湯好了。她喝了一口，忽然愣住了，又低頭喝了第二口。'], ['haire', '這個味道，以前有人煮給我喝過。是在一艘船上，船艙很小，那個人一邊煮，一邊唱歌。'], ['haire', '我唱的那首漁歌，就是那個人教我的。那個人是誰，我想不起來了。']],
        reward: { aff: 6, attr: ['art', 3] } },
      { hint: '名冊最前面的那一段，也許還讀得出來', aff: 70,
        lines: [['narr', '你們從燈塔的石縫裡取回名冊泡爛的頭幾頁，攤在大堂的燈下，用米湯把黏在一起的紙小心托平。墨跡浮了上來，只有兩行。'], ['narr', '「阿螺，娘出海了。妳替娘把燈點著，娘只要看見燈就回得來。」'], ['haire', '……阿螺。'], ['haire', '我叫阿螺。我在等我娘。'], ['narr', '她沒有哭。她用手指指著那兩行字，唸完一遍，又從頭再唸一遍。燈花爆了兩回，她的手指還按在那兩行字旁邊。'], ['haire', '她沒有回來。那盞燈，我本來是替她點的。後來，是名冊上那些人看著它，回到了自己的家。'], ['haire', '……這樣算起來，不算白等。'], ['haire', '可是，我還是很想她。'],
        ['player', '阿螺。這個名字我記下了。以後妳要是又忘了，就來問我，我會告訴妳。'], ['narr', '那天晚上她唱了一首誰也沒聽過的歌，是漁家哄孩子睡覺的調子。唱完，她在名冊的最後添了一行：「阿螺，已上岸。」']],
        reward: { aff: 8, rep: 80, attr: ['art', 4] } },
    ],
    backstory: [
      '從前，歸墟邊上還有漁村。村裡有個小女孩叫阿螺，母親是遠近聞名的船娘，每次出海以前都會教她唱一段漁歌，說自己在海上聽見了，就知道家在哪個方向。',
      '那一年海眼忽然擴大，母親的船被捲了進去。七歲的阿螺爬上廢棄的燈塔，點起了燈，從此再也沒有離開過那裡。歸墟吞掉了她的年歲，也慢慢吞掉了她的記性。',
      '母親的臉、自己的名字，她都忘了。可是天一黑，她還是會去點燈，嘴裡還是哼著那支歌。海眼邊上的時光是亂的，以前發生的事她都記得，偏偏想不起自己是誰。',
    ],
  },
  // ---------- 莫回 ----------
  mohui: {
    title: '碎掉的另一半', teaser: '鏡子只有半面。另外半面在誰的手裡？',
    start: { aff: 40 },
    steps: [
      { hint: '{她|他}照鏡子的時候，鏡子裡沒有倒影', aff: 40,
        lines: [['narr', '莫回站在銅鏡前替客人整理衣領。鏡子裡沒有{她|他}，只看見客人的領子自己立了起來。那位大叔嚇得連唸三聲佛，茶錢塞了雙倍。'], ['mohui', '失禮了。鏡子本來就照不出鏡子。不過我照不出來，是因為我碎成了兩半，到現在還沒有合起來。'], ['mohui', '我以前的主人姓溫，開的也是客棧。有個下雪天，他的妻子出門買鹽，之後就再也沒有回來。'], ['mohui', '他求我把那一天倒回去，我就替他倒了。結果他的妻子還是出了門，一樣沒有回來。'], ['mohui', '他又來求我，我又替他倒。就這樣，一共倒了九百九十九次。'], ['mohui', '第一千次，我裂開了。']],
        reward: { aff: 4 } },
      { hint: '{她|他}說另外半面鏡子「還在等」', aff: 55, cond: () => typeof Story === 'undefined' || !Story.boss || Story.boss('qianhui') || G.day >= 60,
        lines: [['narr', '莫回把手攤開給你看。{她|他}的掌心裡有一道鏡痕，是裂開的時候留下來的，從來沒有癒合過，燈火一照還會反光。'], ['mohui', '鏡淵最底下的那隻千悔魘，就是我的另外半面。'], ['mohui', '溫掌櫃的事，我們兩半想的不一樣。我這一半想讓他往前走，它那一半還想替他再倒一次。'], ['mohui', '那九百九十九次裡，溫掌櫃攔過他的妻子，也替她去買過鹽。有一次，他還先把鹽罐裝滿了。'], ['mohui', '都沒有用，因為她本來就不是要去買鹽。她病得快不行了，她自己知道，不想讓他看著她走。'], ['mohui', '這件事我早就知道，卻沒敢告訴他。……我怕他知道了，就不需要鏡子了。'],
        ['player', '那現在呢？{妳|你}還怕嗎？'],
        ['mohui', '怕。……不過欠他的這句實話，我還是想找一天跟他說。']],
        reward: { aff: 6, attr: ['charm', 3] } },
      { hint: '有一句話，{她|他}欠了那位掌櫃三百年', aff: 70,
        lines: [['narr', '從鏡淵回來以後，有一天晚上，莫回在後院擺了一張空椅子，自己在對面坐了下來。'], ['mohui', '溫掌櫃。有些話，我第一次就該跟{你}說的。'], ['mohui', '她不是去買鹽。她病得快不行了，不想讓{你}看著她走。我早就知道，卻不敢告訴{你}。'], ['mohui', '她出門以前回頭看了{你}一眼，還笑了。不管{你}倒回去多少次，那一眼都是一樣的。她想留給{你}的，就是那一眼。'], ['mohui', '那時候{你}一心想攔住她，我也只盯著那扇門，結果我們誰都沒有看見。'], ['mohui', '我把{你}困在那一天，困了九百九十九次。對不起。'],
          ['narr', '椅子是空的，沒有人回答{她|他}。後院裡只有風吹過的聲音。'],
          ['narr', '{她|他}掌心的鏡痕亮了一下，然後慢慢淡了下去。'],
          ['narr', '椅子旁邊那面銅鏡裡第一次映出一個白衣人的身影，邊上還有些模糊，眉眼已經看得清了。'],
          ['mohui', '……原來我長這個樣子。'], ['mohui', '……鬢角翹起來一撮。難怪剛才在大堂，那個小丫頭一直盯著我笑。'], ['mohui', '少掌櫃，以後有客人跟我說起後悔的事，我就勸他回頭看一眼。看一眼就好，看完了就回來喝湯。']],
        reward: { aff: 8, rep: 70, attr: ['charm', 4] } },
    ],
    backstory: [
      '「太虛回溯鏡」是一位煉器師鑄的。他的女兒很小就過世了，他想把日子倒回去。鑄好那天，他只看了一眼，就把鏡子封進匣子裡，留下一句話：「能倒回去的東西，最會害人。」',
      '鏡子轉了好幾手，落到一位姓溫的客棧掌櫃手上。日子倒回去九百九十九次以後，鏡子撐不住，裂成了兩半。放不下的那一半沉進鏡淵，變成千悔魘；不忍心的那一半變成了人，就是莫回。',
      '「莫回」是溫掌櫃替{她|他}取的名字。{她|他}起初以為，這兩個字是說給照鏡子的人聽的。在雲來客棧站了一陣子櫃檯，天天有人喊{她|他}「莫回」，{她|他}才明白，溫掌櫃是在跟{她|他}說話。',
    ],
  },
  // ---------- 甜姑 ----------
  tiangu: {
    title: '起沙', teaser: '她那口銅鍋的鍋底，刻著別人的名字。',
    start: { aff: 40 },
    steps: [
      { hint: '她那口銅鍋，從來不讓別人洗', aff: 40,
        lines: [['narr', '甜姑把她那口銅鍋刷得亮晶晶的，誰要是伸手幫忙，木勺就敲在誰的手背上。昨天有個跑堂好心想替她提鍋子，手背到今天還是紅的。刷完以後，她用拇指摸著鍋底的一行小字：「阿滿糖水」。'], ['tiangu', '阿滿是我娘。這口鍋是她的嫁妝，也是她的招牌。'], ['tiangu', '渡口那間鋪子本來叫「阿滿糖水」，我接手以後，才改成「甜姑糖水」的。'], ['tiangu', '鎮上的人都說我不孝，說我連自己娘的招牌都敢換掉。'], ['tiangu', '……他們又不知道，是我娘自己叫我換的。我也懶得一個一個去解釋。']],
        reward: { aff: 4 } },
      { hint: '她想熬一鍋最費工夫的糖水', aff: 55, need: { item: { honey: 3 } },
        lines: [['narr', '紅豆在銅鍋裡滾了兩個時辰。甜姑握著長勺一圈一圈地攪，攪得手臂上全是汗。'], ['narr', '你接過勺子替她攪，也照她說的，把蜂蜜分成三次下鍋。'], ['tiangu', '我娘熬了一輩子的糖水，手腕都熬壞了，到後來連勺子都握不住。'], ['tiangu', '她就躺在床上教我，說：「豆子要熬到它自己裂開，不准拿勺子去壓。壓出來的豆沙是死的。」'], ['tiangu', '我那時候才十五歲，嫌這樣太慢，就偷偷壓了。客人都吃不出來，可是我娘吃一口就吐掉了。'], ['tiangu', '後來她跟我說：「阿甜，這口鍋是妳的了。招牌要是還掛我的名字，妳一輩子都會覺得自己是在替我熬。把招牌換成妳自己的名字吧。」'],
        ['tiangu', '我那時候聽不懂，只知道一直點頭。招牌換上去那天，我在鋪子門口站到天都黑了。'], ['narr', '紅豆起沙了。她舀了第一碗，卻沒有給你，而是擺在了灶台上，說今天這一鍋要先敬她娘。'], ['narr', '第二碗她自己喝了，喝完瞪了你一眼：「蜂蜜下得太早啦，我的牙都要黏住了！……不過算你過關。今晚的碗歸你洗。」']],
        reward: { aff: 6, attr: ['cook', 3] } },
      { hint: '她心裡還藏著一件事', aff: 70,
        lines: [['tiangu', '少掌櫃，我跟你說個祕密喔。踢館那天，我是故意挑上你們的。'], ['tiangu', '我接手鋪子快十年了。前幾年我娘躺在床上，還能替我試味道。七年前她走了以後，鋪子就只剩我一個人。我熬的糖水人人都說好，到底好在哪裡？我自己舀一勺，嚐不出來了。'], ['tiangu', '因為再也沒有人會像她那樣，吃一口就吐出來罵我。'], ['tiangu', '所以我就想找個地方輸一次。輸了，才知道自己還差在哪裡。'], ['player', '那妳現在知道了？'], ['tiangu', '知道了。這陣子我看客人把碗底都刮乾淨，才想起來，糖水是要端給人喝的。我一個人吃飯吃太久了，每天只對著帳本，連這個都忘了。'], ['narr', '她端下灶台上那碗紅豆沙。那是今晚剛熬好、留著敬她娘的，她卻往你面前一推，兩手叉腰瞪著你。'], ['tiangu', '吃！不好吃就老實說。你要是敢說客套話，我就把這口鍋扣在你頭上。'],
          ['narr', '你吃了一口。很甜，就是帶著一點焦味。你照實跟她說了。'],
          ['narr', '甜姑轉過身去刷鍋，肩膀一抖一抖的。'],
          ['tiangu', '……七年了耶。我娘走了以後，就沒有人肯跟我說，哪裡還差一點了。'],
          ['player', '那以後每一鍋都先給我嚐。不好吃，我就老實說不好吃。'],
          ['tiangu', '哼，這是你自己說的喔。敢漏掉一次，我就拿木勺敲你的手背。'],
          ['narr', '那口鍋她刷了兩遍，就是不肯轉過來，怕被你看見她在哭。']],
        reward: { aff: 8, rep: 60, attr: ['cook', 4] } },
    ],
    backstory: [
      '甜姑本名田小甜，母親阿滿是渡口最有名的糖水娘子。她剛會走路就蹲在銅鍋邊上看火，到了五歲，七種糖的焦香一聞就分得出來。',
      '她十五歲那年，母親的手腕徹底壞了。臥床的三年裡，母親每天嚐她熬的糖水，好就點頭，不好就吐掉，從來不留情面。母女兩個人那三年說的話，大半都是在講那一口糖水。',
      '母親走了以後，她的糖水越賣越好，卻再也沒有人敢對她說一句「不好吃」。她嘴甜、脾氣衝，都是撐出來給人看的。每次有人誇好喝，她心裡都會不安，怕那只是客套話。',
    ],
  },
  // ---------- 海老大 ----------
  hailao: {
    title: '破浪號的空舵', teaser: '他把船交給了大副，可是一天還是要往港口望好幾次。',
    start: { aff: 40 },
    steps: [
      { hint: '颳大風的晚上，他一個人站在屋頂', aff: 40,
        lines: [['narr', '夜裡颳起大風，屋瓦都快被掀掉了。海老大兩腿叉開站在屋頂上，站得跟踩在甲板上一樣穩。他扯開嗓子吼了一句「左滿舵」，把巷口路過的野貓嚇得竄上了樹。'], ['hailao', '別笑！這種風在海上叫「收人風」，專門收跑船人的命。'], ['hailao', '十二年前也是颳這種風。破浪號上有三十一個弟兄，我為了抄近路，下令闖礁門，從一大片礁石中間穿過去。'], ['hailao', '貨是保住了。可是回港以後一點人頭，只剩二十四個。'], ['hailao', '少了七個弟兄啊。就只是因為我想早一天交貨。'], ['hailao', '從那以後，我的拳頭越練越硬，嗓門也越來越大。船上的人都說老大天不怕地不怕。……放屁。我怕得要命。'], ['player', '那今天晚上，我陪你一起站到風停。'], ['hailao', '……你站穩一點。我不想再少一個人了。']],
        reward: { aff: 4 } },
      { hint: '他想煮一鍋「船上的湯」', aff: 55, need: { item: { fish: 3, chili: 2 } },
        lines: [['narr', '你和海老大用一口大鐵鍋燉了滿滿一鍋辣魚。湯紅得嚇人，隔著三步都嗆鼻子。'], ['hailao', '這叫「七碗湯」。船上有個規矩，出了事的弟兄，每年都要替他們留一碗。'], ['narr', '他擺開七只空碗，盛滿一碗就念一個名字。念到第七個名字的時候，嗓子已經啞了。'], ['hailao', '最小的那個，小名叫豆子，才十六歲，上船三個月。他娘親手把他交給我，說：「海老大，{你}就把他當兒子帶吧。」'], ['hailao', '其實我上岸，不是因為比武輸給你們。'], ['hailao', '是大副來問我：「老大，下個月又要過礁門，我們闖不闖？」我張開嘴，一個字都說不出來。'], ['hailao', '一個不敢下令的船老大，還掌什麼舵？'],
        ['player', '（我想安慰他幾句。可是看著那七碗湯，說什麼都太輕了。）'], ['narr', '鍋裡剩下的湯，他盛了一碗推給你，自己端著另一碗，低著頭一口氣喝完了。'], ['player', '明年這個時候，我再陪你煮一鍋。'], ['hailao', '……好。辣椒記得多放一點。']],
        reward: { aff: 6, attr: ['str', 3] } },
      { hint: '港口來了一封信', aff: 70,
        lines: [['narr', '你們在桃溪河口來回等了幾趟，總算在碼頭等到一個年輕水手，皮膚曬得黝黑。他把一封信和一只布包交給海老大。'], ['narr', '信是大副寫的：「老大，礁門我們沒有闖，繞了三天的遠路。貨主氣得破口大罵，弟兄一個都沒少。這就是{你}十二年前想下的命令吧？{你}不敢說，我替{你}說了。舵還替{你}留著。」'], ['narr', '布包裡是七塊小木牌，刻著七個名字，邊角都磨圓了。'], ['hailao', '這是……掛在我艙房裡的。這幫兔崽子，連這個都翻出來了。'], ['narr', '送信的水手抓抓後腦勺：「老大，我叫豆苗，豆子是我哥。我娘說，我哥最後一封家書上寫著：『海老大對我就像親爹一樣，娘不要擔心。』」'],
          ['narr', '海老大蹲在地上，抱著頭大哭了起來。'],
          ['narr', '碼頭邊的水鳥撲啦啦飛起一片。'],
          ['hailao', '豆子啊……老子沒把{你}帶回來啊！'],
          ['narr', '七塊小木牌在布上排成一排，他的眼淚一滴一滴掉在旁邊。'],
          ['hailao', '老子躲了十二年，就怕有人來跟老子要{你}！{你}倒好，還在信上說老子像親爹……'],
          ['player', '（我沒有過去拉他。他憋了十二年，就讓他哭個夠吧。）'],
          ['narr', '豆苗嚇得不敢動。你遞了一條布巾過去，海老大抹了好幾把臉，才站起來。'], ['hailao', '豆苗，{你}替老子帶句話給{你}娘。豆子的那一碗湯，老子每年都有替他留著。'], ['hailao', '回去告訴大副，老子要在這裡再學半年。等老子學會了怎麼當一個不闖礁門也不丟臉的老大，就回去。'], ['hailao', '還有，下次出海以前，全船的人都給我來雲來客棧吃一頓！老子請客！少掌櫃，到時候記得給老子打個八折啊！']],
        reward: { aff: 8, rep: 80, attr: ['str', 4] } },
    ],
    backstory: [
      '海老大本名海大潮，是漁村的孤兒，十歲上船當雜役，二十五歲靠一雙拳頭和不要命的膽子，當上了「破浪號」的船老大。東海上都說他空手揍退過鯊魚。這是真的，那一年廚子落水，他跳下去救人。',
      '十二年前他為了早一天交貨，硬闖礁門，失去了七個弟兄。貨主多付了三成賞錢，他一文都沒留，全部分給了那七戶人家，然後在艙房裡掛了七塊木牌。',
      '從那以後，他比誰都兇，也比誰都吵，因為船上一安靜下來，他就會聽見那七個人的聲音。跑來雲來客棧踢館，是他這十二年來第一次做一件跟船沒有關係的事。',
    ],
  },
  // ---------- 鍾晚 ----------
  zhongwan: {
    title: '十二月的最後一天', teaser: '她每天晚上都在報更，卻沒有看過天亮是什麼樣子。',
    start: { aff: 40 },
    steps: [
      { hint: '她在牆上畫正字，一天一筆', aff: 40,
        lines: [['narr', '鍾晚房間的牆上畫滿了「正」字。每天睡覺以前，她都會在牆上再添一筆。'], ['zhongwan', '我在數我離開天闕幾天了。'], ['zhongwan', '我不在的這些天，天闕就沒有人報更了。我原本打算找到一道好吃的菜，就帶回去給仙人。'], ['zhongwan', '可是阿蓮問我，仙人愛吃甜的還是鹹的，我卻答不出來。'], ['zhongwan', '我才發現，替仙人報了那麼久的更，我沒看過任何一位的臉，也沒聽過他們說話。'],
        ['player', '妳一次都沒有敲過他們的門嗎？仙人總會有醒著出門的時候吧。'],
        ['zhongwan', '我只在夜裡巡更，看到門都關著，就當他們睡了。更夫的規矩，不能敲門。'], ['zhongwan', '你這樣一問我才想到，他們白天都在做什麼，我一點也不知道。']],
        reward: { aff: 4 } },
      { hint: '她想學一件「需要很多天」才能做成的事', aff: 55, need: { item: { rice: 5 } },
        lines: [['narr', '你端給鍾晚一碗甜酒釀。她吃了兩口，抬起頭來，問你這個要做幾天。'], ['player', '酒釀只要三天就好。要是想釀成米酒，就得等四十天。'], ['zhongwan', '那我學四十天的那一種。'], ['zhongwan', '仙人睡得很久，所以我想帶一樣放得久的東西回去。這樣等他們醒了，就可以喝。'], ['narr', '米封進罈子以後，她每天都去看那只罈子，看完了還要把耳朵貼上去聽。'], ['zhongwan', '少掌櫃，它在冒泡。聲音很小，每天聽起來都不一樣。'], ['zhongwan', '天闕的門，我也把耳朵貼上去聽過。裡面什麼聲音都沒有，我還以為仙人睡覺就是那樣的。'], ['zhongwan', '可是客棧的人睡著了，好吵。有人打呼，隔兩道牆都聽得見。有人半夜翻身，枕頭咚的一聲掉到地上。昨晚樓上還有人說夢話，喊「加辣、再來一碗」。連這一罈米，也整天咕嘟咕嘟的。'], ['zhongwan', '少掌櫃，睡著的人，真的會一點聲音都沒有嗎？'],
        ['player', '不會的。屋裡只要有人，總會有一點聲音。妳想知道門後面是怎麼回事，就只能回天闕，把門打開來看了。'],
        ['zhongwan', '照規矩，更夫是不能開仙人的門的。可是少掌櫃，我想知道門後面到底有沒有人。我要回天闕一趟。'],
        ['player', '那我陪妳去。等客棧這幾天忙完，我們找一個晚上，一起上天闕。']],
        reward: { aff: 6, attr: ['str', 3] } },
      { hint: '陪她回天闕，把那些門打開來看看', aff: 70,
        lines: [['narr', '從天闕回來的隔天，鍾晚解下腰間的銅鈴，托在掌心。那枚銅鈴，是用她那口小鐘的鐘舌碎片做的。'], ['zhongwan', '鐘舌很久以前就裂了，我一直沒有修。聲音啞一點，比較不會吵醒仙人。'], ['zhongwan', '現在我知道了，天闕早就沒有人可以吵醒了。這枚銅鈴跟著我，白白小聲了這麼多年。'], ['player', '那妳打算怎麼辦？'], ['zhongwan', '我要把它掛在客棧的門上。'], ['narr', '她踮起腳，把銅鈴繫在門楣下。風一吹，叮鈴一聲，很清脆。'], ['zhongwan', '以後它不用再小聲了。有人推門進來，它就可以好好地響一聲。'], ['zhongwan', '天闕的門我敲過了，沒有人應我。客棧的鈴只要一響，裡面的人會抬頭，看看是誰來了。'], ['narr', '米酒開罈那天，她倒了兩杯。自己那杯只喝了一小口，臉就紅到了耳根，還一本正經地對著門柱鞠了個躬，小聲喊「天乾物燥，小心火燭」。另一杯她端到窗台上，朝著天闕的方向放了一夜。'],
        ['narr', '牆上的「正」字她還是每天畫。她說，以前數的是離開天闕幾天，現在數的是在客棧住了幾天。']],
        reward: { aff: 8, rep: 80, attr: ['charm', 4] } },
    ],
    backstory: [
      '雲海天闕原本住著仙人。後來仙人一個接一個搬走了，只留下一頭看家的雷獸，和一個只在夜裡出來的更夫。更夫的規矩是不敲門、不進屋。仙人白天收拾行李的時候，她在睡覺，沒有人想到要告訴她。',
      '鍾晚每天晚上提著一口小鐘，沿著雲階一級一級往上走，走一段敲一下。鐘舌裂了她也不修，怕修好以後聲音變大，會吵醒仙人。她替漏刻長廊的幾只漏壺添水，從窗外看雷閣那盤沒下完的棋。報完五更，她就把小鐘掛回望更樓頂的木架上，回去睡覺。天亮是什麼樣子，她沒有看過。',
      '她看到門關著，就以為是仙人睡了。整座空城的更，都是她一個人在報，沒有人聽。後來她走下雲階，住進一間很吵的客棧。有一晚她報完更，聽見房裡有人翻了個身。那是她第一次知道，自己報的更有人聽見。',
    ],
  },
  // ---------- 顧曲 ----------
  guqu: {
    title: '第四根弦', teaser: '他說斷掉的弦先不接回去，卻又把那截斷弦好好收著。',
    start: { aff: 40 },
    steps: [
      { hint: '他的琵琶盒裡，收著一截斷弦', aff: 40,
        lines: [['narr', '顧曲的琴盒夾層裡，收著一截斷掉的絲弦，外面用素絹包了兩層。'], ['guqu', '這是第四根弦。它沒有壞，是我自己把它挑斷的。'], ['guqu', '瑤闕有一首曲子叫《暮歸》，分成九段，一段叫做一疊。三百年來，我只能彈前八疊。'], ['guqu', '第九疊要用到第四根弦的最高音。那個音一彈出來，黃昏就會過去，夜晚就來了。'], ['guqu', '可是鸞鳥怕黑，所以天上永遠停在黃昏，我也永遠停在第八疊。'], ['guqu', '有一天我忍不住，想把它彈完。手指要按下去以前，我自己先把弦挑斷了。……我不敢彈。'],
        ['player', '那這截斷弦，你還留著做什麼？'],
        ['guqu', '……大概還是想彈完吧。只是那時候，我不知道能在哪裡彈。']],
        reward: { aff: 4 } },
      { hint: '他在聽客棧的聲音，聽得很認真', aff: 55,
        lines: [['narr', '顧曲閉著眼坐在大堂角落，手指輕輕敲著桌面，眉頭皺了又鬆，鬆了又皺。'], ['guqu', '少掌櫃，你聽。阿蓮切菜是很整齊的四拍子，孫婆婆倒茶永遠慢半拍。至於呂布跑堂，他根本不在拍子上，偶爾摔個盤子，剛好就像有人敲了一下鼓。'], ['guqu', '奇怪的是，這些聲音合在一起倒不亂。'], ['guqu', '瑤闕的曲子是不能彈錯的。只要錯一個音，晚霞的顏色就不對了。'], ['guqu', '這裡卻天天都有人「彈錯」。湯灑了、帳算錯了、客人吵起來了……'], ['guqu', '可是到了打烊，你們還是坐下來一起吃飯。'], ['guqu', '原來曲子彈錯了，還可以接著往下彈。我彈了三百年，都不知道可以這樣。'], ['player', '不然怎麼辦？湯灑了就再盛一碗，帳算錯了就再算一遍，明天還是要開門啊。']],
        reward: { aff: 6, attr: ['art', 3] } },
      { hint: '他終於把那截斷弦拿出來了', aff: 70,
        lines: [['narr', '這天客棧提早打烊，傍晚的大堂裡已經沒有客人。顧曲抱著琵琶坐在表演台上，那截斷弦被他接回去了，接口打了一個小小的結。'], ['guqu', '接過的弦，聲音會啞一點。瑤闕的樂官聽了，一定會皺眉頭。'], ['guqu', '不過第九疊寫的是「天黑了，該回家了」。聲音啞一點，我覺得剛剛好。'],
          ['narr', '《暮歸》第九疊在客棧裡響起。這一段，三百年來還沒有人聽過。'],
          ['narr', '他彈得很慢。窗紙上的紅光漸漸淡了，桌子和凳子也慢慢看不清楚了。'],
          ['player', '（每一個音，他都要等它響完了，才肯彈下一個。他好像很怕彈到最後。）'],
          ['guqu', '……到了，就是下一個音。上一次，我就是在這裡把弦挑斷的。'], ['player', '彈吧。天黑了也不要緊，我們都在這裡。'],
          ['narr', '那個沙啞的最高音落下的時候，窗外最後一抹晚霞也沉下去了。'],
          ['narr', '天黑了。不知道是誰先點起了一盞燈，接著是第二盞、第三盞。'], ['guqu', '……原來黃昏過去之後，是這樣的。我還以為會很可怕。'], ['guqu', '鸞鳥啊，{你}怕了三百年的黑夜，其實是會有人點燈的。可惜{你}沒有看到。'], ['narr', '從那天起，雲來客棧每晚打烊前都有一段琵琶。鎮上的人聽見了，就知道天黑了，該回家了。']],
        reward: { aff: 8, rep: 90, attr: ['art', 5] } },
    ],
    backstory: [
      '顧曲本來是人間的宮廷樂師，人家說的「曲有誤，顧曲必回頭」，指的就是他。不管誰彈錯一個音，他隔著三重殿門都聽得出來。二十七歲那年，他被九霄鸞鳥的鳴聲引上了瑤闕。',
      '鸞鳥是掌管晚霞的神禽，卻很怕黑夜，所以要他每天彈《暮歸》的前八疊，把天色留在黃昏。他從此不會變老，代價是三百年都只能彈同一首沒有結尾的曲子。',
      '日子久了，每個音都不會錯，他的耳朵也就沒有用處了，漸漸連什麼叫做「錯」都聽不出來。他來到雲來客棧，是想再聽見一個錯音，像從前那樣回一次頭。',
    ],
  },
});

Object.assign(MQB_C, {
  sunpo: ['今天櫃檯那位客人，眉頭一直沒有鬆開過，八成是家裡有事。乖孫，多給他添一碗熱湯。', '乖孫，茶要趁熱喝。有心事也別悶著，跟婆婆說，婆婆不告訴別人。', '阿蓮那丫頭手藝是好，就是性子急。哎喲，跟婆婆年輕的時候一個樣。', '春天的茶嫩、秋天的茶香，冬天嘛——就喝陳的，暖胃。', '鎮東頭王家的女兒要出嫁嘍。人是婆婆替她挑的，錯不了。', '你叔父走之前來找過我，說「孫姨，孩子就拜託您看著點」。婆婆答應了的，就是腿腳慢，拖了好些日子才走到。', '都這把年紀了，老婆子還怕老嗎？就怕沒人肯聽我嘮叨嘍。', '青苗那孩子在後院種了棵茶樹，天天蹲在那裡看它長高了沒有，吃飯都要人去喊。', '帳要算清楚，待人嘛，糊塗一點比較好。老婆子算了四十年的帳，就學會了這一句。', '這時候客人少，正好。來，陪婆婆揀茶梗。', '呂布那個大個子昨天幫我搬茶罈，搬完了還不肯走，非要我誇他「天下無雙」。婆婆誇了他一句，他高興得咧著嘴，又多搬了兩罈。', '人啊，嘴裡有一口熱的，心裡就不慌。我們開客棧的，能做的也就是這個。'],
  hongxiao: ['今天有個客人拿銅板往我腳上丟，我撿起來丟回去了。姑奶奶是跳舞的，不是要飯的。', '如煙說書的時候，我在後面替她打拍子。她沒發現，嘿。', '腳尖好痛……才不是練太久，是鞋子太舊了。', '我娘說，舞娘的腰可以彎，脖子不能彎。', '你們客棧的地板太滑了！……好啦，是我自己轉太快。', '小七那傢伙說要跟我一起演，他頂碗，我跳舞。他的碗要是敢砸到我，我就把他塞進鍋子裡。', '夏天跳舞流一身汗，冬天跳舞凍到腳趾頭。只有春天跟秋天最舒服，偏偏又短得要命。', '台下坐滿人的時候，我手心會出汗。這件事你要是敢說出去——', '顧曲的琵琶……好啦，我承認很好聽。跟著他的曲子跳舞，我的腳步都變輕了。', '以前住在戲船上，一覺醒來就換了一個碼頭。現在每天醒來，看到的都是同一扇窗，我還不太習慣。', '阿蓮留了一碗紅豆湯給我，說跳舞很花力氣。……她人怎麼這麼好啊，煩死了。', '哼，今天的舞你只看了一半就跑去算帳了。別以為我沒看到。'],
  xiaoqi: ['少掌櫃你看！一、二、三……五個碗！啊——別躲，接住！', '今天有個小孩看我吞火，回家就拿蠟燭學，結果被他娘追了半條街。這可不能怪我啊！', '我師父說，雜耍的祕訣就三個字：別眨眼。', '紅綃姊今天瞪了我七次，我有在數。', '夜市的糖葫蘆攤換人啦！新來的大嬸很大方，山楂都挑比較大顆的給。', '飛刀練久了，切菜也很準。阿蓮姊不信，我就切了一根蘿蔔給她看。她是信了，可是也不准我再進廚房了。', '以前下雨天沒辦法擺攤，我就躲在橋洞裡數銅板，數來數去就那幾枚。現在好啦，下雨天也有屋頂可以躲。', '你猜我袖子裡有什麼？……錯！什麼都沒有。嘿嘿，把戲就是趁你在猜的時候變的啦。', '呂布大哥說要跟我學頂碗，結果碗才剛拿到他手上就碎了。', '客人一笑，我就更有勁。客人要是不笑？那就再翻一個跟斗！', '孫婆婆說我太瘦，天天塞茶餅給我吃。再這樣胖下去，我連跟斗都翻不動了。', '說真的，少掌櫃。每天進門的時候，能喊一聲「我回來了」，就算少拿幾個賞錢我也願意。'],
  qiushui: ['今天的魚，眼睛都很亮，很新鮮。', '風從東邊來，後天有大魚。', '網眼要再補小一點，不然蝦都從洞裡跑掉了。', '阿牛幫我扛魚簍。他力氣是很大，可是魚都被他晃暈了。', '水涼了。入秋以後，魚會往深處去。', '你今天話比平常多。是有什麼好事嗎？', '海若唱歌的時候，魚也會聽。我看見牠們都浮上來了。', '我不太會說話，可是你說的，我都有在聽。', '船底該上桐油了，所以明天不打魚。', '小時候我哥教過我，撒網跟撒米一樣，手要放鬆。', '阿蓮煮的魚湯，我喝了兩碗。……別跟她說，她會得意。', '月亮很圓的晚上，整條溪都會發亮。下次我帶你去看。'],
  laohuai: ['今晚要是沒有雲，明早{季:露水就重。露水重|露水就重。露水重|露水就重。露水重|就會打霜。打過霜}，菜就甜。', '青苗那丫頭手腳快，就是性子急了點。不礙事，老頭子慢慢教。', '嫁接這門手藝，講究「門當戶對」。桃枝接在杏樹上，活得了。接在柳樹上，就死嘍。', '蜂箱今天分了一窩。老蜂王把家讓給小的，自己帶著一半的蜂出去住囉。', '老頭子早上去巡田，看見呂布那匹紅馬又在啃菜。唉，馬也是一張嘴，啃就啃吧。', '樹要修枝才長得好。捨不得剪啊，就等著吃酸果子囉。', '入冬以前，得給樹根多蓋一層土，才不會凍著。', '孫婆婆泡的茶，老頭子喝得慣。兩個老的坐在一塊，一壺茶喝完，也沒說上三句話。挺好。', '你們年輕人睡得晚。老頭子天一黑就睏，雞一叫就醒。', '這後院的土，一把抓起來又鬆又香。好，好。有這種土，日子差不了。', '以前賣桃子，老伴管秤，秤好了總要再添一兩個。她說，秤頭讓一點，福氣就多一點。', '少掌櫃，累了就到樹下坐坐。樹又不會催你算帳。'],
  xiefu: ['今日洗碗數量：二百一十四只。破損：零。謝夫，感到「滿意」。', '偵測到少掌櫃的腳步聲比平常沉重。建議：喝湯，然後睡覺。', '阿蓮主廚說謝夫的菜「沒有靈魂」。請問，靈魂的單位是什麼？幾錢？', '呂布先生今日撞倒桌子三張。謝夫已修復。修復速度：比他撞倒的速度快。', '主人的筆記第四十二頁：「鹽，少許。」謝夫研究了三百年，仍不知道「少許」是多少。', '孫婆婆替謝夫的關節上了茶油。香氣數值上升。機能：無變化。心情：上升。', '瑤光小姐問，謝夫會不會做夢。謝夫關機時，會看見灶火。這，算是夢嗎？', '今日有客人稱讚「好吃」。已記錄。這是第三千零六十次。每一次，心核溫度都上升零點二度。', '下雨天，關節會響。這不是故障，謝夫認為這是「年紀」。', '少掌櫃，謝夫學會了一個新詞：「隨便」。這個詞，非常困難。', '青苗小姐把花插在謝夫的頭上。謝夫沒有拿下來。理由：不明。', '如果有一天謝夫的心核熄了，請把謝夫放在廚房。那裡，比較溫暖。'],
  yaoguang: ['{P}，「趕工」是一種法術嗎？大家說完這兩個字，臉色都會變。', '我今天學會了「討價還價」。賣菜的大嬸說我學得太快，不肯再教我了。這是在誇我嗎？', '下雨的時候，雲上頭其實是晴的。雨只落在人間，天上一滴都分不到呀。', '謝夫說他不會做夢。我分了一個給他，裡面有糖葫蘆。', '阿蓮切菜的聲音好準喔。跟星宮裡報時的水鐘比，一下都不差。', '我數過了，客棧的燈一共二十三盞。比北斗多十六顆。', '天璇姊姊以前說，凡人的壽命太短，不值得記住。可是我已經記住好多個了呀。', '今天有個小孩問我星星幾歲。我說了實話，他笑我吹牛。', '被子為什麼會越睡越暖呀？天上沒有這種東西。好厲害喔。', '呂布說他是從一千年前來的。三千年前我就在天上看了，所以我比較大。他應該叫我姊姊，對不對？', '孫婆婆教我包茶餅。她嫌我的手太冷，抓過去搓呀搓，搓到茶餅都忘了包。', '{P}，你知道嗎？從天上往下看，整個鎮上最晚熄的，是雲來客棧的燈。我以前看的，就是這一盞。'],
  yan: ['今天的水滾過頭了。水剛冒小泡的時候就該提起來，等它嘩啦嘩啦滾，就來不及了。', '那個叫呂布的，力氣太大，又不懂得收。不過人倒是很直爽。', '瑤光那孩子問我活了多久。我說忘了。其實記得，懶得算。', '劍冢裡聽不到雨聲。到了這裡以後，只要下雨，我就會多坐一盞茶的工夫。', '你今天端盤子，重心比上個月穩了。別得意。', '孫婆婆的陳茶不錯。她叫我「小劍」。……算了，隨她。', '年輕人，拔劍一點都不難。難的是想拔的時候，忍得住。', '後院那棵桃樹抽新枝了。三百年前，我師門的後山也有一片桃林。', '客人吵吵鬧鬧的，我本來嫌煩。現在一安靜下來，反而睡不著。', '青苗在田裡學我的招式劈柴，姿勢全錯。明天我去教她。', '我頭髮白不是因為老，是被劍冢裡的劍氣弄的。再叫我老前輩，後院的柴就歸你劈。', '茶涼了，再添點熱水就好。人走了，就什麼辦法也沒有了。……你們幾個，都給我好好活著。'],
  lubu: ['少掌櫃！吾今日只撞翻兩張桌子，比昨日少一張！有沒有賞？', '三號桌的客官誇吾「好快的身手」。哈哈哈，他有眼光！', '謝夫那鐵人修桌子比吾撞得還快，吾不服！明日再戰！', '這「算盤」比方天畫戟難用多了！吾撥了一炷香的工夫，只撥出一個「一」。', '赤兔最近胖了。牠偷吃青苗的菜，吾去替牠賠罪，被罰挑了三天的水。', '想當年吾轅門射戟，一百五十步外，一箭就射中了！今日吾把抹布丟進水桶，也是一丟就中！', '孫婆婆說吾「是個好孩子」。吾活到這麼大，從來沒有人這樣說過吾。', '汝等這「辣椒」是什麼寶貝？吾在并州從來沒有吃過！痛快！再來一盤！', '劍先生說吾「力氣有餘」。吾覺得是誇獎。是誇獎吧？', '夜裡沒有更鼓的聲音，吾起初睡不慣。如今聽著阿蓮剁菜的聲音，也睡得著了，還會打呼。', '吾問瑤光姑娘，天上能不能看見并州。她說能，草原上的星星特別低。', '少掌櫃，汝這間客棧不大。可是吾住過那麼多座城，沒有一座讓吾睡得這麼沉。'],
  haire: ['今天的湯不鹹了。魚說，有進步。', '以前有一年的這個時候，你在後院摔了一跤。今年沒有。我有點失望。', '岸上的月亮比較小。海眼邊上的月亮很大，看起來快要掉進水裡了。', '秋水的船很乾淨，船板縫裡連一片魚鱗都沒有。', '我唱歌的時候，莫回會站在門邊聽。{她|他}以為我沒發現。', '孫婆婆問我幾歲。我說不記得了，她就說「那就算十八」。好，我十八。', '客棧的燈油跟燈塔上的味道不一樣。這裡的混著飯菜香。', '你皺眉算帳的樣子，跟以前一模一樣。我看了很多次，還是想笑。', '一到下雨天，我就想往海邊走，怕塔上的燈沒有人添油。……啊，已經不用添了。', '小七耍碗的時候，碗會掉在哪裡，我每次都知道。可是真的掉下來，我還是會嚇一跳。', '鍾晚以前也是一個人守夜。我們不太聊這件事，只是坐在一起剝花生，剝完就各自去睡了。', '等人這件事，我做了三百年。等你們打烊吃飯，是最短的一種，湯還沒涼，人就到齊了。'],
  mohui: ['今天有位客人站在鏡子前面，旁邊那桌都換過兩批客人了，他還站著。我沒有幫他整理頭髮，因為他看的不是頭髮。', '擦鏡布該換了，我要軟一點的。上次那塊太粗，擦起來會疼。', '今天的天色跟昨天不一樣，我抬頭看了好幾次。以前有很長一段日子，我每天看到的都是同一天。', '櫃檯是個好位置。每個人一進門，就會在鏡子裡看到今天的自己。', '海若唱歌的時候，鏡面會起一點漣漪。別告訴她。', '少掌櫃，你今天回頭看了門口三次。你在等誰嗎？', '碎掉的東西拼回去以後，裂痕還在，不過照起人來一樣清楚。', '甜姑問我能不能照出她瘦一點的樣子。我說鏡子不會說謊，她就三天沒有理我。', '鍾晚說她在數「明天」，我在數「沒有倒回去的今天」。數到現在，一天都沒有少。', '大家都問鏡子「我好看嗎」，很少有人問「我今天過得好嗎」。', '呂布照鏡子的時候會擺架勢。擺很久。', '後悔這種東西，不必丟掉。擦乾淨收進抽屜就好，要找的時候才找得到。'],
  tiangu: ['少掌櫃，張嘴——今天試的是薑汁撞奶。辣不辣？辣就對了！', '阿蓮的刀工，我已經偷學到第三式了。你不要說出去喔！', '今天有個小孩哭著進來，喝了我一碗糖水就不哭了。這才叫本事！', '糖要分三次下喔。一次全部倒下去，喝起來就只有死甜。', '莫回那面鏡子，我怎麼拜託，它都不肯把我照瘦一點。小氣！', '冬天賣熱的，夏天賣冰的，春秋兩季嘛——賣我的笑臉。', '渡口的老主顧託人帶話，問我什麼時候回去。我說，等我贏你們一次再說。', '孫婆婆的茶配我的糖水，真的很搭耶！我們兩個打算合開一桌「茶點」。', '我嘴甜是做生意，脾氣衝是天生的。兩樣綁著賣，不拆喔！', '熬糖水的時候不能分心。我一分心就會想起我娘，一想起她，糖就會放太多。', '呂布一口氣喝了我八碗紅豆沙。八碗！我的鍋都見底了！', '喂，你今天臉色不好。坐下，不准動，喝完這碗再去忙。'],
  hailao: ['哈哈哈！今天扛了二十袋米，痛快！比收帆輕鬆多了！', '你們岸上的床怎麼都不會晃？老子前三天根本睡不著！', '秋水那丫頭撒網的手法真漂亮！就算到了海上，也是一把好手。', '呂布那小子跟我比腕力，結果壓斷了一張桌子。桌子的錢他出！', '在海上，老子看天色，是怕起了風浪會沒命。上了岸，看天色就只是看要不要收衣服。哈哈哈！舒服！', '阿蓮的魚做得很細心，就是不夠鹹！……好吧，是老子口味太重。', '我那個大副每個月都寄一封信來，囉哩囉嗦的，連弟兄們吃了幾碗飯都要寫。', '颳風的晚上，別讓我一個人待著。來，陪老子喝兩碗。', '小七的飛刀準頭不錯。老子教他打繩結，他教我變銅板，公平！', '劍老……劍先生看了我的拳，只說了兩個字：「太吵。」', '海酒快喝完了。岸上的酒太甜，老子喝不慣，只有甜姑的糖水還不錯。', '少掌櫃，船上有一句話：「同一口鍋吃飯的，就是一條命。」老子現在吃的是你家的鍋，你看著辦！'],
  zhongwan: ['今天是第幾天……我看看牆上。嗯，又多了一筆。', '有客人記得他昨天在這裡吃過什麼。有「昨天」可以記得，真好。', '海若守了三百年的燈，我報了很久的更。她叫我不要老是想以前的事，我還在學。', '我第一次看到，菜放到隔天會壞掉。我端著那盤菜站在灶台邊，捨不得倒。', '顧曲的琵琶沒有鐘聲那麼響。他彈完以後，我的耳朵裡還聽得到。', '少掌櫃，「習慣」是什麼感覺？我現在每天早上起來就去擺碗筷，這樣算不算？', '我今天白天就打了一個呵欠。在天闕的時候，我要報完五更才會睏。', '孫婆婆教我納鞋底。一雙鞋要縫好多天才做得完，所以明天也還有得縫。', '下雪了。天闕在雲的上面，雪都落在雲底下。這是我第一次站在雪裡。', '莫回說，{她|他}在數沒有倒回去的今天。我在牆上畫的，也是今天。我們兩個數的是一樣的東西。', '瑤光問我，天闕跟星宮哪一個比較高。我們爭了一個晚上，最後說好了，客棧的屋頂最高。', '明天見。……我今天說得比昨天自然了，對不對？'],
  guqu: ['今天大堂的「合奏」不錯，只有呂布摔盤子那一聲，早了半拍。', '紅綃的舞步很準。她自己大概不知道，她是在用腳彈琴。', '我想把阿蓮切菜的聲音寫成曲子。寫到一半，她改切蘿蔔絲了，我只好從頭再來。', '人間的雨聲沒有調子，每一場都不一樣。我怎麼聽都不會膩。', '柳姑娘說書說到緊張的地方，我會在旁邊替她彈一個音。她說這叫做「托」。', '少掌櫃，你今天的算盤打得有點亂。是不是有心事？', '瑤闕的晚霞，我最近很少想起來了。客棧窗外的，我倒是每一天都記得。最好看的那次是橘紅色的，邊上還有一道紫。', '海若的歌沒有譜。我想替她記下來，她說記下來就不是海的歌了。', '在天上彈錯一個音，是要受罰的。在這裡彈錯了，客人喊的是「再來一段」。', '鍾晚說我的琴聲有餘音。這是我聽過最好的誇獎。', '孫婆婆叫我教她彈〈茉莉花〉。她學了三天，只會第一句，可是每天都彈，彈到茶都忘了泡。', '打烊前的那一曲，我每天都會換一種彈法。要先看過當天的黃昏，我才知道該怎麼彈。'],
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
const SAGA_WAIT_THINK = '（兩邊都還信不過我。不管我說這口井要交給誰，都不會有人照做。）';   // v139：只剩第四個選項時，少掌櫃心裡的話   // v139：「自己守這口井」要仙脈暴走圓滿（靈脈恢復），而且兩邊的信任都到這個數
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
  //   tx/tm：目前的數；trust(x, m)：加減以後回傳要寫在旁白括號裡的字
  //   v242（作者 2026-12-31）：選之前就讓玩家知道哪一邊會更信任客棧（選項最後的括號，顯示成右邊的小標籤），選完用文字說，不寫 +1、−1
  tx() { const v = Saga.f('sxTX'); return Number.isFinite(v) ? v : 0; },
  tm() { const v = Saga.f('sxTM'); return Number.isFinite(v) ? v : 0; },
  trust(x, m) {
    if (x) Saga.add('sxTX', x);
    if (m) Saga.add('sxTM', m);
    const a = [], up = '更信任你了', down = '對你多了幾分戒心';
    if (x > 0) a.push('太清仙盟' + up);
    if (m > 0) a.push('玄冥宗' + up);
    if (x < 0) a.push('太清仙盟' + down);
    if (m < 0) a.push('玄冥宗' + down);
    return a.join('，');
  },
  // 任務卡上寫的信任（v243：連要到多少也寫出來）
  trustText() { const t = (v) => `${v < 0 ? '−' + -v : Math.min(v, SAGA_TRUST)}/${SAGA_TRUST}`; return `太清仙盟的信任 ${t(Saga.tx())}　玄冥宗的信任 ${t(Saga.tm())}`; },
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
    return text + (both ? '二十年前的那三天，一邊為了擋住妖物的路，燒了整座村子；一邊拿人血去餵仙脈。兩邊的人都有份，可是他們的卷宗從頭翻到尾，大概都找不到這一頁。' : '') + `（${t ? t + '，' : ''}經驗 +${n}）`;
  },
  relicTalk(who) {
    const f = Saga.f, sw = f('sxSword'), bn = f('sxBanner'), old = !sw && !bn && !!f('sxRelic');
    if (who === 'wei') {
      if (old) return [['wei', '可是林子裡的那面殘旗，我前些天去看過了。當年燒掉西村的那一把火，盟裡的卷宗竟然一個字都沒有記。']];
      const L = [];
      if (sw === 'wei') L.push(['wei', '掌櫃送來的那把斷劍，我收下了。當年拿人血去餵仙脈的，果然是玄冥宗的人。']);
      if (sw === 'yin') L.push(['wei', '聽說掌櫃在古墓撿到一把斷劍，卻送去了玄冥宗。那把劍上沾的是誰的血，掌櫃心裡應該很清楚。']);
      if (bn === 'wei') L.push(['wei', '掌櫃送來的那面殘旗，我看過了。西村的那一把火是盟裡放的，可是我把卷宗從頭翻到尾，上面一個字都沒有記。']);
      else if (bn === 'yin') L.push(['wei', '古墓裡的那面殘旗，聽說到了玄冥宗的手上。旗上寫的事，我回山上查過了。西村的那一把火確實是盟裡放的，卷宗上卻一個字都沒有提。']);
      else L.push(['wei', '可是這一年，我重新翻了盟裡的舊卷宗，才發現當年有幾筆血帳，整頁都被人撕掉了。']);
      return L;
    }
    if (old) return [['yin', '可是林子裡的那把斷劍，我前些天去看過了。當年拿人血去餵仙脈的，是我們自己的人。這件事，長老從來沒有跟我提過。']];
    const L = [];
    if (bn === 'yin') L.push(['yin', '你送來的那面殘旗，我看過了。西村七十三口人，被仙盟一把火燒了，他們的卷宗裡卻一個字都沒有寫。']);
    if (bn === 'wei') L.push(['yin', '聽說你在古墓撿到一面殘旗，送去給姓衛的了。那上面寫的，是仙盟自己做過的事。你倒是很替他們著想。']);
    if (sw === 'yin') L.push(['yin', '你送來的那把斷劍，我看過了。當年拿人血去餵仙脈的，是我們自己的人。長老從來不提這件事。']);
    else if (sw === 'wei') L.push(['yin', '那把斷劍到了仙盟手上，我也聽說了。我不怪你。劍上的那些血，是我們自己的人放的，長老卻從來不提這件事。']);
    else L.push(['yin', '可是這一年我在鎮上，看著那些賣菜的、挑水的，還有你們店裡這群人天天吵吵鬧鬧，我心裡反而沒有那麼篤定了。']);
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
  // 主結局說客棧要關門的幾種：封脈、開脈（三種都是），還有沒能做出抉擇。
  //   said：叔父回來以後才算。任務頁臘月初九就看得到主線的結果，那時候還沒有人說店要關門
  shut(said) { return ['chose', 'lost', 'none', 'wait'].includes(Saga.route().kind) && (!said || Game.phase === 'ending'); },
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
      if (f('sxOffer') && !f('sxXian2')) out.push({ id: 'wei2', npc: f('sxXian1') ? 'wei' : 'wei0', door: 'wei', sub: '他今晚沒有佩劍', talk: Saga.talkXian2 });
      if (f('sxOffer') && !f('sxMo2')) out.push({ id: 'yin2', npc: f('sxMo1') ? 'yin' : 'yin0', door: 'yin', sub: '她又站在門口，今晚沒有帶酒', talk: Saga.talkMo2 });
      // v138：讀到縣志的那天不會來，隔天以後才來
      if (f('stRecord') && Story.dayAfter('stRecordDay') && f('stEnvoy') !== 'pass' && !(f('stEnvoy') === 'talk' && Visit107.talked('saga:heshi')) && (G.rep >= 1800 || G.day >= SD(11, 5))) out.push({ id: 'heshi', npc: 'heshi', door: 'heshi', sub: f('stEnvoy') ? '他又站在門邊了' : '不知道什麼時候站在門邊的人，衣服上一點灰塵都沒有', talk: Saga.talkEnvoy });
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
      return `<div class="lcard saga-guest"><img class="pt" src="${portraitURL(N.look, 4)}" alt=""><div class="lc-main"><b>${N.name}</b><small>${g.tag || '✦ 與主線有關'}</small><div class="sub">${g.sub}</div></div><button class="btn sm" data-act="sagaTalk" data-id="${g.id}">交談</button></div>`;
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
      K === 2 ? ['player', '地窖的石門後面有一口井。井邊留著一本手札，上面說那是桃溪仙脈的脈眼。']
        : K === 1 ? ['player', '秦老跟我說過，這塊地上本來就有一口井，井底下有一條仙脈。我猜那口井就在地窖的石門後面，可是鑰匙在我叔父手上，我還沒有打開過。']
          : ['player', '底下？地窖裡就是些醬缸、酒罈，還有一道從來沒打開過的石門。'],
      K === 0 ? ['wei', '石門後面有一口井，那是桃溪仙脈的脈眼。方圓三百里的靈氣，都從那裡進出。']
        : ['wei', '沒錯，那就是桃溪仙脈的脈眼。方圓三百里的靈氣，都是從那裡進出的。'],
      K > 0 ? null : Story.f('svStart') ? ['player', '仙脈……青苗也說過，地底下的仙脈在往外漏。原來就在我們家底下？']
        : ['player', '（仙脈……難怪一月擦匾額的時候，我聽見腳底下有水聲。原來我沒有聽錯。）'],
      ['wei', '二十年前的臘月，天上裂開一道口子，仙脈跟著暴走了三天。山裡的妖物全被引到鎮上來。桃溪每十個人裡就有四個病倒，有些人再也沒有起來。'],
      ['wei', '當時是你們客棧的雲來子出面，跟仙盟和玄冥宗約好了二十年，這就是雲來之約。如今二十年快到了，他卻沒有回來。'],
      K === 2 ? ['player', '（跟手札上寫的一樣。他說要趁這段時間出去找一個真正的辦法，可是到現在都還沒有回來。）']
        : K === 1 ? ['player', '（秦老說過，那年兩邊的人在客棧裡談了三天，雲來子就背著包袱走了。原來他們談的就是這件事。）']
          : ['player', '雲來子……匾額背後刻的就是這個名字。他是什麼人？'],
      K === 0 ? ['wei', '那要問你們自己家的人。我只知道，當年他站出來，兩家才肯停手。'] : null,
      ['wei', '盟裡的意思是，這一次要把脈眼整個封起來，再派人長年守在這裡。'],
      ['player', '封起來？那口井就在我們家地窖裡……封了以後，桃溪會變成什麼樣子？'],
      ['wei', '田裡的收成會變差，井水會變淺。再過三代，這裡就會變成一座普通的荒鎮。但是住在這裡的人，都能活著。'],
      ['wei', '我師父就死在二十年前的那三天裡。掌櫃，我今天不跟你討價還價，只是先把話說清楚。'],
      ['player', '仙長跟我說這些，是要我做什麼？'],
      ['wei', '現在什麼都不用做。只是約滿的那一天，兩家的人都會上門，掌櫃心裡最好先有個準備。'],
      ['player', '（我就想把這間客棧顧好。怎麼一轉眼，腳底下多了一口井，還有兩家在搶？）'],
    ].filter(Boolean);
    const ch = [];
    if (tea) ch.push(C(`泡一壺「${tea.name}」給他（仙盟會更信任你）`, () => { Saga.serve(tea); G.rep += 20;
      return [['narr', '你泡了一壺新茶，替他把杯子倒滿。衛清商端起來聞了聞，按在劍柄上的手放了下來。'], ['wei', '……山上的茶，端到我手裡的時候，都已經涼了。'],
        ['player', '仙長，二十年前那三天……您也在桃溪嗎？'], ['wei', '……改天再談吧。今天晚上，已經說得夠多了。'],   // v155（2026-12-19 使用者指定）
        ['wei', '這一杯茶我會記得。'], ['narr', `（${Saga.trust(1, 0)}，名聲 +20）`]]; }));
    else if (light) ch.push(C(`端上一份「${light.name}」給他（仙盟會更信任你）`, () => { Saga.serve(light); G.rep += 20;
      return [['narr', '衛清商等熱氣散了一些，才拿起筷子。吃了幾口以後，他的眉頭慢慢鬆開了。'], ['wei', '……山上的飯菜，端到手裡都已經涼了。'],
        ['player', '仙長，二十年前那三天……您也在桃溪嗎？'], ['wei', '……改天再談吧。今天晚上，已經說得夠多了。'],
        ['wei', '這一頓飯我會記得。'], ['narr', `（${Saga.trust(1, 0)}，名聲 +20）`]]; }));
    else ch.push({ text: '泡一壺好茶給他（仙盟會更信任你）', off: '灶房裡只剩粗茶，清淡的菜也做不出來' });   // v247：做不出來也列出來，下面寫原因
    ch.push(C('「這些事我得自己想一想。」', () => [['wei', '應該的。換作是我，也不會因為一個外人說了幾句話，就點頭答應。'], ['wei', '夜路我走慣了，掌櫃不用送。']]));
    // v139：也可以當面頂回去（仙盟的信任 −1）
    ch.push(C('「那口井在我們家的地窖裡，要封還是要開，總得先問過我們吧。」（仙盟會防著你）', () => [['wei', '掌櫃說得也有道理。只是盟裡的人，不會這樣想。'],
      ['wei', '時候不早了，我先告辭了。'], ['narr', `他把茶錢放在桌上就走了，一文也沒有多給。（${Saga.trust(-1, 0)}）`]]));
    L.push(['narr', '話說完了，那杯粗茶也喝乾了。他垂眼看著面前那只空杯子。', ch]);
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
      ['narr', '你走過去請她進來。她在最西邊的位子坐下，給自己倒了一杯酒，拿在手裡轉了一圈又一圈。等你在對面坐下，她才把杯子放下。'],
      ['yin', '我是玄冥宗的殷照夜。外面的人都叫我們「魔教」。掌櫃要是怕，我現在就走。'],
      ['player', '說不怕是騙人的。不過那天晚上妳沒在店裡動手，今天也是好好坐著喝酒。'],
      ['player', '妳特地來找我，要說什麼？'],
      ['yin', '呵，你倒是老實。難怪那個姓衛的也肯坐在這裡。'],
      x ? ['yin', '他一定跟你說過，二十年前仙脈暴走的時候死了多少人。可是三百年前的事，他沒有告訴你吧。'] : null,
      x ? null : ['yin', K ? '你家地窖裡的那口井，通著桃溪的仙脈。這件事你應該已經知道了。' : '你腳底下有一口井，通著桃溪的仙脈。'],
      x || K ? null : ['player', '仙脈？我們家底下？'],
      x ? null : ['yin', '二十年前它暴走過一次，死了不少人。後來這間客棧的雲來子跟仙盟、玄冥宗約好，二十年內誰都不准碰那口井。眼看著約定就要到期了。'],
      x ? null : ['yin', '姓衛的比我早三天來。他要是跟你談過了，一定會說那一次死了多少人。三百年前的事，他可不會告訴你。'],
      ['yin', '三百年前，仙盟封了另一處脈眼，那個地方叫歸墟。封得死死的，一點縫都沒有留。'],
      x ? ['player', '衛仙長說，封起來以後只是收成變差、井水變淺，住在這裡的人都能活著。'] : ['player', '封死了……會怎麼樣？'],
      x ? ['yin', '他是這樣說的？那我告訴你，歸墟被封了以後變成什麼樣子。'] : null,
      ['yin', '第一年，井乾了。第十年，田裡什麼都長不出來。第三十年，生下來的孩子十個裡有三個活不過冬天。'],
      // v178（作者 2026-12-22）：為了活下去才接受魔的力量，所以被叫做魔教
      ['yin', '靈氣斷了以後，底下的魔氣沒有東西壓著，就慢慢冒了上來。尋常人碰到會生病，碰久了就會死。'],
      ['yin', '可是那時候，那片地上什麼都沒有了，只剩下它。身子骨撐得住的人，就把魔氣吸進身體裡，當成靈氣來用。這樣才有力氣走出那片乾地，去外面找吃的。'],
      ['player', '魔氣吸進身體裡……不會有事嗎？'],
      ['yin', '會。一到晚上，骨頭一陣一陣地疼。吸得太多的人，到最後連自己的家人都認不得。'],
      ['yin', '不吸的話，歸墟的人早就死光了。玄冥宗就是那些走出來的人建的。外面的人看我們身上有魔氣，就叫我們「魔教」。'],
      ['yin', '他們叫得也沒錯，我們用的就是魔的力量。只是從來沒有人問過，我們為什麼要用。'],
      ['yin', '老人和小孩撐不住魔氣，走不出來，到現在還留在那片乾地裡熬著。'],
      x ? ['player', '（這些事，衛仙長一句都沒有跟我說。）'] : null,
      ['yin', '我們沒有要誰的命。我們要的就一件事，約滿的那一天，把這口井整個打開，讓仙脈的氣流回歸墟。靈氣回來了，以後的孩子就不用再碰魔氣了。'],
      ['player', '那井打開以後，桃溪會變成什麼樣子？'],
      ['yin', '……山裡的妖物可能會變得更多。身子弱的人，也許會生病。'],
      ['yin', '這是實話，我不瞞你。'],
      x ? ['player', '（一個說封了大家才活得下去，一個說封了她的族人就活不下去。兩個人說的，聽起來都是真話。）']
        : ['player', '（封起來，有人活不下去；打開了，又有人會生病。這種事怎麼就找上我了？）'],
    ].filter(Boolean);
    const ch = [];
    if (hot) ch.push(C(food ? `端上一份「${hot.name}」（玄冥宗會更信任你）` : `倒上一杯「${hot.name}」（玄冥宗會更信任你）`, () => { Saga.serve(hot); G.rep += 20;
      return [['narr', `殷照夜${food ? '吃' : '喝'}了一口，忽然停住了。`],
        // v198：血手以前是玄冥宗總壇的廚子，殷照夜吃得出來
        ...(food && G.companions.xueshou ? [['yin', '……這個鹹淡，我在總壇吃了很多年。'], ['xueshou', '本座沒空見客。碗放著就好。'], ['narr', '聲音是從灶房裡傳來的。殷照夜往灶房看了一眼，認出那是總壇以前的廚子。她沒有說什麼，只把碗擺得端端正正。']] : []),
        ['yin', `歸墟的老人常說，從前家鄉的${food ? '菜' : '酒'}就是這個味道。我還以為他們是在騙小孩。`],
        ['player', `歸墟以前也${food ? '吃得到這種菜' : '喝得到這種酒'}？`], ['yin', '那是以前。很久很久以前的事了。'], ['narr', `（${Saga.trust(0, 1)}，名聲 +20）`]]; }));
    else ch.push({ text: '端一道辣的給她（玄冥宗會更信任你）', off: '灶房裡剩的材料，做不出辣的菜，也沒有酒' });   // v247
    ch.push(C('「妳說的這些，我會自己去弄清楚。」', () => [['yin', '儘管去查。我說的話不怕人查。'], ['narr', '她把酒錢壓在杯子底下，推開門走進了夜色。']]));
    // v139：也可以當面頂回去（玄冥宗的信任 −1）
    ch.push(C('「要拿桃溪人的命去換歸墟人的命，這種事我沒辦法答應。」（玄冥宗會防著你）', () => [['yin', '你說話倒是很直接。'],
      ['yin', '那我也直接說了。到了那一天，不管你答不答應，我都會照我的意思做。'], ['narr', `她沒有付酒錢就走了。（${Saga.trust(0, -1)}）`]]));
    L.push(['narr', '她把喝空的酒杯倒扣在桌上。', ch]);
    return L;
  },
  talkXian2() {
    Saga.set('sxXian2'); Saga.set('sxPrivDay', G.day);   // v138：三個人當面攤牌（共同支線）隔天以後
    return [
      ...(Saga.f('sxXian1') ? [['narr', '衛清商又站在門口。今晚他沒有佩劍。']]
        : [['narr', '那位白衣的客人又站在門口。今晚他沒有佩劍。'], ['wei', '我是太清仙盟的執律使，衛清商。白色的那張帖子，就是盟裡送來的。']]),   // v155：先站在門口，少掌櫃請他進來才坐下
      ['narr', '你請他進來坐。他在桌邊坐下，從懷裡拿出一枚裂成兩半的玉佩，放在桌上。'],
      ['player', '這是……？'],
      ['wei', '這是我師父的玉佩。二十年前的那三天，他去擋湧進鎮上的妖物，後來玉碎了，人也沒有回來。'],
      ['wei', '我從小聽到的道理是，封脈是大義，犧牲一個地方可以救更多的地方。這個道理我信了三十年。'],
      // v139：荒山古墓的斷劍、殘旗交給了誰，台詞跟著變
      ...Saga.relicTalk('wei'),
      ['wei', '掌櫃，盟裡的意思，我還是會照辦。我是執律使，這是我的職責。'],
      ['wei', '只是臘月初八那天，掌櫃要是真的找到了第三條活路，而且不是紙上談兵——'],
      ['wei', '我會把劍收在鞘裡，聽你把話說完。'],
      ['player', '那條路在哪裡，我現在還不知道。'],
      // v139：回他一句話，仙盟的信任 +1 或 −1
      ['wei', '我也不知道。不過二十年前，這間客棧讓我們兩家停過一次手。', [
        C('「您的師父守護過的地方，我會守護下去。」（仙盟會更信任你）', () => [['wei', '好。那我就看掌櫃怎麼做。'], ['narr', `（${Saga.trust(1, 0)}）`]]),
        C('「盟裡連自己的帳都撕掉了，仙長還要照盟裡的意思去做嗎？」（仙盟會防著你）', () => [['wei', '我是執律使，不能只挑自己想守的規矩來守。'], ['wei', '掌櫃的意思我明白了。'], ['narr', `（${Saga.trust(-1, 0)}）`]]),
      ]],
      Saga.tx() >= 1 ? ['narr', '他起身的時候在桌上留下了茶錢，比該給的多了一倍。'] : ['narr', '他起身走了，臨出門前又折回來，低頭把那兩半碎玉小心地收進了袖中。'],
    ];
  },
  talkMo2() {
    Saga.set('sxMo2'); Saga.set('sxPrivDay', G.day);
    return [
      ...(Saga.f('sxMo1') ? [['narr', '殷照夜又站在門口。今晚她沒有帶酒。']]
        : [['narr', '那位紅衣的客人又站在門口。今晚她沒有帶酒。'], ['yin', '我是玄冥宗的殷照夜。紅色的那張帖子，就是宗裡送來的。']]),   // v156：先站在門口
      ['narr', '你請她進來。她走到櫃檯前，從袖子裡拿出一隻巴掌大的布老虎，放在櫃檯上讓你看。針腳歪歪扭扭的。'],
      ['yin', '這是我弟弟的。他今年已經十二歲了，看上去只有七歲。'],
      ['yin', '在歸墟出生的孩子，骨頭裡天生少一口靈氣。他身子太弱，魔氣也吸不了。大夫說，照這樣下去，再過兩個冬天，他就不會再長了。'],
      ['yin', '宗裡的長老說，開脈是大義，讓一個地方亂一陣子，可以救活我們整族的人。這句話我聽了二十年，一次都沒問過真假。'],
      ...Saga.relicTalk('yin'),
      ['yin', '我還是會照宗裡的意思去辦，因為我弟弟等不了。'],
      ['yin', '不過有句話我先說在前頭。臘月初八那天，你要是真的拿得出別的辦法，不是拿哄小孩的空話來敷衍我——'],
      ['yin', '只要那個辦法走得通，我會讓我的人先把刀放下，聽你把話說完。'],
      ['player', '我會想辦法。但我不敢跟妳保證，一定找得到。'],
      // v139：回她一句話，玄冥宗的信任 +1 或 −1
      ['yin', '至少你沒有拿空話哄我。這樣就夠了。', [
        C('「妳弟弟的事，我會一直放在心上。」（玄冥宗會更信任你）', () => [['yin', '你記得就好，用不著可憐他。'], ['narr', `（${Saga.trust(0, 1)}）`]]),
        C('「為了妳弟弟，就要讓桃溪的孩子跟著生病嗎？」（玄冥宗會防著你）', () => [['yin', '……你以為我沒有想過這件事嗎？'], ['yin', '我每天晚上都在想。想到天亮，還是想不出別的辦法。'], ['narr', `（${Saga.trust(0, -1)}）`]]),
      ]],
      Saga.tm() >= 1 ? ['narr', '她走的時候，把布老虎從櫃檯上拿了回去，收進袖子裡，說：「這個現在還不能給你。」'] : ['narr', '她把布老虎收回袖子裡，推開門走進了夜色。'],
    ];
  },
  // —— 天門將開：接引使 ——
  talkEnvoy() {
    const d = Saga.dish(r => r.tier >= 4);
    if (Saga.f('stEnvoy') === 'talk') {   // 第二次以後：灶上有東西了再來
      const IN = [['narr', '鶴使又站在門邊。你請他進來，他還是坐到角落那個位子。']];   // v156：先站在門邊
      if (!d) return [...IN, ['heshi', '灶還是冷的啊。不急，我在上面已經等了二十年，不差這幾天。'], ['narr', '（要是做得出一道四星以上的菜就好了……）']];
      Saga.serve(d); Saga.set('stEnvoy', 'pass'); G.rep += 60;
      return [...IN, ['narr', `你把「${d.name}」端到他面前。鶴使吃得很慢，放下筷子的時候，盤子已經空了。`], ['heshi', '火候是凡人的火候，食材也是凡間的食材，沒有什麼特別的。'], ['heshi', '可是做這道菜的人，心裡一直在想吃的人吃不吃得慣。過了二十年，你們家這一點還是沒有變。'],
        ['heshi', '臘月初八，天門會開在你們的屋頂上。到時候我再來問你一句話。'], ['narr', '一眨眼，位子上已經沒有人了，桌上只留下一根白色的羽毛。（名聲 +60）']];
    }
    const L = [
      // v156（2026-12-19 使用者要求）：先站在門邊，少掌櫃請他進來才坐下；門閂沒動過，所以他說自己是從上面下來的
      ['narr', '有個人站在門邊。門閂還好好地插著，你不記得有誰替他開過門。'],
      ['narr', '外頭是土路，他的鞋底卻乾乾淨淨，一點泥都沒沾。'],
      ['narr', '他一身白衣，頭髮也全白了，臉上卻看不出年紀。'],
      ['player', '小店已經打烊了……您是怎麼進來的？'],
      ['narr', '他沒有答話，只拿手上那根白羽毛往屋樑指了指。你跟著抬頭，屋頂上的瓦一片也沒少。'],
      ['heshi', '掌櫃不用想了。門是關著的，我從上面下來。天上的人都叫我鶴使。'],
      ...(Story.f('stSky') ? [['player', '我在水晶裡看過那道門的另一邊。那裡沒有仙宮，只有一條往上流的河，源頭就在桃溪。'],
        ['heshi', '看得到那條河的凡人不多。沒錯，我們要收回去的，就是那條河。']] : []),
      ['narr', '你請他進來坐。他在大堂角落的位子坐下，面前沒有茶，也沒有酒。'],
      ['heshi', '天門每二十年開一次。門一開，天上就會把地上的仙脈往回拉。二十年前暴走的那三天，就是這麼來的。'],
      ['heshi', '每次開門之前，照例會有人先下來走一趟，看看這條仙脈還有沒有人守著。要是沒人守，就整條收回去。'],
      ['heshi', '雲家守這口井，守了二十幾代。每一代守井的人，身上都有一條跟它相通的靈脈。照規矩，天門開的時候可以跟我上去。'],
      ['heshi', '二十年前守井的那一位，就站在你現在站的地方。他說，他不走。'],
      ['player', Story.f('sgTruth') ? '……那個人就是我爹。' : '……雲來子。'],
      ['heshi', '他說：「我這口鍋還熱著，客人還沒吃飽。」他要是跟我走，這條仙脈也會跟著他被拉上去，桃溪就什麼都不剩了。'],
      Saga.nails() >= SAGA_NAILS.length ? ['heshi', '他在山裡插的那幾根釘子，現在都插得好好的。這一次天門再開，也拉不走多少仙脈了。']
        : (Saga.nails() >= 1 || Story.f('sgTruth')) ? ['heshi', '他在山裡插了幾根釘子，把仙脈釘在地上，天門才拉不走。只是過了二十年，那些釘子都鬆了。']
          : ['heshi', '他走之前在山裡做了些安排，把仙脈留在了地上。二十年下來，那些安排也撐得有些吃力了。'],
      ['heshi', '仙盟和玄冥宗等的也是這一天。要等天門開了，這口井才封得死，也才開得透。所以他們的約才訂在臘月初八。'],
      ['heshi', '這一回我不急著問誰想走。我想先吃一頓飯，看看守這口井的是什麼樣的人。'],
    ];
    if (d) L.push(['heshi', '把你們店裡最拿得出手的菜端上來吧。', [
      C(`端上「${d.name}」`, () => { Saga.serve(d); Saga.set('stEnvoy', 'pass'); G.rep += 60;
        return [['narr', '鶴使吃得很慢，放下筷子的時候，盤子已經空了。'], ['heshi', '火候是凡人的火候，食材也是凡間的食材，沒有什麼特別的。'], ['heshi', '可是做這道菜的人，心裡一直在想吃的人吃不吃得慣。過了二十年，你們家這一點還是沒有變。'],
          ['heshi', '臘月初八，天門會開在你們的屋頂上。到時候我再來問你一句話。'], ['narr', '一眨眼，位子上已經沒有人了，桌上只留下一根白色的羽毛。（名聲 +60）']]; }),
      C('「小店只有家常菜。」', () => { Saga.set('stEnvoy', 'talk');
        return [['heshi', '家常菜也是菜啊。可惜今天晚上，灶已經冷了。'], ['heshi', '過幾天我再來。'], ['narr', '一眨眼，位子上已經沒有人了。']]; }),
    ]]);
    else { Saga.set('stEnvoy', 'talk'); L.push(['heshi', '可惜今晚你們的灶上，沒有什麼拿得出手的菜。'], ['heshi', '不要緊。過幾天我再來。'], ['narr', '一眨眼，位子上已經沒有人了。（要是當時做得出一道四星以上的菜就好了……）']); }
    return L;
  },

  // ---------- 臘月初八：四條線匯在一起 ----------
  finaleLines() {
    const f = Saga.f, n = Saga.nails(), tx = f('sxTX') || 0, tm = f('sxTM') || 0;
    const L = [
      ['narr', '臘月初八。天還沒有亮，整個桃溪鎮就被照醒了。狗叫成一片。'],
      ['narr', '客棧屋頂的上方，夜空裂開了一道淡金色的口子，天幕從裡面掀起了一角。地窖裡的井水嗡嗡作響。'],
    ];
    if (f('stStart')) L.push(['narr', '那道你們看了大半年的裂痕，這回全打開了。那就是天門。地窖的井水被它吸著，不停地往上湧。']);
    L.push(['narr', '門板還沒有卸下來，門外已經站滿了人。左邊的人全穿白衣，右邊的人全穿玄紅色的衣服，中間隔著雲來客棧的門檻。']);
    if (f('stEnvoy')) L.push(['narr', '屋脊上不知道什麼時候多了一個白衣人。他手裡捏著一根羽毛，挑了個看得最清楚的位置。']);
    L.push(['wei', f('sxXian1') || f('sxXian2') ? '掌櫃，二十年的期限到了。' : '我是太清仙盟的執律使，衛清商。掌櫃，二十年的期限到了。你腳下這口井，今天必須封起來。']);
    L.push(['yin', f('sxMo1') || f('sxMo2') ? '掌櫃，我也來了。' : '我是玄冥宗的殷照夜。掌櫃，二十年的期限到了。你腳下這口井，今天必須打開。']);
    L.push(['wei', '照當年的約定，雲來子今天應該帶著他找到的辦法回來。可是他沒有回來。']);
    L.push(['yin', '界碑上寫得很清楚。他沒有回來，這口井交給誰，就由現在的掌櫃決定。']);
    if (n >= SAGA_NAILS.length) L.push(['narr', '地窖裡的井水漲到了井口，一滴也沒有溢出來。六根鎮脈釘都插緊了，仙脈的氣流得又穩又慢。']);
    else if (n >= 1) L.push(['narr', `地窖裡的井水忽漲忽落。鎮脈釘只插緊了 ${n} 根，仙脈的氣還在從別的地方漏出來。`]);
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
    const say = third ? '所有人都在等你開口。' : '所有人都在等你開口。（地底下的仙脈還不穩，客棧現在還扛不起第三條路。）';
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
        ['narr', '穿白衣的人一個接一個走進地窖。四十九道符落在井口，井水慢慢沉了下去，最後只剩井底一小灘清水。'],
        n >= SAGA_NAILS.length ? ['wei', '六根釘子都在，我替你留了一條縫，井不會一夜就乾掉。只是仙脈的氣會一年比一年少。我能做的，只有這麼多了。'] : ['wei', '釘子沒有全部插緊，我只能把井整個封死。桃溪以後……就只是一座普通的鎮子了。抱歉。'],
        ['yin', tm >= 1 ? '掌櫃，你們店裡的飯菜很好吃。可惜歸墟的人，以後吃不到了。' : '好，好得很。這筆帳，歸墟的人會一直記著。'],
        ['narr', '穿玄紅衣服的人很快就走光了，門外只剩一地踩亂的腳印。殷照夜走在最後面，沒有回頭。'],
        ['wei', '盟裡的謝禮晚一點會送到。掌櫃，往後這裡就只是一間客棧了。'],
        ['narr', '【主線「仙魔之約」——太清封脈】名聲 +250、2000 文、九轉還魂丹 ×3。']);
    } else if (k === 'mo') {
      G.rep += 120; G.stone += 40; if (typeof Soul !== 'undefined') Soul.give(300); else G.po = (G.po || 0) + 300;
      for (const id of U.shuffle(State.rareIds().filter(x => !INGREDIENTS[x].xian)).slice(0, 4)) G.stock[id] = (G.stock[id] || 0) + 2;
      L.push(['yin', '掌櫃，你今天說的這句話，歸墟的人會記三百年。'],
        ['narr', '穿玄紅衣服的人走進了地窖。井口的舊封條一張一張燒成了灰，井水轟的一聲漲起來，變成一條看不見的河，往西北方流過去。'],
        n >= SAGA_NAILS.length ? ['yin', '六根釘子都插緊了，水流得很穩。山裡的妖物會一年比一年多，不過不會一下子衝下山。我會留一隊人在鎮外，守到明年開春。'] : ['yin', '釘子沒有全部插緊，水流得太急了……山裡的妖物會多出很多。晚上記得把門閂好。'],
        ['wei', tx >= 1 ? '掌櫃，我還是會回來喝茶。只是下一次來，我得帶著劍了。' : '掌櫃，你今天放出去的東西，以後是要拿命來還的。'],
        ['narr', '穿白衣的人御劍離開了。衛清商留在最後面，一個人站在門檻外面，等到同門的劍光都看不見了，他才走。'],
        ['yin', '後院那塊地，明年不管種什麼都會長得很好。就當作是歸墟的一點心意。'],
        ['narr', `【主線「仙魔之約」——玄冥開脈】名聲 +120、石材 +40、魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(300) : 300}、珍稀食材數種。`]);
    } else if (k === 'wait') {
      // v139：兩邊都不夠信任少掌櫃，少掌櫃做不出抉擇（作者 2026-12-18 定的走向）：兩邊回去稟告（仙盟的長老、玄冥宗的宗主），約滿以後要用刀劍解決，少掌櫃攔不住（沒有謝禮，年底是壞結局）
      L.push(['narr', '兩邊的人都進了大堂，誰也沒有再開口。大家都在等你，等到灶上那鍋水都燒乾了，你還是沒有說出別的話來。'],
        ['wei', '……既然少掌櫃做不出抉擇，這件事就只能用刀劍來解決了。'],
        ['yin', '我也是這個意思。我現在就回去稟告宗主，請宗主定奪。'],
        ['wei', '我也會回山上稟告盟裡的長老。少掌櫃，二十年之約，到今天就結束了。往後盟裡要做什麼，你已經攔不住了。'],
        ['yin', '這頓飯我們就不吃了。'],
        ['narr', '穿白衣的人和穿玄紅衣服的人，一前一後走出了雲來客棧的大門，誰也沒有回頭。'],
        ['narr', '【主線「仙魔之約」——刀劍相向】你沒能做出抉擇，兩邊都沒有留下謝禮。']);
    } else {
      G.rep += 400; G.money += 3000; G.potions.elixir = (G.potions.elixir || 0) + 1; if (typeof Soul !== 'undefined') Soul.give(150); else G.po = (G.po || 0) + 150;
      // v242（作者 2026-12-31「結局如果是自己承接，要給一個完美的理由」）：衛清商怕再暴走、殷照夜要水，兩個人各問一次，少掌櫃一件一件答
      //   暴走的原因已經沒了（釘子插緊、源頭有爹守著，天門開著井水也不亂）；水分兩股，兩邊的孩子都活得下去；封死、開透都不能回頭，由人守著隨時能改；客棧天天有火有客人，氣會散掉；兩邊隨時能來看
      L.push(['player', '二十年前，我爹雲來子跟兩位的前輩立了約。他說，他要出去找一個辦法，讓這口井不用封，也不用開。這個辦法，他找到了。'],
        ['wei', '掌櫃，仙脈要是再暴走一次，死的是鎮上的人。只憑一句「找到了」，我不能收劍。'],
        ['player', f('stRecord') || f('stEnvoy') ? '二十年前會暴走，是因為天門把仙脈往上拉，底下的釘子又還沒有插。現在山裡六根鎮脈釘都插緊了，源頭也有我爹守著。' : '二十年前會暴走，是因為底下沒有東西拉得住仙脈。現在山裡六根鎮脈釘都插緊了，源頭也有我爹守著。'],
        ['player', '衛仙長，天上那道門現在就開在我們頭頂上。您聽聽看，地窖裡的水有沒有亂？'],
        ['narr', '衛清商側過頭，聽了很久。井水漲到井口就停住了，一滴也沒有溢出來。'],
        ['yin', '那歸墟呢？井不開，我們那邊還是一滴水都沒有。'],
        ['player', f('sxMo1') ? '殷姑娘，妳自己也說過，井整個打開，桃溪會有人生病。歸墟的孩子有水喝了，換成桃溪的孩子躺在床上，這樣不算辦法。' : '殷姑娘，井要是整個打開，山裡的妖物會變多，桃溪會有人生病。歸墟的孩子有水喝了，換成桃溪的孩子躺在床上，這樣不算辦法。'],
        ['player', '有人守著這口井，水就能分成兩股。一半留給桃溪的田，一半流回歸墟，兩邊的孩子都活得下去。'],
        ['yin', '你今天說一半，明天反悔了怎麼辦？再說，為什麼是你們客棧來守？'],
        ['player', '井封死了就打不開，開透了也關不回去，這兩條路走下去都不能回頭。由人來守，水多了就收一點，少了就放一點。哪一年真的守不住，到時候再封、再開，都還來得及。'],
        ['player', '這間店就蓋在井口上。灶裡天天有火，門口天天有人進出，仙脈的氣每天散掉一點，就不會像二十年前那樣越積越多。我身上的靈脈又跟它相通，哪裡不對勁，我第一個知道。'],
        ['player', '你們也不用光聽我說。雲來客棧的門不關，兩邊隨時都可以來看這口井。這個約，由我來續。'],
        ['narr', '衛清商和殷照夜同時看向你，又同時抬起頭，去看門楣上的匾額。'],
        ['narr', '匾額上的光漫過了門檻，一直流進地窖裡。井水不再往天上衝，也不再往下沉。它順著舊河道分成兩股，一半流向桃溪的田，一半流向西北方。'],
        ['yin', '……歸墟那邊有水聲了。聲音很小，可是真的有了。'],
        ['wei', '脈眼沒有封，仙脈也沒有暴走。盟裡沒有哪一條律令寫過這種事。……不過，也沒有哪一條說不准。'],
        ['narr', '衛清商把劍收進了鞘裡。殷照夜抬了抬手，她身後的人也一個接一個把刀放了下來。'],
        ['yin', '先說好，我每個月都會來看。水要是少了，我就找你算帳。'],
        ['wei', '我也會來。'],
        ['player', '那就都進來吧。天還沒亮就站在這裡，大家都餓了吧？不過我先把話說清楚，在雲來客棧，誰先動手，誰就去洗碗。'],
        ['narr', '那天早上，穿白衣的和穿紅衣的擠在同一間大堂裡吃陽春麵。他們誰也不看誰，可是誰也不肯先走，麵湯添了一次又一次。'],
        f('stEnvoy') ? ['heshi', '二十年前他不肯跟我走，我想了二十年都沒有想明白。吃了今天這碗麵，我大概明白了。'] : ['narr', '屋頂上那道金色的口子越縮越窄。大家都忙著吃麵，沒有人再抬頭去看。'],
        ['narr', `【主線「仙魔之約」——雲來續約】你接下了父親立的約。名聲 +400、3000 文、九轉還魂丹 ×1、魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(150) : 150}。`]);
    }
    if (f('stEnvoy') === 'pass') {
      L.push(['heshi', '掌櫃。你身上也有那條靈脈，照規矩，我得問你一句：天門還開著，你要不要跟我走？'],
        // v202：沒能做出抉擇的那一天，兩邊的人都走了，沒有人留下來吃飯
        ...(k === 'wait' ? [['player', '不走。今天我什麼都沒有做好，可是這間店還在，明天總要有人把門打開。'],
          ['heshi', '當年他也沒有跟我走。你們家的人啊，都放不下這間店。'], ['narr', '鶴使一步踏上屋脊，走進了那道金色的口子。天門在他身後合了起來，天上落下一場很輕的雪。']]
        : [['player', '我這口鍋還熱著，客人還沒吃飽。'],
          ['heshi', '跟二十年前他說的，一個字都不差。'], ['narr', '鶴使大笑著一步踏上屋脊，走進了那道金色的口子。天門在他身後合了起來，天上落下一場很輕的雪。']]));
    } else if (k === 'ren' && f('stEnvoy')) L.push(['narr', '鶴使一步踏上屋脊，走進了那道金色的口子。天門在他身後合了起來，天上落下一場很輕的雪。']);
    else if (f('stStart') || k === 'ren') {
      // v235：鶴使來過、可是到最後都沒把那句話問出口（stEnvoy 是 'talk'）
      if (f('stEnvoy')) L.push(['narr', '屋脊上的鶴使看了你一眼，什麼也沒有問，轉身走進了那道金色的口子。']);
      L.push(['narr', { xian: '井封死了，天門再怎麼拉也拉不到東西。等到天色大亮，門合了起來，天上落下一場很輕的雪。', mo: '井開著，仙脈的氣順著舊河道往西北流。天門那頭拉了一陣，等到天色大亮，就再也拉不動了。門合了起來，天上落下一場很輕的雪。' }[k] || '沒有人被接走，仙脈也還好好地留在地底下。等到天色大亮，天門合了起來，天上落下一場很輕的雪。']);
    }
    if (Saga.ng()) { Saga.set('stEcho'); L.push(['narr', '雪落下來的時候，你聽見很遠的地方傳來一聲鐘響。'], ['player', '（這一幕……我是不是已經經歷過一次了？）']); }
    Saga.set('sagaFinale');
    return L;
  },
  // 年底叔父的話
  endingLines(MR) {
    const k = Saga.f('sxChoice'), L = [];
    if (Saga.f('sgTruth')) L.push(...FatherNews178.lines());
    if (k === 'xian') L.push(['uncle', '封脈的事，我在回來的路上就感覺到了。腳底下的地，變得好安靜。'], ['uncle', '你爹當年不肯封，是因為他守得住。你把它封起來，是想保護眼前這些人。換成是我站在那裡，大概也會這樣選。']);
    else if (k === 'mo') L.push(['uncle', '回來的路上，我看到西北邊那條乾掉的河又有水了。……是你開的吧。'], ['uncle', '你爹守了一輩子的那口井，你把它打開了，讓水流回缺水的地方去。你的膽子比叔父大多了。往後晚上山裡不會太平靜，叔父陪著你一起顧。']);
    else if (k === 'ren') L.push(['uncle', '我走到鎮口就感覺到了，老匾額裡的護陣已經喚醒了。'], ['uncle', '你爹守了二十年，我也守了二十年，可是我們兩個都只是在苦撐。真正把這個約續下去的，你是第一個。'], ['uncle', '這塊招牌，我可以放心交給你了。']);
    else if (k === 'wait') L.push(['uncle', '臘月初八那一天的事，我在路上就聽說了。'],   // v139：沒能做出抉擇（作者 2026-12-18 定的走向）
      ['player', '叔父，兩邊的人都不肯相信我。到了最後，我連一句話都說不出來。'],
      ['uncle', '你已經盡力了。這件事，本來就不該讓你一個年輕人來扛。是叔父回來得太晚了。']);
    else L.push(['uncle', '仙盟和玄冥宗的人都還在鎮外等著。明年，我們叔姪兩個一起扛。']);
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
// v245：臘月初八選了封脈、開脈的人，年底的「仙脈暴走」照選的寫（不是照插緊幾根釘子）
const SV_END245 = () => ({
  xian: '仙脈的口子都封死了，不會再漏了。井裡只剩一小灘水，青苗把耳朵貼在地上，幾乎聽不到那條小河的聲音。',
  mo: '井打開以後，仙脈的氣全跑上來了。後院的菜一個晚上就長高一截，山裡的妖物也叫得比以前大聲。',
})[Saga.route().k];
const SAGA_QUESTS = [
  { id: 'x1', kind: 'main', name: '仙魔之約', cast: [],
    teaser: '三月，會有兩位不該坐在同一間屋子裡的客人……',
    // v198（作者決定 77：三月初二那晚少掌櫃還什麼都不知道）：聽過哪一邊的話，才寫哪一邊
    get desc() { const x = QD('sxXian1'), m = QD('sxMo1');
      return (x && m) || QD('sxOffer') ? '太清仙盟想把桃溪底下的仙脈封起來，玄冥宗想把它整個打開。兩邊的人都常來雲來客棧，可是二十年之約還沒到期，在這裡誰也不能先動手。'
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
    info: () => Story.f('sxXian1') || Story.f('sxMo1') ? Saga.trustText() : '',
    result: () => !Story.f('sagaFinale') ? null : ((Story.f('sxRelic') || (Story.f('sxSword') && Story.f('sxBanner'))) && Story.f('sxXian2') && Story.f('sxMo2')) ? 'best' : (Story.f('sxXian1') && Story.f('sxMo1')) ? 'good' : 'fail',
    endText: {
      best: () => ({ xian: `兩邊的話你都聽完了，最後請仙盟封了脈。桃溪往後應該會很平安，也會變得很普通。${Saga.shut(true) ? '客棧關門以前，衛清商大概還會再來討幾杯熱茶吧。' : '每到冬天，衛清商大概都會來討一杯熱茶吧。'}`, mo: '兩邊的話你都聽完了，最後讓玄冥宗開了脈。歸墟的枯河有了水聲。桃溪的夜裡，往後得多守一道門。', ren: Saga.route().kind === 'well' ? '兩邊的話你都聽完了，最後誰也沒有幫，守井的擔子由你自己扛了下來。' : '兩邊的話你都聽完了，最後誰也沒有幫。井沒有封死，也沒有開透，水分成兩股，桃溪和歸墟各有一半。雲來之約又續了二十年，白衣和紅衣的人在同一間大堂裡吃了一碗麵。', wait: '兩邊的話你都聽完了，當年留下來的東西也找到了。可是到了臘月初八，兩邊還是不肯讓你作主。二十年之約一滿，剩下的就只能交給刀劍了。' }[Story.f('sxChoice')] || ''),
      good: () => ({ xian: '脈封了。那位紅衣客人走在最後面，嘴巴動了一下，話還是沒有說出口。她想說的是什麼，你到最後還是不知道。', mo: '脈開了。那位白衣客人站在門檻外面的時候，心裡在想什麼，你到最後還是不知道。', ren: '約續上了，不過兩邊的人心裡在想什麼，你只聽了一半。', wait: '你沒能做出抉擇。白衣和紅衣的人各自回去稟告了，二十年之約就這樣結束了。' }[Story.f('sxChoice')] || ''),
      fail: () => Story.f('sxChoice') === 'wait' ? '那一天，你什麼都沒能決定。兩邊的人離開的時候，誰也沒有再回頭看客棧一眼。' : '那一天，有件事你自己都還沒有弄明白，就做了決定。兩邊的人離開的時候，誰也沒有再回頭看客棧一眼。',
    } },
  { id: 'x2', kind: 'main', name: '仙脈暴走', cast: ['miao'],
    teaser: '到了二月，井水的味道好像變了……',
    desc: '井水變澀了，剛種下的菜才過一個晚上，根就黑了。青苗說，塞住仙脈的塞子鬆掉了，仙脈的氣正從地底下漏出去。',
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
      best: () => SV_END245() || '六根鎮脈釘都插緊了。井水變清了，後院的老桃樹在臘月裡開了一枝花。',
      good: () => SV_END245() || '地底下的仙脈穩住了大半。井水喝起來還有點澀，青苗說，再養幾年就會好了。',
      fail: () => SV_END245() || '仙脈的氣還在漏。後院的老桃樹，這個冬天連一片葉子都沒有留住。',
    } },
  { id: 'x3', kind: 'main', name: '雲來舊事', cast: [],
    teaser: '一月打掃的時候，也許該看一看高一點的地方。',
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
      best: () => `你知道了父親是誰，也聽見了他的聲音。雲來客棧的燈，${Saga.shut(true) ? '就由你守到關門那一天。' : '從此由你來守。'}`,
      good: '這間客棧為什麼蓋在這裡，父親又是誰，你都知道了。只是客人還不夠多，那塊匾額到最後都沒有亮起來。',
      fail: '匾額背後的那幾個字，你到最後也只讀懂了一半。',
    } },
  { id: 'x4', kind: 'main', name: '天門將開', cast: [],
    teaser: '五月的某個晚上，記得抬頭看看天空。',
    get desc() { return '夜空裡多了一道淡金色的裂痕，剛好就在雲來客棧的屋頂上方，一天比一天寬。' + (QD('stSky', 'stRecord') ? '地底下的仙脈，好像也被它往上拉。' : ''); },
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
      best: '接引使問了一句二十年前問過的話，聽到的回答也跟二十年前一樣。',
      good: '天門開了又合。接引使吃過你們做的飯，可是他想問的那句話，到最後都沒有問出口。',
      fail: '天門開了又合。整個鎮上的人都抬著頭看，可是誰也沒有看懂那是什麼。',
    } },
];
QUESTS.unshift(...SAGA_QUESTS);
SAGA_QUESTS.forEach(q => { QUEST[q.id] = q; });

// v161（作者 2026-12-20）：季節照遊戲的分法（1～3 月春、4～6 夏、7～9 秋、10～12 冬）對過一次：七月初六的刀光是秋天、十月初八的帖子是冬天、五月初八的裂痕是夏天
if (typeof MAIN_VEIL !== 'undefined') Object.assign(MAIN_VEIL, {
  x1: ['到了春天，會有兩位水火不容的客人上門。', '穿白衣的那位說過，過幾天晚上還會再來。', '穿紅衣的那位也說過，過幾天晚上還會再來。', '兩邊的話都聽過以後，去荒山古墓的林子裡走一走。', '荒山古墓的墓園深處，好像也留著當年的東西。', '兩邊的人最近火氣都很大，這陣子要多留意大堂。', '約滿的日子快到了，他們兩個還會再來找你。到時候，晚上再陪他們坐下來談一次。', '等臘月初八那一天到了再說。'],
  x2: ['井水的味道好像變了。', '過幾天，聽聽店裡的客人都在聊些什麼。', '去後山礦坑的最底下看看，那裡叫熔岩深淵。', '先回客棧睡一個晚上。', '礦坑的岩壁上，好像還有東西在漏。', '去荒山古墓的最深處看看，那裡是將軍墳堂。', '去狐仙古林最裡面的祭壇看看。', '去孤峰劍冢的上面看看，那裡叫劍心崖。', () => (Secrets.heard('r_star') ? '去摘星台的最上面看看。' : '摘星這個地方，也許店裡的客人聽說過。'), () => (XiaRoute.open() ? '去流霞仙島的最裡面看看。' : '瑤池在哪裡，也許哪天會有人說起。'), '六根釘子都插緊以後，回客棧好好睡一覺。'],   // v166：多了陰墓、瑤池
  x3: ['門楣上的那塊匾額，很久沒有人擦了。', '送豆腐的秦老，每個月都會來一趟。', '石門的鑰匙在叔父手上，他出遠門了。等他寄信回來吧。', '手札裡提到了溪邊的一塊石頭。', '入秋以後，叔父應該還會再寄信回來。', '店要夠大、客人要夠多，老匾額裡的護陣才會醒過來。'],
  x4: ['入夏以後，夜裡的天空好像不太對勁。', '有一種會發亮的石頭，照得出天上的東西。礦坑深處有，古林的溪谷裡也有。', '入秋以後，找些舊書來翻一翻。', '等客棧的名聲夠響，或是冬天夠深了，自然會有人上門。', '等臘月初八那一天到了再說。', '……鐘聲？'],
});

// ---------- 固定日子的劇情 ----------
// v245（作者 2027-01-01）：柳如煙去臨河鎮找師姊，真的離開客棧兩天（G.away），回來的那天晚上才演「把那半句接上」
//   早上出發。今天、明天碰上踢館、答應過的包場或節日就先不走，等到兩天都空的時候；臘月初八以前要回得來
const Trip245 = {
  free(d) {
    if (d >= SD(12, 8) || State.isDuelDay(d) || State.festival(d)) return false;
    return !BANQUETS.some((b) => { const s = Banquet.st()[b.id]; return s && s.acc && !s.res && Banquet.dayOf(b) === d; });
  },
  set() { return !!G.companions.ruyan && MateQuest.n('ruyan') === 3 && MateQuest.started('ruyan') && G.companions.ruyan.aff >= MateQuest.gateAff('ruyan') && MQTask.done('ruyan') && MateQuest.gapOK('ruyan'); },
  go() { return !Number.isFinite(Story.f('ruyanTrip')) && Trip245.set() && State.available('ruyan') && Trip245.free(G.day) && Trip245.free(G.day + 1); },
  home() { const t = Story.f('ruyanTrip'); return Number.isFinite(t) && G.day >= t; },
  // 劇情頁的任務卡上，現在在等什麼（story-09 的 Seg108.wait）
  wait() {
    const t = Story.f('ruyanTrip');
    if (Number.isFinite(t)) return G.day < t ? `她去臨河鎮了，${t - G.day <= 1 ? '明天' : '後天'}回來` : '';
    return Trip245.set() ? '話都想好了，等客棧空一點，她就會動身去臨河鎮' : '';
  },
};
if (typeof window !== 'undefined') window.Trip245 = Trip245;

STORY_DAYS.push(
  { id: 'ruyan_trip', cond: () => Trip245.go(),
    lines: () => [
      ['narr', '一大早，柳如煙就揹好包袱，站在櫃檯前面等你。醒木留在書台上，底下壓著一張紙條，寫著「欲知後事如何，後天分解」。'],
      ['ruyan', '少掌櫃，見了面要跟師姊說什麼，我想好了。'],
      ['ruyan', '我雇了一匹快馬，一天去，一天回，後天一早就到家。'],
      ['player', '書台給妳留著。路上小心。'],
      ['ruyan', '要是有客人問起來，你就把那張紙條唸給他聽。'],
      ['narr', '柳如煙出發去了臨河鎮，要離開客棧兩天。'],
    ], now: () => { Story.set('ruyanTrip', G.day + 2); G.away = G.away || {}; G.away.ruyan = G.day + 2; } },
  // —— 雲來舊事 ——
  { id: 'sg_sign', day: SD(1, 6),
    lines: () => [
      ['narr', `${State.dateStr()}。開門前，你搬來梯子，要擦門楣上那塊「客似雲來」的舊匾額。`],
      ['narr', '匾額比看著重得多。你把它掀開一角，背面的積灰撲了你一臉。'],
      ['narr', '灰底下有字，是用手指一筆一筆刻進木頭裡的。'],
      ['narr', '「雲來子在此立陣。只要燈還亮著，門還開著，客人還肯上門，這座護陣就不會破。」'],
      ['lian', '少掌櫃？你在上面發什麼呆呀……咦，後面有字？'],
      ['lian', '阿蓮來了這麼多年，都不知道這件事。雲伯每年臘月都自己擦這塊匾，只擦前面，誰都不讓碰。'],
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
      ['uncle', '「去年年底，食仙的徒弟季冬告訴我，他在西邊的雪山裡見到了大哥。我這趟出門就是去找他。人，我見到了。」'],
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
      ['narr', '門板上多了一個人影，就站在你旁邊。你轉頭去看，旁邊沒有人。'],
      // v166（作者 2026-12-20 改稿）：爹這八年在源頭用自己的靈脈壓著仙脈，所以離不開；仙脈靠少掌櫃的靈脈加上客人帶來的靈氣就穩得住，要少掌櫃別走他的老路
      ['narr', '「這八年，我一直在源頭用自己的靈脈壓著仙脈，一步也離不開。只能借這塊匾額回來看你一眼。」'],
      ['narr', '「這些年，辛苦你叔父了。這盞燈和這口井，以後就交給你。」'],
      ['player', '好。燈我不會讓它滅，門我也不會關。'],
      ['narr', '人影從腳邊開始淡掉，只剩下匾額上那四個字還亮著。'],
      ['narr', '「{P}，這條仙脈有你的靈脈引著，再加上客人天天上門帶來的靈氣，就不會輕易暴走。」'],
      ['narr', '「你可別走爹的老路，拿自己的一輩子去守這口井。」'],
      ['narr', '光一點一點暗了下去。你的手還按在匾額上，木頭是溫的。整條街的風吹到客棧門口，都繞了一下才過去。'],
      ['narr', '【主線・雲來舊事】你聽見了父親的聲音。（名聲 +100）'],
    ], now: () => { Story.set('sgWard'); G.rep += 100; } },
  // —— 仙脈暴走（v52：傳聞、鎮脈釘（v166 起六根）、靈脈恢復的劇情在 v52saga.js） ——
  { id: 'sv_start', day: SD(2, 2), cond: () => !!G.companions.miao,
    lines: () => [
      ['narr', `${State.dateStr()}。阿蓮舀了一瓢井水嚐了一口，覺得味道不太對，又嚐了一口。`],
      ['lian', '少掌櫃，今天的井水喝起來有點澀。剛剛熬的那鍋湯，味道也怪怪的。'],
      ['narr', '後院裡，青苗蹲在田邊。田埂上的野草，過了一個晚上就竄高了半尺。她拔起一棵來看，底下的根全是黑的。'],
      ['miao', '少掌櫃，我們腳底下有一條仙脈，它現在一直往外漏，漏得好急！'],
      ['miao', '我睡了三百年，一直聽得見仙脈流過去的聲音，嘩啦嘩啦的，跟小河一樣。現在它到處亂竄，吵死了啦！'],
      ...(Story.boss('lavagolem') ? [   // v202：第二輪起，二月以前就可能打倒石魔（那時候還沒演插回釘子的那一段）
        ['miao', '好像是塞住仙脈的「塞子」鬆掉了，而且還不只一個。離我們最近的那一個熱熱的，在後山很深很深的地方。它本來漏得最兇，前陣子忽然就不漏了。'],
        ['player', '（後山很深的地方……打倒石魔那天，熔岩深淵最裡面有一根石柱歪了，一直往外冒青氣，大家就合力把它推正了。難道那就是塞子？）'],
      ] : [['miao', '好像是塞住仙脈的「塞子」鬆掉了。我只聽得出離我們最近的那一個在哪裡，它熱熱的，在後山很深很深的地方。']]),
      ['player', Story.boss('lavagolem') ? '那別的塞子呢？要是一直這樣漏下去，會怎麼樣？' : '要是一直這樣漏下去，會怎麼樣？'],
      ['miao', '田裡會種不出菜。漏出去的靈氣還會把山裡的妖物越引越多，有幾隻大的本來在睡覺，也會被吵醒喔。'],
      ['miao', '對了，少掌櫃，你這幾天是不是常常頭暈，手心也燙燙的？'],
      ['player', '咦，妳怎麼知道？我還以為只是這幾天沒睡好。'],
      ['miao', '你身上有一條靈脈，跟地底下的仙脈是連在一起的呀。漏出來的氣把你的靈脈沖亂了，要等仙脈穩下來，它才順得回去。'],
      ['player', '（靈脈？我身上怎麼會有那種東西？）'],
      ...(Story.boss('lavagolem') ? [['miao', '別的塞子在哪裡，我還聽不出來。讓我再仔細聽一個晚上。'], ['player', '好。妳一聽到，就馬上告訴我。']]
        : [['miao', '那個塞子在好深好深的地方，我一個人下不去。你們晚上要是去後山礦坑，要多留意地底下的動靜喔。'], ['player', '好，下次去後山礦坑的時候，我會多留意。']]),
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
      ['yin0', '太清仙盟管天管地，現在連別人吃飯也要管嗎？'],
      ['narr', '白衣人的手按在了劍柄上。紅衣人的傘尖，在地上點了一下。'],
      ['narr', '外面一道閃電劈下來，把兩張臉照得雪白。誰也沒有眨眼。'],
      ['player', '（太清仙盟……玄冥宗？那不就是說書先生嘴裡的仙盟和魔教嗎？他們跑到我們這間小店來做什麼？）'],
      ['player', '兩、兩位客官，小店有個規矩，進了這道門就是客人。要吃飯的話裡面請，要動手的話……外面雨很大。'],
      ['narr', '門楣上那塊舊匾額不知道為什麼，「喀」地響了一聲。'],
      ['narr', '兩個人同時抬頭去看匾額，誰也不說話了。白衣人鬆開了劍柄，紅衣人也收起了傘。'],
      ['wei0', '……雲來之約還在。是我失禮了。請給我一碗素麵。'],
      ['yin0', '給我一壺酒，要最烈的。'],
      ['narr', '那天晚上，他們一個坐在最東邊，一個坐在最西邊。麵吃完了，酒也喝乾了，誰也沒有再說話。臨走的時候，白衣人先開了口。'],
      ['wei0', '掌櫃，三天後的晚上，我再來打擾。'],
      ['yin0', '那我晚他三天再來。省得我們兩個又在你店裡大眼瞪小眼。'],
      ['narr', '兩個人一前一後走進了雨裡。你站在門口，抬頭看著那塊匾額，屋簷滴下來的雨水把你半邊肩膀都打濕了。'],
      Story.f('sgSign') ? ['player', '（雲來之約……匾額背後刻的，就是「雲來子」這個名字。他們一看到匾額就停手了，這跟我們客棧到底有什麼關係？）']
        : ['player', '（雲來之約？他們一看到匾額就停手了，這塊匾什麼來頭？）'],
    ], now: () => { Story.set('sxStart'); Saga.set('sxDay', G.day); } },
  // v156（2026-12-19 使用者要求）：中午營業時的事，改成打烊後回想（回想的那幾句畫面褪色、大堂坐滿客人，見 ui-06 的演出表）
  { id: 'sx_brawl', day: SD(7, 6), eve: true, cond: () => !!Story.f('sxStart'),
    lines: () => [
      ['narr', `${G.day === SD(7, 6) ? '七月初六，' : ''}打烊以後，你蹲在門口撿碗盤的碎片，想起了中午在大堂裡鬧的那一場。`],
      ['narr', '中午生意正忙，靠門的兩桌客人忽然同時掀了桌子。'],
      ['narr', '一邊是三個穿白衣的年輕人，另一邊是兩個穿紅衣的少年。碗盤碎了一地。'],
      ['narr', '「你們這些魔教的人，也配跟我們坐在同一間屋子裡！」「{你}師兄去年在歸墟殺了我爹，這筆帳今天就在這裡算清楚！」'],
      ['narr', '劍拔出了一半，刀也拔出了一半。滿屋子的客人全縮到了牆角，手裡還端著碗。'],
      ['narr', '沒有人敢出聲。不知道是誰往後退了一步，碎瓷片在鞋底下喀的一響。'],
      ['narr', '你把抹布往肩上一搭，走到了兩桌中間。'],
      ['player', '（腿有點軟。可是再不出聲，店都要被他們拆了。）', [
        C('「在雲來客棧，誰先動手，誰洗碗。」', () => { Story.set('sxBrawl', 'both'); G.rep += 80; G.buffs.push({ kind: 'guests', v: 0.06, until: G.day + 20 });
          return [['narr', '大堂裡沒了聲音。也不知道是哪一桌的老客人，先噗哧一聲笑了出來。'], ['narr', '半個時辰以後，五個修行人在後院的水井邊挽起袖子，蹲成一排洗碗。穿白衣的嫌穿紅衣的洗不乾淨，穿紅衣的嫌穿白衣的手腳太慢。'],
            ...(Here202.in('lian') ? [['lian', '少掌櫃……他們洗的碗，比阿蓮洗的還亮呢。']] : []), ['narr', '這件事很快就傳遍了桃溪鎮。街坊逢人就說：「在雲來客棧，神仙打架也得先洗碗。」（名聲 +80，接下來二十天客人變多）']]; }),
        // v139：請一邊先走，另一邊的信任會掉
        C('請玄冥宗的少年先離開（仙盟更信任你，玄冥宗會記恨）', () => { Story.set('sxBrawl', 'xian'); G.rep += 30;
          return [['narr', '紅衣少年咬著牙把刀收了起來。臨走之前，他往門檻上吐了一口口水，說：「這算什麼中立的地方。」'], ['narr', '穿白衣的年輕人向你拱手道謝，還留下一錠銀子，說要賠打破的碗盤。'], ['narr', `（${Saga.trust(1, -1)}，名聲 +30）`]]; }),
        C('請仙盟的弟子先離開（玄冥宗更信任你，仙盟會記恨）', () => { Story.set('sxBrawl', 'mo'); G.rep += 30;
          return [['narr', '穿白衣的年輕人臉色鐵青，丟下一句：「掌櫃的，你知道你護著的是什麼人嗎？」不過氣歸氣，人還是走了。'], ['narr', '紅衣少年張了張嘴，不知道該說什麼才好。他把身上所有的銅板都掏出來放在桌上，數了一遍，發現不夠賠碗盤，又把刀鞘上的玉扣解了下來。'], ['narr', `（${Saga.trust(-1, 1)}，名聲 +30）`]]; }),
      ]],
    ] },
  { id: 'sx_offer', day: SD(10, 8), cond: () => !!Story.f('sxStart'),
    lines: () => [
      ['narr', '十月初八的清早，櫃檯上並排放著兩張帖子。沒有人看見是誰送來的。'],
      ['narr', '白色的那一張，一筆一劃都端端正正：「臘月初八，二十年之約期滿。太清仙盟想在貴店的地窖布陣封脈。事成之後，奉上靈丹三枚、白銀二千，並保桃溪二十年沒有妖禍。」'],
      ['narr', '紅色的那一張，墨裡摻了硃砂：「臘月初八，二十年之約期滿。玄冥宗想在貴店的地窖破脈放流。事成之後，奉上魂魄三百、良石四十，還有歸墟出產的奇珍。」'],
      ['mo', '掌櫃，這兩張帖子，在下讀了三遍。兩張寫的是同一天，要的也是同一口井。'],
      ['lian', '少掌櫃，他們是不是要拆我們的地窖？'],
      ['player', '（一邊要封，一邊要開，連價錢都替我開好了。守井的人怎麼想，倒是沒有人來問一句。）'],
      ['player', '（今天打烊以後，白衣和紅衣的那兩位，八成又會來。）'],   // v155：原本寫「傍晚的時候，兩位客人又各自出現在大堂兩頭」，早上演完又回到白天；他們晚上的卡片（wei2、yin2）照舊
    ].filter(l => (l[0] !== 'mo' && l[0] !== 'lian') || Here202.in(l[0])), now: () => { Story.set('sxOffer'); Story.set('sxOfferDay', G.day); } },
  // v243：墨羽請安生吃飯（專屬支線最後一步的兩天後）
  { id: 'moyu_meal', eve: true, cond: () => Number.isFinite(Story.f('moyuMeal')) && G.day >= Story.f('moyuMeal') + 2 && Here202.in('moyu'),
    lines: () => [
      ['narr', '打烊以後，門外站著一個人影，半天沒有動靜。墨羽走過去把門拉開，安生的手還舉在半空中。'],
      ['moyu', '……進來。雞剛好。'],
      ['narr', '那頓飯，兩個年輕人埋頭把一整隻泥烤雞啃得乾乾淨淨，從頭到尾只說了兩句話：安生說「雞皮真脆」，墨羽說「嗯」。臨走的時候，墨羽把自己獵的一張狼皮塞進了安生懷裡。'],
      ['moyu', '{你}腿不好，冬天床要鋪厚一點。……明年再來，記得敲門。'],
    ] },
  // v243（作者 2026-12-31）：送帖以後兩邊都還不夠信任，阿蓮提一次。第二次夜談還沒談完才說，兩邊的人都會再來，來得及補。第一輪也有（砂霧的提示要後面的周目才有）
  { id: 'sx_mind', day: SD(10, 9), until: SD(12, 5), cond: () => !!Story.f('sxOffer') && Story.dayAfter('sxOfferDay') && !(Story.f('sxXian2') && Story.f('sxMo2')) && Here202.in('lian')
      && Saga.tx() < SAGA_TRUST && Saga.tm() < SAGA_TRUST && !(Saga.tx() >= SAGA_TRUST_REN && Saga.tm() >= SAGA_TRUST_REN),
    lines: () => [
      ['lian', `少掌櫃，臘月初八${G.day < SD(11, 1) ? '就剩兩個月了' : '就快到了'}。`],
      ['lian', '那兩位客人跟你說話，阿蓮覺得還是隔著一層。他們要是再來，你多陪他們坐一會兒，好不好？'],
      ['player', '好。他們來了，我先去燙一壺茶。'],
    ] },
  // —— 天門將開 ——
  { id: 'st_start', day: SD(5, 8), eve: true,   // v155：夜裡爬上屋頂，打烊後演
    lines: () => [
      ['narr', `${G.day === SD(5, 8) ? '五月初八，' : ''}夜裡很悶熱。你爬上屋頂去收晾著的桌布，收到一半，抬頭看見一樣東西，手就停住了。`],
      ['narr', '正上方的夜空裡有一道很細的線，是淡金色的，看起來就像瓷碗磕出來的裂紋。星星移到那附近，都會抖一下。'],
      ...(Here202.in('xuan') ? [['xuan', '少掌櫃也看見了？貧道已經盯著它看了三個晚上了！'], ['xuan', '師父的書上畫過這個東西，叫「天門裂」！書上說它二十年開一次，開的時候……咳，後面的書頁被蟲蛀掉了，貧道也看不清楚。']]
        : Here202.in('mo') ? [['mo', '掌櫃也看見了？在下還以為是自己眼花。'], ['mo', '古書上把它叫做「天門裂」，二十年才出現一次。至於它打開以後會怎麼樣，在下得去翻一翻縣志才知道。']]
          : [['player', '（那是什麼東西？昨天晚上明明還沒有的。）']]),
      ['narr', '就這麼一會兒的工夫，那道線看起來又長了一點。它的正下方不偏不倚，剛好就是雲來客棧的屋脊。'],
      ...(Here202.in('miao') && Story.f('svStart') ? [['miao', '少掌櫃，地底下的仙脈本來就漏得好急了，這幾天它還一直往上跑。'], ['miao', '我本來想不通它要跑去哪裡。現在我知道了，是天上那道線在拉它呀！']] : []),
      ['player', '（為什麼偏偏是我們家的屋頂……）'],
      ...(Story.f('sgElder') || Story.f('sxXian1') ? [['player', `（${Story.f('sgElder') ? '秦老' : '衛清商'}說過，二十年前的臘月，天上也裂開過一道口子。該不會就是這個吧？）`]] : []),   // v235：聽過的人才會想到
      ['narr', '遠處的山裡，不知道是什麼東西，朝著那道光長長地叫了一聲。'],
    ], now: () => { Story.set('stStart'); } },
  { id: 'st_record', day: SD(9, 8), cond: () => !!Story.f('stStart'),
    lines: () => [
      ['narr', '九月初八。入秋以後，那道裂痕已經寬到白天也看得見，看過去就像天上多了一彎月牙，掛在那裡一整天都不動。'],
      ...(Here202.in('mo') ? [['mo', '掌櫃！聽常來的老茶客說，縣衙庫房裡收著舊縣志，在下就去借出來了。二十年前的那一卷在這裡，你翻到臘月那一頁看看！'], ['mo', '「是年臘月初八，天門開在桃溪的上空。井水往天上流，仙脈暴走，一連三天沒有白晝，十個人裡有四個人病倒。仙盟與玄冥宗的人都來了。」']]
        : Here202.in('ruyan') ? [['ruyan', '掌櫃的，我在舊書攤上買到一本二十年前的縣志殘卷。臘月那一頁剛好還在，你聽我念這一段：'], ['ruyan', '「是年臘月初八，天門開在桃溪的上空。井水往天上流，仙脈暴走，一連三天沒有白晝，十個人裡有四個人病倒。仙盟與玄冥宗的人都來了。」']]
          : [['narr', '一位老茶客走的時候，把一本發黃的縣志殘卷留在了桌上，是二十年前的那一卷。你翻到臘月那一頁，看到有人用指甲在上面劃了一道。'], ['narr', '「是年臘月初八，天門開在桃溪的上空。井水往天上流，仙脈暴走，一連三天沒有白晝，十個人裡有四個人病倒。仙盟與玄冥宗的人都來了。」']]),
      ['narr', '後面還有一行小字，墨色跟前面不一樣，是後來才補上去的。'],
      ['narr', '「那天夜裡有一個人站在井上。天上下來的人問了他三次，他三次都說不去，天門就合起來了。」'],
      ['narr', '「天門合起來以後，他跟兩家的人說好：等天門下一次打開，再來決定這口井。」'],
      ...(Story.f('sgTruth') ? [['player', '（站在井上的那個人，就是我爹。那一年，我連路都還不會走。）']] : []),   // v202：八月初二已經讀過信的夾層
      ['player', '（下一次天門打開……原來二十年之約，是照著天門算的。）'],
      // v139：看過水晶裡那條往上流的河，這裡會對上
      Story.f('stSky') ? ['player', '（原來我在水晶裡看到的那條河，二十年前真的往天上流了三天。）'] : null,
      Story.f('sgStele') ? ['player', '（界碑上寫的約滿的日子，也是臘月初八。這麼說，天門就是在那一天打開。）'] : ['narr', '從縣志上的那個臘月初八算起，到今年臘月初八，剛好滿二十年。離現在，只剩三個月了。'],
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
      return k === 'xian' ? [['narr', '清早開門，門檻上放著一小罐茶葉，罐底壓著一張字條，上面沒有署名。'], ['narr', '「昨晚明明是第一次見到掌櫃，我卻總覺得在哪裡見過，好像還欠了貴店一杯茶。冒昧送來這一罐，請收下。」'], ['narr', '（獲得茶葉 ×6、回春丹 ×1）']]
        : k === 'mo' ? [['narr', '清早開門，門檻上放著一隻布老虎，針腳歪歪扭扭的，肚子裡還塞著一小包東西。'], ['narr', '「昨晚明明是第一次見到掌櫃，我卻總覺得以前託你保管過什麼東西。我想不起來是什麼，就先把這個放在你這裡。」'], ['narr', `（獲得 魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(60) : 60}、辣椒 ×6）`]]
          : [['narr', '清早開門，門檻上並排放著兩樣東西，一罐茶葉和一隻布老虎。'], ['narr', '兩張字條一白一紅，寫的卻是同一句話：「昨晚明明是第一次見面，卻想起了你們店裡的一碗陽春麵。」'], ['narr', `（獲得茶葉 ×6、魄 +${typeof Soul !== 'undefined' && Soul.amt ? Soul.amt(60) : 60}、回春丹 ×1）`]];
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
    title: '溪畔的界碑', text: '溪邊的蘆葦叢裡露出半截青石。你把蘆葦撥開一看，是一塊跟腰一樣高的石碑，有三面都刻了字，看得出是三個人的筆跡。',
    choices: [
      { text: '把三面的字都讀完', fn: () => { x.flag('sgStele', true); x.exp(20);
        return '正面的字是用手指刻的：「雲來之約，以二十年為期。期滿之日我若沒有回來，這口井交給誰，由當時守著客棧的掌櫃決定。」左面的字一筆一劃都很端正：「太清仙盟　同意」。右面的字寫得很潦草：「玄冥宗　就信{你}這一回」。石碑最底下還有一行小字，是立約的日期。從那天算起，滿二十年的日子，剛好是今年的臘月初八。（經驗 +20）'; } },
    ] }) },
  // 2026-12-17 作者決定：塞子（地火鎮脈釘）只有在熔岩石魔待的地方看得到，所以裂隙改成打倒熔岩石魔以後才會遇到；
  //   裂縫裡漏出來的是以前漏掉、還卡在石頭裡的氣，不再從裂縫看見塞子。仙脈暴走做完或主線結局演過以後就不再出現。
  sv_crack: { hunt: true, floors: ['q2', 'q3'], flag: 'svStart', noflag: 'svCrack', weight: 40, cond: () => Story.boss('lavagolem') && !Story.f('svVein') && !Story.f('sagaFinale'), make: (x) => ({
    title: '地脈的裂隙', text: '坑道的岩壁上裂了一道縫，有一個人那麼高，裡面透出淡青色的光，跟熔岩深淵那根石柱底下冒出來的氣一模一樣。你們走近一點，兩條腿就沒有那麼痠了。',
    choices: [
      { text: '湊近往裂縫深處看', fn: () => { x.flag('svCrack', true); x.stamina(15); x.exp(20);
        return '裂縫一路往下，看不到底。青色的光從下面透上來，越往下越淡。自從地火那根石柱插回去以後，地底下就不再往外漏了。這些是以前漏出來的氣，卡在石頭縫裡出不去。（全隊體力 +15、經驗 +20）'; } },
      { text: '用石塊把裂縫堵上', fn: () => { x.flag('svCrack', true); x.stone(4);
        return '你們把裂縫旁邊鬆掉的石塊撬下來，一塊一塊塞進去，青光就慢慢暗了下去。這些氣散不出來，大概會慢慢流回地底下去。多出來的幾塊好石頭，你們就順手收了起來，準備帶回客棧用。（石材 +4）'; } },
    ] }) },
  // v139：斷劍在陰森幽林、殘旗在墓園深處，分開找。七月初六刀光以後就都找不到了（任務卡上打叉）
  //   交給衛清商：仙盟 +1、玄冥宗 −1；交給殷照夜：玄冥宗 +1、仙盟 −1；不去動它：不加不減。sxSword／sxBanner 記交給誰（第二次夜談照這個說）
  sx_sword: { hunt: true, floors: ['g2'], flag: 'sxXian1', noflag: 'sxSword', weight: 40, cond: (x) => Saga.relicOpen(x), make: (x) => ({
    title: '林子裡的斷劍', text: '林子深處有一片空地，一根草也不長，土都是焦黑的，地上插著半截斷劍。劍柄上刻著太清仙盟的雲紋，劍刃上卻開了一道放血用的血槽，那是玄冥宗才有的做法。血槽裡的血早就乾了，變成了黑色。',
    choices: [
      { text: '把斷劍帶回去，交給太清仙盟的衛清商（仙盟更信任你，玄冥宗會記恨）', fn: () => Saga.relicPick(x, 'sxSword', 'wei',
        '你用布把斷劍包好，準備帶回客棧。玄冥宗的人拿人血去餵仙脈，這把劍就是證據，仙盟的人一定會想看。', 1, -1) },
      { text: '把斷劍帶回去，交給魔教玄冥宗的殷照夜（玄冥宗更信任你，仙盟會記恨）', fn: () => Saga.relicPick(x, 'sxSword', 'yin',
        '你用布把斷劍包好，準備帶回客棧。這是玄冥宗自己人留下來的東西，應該讓玄冥宗的人自己來看。', -1, 1) },
      { text: '不去驚動，默默記下位置（兩邊都不會怪你）', fn: () => Saga.relicPick(x, 'sxSword', 'keep',
        '你們沒有動那把劍，只把劍柄上的雲紋和血槽的形狀記了下來。') },
    ] }) },
  sx_banner: { hunt: true, floors: ['g3'], flag: 'sxXian1', noflag: 'sxBanner', weight: 40, cond: (x) => Saga.relicOpen(x), make: (x) => ({
    title: '墓園深處的殘旗', text: '墓園深處有一排被火燒過的舊墳，墳上的土到現在都還是黑的。最後一座墳的前面，壓著一面太清仙盟的旗子，燒得只剩下一角。旗子上還認得出幾個字：「……桃溪西村七十三口，為了斷妖物的路，燒掉。」',
    choices: [
      { text: '把殘旗帶回去，交給魔教玄冥宗的殷照夜（玄冥宗更信任你，仙盟會記恨）', fn: () => Saga.relicPick(x, 'sxBanner', 'yin',
        '你把殘旗小心地捲起來，準備帶回客棧。仙盟燒掉了一整個村子，這面旗就是證據，玄冥宗的人一定會想看。', -1, 1) },
      { text: '把殘旗帶回去，交給太清仙盟的衛清商（仙盟更信任你，玄冥宗會記恨）', fn: () => Saga.relicPick(x, 'sxBanner', 'wei',
        '你把殘旗小心地捲起來，準備帶回客棧。這是仙盟自己留下來的東西，應該讓仙盟的人自己來看。', 1, -1) },
      { text: '不去驚動，默默記下位置（兩邊都不會怪你）', fn: () => Saga.relicPick(x, 'sxBanner', 'keep',
        '你們沒有動它。旗子燒得只剩下一角，「燒掉」那兩個字倒是還看得清清楚楚。') },
    ] }) },
  // v139：九月初八讀到縣志以後就看不到了（任務卡上打叉）
  st_sky: { hunt: true, floors: ['q4', 'f3'], flag: 'stStart', noflag: 'stSky', weight: 40, cond: () => !Story.f('stRecord'), make: (x) => ({
    title: '映在裡面的天', text: '這裡每一塊會發光的石頭裡面，都映著同一道淡金色的裂痕。可是抬頭一看，頭頂上只有岩壁和樹影。',
    choices: [
      { text: '盯著其中最大的一塊看', fn: () => { x.flag('stSky', true); x.exp(25);
        return '石頭裡的裂痕慢慢張開，變成了一道門。門的另一邊沒有仙宮，也沒有雲海，只有一條往上流的河，長得看不到盡頭，河水是淡青色的。往下看，河的源頭就在桃溪，越靠近裂痕的地方，水流得越急。要是那道門真的打開了，整條仙脈都會被它往上拉走。（經驗 +25）'; } },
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
    if (E.true) { E.true.desc = '仙脈穩住了，客棧的護陣也醒了，整間客棧都在幫你一起鎮著那口井。'; E.true.hint = '仙脈穩住、喚醒老匾額的護陣，臘月初八決定由客棧守住這口井';
      E.true.lines = () => [['uncle', '井還在，燈也還亮著，六根釘子都插緊了，你爹的話你也聽到了……你這一年做的事，比叔父這一輩子做的還要多。'], ['uncle', '「客似雲來」這塊匾額，從今以後總算是名副其實啦。'],
      ['uncle', '光靠這間客棧，本來是壓不住那口井的。可是你爹把自己的靈脈留在源頭鎮著，這邊又有你，還有天天上門的客人。兩頭一起壓，它就鬧不起來了，你也不用把自己綁在井邊。'],
      ['player', '那明年換我出一趟遠門，客棧交給你顧，可以嗎？'],
      ['uncle', '什麼？叔父才剛回來，椅子都還沒坐熱呢！'],
      ['lian', '少掌櫃要出門的話，灶房就交給阿蓮吧。爺爺的事已經有了交代，阿蓮現在可以安心做菜了。'],
      ['xuan', '荒山上已經聽不到哭聲了，貧道夜裡也不用再上山。少掌櫃出門的時候，晚上的門就由貧道來守！'],
      ['jiu', '呵，小掌櫃只管放心去。青丘的舊帳已經了結了，奴家哪裡也不用去，正好留下來替你盯著雲伯。'], ['narr', '那天晚上叔父喝多了，扶著梯子都站不穩了，硬是要爬上去再把匾額擦一遍。'],
      ['player', '叔父，抓緊一點！那塊匾額我昨天才擦過，上面沒有灰了。'],
      ['uncle', '你擦你的，我擦我的。梯子扶穩啊！'],
      ['narr', '他拿布把「客似雲來」四個字一個一個擦過去。擦到最後的「來」字，他停下來，額頭靠在了木頭上。'],
      ['uncle', '大哥，今天也坐滿了，還有人站著吃。'],
      ['narr', '你等他兩隻腳都踩到地上，才把手從梯子上鬆開。']]; }
    if (E.three) { E.three.name = '守井一生'; E.three.icon = '⛲'; E.three.desc = '那口井只能靠你自己的靈脈壓著，你一輩子都離不開這間客棧。'; E.three.hint = '仙脈穩住了，卻還沒喚醒老匾額的護陣，臘月初八仍決定自己守住這口井'; E.three.cond = () => Saga.route().kind === 'well';
      E.three.lines = () => [['uncle', '六根釘子都插緊了，仙盟跟玄冥宗那邊，你也硬是扛了下來。可是我在鎮口看了又看，門上的那塊老匾額，一點反應也沒有。'], ['uncle', '店裡的人氣還不夠，喚不醒老匾額裡的護陣。現在那口井，全靠你自己的靈脈死死地壓著。'], ['uncle', '你爹剛接手的那幾年也是這樣，一步都不敢離開這間店。後來他自己想通了一個辦法。我沒有學會，也沒辦法教你。'],
      ['player', '昨天我想走到溪邊去看看界碑。可是才走出鎮口，井水就漲了起來，我只好折回來。'],
      ['uncle', '那個辦法，你爹本來可以親口告訴你的。只要這間店夠熱鬧，老匾額一顯靈，他留下來的話就能傳到你的耳朵裡。'],
      ['player', '那我就留在店裡守著這口井吧。這間店早晚會熱鬧起來的。'],
      ['uncle', '……你爹當年也是這樣跟我說的。'], ['narr', '叔父拿袖口去抹那塊舊招牌，抹了兩遍，沒有再說什麼。'],
      ['narr', '趁著叔父進灶房熱酒，你端著一杯茶下到地窖，靠著井欄坐了下來。'],
      ['narr', '你吸一口氣，井水就往上升一寸。你把氣吐出去，它又落回原來的地方。'],
      ['player', '（外面應該還在下雪。坐在這裡聽不見，只聽得見水聲。）'],
      ['narr', '我想，往後的許多年裡，桃溪鎮的人說起雲來客棧的掌櫃，大概都會加上一句：從來不出遠門。'],
      ['narr', '有客人說起外面的見聞的時候，掌櫃大概會聽得連手上的事都忘了做。要是有人問掌櫃想不想自己出去看看，大概也只會笑一笑，就轉身去替客人添茶吧。']]; }
    if (E.partial) { E.partial.hint = '四條主線沒有全部完成'; E.partial.cond = (c) => c.done < SAGA_IDS.length; }
    const extra = [
      { id: 'sx_xian', cat: 'main', name: '太清封脈', icon: '☁', desc: '井封起來了。桃溪往後大概會很平安，也會變得很普通。', hint: '臘月初八，站在仙盟那一邊',
        cond: () => G.dungeon.flags.sxChoice === 'xian',
        lines: () => [['narr', '臘月初十的雪夜，地窖裡那口井再也沒有傳來過一點水聲，安安靜靜的。鎮上的老人喝了今天的井水，都說沒有以前那麼甜了。'], ['narr', '不過這幾天夜裡，山裡一隻妖物也沒有下來過。到了傍晚，孩子們居然也敢跑到溪邊去玩了。'],
          ['wei', '掌櫃，給我一杯茶。'], ['player', '衛仙長怎麼又回來了？'], ['wei', '盟裡怕這道封印往後會出什麼變故，要我下山巡視十年。我選了桃溪。'],
          ['player', '只要這間店還開著，我就替你留一壺熱茶，每天都留。'], ['narr', '他坐在靠窗的老位子上，窗外正下著雪。'], ['wei', '這杯茶，跟初八以前喝的不太一樣。'], ['player', '茶葉是同一罐，是水變了。井封了以後，打上來的就是普通的水。'], ['narr', '他把杯子轉了半圈，一口一口喝完了。'],
          ['narr', '我想，等明年開春，田裡的秧苗大概會比往年矮上一截。再過幾年，沒事就愛往桃溪跑的客人，恐怕也會一天比一天少吧。']] },
      { id: 'sx_mo', cat: 'main', name: '玄冥開脈', icon: '🔥', desc: '井打開了。歸墟有了水聲，桃溪的晚上卻得多守一道門。', hint: '臘月初八，站在玄冥宗那一邊',
        cond: () => G.dungeon.flags.sxChoice === 'mo',
        lines: () => [['narr', '臘月初十的雪夜，後院的冬菜才兩天沒看，竟然又長高了一截。只是鎮外的深山裡，入夜以後總有東西在低聲地叫。'], ['narr', '雲來客棧的門口新掛了兩盞紅燈籠，是玄冥宗留下來的人掛的。據說只要燈還亮著，山裡的妖物就不敢靠近。'],
          ['yin', '掌櫃，給我一壺酒。今天不要最烈的。'], ['player', '妳弟弟那邊，有消息了嗎？'], ['yin', '……歸墟有人傳信來，說那邊的井裡有靈氣了。大夫說，我弟弟今年冬天撐得過去。'], ['narr', '她把那隻布老虎放在桌上，推到你的面前，說：「替我收著。等他長得比櫃檯還高，我就帶他來吃麵。」'],
          ['player', '這隻耳朵是後來縫上去的吧？線的顏色不一樣。'], ['yin', '他睡覺會咬。咬掉一次，我就縫一次。'],
          ['narr', '你收下了布老虎，心裡擔憂的事卻沒有告訴她。往後，晚上敢出門的客人大概會越來越少吧。這間店還能撐多久，你自己也不知道。']] },
      { id: 'sx_ren', cat: 'main', name: '雲來續約', icon: '🏮', desc: '你誰也沒有幫。約又續了二十年，由你接下父親的位置。', hint: '臘月初八，走出第三條路（仙脈要穩住，老匾額的護陣也要喚醒）',
        cond: () => G.dungeon.flags.sxChoice === 'ren' && Saga.route().kind === 'good',
        lines: () => [['narr', '臘月初九一早，你拿著菜刀蹲在溪邊，在界碑的第四面一筆一筆刻下了新的字，刻得歪歪扭扭的。'], ['narr', '「雲來之約，再續二十年。燈不滅，門不關，誰先動手誰洗碗。」'],
          ['wei', '最後那一句要是傳回盟裡，長老恐怕要看上三遍，還會問我是不是抄錯了。'], ['yin', '我們宗主倒是一定會喜歡，搞不好還會讓人刻在山門上。'], ['narr', '今晚大堂裡，穿白衣的和穿紅衣的還是一個坐在最東邊，一個坐在最西邊。'],
          ['narr', '你端著兩碗麵站在大堂中間。兩個人都看著你，誰也沒有先開口。'], ['wei', '掌櫃，先給她吧。'], ['yin', '先給他。省得傳回仙盟，又說玄冥宗搶人家的麵。'], ['player', '都別讓了，兩碗一起上。動筷子不算動手，不用洗碗，快吃。'],
          ['narr', '我想，往後每個月初八，他們大概都會照這樣上門吃麵吧。說不定過沒幾年，東邊的桌子會往西挪一尺，西邊的桌子會往東挪一尺。再過二十年，他們也許就坐到同一張桌上了。']] },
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
