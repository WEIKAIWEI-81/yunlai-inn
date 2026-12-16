// ============================================================
//  v112：妖物種族重新分類（2026-12-16，使用者需求 系統 11～13）
//  ・「鬼魅・精怪」拆成鬼魅（ghost：幽魂、魂魄、執念）和精怪（sprite：成精的鳥獸草木、山精水怪、器物成精）
//    「岩石・機關」拆成岩石（stone：石像、礦物）和機關（machine：偃甲、傀儡、齒輪）
//    舊的 spirit 不再出現在妖物身上；stone 留給岩石（石材掉落照舊看 stone，機關也一樣掉石材）
//  ・每一種妖物（一般、異種、頭目、二三周目、最終主線）的種族寫在 RACE112.TAG，載入時直接覆寫 ENEMIES／FINAL_ENEMIES 的 tags
//    （頭目也重新歸類：熔岩石魔只算岩石和火焰、隕星天狗是鬼魅、霜尾狐后是精怪、雷閣舊主是雷獸……）
//  ・技能的種族加成（SK112.VS，鍵是「夥伴代號|技能名」，整個 vs 換掉）：
//    種族拆開以後跟著改（玄塵只剋亡者和鬼魅、姜鐵兒對岩石 1.35 對機關 1.15……），
//    另外給戰力偏弱的戰鬥夥伴合身分的種族克制（秋水、艾山、金鈴、槐伯、陸小七、柳如煙、鍾晚、墨羽、鐵山、謝夫）
//    說明文字裡「對○○再 ×N」那一段照新的 vs 重寫（DESC75、DESC75_LOVE、技能本身的 desc）
//  ・別的檔案還寫著舊 spirit／stone 的地方（外出組合、慧明的被動、舊的探索職能、支線任務、抗性表、畫面和聲音的表）在這裡換成新的
//  ・圖鑑、戰鬥畫面的種族名稱（TAG_NAME、TAG_NAMES）加上新的四種；舊的 spirit 名稱留著，舊資料顯示得出來
//  （載入順序：放在 v97skill、v102tune、v75desc 之後；技能在 load 後 60ms 再套一次，排在 SK97／SK102／Desc75 後面）
// ============================================================
const RACE112 = {
  NAME: { beast: '野獸', stone: '岩石', machine: '機關', ghost: '鬼魅', sprite: '精怪', undead: '殭屍・亡者', plant: '草木', fire: '火焰' },
  SHORT: { beast: '野獸', stone: '岩石', machine: '機關', ghost: '鬼魅', sprite: '精怪', undead: '殭屍', plant: '草木', fire: '火焰' },   // 技能說明用
  ORDER: ['beast', 'undead', 'ghost', 'sprite', 'stone', 'machine', 'plant', 'fire'],
  // 每一種妖物的種族（第一個是主要的；技能加成照妖物身上的順序找第一個對得上的）
  TAG: {
    // 後山礦坑
    rat: ['beast'], bat: ['beast'], beetle: ['beast', 'stone'], lizard: ['beast'], cavelord: ['beast'], crystalgolem: ['stone'],
    scorpion: ['beast'], lavalizard: ['beast', 'fire'], emberling: ['fire', 'sprite'], lavagolem: ['stone', 'fire'],
    // 荒山古墓
    wisp: ['ghost'], wilddog: ['beast'], vine: ['plant'], owl: ['beast', 'sprite'], zombie: ['undead'], ghostfire: ['ghost'],
    skeleton: ['undead'], ghoul: ['undead', 'beast'], wraith: ['ghost'], horde: ['undead'], tombguard: ['stone'],
    boneknight: ['undead'], zgeneral: ['undead'], zombieking: ['undead'],
    // 狐仙古林
    tanuki: ['beast', 'sprite'], wildfox: ['beast'], bamboospirit: ['plant', 'sprite'], mist: ['sprite'], foxfire: ['fire', 'sprite'],
    redfox: ['beast', 'sprite'], foxguard: ['sprite'], phantom: ['sprite'], blackfox: ['sprite'],
    // 偃師地宮
    cograt: ['machine'], puppet: ['machine'], mechbird: ['machine'], gearspider: ['machine'], colossus: ['machine'],
    // 孤峰劍冢
    swordwisp: ['ghost'], swordghost: ['ghost'], swordslave: ['undead'], swordcrow: ['beast', 'sprite'], swordsoul: ['ghost'],
    // 摘星台
    starfox: ['sprite', 'beast'], jaderabbit: ['beast', 'sprite'], meteorgolem: ['stone', 'fire'], starmoth: ['sprite', 'beast'], skywolf: ['beast', 'sprite'],
    // 虎牢古關
    oldsoldier: ['undead'], warhorse: ['undead', 'beast'], banneret: ['undead', 'ghost'], wardrum: ['undead'], halberdsoul: ['ghost'],
    // 流霞仙島
    xiacrab: ['beast', 'stone'], xiacrane: ['beast', 'sprite'], peachspirit: ['plant', 'sprite'], xiafox: ['sprite', 'beast'], xiawisp: ['sprite'],
    jadegolem: ['stone'], xiacarp: ['beast', 'sprite'], xiadragon: ['beast', 'sprite'],
    // 劍心崖
    yandemon: ['ghost'],
    // 歸墟海眼
    wreckbone: ['undead'], jiaoghost: ['ghost'], swirljelly: ['sprite'], lanternfish: ['beast'], deepeel: ['beast'], guiao: ['beast', 'stone'],
    // 鏡淵
    mirrorimp: ['sprite'], shadowblade: ['ghost'], regretwisp: ['ghost'], echopuppet: ['machine'], maskshade: ['ghost'], qianhui: ['ghost'],
    // 雲海天闕
    cloudspirit: ['sprite'], thunderroc: ['beast'], skyguard: ['stone'], chimepuppet: ['machine'], clockturtle: ['beast', 'stone'],
    // 三周目的隱藏頭目
    emberwyrm: ['beast', 'fire'], ferrylord: ['ghost', 'undead'], frostfox: ['sprite'], tianshu: ['machine'], skyblade: ['ghost'],
    meteorhound: ['ghost'], wargeneral: ['undead'], luanbird: ['beast', 'fire'], deepwhale: ['beast', 'sprite'], wuxiang: ['ghost'],
    bellsoul: ['beast', 'sprite'],
    // 三周目深層（v88deep、v90mon）
    veindrake: ['beast', 'fire'], magmacolossus: ['stone', 'fire'], soullamp: ['ghost', 'undead'], letheguard: ['undead'],
    snowfox: ['beast', 'sprite'], frostmoth: ['beast'], armillspider: ['machine'], goldkite: ['machine'], abysssword: ['ghost'],
    ninesword: ['sprite'], starcarp: ['beast', 'sprite'], starsteed: ['beast'], ghostarmor: ['undead'], bonedrum: ['undead'],
    jadecrane: ['beast', 'sprite'], jadeblossom: ['plant', 'sprite'], abyssjiao: ['beast', 'sprite'], abysscrab: ['beast', 'stone'],
    mirrormask: ['ghost'], shardwraith: ['sprite'], oreghoul: ['undead', 'fire'], firesteed: ['fire', 'undead'], icegolem: ['stone'],
    gearvine: ['plant', 'machine'], swordbamboo: ['plant', 'sprite'], starbones: ['undead'], beaconfire: ['fire', 'sprite'],
    hazenewt: ['fire', 'beast'], bloodcoral: ['plant', 'sprite'], shadowhound: ['beast'],
    // 最終主線
    shazuo: ['stone', 'sprite'], shaci: ['stone', 'sprite'], shalai: ['stone', 'sprite'], sisui: ['sprite'], shisuilong: ['beast', 'sprite'],
  },
  // 舊的標籤 → 新的（表上沒寫到的妖物、舊資料用）
  LEGACY: { spirit: ['ghost'] },
  // 舊的技能加成鍵 → 新的（表上沒寫到的技能、外出組合用；值照原本的）
  LEGACY_VS: { spirit: ['ghost', 'sprite'], stone: ['stone', 'machine'] },
  norm(tags) {
    if (!Array.isArray(tags)) return tags;
    const out = [];
    for (const t of tags) for (const n of (RACE112.LEGACY[t] || [t])) if (!out.includes(n)) out.push(n);
    return out;
  },
  retag() {
    let n = 0;
    const put = (T, id) => { if (T && T[id] && !T[id].arena) { T[id].tags = RACE112.TAG[id].slice(); n++; } };
    for (const id in RACE112.TAG) {
      if (typeof ENEMIES !== 'undefined') put(ENEMIES, id);
      if (typeof FINAL_ENEMIES !== 'undefined') put(FINAL_ENEMIES, id);
      // 三周目深層妖物的資料表（ENEMIES 由它產生）
      if (typeof DEEP88 !== 'undefined' && DEEP88.M && DEEP88.M[id] && Array.isArray(DEEP88.M[id].tags)) DEEP88.M[id].tags = RACE112.TAG[id].slice();
    }
    if (typeof ENEMIES !== 'undefined') for (const id of RACE112.NO_POISON) {
      const d = ENEMIES[id]; if (!d || (d.res65 && d.res65.poison != null)) continue;
      d.res65 = Object.assign({}, d.res65 || {}, { poison: 1 });
    }
    // 表上沒寫到的（後來加的妖物）：舊標籤照 LEGACY 換
    const fix = (T) => {
      if (!T) return;
      for (const id of Object.getOwnPropertyNames(T)) {
        const d = T[id];
        if (!d || d.arena || !Array.isArray(d.tags) || RACE112.TAG[id]) continue;
        if (d.tags.includes('spirit')) { d.tags = RACE112.norm(d.tags); RACE112.missed.push(id); }
      }
    };
    if (typeof ENEMIES !== 'undefined') fix(ENEMIES);
    if (typeof FINAL_ENEMIES !== 'undefined') fix(FINAL_ENEMIES);
    return n;
  },
  // 沒有血肉的精怪（霧、幻影、光、雲、鏡子、劍）照舊不會中毒
  NO_POISON: ['mist', 'phantom', 'xiawisp', 'cloudspirit', 'mirrorimp', 'shardwraith', 'ninesword'],
  SPRITE_POISON: 0.5,   // 精怪的抗毒（v65bal 的 POISON_TAG；以前鬼魅精怪是 1）
  missed: [],
};

