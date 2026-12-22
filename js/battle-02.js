// 戰鬥第 2 包：原本的 4 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v25arena、v25balance、v26core、v27tune

;
// ===== [v25arena.js] 多人比武：對手同伴、選人與出招 =====
// ============================================================
//  v25：多人比武踢館
//  ・對手 1～3 人（隨月份、周目增加），我方要派出一樣多的人（少掌櫃不一定要上場）
//  ・主將沿用原本的招式特性；同伴各有各的本事（ARENA_FX），每一場都得換人、換兵器飾品、換戰法
//  ・對面全部打倒才算贏（v78ko.js；以前是主將認輸就算贏）；「猛攻」先打主將，其他戰法先打同伴（血最少的先打）
//  ・二周目起，四月的醉武公會帶著師姪「厲寒衣」上門（新的比武勁敵，不加入；接得住她的刀，就留下刀穗）
//  （載入順序：… v25saga → v25arena → v25balance …；包裝 arena.js 的 Arena 與 explore.js 的幾個函式）
// ============================================================

// ---------- 強度參數（balance 重新校準時只改這一段） ----------
// 月份 → 那個月玩家主力大概的等級 [一周目, 二周目, 三周目起]（Duel31.baseLv 用來判斷客棧領先還是落後）
// 2026-12-22 作者決定：對手實際的等級改成客棧前三名平均 +2（inn-02 的 Duel31.foeLv），不再照這張表
// 2026-12-22：以前是一張一周目的表加上固定的差（44/50/56/60/64，二周目 +32、三周目 +46），一周目九、十月和二、三周目的對手比玩家低十到三十級，改成照進度一輪一輪寫
const ARENA_LV = { 4: [44, 94, 106], 5: [50, 97, 108], 7: [60, 100, 110], 9: [76, 103, 112], 10: [84, 105, 114] };
function ARENA_BASE_LV(m, c, d) { const L = ARENA_LV[m]; return L ? L[Math.max(1, Math.min(3, c || 1)) - 1] : d; }
// 上場人數不同時，主將的血量、力道（一對一時體力池只有一個人）；php／patk 是同伴的血量、力道
const ARENA_SIZE = { 1: { hp: 0.8, atk: 0.42, php: 1, patk: 0.7 }, 2: { hp: 0.62, atk: 0.74, php: 0.75, patk: 0.87 }, 3: { hp: 0.6, atk: 1, php: 1.1, patk: 1 } };
// 每一場的總調整：hp 主將血量｜atk 全隊力道｜php 同伴血量（預設 1）；c2、c3 可以另外指定二、三周目的數值
// v75（docs/v75-比武測試報告.md）：一周目七、九、十月加難（生命、力道 ×1.15／×1.6／×1.45）；
//   二周目四月力道 1.42→1.32，七、九、十月加難（×1.05／×1.2／×1.1），五月不動（再難最好的隊伍就不到八成）
// 2026-12-21 作者決定（docs/完整戰鬥平衡報告-2026-12-20.md 第五節）：十格生命、攻擊一起乘，三份存檔平均勝率調到 60～80%
//   一周目第 4、9、10 場 ×1.11、×0.96、×1.44；二周目第 4、7、10 場 ×0.96、×1.29、×1.06；三周目第 4、7、9、10 場 ×1.53、×1.53、×1.32、×1.55
// 2026-12-22 作者重訂：建議等級三到六成、高 5 級五到八成、高 10 級七到九成五，照新的 ARENA_LV 全部重調（docs/戰鬥平衡與戰力排名-2026-12-22.md）
// v188（作者 2026-12-22）：防禦改成按比例減傷以後，只重調攻擊（docs/防禦按比例減傷-2026-12-22.md）
// 2026-12-23 作者要求全部重新平衡：對手等級改成客棧前三名平均 +2，建議等級四到七成（藥 3～5），生命、攻擊全部重量（docs/戰鬥全面重新平衡-2026-12-23.md）。高出對手的等級另外乘 OVER117.ar
const ARENA_TUNE = {
  4: { hp: 0.752, atk: 2.159, c2: { hp: 2.417, atk: 1.258 }, c3: { hp: 3.574, atk: 1.262 } },
  5: { hp: 2.765, atk: 0.965, c2: { hp: 3.849, atk: 0.792 }, c3: { hp: 6.856, atk: 1.223 } },
  7: { hp: 0.966, atk: 1.798, php: 0.45, c2: { hp: 1.032, atk: 1.957, php: 1 }, c3: { hp: 1.232, atk: 2.392, php: 1 } },
  9: { hp: 2.283, atk: 0.951, c2: { hp: 2.822, atk: 1.078 }, c3: { hp: 5.096, atk: 1.277 } },
  10: { hp: 1.989, atk: 1.204, c2: { hp: 2.76, atk: 1.074 }, c3: { hp: 4.07, atk: 1.185 } },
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
  if (typeof Gear !== 'undefined' && Gear.pick) { const p0 = Layers.below('Gear.pick', 'v25arena', Gear); Layers.add('Gear.pick', 'v25arena', function () { let t = null; for (let i = 0; i < 12; i++) { t = p0.apply(this, arguments); if (!t || !TRINKETS[t] || !TRINKETS[t].arenaOnly) break; } return t && TRINKETS[t] && TRINKETS[t].arenaOnly ? null : t; }, Gear); }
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
  const A0 = { def: Arena.def, finish: Arena.finish, cleanup: Arena.cleanup, line: Arena.line };
  // Arena.end 走分層表：下面 Object.assign 裡的 _end25 就是這一層的內容
  const end0 = Layers.below('Arena.end', 'v25arena', Arena);
  Layers.add('Arena.end', 'v25arena', function () { return Arena._end25.apply(this, arguments); }, Arena);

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
    lv(m = Arena.m) { const f = CHALLENGERS[m - 1].fight; return ARENA_BASE_LV(m, cyc(), f.L); },
    // 這一場的總調整：ARENA_TUNE[m]，可以用 c2／c3 另外指定二、三周目的數值
    tune(m = Arena.m) { const T = ARENA_TUNE[m] || {}, c = Math.min(3, cyc()); const o = Object.assign({ hp: 1, atk: 1 }, T, c >= 3 ? (T.c3 || T.c2) : c === 2 ? T.c2 : null), v = Arena.over;   // over：出戰的人比對手高幾級時的 [生命, 攻擊]（battle-11 OVER117.ar，setup 算好）
      if (v) { o.hp *= v[0]; o.php = (o.php || 1) * v[0]; o.atk *= v[1]; } return o; },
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
      Arena.fielded = party.length; Arena.over = OVER117.arK(party, Arena.lv(m));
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
      Arena.pend = Arena.partners(m).slice(0, Math.max(0, party.length - 1)).map((p, i) => Arena.mkPartner(m, p, i, party)); Arena.over = null;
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
    _end25(won) {
      const r = Explore.run;
      const live = r && r.arena && !r.over;
      const hadRival = live && (Arena.pend0 || []).some(a => a.spec && a.spec.rival);
      const out = end0.apply(this, arguments);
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
      // 噬氣的人專挑出招最勤的下手
      const up = typeof HP42 !== 'undefined' && r.hp ? HP42.alive(r) : r.party;   // v42c：只打還站著的人
      const cast = b.arCast || {}, top = fx.seal ? [...up].sort((x, y) => (cast[y] || 0) - (cast[x] || 0))[0] : null;
      const target = top && cast[top] ? top : U.pick(up.length ? up : r.party);
      // v188：先挑好打誰，再算減傷（防禦、防具的屬性都看挨打的那個人）
      const el = Res79.el(a), inc0 = EL56.inc;
      EL56.inc = el === 'wu' ? null : { el, t: target, x: a };
      let dmg;
      try { dmg = Explore.hurtOf(target, a.atk * (open ? fx.opener : 1) * U.rand(0.85, 1.15) - Explore.pdef() * 0.6, b, a.tags); } finally { EL56.inc = inc0; }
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
  const pa0 = Layers.below('Explore.passiveAuras', 'v25arena', Explore);
  Layers.add('Explore.passiveAuras', 'v25arena', function (b) {
    const r = Explore.run;
    if (r && r.arena && b && Arena.pend) {
      b.adds = Arena.pend; Arena.pend0 = Arena.pend; Arena.pend = null;
      for (const a of b.adds) { Explore.log(`【${a.spec.title}・${a.name}】${Arena.fxText(a.spec)}。`, 'boss'); if (a.spec.enter && !b._ent) Explore.log(a.spec.enter, 'talk'); if ((a.spec.n || 1) > 1) b._ent = true; }
      if (b.adds.length) Explore.log(G.tactic === 'assault' ? '戰法是「猛攻」，大家不理旁人，直接打主將。' : '大家先收拾主將身邊的人。', 'dim');
    }
    return pa0.apply(this, arguments);
  }, Explore);
  // 這一下是誰、用什麼打的（給閃避、硬皮判斷）
  const md0 = Layers.below('Explore.memberDo', 'v25arena', Explore);
  Layers.add('Explore.memberDo', 'v25arena', function (id, plan) { Arena.cur = { id, plan }; const r = Explore.run, b = r && r.arena && r.battle; if (b && plan && plan.kind === 'skill') { b.arCast = b.arCast || {}; b.arCast[id] = (b.arCast[id] || 0) + 1; } try { return md0.apply(this, arguments); } finally { Arena.cur = null; } }, Explore);
  const phys = () => { const s = Arena.cur && Arena.cur.plan && Arena.cur.plan.kind === 'skill' ? Arena.cur.plan.skill : null; return { mag: !!(s && s.type === 'mag'), sure: !!(s && (s.sure || s.qi)), s }; };
  const ha0 = Layers.below('Explore.hitAdd', 'v25arena', Explore);
  Layers.add('Explore.hitAdd', 'v25arena', function (a, raw, crit, id, o = {}) {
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
  }, Explore);
  const he0 = Layers.below('Explore.hitEnemy', 'v25arena', Explore);
  Layers.add('Explore.hitEnemy', 'v25arena', function (raw, crit, id, o = {}) {
    const r = Explore.run, b = r && r.battle;
    if (r && r.arena && b && !o.counter) {
      const cv = Arena.cover(b);
      if (cv) raw *= 1 - cv;
      const s = Arena.cur && Arena.cur.plan && Arena.cur.plan.kind === 'skill' ? Arena.cur.plan.skill : null;
      if (s && s.aoe && Explore.liveAdds(b).length) raw *= ARENA_AOE_GUARD;
    }
    return he0.call(this, raw, crit, id, o);
  }, Explore);
  const aa0 = Layers.below('Explore.addAttack', 'v25arena', Explore);
  Layers.add('Explore.addAttack', 'v25arena', function (a) { const r = Explore.run; if (r && r.arena && a && a.afx) return Arena.addAct(a); return aa0.apply(this, arguments); }, Explore);
  const ad0 = Layers.below('Explore.addDown', 'v25arena', Explore);
  Layers.add('Explore.addDown', 'v25arena', function (a) {
    const r = Explore.run;
    if (!(r && r.arena)) return ad0.apply(this, arguments);
    a.dieT = EX_DIE_FADE;
    Explore.emit('ko', { add: true });
    Explore.lastFoes = r.battle;
    Explore.log(a.spec && a.spec.down ? a.spec.down : `${a.name}退下了擂台！`, 'good');
    const b = r.battle;
    if (b && !Explore.liveAdds(b).length) Explore.log(`${b.name}身邊已經沒有幫手了。（受到的傷害 +${Math.round((EX_MINION.alone - 1) * 100)}%）`, 'boss');
  }, Explore);
  // 出手順序：「絕對先手」的對手排在最前面（只輸給我方戴著先手飾品的人）
  if (Explore.buildOrder) {
    const bo0 = Layers.below('Explore.buildOrder', 'v25arena', Explore);
    Layers.add('Explore.buildOrder', 'v25arena', function (b, r = Explore.run) {
      const L = bo0.apply(this, arguments);
      if (!r || !r.arena) return L;
      const fast = L.filter(u => u.x && u.x.afx && u.x.afx.first), rest = L.filter(u => !fast.includes(u));
      if (!fast.length) return L;
      let i = 0; while (i < rest.length && rest[i].id && rest[i].pin === 'first') i++;
      rest.splice(i, 0, ...fast);
      return rest;
    }, Explore);
  }
  // 畫面：同伴是人，用角色圖（面向左）
  const da0 = Layers.below('Explore.drawAdds', 'v25arena', Explore);
  Layers.add('Explore.drawAdds', 'v25arena', function (g, b, en, t) {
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
      g.globalAlpha = a.hp <= 0 ? Math.max(0, a.dieT / EX_DIE_FADE) : (a.hit && Math.floor(t * 30) % 2 ? 0.4 : d.mirror && !Explore.mirror(a) ? 0.6 : 1);
      if (d.mirror) g.globalAlpha *= 0.8 + 0.15 * Math.sin(t * 5 + (a.slot || 0));
      g.translate(Math.round(x) + w, y); g.scale(-1, 1);
      Move191.foe(g, a, d, 2, false, false);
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
  }, Explore);
})();

