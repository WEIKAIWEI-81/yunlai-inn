// ============================================================
//  v25：多人比武踢館
//  ・對手 1～3 人（隨月份、周目增加），我方要派出一樣多的人（少掌櫃不一定要上場）
//  ・主將沿用原本的招式特性；同伴各有各的本事（ARENA_FX），每一場都得換人、換兵器飾品、換戰法
//  ・對面全部打倒才算贏（v78ko.js；以前是主將認輸就算贏）；「猛攻」先打主將，其他戰法先打同伴（血最少的先打）
//  ・二周目起，四月的醉武公會帶著師姪「厲寒衣」上門（新的比武勁敵，不加入；接得住她的刀，就留下刀穗）
//  （載入順序：… v25saga → v25arena → v25balance …；包裝 arena.js 的 Arena 與 explore.js 的幾個函式）
// ============================================================

// ---------- 強度參數（balance 重新校準時只改這一段） ----------
// 月份 → 一周目對手的等級（＝那個月預期的隊伍等級上緣）；二、三周目再加 ARENA_CYCLE_LV
const ARENA_LV = { 4: 44, 5: 50, 7: 56, 9: 60, 10: 64 };
const ARENA_CYCLE_LV = { 1: 0, 2: 28, 3: 40 };
// 上場人數不同時，主將的血量、力道（一對一時體力池只有一個人）；php／patk 是同伴的血量、力道
const ARENA_SIZE = { 1: { hp: 0.8, atk: 0.42, php: 1, patk: 0.7 }, 2: { hp: 0.62, atk: 0.74, php: 0.75, patk: 0.87 }, 3: { hp: 0.6, atk: 1, php: 1.1, patk: 1 } };
// 每一場的總調整：hp 主將血量｜atk 全隊力道｜php 同伴血量（預設 1）；c2、c3 可以另外指定二、三周目的數值
// v75（docs/v75-比武測試報告.md）：一周目七、九、十月加難（生命、力道 ×1.15／×1.6／×1.45）；
//   二周目四月力道 1.42→1.32，七、九、十月加難（×1.05／×1.2／×1.1），五月不動（再難最好的隊伍就不到八成）
const ARENA_TUNE = {
  4: { hp: 0.85, atk: 1.28, c2: { hp: 0.85, atk: 1.32 }, c3: { hp: 0.85, atk: 0.72 } },
  5: { hp: 0.85, atk: 1.5, c2: { hp: 0.85, atk: 1.9 }, c3: { hp: 0.85, atk: 2.1 } },
  7: { hp: 0.98, atk: 1.05, c2: { hp: 0.89, atk: 0.93 }, c3: { hp: 0.85, atk: 0.79 } },
  9: { hp: 1.36, atk: 1.52, c2: { hp: 1.02, atk: 1.68 }, c3: { hp: 0.85, atk: 1.3 } },
  10: { hp: 1.23, atk: 0.73, c2: { hp: 0.94, atk: 1.05 }, c3: { hp: 0.85, atk: 0.93 } },
};
const ARENA_DRUM_CAP = 6;   // 戰鼓最多疊幾次
const ARENA_COVER = 0.25;    // 每一位還站著的同伴替主將擋下的傷害比例（同伴自己有 cover 的以它為準；月影擋不了）
const ARENA_AOE_GUARD = 0.5; // 主將身邊還有人時，一口氣掃過去的招式（群攻）落在主將身上只剩幾成
const ARENA_AOE_ADD = 0.6;   // 群攻落在同伴身上只剩幾成（擂台上的人會互相照應）

// ---------- 同伴的本事 ----------
// first 絕對先手｜opener 第一回合那一刀的倍率｜fan 每兩回合替主將添一把火（狂怒 +1）｜cover 在場時主將受到的傷害減少
// hard 物理傷害倍率（術法、破防不受影響）｜evade 物理攻擊的閃避率（術法、必中、劍氣不會落空；洞察高的人比較打得中）
// heal 每隔一回合替傷得最重的人回復（佔體力上限的比例）｜seal 打中時抽走對方真氣的比例｜drum 每回合全隊力道 +x
const ARENA_FX = {
  first: (v) => '出手永遠搶在前頭',
  opener: (v) => `第一刀力道 ×${v}`,
  fan: () => '每兩回合替主將添一把火',
  cover: (v) => v ? `人還站著，主將受到的傷害 -${Math.round(v * 100)}%` : '影子護不了本尊',
  hard: (v) => `刀劍拳腳只傷得了 ${Math.round(v * 100)}%`,
  evade: (v) => `刀劍拳腳有 ${Math.round(v * 100)}% 落空`,
  heal: (v) => `隔一回合替同伴回復 ${Math.round(v * 100)}% 生命`,
  seal: (v) => `專挑出招最勤的人下手，打中就抽走 ${Math.round(v * 100)}% 真氣`,
  drum: (v) => `每回合全隊力道 +${Math.round(v * 100)}%`,
};

