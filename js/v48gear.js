// 用途：裝備和丹藥增加生命上限
// ============================================================
//  v48b：戰鬥體力的其他來源
//  ・裝備：一部分兵器、防具、飾品帶「戰鬥體力 +N」（HP_GEAR48；防具最多，重兵器和偏防守的飾品次之）
//  ・丹藥：壯骨丸 +4、培元丹 +8、洗髓丹 +15，吃下去那個人的戰鬥體力上限永久增加，每人合計最多 +40（HP_PILL48_MAX）
//      來源：配藥（製作頁）；頭目第一次倒下送一顆（三周目的頭目送洗髓丹，其他送培元丹）
//      吃過的份量記在 c.hpUp，跟等級、能力一起帶到下一輪（cycle.js）
//  ・HP48.max = 等級和體魄算出來的 + 裝備 + 丹藥
//  （載入順序：放在 v48hp 之後）
// ============================================================
const HP_GEAR48 = {
  weapon: {
    bronzebell: 2, gauntlet: 5, shanhammer: 4, xuanhammer: 7, zhenhai: 11, hunyuan: 12, zhenyue: 11,
    guanhong: 12, wanzhong: 11, bailian: 9, zhenlang: 12, zhenyuan: 15, tiechi: 7, tiesuan: 9,
  },
  armor: {
    copperring: 3, leather: 5, softarmor: 6, chainmail: 9, heartmirror: 9, scalemail: 14, cloudrobe: 8,
    tortoise: 15, coldiron: 20, silkguard: 11, jadeshroud: 15, mingwang: 22,
  },
  trinket: { jadepei: 5, wolffang: 6, rearguard: 9, phoenix: 12, warlord: 15 },
};
const HP_PILL48_MAX = 40;
const HP_PILLS48 = ['zhuanggu', 'peiyuan', 'xisui'];