// ---------- 介面：裝備、配招視窗關掉後回到賽前畫面 ----------
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined' || typeof Arena === 'undefined') return;
  const c0 = Layers.below('UI.closeModal', 'v25arena', UI);
  Layers.add('UI.closeModal', 'v25arena', function () {
    const out = c0.apply(this, arguments);
    if (Arena.picking && Arena.sub) { Arena.sub = false; Arena.pickUI(); }
    return out;
  }, UI);
  // 換了裝備、配招之後，視窗會自己重畫——這時還在子視窗裡
  const m0 = Layers.below('UI.modal', 'v25arena', UI);
  Layers.add('UI.modal', 'v25arena', function (html) {
    const out = m0.apply(this, arguments);
    if (Arena.picking && typeof html === 'string' && html.indexOf('arena-pick') < 0) Arena.sub = true;
    return out;
  }, UI);
});

;
// ===== [v25balance.js] 越級懲罰、經驗遞減、法寶首殺獎勵 =====
// ============================================================
//  v25：法寶、夜歸體力、升級與戰鬥難度的重新平衡
//  ・法寶（G.fabao）：三件，各由一隻頭目第一次倒下時取得，會帶到下一輪
//      續更香爐（熔岩石魔，量測中位數第 57 天）：每晚行動點 +1
//      忘言茶盞（殭屍王，八月才進得去；量測中位數第 72 天）：夜裡說話（閒聊、請客、切磋、和住客／來客交談）不耗時間，行動點照扣
//      踏月歸雲履（玄溟巨鰲，二周目；古玩童那裡也換得到）：夜探歸來，隔天早上仍回復七成體力
//  ・夜探歸來的人，隔天早上只回復整晚休息的 1/3（原本完全不回復）
//  ・平衡（數值都集中在 BAL，量測腳本在 scratchpad/v25/bal）：
//      一般妖物與頭目變強、等級比隊伍高的敵人更痛更耐打、真氣回得慢
//      去太低的樓層打妖物經驗遞減（夜探與白天的冒險隊都算；2026-12-23 改嚴，見 BAL.decay）
//      v160（作者 2026-12-20）：比隊伍平均等級高的人另外少拿經驗，高 1 級少一成、高 10 級以上少九成（BAL.hi、Balance.hiK；夜探在 explore.js 的 giveExp）
//      深入下一層的等級門檻：建議等級 − 10 → − 8（LV_STEP 在 state.js）
//  （載入順序：… → v25arena → v25balance → v25art → bgm → synth → v25sfx → ui → main）
// ============================================================

