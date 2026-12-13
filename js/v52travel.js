// ============================================================
//  v52travel：同行對話改成「每一層各一段」、新的特殊組合、帶菜到頭目地點的開場
//  ・台詞在 v52traveldata.js（V52_TRAVEL，由 docs/story-tool/build/gen52_travel.js 從 story.json 產生）
//  ・夥伴第一次跟你走到某地區的第 k 層（往下走、往回走、縮地符直達都算）：播他在那一層的那段，好感 +2；
//    好幾位同時第一次到，照隊伍順序各播一段。舊的單句（tales.js 的 FIRST_TALK，含 v45talk、abyss 等補進去的）不再播。
//  ・旗標 G.firstVisit['nf:夥伴:地區:k']（三周目最深的頭目那層 k＝deep）；舊的 '夥伴:地區' 照舊在出發時由 Tales.onBegin 寫入。
//  ・舊存檔：第一次用到時轉一次（記在 G.firstVisit.nf52），已經有 '夥伴:地區' 的，那個地區的第 1 層當作聽過。
//  ・新的特殊組合：那幾位都在隊伍裡、第一次一起到那一層才觸發，每組一次（G.firstVisit['combo:key']，跟舊組合同一套）。
//    舊的組合（tales.js 的 COMBO_TALK）照舊在出發時觸發。
//  ・對話在真正進那一層之前播（畫面先顯示那一層、調暗，跟出發時的對話一樣），播完才進去（才會有埋伏、搜刮）；
//    探索紀錄寫在那一層的標題後面（explore.js 的 Explore.onArriveLog 掛鉤）。
//  ・帶著頭目愛吃的菜走到牠的地點：先播一小段，再出原本「要不要端出來」的選擇（同一趟只播一次）。
//  （載入順序：… → v51icons → v52traveldata → v52travel）
// ============================================================

// 新組合的獎勵：aff＝每人好感（v53 作者決定調低成 +1～+3）；另外給錢、食材或經驗其中一樣

// 真結局之後的新世界裡，拾光改說的句子（原句 → 新句）
const TRAVEL52_NEWWORLD = {
 "礦車還停在軌道上，像是昨天才有人推過。那些礦工一定以為自己明天還會再來，結果卻沒有來，這種事我看過很多次。": "礦車還停在軌道上，像是昨天才有人推過。那些礦工一定以為自己明天還會再來，結果卻沒有來。",
 "這裡的岩漿一漲一落，我數過，漲落四十一下之後會再從頭來一遍。上一輪你也站在這塊石頭前面，不過那時候你站的是左邊。": "這裡的岩漿一漲一落，我數過，漲落四十一下之後會再從頭來一遍。",
 "河流到這裡就停了。岸邊有一艘船，船頭掛著一盞青燈。我每一輪來看，燈都是亮的，船上卻都沒有人，這一輪也一樣。": "河流到這裡就停了。岸邊有一艘船，船頭掛著一盞青燈。燈是亮的，船上卻沒有人。",
 "雪地上一個腳印都沒有，連上一輪我們踩出來的腳印也不在了。": "雪地上一個腳印都沒有，我們是第一個走到這裡的人。",
 "不過沒關係，路我還記得。我們往左邊走，先走到第三棵樹那裡。": "不過沒關係，我看得出路。我們往左邊走，先走到第三棵樹那裡。",
 "地宮裡所有的齒輪都朝著這座圓台轉。圓台上面是空的，我每一輪來看都是空的。可是我不想讓你坐上去。": "地宮裡所有的齒輪都朝著這座圓台轉。圓台上面是空的。不知道為什麼，我不想讓你坐上去。",
 "這裡的劍尖全都朝上，風一吹就會響，而且這一輪的風比上一輪大。{P}，你要跟著我的腳印走，才不會踩到劍。": "這裡的劍尖全都朝上，風一吹就會響。{P}，你要跟著我的腳印走，才不會踩到劍。",
 "天河流到這裡就斷了，河水變成光往下掉。石頭上有爪痕，而且這一輪比上一輪多了兩道。": "天河流到這裡就斷了，河水變成光往下掉。石頭上有好幾道很深的爪痕。",
 "帥案上沒有令箭，帳裡也沒有糧草，我每一輪來看都是這樣。坐在帳子裡的那一個，一直在等人把這些東西送來。": "帥案上沒有令箭，帳裡也沒有糧草。坐在帳子裡的那一個，一直在等人把這些東西送來。",
 "正殿裡面沒有人。以前我每一輪來，都聽得到這裡有琵琶聲，可是這一輪彈曲子的那個人不在這裡了。": "正殿裡面沒有人。琴台還在，彈曲子的那個人已經不在這裡了。",
 "到了這裡，水就不動了。很遠的地方有東西在呼吸，每一下都拉得很長。牠每一輪都待在這裡，而且比我還要安靜。": "到了這裡，水就不動了。很遠的地方有東西在呼吸，每一下都拉得很長。牠一直待在這裡，而且比我還要安靜。",
 "桌上的這盤棋還沒有下完。我以前就把它畫進冊子裡了，後來每次來對照，棋子都沒有人動過。": "桌上的這盤棋還沒有下完。我把它畫進冊子裡，下次來再對照，看看有沒有人動過。",
 "每一輪來過客棧的客人都坐在這裡。我每一個都認得，可是他們都不認得我。不過沒關係，今年有你認得我。": "這裡坐的都是來過客棧的客人。他們都不認得我，不過沒關係，今年有你認得我。",
 "這裡的書是一輪一本。書脊上沒有字，是因為沒有人記得那一輪該寫什麼。不過書裡面的事我都記得，我可以念給你聽。": "這裡的書，書脊上都沒有字。我不知道裡面寫了什麼，我們可以一本一本翻開來看。",
 "可倒影城裡這一棵，不管哪一輪來看，都永遠停在四十根，一根也沒多過。": "可倒影城裡這一棵，一直停在四十根，一根也沒多過。"
};