// ---------- 技能的種族加成 ----------
const SK112 = {
  // '夥伴代號|技能名' → 新的 vs（整個換掉）；player 是少掌櫃，role:代號 是舊的探索職能（EX_ROLES）
  VS: {
    // 系統 11：種族拆開以後跟著改
    'mo|符墨': { undead: 1.5, ghost: 1.5 },
    'xuan|五雷正法': { undead: 1.5, ghost: 1.2 },
    'xuan|天罡雷陣': { undead: 1.4, ghost: 1.15 },
    'tie|破甲錘': { stone: 1.35, machine: 1.15 },
    'tie|隕鐵開天錘': { stone: 1.35, machine: 1.15 },
    'hailao|左右開弓': { beast: 1.3, sprite: 1.2 },
    'hailao|翻江倒海': { beast: 1.25, sprite: 1.2 },
    'player|開山破甲錘': { stone: 1.35, machine: 1.15 },
    'player|五雷定身符': { undead: 1.4, ghost: 1.4 },
    'player|破浪豪拳': { beast: 1.35, sprite: 1.2 },
    'player|掌心雷': { undead: 1.5, ghost: 1.5 },
    'role:mo|符墨': { undead: 1.5, ghost: 1.5 },
    'role:xuan|五雷正法': { undead: 2, ghost: 2 },
    // 系統 12：戰力偏弱的戰鬥夥伴，照身分給種族克制
    'xiefu|蒸汽過載': { machine: 1.35, stone: 1.15 },        // 改造過的蒸汽機關，最懂機關的縫在哪裡
    'qiushui|漁叉': { beast: 1.2, sprite: 1.25 },             // 漁家女，叉魚也叉水裡的精怪
    'qiushui|拋網': { sprite: 1.15, beast: 1.15 },
    'aishan|彎刀旋舞': { beast: 1.2 },                        // 走沙漠商道，跟狼群交手慣了
    'jinling|庖丁解牛': { beast: 1.3 },                       // 廚子順著筋骨下刀
    'laohuai|放蜂': { plant: 1.35 },                          // 種了一輩子樹，知道草木的要害；蜂也專叮花木
    'xiaoqi|飛刀': { machine: 1.3 },                          // 開鎖撬機關的老手，刀專找機括的縫
    'xiaoqi|漫天花雨': { machine: 1.2 },
    'ruyan|驚堂木': { ghost: 1.2 },                           // 驚堂木一拍，鬼也嚇一跳
    'zhongwan|晨鐘': { ghost: 1.2 },                          // 晨鐘破曉，遊魂散去
    'moyu|連珠箭雨': { beast: 1.2 },                          // 山中獵戶
    'shan|崩山拳': { stone: 1.2 },                            // 拳頭硬得能崩山
  },
  // 被動的「受到○○的傷害 -N%」
  WARD: {
    'xuan|鎮邪': { undead: 0.8, ghost: 0.8 },
    'huiming|一缽千家': { undead: 0.85, ghost: 0.85 },
  },
  // 外出組合（v37team 的 COMBO_SOLO／COMBO_PAIR，v71combo 的 CMB71 跟它共用同一份）
  COMBO: {
    'solo:jiu': { sprite: 0.06 },
    'solo:tie': { stone: 0.06, machine: 0.04 },
    'pair:qing+xuan': { ghost: 0.15, undead: 0.15 },
    'pair:xuan+huiming': { undead: 0.2, ghost: 0.1 },
    'pair:tie+xuan': { stone: 0.12, undead: 0.12 },
    'pair:tie+miao': { stone: 0.12 },
    'pair:tie+xiefu': { machine: 0.2, stone: 0.1 },
  },
  num(v) { return Number.isInteger(v) ? v.toFixed(1) : String(+v.toFixed(2)); },
  // vs → 「對野獸再 ×1.3、對精怪再 ×1.2」；數值一樣的併在一起：「對殭屍、鬼魅再 ×1.5」
  text(vs) {
    const ks = Object.keys(vs || {}).filter(k => vs[k] > 1);
    if (!ks.length) return '';
    const o = RACE112.ORDER;
    ks.sort((a, b) => vs[b] - vs[a] || o.indexOf(a) - o.indexOf(b));
    const groups = [];
    for (const k of ks) { const g = groups.find(x => Math.abs(x.v - vs[k]) < 1e-9); if (g) g.k.push(k); else groups.push({ v: vs[k], k: [k] }); }
    return groups.map(g => `對${g.k.map(k => RACE112.SHORT[k] || k).join('、')}再 ×${SK112.num(g.v)}`).join('、');
  },
  wardText(w) {
    const ks = Object.keys(w || {}).filter(k => k !== 'all' && w[k] < 1);
    if (!ks.length) return '';
    const v = w[ks[0]];
    return `受到${ks.map(k => RACE112.SHORT[k] === '殭屍' ? '亡者' : (RACE112.SHORT[k] || k)).join('、')}的傷害 -${Math.round((1 - v) * 100)}%`;
  },
  // 把說明裡「對○○再 ×N」那一段換成新的；沒有的話接在攻擊倍率後面
  RE: /對[^，。；]*?再 ?×\d+(?:\.\d+)?(?:、對[^，。；]*?再 ?×\d+(?:\.\d+)?)*/,
  rewrite(t, vs) {
    if (typeof t !== 'string' || !t) return t;
    const nt = SK112.text(vs);
    if (SK112.RE.test(t)) return t.replace(SK112.RE, nt);
    if (!nt) return t;
    const m = /每次 ×\d+(?:\.\d+)?/.exec(t) || /只剩一個敵人時 ×\d+(?:\.\d+)?/.exec(t) || /(?:攻擊|術法) ×\d+(?:\.\d+)?/.exec(t);
    if (!m) return t.replace(/。?$/, (x) => '，' + nt + x);
    const at = m.index + m[0].length;
    return t.slice(0, at) + '，' + nt + t.slice(at);
  },
  rewriteWard(t, w) {
    if (typeof t !== 'string' || !t) return t;
    const nt = SK112.wardText(w);
    return nt ? t.replace(/受到[^，。；]*?的傷害 -\d+%/, nt) : t;
  },
  // 改一招技能的說明：DESC75 那一列、戀人版、技能本身的 desc
  fixDesc(id, s, f) {
    if (!s) return;
    const key = id + '|' + s.name;
    if (typeof DESC75 !== 'undefined' && DESC75[key]) { const row = DESC75[key]; const d = Object.getOwnPropertyDescriptor(row, 1); if (!d || d.writable) row[1] = f(row[1]); }
    if (id === 'player' && typeof DESC75_LOVE !== 'undefined' && DESC75_LOVE[s.name]) DESC75_LOVE[s.name] = f(DESC75_LOVE[s.name]);
    const d = Object.getOwnPropertyDescriptor(s, 'desc');
    if (d && (d.writable || d.set)) { try { s.desc = f(s.desc); } catch (e) { } }
  },
  find(key) {
    const [who, name] = key.split('|');
    if (who === 'player') {
      if (typeof PLAYER_SKILLS !== 'undefined') for (const k in PLAYER_SKILLS) if (PLAYER_SKILLS[k] && PLAYER_SKILLS[k].name === name) return [who, PLAYER_SKILLS[k]];
      const C = typeof CHAR_SKILLS !== 'undefined' && CHAR_SKILLS.player;
      const s = C && (C.skills || []).find(x => x.name === name);
      return s ? [who, s] : null;
    }
    if (who.indexOf('role:') === 0) {
      const R = typeof EX_ROLES !== 'undefined' && EX_ROLES[who.slice(5)];
      return R && R.skill && R.skill.name === name ? [who, R.skill] : null;
    }
    const C = typeof CHAR_SKILLS !== 'undefined' && CHAR_SKILLS[who];
    const s = C && (C.skills || []).find(x => x.name === name);
    return s ? [who, s] : null;
  },
  same(a, b) { const ka = Object.keys(a || {}), kb = Object.keys(b || {}); return ka.length === kb.length && ka.every(k => a[k] === b[k]); },
  apply() {
    let n = 0;
    for (const key in SK112.VS) {
      const hit = SK112.find(key); if (!hit) continue;
      const [who, s] = hit, vs = SK112.VS[key];
      if (s.sk112 === undefined) s.sk112 = s.vs ? Object.assign({}, s.vs) : null;   // 原本的數值
      if (!SK112.same(s.vs, vs)) s.vs = Object.assign({}, vs);
      SK112.fixDesc(who, s, t => SK112.rewrite(t, s.vs));
      n++;
    }
    for (const key in SK112.WARD) {
      const hit = SK112.find(key); if (!hit) continue;
      const [who, s] = hit;
      s.fx = s.fx || {};
      if (s.sk112w === undefined) s.sk112w = s.fx.ward ? Object.assign({}, s.fx.ward) : null;
      s.fx.ward = Object.assign({}, SK112.WARD[key]);
      SK112.fixDesc(who, s, t => SK112.rewriteWard(t, s.fx.ward));
      n++;
    }
    SK112.legacy();
    SK112.combo();
    // 戀人版的說明是 Desc75 套的時候記下來的，改了 DESC75_LOVE 要再套一次（DESC75 那一列已經改好，套完一樣）
    if (typeof Desc75 !== 'undefined' && Desc75.apply) { try { Desc75.apply(); } catch (e) { } }
    return n;
  },
  // 沒列在表上、還寫著舊鍵的技能：spirit → 鬼魅和精怪、stone → 岩石和機關（數值照原本）
  conv(o) {
    if (!o || typeof o !== 'object') return false;
    let ch = false;
    for (const old in RACE112.LEGACY_VS) {
      if (o[old] == null || (old === 'stone' && o.machine != null)) continue;
      const v = o[old];
      if (old === 'spirit') delete o.spirit;
      for (const k of RACE112.LEGACY_VS[old]) if (o[k] == null) o[k] = v;
      ch = true;
    }
    return ch;
  },
  legacy() {
    const each = (who, s) => {
      if (!s || SK112.VS[who + '|' + s.name] || SK112.WARD[who + '|' + s.name]) return;   // 表上有寫的不再自動換
      if (s.vs && SK112.conv(s.vs)) { SK112.fixDesc(who, s, t => SK112.rewrite(t, s.vs)); SK112.missed.push(who + '|' + s.name); }
      if (s.fx && s.fx.ward && s.fx.ward.spirit != null) { SK112.conv(s.fx.ward); SK112.fixDesc(who, s, t => SK112.rewriteWard(t, s.fx.ward)); SK112.missed.push(who + '|' + s.name); }
    };
    if (typeof CHAR_SKILLS !== 'undefined') for (const id in CHAR_SKILLS) for (const s of (CHAR_SKILLS[id] && CHAR_SKILLS[id].skills) || []) each(id, s);
    if (typeof PLAYER_SKILLS !== 'undefined') for (const k in PLAYER_SKILLS) each('player', PLAYER_SKILLS[k]);
    if (typeof EX_ROLES !== 'undefined') for (const id in EX_ROLES) if (EX_ROLES[id]) each('role:' + id, EX_ROLES[id].skill);
  },
  combo() {
    if (typeof COMBO_SOLO !== 'undefined') for (const id in COMBO_SOLO) {
      const fx = COMBO_SOLO[id] && COMBO_SOLO[id][2]; if (!fx || !fx.vs) continue;
      const set = SK112.COMBO['solo:' + id];
      if (set) fx.vs = Object.assign({}, set); else SK112.conv(fx.vs);
    }
    if (typeof COMBO_PAIR !== 'undefined') for (const k in COMBO_PAIR) {
      const fx = COMBO_PAIR[k] && COMBO_PAIR[k][1]; if (!fx || !fx.vs) continue;
      const set = SK112.COMBO['pair:' + k] || SK112.COMBO['pair:' + k.split('+').reverse().join('+')];
      if (set) fx.vs = Object.assign({}, set); else SK112.conv(fx.vs);
    }
    if (typeof CMB71 !== 'undefined') for (const T of [CMB71.SOLO, CMB71.PAIR_FX, CMB71.PAIR_NEW]) for (const k in T || {}) {
      const fx = Array.isArray(T[k]) ? T[k][1] : T[k];
      if (fx && fx.vs) SK112.conv(fx.vs);
    }
  },
  missed: [],
};