const BAL = {
  mob: { hp: 1.15, atk: 1.25 },            // 一般妖物（含同夥、頭目的小兵）：相對 v24 的倍率
  boss: { hp: 1.2, atk: 1.2 },             // 頭目本體
  gap: { from: 2, atk: 0.04, hp: 0.02, max: 16 },   // 敵人等級比隊伍平均高超過 from 級：每多一級 攻擊 +4%、體力 +2%（超過等級上限的部分不算）
  need: { lo: 0.7, hi: 0.8, at: 80 },       // 升級所需經驗的倍率：低等 ×lo → at 級以上 ×hi（頭目變強、經驗會遞減，所以每一級要的經驗反而少一點）
  step: null,                               // 深入下一層的等級門檻（null＝用 state.js 的 LV_STEP）
  decay: { from: 5, per: 0.12, min: 0.05 }, // 隊伍平均等級比妖物高超過 from 級：每多一級 經驗 −12%，最低半成（作者 2026-12-23 改嚴；以前是 8 級、−9%、一成）。夜探比的是妖物等級和這一層建議等級裡高的那個
  hi: { lo: 0.1, hi: 0.9, at: 10 },         // v160（作者 2026-12-20）：比隊伍平均高 1 級少拿一成經驗，越高少越多，高 at 級以上少九成（夜探和白天的冒險隊都算）
  qi: { attack: 0.03, tick: 0.05 },         // 真氣：普攻回 3%（原 4%）、每次探索行動回 5%（原 10%）
  rest: { back: 1 / 3, relic: 0.7 },        // 夜歸隔天早上的體力回復比例
};