const NC52_REWARD = {
  a_market_sugar:     { aff: 2, item: ['sugar', 3] },
  a_market_fortune:   { aff: 2, item: ['lamb', 2] },
  a_market_scale:     { aff: 2, money: 150 },
  a_river_shrimp:     { aff: 2, item: ['shrimp', 4] },
  a_river_water:      { aff: 2, exp: 100 },
  a_river_boil:       { aff: 2, item: ['tea', 3] },
  a_quarry_cart:      { aff: 2, exp: 120 },
  a_quarry_mushroom:  { aff: 2, item: ['lingzhi', 1] },
  a_quarry_naan:      { aff: 2, item: ['flour', 3] },
  a_tomb_tale:        { aff: 2, exp: 120 },
  a_tomb_horse:       { aff: 2, exp: 120 },
  a_tomb_eyes:        { aff: 2, exp: 120 },
  a_fox_marks:        { aff: 2, exp: 150 },
  a_fox_source:       { aff: 2, exp: 150 },
  a_fox_moon:         { aff: 2, item: ['osmanthus', 2] },
  a_mech_steps:       { aff: 2, exp: 150 },
  a_mech_witness:     { aff: 2, exp: 150 },
  a_mech_wheel:       { aff: 3, exp: 150 },
  b_sword_snow:       { aff: 2, exp: 180 },
  b_sword_redhands:   { aff: 2, item: ['fish', 3] },
  b_sword_snowtea:    { aff: 3, exp: 180 },
  b_star_sago:        { aff: 2, item: ['glutinous', 3] },
  b_star_beat:        { aff: 2, exp: 180 },
  b_star_seventh:     { aff: 2, exp: 180 },
  b_hulao_porridge:   { aff: 2, exp: 180 },
  b_hulao_tiptoe:     { aff: 2, exp: 180 },
  b_xia_cloudroot:    { aff: 2, item: ['xiapeach', 2] },
  b_xia_falls:        { aff: 3, exp: 180 },
  b_guixu_wrecks:     { aff: 2, exp: 200 },
  b_guixu_whale:      { aff: 2, exp: 200 },
  b_guixu_names:      { aff: 2, item: ['tea', 3] },
  b_jing_count:       { aff: 2, exp: 200 },
  b_jing_tree:        { aff: 1, exp: 200 },
  b_yunque_stairs:    { aff: 2, item: ['redbean', 3] },
  b_yunque_thunder:   { aff: 2, exp: 250 },
  b_yunque_drip:      { aff: 3, exp: 250 },
};