// ---------- 其他用到種族的表 ----------
const Race112 = {
  tables() {
    // 名稱
    if (typeof TAG_NAME !== 'undefined') Object.assign(TAG_NAME, RACE112.NAME);
    if (typeof TAG_NAMES !== 'undefined') Object.assign(TAG_NAMES, { ghost: '鬼魅', sprite: '精怪', machine: '機關', stone: '岩石' });
    // 夥伴支線「打倒○○」：玄塵的符只對鬼魅有用
    if (typeof MQ27_TAG !== 'undefined') Object.assign(MQ27_TAG, { ghost: '鬼魅', sprite: '精怪', stone: '岩石', machine: '機關' });
    if (typeof MQ27_TASKS !== 'undefined') for (const id in MQ27_TASKS) for (const i in MQ27_TASKS[id]) {
      const t = MQ27_TASKS[id][i];
      if (t && t.tag === 'spirit') t.tag = 'ghost';
    }
    // 抗性：機關跟岩石一樣不容易定住；鬼魅（沒有肉身）、機關不會中毒（跟以前一樣）；
    // 精怪是成精的鳥獸草木，有血有肉，改成一半（以前跟鬼魅一起算完全不會中毒）
    if (typeof Res65 !== 'undefined') {
      if (Res65.STUN_TAG) Res65.STUN_TAG.machine = Res65.STUN_TAG.stone;
      if (Res65.POISON_TAG) { const P = Res65.POISON_TAG; P.ghost = P.spirit; P.sprite = RACE112.SPRITE_POISON; P.machine = P.stone; }
    }
    // 妖物出手的樣子、聲音、技能圖示的配色
    if (typeof MFX39 !== 'undefined' && MFX39.tag) {
      Object.assign(MFX39.tag, { ghost: MFX39.tag.spirit, sprite: MFX39.tag.spirit, machine: MFX39.tag.stone });
      Race112.order(MFX39, 'tagOrder');
    }
    if (typeof MSKI49 !== 'undefined' && MSKI49.TAG) {
      Object.assign(MSKI49.TAG, { ghost: MSKI49.TAG.spirit, sprite: ['#9ad8a0', '#b8a0f0', '#ffffff'], machine: ['#c8a870', '#8a7a64', '#f4cc48'] });
      Race112.order(MSKI49, 'TAG_ORDER');
    }
    if (typeof VOICE41 !== 'undefined' && Array.isArray(VOICE41.tag) && !VOICE41.tag.some(x => x[0] === 'ghost')) {
      const T = VOICE41.tag, i = T.findIndex(x => x[0] === 'spirit');
      const add = [['machine', 'rumble'], ['ghost', 'wail'], ['sprite', 'wail']];
      if (i >= 0) T.splice(i, 0, ...add); else T.push(...add);
    }
  },
  // 照舊表的順序，在 stone 後面插 machine、在 spirit 的位置放 ghost、sprite
  order(o, k) {
    const A = o[k]; if (!Array.isArray(A) || A.includes('ghost')) return;
    const out = [];
    for (const t of A) {
      if (t === 'spirit') out.push('ghost', 'sprite');
      else { out.push(t); if (t === 'stone') out.push('machine'); }
    }
    o[k] = out;
  },
};

(function () {
  try { RACE112.retag(); } catch (e) { if (typeof console !== 'undefined') console.warn('v112race retag', e); }
  try { Race112.tables(); } catch (e) { if (typeof console !== 'undefined') console.warn('v112race tables', e); }
  try { SK112.apply(); } catch (e) { if (typeof console !== 'undefined') console.warn('v112race skills', e); }
  // 有些檔案等到 load 才補技能和妖物；SK97（10ms）、Desc75（20ms）、SK102（30ms）之後再套一次
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(() => {
    try { RACE112.retag(); Race112.tables(); SK112.apply(); } catch (e) { if (typeof console !== 'undefined') console.warn('v112race', e); }
  }, 60));
})();