// 量測用：globalThis.__BAL 可以覆寫上面的數值（遊戲裡不會有）
if (typeof globalThis !== 'undefined' && globalThis.__BAL) for (const k in globalThis.__BAL) { if (BAL[k] && typeof BAL[k] === 'object' && typeof globalThis.__BAL[k] === 'object') Object.assign(BAL[k], globalThis.__BAL[k]); else BAL[k] = globalThis.__BAL[k]; }
BAL.expNeed = (lv) => BAL.need.lo + (BAL.need.hi - BAL.need.lo) * Math.min(1, lv / BAL.need.at);

// ---------- 套用數值 ----------
(function () {
  if (typeof EX_NORMAL !== 'undefined' && !EX_NORMAL._v25) { EX_NORMAL.hp *= BAL.mob.hp; EX_NORMAL.atk *= BAL.mob.atk; EX_NORMAL._v25 = true; }
  if (typeof EX_BOSS !== 'undefined' && !EX_BOSS._v25) { EX_BOSS.hp *= BAL.boss.hp; EX_BOSS.atk *= BAL.boss.atk; EX_BOSS._v25 = true; }
  if (typeof EX_MINION !== 'undefined' && !EX_MINION._v25) { EX_MINION.hp /= BAL.mob.hp; EX_MINION.atk /= BAL.mob.atk * 0.9; EX_MINION._v25 = true; }   // 頭目的小兵不跟著一般妖物暴漲（只略強一點）
  if (typeof QI_REGEN !== 'undefined') Object.assign(QI_REGEN, BAL.qi);
})();

const Balance = {
  ctxL: null,          // 目前這筆經驗來自幾級的妖物（null＝不遞減）
  decay(diff) { const D = BAL.decay; return diff <= D.from ? 1 : Math.max(D.min, 1 - (diff - D.from) * D.per); },
  // v160：等級 lv 的人在平均 avg 的隊伍裡拿幾成經驗（高不到 1 級照拿；高 1 級拿九成，高 10 級以上拿一成，中間照比例）
  hiK(lv, avg) {
    const H = BAL.hi, d = (lv || 1) - (avg || 0);
    if (!(d >= 1)) return 1;
    return Math.round((1 - (H.lo + (H.hi - H.lo) * (Math.min(d, H.at) - 1) / (H.at - 1))) * 100) / 100;
  },
  // 敵人等級高過隊伍：更痛、更耐打
  tune(b) {
    const r = typeof Explore !== 'undefined' && Explore.run;
    if (!b || !r || r.arena || b._v25tuned) return;
    b._v25tuned = true;
    const avg = Explore.avgLv(r), Gp = BAL.gap, cap = State.maxLv ? State.maxLv() : 99;
    // 等級高過上限的頭目（練滿也追不上）：不吃頭目倍率，維持 v24 的強度
    if (b.boss && (b.L || 0) > cap && !b._v25soft) { b._v25soft = true; b.atk /= BAL.boss.atk; b.hp = Math.round(b.hp / BAL.boss.hp); b.hpMax = Math.round(b.hpMax / BAL.boss.hp); }
    for (const x of [b, ...(b.adds || [])]) {
      const g = Math.min(Gp.max, Math.min(x.L || b.L || 1, cap) - avg - Gp.from);   // 超過等級上限的部分不算（練滿了就不再吃虧）
      if (g <= 0) continue;
      x.atk *= 1 + Gp.atk * g;
      const k = 1 + Gp.hp * g; x.hp = Math.round(x.hp * k); x.hpMax = Math.round(x.hpMax * k);
      x.over = g;
    }
    if (b.over && !Explore.headless) Explore.log(`${b.name}的等級遠在你們平均之上，這會是一場硬戰。`, 'bad');
  },
};