const ARENA_LOOKS = {
  lihanyi: { skin: '#f0d8c8', hair: '#1a1a22', style: ['ponytail'], acc: '#c8d0e0', cloth: '#e8ecf0', clothS: '#b8c0cc', accent: '#3a4a6a', pants: '#2a3040' },
  masanjiao: { skin: '#d8a078', hair: '#2b2230', style: ['topknot', 'headband'], acc: '#c83a2a', cloth: '#8a2a1a', clothS: '#6a1a10', accent: '#f0c060', pants: '#3a2a20' },
  tiemao: { skin: '#c08860', hair: '#2a2420', style: ['bald', 'beard'], acc: '#3a3a3a', cloth: '#4a5a6a', clothS: '#34424e', accent: '#c8c8c8', pants: '#2a3038' },
  haiyan: { skin: '#e0b088', hair: '#2a2a3a', style: ['ponytail', 'headband'], acc: '#f0f0f0', cloth: '#3a8aa0', clothS: '#2a6a80', accent: '#f0e0a0', pants: '#2a3a4a' },
  huying: { skin: '#e8d8f0', hair: '#c8a0f0', style: ['long', 'foxears'], acc: '#c8a0f0', cloth: '#7a5ab0', clothS: '#5a3a90', accent: '#e0d0ff', pants: '#4a3a6a' },
  shiqi: { skin: '#e0c8c0', hair: '#3a1a3a', style: ['long'], acc: '#8a2aa0', cloth: '#3a1a4a', clothS: '#2a0a3a', accent: '#c040e0', pants: '#1a1020' },
  xuegu: { skin: '#d8a888', hair: '#6a1a1a', style: ['topknot', 'beard'], acc: '#c82a2a', cloth: '#5a1a1a', clothS: '#3a0a0a', accent: '#e0b040', pants: '#1a1010' },
  jiutong: { skin: '#f3cba8', hair: '#3b2a22', style: ['twinbuns'], acc: '#c8a050', cloth: '#9a8ab0', clothS: '#7a6a90', accent: '#f0e0a0', pants: '#4a3a4a' },
};

// 每個月的同伴（min：第幾周目起登場）。hp／atk／def／spd 是相對一般妖物的倍率；dL 是跟主將的等級差
const ARENA_TEAMS = {
  4: [
    { key: 'lihanyi', min: 2, rival: true, name: '厲寒衣', title: '北地刀客', dL: 2, hp: 2.3, atk: 1.25, def: 1, spd: 1.5, afx: { first: 1, opener: 2.6 },
      tip: '出手非常快，第一刀總是最先砍下來，也最重。',
      enter: '厲寒衣：「得罪。我只出三刀。」', down: '厲寒衣收刀入鞘，退了半步：「……接住了。」' },
  ],
  5: [
    { key: 'masanjiao', min: 1, name: '麻三椒', title: '辣妹子的師兄', dL: -3, hp: 1.7, atk: 0.8, def: 1, spd: 1.1, afx: { fan: 1 },
      tip: '在旁邊搧風點火的人。他不倒，師妹的火氣只會漲得更快。',
      enter: '麻三椒：「師妹，慢慢來，師兄替妳搧火！」', down: '麻三椒丟了扇子：「哎喲，不搧了不搧了！」' },
  ],
  7: [
    { key: 'tiemao', min: 1, name: '鐵錨', title: '破浪號大副', dL: -2, hp: 2.6, atk: 0.75, def: 1.5, spd: 0.7, afx: { cover: 0.5, hard: 0.55 },
      tip: '擋在船老大身前的人，皮粗肉厚，刀劍拳腳很難打傷。',
      enter: '鐵錨：「老大，後頭交給我。」', down: '鐵錨一屁股坐在地上：「……老大，我盡力了。」' },
    { key: 'haiyan', min: 2, name: '海燕', title: '破浪號瞭望手', dL: -4, hp: 1.3, atk: 1.15, def: 0.8, spd: 1.6, afx: { evade: 0.55 },
      tip: '在桅杆上長大的人，身手很輕，攻擊常常會被閃開。',
      enter: '海燕：「嘿，抓得到我再說！」', down: '海燕從半空摔了下來：「痛痛痛……」' },
  ],
  9: [
    { key: 'huying', min: 1, name: '月影', title: '狐娘的幻影', n: 2, dL: -4, hp: 1.5, atk: 0.7, def: 0.9, spd: 1.35, mirror: true, afx: { evade: 0.6, cover: 0 },
      tip: '月光下站著三個她，只有一個是真的。',
      enter: '月下狐娘：「猜猜看，哪一個才是我？」', down: '一道月影像水紋一樣散開了。' },
  ],
  10: [
    { key: 'xuegu', min: 1, name: '血鼓使', title: '魔教右使', dL: -4, hp: 0.8, atk: 0.6, def: 0.9, spd: 0.9, afx: { drum: 0.12 },
      tip: '腰間掛著一面人皮鼓。鼓聲不停，他們的拳頭就一回合比一回合重。',
      enter: '血鼓使：「咚——咚——為護法助威！」', down: '鼓面裂了，血鼓使跪倒在地。' },
    { key: 'shiqi', min: 1, name: '噬氣使', title: '魔教左使', dL: -2, hp: 1.3, atk: 0.85, def: 1, spd: 1.45, afx: { seal: 0.4 },
      tip: '誰的招式出得最勤，他就盯著誰；指尖一碰，丹田就空了一截。',
      enter: '噬氣使：「你們的真氣……聞起來很香。」', down: '噬氣使捂著胸口退了下去：「……撐著了。」' },
  ],
};
// 二周目起四月的對手多一個人：醉武公帶來的小酒童改成正式登場的厲寒衣（見上）。三周目起四月再多一位酒童
ARENA_TEAMS[4].push({ key: 'jiutong', min: 3, name: '小葫蘆', title: '醉武公的酒童', dL: -8, hp: 1.3, atk: 0.4, def: 0.8, spd: 1, afx: { heal: 0.12 },
  tip: '抱著酒葫蘆躲在後頭的孩子。隔一陣子就替大人斟一口酒，喝了傷就好一截。',
  enter: '小葫蘆：「師父，酒、酒在這裡！」', down: '小葫蘆抱著葫蘆跑開了：「我不玩了啦！」' });

