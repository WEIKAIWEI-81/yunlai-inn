// ============================================================
//  v45love：戀人
//   一、親傳技能：這一輪和教你這一招的人成為戀人（G.partner），這一招會變強。
//       每一招變強以後的數值都寫在 LOVE_SKILL 裡，說明文字跟著換，畫面上看到的就是實際算的。
//       不是戀人、或下一輪換了人，數值回到原本的。
//   二、同行：晚上帶戀人出門，隊伍多一個「心意相通」的效果（併在夜探組合裡）。
//   三、同行事件：帶著戀人探索時，偶爾會有一小段只屬於兩個人的事（一趟最多一次）。
//   （載入順序：… → v44rebal → … → v45love）
// ============================================================

// ---------- 一、戀人的親傳技能 ----------
//  set：成為戀人以後換上的數值；desc：換上的說明
const LOVE_SKILL = {
  wokguard:    { set: { gW: [0.62, 0.57] }, desc: '敵人蓄力時舉起大鐵鍋護在身前：受到傷害 -38%（堅守 -43%），有時還能趁勢反擊' },   // v101：原本 -48%／-53%
  qinglan:     { set: { mul: 2.1 }, desc: '蘇嵐親授的清風劍路：攻擊 ×2.1，必定命中且必定會心' },
  hammer:      { set: { mul: 2 }, desc: '攻擊 ×2，擊碎敵人的防禦；對石怪與機關再 ×1.35' },
  thunder:     { set: { mul: 2.65 }, desc: '掌帶紅麴烈焰震碎護甲：攻擊 ×2.65 並擊碎敵方防禦（比武時再 ×1.25）' },
  yansword:    { set: { mul: 1.85, converge: 2.55 }, desc: '劍無歸親傳劍氣：攻擊 ×1.85 橫掃所有敵人（單敵時 ×2.55）；必中且不受反震' },
  wokfire:     { set: { mul: 1.75, converge: 2.6 }, desc: '烈油猛火橫掃全場：術法 ×1.75 打中所有敵人；只剩一名敵人時匯聚為 ×2.6' },
  ps_jiu:      { set: { mul: 2.65 }, desc: '燃起一簇青色狐火穿透硬甲：術法 ×2.65，無視敵方防禦' },
  ps_mohui:    { set: { mul: 2.55 }, desc: '照見對手破綻：術法 ×2.55，必定命中且無視防禦' },
  ps_zhongwan: { set: { mul: 1.8 }, desc: '鐘聲餘韻凝住敵手：術法 ×1.8，定住敵人下回合無法行動（對頭目也容易生效）' },
  ps_guqu:     { set: { amt: 0.25 }, desc: '琴韻激昂如千軍馳騁：本場戰鬥全隊傷害 +25%（每場一次）' },
  ps_haire:    { set: { base: 32, mul: 0.55 }, desc: '借東海漁歌潮聲撫慰傷疲：全隊回復更多生命（每場一次）' },
  thrift:      { set: { biz: { job: 'desk', attr: { charm: 10 } }, bizExp: { all: 0.15 } }, desc: '站櫃檯時口才 +100；全店經營經驗 +15%；每月自動多探聽一層踢館情報' },
  sharp:       { set: { fx: { crit: 0.18 }, biz: { gather: 0.25 }, delve: { loot: 0.25 } }, desc: '全隊會心率 +18%；外出採集與冒險隊帶回食材 +25%' },
  fortune:     { set: { fx: { money: 1.5, treasure: 1.35, ambush: 0.5 }, delve: { curio: 0.07 } }, desc: '戰利品銅錢 ×1.5、尋寶 ×1.35、遭埋伏機率減半；冒險隊古玩率提升' },
  ps_jinling:  { set: { biz: { job: 'cook', attr: { cook: 10, speed: 5 } }, duelCook: { n: 15 } }, desc: '掌勺時廚藝 +100、身法 +50；料理踢館掌勺評分 +15' },
  ps_ruyan:    { set: { biz: { job: 'desk', attr: { charm: 9 } }, bizExp: { all: 0.1 }, showBill: 0.07 }, desc: '站櫃檯時口才 +90；全店經營經驗 +10%；客棧營業菜錢額外 +7%' },
  ps_yaoguang: { set: { fx: { ward: { all: 0.85 } }, expMul: 1.2 }, desc: '全隊受到的傷害 -15%；夜間探索獲得經驗 +20%' },
  ps_baizhi:   { set: { fx: { potion: 1.45, snack: 8 }, biz: { herbGrow: 0.4 } }, desc: '戰鬥用藥回復量 +45%、戰後全隊回生命 4%；田園藥材成長 +40%' },
  ps_hongxiao: { set: { showTip: 0.13, fx: { crit: 0.1 } }, desc: '營業全店小費 +13%；全隊會心率 +10%' },
  ps_qiushui:  { set: { biz: { fishy: 0.5, safe: 1 }, delve: { loot: 0.25 } }, desc: '外出採集魚蝦蟹 +50% 且不會受傷而歸；冒險隊搜刮 +25%' },
  ps_shiguang: { set: { fx: { ward: { all: 0.87 } }, duelCook: { n: 13 }, bizExp: { all: 0.18 } }, desc: '全隊受到的傷害 -13%；料理踢館掌勺評分 +13；全店經營經驗 +18%' },
};