(function () {
  // 升級所需經驗
  const ln0 = Layers.below('State.lvNeed', 'v25balance', State);
  Layers.add('State.lvNeed', 'v25balance', function (lv) { return Math.max(4, Math.round(ln0.call(State, lv) * BAL.expNeed(lv))); }, State);

  if (typeof Explore !== 'undefined') {
    // 開打前：依等級差調整敵人
    const pa0 = Layers.below('Explore.passiveAuras', 'v25balance', Explore);
    Layers.add('Explore.passiveAuras', 'v25balance', function (b) { Balance.tune(b); return pa0 ? pa0.apply(this, arguments) : undefined; }, Explore);
    // 打贏的經驗：依等級差遞減
    const w0 = Layers.below('Explore.win', 'v25balance', Explore);
    Layers.add('Explore.win', 'v25balance', function () {
      const r = Explore.run, b = r && r.battle;
      Balance.ctxL = b && !r.arena ? b.L : null;
      try { return w0.apply(this, arguments); } finally { Balance.ctxL = null; }
    }, Explore);
    // 小兵、同夥、召喚出來的也一樣（看牠自己的等級）
    const ad0 = Layers.below('Explore.addDown', 'v25balance', Explore);
    if (ad0) Layers.add('Explore.addDown', 'v25balance', function (a) {
      const r = Explore.run;
      Balance.ctxL = a && r && !r.arena ? a.L : null;
      try { return ad0.apply(this, arguments); } finally { Balance.ctxL = null; }
    }, Explore);
    const ge0 = Layers.below('Explore.giveExp', 'v25balance', Explore);
    Layers.add('Explore.giveExp', 'v25balance', function (n, ids) {
      if (Balance.ctxL != null && Explore.run) {
        const L = Balance.ctxL; Balance.ctxL = null;   // 只算這一筆（擊倒的經驗），之後的首次抵達等照常
        // 同一層會混著低很多的妖物，遇到誰不是玩家選的，所以妖物比這一層的建議等級低時，照建議等級算（2026-12-23）
        const rn = Explore.run, fl = rn.area && !rn.area.town && (rn.area.floors || [])[rn.fi];
        const k = Balance.decay(Explore.avgLv() - Math.max(L, (fl && fl.lv) || 0));
        if (k < 1) {
          n = Math.max(1, n * k);
          const b = Explore.run.battle;   // 一場只提醒一次
          if (k <= 0.5 && !(b && b.weakLog25)) { Explore.log('這些妖物對你們來說太弱了，學不到什麼。', 'dim'); if (b) b.weakLog25 = true; }
        }
      }
      return ge0.call(this, n, ids);
    }, Explore);
  }
  // 白天的冒險隊：一樣遞減（依隊伍平均等級對樓層等級）
  if (typeof Delve !== 'undefined' && Delve.resolve) {
    const rs0 = Layers.below('Delve.resolve', 'v25balance', Delve);
    Layers.add('Delve.resolve', 'v25balance', function (t) {
      const A = DUNGEONS[t.area], f = A && A.floors[t.fi], ids = (t.ids || []).filter(id => G.companions[id]);
      const avg = ids.length ? ids.reduce((s, id) => s + State.lv(id), 0) / ids.length : 0;
      Balance.dv = f && ids.length ? Balance.decay(avg - f.lv) : null;
      Balance.dvAvg = f && ids.length ? avg : null;   // v160：比隊伍平均高的人少拿
      try { return rs0.apply(this, arguments); } finally { Balance.dv = null; Balance.dvAvg = null; }
    }, Delve);
    const gx0 = Layers.below('State.gainExp', 'v25balance', State);
    Layers.add('State.gainExp', 'v25balance', function (id, n) {
      if (Balance.dv != null && n > 0) {
        const k = Balance.dv * (Balance.dvAvg != null ? Balance.hiK(State.lv(id), Balance.dvAvg) : 1);
        if (k < 1) n = Math.max(1, Math.round(n * k));
      }
      return gx0.call(this, id, n);
    }, State);
  }
})();