// 厲寒衣的刀穗（只有贏過她才拿得到）
if (typeof TRINKETS !== 'undefined') {
  TRINKETS.hanyi = { name: '寒衣刀穗', tier: 4, spd: 70, per: 60, wu: 30, arenaOnly: true, desc: '厲寒衣的師父留下的刀穗。繫上它，出手快了三分、眼也準了三分。' };
  TRINKETS.hanyi.id = 'hanyi';
  if (typeof Gear !== 'undefined' && Gear.pick) { const p0 = Gear.pick; Gear.pick = function () { let t = null; for (let i = 0; i < 12; i++) { t = p0.apply(this, arguments); if (!t || !TRINKETS[t] || !TRINKETS[t].arenaOnly) break; } return t && TRINKETS[t] && TRINKETS[t].arenaOnly ? null : t; }; }
}

const ARENA_RIVAL = {
  intro: [
    ['narr', '醉武公的身後還站著一個人。那個人穿著白衣、帶著一把長刀，刀柄上繫著一截褪了色的青穗。'],
    [{ name: '醉武公', look: null }, '嗝……這是老夫的師姪，叫厲寒衣。她是從北地來的，話很少，刀很快。'],
    [{ name: '厲寒衣', look: ARENA_LOOKS.lihanyi }, '師父臨終前跟我說，如果找到接得住我三刀的人，就把刀穗交給他。'],
    [{ name: '厲寒衣', look: ARENA_LOOKS.lihanyi }, '我從雁門走到這裡，走了四年。……可是沒有人接得住第一刀。'],
    [{ name: '醉武公', look: null }, '嗝……老夫跟她說這裡有人接得住，她就一路跟來了。你們可別讓老夫丟臉。'],
    ['player', '那今天，就請姑娘出刀。'],
  ],
  win: [
    ['narr', '三刀過後，厲寒衣站在原地，看著自己握刀的手，看了很久。'],
    [{ name: '厲寒衣', look: ARENA_LOOKS.lihanyi }, '師父的刀是用來守關的。關被攻破的那一年，他一個人擋在城門口，出了三刀，然後就再也沒有回來。'],
    [{ name: '厲寒衣', look: ARENA_LOOKS.lihanyi }, '他說，刀太快的人會忘記自己為什麼要拔刀。所以他要我去找一個能讓我「慢下來」的地方。'],
    [{ name: '厲寒衣', look: ARENA_LOOKS.lihanyi }, '我一直以為，他要我找的是對手。……現在想想，他大概只是嫌我喝湯太快。'],
    ['narr', '她解下刀柄上的青穗，放在櫃檯上，又把那碗沒人動過的熱湯端起來，一口一口喝完了。'],
    [{ name: '厲寒衣', look: ARENA_LOOKS.lihanyi }, '湯錢就用這條刀穗來抵。明年四月，我會再來喝。'],
    ['player', '好，明年四月妳再來的時候，我們會把湯熱好了等妳。'],
    ['narr', '獲得飾品「寒衣刀穗」！'],
  ],
  again: [
    [{ name: '厲寒衣', look: ARENA_LOOKS.lihanyi }, '這一回，我的刀慢了半分。……這是好事。'],
    ['narr', '她放下一串銅錢，又要了一碗湯。'],
    [{ name: '厲寒衣', look: ARENA_LOOKS.lihanyi }, '我會把這一碗湯慢慢喝完。'],
  ],
  lose: [
    [{ name: '厲寒衣', look: ARENA_LOOKS.lihanyi }, '……還是沒有人接得住。'],
    [{ name: '厲寒衣', look: ARENA_LOOKS.lihanyi }, '今天這碗湯我就不喝了。等你們接得住我的刀的那一天，我再來。'],
    ['narr', '她把刀穗重新繫緊，轉身走進了晨霧裡。腳步很慢，像是還在等人叫住她。'],
  ],
};