// ---------- 三、同行事件：每位戀人在三種場合說的話 ----------
//  rest 歇腳、care 打完架或淋了雨、view 看到好景色
const LOVE_LINES = {
  lian:     { rest: '我帶了飯糰，還是熱的。你先吃，我幫你看著路。', care: '手給我看看。……還好，只是擦破皮。回去我燉湯給你補一補。', view: '這裡真好看。等一下回去，我想把它捏成一道點心給你吃。' },
  qing:     { rest: '歇一會兒可以，劍不能離手。……肩膀借你靠，只有一下子。', care: '剛才那一下，你該躲到我後面。下次不准逞強，聽到沒有。', view: '我以前練劍，從來不抬頭看這些。……現在覺得，看一看也不耽誤。' },
  mo:       { rest: '在下背了一卷書出來，本想路上讀。走到這裡，一頁也沒翻。', care: '在下手無縛雞之力，只能替掌櫃把傷口包好。……包得不好看，見諒。', view: '此情此景，本該賦詩一首。可是在下想了半天，只想得出掌櫃的名字。' },
  jiu:      { rest: '走累了？來，坐姊姊旁邊。尾巴借你墊著，別跟人說。', care: '傷著哪裡了？……還知道喊疼，那就不要緊。別動，姊姊替你吹一吹。', view: '這種景色，姊姊看了幾百年，早就膩了。今晚倒是有點不一樣。' },
  tie:      { rest: '你坐！行李我來背。我力氣大，再多背一個你也行。', care: '你的護腕裂了。回去我重打一副，打厚一點，這次誰也砍不穿。', view: '好亮……像剛出爐的鐵水。我想把這個顏色打進給你的東西裡。' },
  jinling:  { rest: '哼，走這麼點路就喘。……水，拿去。我只是剛好多帶了一壺。', care: '你的手是拿鍋鏟的，傷了我找誰比廚藝去？伸過來，我看看。', view: '……還行吧。比金鼎樓的屏風好看一點。只有一點。' },
  shenyan:  { rest: '這裡視野開闊，背後是石壁，可以歇。你睡一會兒，我守著。', care: '傷口不深。下次有動靜，站到我左手邊，我的刀在右手。', view: '我巡了這麼多年夜，很少停下來看。……今晚不算當差。' },
  ruyan:    { rest: '累了吧？我說一段書給你解悶。這一段沒在台上講過，只說給你聽。', care: '剛才嚇得我連詞都忘了。你要是有個萬一，往後我的書說給誰聽？', view: '這樣的景，書裡要寫上半頁。可是真到了眼前，我一個字也不想說。' },
  aishan:   { rest: '坐下坐下！我帶了饢，掰一半給你。在沙海，饢只跟最親的人分著吃。', care: '你流血了！別動，我們那裡的藥粉很靈，撒上去明天就結痂。', view: '好看！可是沙海的星星更大。哪一天，我帶你去看。' },
  yaoguang: { rest: '我藏了兩顆糖葫蘆。一顆給你，另一顆……也給你。我看你吃就好。', care: '不要亂動，我用星光替你照一下。……好了，這樣就不疼了吧？', view: '你看，那一顆是我以前住的地方。現在我覺得，從這裡看它比較好看。' },
  yan:      { rest: '歇著。有我在，沒有東西敢靠近。', care: '傷在哪裡。……下一次，站在我的劍後面。', view: '三百年裡，我沒有正眼看過這些。……你看的時候，我也看一看。' },
  baizhi:   { rest: '坐好，把這個含著，補氣的。不准嫌苦，病人不准挑藥。', care: '手伸出來。……下次再把自己弄成這樣，我就開最苦的方子。', view: '這一帶長的草，十樣有八樣能入藥。……好吧，今晚先不採，陪你看。' },
  moyu:     { rest: '……這裡沒有野獸的味道。可以歇。', care: '……你流血了。我走前面。', view: '……好看。跟你一起看，更好看。' },
  haire:    { rest: '以前你也是走到這裡就喊累。……沒關係，我每一次都願意等。', care: '這道傷，我以前從來沒看你受過。看來日子真的不一樣了。……疼嗎？', view: '這片景色我看過很多次。和你一起看，是第一次。' },
  mohui:    { rest: '歇一會兒吧。鏡子裡沒有「累」這回事，我是跟著你才學會的。', care: '鏡子照得出你的傷，替不了你疼。……我只能在旁邊陪著。', view: '我照過很多人的從前，裡面有很多好看的地方。這一處，是我自己的。' },
  zhongwan: { rest: '以前我一個人在雲階上巡夜，累了也沒有人知道。現在累了，可以跟你說。', care: '你剛才擋在我前面。……不要再這樣了。我怕的事情不多，這是一件。', view: '這樣的景色，明天就不一樣了。……沒關係，明天的我也想看。' },
  guqu:     { rest: '歇腳的時候最適合聽曲子。想聽哪一首？彈錯了，你再告訴我。', care: '剛才那一陣太吵，我聽不見你的腳步聲，心裡很慌。……你沒事就好。', view: '風吹過這裡的聲音很好聽。我記下來了，回去譜成曲子，只彈給你聽。' },
  hongxiao: { rest: '腳痠了吧？戲班有一套鬆筋的法子，我教你。……別躲，不疼的。', care: '剛才你擋在前面那一下，比台上的武生還好看。可是我寧可你不必擋。', view: '這塊地很平，夠跳一支舞。這一支不收錢，只跳給你一個人看。' },
  qiushui:  { rest: '……坐。魚乾，分你一半。', care: '……傷口不要碰水。前面那段，我背你過去。', view: '……水很靜。你也很靜。這樣很好。' },
  xueshou:  { rest: '坐下。本座帶了紅麴糕，路上墊肚子。……看什麼，本座不能帶點心嗎。', care: '誰傷的你？指給本座看。……罷了，先包紮，帳等一下再算。', view: '本座在總壇三十年，只看過灶火。這樣的景色，是跟了你才看到的。' },
  shiguang: { rest: '我還不太會累。可是你停下來的時候，我也想停下來。', care: '這一幕，我在沙漏裡沒有看過。……所以我不知道你會不會疼。會嗎？', view: '以前我是隔著砂看的。現在沒有東西擋著，原來顏色這麼多。' },
};