(function () {
  if (typeof HP48 === 'undefined') return;
  const put = (T, m) => { if (T) for (const k in m) if (T[k]) T[k].hp = m[k]; };
  put(typeof WEAPONS !== 'undefined' ? WEAPONS : null, HP_GEAR48.weapon);
  put(typeof ARMORS !== 'undefined' ? ARMORS : null, HP_GEAR48.armor);
  put(typeof TRINKETS !== 'undefined' ? TRINKETS : null, HP_GEAR48.trinket);

  // —— 上限的三個來源 ——
  HP48.body = function (id) { return Math.max(1, Math.round(State.maxSta(id) * HP48.k(id))); };
  HP48.gear = function (id) {
    let n = 0;
    try { const w = typeof Martial !== 'undefined' && Martial.gearOf ? Martial.gearOf(id) : null; if (w && w.hp) n += w.hp; } catch (e) { Dbg.err(e); }
    try { const a = typeof Armor !== 'undefined' ? Armor.of(id) : null; if (a && a.hp) n += a.hp; } catch (e) { Dbg.err(e); }
    try { const t = typeof Martial !== 'undefined' && Martial.accOf ? Martial.accOf(id) : null; if (t && t.hp) n += t.hp; } catch (e) { Dbg.err(e); }
    return n;
  };
  HP48.pill = function (id) { const c = G.companions[id]; return c ? Math.max(0, Math.min(HP_PILL48_MAX, c.hpUp || 0)) : 0; };
  HP48.max = function (id) { return HP48.body(id) + HP48.gear(id) + HP48.pill(id); };
  HP48.tip = function (id) {
    const g = HP48.gear(id), p = HP48.pill(id);
    const add = `${g ? `・裝備 +${g}` : ''}${p ? `・丹藥 +${p}` : ''}`;
    return add ? `生命 ${HP48.max(id)}（本身 ${HP48.body(id)}${add}）` : `生命 ${HP48.max(id)}`;
  };

  // —— 裝備說明多一段「戰鬥體力 +N」 ——
  const wrap = (obj) => {
    if (!obj || !obj.statText) return;
    Layers.wrapAny(obj, 'statText', 'v48gear/stat', (s0) => function (d) {
      const out = s0.apply(this, arguments);
      return d && d.hp && !d.sig ? [out, `生命 +${d.hp}`].filter(Boolean).join('・') : out;
    });
  };
  wrap(typeof Armory !== 'undefined' ? Armory : null);
  wrap(typeof Gear !== 'undefined' ? Gear : null);
  wrap(typeof Armor !== 'undefined' ? Armor : null);

  // —— 丹藥 ——
  if (typeof POTIONS !== 'undefined') Object.assign(POTIONS, {
    zhuanggu: { name: '壯骨丸', tier: 2, hpUp: 4,  desc: `一位夥伴的生命上限永久 +4（每人合計最多 +${HP_PILL48_MAX}）` },
    peiyuan:  { name: '培元丹', tier: 3, hpUp: 8,  desc: `一位夥伴的生命上限永久 +8（每人合計最多 +${HP_PILL48_MAX}）` },
    xisui:    { name: '洗髓丹', tier: 4, hpUp: 15, desc: `一位夥伴的生命上限永久 +15（每人合計最多 +${HP_PILL48_MAX}）` },
  });
  if (typeof BREWS !== 'undefined' && !BREWS.some(f => f.id === 'zhuanggu')) BREWS.push(
    { id: 'zhuanggu', ing: { shouwu: 1, huangqi: 1 },             say: '吃了筋骨結實，比以前耐打' },
    { id: 'peiyuan',  ing: { shouwu: 1, tianma: 1, ginseng: 1 },  say: '能把身體的底子養厚，受了傷也不容易倒' },
    { id: 'xisui',    ing: { longxue: 1, qixing: 1, lingzhi: 1 }, say: '能洗筋伐髓，吃了像換了一副身體' },
  );

  const Pill48 = {
    have(k) { return (G.potions && G.potions[k]) || 0; },
    any() { return HP_PILLS48.some(k => Pill48.have(k) > 0); },
    room(id) { return HP_PILL48_MAX - HP48.pill(id); },
    // 吃一顆：回傳實際加了多少（滿了回傳 0，不會吃掉）
    use(id, k) {
      const c = G.companions[id], p = POTIONS[k];
      if (!c || !p || !p.hpUp || Pill48.have(k) < 1) return 0;
      const add = Math.min(p.hpUp, Pill48.room(id));
      if (add <= 0) return 0;
      G.potions[k] -= 1;
      c.hpUp = HP48.pill(id) + add;
      return add;
    },
    modal(id) {
      const used = HP48.pill(id), full = used >= HP_PILL48_MAX;
      const rows = HP_PILLS48.map(k => {
        const p = POTIONS[k], n = Pill48.have(k), add = Math.min(p.hpUp, Pill48.room(id));
        const ic = typeof UI.potionIcon === 'function' ? UI.potionIcon(k) : '';
        return `<div class="shop-item potion-item pill48-row ${n ? '' : 'none'}">${ic}<div><b>${p.name}</b>${typeof Tier !== 'undefined' && Tier.badge ? Tier.badge(Tier.potion(k)) : ''}<small>生命上限 +${p.hpUp}・持有 ${n}</small></div>
          <button class="btn sm" data-act="pill48use" data-id="${id}" data-k="${k}" ${n > 0 && !full ? '' : 'disabled'}>${full ? '已滿' : add < p.hpUp ? `服用（+${add}）` : '服用'}</button></div>`;
      }).join('');
      const html = `<h2><img class="pt small" src="${portraitURL(LOOKS[id], 3)}" alt=""> ${U.esc(State.name(id))}・服用丹藥</h2>
        <p class="pill48-now">生命上限 <b>${HP48.max(id)}</b>　丹藥已加 <b>${used}</b> / ${HP_PILL48_MAX}</p>
        <div class="shop-list pill48-list">${rows}</div>`;
      UI.modal(html, [{ text: '關閉' }]);
    },
  };
  if (typeof window !== 'undefined') window.Pill48 = Pill48;

  // 頭目第一次倒下：留下一顆丹藥
  if (typeof Armory !== 'undefined' && Armory.drop) {
    const d0 = Layers.below('Armory.drop', 'v48gear', Armory);
    Layers.add('Armory.drop', 'v48gear', function (b) {
      const r = typeof Explore !== 'undefined' && Explore.run;
      const first = !!(b && b.boss && r && !r.arena && G.dungeon && G.dungeon.bosses && !G.dungeon.bosses[b.id]);
      const out = d0.apply(this, arguments);
      if (!first) return out;
      const k = (ENEMIES[b.id] || {}).c3 ? 'xisui' : 'peiyuan';
      G.potions = G.potions || {}; G.potions[k] = (G.potions[k] || 0) + 1;
      return [out, `丹藥「${POTIONS[k].name}」`].filter(Boolean).join('、');
    }, Armory);
  }

  if (typeof window !== 'undefined') Boot.onLoad(() => {
    if (typeof UI === 'undefined' || !UI.act) return;
    UI.onAct(['pill48', 'pill48use'], function (a, ds, el, next) {
      if (a === 'pill48') { Pill48.modal(ds.id); return; }
      if (a === 'pill48use') {
        const add = Pill48.use(ds.id, ds.k);
        if (add > 0) {
          if (UI.toast) UI.toast(`${State.name(ds.id)}服下「${POTIONS[ds.k].name}」，生命上限 +${add}`);
          try { State.saveNow(); } catch (e) { console.error(e); }
          try { UI.refreshView(); } catch (e) { console.error(e); }
        }
        Pill48.modal(ds.id);
        return;
      }
      return next();
    }, 'v48gear.js');
  });
})();

