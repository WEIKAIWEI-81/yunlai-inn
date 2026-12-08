// ============================================================
//  v26 風土：各地點依季節、天氣而有不同的變化
//  CLIMATE[地點] = [{ s: [季節 0春1夏2秋3冬], w: [天氣], name, text, loot, item: { 食材: 倍率 }, bonus: [[食材, 最少, 最多, 機率]], lv, cost }]
//  ・由上往下找第一條符合的；loot＝整體收穫倍率，item＝個別食材的倍率，bonus＝額外多一次機會
//  ・lv＝妖物等級增減（頭目不受影響），cost＝移動耗體力倍率（只有夜探）
//  ・夜探的地點用 DUNGEONS 的代號，白天採集用 'loc:' + LOCATIONS 的代號
// ============================================================
const CLIMATE = {
  market: [
    { w: ['rain', 'snow'], name: '冷雨收攤', text: '攤子收了大半，剩下的都躲在屋簷下。', loot: 0.6 },
    { s: [0], name: '花朝燈市', text: '滿街花燈，賣糖人、賣新茶的特別多。', item: { sugar: 1.6, tea: 1.6 } },
    { s: [1], name: '納涼夜市', text: '入夜才熱鬧，冰碗、蜜水一攤接一攤。', bonus: [['honey', 1, 2, 0.4]] },
    { s: [2], name: '豐年市集', text: '秋收之後，什麼都比平常多。', loot: 1.3 },
    { s: [3], name: '圍爐夜市', text: '天冷，人都擠在賣熱酒的攤子前。', bonus: [['wine', 1, 2, 0.45]] },
  ],
  river: [
    { s: [1], w: ['rain'], name: '溪水暴漲', text: '水又急又濁，下網不容易，卻沖下了平常見不到的金鱗。', loot: 0.7, item: { goldcarp: 2.2 } },
    { s: [3], w: ['snow'], name: '冰封溪面', text: '溪面結了一層冰，鑿開的冰洞裡冒著靈泉的水氣。', item: { fish: 0.5, shrimp: 0.5 }, bonus: [['spring', 1, 1, 0.35]] },
    { s: [0], name: '桃花汛', text: '桃花落進溪裡，魚群跟著花瓣往上游。', item: { fish: 1.6 } },
    { s: [1], name: '夏夜蝦燈', text: '點一盞燈，蝦子自己游過來。', item: { shrimp: 1.7 } },
    { s: [2], name: '蟹肥時節', text: '石縫裡都是橫著走的。', bonus: [['crab', 1, 2, 0.5]] },
    { s: [3], name: '枯水期', text: '水淺了，魚也少了。', loot: 0.75 },
  ],
  quarry: [
    { w: ['rain'], name: '坑道積水', text: '雨水灌進坑道，路不好走；暗河卻漲了，魚蝦被沖到淺處。', cost: 1.2, item: { fish: 1.8 } },
    { s: [1], name: '地火正旺', text: '越往下越熱，火椒長得特別好，妖物也特別躁。', item: { firepepper: 1.7 }, lv: 1 },
    { s: [3], name: '坑裡回暖', text: '外頭天寒地凍，坑道裡反而暖和，菌子長了一地。', item: { mushroom: 1.7 }, cost: 0.9 },
    { s: [0], name: '春融石鬆', text: '凍了一冬的石頭鬆了，好採，也容易落石。', loot: 1.15 },
  ],
  tomb: [
    { w: ['rain'], name: '陰雨屍氣', text: '雨水把墳土沖開了，古物露了出來——底下的東西也醒得特別快。', loot: 1.25, lv: 2 },
    { s: [3], w: ['snow'], name: '雪掩墳塋', text: '大雪蓋住了山路，一步一個坑；雪下的靈芝卻藏不住香氣。', cost: 1.25, item: { lingzhi: 1.7 } },
    { s: [0], name: '清明時節', text: '山上有人燒紙，亡者安分了些；雨後的菌子冒了頭。', lv: -1, item: { mushroom: 1.6 } },
    { s: [1], name: '鬼月將近', text: '夜裡的磷火比平常多一倍。', lv: 1, loot: 1.1 },
    { s: [2], name: '霜降草枯', text: '墳草枯了，藏在草根下的老參露了頭。', item: { ginseng: 1.8 } },
  ],
  fox: [
    { w: ['rain'], name: '霧鎖古林', text: '林子裡起了大霧，三步之外不見人；樹根上的靈芝吸飽了水氣。', cost: 1.2, item: { lingzhi: 1.7 } },
    { s: [3], w: ['snow'], name: '雪狐出沒', text: '雪地上滿是梅花似的腳印。牠們餓了一冬，特別兇。', lv: 2, bonus: [['lotus', 1, 1, 0.35]] },
    { s: [0], name: '桃花滿林', text: '整片林子都是粉色的。', item: { peach: 1.8 }, bonus: [['peach', 1, 2, 0.4]] },
    { s: [1], name: '螢火之夜', text: '螢火蟲多得像星星掉進了林子，連路都照得亮。', item: { honey: 1.6 }, cost: 0.9 },
    { s: [2], name: '桂子飄香', text: '金桂開了，香得連狐狸都打噴嚏。', item: { osmanthus: 2 } },
    { s: [3], name: '林深葉盡', text: '葉子落光了，能找的東西少了。', loot: 0.8 },
  ],
  mech: [
    { w: ['rain'], name: '機關受潮', text: '滲進來的雨水讓齒輪轉得遲鈍。', lv: -1 },
    { s: [1], name: '地宮悶熱', text: '銅壁燙手，走幾步就一身汗。', cost: 1.15 },
    { s: [3], name: '銅甲結霜', text: '偃甲上結了一層霜，動起來嘎嘎作響；凍裂的暗格裡露出了東西。', lv: 1, loot: 1.2 },
  ],
  sword: [
    { w: ['snow'], name: '雪滿孤峰', text: '石階全埋在雪裡。雪線以上，老參的紅果格外顯眼。', cost: 1.25, item: { ginseng: 1.7 } },
    { s: [0], name: '峰頂新茶', text: '崖邊的野茶冒了新芽。', item: { tea: 1.8 } },
    { s: [2], name: '秋風劍鳴', text: '風穿過萬柄殘劍，像有人在試劍。劍魂比平常活躍。', lv: 1, loot: 1.2 },
    { w: ['rain'], name: '雨打殘劍', text: '石階濕滑。', cost: 1.15 },
  ],
  star: [
    { w: ['sunny'], s: [2], name: '流星如雨', text: '一年裡星光最盛的幾夜，台上落滿了星屑。', loot: 1.35 },
    { w: ['sunny'], name: '星河如洗', text: '萬里無雲，星台上的靈氣特別足。', loot: 1.2 },
    { w: ['cloudy', 'rain', 'snow'], name: '雲遮星斗', text: '看不見星星，星獸也懶洋洋的；能撿的東西少了。', loot: 0.8, lv: -1 },
  ],
  hulao: [
    { s: [2], name: '古戰場秋祭', text: '秋風一起，關下的亡兵又列起了陣。', lv: 2, loot: 1.2 },
    { w: ['snow'], name: '雪擁關山', text: '關前積雪沒膝。', cost: 1.2 },
    { s: [1], w: ['rain'], name: '雷雨戰鼓', text: '雷聲一響，像是千軍萬馬又擂起了鼓。', lv: 1 },
  ],
  xia: [
    { s: [0], name: '仙桃初熟', text: '島上的桃林結了第一批果。', item: { xiapeach: 1.7 } },
    { s: [1], name: '流霞最盛', text: '霞光把整座島染成了金紅色。', loot: 1.2 },
    { s: [2], name: '雲茶採收', text: '崖壁上的雲霧茶，只有這一季採得到好的。', item: { cloudtea: 1.7 } },
    { s: [3], name: '霞光稀薄', text: '冬天的霞淡了；夜裡凝在葉上的月華露卻多了。', loot: 0.85, item: { moondew: 1.8 } },
  ],
  guixu: [
    { s: [1], w: ['rain'], name: '颶風季', text: '海眼的漩渦比平常大了一圈。', lv: 2, item: { dragonkelp: 1.6 } },
    { s: [3], name: '冰潮', text: '寒流把深海的魚趕到了淺處。', item: { icecod: 1.7 }, cost: 1.15 },
    { s: [0], name: '春汛', text: '潮水退得遠，礁石上的貝特別多。', item: { guibei: 1.5 } },
  ],
  jing: [
    { w: ['rain'], name: '鏡面生霧', text: '鏡子都蒙上了水氣，照不清人，也照不清妖。', lv: -1, loot: 0.9 },
    { w: ['snow'], name: '雪映千鏡', text: '雪光在千面鏡子之間來回折射，亮得睜不開眼。', lv: 1, item: { jinghua: 1.6 } },
    { s: [2], name: '水月秋明', text: '秋天的月亮，在鏡裡特別圓。', item: { shuiyue: 1.6 } },
  ],
  'loc:bamboo': [
    { w: ['rain'], name: '雨後菌子', text: '下過雨，竹林裡的菌子一夜之間冒了出來。', item: { mushroom: 1.8 } },
    { s: [0], name: '春筍破土', text: '滿地都是筍尖。', item: { bamboo: 1.6 } },
    { s: [1], name: '野蜂築巢', text: '竹節裡藏著蜂巢。', item: { honey: 2.5 } },
    { s: [3], name: '冬筍難尋', text: '筍都藏在土裡，得靠經驗找。', item: { bamboo: 0.6 } },
  ],
  'loc:creek': [
    { s: [3], name: '溪面結冰', text: '魚蝦少了；冰下的泉眼卻特別清。', loot: 0.6, item: { spring: 3 } },
    { w: ['rain'], name: '水濁難捕', text: '雨後溪水混濁。', loot: 0.8 },
    { s: [0], name: '桃花汛', text: '魚群溯溪而上。', item: { fish: 1.5 } },
    { s: [1], name: '夏蝦正肥', text: '', item: { shrimp: 1.6 } },
    { s: [2], name: '秋蟹上岸', text: '下游的石灘上都是蟹。', bonus: [['crab', 1, 2, 0.6]] },
  ],
  'loc:mist': [
    { s: [2], name: '金桂滿嶺', text: '整座山都是桂花香。', item: { osmanthus: 2.6 } },
    { w: ['rain'], name: '雲霧更濃', text: '濕氣重，靈芝長得好。', item: { lingzhi: 1.5 } },
    { s: [1], name: '百花蜜', text: '', item: { honey: 1.6 } },
    { s: [3], name: '霜嶺', text: '山上結了霜，能採的不多。', loot: 0.7 },
  ],
  'loc:fire': [
    { s: [1], name: '谷火最旺', text: '盛夏的赤焰谷，火椒紅得發亮。', item: { firepepper: 1.6 } },
    { w: ['rain'], name: '雨澆赤焰', text: '雨水把谷裡的熱氣壓了下去。', loot: 0.8 },
    { s: [3], name: '雪中赤焰', text: '外頭下雪，谷裡還是暖的；只是辣椒凍壞了不少。', item: { chili: 0.7, firepepper: 1.3 } },
  ],
  'loc:snow': [
    { s: [3], name: '大雪封山', text: '路難走，可雪蓮開得最好。', item: { lotus: 1.7 } },
    { s: [1], name: '融雪成泉', text: '雪水匯成了清泉；雪蓮卻退到更高的地方去了。', item: { spring: 1.9, lotus: 0.7 } },
  ],
  'loc:cave': [
    { s: [0, 2], w: ['sunny'], name: '洞天開', text: '春秋兩季的晴天，洞府深處的石門會自己打開。', loot: 1.35 },
    { w: ['rain', 'snow'], name: '洞口封霧', text: '', loot: 0.85 },
  ],
  'loc:north': [
    { s: [2], name: '秋高馬肥', text: '草原上的牛羊最壯的時候。', item: { beef: 1.4, lamb: 1.4 } },
    { s: [1], name: '孜然花開', text: '', item: { cumin: 1.7 } },
    { s: [3], name: '風雪古道', text: '商隊都歇了，買不到什麼。', loot: 0.7 },
  ],
  'loc:isle': [
    { s: [1], w: ['rain'], name: '颱風過境', text: '船出不了海；浪頭卻把金鱗捲上了岸。', loot: 0.7, item: { goldcarp: 1.8 } },
    { s: [2], name: '蟹汛', text: '', item: { crab: 1.6 } },
    { s: [0], name: '金鱗洄游', text: '', item: { goldcarp: 1.5 } },
  ],
  'loc:xia': [
    { s: [0], name: '仙桃初熟', text: '', item: { xiapeach: 1.7 } },
    { s: [2], name: '雲茶採收', text: '', item: { cloudtea: 1.7 } },
    { s: [3], name: '月華凝露', text: '', item: { moondew: 1.8 } },
    { s: [1], name: '流霞最盛', text: '', loot: 1.2 },
  ],
};
const WORLD_OUTDOOR = { market: 1, river: 1, tomb: 1, fox: 1, sword: 1, star: 1, hulao: 1, xia: 1, guixu: 1 };

