// 用途：料理踢館排菜畫面與評審介紹
// ============================================================
//  v46 料理踢館：排菜畫面重做、評審的提示、賽前介紹評審
//  ・排菜畫面：三道菜各一張卡，卡上三格（菜／掌勺／臨場道具），點哪一格就開那一格的選單
//  ・副審一人一列，名字和偏好對齊
//  ・主審對開胃、主菜、壓軸各點一個種類（Duel.makeWant，評分在 duel.js 的 catFit）
//    時令那句話每季三種說法，同一季的三場不重複
//  ・賽前由主審介紹今天的副審，說明為什麼請這個人（第一次和再次上場各一句）
//  （載入順序：… → v45pact → v46duel）
// ============================================================

// 時令：SEASON_LIKES 春 清｜夏 清、甜｜秋 香｜冬 補、辣、醇
const SEASON_TALK46 = [
  ['開春了，嘴裡想來點清清淡淡的。', '春天的菜剛長出來，這時候吃清爽的最好。', '春天雨水多，口味太重的吃了會悶，清淡一點好。'],
  ['天這麼熱，吃不下油膩的，最好清清爽爽、帶點甜。', '天氣正熱，清爽的、甜的才吃得下。', '這種天氣坐著都會流汗，來點清爽帶甜的吧。'],
  ['秋天一到，鼻子比腿還快，聞著香味就走不動了。', '入秋了，胃口也開了，香的多來一點。', '秋風一吹，就想吃香噴噴的。'],
  ['天寒地凍的，得吃點補的、辣的、醇的暖暖身子。', '外面到處都是雪，補身子的、辣的、醇厚的都好。', '冬天手腳冰冷，滋補的、帶辣的、醇厚的，都端上來。'],
];

// 副審為什麼坐在評審席上：[第一次上場, 再次上場]
const JUDGE_WHY46 = {
  gourmet: ['鎮上的館子，每一家他都賒過帳。幾位老闆商量好了，請他來評一場，就抵掉一筆。', '上回那筆帳抵掉了。他轉頭又賒了新的，所以今天又來了。'],
  master: ['他掌了四十年的勺，退下來以後，看誰做菜都要插手。他家裡人求我替他找點事做。', '他家裡人說，上回評完，他在家安靜了三天，所以又把他送來了。'],
  poet: ['他在寫一本談吃的書，寫到第三章，才發現自己沒錢上館子了。當評審有飯吃，他就來了。', '他的書寫到第四章，又沒錢了。'],
  rich: ['評審席這套桌椅是他出的錢。條件只有一個，他也要坐上來。', '桌椅還是他的，所以人也還是他。'],
  folk: ['她一早就在門口排第一個，以為今天要發米。人都來了，總不能讓她空著手回去。', '她這回知道不是發米了，還是排第一個。'],
  monk: ['他路過化緣，化到評審席前面來了。出家人不打誑語，他說好吃，那就是好吃。', '他說上回吃完還沒走遠，聞到香味又折回來了。'],
  escort: ['前年有一場比試，輸的那一邊把評審席掀了。從那以後，評審席上都要坐一位別人掀不動的。', '有他坐鎮，這張桌子到現在四條腿都還在。'],
  child: ['大人吃到難吃的，嘴上還會說不錯。他不來這一套，難吃就吐出來。這種評審很難找。', '上回他吐了一道菜，那位廚師回去苦練了一個月。我看這樣很有用。'],
  doctor: ['去年有位評審吃得太撐，是抬出去的。今年乾脆把郎中請到席上來，省得再跑一趟。', '有他在，上回一個人都沒有抬出去。'],
  sailor: ['他替人運一船貨，遲了半個月還沒到，不敢回碼頭見貨主。他說躲在評審席上，貨主最不容易找到他。', '貨已經送到了。可是他說坐在這裡比跑船舒服，不肯走。'],
  tea: ['連著吃六道菜，嘴裡的味道會打架。請他來，本來是要他在兩道菜中間替大家泡茶的。既然都坐下了，就一起評吧。', '茶還是他泡。上回大家都說，要是沒有他，第四道以後根本吃不出味道。'],
  homesick: ['他是來問路的，問到我這裡來了。他離家十幾年，菜裡有沒有家鄉的味道，一口就吃得出來。這種舌頭不好找。', '他還沒找到回家的路。'],
  herbal: ['他鼻子靈，隔著三條街，誰家的藥熬焦了他都聞得到。菜裡放了什麼藥材、放得對不對，他一聞就知道。', '上回他聞出一道菜多放了兩錢甘草。廚師說那是故意放的，兩個人吵到天黑。'],
};

