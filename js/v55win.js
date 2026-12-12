// ============================================================
//  v55：打倒頭目之後、探索事件的頭像、隊伍卡
//  ・頭目一倒下，右邊的頭目卡先改成倒下的樣子（生命 0、蓄力警告拿掉），
//    停一下讓畫面上的頭目倒地，再跳劇情對話
//  ・每次打倒頭目（第一次、用聚魄寶珠喚回再打、二周目再打）都跳「戰利品」頁：
//    這一場拿到的東西、經驗、升級
//  ・探索事件的頭像照文字裡誰在說話來放；沒人說話就不放；頭目現身的事件放頭目的圖
//  ・隊伍卡：經驗、生命、真氣三條的字和條排齊；技能改成一排小圖示，不換行
//  （載入順序：放在最後；都用包一層的方式接，接在其他人包好之後）
// ============================================================
const Win55 = {
  cur: null,        // 正在收尾的頭目戰：{ r, b, first, gain0, exp0, ups0, rep0, soul, relics, said, held }
  inWin: false,
  ev: null,         // 正在顯示的探索事件：{ boss }
  WAIT: 0.9,        // 頭目倒下後停多久才跳對話（秒）

  esc(t) { return typeof U !== 'undefined' && U.esc ? U.esc(String(t)) : String(t); },
  clone(o) { try { return JSON.parse(JSON.stringify(o || {})); } catch (e) { return {}; } },

  // ---------- 頭目卡改成倒下的樣子 ----------
  koCard(b) {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('.ex-enemy.boss').forEach((box) => {
      box.classList.add('ko55');
      box.querySelectorAll('.warn, .boss-mech').forEach((e) => e.remove());
      if (!box.querySelector('.ko55-tag')) box.insertAdjacentHTML('beforeend', '<div class="ko55-tag">倒下了</div>');
      // 頭目一倒，還活著的小兵都跑了：血條換成「逃走了」
      box.querySelectorAll('.ex-add:not(.down)').forEach((a) => {
        a.classList.add('fled55'); a.classList.remove('tg');
        a.querySelectorAll('.bar, small').forEach((e, i) => { if (i > 0 || e.classList.contains('bar')) e.remove(); });
        if (!a.querySelector('.fl55')) a.insertAdjacentHTML('beforeend', '<small class="fl55">逃走了</small>');
      });
    });
    // 保險：萬一抵達對話的「調暗、只畫背景」狀態還留著，打完就清掉，畫面照常畫出隊伍
    try { const r = Explore.run; if (r && r.arr52 != null) r.arr52 = null; } catch (e) { }
    document.querySelectorAll('.ex-turn').forEach((e) => { e.innerHTML = `⚔ 第 ${b.round || 1} 回合，${Win55.esc(b.name)}倒下了`; });
    document.querySelectorAll('.ex-order, .ex-acts').forEach((e) => { e.style.visibility = 'hidden'; });
  },
  // 停一下：擋住按鈕，點一下可以跳過
  block(sec, go) {
    if (typeof document === 'undefined') return go();
    const d = document.createElement('div');
    d.id = 'blk55';
    let done = false;
    const fire = () => { if (done) return; done = true; clearTimeout(t); d.remove(); go(); };
    d.addEventListener('click', fire);
    document.body.appendChild(d);
    const t = setTimeout(fire, sec * 1000);
  },

  // ---------- 這一場拿到什麼 ----------
  diff(W) {
    const r = W.r, g1 = r.gain || {}, g0 = W.gain0 || {}, out = [];
    const add = (o) => out.push(o);
    const IC = (k) => (typeof iconImg === 'function' ? iconImg(k, 30) : '');
    (W.relics || []).forEach((o) => { const f = Win55.find('fabao', o.name); add({ ic: (f && f.ic) || `<span class="lt55-fic">${o.icon || '✦'}</span>`, name: o.name, sub: o.title || '法寶', n: 1, rare: 1, tip: f ? f.tip : '' }); });
    // 後悔寶物
    (W.regrets || []).forEach(([id, n]) => { const e = Win55.entry('relic', id); if (e) add(Object.assign(e, { n })); });
    const cnt = (a1, a0) => { const m = {}; (a1 || []).forEach((k) => { m[k] = (m[k] || 0) + 1; }); (a0 || []).forEach((k) => { if (m[k]) m[k]--; }); return m; };
    const one = (kind, k, n) => { const e = Win55.entry(kind, k); if (e) add(Object.assign(e, { n })); };
    // 兵器、飾品、防具、道具、古玩
    for (const [k, n] of Object.entries(cnt(g1.gear, g0.gear))) if (n > 0) one('w', k, n);
    for (const [k, n] of Object.entries(cnt(g1.trinkets, g0.trinkets))) if (n > 0) one('t', k, n);
    for (const [k, n] of Object.entries(cnt(g1.armors, g0.armors))) if (n > 0) one('a', k, n);
    for (const [k, n] of Object.entries(cnt(g1.tools, g0.tools))) if (n > 0) one('tool', k, n);
    for (const [k, n] of Object.entries(cnt(g1.curios, g0.curios))) if (n > 0) one('curio', k, n);
    // 丹藥、食材
    // 丹藥直接比身上的數量（頭目第一次倒下送的丹藥不會記在這一趟的收穫裡）
    for (const [k, v] of Object.entries(G.potions || {})) { const n = v - ((W.pot0 || {})[k] || 0); if (n > 0) one('p', k, n); }
    for (const [k, v] of Object.entries(g1.items || {})) { const n = v - ((g0.items || {})[k] || 0); if (n > 0) one('i', k, n); }
    // 菜譜、種子、縮地符
    (g1.recipes || []).slice((g0.recipes || []).length).forEach((nm) => add({ ic: IC('scroll'), name: `菜譜「${nm}」`, sub: '學會了', n: 1, rare: 1, tip: '學會的新菜，回客棧就能在廚房做。' }));
    const sd = (g1.seeds || 0) - (g0.seeds || 0);
    if (sd > 0 && typeof FARM !== 'undefined') add({ ic: '', name: FARM.seedName.huiguang, sub: '種子', n: sd, tip: '種在田地裡。' });
    const wp = (g1.warp || 0) - (g0.warp || 0);
    if (wp > 0 && typeof WARP !== 'undefined') add({ ic: IC('scroll'), name: WARP.name, sub: '符', n: wp, tip: WARP.short || WARP.desc || '' });
    // 銅錢、石材、名聲、魄
    const mo = (g1.money || 0) - (g0.money || 0);
    if (mo > 0) add({ ic: typeof iconImg === 'function' ? iconImg('coin', 30) : '', name: `${mo} 文`, sub: '銅錢', n: 1, tip: '銅錢。' });
    const st = (g1.stone || 0) - (g0.stone || 0);
    if (st > 0) add({ ic: typeof iconImg === 'function' ? iconImg('stone', 30) : '', name: `石材 ${st}`, sub: '石材', n: 1, tip: '擴建客棧、添置擺設要用的石材。' });
    const rep = G.rep - W.rep0;
    if (rep > 0) add({ ic: IC('star'), name: `名聲 +${rep}`, sub: '名聲', n: 1, tip: '客棧的名聲。名聲越響，上門的客人越多。' });
    if (W.soul > 0) add({ ic: '<span class="lt55-fic"><span class="po-ic">魄</span></span>', name: `魄 +${W.soul}`, sub: '練技能用', n: 1, tip: '打倒妖物留下的魄，可以練技能，也可以拿到魄商店換東西。' });
    // 其他（法寶已經列在最前面的就不重複）
    const rn = (W.relics || []).map((o) => o.name);
    (g1.other || []).slice((g0.other || []).length).forEach((t) => { if (!rn.some((n) => String(t).includes(n))) add({ ic: '', name: String(t), sub: '', n: 1 }); });
    return out;
  },

  // ---------- 戰利品頁 ----------
  pageHTML(W) {
    const r = W.r, b = W.b, E = Win55.esc;
    const pic = typeof Bestiary !== 'undefined' && Bestiary.sprite ? `<img class="lt55-boss" src="${Bestiary.sprite(b.id, 4)}" alt="">` : '';
    const list = Win55.diff(W);
    list.push(...Win55.extraFromLines(W, list));
    const cells = list.map((x) => `<div class="lt55-it ${x.rare ? 'rare' : ''}"${x.tip ? ` data-tip="${E(x.tip)}"` : ''}>${x.ic ? x.ic.replace(/ (title|data-tip)="[^"]*"/g, '') : '<i class="lt55-dot"></i>'}<div><b>${E(x.name)}${x.n > 1 ? `<em>×${x.n}</em>` : ''}</b>${x.sub ? `<small>${x.sub}</small>` : ''}</div></div>`).join('')
      || '<p class="dim">這一場沒有拿到東西。</p>';
    const exp = r.party.map((id) => {
      const e = Math.round((r.exp[id] || 0) - (W.exp0[id] || 0));
      const u1 = (r.ups[id] || []), u0 = (W.ups0[id] || []), up = u1.length > u0.length ? u1[u1.length - 1] : 0;
      const pt = typeof portraitURL === 'function' && LOOKS[id] ? `<img class="pt small" src="${portraitURL(LOOKS[id], 2)}" alt="">` : '';
      return `<div class="lt55-ex">${pt}<span>${E(State.name(id))}</span><b>經驗 +${e}</b>${up ? `<em>升到 Lv ${up}</em>` : ''}</div>`;
    }).join('');
    return `<div class="lt55">
      <div class="lt55-head">${pic}<div><div class="lt55-tag">${W.first ? '首次擊敗' : '再次擊敗'}</div><h2>${E(b.name)}</h2><small>第 ${b.round || 1} 回合打倒</small></div></div>
      <h3>戰利品</h3><div class="lt55-grid">${cells}</div>
      <h3>經驗</h3><div class="lt55-exs">${exp}</div></div>`;
  },
  page(W, done) {
    if (typeof UI === 'undefined' || !UI.modal) { Win55.release(W); return done && done(); }
    UI.modal(Win55.pageHTML(W), [{ text: '收下 ▶', cls: 'primary', fn: () => { Win55.release(W); if (done) done(); } }], { noClose: true, wide: true, cls: 'lt55-box' });
  },
  // 頭目倒下到戰利品頁看完之前，成就、法寶大圖、小提示都先收著（用 v42fall 的那一套）
  hold(W) {
    if (typeof Fall42 === 'undefined') return;
    Fall42.hold++; W.held = true;
    W.safe = setTimeout(() => Win55.release(W), 120000);   // 萬一卡住，兩分鐘後照樣放出來
  },
  release(W) {
    if (!W || !W.held) return;
    W.held = false; clearTimeout(W.safe);
    Fall42.hold = Math.max(0, Fall42.hold - 1);
    if (!Fall42.hold) Fall42.release();
  },

  // ---------- 事件頭像：誰在說話 ----------
  speakerOf(text, boss) {
    const r = typeof Explore !== 'undefined' && Explore.run;
    if (!r || !text) return null;
    const names = r.party.map((id) => [id, State.name(id)]).filter(([, n]) => n);
    if (boss && ENEMIES[boss]) names.push(['@boss', ENEMIES[boss].name]);
    // 每一段「」：前面十個字、後面六個字裡出現的人就是說話的人
    const re = /「[^」]*」/g;
    let m;
    while ((m = re.exec(text))) {
      const a = Math.max(0, m.index - 10), z = m.index + m[0].length;
      const pre = text.slice(a, m.index), post = text.slice(z, z + 6);
      let best = null, bi = -1;
      for (const [id, n] of names) { const i = pre.lastIndexOf(n); if (i > bi) { bi = i; best = id; } }
      if (best) return best;
      for (const [id, n] of names) if (post.startsWith(n) || post.indexOf(n) >= 0 && post.indexOf(n) <= 1) return id;
    }
    return null;
  },
  evPic(html) {
    const ev = Win55.ev;
    const p = /<p>([\s\S]*?)<\/p>/.exec(html);
    const text = p ? p[1].replace(/<[^>]+>/g, '') : '';
    const sp = Win55.speakerOf(text, ev.boss);
    // 頭目事件：除非看得出是哪位隊友在說話，一律放頭目的圖（「上吧！」、頭目開口的那段也是）
    if (sp === '@boss' || (!sp && ev.boss)) return typeof Bestiary !== 'undefined' && Bestiary.sprite ? `<img class="ev-pt ev-mon" src="${Bestiary.sprite(ev.boss, 5)}" alt="">` : '';
    if (sp && LOOKS[sp] && typeof portraitURL === 'function') return `<img class="ev-pt" src="${portraitURL(LOOKS[sp], 5)}" alt="">`;
    return '';
  },

  // 整行只是「（獲得…）」這種收穫清單的，戰後對話不唸
  isLootLine(t) { return /^（(獲得|得到|頭目留下了|學會)[^）]*）[。！]?$/.test(String(t).trim()); },
  // 收起來的收穫行裡，戰利品頁沒列到的「名字」補成格子（例如鑰匙、證據這類不算道具的東西）
  extraFromLines(W, cells) {
    const have = cells.map((c) => c.name).join('|');
    const out = [];
    for (const t of W.lootLines || []) for (const m of String(t).matchAll(/「([^」]{1,12})」/g)) {
      const nm = m[1];
      if (have.includes(nm) || out.some((c) => c.name === nm)) continue;
      const e = Win55.byName(nm);   // 頭目第一次倒下直接送的道具、兵器……照名字查回原本的圖示和說明
      out.push(e ? Object.assign(e, { n: 1, rare: 1 }) : { ic: '', name: nm, sub: '寶物', n: 1, rare: 1, tip: Win55.KEYTIP[nm] || '收進行囊的物品。' });
    }
    return out;
  },
  // 劇情裡拿到的東西（不算道具）：滑過去的一句話
  KEYTIP: {
    '偃師機關圖': '畫著偃師地宮機關的舊圖。', '劍冢殘圖': '孤峰劍冢的殘缺地圖。', '星圖': '摘星台一帶的星圖。', '虎牢關圖': '虎牢古關的地形圖。', '舊海圖': '標著海上航路的舊海圖。',
    '偃甲心核': '偃甲巨像胸口的青色晶核，還微微發著光。', '無名斷劍': '劍冢裡留下的斷劍，劍身沒有刻名字。', '瑤光星石': '從摘星台帶回來的星石。', '方天畫戟': '畫戟戰魂留下的長戟。',
  },
  // 一格戰利品：圖示、名字、種類、滑過去的說明
  entry(kind, k) {
    const II = (key, cls) => (typeof ItemIcon !== 'undefined' && ItemIcon.img ? ItemIcon.img(key, 30, cls || '') : '');
    const tn = (t) => (typeof Tier !== 'undefined' && Tier.name ? Tier.name(t || 1) : '');
    const two = (a, b) => [a, b].filter(Boolean).join('\n');
    try {
      switch (kind) {
        case 'w': { const d = typeof WEAPONS !== 'undefined' && WEAPONS[k]; if (!d) return null; return { ic: II('w:' + k, `wt${d.tier || 1}`), name: d.name, sub: '兵器', rare: 1, tip: two(`${tn(d.tier)}・${d.kind || '兵器'}`, typeof Armory !== 'undefined' && Armory.statText ? Armory.statText(d) : '') }; }
        case 't': { const d = typeof TRINKETS !== 'undefined' && TRINKETS[k]; if (!d) return null; return { ic: II('t:' + k, `wt${d.tier || 1}`), name: d.name, sub: '飾品', rare: 1, tip: two(`${tn(d.tier)}・飾品`, typeof Gear !== 'undefined' && Gear.statText ? Gear.statText(d) : '') }; }
        case 'a': { const d = typeof ARMORS !== 'undefined' && ARMORS[k]; if (!d) return null; return { ic: II('a:' + k, `wt${d.tier || 1}`), name: d.name, sub: '防具', rare: 1, tip: two(`${tn(d.tier)}・防具`, typeof Armor !== 'undefined' && Armor.statText ? Armor.statText(d) : '') }; }
        case 'tool': { const d = typeof TOOLS !== 'undefined' && TOOLS[k]; if (!d) return null; return { ic: typeof UI !== 'undefined' && UI.toolIcon ? UI.toolIcon(k, 30) : '', name: d.name, sub: '道具', rare: 1, tip: two('客棧用的道具', d.desc) }; }
        case 'curio': { const d = typeof CURIOS !== 'undefined' && CURIOS[k]; if (!d) return null; return { ic: II('curio:' + k), name: d.name, sub: '古玩', rare: 1, tip: d.value ? `古玩，約值 ${d.value} 文。` : '古玩。' }; }
        case 'p': { const d = typeof POTIONS !== 'undefined' && POTIONS[k]; if (!d) return null; return { ic: typeof UI !== 'undefined' && UI.potionIcon ? UI.potionIcon(k) : '', name: d.name, sub: '藥品', tip: d.desc || '' }; }
        case 'i': { const d = typeof INGREDIENTS !== 'undefined' && INGREDIENTS[k]; if (!d) return null; return { ic: typeof iconImg === 'function' ? iconImg(k, 30) : '', name: d.name, sub: '食材', tip: `${d.rare ? '珍稀食材' : '食材'}${d.price ? `，市價約 ${d.price} 文` : ''}。` }; }
        case 'fabao': { const d = typeof FABAO !== 'undefined' && FABAO[k]; if (!d) return null; return { ic: Win55.i38('f38:' + k) || `<span class="lt55-fic">${d.icon || '✦'}</span>`, name: d.name, sub: '法寶', rare: 1, tip: d.effect || d.desc || '' }; }
        case 'relic': { const d = typeof RELICS !== 'undefined' && RELICS[k]; if (!d) return null; return { ic: Win55.i38('r38:' + k) || `<span class="lt55-fic">${d.icon || '✦'}</span>`, name: d.name, sub: '後悔寶物', rare: 1, tip: d.desc || '' }; }
      }
    } catch (e) { }
    return null;
  },
  TABLES: [['tool', 'TOOLS'], ['w', 'WEAPONS'], ['t', 'TRINKETS'], ['a', 'ARMORS'], ['curio', 'CURIOS'], ['p', 'POTIONS'], ['i', 'INGREDIENTS'], ['fabao', 'FABAO'], ['relic', 'RELICS']],
  byName(nm) {
    for (const [kind, tname] of Win55.TABLES) {
      let T; try { T = Function(`return typeof ${tname} !== 'undefined' ? ${tname} : null`)(); } catch (e) { T = null; }
      if (!T) continue;
      const k = Object.keys(T).find((x) => T[x] && T[x].name === nm);
      if (k) return Win55.entry(kind, k);
    }
    return null;
  },
  find(kind, nm) { return Win55.byName(nm); },
  i38(key) { try { return typeof I38 !== 'undefined' && I38.has(key) ? I38.img(key, 30) : ''; } catch (e) { return ''; } },

  // ---------- 隊伍卡 ----------
  partyFix(html, r) {
    let out = html
      .replace(/<div class="sub">經驗 /g, '<div class="sub r55"><span class="l55">經驗</span>')
      .replace(/<div class="sub hp42-pm([^"]*)">(?:戰鬥體力|生命) /g, '<div class="sub hp42-pm$1 r55"><span class="l55">生命</span>')
      .replace(/<div class="sub ex-qi"( title="[^"]*")?>真氣 /g, (m, t) => `<div class="sub ex-qi r55"${t || ''}><span class="l55">真氣</span>`);
    // 技能：一排小圖示，名字放在滑鼠移上去（手機長按）的說明裡
    if (typeof SKI47 !== 'undefined' && typeof Skills !== 'undefined' && Skills.short && r && r.party) {
      let from = 0;
      for (const id of r.party) {
        const key = `<div class="sub">${Skills.short(id)}</div>`, i = out.indexOf(key, from);
        if (i < 0) continue;
        const row = `<div class="sk55">${Skills.list(id).map((s) => {
          const ok = Skills.ok(id, s), tip = SKI47.tip ? SKI47.tip(s, id, ok ? '' : '・還沒學會') : `${s.name}（${SKI47.label(s, id)}）${ok ? '' : '・還沒學會'}`;
          return SKI47.img(s, id, 18, ok ? '' : 'lock').replace(/ title="[^"]*"/, ` title="${U.esc(tip)}"`);
        }).join('')}</div>`;
        out = out.slice(0, i) + row + out.slice(i + key.length);
        from = i + row.length;
      }
    }
    // 卡片排法：頭像只占「名字、技能」兩列，三條數值用整張卡的寬度
    out = out.replace(/<div class="ex-pm([^"]*)">(\s*<img class="pt"[^>]*>\s*<div>)([\s\S]*?)(?=<div)/g,
      (m, c, head, top) => `<div class="ex-pm${c} c55">${head}<div class="hd55">${top.trim()}</div>`);
    return out;
  },
};