const Travel52 = {
  data: typeof V52_TRAVEL !== 'undefined' ? V52_TRAVEL : null,
  // 同行紀錄（G.firstVisit）；舊存檔第一次用到時，把舊的「夥伴:地區」轉成「第 1 層聽過」
  book() {
    const B = Tales.book();
    if (!B.nf52) {
      const F = Travel52.data ? Travel52.data.first : {};
      for (const k of Object.keys(B)) {
        const m = /^([a-z0-9]+):([a-z0-9]+)$/.exec(k);
        if (!m || !F[m[1]] || !F[m[1]][m[2]]) continue;
        const nk = `nf:${m[1]}:${m[2]}:1`;
        if (!B[nk]) B[nk] = B[k];
      }
      B.nf52 = ((typeof G !== 'undefined' && G && G.day) || 0) + 1;
    }
    return B;
  },
  // 第 fi 層（從 0 算）是台詞裡的哪一段：'1'、'2'……；三周目最深的頭目那層是 'deep'；三周目另外接上的深層沒有
  floorKey(areaId, fi) {
    const A = DUNGEONS[areaId], f = A && A.floors && A.floors[fi];
    if (!f) return null;
    if (typeof DEEP_LAIR39 !== 'undefined' && DEEP_LAIR39[areaId] && f.id === DEEP_LAIR39[areaId].id) return 'deep';
    if (typeof DEEP !== 'undefined' && DEEP[areaId] && (DEEP[areaId] === f || DEEP[areaId].id === f.id)) return null;
    return String(fi + 1);
  },
  seg(id, areaId, k) { const D = Travel52.data, a = D && D.first[id] && D.first[id][areaId]; return (a && k && a[k]) || null; },
  heard(id, areaId, k) { return !!Travel52.book()[`nf:${id}:${areaId}:${k}`]; },
  // 資料裡的句子 → 對話框的 [說話人, 文字]；mate＝同行夥伴（沒有就略過那句）
  lines(L, mate) {
    const out = [];
    for (const [w, t0] of L) { const t = Travel52.world(w, t0); if (w === 'mate') { if (mate) out.push([mate, t]); continue; } out.push([w, t]); }
    return out;
  },
  // 真結局之後再開一輪是新的平行世界，拾光不記得以前的事：提到「上一輪」「每一輪」的句子換掉（作者 2026-12-13 第 53 題）
  world(w, t) {
    if (w !== 'shiguang' || typeof G === 'undefined' || !G || !G.final || !G.final.broken) return t;
    return Object.prototype.hasOwnProperty.call(TRAVEL52_NEWWORLD, t) ? TRAVEL52_NEWWORLD[t] : t;
  },
  names(ids) { const n = ids.map(id => State.name(id)); return n.length <= 1 ? n.join('') : n.slice(0, -1).join('、') + '與' + n[n.length - 1]; },
  rewardOf(c) { return NC52_REWARD[c.key] || { aff: 2, exp: 100 }; },
  rewardText(c) {
    const R = Travel52.rewardOf(c), got = [];
    if (R.money) got.push(`${R.money} 文`);
    if (R.item && INGREDIENTS[R.item[0]]) got.push(`${INGREDIENTS[R.item[0]].name} ×${R.item[1]}`);
    if (R.exp) got.push(`經驗 +${R.exp}`);
    got.push(`${Travel52.names(c.ids)}好感 +${R.aff}`);
    return got.join('、');
  },
  give(c, x) {
    const R = Travel52.rewardOf(c);
    if (R.money) x.money(R.money);
    if (R.item && INGREDIENTS[R.item[0]]) x.item(R.item[0], R.item[1]);
    if (R.exp) x.exp(R.exp);
    for (const id of c.ids) x.affTo(id, R.aff);
  },
  combosAt(areaId, k) { return Travel52.data ? Travel52.data.combo.filter(c => c.area === areaId && c.floor === k) : []; },
  // 走到第 fi 層：收集要播的對話，記旗標、加好感；探索紀錄和組合獎勵留到進了那一層再寫（flush）
  arrive(r, fi) {
    const out = { lines: [], logs: [], gifts: [] };
    if (!Travel52.data || !r || r.arena) return out;
    const area = r.areaId, k = Travel52.floorKey(area, fi);
    if (!k) return out;
    const B = Travel52.book();
    for (const id of r.mates || []) {
      const seg = Travel52.seg(id, area, k), key = `nf:${id}:${area}:${k}`;
      if (!seg || !G.companions[id] || B[key]) continue;
      B[key] = G.day + 1;
      B[id + ':' + area] = B[id + ':' + area] || G.day + 1;
      Aff.add(G.companions[id], 2);
      out.lines.push(...Travel52.lines(seg));
      const own = seg.find(l => l[0] === id) || seg[0];
      out.logs.push([`${State.name(id)}：「${Travel52.world(own[0], own[1])}」（初次同行，好感 +2）`, 'talk']);
    }
    for (const c of Travel52.combosAt(area, k)) {
      if (B['combo:' + c.key] || !c.ids.every(id => r.party.includes(id) && G.companions[id])) continue;
      B['combo:' + c.key] = G.day + 1;
      const got = Travel52.rewardText(c);
      out.lines.push(...Travel52.lines(c.lines), ['narr', `【特殊組合】${got}`]);
      out.logs.push([`【特殊組合・${c.ids.map(id => State.name(id)).join('＆')}】${got}`, 'good']);
      out.gifts.push(c);
    }
    return out;
  },
  // 進了那一層：寫探索紀錄、給組合的獎勵
  flush(r) {
    const p = r && r.pend52;
    if (!p) return;
    r.pend52 = null;
    for (const [t, cls] of p.logs) Explore.log(t, cls);
    if (p.gifts.length) { const x = Explore.ctx(); for (const c of p.gifts) Travel52.give(c, x); }
  },
  // 帶菜到頭目的地點那一段（沒有就回傳空陣列）
  lairLines(r) {
    const D = Travel52.data, k = r && Travel52.floorKey(r.areaId, r.fi), L = D && k && D.lair[r.areaId + '.' + k];
    return L ? Travel52.lines(L.lines, (r.mates || [])[0]) : [];
  },
};