if (typeof Duel !== 'undefined') Object.assign(Duel, {
  // ---------- 評審的提示 ----------
  // v100：時令那句跟題目對得上才說；時令喜歡的口味剛好是忌口，或題目的口味跟時令都不一樣，就換一種說法
  seasonLine(dm) {
    const like = SEASON_LIKES[State.season()] || [];
    if (dm && dm.taboo && like.includes(dm.taboo)) return '照時令該吃什麼，今天先不管，照我說的來就好。';
    if (dm && !dm.hint && Array.isArray(dm.tags) && dm.tags.length && !dm.tags.some(t => like.includes(t))) return `照時令該吃${like.map(t => TASTE_WORDS[t]).join('、')}的，不過我今天就想吃剛才說的那些。`;
    const L = SEASON_TALK46[State.season()] || []; return L[(State.month() - 1) % L.length] || SEASON_TALK[State.season()];
  },
  hintLines(dm) {
    if (dm.hint) return dm.hint.concat(this.ruleLines(dm));
    const L = [];
    if (dm.want) {
      L.push(`開胃想要${CAT_WORDS[dm.want[0]]}，主菜要${CAT_WORDS[dm.want[1]]}，壓軸用${CAT_WORDS[dm.want[2]]}收尾。`);
      L.push(`三道菜的口味，要${dm.tags.map(t => TASTE_WORDS[t]).join('，又要')}的。`);
    } else L.push(`今天想吃${CAT_WORDS[dm.cat]}，要${dm.tags.map(t => TASTE_WORDS[t]).join('，又要')}的。`);
    L.push(this.seasonLine(dm));
    if (dm.fest && !(dm.taboo && dm.fest.likes.includes(dm.taboo))) L.push(`今天是${dm.fest.name}，應個景也不錯。`);
    return L.concat(this.ruleLines(dm));
  },
  // 排菜畫面上的提示：每道菜點的種類寫在那張卡上，這裡不重複
  panelLines(dm) { const L = this.hintLines(dm); return dm.want && !dm.hint ? L.slice(1) : L; },

  // ---------- 賽前介紹評審 ----------
  // v133：主審輪流（MAIN_JUDGE133，inn-06.js）。這一輪頭一次有人當主審，先講請評審的規矩；
  //   每位主審第一次上場報自己的來歷，再上場說一句 again。seen.main 是 v133 以前的存檔（見過原本那位評審）
  introLines() {
    if (this.ch && this.ch.judge) return [];   // 聖上、步千山自己有開場
    const J = this.judge(), dm = this.dm || {}, L = [];
    const seen = G.judge46 = G.judge46 || {};
    const MJ = typeof MAIN_JUDGE133 !== 'undefined' && MAIN_JUDGE133[dm.mj];
    if (MJ) {
      const key = 'mj:' + dm.mj, met = seen[key] || (dm.mj === 'lao' && seen.main ? 1 : 0);
      if (!seen.main) L.push([J, '照規矩，我先報個來歷。踢館最難的就是請評審，不管請誰來，輸的那一方都會說那是對方的熟人。']);
      else if (!met) L.push([J, '我頭一回坐這個位子，照規矩先報個來歷。']);
      if (!met) for (const t of MJ.first) L.push([J, t]);
      else L.push([J, MJ.again]);
      seen.main = 1; seen[key] = met + 1;
    } else if (!seen.main) {
      seen.main = 1;
      L.push([J, '照規矩，我先報個來歷。踢館最難的就是請評審，不管請誰來，輸的那一方都會說那是對方的熟人。']);
      L.push([J, '我在桃溪鎮一個熟人也沒有，吃飯又從來不給好臉色。兩邊都放心，就請了我。']);
    }
    const side = (dm.side || []).filter(s => JUDGE_WHY46[s.id]);
    if (side.length) {
      L.push([J, `今天評審席上還多${side.length >= 2 ? '兩' : '一'}位，是我請來的。`]);
      for (const s of side) {
        const n = seen[s.id] || 0;
        L.push([J, `${n ? '這位大家見過，' : '這位是'}${this.sideName(s)}。${JUDGE_WHY46[s.id][n ? 1 : 0]}`]);
        // v101：副審自己接一句（台詞表在 v101look.js）
        const say = typeof JUDGE_SAY101 !== 'undefined' && JUDGE_SAY101[s.id];
        if (say) L.push([{ name: this.sideName(s), look: DUEL_JUDGES[s.id].look }, say[n ? 1 : 0].replace(/\{J\}/g, J.kid || '評審爺爺')]);   // v133：{J} 是副審對主審的稱呼
        seen[s.id] = n + 1;
      }
    }
    return L;
  },

  // ---------- 排菜畫面 ----------
  // v170（2026-12-21 作者：「料理比武的選菜頁面再進化一點，把忌口跟主題的標籤做漂亮、顯眼一點」）：
  //  ・排菜畫面上方：忌口、主題食材各一塊牌子（忌口是紅色的「忌」字印章，主題食材是金色、帶食材圖示），
  //    主題食材那塊會寫三道裡有沒有用上（ruleBadges）。副審那一格只留副審
  //  ・三道菜的卡片：選了犯忌口的菜，卡片換紅框、寫「犯忌口」；用到主題食材的換金框、寫「主題食材」
  //  ・選菜清單：上方再放一排小牌子；犯忌口的菜整張淡紅斜紋、左邊紅條，右上角蓋紅色「忌口」章，
  //    口味標籤裡那個口味劃掉；用到主題食材的菜金框、右上角金色「🥇 食材名」章（css/extra.css 的 v170 段）
  // v245：kit 是用在這道菜上的道具（口味、食材會變）
  isTaboo(rid, kit) { const dm = this.dm, r = this.dishAs(RECIPE[rid], kit); return !!(dm && dm.taboo && r && r.tags.includes(dm.taboo)); },
  isFeat(rid, kit) { const dm = this.dm, r = this.dishAs(RECIPE[rid], kit); return !!(dm && dm.feat && r && r.ing && r.ing[dm.feat]); },
  ruleBadges(mini) {
    const dm = this.dm, out = [];
    if (dm.taboo) out.push(`<div class="r170 taboo${mini ? ' mini' : ''}"><span class="r170-ic">忌</span><span class="r170-t"><small>主審忌口</small><b>${UI.tagChip(dm.taboo)}</b></span>${mini ? '' : '<em>端上去會扣分</em>'}</div>`);
    if (dm.feat && INGREDIENTS[dm.feat]) {
      const used = this.slots.some(s => s.rid && this.isFeat(s.rid, s.kit));
      out.push(`<div class="r170 feat${used ? ' ok' : ''}${mini ? ' mini' : ''}"><span class="r170-ic">🥇</span><span class="r170-t"><small>主題食材</small><b>${iconImg(dm.feat, 22)}${U.esc(INGREDIENTS[dm.feat].name)}</b></span>${mini ? '' : `<em>${used ? '✓ 已經用上了' : '至少一道要用到'}</em>`}</div>`);
    }
    const ex = dm.exam;
    if (ex && ex.k !== 'knot') {   // v245：考題（主題食材跟忌口撞在一起的那一種，前面兩塊牌子就看得出來，不另外掛）
      const s = this.slots[ex.i], ok = !!(s && (ex.k === 'hand' ? s.chef : s.rid)) && this.examOk(ex, this.dishAs(RECIPE[s.rid], s.kit), s.chef, dm);
      out.push(`<div class="r170 exam${ok ? ' ok' : ''}${mini ? ' mini' : ''}"><span class="r170-ic">考</span><span class="r170-t"><small>考題</small><b>${U.esc(this.examText(ex, dm))}</b></span>${mini ? '' : `<em>${ok ? '✓ 做到了' : '還沒做到'}</em>`}</div>`);
    }
    return out.length ? `<div class="r170-row${mini ? ' mini' : ''}">${out.join('')}</div>` : '';
  },
  // 這道菜交給這個人，手藝夠不夠（不夠會倒扣，選菜和選人的畫面掛一塊「手藝不足」的小牌子）
  short(rid, chef, kit) { return !!rid && !!chef && this.cookOf(chef, kit) < this.needOf(rid); },
  shortTag(rid, chef, kit) { return this.short(rid, chef, kit) ? '<em class="dk-short">手藝不足</em>' : ''; },
  sheet: null,            // 開著的選單 { i 第幾道, kind 'dish'|'chef'|'kit', cat 種類篩選 }
  kitLeft(k, i) { return this.kitN(k) - this.slots.filter((x, j) => j !== i && x.kit === k).length; },
  courseHead(i) {
    const C = DUEL_COURSE[i], dm = this.dm;
    return `第 ${i + 1} 道・${C.name}${C.w !== 1 ? `<em class="dk-w">×${C.w}</em>` : ''}${dm.want ? `<span class="dp46-want"><i>想吃</i><b>${dm.want[i]}</b></span>` : ''}`;
  },
  pickUI() {
    const dm = this.dm, J = this.judge(), intel = this.intel();
    const many = this.chefs().length >= 3;
    const cards = this.slots.map((s, i) => {
      const r = s.rid && RECIPE[s.rid], K = s.kit && DUEL_KIT[s.kit];
      const oppTag = intel >= 2 ? (dm.sig === i ? '<em class="dk-sig">對手招牌</em>' : dm.weak === i ? '<em class="dk-weak">對手弱項</em>' : '') : '';
      const hit = r && dm.want && r.cat === dm.want[i];
      const tb = r && this.isTaboo(s.rid, s.kit), ft = r && this.isFeat(s.rid, s.kit);   // v170
      return `<div class="dp46-card ${r && s.chef ? 'full' : ''}${ft ? ' feat170' : ''}${tb ? ' taboo170' : ''}">
        <div class="dp46-ch">${this.courseHead(i)}${oppTag}</div>
        <div class="dp46-cells">
          <button class="dp46-cell dish ${r ? 'set' : ''}" data-act="dp46" data-k="open" data-v="dish" data-i="${i}"><small>菜</small>${r ? `<span class="dp46-v">${iconImg(s.rid, 28)}<b>${r.name}</b></span><span class="dp46-sub"><span class="tier">${'★'.repeat(r.tier)}</span><span class="chip ${hit ? 'hit' : ''}">${r.cat}</span>${tb ? '<em class="s170 taboo">犯忌口</em>' : ''}${ft ? '<em class="s170 feat">🥇 主題食材</em>' : ''}</span>` : '<i>選一道菜</i>'}</button>
          <button class="dp46-cell chef ${s.chef ? 'set' : ''}" data-act="dp46" data-k="open" data-v="chef" data-i="${i}"><small>掌勺</small>${s.chef ? `<span class="dp46-v"><img class="pt small" src="${portraitURL(LOOKS[s.chef], 2)}" alt=""><b>${U.esc(State.name(s.chef))}</b>${r && State.specMatch(s.chef, s.rid) ? '<span class="chip hit">拿手</span>' : ''}${this.shortTag(s.rid, s.chef, s.kit)}</span>` : '<i>選廚師</i>'}</button>
          <button class="dp46-cell kit ${K ? 'set' : ''}" data-act="dp46" data-k="open" data-v="kit" data-i="${i}"><small>道具</small>${K ? `<span class="dp46-v">${this.kitIcon(s.kit)}<b>${K.name}</b>${K.sm ? `<span class="chip">${K.sm}</span>` : ''}</span>` : '<i>不用</i>'}</button>
        </div>
      </div>`;
    }).join('');
    const sideRows = (dm.side || []).map(sd => { const S = DUEL_JUDGES[sd.id]; return `<div class="dp46-row ${intel >= 1 ? '' : 'unk'}"><span class="dp46-ico">${this.sideFace ? this.sideFace(sd.id) : S.icon}</span><b>${S.name}</b><span>${intel >= 1 ? U.esc(this.sidePref(sd)) : '偏好還沒打聽到（晚上可以跟住客打聽）'}</span></div>`; }).join('');
    const ready = this.slots.every(s => s.rid && s.chef);
    const box = document.querySelector('#modal .modal-body'), top = box ? box.scrollTop : 0;
    const again = !!document.querySelector('#modal.show .dp46');   // 已經開著：重畫時不要再跳一次
    UI.modal(`<div class="duel duel2 dp46">
      <h2>🍳 經營系踢館 — 排菜與廚師</h2>
      <div class="duel-theme"><img class="pt small" src="${portraitURL(J.look, 3)}" alt="">
        <div><small>${U.esc(J.name)}的需求</small>${this.panelLines(dm).map(t => `<div>「${U.esc(t)}」</div>`).join('')}</div></div>
      ${this.ruleBadges()}
      ${sideRows ? `<div class="dp46-panel"><div class="dp46-pt">副審</div>${sideRows}</div>` : ''}
      <div class="duel-opp">對手：${this.opp.map(o => `<span>${U.esc(o.chef)}</span>`).join('、')}${intel >= 2 ? '' : '<small>（招牌菜與弱項還沒打聽到）</small>'}</div>
      <div class="dp46-cards ${intel >= 2 ? 'tags' : ''}">${cards}</div>
      <p class="hint">三道菜的種類不要重複，熟練不到 ${DUEL_MASTERY.raw} 的菜算生疏。${many ? '每位廚師只能掌勺一道。' : '同一個人連續掌勺會累。'}</p>
    </div>`, [{ text: ready ? '🍽 上菜！' : `還差 ${this.slots.filter(s => !s.rid || !s.chef).length} 道沒排好`, cls: 'primary', disabled: !ready, fn: () => { this.sheet = null; this.go(); } }], { noClose: true, wide: true, cls: 'dp46-wide' + (again ? ' dp46-again' : '') });
    const nb = document.querySelector('#modal .modal-body'); if (nb && top) nb.scrollTop = top;
    if (this.sheet) this.drawSheet();
  },
  // 選單（蓋在排菜畫面上面）
  drawSheet() {
    const root = document.getElementById('modal'), sh = this.sheet; if (!root || !sh) return;
    const i = sh.i, s = this.slots[i], dm = this.dm;
    const at = (j) => `<em class="dp46-at">第 ${j + 1} 道</em>`;
    let title = '', bar = '', list = '';
    if (sh.kind === 'dish') {
      title = '選菜';
      const known = Object.keys(G.recipes).sort((a, b) => RECIPE[b].tier - RECIPE[a].tier || G.recipes[b].mastery - G.recipes[a].mastery);
      const cats = DUEL_CATS.filter(c => known.some(id => RECIPE[id].cat === c));
      if (sh.cat && !cats.includes(sh.cat)) sh.cat = '';
      const want = dm.want ? dm.want[i] : dm.cat;
      // v167（作者 2026-12-20：「比試選菜時，要可以看哪道有主題的材料」）：有主題食材的題目，種類前面多一顆「🥇 食材名」，
      //   按下只列出用到它的菜（可以再跟種類一起篩）；菜名旁的標籤直接寫食材名
      const feat = dm.feat && INGREDIENTS[dm.feat], hasF = (id) => !!(feat && RECIPE[id].ing[dm.feat]);
      if (!feat) sh.feat = false;
      const pool = sh.feat ? known.filter(hasF) : known;
      const featChip = feat ? `<button class="fchip feat ${sh.feat ? 'on' : ''}" data-act="dp46" data-k="feat">🥇 ${U.esc(feat.name)}<small>${known.filter(hasF).length}</small></button>` : '';
      bar = `<div class="dp46-bar">${featChip}${[['', '全部', pool.length], ...cats.map(c => [c, c, pool.filter(id => RECIPE[id].cat === c).length])].map(([v, name, n]) => `<button class="fchip ${(sh.cat || '') === v ? 'on' : ''} ${v && v === want ? 'want' : ''}" data-act="dp46" data-k="cat" data-v="${v}">${name}<small>${n}</small></button>`).join('')}</div>`;
      const none = sh.feat ? `<p class="hint">${sh.cat ? '這個種類' : '學會的菜裡'}沒有用到${U.esc(feat.name)}的菜。</p>` : '<p class="hint">這個種類還沒有學會的菜。</p>';
      // 已經選了掌勺的人就看那個人；還沒選就看店裡手藝最好的那一位做不做得來
      const best = Math.max(0, ...this.chefs().map(c => this.cookOf(c, s.kit)));
      const short = (id) => (s.chef ? this.short(id, s.chef, s.kit) : best < this.needOf(id)) ? '<em class="dk-short">手藝不足</em>' : '';
      list = `<div class="dp46-list dishes">${pool.filter(id => !sh.cat || RECIPE[id].cat === sh.cat).map(id => {
        const r = RECIPE[id], m = G.recipes[id].mastery, j = this.slots.findIndex(x => x.rid === id);
        const tb = this.isTaboo(id), ft = hasF(id);   // v170：犯忌口、用到主題食材的菜換底色、右上角蓋章
        const stamp = tb || ft ? `<span class="st170-box">${tb ? '<span class="st170 taboo">忌口</span>' : ''}${ft ? `<span class="st170 feat">🥇 ${U.esc(feat.name)}</span>` : ''}</span>` : '';
        return `<button class="duel-dish ${j === i ? 'cur' : ''}${ft ? ' feat170' : ''}${tb ? ' taboo170' : ''}" data-act="dp46" data-k="dish" data-v="${id}">
          ${stamp}${iconImg(id, 28)}
          <div class="dn"><b>${r.name}</b> <span class="tier">${'★'.repeat(r.tier)}</span>${j >= 0 && j !== i ? at(j) : ''}${short(id)}<div>${r.tags.map(t => t === dm.taboo ? `<span class="tg170-no">${UI.tagChip(t)}</span>` : UI.tagChip(t, (dm.tags || []).includes(t))).join('')}${UI.cuChip(r.cuisine)}<span class="chip ${r.cat === want ? 'hit' : ''}">${r.cat}</span></div></div>
          <div class="ds ${m < DUEL_MASTERY.raw ? 'raw' : m >= 80 ? 'ripe' : ''}">熟練<br><b>${Math.floor(m)}</b></div>
        </button>`; }).join('') || none}</div>`;
    } else if (sh.kind === 'chef') {
      title = '選掌勺廚師';
      list = `<div class="dp46-list chefs">${this.chefs().map(id => {
        const c = G.companions[id], sp = State.specOf(id), j = this.slots.findIndex(x => x.chef === id);
        return `<button class="chef-card ${j === i ? 'cur' : ''}" data-act="dp46" data-k="chef" data-v="${id}">
          <img class="pt" src="${portraitURL(LOOKS[id], 3)}" alt="">
          <div><b>${U.esc(State.name(id))}</b>${j >= 0 && j !== i ? at(j) : ''}${s.rid && State.specMatch(id, s.rid) ? '<em class="dk-sig">拿手</em>' : ''}${this.shortTag(s.rid, id, s.kit)}<div class="sub">廚藝 <b>${Math.round(c.attr.cook * 10)}</b></div><div class="sub">拿手：${[...sp.cu, ...sp.cat].join('、') || '沒有'}</div></div>
        </button>`; }).join('')}</div>`;
    } else {
      title = '選臨場道具';
      const have = DUEL_KIT_ORDER.filter(k => this.kitN(k) > 0);
      list = `<div class="dp46-list kits">
        <button class="dp46-kit ${s.kit ? '' : 'cur'}" data-act="dp46" data-k="kit" data-v=""><b>不用</b></button>
        ${have.map(k => { const d = DUEL_KIT[k], left = this.kitLeft(k, i), fit = this.kitFits(k, s.rid); return `<button class="dp46-kit ${s.kit === k ? 'cur' : ''}" data-act="dp46" data-k="kit" data-v="${k}" ${left > 0 && fit ? '' : 'disabled'}><span class="dp46-ico">${this.kitIcon(k, 24)}</span><b>${d.name}</b><small>${fit ? d.desc : `${d.desc}（${s.rid ? '這道菜' : '這一場'}用不上）`}</small><em>剩 ${Math.max(0, left)}</em></button>`; }).join('')}
        ${have.length ? '' : '<p class="hint">手上沒有臨場道具。行商來的時候有賣；每月的料理踢館贏了，評審也會送一件。</p>'}
      </div>`;
    }
    const filled = sh.kind === 'dish' ? s.rid : sh.kind === 'chef' ? s.chef : null;
    const old = root.querySelector('.dp46-sheet'), keep = old && old.dataset.kind === sh.kind ? (old.querySelector('.dp46-list') || {}).scrollTop || 0 : 0;
    if (old) old.remove();
    root.insertAdjacentHTML('beforeend', `<div class="dp46-sheet" data-kind="${sh.kind}"><div class="dp46-box">
      <div class="dp46-head"><div><b>${title}</b><span>${this.courseHead(i)}</span></div><button class="dp46-x" data-act="dp46" data-k="close" aria-label="關閉">×</button></div>
      ${sh.kind === 'dish' ? this.ruleBadges(true) : ''}${bar}${list}
      <div class="dp46-foot">${filled ? `<button class="btn" data-act="dp46" data-k="clear">清空這一格</button>` : ''}<button class="btn" data-act="dp46" data-k="close">返回</button></div>
    </div></div>`);
    const nl = root.querySelector('.dp46-sheet .dp46-list'); if (nl && keep && sh.keep) nl.scrollTop = keep;
    sh.keep = false;
  },
  act46(ds) {
    const k = ds.k, sh = this.sheet;
    if (k === 'open') { this.sheet = { i: +ds.i, kind: ds.v, cat: '' }; return this.drawSheet(); }
    if (!sh) return;
    const s = this.slots[sh.i];
    if (k === 'close') { this.sheet = null; return this.pickUI(); }
    if (k === 'cat') { sh.cat = ds.v || ''; return this.drawSheet(); }
    if (k === 'feat') { sh.feat = !sh.feat; return this.drawSheet(); }   // v167：只看用到主題食材的菜
    if (k === 'clear') { if (sh.kind === 'dish') delete s.rid; else if (sh.kind === 'chef') delete s.chef; this.sheet = null; return this.pickUI(); }
    if (k === 'dish') {
      const j = this.slots.findIndex(x => x.rid === ds.v);
      if (j >= 0 && j !== sh.i) { if (s.rid) this.slots[j].rid = s.rid; else delete this.slots[j].rid; }   // 別道已經選了：兩道對調
      s.rid = ds.v;
      for (const x of this.slots) if (x.kit && x.rid && !this.kitFits(x.kit, x.rid)) delete x.kit;   // v245：換了菜，道具用不上就收回來
      this.sheet = s.chef ? null : { i: sh.i, kind: 'chef', cat: '' };   // 還沒選廚師就接著選
      return this.pickUI();
    }
    if (k === 'chef') {
      const j = this.slots.findIndex(x => x.chef === ds.v);
      if (j >= 0 && j !== sh.i && this.chefs().length >= 3) { if (s.chef) this.slots[j].chef = s.chef; else delete this.slots[j].chef; }
      s.chef = ds.v;
      this.sheet = null;
      return this.pickUI();
    }
    if (k === 'kit') {
      if (ds.v && this.kitLeft(ds.v, sh.i) <= 0) return;
      if (ds.v) s.kit = ds.v; else delete s.kit;
      this.sheet = null;
      return this.pickUI();
    }
  },
});

if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined' || typeof Duel === 'undefined') return;
  UI.onAct('dp46', function (a, ds, _el, next) {
    if (a === 'dp46') { Duel.act46(ds); return; }
    return next();
  }, 'v46duel.js');
  // 點到選單外面的暗處就收起來
  document.addEventListener('click', (e) => {
    if (Duel.sheet && e.target.classList && e.target.classList.contains('dp46-sheet')) { Duel.sheet = null; Duel.pickUI(); }
  });
  // 關掉畫面（上菜）時，選單也一起收掉
  const cm0 = Layers.below('UI.closeModal', 'v46duel', UI);
  Layers.add('UI.closeModal', 'v46duel', function () { Duel.sheet = null; return cm0.apply(this, arguments); }, UI);
});