// ---------- 法寶 ----------
const FABAO = {
  xugeng:  { name: '續更香爐', icon: '爐', boss: 'lavagolem', effect: '每晚行動點 +1',
    desc: '熔岩石魔的心口處嵌著一只巴掌大的銅香爐，爐火被地火煨了不知幾百年。點上一炷，夜好像就長了一截。' },
  wangyan: { name: '忘言茶盞', icon: '盞', boss: 'zombieking', effect: '夜裡說話不耗時間（行動點照扣）',
    desc: '將軍墳裡陪葬的一只素瓷茶盞。兩人對坐喝茶，話說得再久，更漏也像停在原處。「得意而忘言」。' },
  guiyun:  { name: '踏月歸雲履', icon: '履', boss: 'guiao', legend: true, effect: '夜探歸來，隔天早上仍回復七成體力',
    desc: '玄溟巨鰲背甲上生出的一雙雲紋軟履。穿著它走夜路，像是踩在月光上，回到客棧時一點也不覺得累。' },
};
const Fabao = {
  st() { G.fabao = G.fabao || {}; return G.fabao; },
  has(k) { return !!(typeof G !== 'undefined' && G && G.fabao && G.fabao[k]); },
  list() { return Object.keys(FABAO).filter(k => Fabao.has(k)); },
  give(k, quiet) {
    const d = FABAO[k]; if (!d || Fabao.has(k)) return false;
    Fabao.st()[k] = (G.day || 0) + 1;
    if (k === 'xugeng' && typeof Game !== 'undefined' && Game.phase !== 'prep') G.nightAP = (G.nightAP || 0) + 1;   // 當晚就多一點
    if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('🏺', `得到法寶「${d.name}」：${d.effect}`);
    if (!quiet) {
      if (typeof Fanfare !== 'undefined') Fanfare.show({ kind: 'relic', title: d.legend ? '傳說珍寶' : '獲得法寶', name: d.name, sub: d.effect, desc: d.desc, icon: d.icon });
      else if (typeof UI !== 'undefined' && UI.toast) UI.toast(`獲得法寶「${d.name}」：${d.effect}`, 'good');
    }
    return true;
  },
  // 頭目已經打倒卻沒拿到（舊存檔、其他方式打倒）：補發
  sync(quiet) {
    if (typeof G === 'undefined' || !G || !G.dungeon) return;
    for (const k in FABAO) if (G.dungeon.bosses[FABAO[k].boss] && !Fabao.has(k)) Fabao.give(k, quiet);
  },
  apMax() { return NIGHT_AP + (Fabao.has('xugeng') ? 1 : 0); },
  talkMin() { return Fabao.has('wangyan') ? 0 : NIGHT_AP_MIN; },
  restBack() { return Fabao.has('guiyun') ? BAL.rest.relic : BAL.rest.back; },
  html() {
    const L = Fabao.list();
    return L.length ? L.map(k => `<div class="fb-row${FABAO[k].legend ? ' lg' : ''}"><span class="fb-ic">${FABAO[k].icon}</span><div><b>${FABAO[k].name}</b><em>${FABAO[k].effect}</em><small>${FABAO[k].desc}</small></div></div>`).join('') : '<p class="hint">還沒有法寶</p>';
  },
  modal() { if (typeof UI !== 'undefined') UI.modal(`<h2>🏺 法寶</h2><div class="fb-list">${Fabao.html()}</div><p class="hint">法寶會帶到下一輪。</p>`, [{ text: '關閉' }], { cls: 'fb-modal' }); },
};
State.apMax = function () { return Fabao.apMax(); };
// 深入下一層的等級門檻：建議等級 − LV_STEP，但不超過「等級上限 − 2」（滿級一定下得去最深處）
State.floorNeed = function (lv) { return Math.min(lv - (BAL.step != null ? BAL.step : LV_STEP), State.maxLv() - 2); };

(function () {
  // 每晚行動點
  const ds0 = Layers.below('State.dayStart', 'v25balance', State);
  Layers.add('State.dayStart', 'v25balance', function () {
    const out = ds0.apply(this, arguments);
    Fabao.sync(true);
    G.nightAP = Fabao.apMax();
    return out;
  }, State);
  // 夜歸的人隔天早上只回復一部分
  const ad0 = Layers.below('State.advanceDay', 'v25balance', State);
  Layers.add('State.advanceDay', 'v25balance', function () {
    const tired = (G.exploredTonight || []).filter(id => G.companions[id]);
    const notes = ad0.apply(this, arguments);
    const k = Fabao.restBack();
    for (const id of tired) State.restore(id, Math.round(18 * State.maxSta(id) / 100 * k));
    if (Array.isArray(notes)) for (let i = 0; i < notes.length; i++) if (/昨晚出門探索，今早還很疲倦/.test(notes[i])) notes[i] = notes[i].replace(/（沒有回復體力）/, Fabao.has('guiyun') ? `（${FABAO.guiyun.name}：仍回復了七成體力）` : '（只回復了平常的三分之一體力）');
    return notes;
  }, State);
  // 頭目第一次倒下
  if (typeof Explore !== 'undefined') {
    const w0 = Layers.below('Explore.win', 'v25balance#2', Explore);
    Layers.add('Explore.win', 'v25balance#2', function () {
      const r = Explore.run, b = r && r.battle, first = b && b.boss && !r.arena && !G.dungeon.bosses[b.id];
      const out = w0.apply(this, arguments);
      if (first && G.dungeon.bosses[b.id]) for (const k in FABAO) if (FABAO[k].boss === b.id && Fabao.give(k, Explore.headless)) { if (r.gain && r.gain.other) r.gain.other.push(`法寶「${FABAO[k].name}」`); Explore.log(`在${b.name}倒下的地方，你們找到了法寶「${FABAO[k].name}」。${FABAO[k].effect}！`, 'boss'); if (typeof Note127 !== 'undefined' && Note127.fabao) Note127.fabao(k); }
      return out;
    }, Explore);
  }
  // 周目繼承
  if (typeof Cycle !== 'undefined' && Cycle.recordClear && Cycle.apply) {
    Cycle.onRecord(function (r) {
      if (r && r.carry) { r.carry.fabao = Object.assign({}, G.fabao || {}); }
    }, 'v25balance.js');
    Cycle.onApply(function (g, rec) {
      if (g && rec && rec.carry && rec.carry.fabao) { g.fabao = {}; for (const k in rec.carry.fabao) if (FABAO[k]) g.fabao[k] = 1; g.nightAP = NIGHT_AP + (g.fabao.xugeng ? 1 : 0); }
    }, 'v25balance.js');
    if (typeof INHERIT !== 'undefined') { const it = INHERIT.find(o => o.id === 'items'); if (it && !/法寶/.test(it.desc)) it.desc += '；法寶（續更香爐等）也會帶走'; }
  }
  // 古玩童：二周目起也換得到踏月歸雲履
  if (typeof KID_GOODS !== 'undefined' && !KID_GOODS.guiyun) {
    KID_GOODS.guiyun = { name: () => `法寶「${FABAO.guiyun.name}」`, cost: 3200, stock: 1, cond: () => typeof Cycle !== 'undefined' && Cycle.ng() && !Fabao.has('guiyun'), give: () => { Fabao.give('guiyun'); } };
  }
})();