// ============================================================
//  生命（戰鬥用）的兩個小修正（遊戲規則，無頭模擬也要用，所以載入時就接上）
//  ・出門途中升級：生命上限當場跟著變大，多出來的那一截也補上
//    （以前要等下次出門才更新，面板寫 137，戰鬥裡還是 136）
//  ・沒有特定對象的消耗、分攤回復：照比例分完取整數，血量不會再出現 89.87 這種小數
// ============================================================
(function () {
  if (typeof HP42 === 'undefined' || typeof State === 'undefined') return;
  const live = (r) => r && !r.over && r.hp && r.hpMax;
  // —— 升級時提高上限 ——
  const gx0 = State.gainExp;
  State.gainExp = function (id) {
    const ups = gx0.apply(this, arguments);
    try {
      const r = typeof Explore !== 'undefined' && Explore.run;
      if (ups && ups.length && live(r) && r.party.includes(id) && typeof HP48 !== 'undefined') {
        const cap = HP48.max(id), d = cap - (r.hpMax[id] || 0);
        if (d > 0) {
          r.hpMax[id] = cap;
          if (!HP42.down(r, id)) r.hp[id] = Math.min(cap, (r.hp[id] || 0) + d);
          if (r.hp0 && r.hp0[id] != null) r.hp0[id] += d;   // 回客棧時算傷勢用的起點也一起墊高，不算成養好的傷
        }
      }
    } catch (e) { }
    return ups;
  };
  // —— 血量取整數 ——
  const hurt0 = HP42.hurt;
  HP42.hurt = function (r, id, n) { return hurt0.call(this, r, id, Math.round(n)); };
  const hs0 = HP42.hurtSplit;
  HP42.hurtSplit = function (r, n) {
    const a = HP42.alive(r), hp = a.map((id) => Math.max(0, r.hp[id] || 0)), tot = hp.reduce((x, y) => x + y, 0), want = Math.round(n);
    if (!a.length || !(want > 0)) return;
    if (want >= tot) return hs0.call(this, r, want);
    // 照比例分，先取整數，剩下的零頭給小數部分最大的人
    const raw = hp.map((v) => want * v / tot), cut = raw.map(Math.floor);
    let left = want - cut.reduce((x, y) => x + y, 0);
    raw.map((v, i) => [v - cut[i], i]).sort((x, y) => y[0] - x[0]).forEach(([, i]) => { if (left > 0) { cut[i]++; left--; } });
    a.forEach((id, i) => { r.hp[id] = Math.round(r.hp[id]) - cut[i]; if (r.hp[id] <= 0) HP42.knock(r, id, true); });
  };
  const hl0 = HP42.healSplit;
  HP42.healSplit = function (r, n) {
    const a = HP42.alive(r), before = a.map((id) => r.hp[id]);
    hl0.call(this, r, n);
    let out = 0;
    a.forEach((id, i) => { r.hp[id] = Math.min(r.hpMax[id], Math.round(r.hp[id])); out += r.hp[id] - before[i]; });
    return Math.max(0, out);
  };
  const ho0 = HP42.healOne;
  HP42.healOne = function (r, id, n) { return ho0.call(this, r, id, Math.round(n)); };
})();