// ---------- 取代／擴充 Arena ----------
(function () {
  if (typeof Arena === 'undefined' || typeof Explore === 'undefined') return;
  const cyc = () => (typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : (G && G.cycle) || 1);
  const pKey = (m, i) => 'ar_' + m + '_' + i;
  const A0 = { def: Arena.def, end: Arena.end, finish: Arena.finish, cleanup: Arena.cleanup, line: Arena.line };

  Object.assign(Arena, {
    // 這個月的同伴（依周目展開；n > 1 的展開成甲、乙）
    partners(m = Arena.m) {
      const out = [];
      for (const p of ARENA_TEAMS[m] || []) {
        if (cyc() < (p.min || 1)) continue;
        const n = p.n || 1;
        for (let i = 0; i < n; i++) out.push(Object.assign({}, p, { name: n > 1 ? p.name + '・' + '甲乙丙'[i] : p.name }));
      }
      return out.slice(0, 2);
    },
    size(m = Arena.m) { return 1 + Arena.partners(m).length; },
    lv(m = Arena.m) { const f = CHALLENGERS[m - 1].fight; return (ARENA_LV[m] || f.L) + (ARENA_CYCLE_LV[Math.min(3, cyc())] || 0); },
    // 這一場的總調整：ARENA_TUNE[m]，可以用 c2／c3 另外指定二、三周目的數值
    tune(m = Arena.m) { const T = ARENA_TUNE[m] || {}, c = Math.min(3, cyc()); return Object.assign({ hp: 1, atk: 1 }, T, c >= 3 ? (T.c3 || T.c2) : c === 2 ? T.c2 : null); },
    def(m) {
      const d = A0.def.call(Arena, m), n = Arena.size(m), S = ARENA_SIZE[Math.min(3, Arena.fielded || n)] || ARENA_SIZE[3], T = Arena.tune(m);
      d.L = Arena.lv(m);
      d.hp = (d.hp || 1) * S.hp * T.hp;
      d.atk = (d.atk || 1) * S.atk * T.atk;
      return d;
    },
    // 同伴的敵人定義（暫時登記在 ENEMIES，打完移除）
    pDef(m, p) {
      return { name: p.name, look: p.look || ARENA_LOOKS[p.key], L: Math.max(1, Arena.lv(m) + (p.dL || 0)), tags: ['human'], arena: true, spd: p.spd || 1, mirror: !!p.mirror, pal: {} };
    },
    mkPartner(m, p, i, party) {
      const key = pKey(m, i), d = Arena.pDef(m, p);
      ENEMIES[key] = d;
      const P = lvPow(d.L), T = Arena.tune(m), S = ARENA_SIZE[Math.min(3, party.length)] || ARENA_SIZE[3];
      const hp = Math.round((20 + 12 * P) * EX_NORMAL.hp * (p.hp || 1) * (T.php || 1) * (S.php || 1));
      return { id: key, d, L: d.L, name: p.name, slot: i, hp, hpMax: hp, atk: (4 + 2.2 * P) * EX_NORMAL.atk * (p.atk || 1) * T.atk * (S.patk || 1),
        def: 0.8 * P * EX_NORMAL.def * (p.def || 1), exp: 0, tags: ['human'], stun: false, add: true, afx: Object.assign({}, p.afx), spec: p };
    },
    // 主將身邊的人替主將擋下多少傷害（最多七成）
    cover(b) { return Math.min(0.7, Explore.liveAdds(b).reduce((s, a) => s + (a.afx && a.afx.cover != null ? a.afx.cover : ARENA_COVER), 0)); },
    fxText(p) { return Object.keys(p.afx || {}).map(k => ARENA_FX[k] ? ARENA_FX[k](p.afx[k]) : '').filter(Boolean).join('；'); },
    mates() { return State.joined().filter(id => id !== 'player' && State.available(id)); },
    pool() { return ['player', ...Arena.mates()].sort((a, b) => Arena.score(b) - Arena.score(a)); },
    suggest(n) { return Arena.pool().slice(0, n == null ? 2 : n); },
    // 技能：方牌＋名字，兩欄排齊；還沒學會的淡掉，滑鼠停上去（手機點一下）看說明
    skRow(id) {
      const K = typeof SKI47 !== 'undefined' ? SKI47 : null;
      return `<div class="ar-sk">${(Skills.list(id) || []).map(s => {
        const ok = Skills.ok(id, s);
        const tip = K && K.tip ? K.tip(s, id, ok ? '' : '・還沒學會') : s.name + (ok ? '' : '（還沒學會）');
        const im = K ? K.img(s, id, 18).replace(/ title="[^"]*"/, '') : '';
        return `<span class="ar-ski${ok ? '' : ' lock'}" title="${U.esc(tip)}">${im || '<i class="ar-skx"></i>'}<span>${U.esc(s.name)}</span></span>`;
      }).join('')}</div>`;
    },

    // ---------- 賽前 ----------
    pick(m, onDone) {
      Arena.m = m; Arena.onDone = onDone; Arena.picking = true;
      const n = Arena.size(m);
      // 沿用上一場的人（還在、還能上場的），不夠再補最能打的
      const prev = ((Array.isArray(G.arenaPrev) ? G.arenaPrev : []).filter(id => id === 'player' || Arena.mates().includes(id))).slice(0, n);
      for (const id of Arena.pool()) if (prev.length < n && !prev.includes(id)) prev.push(id);
      Arena.sel = prev;
      const rival = Arena.partners(m).some(p => p.rival);
      if (rival && !Explore.headless && typeof UI !== 'undefined' && UI.dialog) {
        const L = ARENA_RIVAL.intro.map(l => [typeof l[0] === 'object' && !l[0].look ? { name: l[0].name, look: CHALLENGERS[m - 1].look } : l[0], l[1]]);
        return UI.dialog(L, () => Arena.pickUI());
      }
      Arena.pickUI();
    },
    pickUI() {
      const ch = Arena.ch(), f = ch.fight, m = Arena.m, n = Arena.size(m), ps = Arena.partners(m), L = Arena.lv(m);
      const sel = Arena.sel = Arena.sel.slice(0, n);
      const cards = Arena.pool().map(id => {
        const on = sel.includes(id), w = typeof Martial !== 'undefined' && Martial.gearOf ? Martial.gearOf(id) : null, ac = typeof Martial !== 'undefined' && Martial.accOf ? Martial.accOf(id) : null;
        const pin = typeof Gear !== 'undefined' && Gear.order ? Gear.order(id) : null;
        const sch = SCHOOL_NAME[Skills.school(id)] || '';
        // 卡片三段：頭像＋名字／技能方牌兩欄對齊／裝備和按鈕
        return `<div class="chef-card ar-card ${on ? 'on' : ''}">
          <button class="ar-main" data-act="arena" data-op="pick" data-id="${id}">
            <img class="pt" src="${portraitURL(LOOKS[id], 4)}" alt="">
            <div class="ar-hd"><div class="ar-nm"><b>${U.esc(State.name(id))}</b>${on ? '<span class="chip g">出戰</span>' : ''}</div>
              <div class="ar-sub"><span class="lv">Lv ${State.lv(id)}</span>${sch ? `<span>${sch}</span>` : ''}${pin === 'first' ? '<b class="g">先手</b>' : pin === 'last' ? '<b>後手</b>' : ''}</div></div>
            ${Arena.skRow(id)}</button>
          <div class="ar-foot"><div class="ar-eq"><span><i>⚔</i>${w ? U.esc(w.name) : '空手'}</span><span><i>◈</i>${ac ? U.esc(ac.name) : '無'}</span></div>
            <span class="ar-tools"><button class="btn sm" data-act="arena" data-op="gear" data-id="${id}">裝備</button>${id === 'player' ? '<button class="btn sm" data-act="arena" data-op="psk">配招</button>' : ''}</span></div></div>`;
      }).join('');
      const avg = sel.length ? sel.reduce((s, id) => s + State.lv(id), 0) / sel.length : 0;
      const danger = L >= avg + 15 ? '<span class="red">非常危險</span>' : L >= avg + 5 ? '<span class="red">有點棘手</span>' : L <= avg - 15 ? '<span class="g">輕而易舉</span>' : '勢均力敵';
      const foe = (look, name, title, lv, trait, tip, main) => `<div class="ar-foe ${main ? 'main' : ''}"><img class="pt" src="${portraitURL(look, 4)}" alt=""><div><b>${U.esc(title)}・${U.esc(name)}</b> <span class="lv">Lv ${lv}</span>${main ? ' <span class="chip">主將</span>' : ''}<div class="ar-trait">「${trait}」</div><div class="sub">${tip}</div></div></div>`;
      const seenP = {};
      const foes = foe(ch.look, ch.name, ch.title, L, f.mi.name, f.mi.tip, true) + ps.map(p => {
        const base = p.spec ? p.spec : p, k = base.key; if (seenP[k]) return ''; seenP[k] = 1;
        const cnt = ps.filter(x => x.key === k).length;
        return foe(base.look || ARENA_LOOKS[k], (cnt > 1 ? String(base.name || p.name).replace(/・?[甲乙丙]$/, '') : (base.name || p.name)) + (cnt > 1 ? ` ×${cnt}` : ''), base.title || p.title, Math.max(1, L + (p.dL || 0)), Arena.fxText(p), p.tip, false);
      }).join('');
      const need = Math.min(n, Arena.pool().length), ok = sel.length === need;
      UI.modal(`<div class="duel arena-pick">
        <h2>⚔ 戰鬥系踢館 — 比武（${n} 對 ${n}）</h2>
        <div class="ar-foes">${foes}</div>
        <p class="hint">我方派 ${n} 人（已選 ${sel.length}/${need}・平均 Lv ${Math.round(avg * 10) / 10}・${danger}）。<b>對面全部打倒才算贏</b>；「猛攻」先打主將，其他戰法先收拾同伴。主將身邊每多一人，受到的傷害少 ${Math.round(ARENA_COVER * 100)}%；群攻打在同伴身上只剩 ${Math.round(ARENA_AOE_ADD * 10)} 成。藥品最多用 ${BOSS_POTIONS} 次。</p>
        <div class="ex-tacbar">${Explore.tacticHTML()}</div>
        <div class="chef-list ar-list">${cards}</div>
      </div>`, [{ text: ok ? `⚔ 開打（${sel.map(id => State.name(id)).join('、')}）` : `還要再選 ${need - sel.length} 人`, cls: 'primary', disabled: !ok, keep: true, fn: () => Arena.fight() }], { noClose: true, wide: true });
    },
    act(op, ds) {
      if (op === 'gear') { Arena.sub = true; if (typeof Gear !== 'undefined' && Gear.modal) Gear.modal(ds.id); else if (typeof Armory !== 'undefined') Armory.modal(ds.id); return; }
      if (op === 'psk') { Arena.sub = true; UI._pskBack = null; UI.playerSkills(); return; }
      if (op !== 'pick') return;
      const s = Arena.sel, n = Arena.size();
      if (s.includes(ds.id)) Arena.sel = s.filter(x => x !== ds.id);
      else { if (s.length >= n) s.shift(); s.push(ds.id); }   // 滿了：擠掉最早選的
      Arena.pickUI();
    },
    fight() {
      if (Arena.sel.length !== Math.min(Arena.size(), Arena.pool().length)) return;
      Arena.picking = false; Arena.sub = false;
      UI.closeModal();
      Game.phase = 'explore';
      Explore.anim = {}; Explore.floaters = []; Explore.parts = [];
      Explore.fade = 1;
      G.arenaPrev = [...Arena.sel];
      Arena.setup([...Arena.sel]);
    },

    // ---------- 開打 ----------
    setup(party) {
      const m = Arena.m, key = Arena.key(m);
      Arena.fielded = party.length;
      const d = Arena.def(m);
      Arena.fielded = 0;
      ENEMIES[key] = d;
      ARENA_AREA.floors[0].lv = d.L;
      const start = {}; let pool = 0;
      for (const id of party) { start[id] = State.maxSta(id); pool += start[id]; }
      Explore.run = {
        arena: true, areaId: 'arena', area: ARENA_AREA, party, mate: party[1] || null, mates: party.filter(id => id !== 'player'), start, pool, pool0: pool,
        fi: 0, nodes: 0, searched: 0, slots: 0, deepest: 1, buffs: {}, seen: {}, battle: null, encounter: null, pendingFight: null, over: false, fast: false,
        kills: 0, gain: { stone: 0, money: 0, items: {}, curios: [], tools: [], recipes: [], other: [] }, exp: {}, ups: {}, log: [],
      };
      for (const id of party) { Explore.run.exp[id] = 0; Explore.run.ups[id] = []; }
      Arena.pend = Arena.partners(m).slice(0, Math.max(0, party.length - 1)).map((p, i) => Arena.mkPartner(m, p, i, party));
      Arena.keys = Arena.pend.map(a => a.id);
      Explore.log(`${Arena.ch().name}${Arena.pend.length ? `帶著${Arena.pend.map(a => a.name).join('、')}` : ''}在客棧前院擺開架勢，看熱鬧的街坊圍了一圈。`);
      Explore.startBattle({ id: key, L: d.L });
    },
    // 無頭模擬：list 是出戰的人（沒有少掌櫃也可以）；人數會補到／裁到對手的人數。opts.tactic 可指定戰法
    sim(m, list, opts = {}) {
      const h = Explore.headless, t0 = G.tactic;
      Explore.headless = true;
      Arena.m = m; Arena.onDone = null;
      if (opts.tactic) G.tactic = opts.tactic;
      const n = Arena.size(m);
      let party = [...new Set((list || []).filter(id => G.companions[id]))];
      if (!opts.exact) { if (!party.includes('player') && party.length < n) party.unshift('player'); for (const id of Arena.pool()) if (party.length < n && !party.includes(id)) party.push(id); }
      party = party.slice(0, n);
      try { Arena.setup(party); }
      finally { Explore.headless = h; G.tactic = t0; }
      return G.duelResults[m] === 'win';
    },

    line(id, ev) {
      if (/^ar_\d+_\d+$/.test(String(id))) return null;
      return A0.line.call(Arena, id, ev);
    },
    end(won) {
      const r = Explore.run;
      const live = r && r.arena && !r.over;
      const hadRival = live && (Arena.pend0 || []).some(a => a.spec && a.spec.rival);
      const out = A0.end.apply(this, arguments);
      if (live && hadRival) {
        G.arenaRival = G.arenaRival || { met: 0, won: 0 };
        G.arenaRival.met++;
        if (won) {
          const first = !(typeof Gear !== 'undefined' && Gear.owned && Gear.owned('hanyi') > 0);
          if (first && typeof Gear !== 'undefined' && Gear.give) Gear.give('trinket', 'hanyi', true); else G.money += 600;
          G.arenaRival.won++;
          Arena.rivalScene = first ? 'win' : 'again';
        } else Arena.rivalScene = 'lose';
        if (Explore.headless) Arena.rivalScene = null;
      }
      return out;
    },
    cleanup() {
      for (const k of Arena.keys || []) delete ENEMIES[k];
      Arena.keys = []; Arena.pend = null; Arena.pend0 = null; Arena.cur = null;
      return A0.cleanup.apply(this, arguments);
    },
    finish() {
      const sc = Arena.rivalScene; Arena.rivalScene = null;
      if (sc && typeof UI !== 'undefined' && UI.dialog) {
        const self = this;
        return UI.dialog(ARENA_RIVAL[sc].map(l => [...l]), () => {
          if (sc === 'win' && typeof Fanfare !== 'undefined') Fanfare.show({ kind: 'gear', title: '得到飾品', name: '寒衣刀穗', sub: '稀世・比武勁敵的信物', desc: TRINKETS && TRINKETS.hanyi ? TRINKETS.hanyi.desc : '', icon: '◈' });
          A0.finish.call(self);
        });
      }
      return A0.finish.apply(this, arguments);
    },

    // ---------- 同伴的行動 ----------
    addAct(a) {
      const r = Explore.run, b = r.battle, fx = a.afx || {};
      b.actor = null;
      if (a.stun) { a.stun = false; const cut = fx.opener && !a.opened; if (cut) a.opened = true; Explore.log(cut ? `${a.name}被定住了，蓄了半天的刀勢就這麼散了！` : `${a.name}被定住了，動彈不得！`, 'good'); return; }
      if (fx.heal) {
        a.cd = (a.cd || 0) - 1;
        const hurt = [b, ...Explore.liveAdds(b)].filter(x => x.hp > 0 && x.hp < x.hpMax * 0.85).sort((x, y) => x.hp / x.hpMax - y.hp / y.hpMax)[0];
        if (a.cd <= 0 && hurt) {
          const n = Math.min(hurt.hpMax - hurt.hp, Math.round(hurt.hpMax * fx.heal));
          hurt.hp += n; a.cd = 2;
          if (hurt === b) Explore.floatEnemy('+' + n, '#60ff80');
          Explore.emit('heal', { foe: true });
          Explore.log(`${a.name}替${hurt.name}倒了一口酒，${hurt.name}的生命回復 ${n}！`, 'boss');
          return;
        }
      }
      if (fx.drum && (b.drums || 0) < ARENA_DRUM_CAP) {
        b.drums = (b.drums || 0) + 1;
        for (const x of [b, ...b.adds]) x.atk *= 1 + fx.drum;
        Explore.emit('buff', { foe: true });
        Explore.log(`${a.name}擂起戰鼓，對面出手又重了一些。（第 ${b.drums} 通鼓）`, 'boss');
        return;
      }
      if (fx.fan && b.round % 2 === 0) {
        b.rage = (b.rage || 0) + 1;
        Explore.log(`${a.name}在旁邊搧風點火，${b.name}的火氣更大了！（攻擊 +${b.rage * 12}%）`, 'boss');
        return;
      }
      const open = fx.opener && !a.opened;
      a.opened = true;
      const dmg = Math.max(1, Math.round(Explore.mitigate(a.atk * (open ? fx.opener : 1) * U.rand(0.85, 1.15) - Explore.pdef() * 0.6, b, a.tags)));
      // 噬氣的人專挑出招最勤的下手
      const up = typeof HP42 !== 'undefined' && r.hp ? HP42.alive(r) : r.party;   // v42c：只打還站著的人
      const cast = b.arCast || {}, top = fx.seal ? [...up].sort((x, y) => (cast[y] || 0) - (cast[x] || 0))[0] : null;
      const target = top && cast[top] ? top : U.pick(up.length ? up : r.party);
      Explore.emit('enemyAtk', { add: true, heavy: !!open });
      if (Explore.dodged(target, !!open)) { a.lunge = 0.3; Explore.log(`${a.name}${open ? '拔刀出鞘' : '攻了上來'}，被${State.name(target)}側身閃開了！`, 'good'); return; }
      r.pool -= dmg;
      Explore.impact({ foe: true, heavy: !!open, dmg });
      Explore.float(target, '-' + dmg, '#ff7050');
      Explore.anim.hurt = { id: target, t: 0.3 };
      a.lunge = 0.3;
      Explore.wardFlash(target, a.tags);
      let note = b.guard ? `（${b.guardName || '護體'}擋下大半）` : Object.keys(b.defend).length ? '（防禦減傷）' : '';
      if (fx.seal && Explore.qiAdd) {
        const q = -Explore.qiAdd(target, -Math.round(Explore.qiMax(target, r) * fx.seal), r);
        if (q > 0) { note += `，${State.name(target)}的真氣被抽走 ${q}`; Explore.emit('qiOut', { id: target }); }
      }
      Explore.log(`${a.name}${open ? '拔刀出鞘，刀光一閃' : '攻了上來'}，${State.name(target)}生命 -${dmg}${note}。`, 'hurt');
    },
  });

  // ---------- 掛到戰鬥引擎上 ----------
  // 開場：把同伴放上擂台（startBattle 在排出手順序之前會呼叫 passiveAuras）
  const pa0 = Explore.passiveAuras;
  Explore.passiveAuras = function (b) {
    const r = Explore.run;
    if (r && r.arena && b && Arena.pend) {
      b.adds = Arena.pend; Arena.pend0 = Arena.pend; Arena.pend = null;
      for (const a of b.adds) { Explore.log(`【${a.spec.title}・${a.name}】${Arena.fxText(a.spec)}。`, 'boss'); if (a.spec.enter && !b._ent) Explore.log(a.spec.enter, 'talk'); if ((a.spec.n || 1) > 1) b._ent = true; }
      if (b.adds.length) Explore.log(G.tactic === 'assault' ? '戰法是「猛攻」，大家不理旁人，直接打主將。' : '大家先收拾主將身邊的人。', 'dim');
    }
    return pa0.apply(this, arguments);
  };
  // 這一下是誰、用什麼打的（給閃避、硬皮判斷）
  const md0 = Explore.memberDo;
  Explore.memberDo = function (id, plan) { Arena.cur = { id, plan }; const r = Explore.run, b = r && r.arena && r.battle; if (b && plan && plan.kind === 'skill') { b.arCast = b.arCast || {}; b.arCast[id] = (b.arCast[id] || 0) + 1; } try { return md0.apply(this, arguments); } finally { Arena.cur = null; } };
  const phys = () => { const s = Arena.cur && Arena.cur.plan && Arena.cur.plan.kind === 'skill' ? Arena.cur.plan.skill : null; return { mag: !!(s && s.type === 'mag'), sure: !!(s && (s.sure || s.qi)), s }; };
  const ha0 = Explore.hitAdd;
  Explore.hitAdd = function (a, raw, crit, id, o = {}) {
    const r = Explore.run, fx = r && r.arena && a.afx;
    if (fx) {
      const c = phys();
      if (fx.evade && !c.mag && !c.sure) {
        const per = typeof Martial !== 'undefined' && Martial.eff999 ? (Martial.eff999(id).per || 0) : 0;
        const p = Math.max(0.08, fx.evade * (G.tactic === 'break' ? 0.4 : 1) - per / 999 * 0.45);
        if (Math.random() < p) {
          if (!Explore.headless) Explore.floaters.push({ x: Explore.addX(a) + U.rand(-4, 4), y: 112, text: '閃', color: '#c8a8ff', t: 0 });
          Explore.emit('dodge', { foe: true });
          Explore.anim.lunge = { id, t: 0.25 };
          Explore.log(`${a.name}身形一晃，${State.name(id)}這一下打空了！`, 'dim');
          return 0;
        }
      }
      if (c.s && c.s.aoe) raw *= ARENA_AOE_ADD;
      if (fx.hard && !c.mag && !o.broken) raw *= G.tactic === 'break' ? Math.min(1, fx.hard + 0.25) : fx.hard;
    }
    return ha0.call(this, a, raw, crit, id, o);
  };
  const he0 = Explore.hitEnemy;
  Explore.hitEnemy = function (raw, crit, id, o = {}) {
    const r = Explore.run, b = r && r.battle;
    if (r && r.arena && b && !o.counter) {
      const cv = Arena.cover(b);
      if (cv) raw *= 1 - cv;
      const s = Arena.cur && Arena.cur.plan && Arena.cur.plan.kind === 'skill' ? Arena.cur.plan.skill : null;
      if (s && s.aoe && Explore.liveAdds(b).length) raw *= ARENA_AOE_GUARD;
    }
    return he0.call(this, raw, crit, id, o);
  };
  const aa0 = Explore.addAttack;
  Explore.addAttack = function (a) { const r = Explore.run; if (r && r.arena && a && a.afx) return Arena.addAct(a); return aa0.apply(this, arguments); };
  const ad0 = Explore.addDown;
  Explore.addDown = function (a) {
    const r = Explore.run;
    if (!(r && r.arena)) return ad0.apply(this, arguments);
    a.dieT = 0.6;
    Explore.emit('ko', { add: true });
    Explore.lastFoes = r.battle;
    Explore.log(a.spec && a.spec.down ? a.spec.down : `${a.name}退下了擂台！`, 'good');
    const b = r.battle;
    if (b && !Explore.liveAdds(b).length) Explore.log(`${b.name}身邊已經沒有幫手了。（受到的傷害 +${Math.round((EX_MINION.alone - 1) * 100)}%）`, 'boss');
  };
  // 出手順序：「絕對先手」的對手排在最前面（只輸給我方戴著先手飾品的人）
  if (Explore.buildOrder) {
    const bo0 = Explore.buildOrder;
    Explore.buildOrder = function (b, r = Explore.run) {
      const L = bo0.apply(this, arguments);
      if (!r || !r.arena) return L;
      const fast = L.filter(u => u.x && u.x.afx && u.x.afx.first), rest = L.filter(u => !fast.includes(u));
      if (!fast.length) return L;
      let i = 0; while (i < rest.length && rest[i].id && rest[i].pin === 'first') i++;
      rest.splice(i, 0, ...fast);
      return rest;
    };
  }
  // 畫面：同伴是人，用角色圖（面向左）
  const da0 = Explore.drawAdds;
  Explore.drawAdds = function (g, b, en, t) {
    const r = Explore.run;
    if (!(r && r.arena)) return da0.apply(this, arguments);
    const list = b ? b.adds : (Explore.lastFoes && Explore.lastFoes.adds ? Explore.lastFoes.adds.filter(a => a.dieT > 0) : []);
    if (!list || !list.length || typeof getCharSprite !== 'function') return;
    for (const a of list) {
      if (a.hp <= 0 && !(a.dieT > 0)) continue;
      const d = a.d; if (!d || !d.look) continue;
      const w = 24, hh = 36, cx = Explore.addX(a);
      let x = cx - w / 2; const y = 166 - hh;
      x += Math.round((Explore.anim.enemyIn || 0) * 80);
      if (a.lunge) x -= Math.round(Math.sin((1 - a.lunge / 0.3) * Math.PI) * 18);
      if (a.hit) x += Math.round(Math.sin(a.hit * 40) * 2);
      g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(cx - 8, 164, 16, 3);
      g.save();
      g.globalAlpha = a.hp <= 0 ? Math.max(0, a.dieT / 0.6) : (a.hit && Math.floor(t * 30) % 2 ? 0.4 : d.mirror && !Explore.mirror(a) ? 0.6 : 1);
      if (d.mirror) g.globalAlpha *= 0.8 + 0.15 * Math.sin(t * 5 + (a.slot || 0));
      g.translate(Math.round(x) + w, y); g.scale(-1, 1);
      g.drawImage(getCharSprite(d.look).idle, 0, 0, 12, 18, 0, 0, w, hh);
      g.restore();
      if (b && a.hp > 0) {
        const bw = 26, bx = Math.round(cx - bw / 2), by = y - 6;
        g.fillStyle = '#1a1010'; g.fillRect(bx - 1, by - 1, bw + 2, 4);
        g.fillStyle = '#4a1a1a'; g.fillRect(bx, by, bw, 2);
        g.fillStyle = '#e08050'; g.fillRect(bx, by, Math.round(bw * a.hp / a.hpMax), 2);
        if (a.stun) { g.fillStyle = '#ffe060'; g.fillRect(cx - 1, by - 5, 3, 3); }
        if (Explore.target(b) === a) { g.fillStyle = '#ffe060'; g.fillRect(cx - 2, by - 5 + Math.round(Math.sin(t * 6)), 5, 2); }
      }
    }
  };
})();

// ---------- 介面：裝備、配招視窗關掉後回到賽前畫面 ----------
if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI === 'undefined' || typeof Arena === 'undefined') return;
  const c0 = UI.closeModal;
  UI.closeModal = function () {
    const out = c0.apply(this, arguments);
    if (Arena.picking && Arena.sub) { Arena.sub = false; Arena.pickUI(); }
    return out;
  };
  // 換了裝備、配招之後，視窗會自己重畫——這時還在子視窗裡
  const m0 = UI.modal;
  UI.modal = function (html) {
    const out = m0.apply(this, arguments);
    if (Arena.picking && typeof html === 'string' && html.indexOf('arena-pick') < 0) Arena.sub = true;
    return out;
  };
});
