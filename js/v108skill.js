// ============================================================
//  v108：靠「某個地方的事件」學會的夥伴招式，改成在那位夥伴自己的事件裡學會
//  ・原本這幾招只看條件（找到將軍家書、打倒某個頭目、圖鑑打倒幾種妖物…），條件在夥伴加入之前就達成的話，
//    夥伴一加入就會，玩家看不出是怎麼學的
//  ・現在條件達成、夥伴也在客棧時，晚上「閒聊」鈕會亮 ✦；去找他聊，演一小段他自己說明的劇情，演完才跳「習得新招式」
//  ・條件本身不變（SK108 表：夥伴｜招式 → 台詞）；學會的記在 G.sk108['夥伴|招式'] = 那一天
//  ・舊存檔：已經學會過的（G.skSeen 裡有）照樣算學會；前幾輪學會、跟著周目帶過來的（cycle.js 的 carry）也照舊
//  ・一天只演一段（跟 v108phase.js 的 Seg108 一起算）；有別的特別事件（支線、羈絆事件…）時先演那些
//  （載入順序：放在 v108phase.js 後面；req 在載入時包一次、load 後再包一次，排在 load 後 130ms）
// ============================================================
const SK108 = {
  'xuan|鎮邪': {
    tip: '找到將軍家書之後，玄塵有話想說',
    lines: [
      ['narr', '玄塵把你們從古墓帶回來的那封將軍家書借去，在燈下看了一整晚。'],
      ['xuan', '這封信上帶著很重的念頭。寫信的人一直惦記著家裡，所以墓裡那些東西碰到它，都會往後退。'],
      ['xuan', '貧道照著那股念頭，改了一道護身的符。以後碰上殭屍跟鬼魅，大家身上帶一張，挨打會輕一些。'],
      ['player', '{妳|你}在將軍的家書上畫符？'],
      ['xuan', '沒有沒有！信原封不動，貧道只是照著它的意思畫在黃紙上。在將軍的信上亂畫，師父知道了會打人的。'],
    ] },
  'tie|礦脈直覺': {
    tip: '拿到天外隕鐵之後，姜鐵兒有話想說',
    lines: [
      ['narr', '姜鐵兒蹲在後院，拿炭筆在地上畫礦坑的岩層，畫了一大片。'],
      ['tie', '少掌櫃，礦坑裡那塊天外隕鐵，我後來想通了一件事。'],
      ['tie', '它卡在水晶石窟那裡不是碰巧。石頭跟鐵都有紋路，順著紋路往下找，就知道好料藏在哪一層。'],
      ['tie', '以後挖石材叫上我，我看一眼岩壁就知道鎬子該往哪裡下。'],
      ['player', '聽起來跟挑西瓜差不多。'],
      ['tie', '差不多啦！挑西瓜要用敲的，挑石頭要用看的。'],
    ] },
  'jiu|狐火燎原': {
    tip: '青丘祭壇的事了結之後，胡九娘有話想說',
    lines: [
      ['narr', '夜深了，胡九娘坐在屋頂上，指尖點著一朵青色的火，火光映在瓦片上。'],
      ['jiu', '青丘祭壇那隻玄尾已經倒了。牠放的那種狐火，姊姊年輕的時候也會，只是好幾百年沒用了。'],
      ['jiu', '這幾天想起祭壇的事，手又癢了。這火一燒就是一大片，以後碰上成群的東西，交給我吧。'],
      ['player', '屋頂是木頭搭的，妳小心一點。'],
      ['jiu', '放心，姊姊的火只燒我想燒的東西。'],
    ] },
  'shenyan|擒賊擒王': {
    tip: '古墓的事了結之後，沈硯有話想說',
    lines: [
      ['narr', '沈硯坐在櫃檯邊，拿布擦著那塊舊捕快腰牌。'],
      ['shenyan', '古墓那個殭屍王倒下以後，我想了好幾天。'],
      ['shenyan', '以前在縣衙抓人，最怕一窩人圍上來。可是只要先把跟在旁邊的放倒，帶頭的就慌了，下手也沒那麼狠。'],
      ['shenyan', '那天在墓裡也是這樣。以後再碰上帶著手下的大傢伙，我們先收拾旁邊的，再對付牠。'],
      ['player', '聽起來是{妳|你}的老本行。'],
      ['shenyan', '本來就是。'],
    ] },
  'moyu|獵人之眼': {
    tip: '怪物圖鑑記了不少妖物，墨羽有話想說',
    lines: [
      ['narr', '墨羽翻著客棧那本怪物圖鑑，一頁一頁看得很慢。'],
      ['moyu', '這本冊子記了好多種東西。牠們怎麼走、躲在哪裡、從哪一邊撲過來，都寫在上面。'],
      ['moyu', '山上打獵也是這樣。先認得獵物，才知道箭要往哪裡射，肉要從哪裡下刀。'],
      ['moyu', '這些我都記下來了。以後出門，我先替大家看。'],
      ['player', '有你走在前面，大家安心多了。'],
    ] },
  'xiefu|偃師手記': {
    tip: '客棧學會了不少新菜，謝夫有話想說',
    lines: [
      ['narr', '深夜的灶房裡，謝夫胸口的心核一閃一閃，像在翻一本看不見的書。'],
      ['xiefu', '少掌櫃。謝夫在核對心核裡的菜譜。'],
      ['xiefu', '主人留下的手記缺了很多頁。客棧這些日子學會的新菜，剛好補上了其中好幾頁。'],
      ['xiefu', '謝夫把補好的手記重新刻進心核。以後掌勺，會照著它來做。'],
      ['player', '所以是客棧幫你主人把手記寫完了？'],
      ['xiefu', '是一起寫完的。謝夫這樣記錄。'],
    ] },
  'ruyan|驚堂木': {
    tip: '夜裡帶回來的奇聞多了，柳如煙有話想說',
    lines: [
      ['narr', '柳如煙把你們夜裡帶回來的奇聞，一段一段抄進小本子裡。'],
      ['ruyan', '少掌櫃，這幾段故事太好用了。我昨天在台上說古墓那一段，醒木一拍，前排的客人整個跳了起來。'],
      ['ruyan', '我在想，嚇得住客人，說不定也嚇得住山裡那些東西。下回出門帶上我，讓我試試看。'],
      ['player', '妳要對妖怪說書？'],
      ['ruyan', '說書的本事，就是讓人停下來聽。妖怪停下來那一下，就夠你們動手了。'],
    ] },
  'aniu|鐵肩硬扛': {
    tip: '客棧熱鬧起來以後，阿牛有話想說',
    lines: [
      ['narr', '客棧升成了熱鬧酒家，大堂一下子擠滿了人。阿牛一個人把新做的十張桌子扛了進來。'],
      ['aniu', '少掌櫃，客人一多，什麼人都有。今天有兩個醉漢打起來，板凳差點砸到阿蓮姊。'],
      ['aniu', '俺就站到前面去，讓板凳砸在俺背上。一點都不痛！'],
      ['aniu', '以後出門也一樣，有什麼要打到大家的，俺都先站過去。俺皮厚。'],
      ['player', '皮厚也會痛，別硬撐。'],
      ['aniu', '嘿嘿，俺知道啦。'],
    ] },
};

