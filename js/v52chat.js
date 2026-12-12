// ============================================================
//  v52chat：夜間閒聊的新話題
//  ・V52_CHAT（v52chatdata.js，由 gen52_chat.js 從 story.json 產生）每位夥伴四個新話題，
//    接在 CHAT_TOPICS_A／B 原本三個話題的後面，跟舊話題一起輪替（Chat32.pick：聊完一輪再從頭）
//  ・好感照舊話題的慣例（每個話題 +3、+1、−3 各一），數字只在選完之後的旁白出現
//  ・舊存檔：G.chatSeen 記的是索引，新話題排在後面，舊的索引不變；沒聊過的新話題直接加入輪替
//  （載入順序：… → v52chatdata → v52chat）
// ============================================================
(function () {
  if (typeof V52_CHAT === 'undefined') return;
  const A = typeof CHAT_TOPICS_A !== 'undefined' ? CHAT_TOPICS_A : null;
  const B = typeof CHAT_TOPICS_B !== 'undefined' ? CHAT_TOPICS_B : null;
  if (!A && !B) return;
  // 偵測新話題是否提到其他夥伴，避免還沒入隊就提前在閒聊裡出現（幽靈隊友防護）
  const ALIAS = {
    lian: ['阿蓮'], qing: ['蘇嵐'], mo: ['白墨'], miao: ['青苗'], shan: ['鐵山'],
    jiu: ['胡九娘', '九娘'], tie: ['姜鐵兒', '鐵兒'], xuan: ['玄塵'], jinling: ['金鈴'],
    shenyan: ['沈硯'], ruyan: ['柳如煙', '如煙'], aishan: ['艾山'], yan: ['燕無歸'],
    xiefu: ['謝夫'], lubu: ['呂布'], yaoguang: ['瑤光'], baizhi: ['白芷'], moyu: ['墨羽'],
    aniu: ['阿牛'], sunpo: ['孫婆婆'], haire: ['海若'], mohui: ['莫回'], tiangu: ['甜姑'],
    hailao: ['海老大'], zhongwan: ['鍾晚'], guqu: ['顧曲'], hongxiao: ['紅綃'],
    xiaoqi: ['陸小七', '小七'], qiushui: ['秋水'], laohuai: ['槐伯'],
    huiming: ['慧明禪師', '慧明'], xueshou: ['血手廚魔', '血手'], shiguang: ['拾光'],
  };
  const mentioned = (selfId, tp) => {
    const raw = JSON.stringify(tp.say) + JSON.stringify(tp.opts);
    const req = [];
    for (const k in ALIAS) {
      if (k === selfId) continue;
      if (ALIAS[k].some((w) => raw.includes(w))) req.push(k);
    }
    return req;
  };
  for (const id in V52_CHAT) {
    const L = (A && A[id]) || (B && B[id]) || ((B || A)[id] = []);
    for (const tp of V52_CHAT[id]) {
      if (L.some((x) => x && x.id === tp.id)) continue;
      const need = mentioned(id, tp);
      const cond = need.length ? () => !!(typeof G !== 'undefined' && G && G.companions && need.every((m) => G.companions[m])) : null;
      L.push({ id: tp.id, cond, say: tp.say.map((l) => l.slice()), opts: tp.opts.map((o) => ({ t: o.t, aff: o.aff, re: o.re.map((l) => l.slice()) })) });
    }
  }
})();