// ---------- 介面 ----------
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  // 說話不耗時間
  UI.spendAP = function () { G.nightAP = Math.max(0, G.nightAP - 1); State.spendNight(Fabao.talkMin()); };
  // 頂欄：法寶
  const rt0 = Layers.below('UI.renderTop', 'v25balance', UI);
  Layers.add('UI.renderTop', 'v25balance', function () {
    const out = rt0.apply(this, arguments);
    const tb = document.getElementById('topbar');
    if (tb && typeof G !== 'undefined' && G && Fabao.list().length && !tb.querySelector('.tb-fabao')) {
      const el = document.createElement('div');
      el.className = 'tb-item tb-fabao'; el.dataset.act = 'fabao';
      el.title = Fabao.list().map(k => `${FABAO[k].name}：${FABAO[k].effect}`).join('\n');
      const fl = Fabao.list(), more = fl.length - 2;   // v183：四件以上時手機只放兩件加「+幾」，狀態列才不會多擠出一排（css 的 v183ui）
      el.innerHTML = `<span class="fb-chip${more > 1 ? ' many' : ''}">${fl.map(k => `<i class="${FABAO[k].legend ? 'lg' : ''}">${FABAO[k].icon}</i>`).join('')}${more > 1 ? `<em>+${more}</em>` : ''}</span><small>法寶</small>`;
      const days = tb.querySelector('.days'); tb.insertBefore(el, days || null);
    }
    return out;
  }, UI);
  UI.onAct('fabao', function (a, ds, el, next) { if (a === 'fabao') { Fabao.modal(); return; } return next(); }, 'v25balance.js');
  // 客棧頁：法寶清單
  if (UI.tabInn) {
    const ti0 = Layers.below('UI.tabInn', 'v25balance', UI);
    Layers.add('UI.tabInn', 'v25balance', function () { const h = ti0.apply(this, arguments); const n = Fabao.list().length; return h + `<h3>法寶${n ? ` <small>${n} 件</small>` : ''}</h3><div class="fb-list">${Fabao.html()}</div>`; }, UI);
  }
  // 夜晚頁：夜歸提示
  if (UI.renderNight) {
    const rn0 = Layers.below('UI.renderNight', 'v25balance', UI);
    Layers.add('UI.renderNight', 'v25balance', function () {
      const out = rn0.apply(this, arguments);
      const p = document.getElementById('panel');
      if (p && Fabao.has('wangyan') && !p.querySelector('.fb-night')) { const h = p.querySelector('h2, .night-head, .ap'); if (h) { const s = document.createElement('small'); s.className = 'fb-night'; s.textContent = `${FABAO.wangyan.name}：說話不耗時間`; h.appendChild(s); } }
      return out;
    }, UI);
  }
});

;
// ===== [v26core.js] 境界上限、初始能力、成長速度、舊存檔菜系轉換 =====
// ============================================================
//  v26 核心：菜系改名的舊存檔轉換、境界（周目成長上限）、初始能力調低、成長放慢
//  ・菜系不再用現實地名：烈陽／赤霞／南溟／煙水／鼎嶽／蓬海／雲澤／蒼嶺／沙海（家常、仙膳不變）
//  ・境界：每一輪的上限照那一輪的滿級算（v165：一周目 Lv99、二周目 Lv110、三周目起 Lv120，見 battle-01 的 STAT_RULE）
//  ・初始能力：加入時的經營能力約為原本的八成五；每天顧店長的能力約少三成 —— 慢慢養，養滿要三輪
//    （戰鬥能力 v165 起只看等級，見 martial.js 的 State.cb）
// ============================================================
const CUISINE_OLD = { '川菜': '烈陽', '湘菜': '赤霞', '粵菜': '南溟', '淮揚': '煙水', '魯菜': '鼎嶽', '閩菜': '蓬海', '浙菜': '雲澤', '徽菜': '蒼嶺', '西域': '沙海' };
for (const k in CUISINE_OLD) if (!CUISINES[k]) Object.defineProperty(CUISINES, k, { value: CUISINES[CUISINE_OLD[k]], enumerable: false });   // 保險：舊名字查得到