const Sk108 = {
  key(id, name) { return id + '|' + name; },
  // 學會了沒（劇情演過、舊存檔早就會、前幾輪帶過來的在 cycle.js 另外算）
  got(id, name) {
    if (typeof G === 'undefined' || !G) return true;
    if (G.sk108 && G.sk108[Sk108.key(id, name)] != null) return true;
    if (G.skSeen && Array.isArray(G.skSeen[id]) && G.skSeen[id].includes(name)) return true;
    return false;
  },
  skill(id, name) { const cs = typeof CHAR_SKILLS !== 'undefined' && CHAR_SKILLS[id]; return cs ? cs.skills.find(s => s.name === name) : null; },
  // 招式的條件外面再包一層：條件到了，還要演過那位夥伴的事件
  wrap() {
    for (const k in SK108) {
      const [id, name] = k.split('|'), s = Sk108.skill(id, name);
      if (!s || typeof s.req !== 'function' || s.req._k108) continue;
      const r0 = s.req;
      const r1 = function () { return !!r0.apply(this, arguments) && Sk108.got(id, name); };
      r1._k108 = true; r1.base = r0;
      s.req = r1;
      // 學會條件的說明後面補一句：之後要找本人聊聊
      const t0 = s.reqText;
      s.reqText = function () {
        const t = typeof t0 === 'function' ? t0.apply(this, arguments) : t0;
        const nm = typeof State !== 'undefined' && typeof G !== 'undefined' && G ? State.name(id) : (COMPANIONS[id] || {}).name || '';
        return t ? `${t}，之後找${nm}聊聊` : t;
      };
    }
  },
  // 條件到了、還沒演：今晚可以演
  pending(id) {
    if (typeof G === 'undefined' || !G || !G.companions[id] || id === 'player') return null;
    for (const k in SK108) {
      const [cid, name] = k.split('|'); if (cid !== id || Sk108.got(id, name)) continue;
      const s = Sk108.skill(id, name); if (!s || !s.req || !s.req.base) continue;
      let ok = false; try { ok = State.lv(id) >= (s.lv || 1) && !!s.req.base(id); } catch (e) { ok = false; }
      if (ok) return k;
    }
    return null;
  },
  play(id, after) {
    const k = Sk108.pending(id); if (!k) return after && after();
    const L = SK108[k].lines.map(l => [...l]);
    if (typeof Seg108 !== 'undefined') Seg108.mark(id);
    UI.dialog(L, () => {
      G.sk108 = G.sk108 || {}; G.sk108[k] = G.day;
      // 演完才跳「習得新招式」（Skills.fresh 會記下來並跳卡片）
      try { if (typeof Skills !== 'undefined' && Skills.fresh) Skills.fresh(id); } catch (e) { }
      UI.renderTop();
      after && after();
    });
  },
  install() {
    if (Sk108._on || typeof MateQuest === 'undefined' || typeof UI === 'undefined') return;
    Sk108._on = true;
    Sk108.wrap();
    const mk0 = MateQuest.mark;
    MateQuest.mark = function (id) {
      const out = mk0.apply(this, arguments);
      if (out) return out;
      try {
        if (!G || !G.companions[id] || id === 'player' || !State.available(id)) return out;
        if (typeof Seg108 !== 'undefined' && Seg108.today(id)) return out;
        if (Sk108.pending(id)) return 'sk108';
      } catch (e) { }
      return out;
    };
    MateQuest.MARK_TIP.sk108 = '今晚有話想對你說';
    const nc0 = UI.nightChat;
    UI.nightChat = function (id) {
      if (State.apOK() && G.companions[id] && MateQuest.mark(id) === 'sk108') {
        UI.spendAP();
        const first = !G.chattedToday[id];
        G.chattedToday[id] = true;
        UI.addAff(id, first ? 3 : 1);
        UI.renderTop();
        return Sk108.play(id, () => UI.renderNight());
      }
      return nc0.apply(this, arguments);
    };
  },
};
if (typeof window !== 'undefined') window.Sk108 = Sk108;
Sk108.wrap();
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(() => Sk108.install(), 130));