const World = {
  on() { return typeof G !== 'undefined' && G && G.weather != null; },
  // 現在這個地點的風土（沒有就 null）
  at(key) {
    const L = CLIMATE[key]; if (!L || !World.on()) return null;
    const s = State.season(), w = G.weather;
    return L.find(c => (!c.s || c.s.includes(s)) && (!c.w || c.w.includes(w))) || null;
  },
  fxText(c) {
    const p = [];
    if (c.loot) p.push(`收穫 ${c.loot > 1 ? '+' : '−'}${Math.round(Math.abs(c.loot - 1) * 100)}%`);
    for (const k in (c.item || {})) p.push(`${INGREDIENTS[k] ? INGREDIENTS[k].name : k}${c.item[k] > 1 ? '變多' : '變少'}`);
    for (const b of (c.bonus || [])) p.push(`找得到${INGREDIENTS[b[0]] ? INGREDIENTS[b[0]].name : b[0]}`);
    if (c.lv) p.push(`妖物 ${c.lv > 0 ? '+' : '−'}${Math.abs(c.lv)} 級`);
    if (c.cost) p.push(`走路${c.cost > 1 ? '更累' : '省力'}`);
    return p.join('・');
  },
  note(key) { const c = World.at(key); return c ? `【${c.name}】${c.text}${c.text ? '　' : ''}（${World.fxText(c)}）` : ''; },
  // 今天各地的風土（給一覽用）
  today() { return Object.keys(CLIMATE).map(k => [k, World.at(k)]).filter(x => x[1]); },
  lootOf(c, loot, idOf, pIdx) { return loot; },
};

