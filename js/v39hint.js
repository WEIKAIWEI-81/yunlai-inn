// ============================================================
//  v39：劇情頁的提示改得含蓄一點
//  ・夥伴專屬支線、共同支線、最終主線的「下一步」只說找誰、去哪裡、做什麼，
//    不寫要打幾隻、賣幾道、幾場、幾級、第幾層，也不顯示 n/m 的進度
//  ・要準備的東西只寫名稱，另外標出備齊了沒有
//  ・主線／支線原本就只給一句隱晦提示（veil.js、honors.js），只改掉帶數字的那一句
//  ・只在瀏覽器裡換（load 之後）；node 匯出的內容一覽照舊是完整的做法
// ============================================================

// 夥伴專屬支線裡「要去辦的事」（v27 MQ27_TASKS）：key＝「夥伴 id.步驟序號」
const HINT39_TASK = {
  'qing.2': '屋頂上練不出實戰的劍，帶著{她|他}去對付野獸吧。',
  'miao.2': '後院種了一輩子樹的槐伯，也許認得那棵桃樹，夜裡去問問他吧。',
  'xuan.1': '符要畫得端正，得先在亡者身上試過，帶著{她|他}去對付亡者吧。',
  'xuan.3': '那道符只對鬼魅有用，帶著{她|他}去試試吧。',
  'shenyan.3': '{她|他}要想一想，先照常上工一陣子。',
  'ruyan.3': '那半句詞，她想在台前慢慢磨出來。',
  'aishan.3': '橋頭那戶人家住在河邊，帶著他去桃溪河畔一趟吧。',
  'moyu.3': '弓弦要用獸筋來絞，帶著他去獵些野獸吧。',
  'hongxiao.1': '陪她熬夜之前，先讓她在台上把身段找回來。',
  'qiushui.2': '那盞燈要在下游的河面上點，帶著她去桃溪河畔吧。',
  'laohuai.2': '樹要人天天看著，讓他在田裡多待一陣子吧。',
  'xiefu.2': '要改寫心核裡的做法，它得先記下許多道菜出鍋時客人的表情。',
  'haire.2': '名冊泡爛的頭幾頁還夾在燈塔的石縫裡，帶著她去歸墟海眼取回來吧。',
  'huiming.2': '動身之前，他想先把齋湯送到更多客人的碗裡。',
};
// 夥伴專屬支線「下一步」（還沒發生的那一步）：只寫已經知道的事和該做什麼，不先講出那一步會發生什麼
const HINT39_PEND = {
  'lian.1': '她想做一道小時候家裡的菜',
  'lian.2': '她想讓客人多吃吃林家的家常味，讓客棧多賣些家常菜吧。',
  'qing.1': '蘇嵐一直很想贏，帶著{她|他}出門夜探，練練劍吧。',
  'qing.3': '劍試的日子近了，{她|他}想照常跑堂，把心靜下來。',
  'mo.2': '考官不肯看那本帳，{她|他}就一直收著。等客棧的客人多起來吧。',
  'mo.3': '御史帶走了帳冊的抄本，{她|他}只能照常上工，等消息。',
  'miao.1': '夢裡那個人蹲在地上挖土。帶著青苗去桃溪河畔走走，也許想得起來。',
  'miao.3': '夢裡那個聲音，她還是聽不清楚。讓她在田裡多待一陣子吧。',
  'shan.1': '十一年了，鐵山還是不敢去見老周的家人。帶著他出門夜探，讓他散散心吧。',
  'shan.3': '話說開了，那孩子還沒走。帶著鐵山去後山礦坑探險吧。',
  'jiu.2': '那條尾巴後來怎麼樣了，她沒有說。讓客棧多賣些茶酒吧。',
  'jiu.3': '那條尾巴，要不要拿回來？帶著她回狐仙古林走一趟吧。',
  'tie.2': '劍胚又裂了。她想換一批好鐵再打一次，帶著她去後山礦坑探險吧。',
  'jinling.2': '那鍋粥的味道找回來了，她想把點心也做出味道。讓客棧多賣些點心吧。',
  'jinling.3': '字條上寫著鄰縣的柳橋頭，她還拿不定主意。帶著她去桃溪夜市走走吧。',
  'shenyan.2': '{她|他}想把那天上山的路再走一次，帶著{她|他}出門夜探吧。',
  'ruyan.1': '她想知道慶雲班的人後來都去了哪裡。帶著她去桃溪夜市問問吧。',
  'ruyan.2': '師姊還是沒有消息。等客棧的客人多起來吧。',
  'aishan.1': '他想讓鎮上的人多嚐嚐沙海的味道。讓客棧多賣些沙海菜吧。',
  'baizhi.1': '師父的針包，她還是不敢解開',
  'baizhi.2': '針包解開了，她想去採師父教她認的第一味藥。帶著她去狐仙古林探險吧。',
  'baizhi.3': '師父留下的話，她想好好記下來',
  'baizhi.4': '她想照師父的法子熬一鍋藥',
  'moyu.1': '天冷以後，他想回山腳的舊屋看看',
  'aniu.1': '一頓少吃三碗，還是湊不出束脩。讓阿牛在客棧好好上工吧。',
  'aniu.2': '三兩銀子的束脩，光靠他一個人扛不動',
  'sunpo.2': '那塊茶餅，她還捨不得開。等客棧的茶賣得熱鬧些吧。',
  'hongxiao.2': '最後那個動作，要有人接住她。等客棧的客人多起來，挑一個熱鬧的晚上吧。',
  'xiaoqi.1': '第七枚銅板，師父沒來得及刻。帶著他去桃溪夜市逛逛吧。',
  'xiaoqi.2': '暗格裡的紙條，他一直不敢看。先讓他上工分分心吧。',
  'laohuai.1': '他每天都要去後院看那棵小桃樹好幾回',
  'xiefu.1': '程序沒有寫停止的條件，謝夫不知道該怎麼停',
  'xiefu.4': '歸墟深處的那一位，該去會一會了',
  'lubu.2': '赤兔還是常朝著東邊叫。帶著呂布去虎牢古關探險吧。',
  'mohui.1': '另外那一半，他一直沒有提起',
  'mohui.2': '那件事，他一直不敢告訴溫掌櫃。帶著莫回去鏡淵探險吧。',
  'mohui.3': '他想贖回一樣舊東西',
  'tiangu.2': '那碗紅豆沙，她擺在灶台上沒動。讓客棧多賣些甜品吧。',
  'hailao.2': '闖不闖礁門，他沒能回答大副。帶著海老大去桃溪河畔走走吧。',
  'hailao.3': '舵還替他留著，他想替破浪號出一份力',
  'zhongwan.2': '米酒還要等很多天。讓鍾晚在客棧上工，過一段尋常的日子吧。',
  'guqu.1': '第九疊，他還是不敢彈。等客棧的客人多起來吧。',
  'guqu.2': '斷弦還收在琴盒裡。讓顧曲在客棧上工一陣子吧。',
  'xueshou.2': '離開總壇以後，他一次也沒回去過。帶著他出門夜探吧。',
};
// 夥伴專屬支線：拿掉括號裡的條件之後還需要一點方向的
const HINT39_BASE = {
  'tiangu.4': '讓她看看，這間客棧在料理踢館上贏得了多少人',
};
// 共同支線
const HINT39_ENS = {
  'e2.0': '三個走慣了夜路的人',
  'e5.2': '客棧再像樣一些，等到春夏的第一次收成',
  'm2.2': '兩邊的私心都聽過之後，把查到的事當面告訴那兩個人',
};
// 主線／支線的隱晦提示裡帶數字的句子
const HINT39_VEIL = {
  '一桌像樣的煙水菜，少說也要五道。': '一桌像樣的煙水菜，得多學幾道才湊得起來。',
};
// 最終主線「沙漏之外」的步驟（Final.steps 的順序）：[標題, 提示]
const HINT39_FINAL = [
  ['照常營業：客棧裡出現別的時空的殘影', '照常營業吧，會有一位沒見過的客人來住店。'],
  ['向住店的輿圖師步千山打聽', '找個空閒的時候，向他打聽看看。'],
  ['夜間祕境「碎裂迴廊」：查看往上流的砂牆', '夜裡出門，到碎裂迴廊走走吧。'],
  ['到熔岩深淵打倒「砂衛・昨日」，拿到昨日之砂', '去後山礦坑的熔岩深淵探險吧。'],
  ['迴廊深處「不散的宴席」：找到那個空位', '往迴廊更深處走走吧。'],
  ['到倒影城打倒「砂衛・此刻」，拿到此刻之砂', '去鏡淵的倒影城探險吧。'],
  ['迴廊深處「無字的書庫」：看書庫盡頭的窗', '往迴廊更深處走走吧。'],
  ['到青丘祭壇打倒「砂衛・來日」，拿到來日之砂', '去狐仙古林的青丘祭壇探險吧。'],
  ['迴廊深處「沒有人的客棧」：見到拾光', '往迴廊更深處走走吧。'],
  ['迎戰上門的雲中食仙，拿到雲中仙勺', '食仙會親自上門比試料理。把拿手的菜練熟吧。'],
  ['帶著仙勺打倒守護靈「司歲」，決定要不要敲碎沙漏', '守護靈在迴廊的最深處等著。'],
];

