// ============================================================
//  v116：夜探事件點名的夥伴，換成實際跟來的那一位（2026-12-16 劇情問題 9：不合邏輯的句子）
//  ・有些夜探事件用「類型」判斷有沒有人會（x.has('spirit') 懂靈物、'scholar' 懂學問、'smith' 會打鐵），
//    文字卻寫死某一位夥伴（「讓胡九娘帶路」「讓白墨仔細端詳」「讓姜鐵兒動手」）。
//    同類型還有別人（瑤光、海若、白芷、謝夫……），帶的是別人時，選項和結果卻說胡九娘、白墨做了事，可是他們根本沒來。
//  ・做法：事件產生時看隊伍裡有沒有被點名的人；沒有的話，換成隊伍裡同類型的第一位（選項文字和結果都換）。
//    機制（誰能選、拿到什麼）完全不變。
//  ・WHO116：事件 → [[類型, 文字裡被點名的夥伴, 文字裡寫的名字], …]；FIX116：換成某人時另外要改的句子（自稱、代名詞）
//  ・包 EX_EVENTS[事件].make（載入時包一層，用 old.apply 回傳原本的物件）
// ============================================================
const WHO116 = {
  q_meteor: [['smith', ['tie'], '姜鐵兒']],
  g_redrope: [['spirit', ['jiu'], '胡九娘']],
  g_stele: [['scholar', ['mo'], '白墨']],
  g_gate: [['scholar', ['mo'], '白墨'], ['spirit', ['jiu'], '胡九娘']],
  f_wedding: [['spirit', ['jiu'], '胡九娘']],
  f_maze: [['spirit', ['jiu'], '胡九娘']],
  y_blueprint: [['scholar', ['mo', 'ruyan'], '白墨或柳如煙']],
  y_gearlock: [['smith', ['tie'], '姜鐵兒']],
};
// 換人之後，原本只適合被點名那位的句子
const FIX116 = {
  xiefu: [['「這種鎖我爹做過！」', '「這種鎖，主人以前做過。」'], ['雙眼發亮，連忙', '眼裡的青光一閃，連忙']],
  mohui: [['回送了她一枚', '回送了他一枚']],
  guqu: [['回送了她一枚', '回送了他一枚']],
  any: [['「這種小把戲，五百年前就見過了。」', '「這種小把戲，我見過。」']],
};
const Who116 = {
  // 這一趟隊伍裡誰有這個類型（照隊伍順序）
  holder(tag) {
    try {
      const P = typeof Explore !== 'undefined' && Explore.party ? Explore.party() : [];
      return P.find(id => id !== 'player' && EX_ROLES[id] && (EX_ROLES[id].tags || []).includes(tag)) || null;
    } catch (e) { return null; }
  },
  inParty(id) { try { return typeof Explore !== 'undefined' && Explore.party().includes(id); } catch (e) { return false; } },
  name(id) { try { return typeof State !== 'undefined' && State.name ? State.name(id) : COMPANIONS[id].name; } catch (e) { return id; } },
  // 這一次事件要怎麼換：[[原本的名字, 換成的名字, 換成誰], …]
  plan(key) {
    const out = [];
    for (const [tag, named, label] of WHO116[key] || []) {
      if (named.some(id => Who116.inParty(id))) continue;
      const h = Who116.holder(tag);
      if (h && !named.includes(h)) out.push([label, Who116.name(h), h]);
    }
    return out;
  },
  swap(s, plan) {
    if (typeof s !== 'string' || !plan.length) return s;
    for (const [from, to, h] of plan) {
      if (!s.includes(from)) continue;
      s = s.split(from).join(to);
      for (const [a, b] of (FIX116[h] || []).concat(FIX116.any)) s = s.split(a).join(b);
    }
    return s;
  },
};
(function () {
  if (typeof EX_EVENTS === 'undefined') return;
  for (const key in WHO116) {
    const ev = EX_EVENTS[key];
    if (!ev || typeof ev.make !== 'function') continue;
    const old = ev.make;
    ev.make = function () {
      const o = old.apply(this, arguments);
      try {
        const plan = Who116.plan(key);
        if (!plan.length || !o || !Array.isArray(o.choices)) return o;
        for (const c of o.choices) {
          if (!c) continue;
          c.text = Who116.swap(c.text, plan);
          if (typeof c.fn === 'function') {
            const f0 = c.fn;
            c.fn = function () { return Who116.swap(f0.apply(this, arguments), plan); };
          }
        }
      } catch (e) { }
      return o;
    };
  }
})();