(function () {
  if (typeof Explore === 'undefined' || typeof Tales === 'undefined' || !Travel52.data) return;
  const E = Explore;

  // ---------- 出發：舊的單句不播（舊組合、舊的「夥伴:地區」照舊） ----------
  const ob0 = Tales.onBegin;
  Tales.onBegin = function () {
    try { Travel52.book(); } catch (e) { }
    const keep = {};
    if (typeof FIRST_TALK !== 'undefined') for (const k in FIRST_TALK) { keep[k] = FIRST_TALK[k]; delete FIRST_TALK[k]; }
    try { return ob0.apply(this, arguments); } finally { if (typeof FIRST_TALK !== 'undefined') Object.assign(FIRST_TALK, keep); }
  };

  // ---------- 走到某一層：先播對話，播完才進去 ----------
  const en0 = E.enter;
  E.enter = function (fi) {
    const r = E.run;
    if (!r || r.arena || r.over) return en0.apply(this, arguments);
    if (r.wait52) return;   // 對話還沒播完，不要重複進同一層
    let got = null;
    try { got = Travel52.arrive(r, fi); } catch (e) { if (typeof console !== 'undefined') console.error(e); }
    if (!got || !got.lines.length) return en0.apply(this, arguments);
    r.pend52 = got;
    const self = this, args = arguments;
    const go = () => {
      r.arr52 = null; r.wait52 = false;
      if (E.run !== r || r.over) return;
      try { return en0.apply(self, args); } finally { Travel52.flush(r); }
    };
    r.arr52 = fi; r.wait52 = true;
    E.say(got.lines, go);
  };
  const oal0 = E.onArriveLog;
  E.onArriveLog = function () {
    if (typeof oal0 === 'function') oal0.apply(this, arguments);
    try { Travel52.flush(E.run); } catch (e) { if (typeof console !== 'undefined') console.error(e); }
  };

  // 對話期間：畫面顯示要去的那一層（調暗），跟出發時的對話一樣
  const d0 = E.draw;
  if (typeof d0 === 'function') {
    E.draw = function () {
      const r = E.run;
      if (!r || r.arr52 == null || r.battle) return d0.apply(this, arguments);
      const fi = r.fi, nx = r.next;
      r.fi = -1; r.next = r.arr52;
      try { return d0.apply(this, arguments); } finally { r.fi = fi; r.next = nx; }
    };
  }

  // ---------- 帶菜到頭目的地點：先播一小段，再問要不要端出來 ----------
  if (typeof Dish39 !== 'undefined' && Dish39.ask) {
    const ask0 = Dish39.ask;
    Dish39.ask = function () {
      const r = E.run;
      if (!r || r.over || r.battle || r.encounter || !r.dish39) return ask0.apply(this, arguments);
      const id = Dish39.lairBoss();
      if (!id || r.dish39 !== Dish39.favOf(id) || !Dish39.avail(id)) return ask0.apply(this, arguments);
      r.nl52 = r.nl52 || {};
      if (r.nl52[id]) return ask0.apply(this, arguments);
      let lines = [];
      try { lines = Travel52.lairLines(r); } catch (e) { lines = []; }
      if (!lines.length) return ask0.apply(this, arguments);
      r.nl52[id] = 1;
      const self = this, args = arguments;
      E.say(lines, () => { if (E.run === r && !r.over) ask0.apply(self, args); });
    };
  }
})();