const Hint39 = {
  done: false,
  // 夥伴名字：還沒見過的人照舊遮起來
  tx(s) {
    let t = typeof Gender !== 'undefined' ? Gender.tx(s, 'narr') : s;
    if (typeof Mask !== 'undefined' && Mask.t) t = Mask.t(t);
    return U.esc(t);
  },
  // 句尾括號裡的條件（打倒誰、幾級、幾場……）拿掉
  strip(h) { return String(h || '').replace(/\s*（[^（）]*）\s*$/, ''); },
  area(k) { return (typeof DUNGEONS !== 'undefined' && DUNGEONS[k] && DUNGEONS[k].name) || k; },
  // 任務的方向：找誰、去哪、做什麼，不帶數字
  goal(id, t) {
    const nm = (x) => (typeof State !== 'undefined' && typeof G !== 'undefined' && G ? State.name(x) : (COMPANIONS[x] || {}).name || x);
    const who = nm(id);
    if (t.type === 'hunt') return t.tag ? `帶著${who}去對付${(typeof MQ27_TAG !== 'undefined' && MQ27_TAG[t.tag]) || '妖物'}吧` : `帶著${who}出門夜探吧`;
    if (t.type === 'area') return `帶著${who}去${Hint39.area(t.area)}探險吧`;
    if (t.type === 'visit') return `帶著${who}去${Hint39.area(t.area)}走走吧`;
    if (t.type === 'work') return `讓${who}在客棧上工一陣子吧`;
    if (t.type === 'sell') return `讓客棧多賣些${t.cu ? (t.cu === '家常' ? '家常菜' : t.cu + '菜') : t.cat ? t.cat : '菜'}吧`;
    if (t.type === 'serve') return '等客棧的客人多起來吧';
    if (t.type === 'talk') return `夜裡去找${nm(t.who)}聊聊吧`;
    return '';
  },
  // 夥伴專屬支線某一步的原始提示（不含 v27 接在後面的任務）
  base(id, i, s) {
    const key = id + '.' + i;
    if (HINT39_BASE[key]) return HINT39_BASE[key];
    let h = s.hint || '';
    const t = s.task;
    if (t) { const at = h.lastIndexOf('——' + t.text + '【'); if (at >= 0) h = h.slice(0, at); }
    return Hint39.strip(h) || '……';
  },
  // 下一步：原本的提示＋含蓄的方向
  next(id, i, s) {
    if (HINT39_PEND[id + '.' + i]) return HINT39_PEND[id + '.' + i];
    const b = Hint39.base(id, i, s), t = s.task;
    if (!t) return b;
    const v = HINT39_TASK[id + '.' + i];
    // v101：跟 HINT39_PEND 一樣用句號接，不用破折號
    const j = (x) => b + (/[。！？…」』]$/.test(b) ? '' : '。') + x;
    if (v) return j(v);
    const txt = /[0-9０-９]/.test(t.text) ? '' : t.text.replace(/：.*$/, '');
    return j(`${txt ? txt + '，' : ''}${Hint39.goal(id, t)}。`);
  },
  // 要準備的東西：只寫名稱，再標出夠不夠
  need(s) {
    const nd = s && s.need; if (!nd || typeof G === 'undefined' || !G) return '';
    const nm = (k) => (INGREDIENTS[k] ? INGREDIENTS[k].name : k);
    const items = nd.item ? Object.keys(nd.item) : [];
    const parts = [];
    if (s.dish32) parts.push(`請吃「${s.dish32.name}」（${items.map(nm).join('、')}）`);
    else if (items.length) parts.push(items.map(nm).join('、'));
    if (nd.stone) parts.push('石材');
    if (nd.money) parts.push('一筆銀兩');
    if (!parts.length) return '';
    const lack = items.filter((k) => ((G.stock || {})[k] || 0) < nd.item[k]).map(nm);
    if (nd.stone && (G.stone || 0) < nd.stone) lack.push('石材');
    if (nd.money && (G.money || 0) < nd.money) lack.push('銀兩');
    const kinds = items.length + (nd.stone ? 1 : 0) + (nd.money ? 1 : 0);
    return parts.join('、') + (!lack.length ? '・都備齊了' : kinds === 1 ? '・還不夠' : `・還缺${lack.join('、')}`);
  },

  // ---------- 劇情頁：夥伴的專屬支線（取代 v25 MateQuest.storyHTML） ----------
  mateHTML() {
    const ids = State.joined().filter((id) => id !== 'player' && MateQuest.has(id));
    if (!ids.length) return '';
    const cards = ids.map((id) => {
      const q = MATE_QUESTS[id], n = MateQuest.n(id), tot = q.steps.length, fin = n >= tot, on = MateQuest.started(id);
      const pt = `<img class="pt qcast" src="${portraitURL(LOOKS[id], 3)}" alt="">`;
      if (!on) return `<div class="quest side mq locked"><div class="q-head">${pt}<div class="q-title"><b>？？？</b><span class="q-st">未開始</span><small>${U.esc(State.name(id))}</small></div></div><div class="sub">${Hint39.tx(q.teaser || '……')}</div></div>`;
      const steps = q.steps.map((s, i) => {
        if (i < n) return `<li class="ok"><i>✓</i>${Hint39.tx(Hint39.base(id, i, s))}</li>`;
        if (i === n) {
          const nd = Hint39.need(s), ready = MateQuest.ready(id);
          const ok = s.task && typeof MQTask !== 'undefined' && MQTask.done(id) && !ready;
          return `<li><i>○</i>${Hint39.tx(Hint39.next(id, i, s))}${nd ? `<small>要準備：${nd}</small>` : ''}${ok ? '<small>事情辦妥了</small>' : ''}${ready ? '<small class="mq-go">✦ 今晚可以找對方聊聊</small>' : ''}</li>`;
        }
        return '<li class="dim"><i>・</i>？？？</li>';
      }).join('');
      return `<div class="quest side mq ${fin ? 'done' : 'active'}"><div class="q-head">${pt}<div class="q-title"><b>${U.esc(q.title)}</b><span class="q-st ${fin ? 'done' : 'active'}">${fin ? '完成' : '進行中'}</span><small>${U.esc(State.name(id))}</small></div></div>
        <ul class="q-steps">${steps}</ul>${fin ? `<div class="q-end"><button class="btn sm" data-act="mqStory" data-id="${id}">📖 讀${U.esc(State.name(id))}的身世</button></div>` : ''}</div>`;
    }).join('');
    const nDone = ids.filter((id) => MateQuest.done(id)).length;
    return `<h3>夥伴的專屬支線 <small>${nDone}/${ids.length}・夜裡找夥伴閒聊；走完之前，心意事件只能成為知己</small></h3>${cards}`;
  },

  // ---------- 劇情頁：共同支線（取代 v26 Ens.storyHTML） ----------
  ensHTML() {
    const keys = Object.keys(ENSEMBLES).filter((k) => ENSEMBLES[k].cast.some((id) => G.companions[id]));
    if (!keys.length) return '';
    const tx = (s) => U.esc(typeof Gender !== 'undefined' ? Gender.tx(s, 'narr') : s);
    const cards = keys.map((k) => {
      const e = ENSEMBLES[k], n = Ens.n(k), tot = e.steps.length, fin = n >= tot, all = Ens.all(k);
      const pts = e.cast.map((id) => G.companions[id] ? `<img class="pt qcast" src="${portraitURL(LOOKS[id], 3)}" alt="">` : '<span class="pt qcast ens-q">？</span>').join('');
      const who = e.cast.map(Ens.nm).join('、');
      if (!all) return `<div class="quest side mq locked"><div class="q-head"><div class="ens-cast">${pts}</div><div class="q-title"><b>？？？</b><span class="q-st">人還沒到齊</span><small>${U.esc(who)}</small></div></div><div class="sub">${tx(e.teaser)}</div></div>`;
      const steps = e.steps.map((s, i) => {
        const h = HINT39_ENS[k + '.' + i] || Hint39.strip(s.hint);
        if (i < n) return `<li class="ok"><i>✓</i>${tx(h)}</li>`;
        if (i === n) {
          const nd = Hint39.need(s), low = s.aff && e.cast.some((id) => G.companions[id] && G.companions[id].aff < s.aff);
          return `<li><i>○</i>${tx(h)}${low ? '<small>大家還要再熟一些</small>' : ''}${nd ? `<small>要準備：${nd}</small>` : ''}${s.field && Ens.st(k).field ? '<small>已經一起去過了</small>' : ''}${Ens.ready(k) ? '<small class="mq-go">✦ 今晚找其中一位聊聊</small>' : ''}</li>`;
        }
        return '<li class="dim"><i>・</i>？？？</li>';
      }).join('');
      return `<div class="quest side mq ${fin ? 'done' : 'active'}"><div class="q-head"><div class="ens-cast">${pts}</div><div class="q-title"><b>${U.esc(e.name)}</b>${e.main ? '<span class="ens-main">主線旁支</span>' : ''}<span class="q-st ${fin ? 'done' : 'active'}">${fin ? '完成' : '進行中'}</span><small>${U.esc(who)}</small></div></div><div class="sub">${tx(e.desc)}</div><ul class="q-steps">${steps}</ul>${fin ? '<div class="sub ens-bonus">默契：兩位以上同隊戰鬥能力 +6%，全員上工經營能力 +3%</div>' : ''}</div>`;
    }).join('');
    return `<h3>共同支線 <small>${keys.filter(Ens.done).length}/${keys.length}・要參與的夥伴都在客棧；夜裡找其中一位閒聊</small></h3>${cards}`;
  },

  install() {
    if (Hint39.done) return;
    Hint39.done = true;
    // 主線／支線的隱晦提示：帶數字的句子換掉
    for (const tbl of [typeof SIDE_VEIL !== 'undefined' ? SIDE_VEIL : null, typeof MAIN_VEIL !== 'undefined' ? MAIN_VEIL : null]) {
      if (!tbl) continue;
      for (const k in tbl) if (Array.isArray(tbl[k])) tbl[k].forEach((v, i) => { if (HINT39_VEIL[v]) tbl[k][i] = HINT39_VEIL[v]; });   // 原地換：GenderText 記著陣列本身
    }
    if (typeof MateQuest !== 'undefined') {
      MateQuest.storyHTML = Hint39.mateHTML;
      // 夥伴卡：只寫支線名稱，不寫第幾步
      const b0 = MateQuest.btnHTML;
      if (b0) MateQuest.btnHTML = function () { const h = b0.apply(this, arguments); return typeof h === 'string' ? h.replace(/ \d+\/\d+<\/span>/, '</span>') : h; };
    }
    if (typeof Ens !== 'undefined' && typeof ENSEMBLES !== 'undefined') Ens.storyHTML = Hint39.ensHTML;
    // 出門選人時「任務」小標的說明
    if (typeof MQTask !== 'undefined') MQTask.goal = Hint39.goal;
    // 最終主線
    if (typeof Final !== 'undefined' && Final.steps) {
      const st0 = Final.steps;
      Final.steps = function () {
        const L = st0.apply(this, arguments);
        if (!Array.isArray(L) || L.length !== HINT39_FINAL.length) return L;
        return L.map((s, i) => ({ ...s, t: s.vis ? HINT39_FINAL[i][0] : s.t, h: s.h ? HINT39_FINAL[i][1] : s.h }));
      };
    }
  },
};
if (typeof window !== 'undefined') window.addEventListener('load', () => Hint39.install());