(function () {
  // —— 說明文字：地點的 desc 後面接上今天的風土 ——
  const hook = (obj, key) => {
    const base = obj.desc; if (obj._v26w) return; obj._v26w = true; obj.desc0 = base;
    Object.defineProperty(obj, 'desc', { configurable: true, enumerable: true, get() { let n = ''; try { n = World.note(key); } catch (e) { } return n ? `${base}<br><span class="climate">${n}</span>` : base; }, set(v) { } });
  };
  for (const k in DUNGEONS) if (CLIMATE[k]) hook(DUNGEONS[k], k);
  for (const l of LOCATIONS) if (CLIMATE['loc:' + l.id]) hook(l, 'loc:' + l.id);

  // —— 夜探：搜刮 ——
  const sc0 = Explore.scavenge;
  Explore.scavenge = function (f, mul) {
    const r = Explore.run, c = r && !r.arena ? World.at(r.areaId) : null;
    if (!c) return sc0.apply(this, arguments);
    const f2 = Object.assign({}, f, { loot: (f.loot || []).map(l => {
      let k = l.k === 'aff' ? 1 : (c.loot || 1);
      if (l.k === 'item' && c.item && c.item[l.id]) k *= c.item[l.id];
      return k === 1 ? l : Object.assign({}, l, { p: l.p * k });
    }) });
    const got = sc0.call(this, f2, mul), extra = [];
    for (const b of (c.bonus || [])) {
      if (!INGREDIENTS[b[0]] || Math.random() >= b[3] * Math.min(1, mul)) continue;
      const n = U.randInt(b[1], b[2]); Explore.gItem(b[0], n);
      extra.push(`${INGREDIENTS[b[0]].name}×${n}`);
    }
    if (extra.length) Explore.log(`${c.name}：還找到了 ${extra.join('、')}`, 'loot');
    return got;
  };
  // —— 夜探：移動耗體力 ——
  const mc0 = Explore.moveCost;
  Explore.moveCost = function (f, r = Explore.run) { const v = mc0.apply(this, arguments), c = r ? World.at(r.areaId) : null; return c && c.cost ? Math.round(v * c.cost) : v; };
  // —— 夜探：妖物等級 ——
  const en0 = Explore.encounter;
  Explore.encounter = function (spec, opts, loot) {
    const r = Explore.run, c = r && !r.arena ? World.at(r.areaId) : null;
    if (c && c.lv) {
      const up = (m) => (m && ENEMIES[m.id] && !ENEMIES[m.id].boss ? Object.assign({}, m, { L: Math.max(1, (m.L || ENEMIES[m.id].L || 1) + c.lv) }) : m);
      if (typeof spec === 'string') spec = { id: spec };
      spec = up(spec); if (spec.adds) spec.adds = spec.adds.map(up);
      arguments[0] = spec;
    }
    return en0.apply(this, arguments);
  };
  // —— 白天採集 ——
  const re0 = State.resolveExpedition;
  State.resolveExpedition = function (e) {
    const loc = LOCATIONS.find(l => l.id === (e && e.loc)), c = loc ? World.at('loc:' + loc.id) : null;
    if (!c) return re0.apply(this, arguments);
    const keep = loc.loot;
    loc.loot = keep.map(l => { const k = (c.loot || 1) * ((c.item && c.item[l[0]]) || 1); return k === 1 ? l : [l[0], Math.max(l[1] ? 1 : 0, Math.round(l[1] * k)), Math.max(1, Math.round(l[2] * k)), Math.min(1, l[3] * Math.max(1, k))]; }).concat((c.bonus || []).filter(b => INGREDIENTS[b[0]]));
    try { const out = re0.apply(this, arguments); return typeof out === 'string' ? `${out}（${c.name}）` : out; } finally { loc.loot = keep; }
  };
  // —— 畫面：戶外的地點跟著天氣、季節飄東西 ——
  const dr0 = Explore.draw;
  Explore.draw = function (g) {
    const out = dr0.apply(this, arguments);
    try {
      const r = Explore.run; if (!r || r.arena || !WORLD_OUTDOOR[r.areaId] || !World.on() || r.fi < 0) return out;
      const t = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000, w = G.weather, s = State.season();
      const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
      g.save();
      if (w === 'rain') { g.strokeStyle = 'rgba(190,210,240,.55)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 46; i++) { const x = (rnd(i, 1) * 360 + t * 60) % 340 - 10, y = (rnd(i, 2) * 180 + t * 260 * (0.8 + rnd(i, 3) * 0.4)) % 180; g.moveTo(x, y); g.lineTo(x - 2, y + 6); } g.stroke(); g.fillStyle = 'rgba(20,30,60,.16)'; g.fillRect(0, 0, 320, 180); }
      else if (w === 'snow') { g.fillStyle = 'rgba(245,248,255,.9)'; for (let i = 0; i < 40; i++) { const y = (rnd(i, 2) * 180 + t * (14 + rnd(i, 3) * 16)) % 180, x = (rnd(i, 1) * 320 + Math.sin(t * 0.8 + i) * 6 + 320) % 320; g.fillRect(Math.round(x), Math.round(y), rnd(i, 4) > 0.7 ? 2 : 1, rnd(i, 4) > 0.7 ? 2 : 1); } g.fillStyle = 'rgba(220,230,250,.07)'; g.fillRect(0, 0, 320, 180); }
      else if (s === 0) { g.fillStyle = 'rgba(255,190,205,.9)'; for (let i = 0; i < 14; i++) { const y = (rnd(i, 2) * 180 + t * (10 + rnd(i, 3) * 8)) % 180, x = (rnd(i, 1) * 320 + t * 12 + Math.sin(t + i) * 8) % 320; g.fillRect(Math.round(x), Math.round(y), 2, 1); } }
      else if (s === 1) { for (let i = 0; i < 12; i++) { const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + i * 2.1)); g.fillStyle = `rgba(200,255,140,${a.toFixed(2)})`; const x = rnd(i, 1) * 320 + Math.sin(t * 0.5 + i) * 10, y = 60 + rnd(i, 2) * 100 + Math.cos(t * 0.7 + i * 1.7) * 6; g.fillRect(Math.round(x), Math.round(y), 1, 1); } }
      else if (s === 2) { for (let i = 0; i < 12; i++) { g.fillStyle = rnd(i, 5) > 0.5 ? 'rgba(220,140,50,.9)' : 'rgba(200,90,40,.9)'; const y = (rnd(i, 2) * 180 + t * (16 + rnd(i, 3) * 10)) % 180, x = (rnd(i, 1) * 320 + t * 20 + Math.sin(t * 1.4 + i) * 10) % 320; g.fillRect(Math.round(x), Math.round(y), 2, 2); } }
      else if (s === 3) { g.fillStyle = 'rgba(200,215,240,.08)'; g.fillRect(0, 0, 320, 180); }
      g.restore();
    } catch (e) { }
    return out;
  };
})();