const Love45 = {
  FX: { atk: 0.06, skill: 0.06, taken: 0.06 },   // 心意相通
  CHANCE: 0.2,                                    // 每搜一次，遇上同行事件的機會（一趟最多一次）
  // 這一招現在是不是戀人教的
  on(s) { return !!(s && s.mate && typeof G !== 'undefined' && G && G.partner && G.partner === s.mate); },
  // 這一趟帶著的戀人
  who(mates) {
    const p = typeof G !== 'undefined' && G ? G.partner : null;
    return p && G.companions[p] && (mates || []).includes(p) ? p : null;
  },
  out(r) { const a = typeof Amb45 !== 'undefined' ? (Amb45.FLOOR[(Explore.floorDef() || {}).id] || Amb45.AREA[r.areaId] || {}) : {}; return a; },
  // 同行事件（mood 對應 LOVE_LINES；ok：出現的條件）
  EVENTS: [
    { key: 'rest', mood: 'rest', title: '歇腳', ok: () => true,
      a: (n) => `走了一段路，你和${n}在一塊平整的石頭上坐下來歇腳。`, b: () => '歇了一會兒，兩個人的腳步都輕了一些。', heal: 0.08, aff: 5 },
    { key: 'wound', mood: 'care', title: '包紮', ok: (r) => (r.kills || 0) >= 1,
      a: (n) => `剛才那一場打完，${n}沒有馬上往前走，先回頭看了看你的手。`, b: (n) => `${n}替你把傷口包好，才肯繼續趕路。`, heal: 0.12, aff: 5 },
    { key: 'rain', mood: 'rest', title: '躲雨', ok: (r, p) => !!p.out && (G.weather === 'rain' || G.weather === 'snow'),
      a: (n) => `${G.weather === 'snow' ? '雪' : '雨'}下大了。${n}把你拉到一處能遮擋的地方，兩個人靠得很近。`, b: () => `等${G.weather === 'snow' ? '雪' : '雨'}小了一點，你們才又出發。`, aff: 7 },
    { key: 'season', mood: 'view', title: '路上的景色', ok: (r, p) => !!p.out,
      a: (n) => ['路邊的花開了一整片，風一吹，花瓣落在兩個人的肩上。', '草叢裡飛起一群螢火蟲，繞著你們轉了幾圈。', '滿地都是落葉，兩個人踩上去沙沙作響。', `呼出來的氣都是白的。${n}往你這邊靠了一點。`][State.season()],
      b: () => '你們多站了一會兒才走。', aff: 7 },
    { key: 'late', mood: 'view', title: '夜深了', ok: (r, p) => !!p.sky && !r.area.town && Love45.min(r) >= 24 * 60,
      a: () => '夜已經很深了。走到一處開闊的地方，頭頂的天空一下子亮了起來。', b: (n) => `${n}沒有催你。兩個人並肩看了很久。`, aff: 7 },
    { key: 'town', mood: 'view', title: '並肩', ok: (r) => !!r.area.town,
      a: (n, r) => `${r.areaId === 'river' ? '月光照在河面上' : '燈一盞一盞亮著'}。${n}走在你旁邊，袖子不時碰到你的手。`, b: () => '這一段路不長，你們走得比平常慢。', aff: 7 },
    { key: 'gift', mood: null, title: '遞過來的東西', ok: (r) => !r.area.town,
      a: (n) => `${n}在前面蹲了下來，從角落裡撿起一樣東西，擦乾淨了才遞給你。`, b: (n) => `${n}沒有多說什麼，只是把它放進你的手裡。`, loot: 0.6, aff: 5 },
  ],
  min(r) { return (r.startMin != null ? r.startMin : 21 * 60) + (r.slots || 0) * 30; },
  flag(k, v) { const F = G.dungeon.flags; if (v === undefined) return !!F['lv45_' + k]; F['lv45_' + k] = v; },
  // 這一步要不要出事件
  roll(r) {
    if (!r || r.arena || r.love45 || (r.nodes || 0) < 1 || Explore.headless) return null;
    const id = Love45.who(r.mates);
    if (!id || !LOVE_LINES[id] || Math.random() >= Love45.CHANCE) return null;
    const p = Love45.out(r);
    let pool = Love45.EVENTS.filter(e => e.ok(r, p));
    const fresh = pool.filter(e => !Love45.flag(e.key));   // 這一輪還沒遇過的先出
    if (fresh.length) pool = fresh; else for (const e of pool) Love45.flag(e.key, false);
    return pool.length ? { e: U.pick(pool), id } : null;
  },
  play(r, hit, done) {
    const e = hit.e, id = hit.id, n = State.name(id), c = G.companions[id];
    r.love45 = e.key; Love45.flag(e.key, true);
    const lines = [['narr', e.a(n, r)]];
    if (e.mood) lines.push([id, LOVE_LINES[id][e.mood]]);
    lines.push(['narr', e.b(n, r)]);
    const got = [];
    if (e.heal) { const v = Explore.heal(Math.round(r.pool0 * e.heal)); if (v > 0) got.push(`生命回復 ${v}`); }
    if (e.loot) { try { Explore.scavenge(Explore.floorDef(), e.loot); } catch (err) { } }
    Aff.add(c, e.aff);
    got.push(`${n}的好感 +${e.aff}`);
    Explore.log(`【同行・${e.title}】${lines[0][1]}（${got.join('，')}）`, 'talk');
    if (typeof UI !== 'undefined' && UI.renderTop) UI.renderTop();
    Explore.render();
    Explore.say(lines, done);
  },
};
(function () {
  // ---------- 一、把戀人的數值接到技能上 ----------
  if (typeof PLAYER_SKILLS !== 'undefined') {
    for (const k in LOVE_SKILL) {
      const s = PLAYER_SKILLS[k], L = LOVE_SKILL[k];
      if (!s || !s.mate) continue;
      const base = { desc: s.desc };
      const put = (f, hi) => {
        base[f] = s[f];
        Object.defineProperty(s, f, { enumerable: true, configurable: true, get() { return Love45.on(s) ? hi : base[f]; }, set(v) { base[f] = v; } });
      };
      for (const f in L.set) put(f, L.set[f]);
      put('desc', L.desc);
      s.love45 = true;
    }
  }
  // 技能等級（魄）的加強版是快取的；戀人換了就重算
  if (typeof Soul !== 'undefined' && Soul.view) {
    const v0 = Soul.view; let last;
    Soul.view = function (id, s) {
      const p = typeof G !== 'undefined' && G ? G.partner || null : null;
      if (p !== last) { last = p; if (Soul._c) delete Soul._c.player; }
      return v0.apply(this, arguments);
    };
  }

  // ---------- 二、帶戀人同行：心意相通 ----------
  if (typeof Combo !== 'undefined') {
    const of0 = Combo.of;
    Combo.of = function (mates) {
      const c = of0.apply(this, arguments);
      const id = Love45.who(mates);
      if (!id) return c;
      const fx = Combo.merge([c ? c.fx : {}, Love45.FX]);
      return Object.assign({}, c || { ids: [id] }, { name: c ? c.name + '・心意相通' : '心意相通', fx, love: id });
    };
  }

  // ---------- 三、同行事件 ----------
  if (typeof Explore !== 'undefined') {
    const ex0 = Explore.explore;
    Explore.explore = function () {
      const r = Explore.run;
      let hit = null;
      try {
        if (r && !r.battle && !r.encounter && !r.over && Explore.staLeft(r) > Explore.exploreCost(Explore.floorDef()) && Explore.timeLeft() > 0) hit = Love45.roll(r);
      } catch (e) { hit = null; }
      if (!hit) return ex0.apply(this, arguments);
      const self = this;
      Love45.play(r, hit, () => ex0.call(self));
    };
  }

  // ---------- 成為戀人以後，提醒一次這一招變強了 ----------
  if (typeof window !== 'undefined' && window.setInterval) {
    window.setInterval(() => {
      try {
        if (typeof G === 'undefined' || !G || !G.partner || !G.dungeon || !G.dungeon.flags || typeof Game === 'undefined' || !Game.phase || Game.phase === 'title') return;
        if (document.querySelector('#dialog.show')) return;
        for (const k in LOVE_SKILL) {
          const s = PLAYER_SKILLS[k];
          if (!s || s.mate !== G.partner || G.dungeon.flags['lv45s_' + k] || !Skills.pCan(k)) continue;
          G.dungeon.flags['lv45s_' + k] = true;
          const t = `和${State.name(s.mate)}成為戀人，「${s.name}」變得更強了`;
          UI.toast(t);
          if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('✨', t);
        }
      } catch (e) { }
    }, 2000);
  }
})();