// join：加入時經營能力最多到個人最大值的六成（v165 以前是「一周目七成五 × 八成」，數字照舊）
// start：另外指定加入時數值的人（內部刻度 0～100）。謝夫是最強的廚師，一加入廚藝就是全部夥伴第一（作者 2026-12-22：60 → 72）
const REALM = { names: ['', '凡境', '靈境', '仙境'], init: 0.85, join: 0.6, start: { xiefu: { cook: 72 } } };
const Realm = {
  cycle() { return Math.max(1, Math.min(3, typeof Cycle !== 'undefined' ? Cycle.n() : 1)); },
  k() { return Caps.lvK(Caps.lvTop()); },   // v165：這一輪練得到最大值的幾成（照等級曲線）
  name() { return REALM.names[Realm.cycle()]; },
  // 舊存檔：住客的家鄉菜系、其他存著菜系名字的地方
  fix(g) {
    if (!g) return;
    const f = (o) => { if (o && CUISINE_OLD[o.home]) o.home = CUISINE_OLD[o.home]; };
    (g.lodgers || []).forEach(f); (g.lodgerQueue || []).forEach(f);
    for (const id in (g.companions || {})) { const c = g.companions[id]; if (c.specExtra) c.specExtra = c.specExtra.map(x => CUISINE_OLD[x] || x); }
  },
};

(function () {
  // —— 初始能力調低（直接改資料，周目繼承取「上一輪練到的」與「初始」較高者，所以不影響繼承） ——
  for (const id in COMPANIONS) {
    const d = COMPANIONS[id]; if (!d.attr || d._v26) continue; d._v26 = true;
    for (const k in d.attr) { const lim = (STAT_CAP0[id] && STAT_CAP0[id][k] != null ? STAT_CAP0[id][k] / 10 : 100) * REALM.join; d.attr[k] = Math.round(Math.min(d.attr[k] * REALM.init, lim)); }
    Object.assign(d.attr, REALM.start[id]);
  }
  // —— 境界：Caps.of 回傳「這一輪練得到的上限」，Caps.full 是終極上限 ——
  const of0 = Layers.below('Caps.of', 'v26core', Caps);
  Caps.full = function (id, k) { return of0.call(Caps, id, k); };
  // v165：戰鬥六項＝這一輪滿級的等級那一段＋實戰 100＋魄；經營五項＝最大值 × 等級曲線（5 的倍數）
  Layers.add('Caps.of', 'v26core', function (id, k) {
    const L = Caps.lvTop();
    if (STAT_KEYS.indexOf(k) < 6) return Caps.lvPart(id, k, L) + STAT_RULE.battle + Caps.up(id, k);
    return Math.min(STAT_RULE.bmax, Math.round(of0.call(Caps, id, k) * Caps.lvK(L) / 5) * 5 + Caps.up(id, k));   // v192：加上心得最多到 bmax
  }, Caps);
  const ch0 = Layers.below('Caps.capHTML', 'v26core', Caps);
  Layers.add('Caps.capHTML', 'v26core', function (id) {
    const k = Realm.k();
    return ch0.call(this, id).replace('<small>', `<small class="realm-note">${k < 1 ? `這一輪是「${Realm.name()}」，等級最多 ${Caps.lvTop()}。` : '「仙境」：能力可以練到個人上限。'}`);
  }, Caps);
  // 前兩個月的料理踢館跟著調低一點（初始廚藝變低了）
  if (typeof DUEL_POWER !== 'undefined' && !DUEL_POWER._v26) { DUEL_POWER.m[1] *= 0.94; DUEL_POWER.m[2] *= 0.92; DUEL_POWER._v26 = true; }
  // 舊存檔
  const mg0 = Layers.below('State.migrate', 'v26core', State);
  Layers.add('State.migrate', 'v26core', function (g) { const out = mg0.apply(this, arguments); try { Realm.fix(g); } catch (e) { Dbg.err(e); } return out; }, State);
})();

;
// ===== [v27tune.js] 一周目妖物和樓層等級整條往下調 =====
// ============================================================
//  v27 難度：第一個頭目（熔岩石魔）大約第 30 天打得贏，其餘一周目的祕境與頭目跟著往前挪
//  做法：把一周目內容的等級整條壓低（越前面壓得越多），二、三周目的深層不動
// ============================================================
const TUNE27 = {
  // [原本的等級, 新的等級]，中間線性內插
  curve: [[1, 1], [58, 31], [63, 37], [78, 46], [84, 52], [94, 66], [109, 105], [120, 120]],
  map(L) {
    const c = TUNE27.curve;
    if (!(L > 1)) return L;
    if (L >= c[c.length - 1][0]) return L;
    for (let i = 1; i < c.length; i++) if (L <= c[i][0]) { const [a, b] = c[i - 1], [x, y] = c[i]; return Math.max(1, Math.round(b + (L - a) * (y - b) / (x - a))); }
    return L;
  },
};
(function () {
  for (const k in ENEMIES) { const e = ENEMIES[k]; if (e && e.L && !e.c3 && !e._L27) { e._L27 = e.L; e.L = TUNE27.map(e.L); } }
  for (const k in DUNGEONS) for (const f of (DUNGEONS[k].floors || [])) if (f.lv && !f.c3 && !f._lv27) {
    f._lv27 = f.lv; f.lv = TUNE27.map(f.lv);
    // 30m：樓層裡指定等級的怪（['id', 等級]）也跟著樓層挪，保持原本和樓層的差距
    f.enemies = (f.enemies || []).map(e => Array.isArray(e) ? [e[0], Math.max(1, f.lv + (e[1] - f._lv27))].concat(e.slice(2)) : e);
  }
})();