// ============================================================
//  v48c：探索時回復體力的藥（走路、探索用的那一條）
//  ・行軍散 +30、健步丸 +70、神行丹 +150（全隊合計，補給還沒滿的人）；藥鋪買得到，也能自己配
//  ・只能在外面、不在戰鬥中的時候從道具欄用；不會自動服用，也不算進戰鬥用藥的數量
// ============================================================
const STA_POTS48 = ['xingjun', 'jianbu', 'shenxing'];
(function () {
  if (typeof HP48 === 'undefined' || typeof POTIONS === 'undefined') return;
  Object.assign(POTIONS, {
    xingjun:  { name: '行軍散', tier: 1, sta: 30,  price: 50,  desc: '探索時全隊體力 +30' },
    jianbu:   { name: '健步丸', tier: 2, sta: 70,  price: 150, desc: '探索時全隊體力 +70' },
    shenxing: { name: '神行丹', tier: 3, sta: 150, price: 360, desc: '探索時全隊體力 +150' },
  });
  if (typeof BREWS !== 'undefined' && !BREWS.some(f => f.id === 'xingjun')) BREWS.push(
    { id: 'xingjun',  ing: { bohe: 1, gancao: 1 },               say: '含在嘴裡提神，走遠路不容易累' },
    { id: 'jianbu',   ing: { huangqi: 1, bohe: 1, danggui: 1 },  say: '吃了腳步輕快，能多走好幾里' },
    { id: 'shenxing', ing: { tianma: 1, shouwu: 1, bohe: 1 },    say: '吃了走一整夜山路也不喘' },
  );
  if (typeof STAT39 !== 'undefined') {
    if (STAT39.heal) STAT39.heal.name = '生命';
    STAT39.sta = { name: '體力', pal: { o: '#1c1420', h: '#a8e898', g: '#58c05a', G: '#2e8044', w: '#ffffff', W: '#c4d4e0', k: '#1c4c30' }, rows: ['.....oooooo...', '....ohggggGo..', '.oo.ohggggGo..', 'owwoohggggGo..', 'owwwwhggggGo..', '.owWWhggggGo..', '.owwwhggggGo..', '..owWhgggggoo.', '...ohgggggggGo', '...ohgggggggGo', '...ogggggggGGo', '...okkkkkkkkko', '...okkkokkkko.', '....ooo.oooo..'] };   // v246：綠靴子加一片翅膀，跟「腳力」的褐色靴子分得開
  }
  if (typeof Bag39 === 'undefined') return;
  const isSta = (k) => !!(POTIONS[k] && POTIONS[k].sta);
  const full = (r) => HP48.left(r) >= HP48.total(r) - 0.5;

  const items0 = Layers.below('Bag39.items', 'v48gear', Bag39);
  Layers.add('Bag39.items', 'v48gear', function (r) {
    const L = items0.apply(this, arguments);
    if (r && !r.arena) for (const k of STA_POTS48) if ((G.potions[k] || 0) > 0 && !L.some(x => x.pk === k)) L.push({ k: 'p:' + k, pk: k });
    return L;
  }, Bag39);
  const stats0 = Layers.below('Bag39.potStats', 'v48gear', Bag39);
  Layers.add('Bag39.potStats', 'v48gear', function (k) { return isSta(k) ? ['sta'] : stats0.apply(this, arguments); }, Bag39);
  const why0 = Layers.below('Bag39.why', 'v48gear', Bag39);
  Layers.add('Bag39.why', 'v48gear', function (it) {
    if (!it || !isSta(it.pk)) return why0.apply(this, arguments);
    const r = Explore.run; if (!r || r.over || r.arena) return '不在外面';
    if (!((G.potions[it.pk] || 0) > 0)) return '用完了';
    if (r.battle || r.encounter) return '打完再用';
    return full(r) ? '體力是滿的' : '';
  }, Bag39);
  const use0 = Layers.below('Bag39.use', 'v48gear', Bag39);
  Layers.add('Bag39.use', 'v48gear', function (k) {
    if (!isSta(k)) return use0.apply(this, arguments);
    const r = Explore.run, p = POTIONS[k];
    if (!r || Bag39.why({ k: 'p:' + k, pk: k })) return false;
    G.potions[k]--;
    const n = HP48.rest(r, p.sta, true), lead = r.party[0];
    try { Explore.emit('potion', { id: lead, potion: k }); Explore.float(lead, '+' + n, '#b8e060'); } catch (e) { Dbg.err(e); }
    Explore.log(`大家服下「${p.name}」，全隊體力 +${n}。（剩 ${G.potions[k]} 個）`, 'good');
    if (!Explore.headless) Explore.render();
    return true;
  }, Bag39);
})();