// ============================================================
//  掛上去（等其他檔案都包好再包最外層）
// ============================================================
if (typeof window !== 'undefined') window.addEventListener('load', () => setTimeout(() => {
  if (typeof Explore === 'undefined') return;
  const E = Explore;

  // —— 打倒頭目 ——
  const w0 = E.win;
  E.win = function () {
    const r = E.run, b = r && r.battle;
    if (!b || !b.boss || r.arena || E.headless || typeof document === 'undefined') return w0.apply(this, arguments);
    // 頭目卡先改成倒下的樣子
    b.hp = 0; b.charging = false; b.stun = false;
    try { E.render(); Win55.koCard(b); } catch (e) { }
    const W = Win55.cur = {
      r, b, first: !G.dungeon.bosses[b.id], gain0: Win55.clone(r.gain), exp0: Object.assign({}, r.exp), ups0: Win55.clone(r.ups),
      rep0: G.rep, pot0: Object.assign({}, G.potions || {}), soul: 0, relics: [], regrets: [], lootLines: [], said: false,
    };
    Win55.hold(W);
    Win55.inWin = true;
    let out;
    try { out = w0.apply(this, arguments); } finally { Win55.inWin = false; }
    // 萬一沒有走到對話（不該發生）：照樣停一下再跳戰利品頁
    if (!W.said) { W.said = true; Win55.block(Win55.WAIT, () => Win55.page(W, () => { Win55.cur = null; })); }
    return out;
  };
  // 劇情對話之後接戰利品頁
  const say0 = E.say;
  E.say = function (lines, done) {
    const W = Win55.cur;
    if (Win55.inWin && W && !W.said) {
      W.said = true;
      const self = this;
      // 拿到什麼都列在戰利品頁，對話只留劇情；收起來的那幾行，頁面上沒列到的名字再補上去
      const keep = [];
      for (const l of lines || []) {
        const t = Array.isArray(l) ? l[l.length - 1] : l;
        if (typeof t === 'string' && Win55.isLootLine(t)) W.lootLines.push(t); else keep.push(l);
      }
      const after = () => Win55.page(W, () => { Win55.cur = null; if (done) done(); });
      Win55.block(Win55.WAIT, () => (keep.length ? say0.call(self, keep, after) : after()));
      return;
    }
    return say0.apply(this, arguments);
  };
  // 法寶：記下來列在戰利品頁
  if (typeof Fanfare !== 'undefined' && Fanfare.show) {
    const fs0 = Fanfare.show;
    // 打倒頭目時拿到的法寶、兵器都列在戰利品頁，不另外跳大框
    Fanfare.show = function (o) {
      if (Win55.cur && o && o.kind === 'relic') { Win55.cur.relics.push(o); return; }
      if (Win55.cur && Win55.inWin && o && o.kind === 'gear') return;
      return fs0.apply(this, arguments);
    };
  }
  // 後悔寶物
  if (typeof Regret !== 'undefined' && Regret.give) {
    const rg0 = Regret.give;
    Regret.give = function (id, n) { if (Win55.inWin && Win55.cur) Win55.cur.regrets.push([id, n || 1]); return rg0.apply(this, arguments); };
  }
  // 魄掉了多少
  if (typeof Soul !== 'undefined' && Soul.drop) {
    const sd0 = Soul.drop;
    Soul.drop = function () { const n = sd0.apply(this, arguments); if (Win55.inWin && Win55.cur && n > 0) Win55.cur.soul += n; return n; };
  }

  // —— 探索事件的頭像 ——
  const ev0 = E.event;
  E.event = function (def) { Win55.evBoss = def && def.boss ? def.boss : null; try { return ev0.apply(this, arguments); } finally { Win55.evBoss = null; } };
  const se0 = E.showEvent;
  E.showEvent = function (ev, done) {
    Win55.ev = { boss: Win55.evBoss || null };
    return se0.call(this, ev, function () { Win55.ev = null; return done.apply(this, arguments); });
  };
  if (typeof UI !== 'undefined' && UI.modal) {
    const m0 = UI.modal;
    UI.modal = function (html) {
      if (Win55.ev && typeof html === 'string' && html.startsWith('<div class="ev-wrap">')) {
        try {
          const pic = Win55.evPic(html);
          html = html.replace(/^<div class="ev-wrap">(<img class="ev-pt"[^>]*>)?/, `<div class="ev-wrap">${pic}`);
          arguments[0] = html;
        } catch (e) { }
      }
      return m0.apply(this, arguments);
    };
  }

  // —— 隊伍卡 ——
  const ph0 = E.partyHTML;
  if (ph0) E.partyHTML = function (r) { const h = ph0.apply(this, arguments); try { return Win55.partyFix(h, r); } catch (e) { return h; } };
}, 120));

// ============================================================
//  手機：遊戲畫面下面的訊息點開、收起時，整頁高度不變
//   收起時訊息排在畫面下面、佔一塊高度；點開時改成疊在畫面上，那一塊就空出來了，
//   所以點開時在畫面框的底下補回同樣的高度
// ============================================================
if (typeof window !== 'undefined') window.addEventListener('load', () => {
  const f = document.getElementById('feed');
  if (!f || typeof MutationObserver === 'undefined') return;
  let h = 0;
  const inWrap = () => f.parentNode && f.parentNode.id === 'stage-wrap';
  const measure = () => {
    if (f.classList.contains('open') || !inWrap()) return;
    const cs = getComputedStyle(f);
    if (cs.position === 'absolute' || cs.display === 'none') { h = 0; return; }
    h = f.getBoundingClientRect().height + (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0);
  };
  const apply = () => {
    const w = document.getElementById('stage-wrap');
    if (!w) return;
    if (f.classList.contains('open') && inWrap() && h > 0) {
      w.style.paddingBottom = '';
      const pb = parseFloat(getComputedStyle(w).paddingBottom) || 0;
      w.style.paddingBottom = (pb + h) + 'px';
    } else { w.style.paddingBottom = ''; measure(); }
  };
  new MutationObserver(apply).observe(f, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(measure).observe(f, { childList: true, subtree: true, characterData: true });
  window.addEventListener('resize', () => { if (!f.classList.contains('open')) measure(); });
  measure();
});
