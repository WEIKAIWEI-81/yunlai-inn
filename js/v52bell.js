// ============================================================
//  v52bell：雲海天闕改稿進遊戲（鍾晚是天闕的更夫，頭目改成「雷閣舊主」，敵人 id 仍是 bellsoul）
//  ・新場景（句子由 docs/story-tool/build/gen52_bell.js 從 story.json 產生，放在下面的資料區）
//      nd-2-1 打倒雷閣舊主的隔天早上，鍾晚登場 → 換掉 LEGENDS.zhongwan.intro
//      nd-2-2 九霄鸞鳥平息的隔天早上，顧曲登場 → 換掉 LEGENDS.guqu.intro
//      nz-1-1 陪鍾晚回雲海天闕 → 接在鍾晚專屬支線第 3 步原本的句子前面（事件順序不同的版本也一樣）
//      nz-4-9 蘇嵐夜裡傳授自創的「蘇嵐劍訣」 → 換掉 MateQuest.teachLines（時機不變）
//  ・技能改名（id 與數值都不動）
//      少掌櫃：青嵐劍訣 → 蘇嵐劍訣（蘇嵐自己的師門招式「青嵐劍訣」照舊）
//      鍾晚：光陰回溯 → 報平安、無始 → 巡更
//      魄練過的等級（G.skLv）是用技能名字記的：讀到舊名字時搬到新名字
//  ・不在這次可改清單裡的幾個舊檔，還在講舊設定的文字，在這裡換掉（戀人同行台詞、夜探組合名、成就名、任務提示）
//  （載入順序：… → v52saga → v52bell → v52boss）
// ============================================================

// <gen52_bell> 以下由 docs/story-tool/build/gen52_bell.js 從 story.json 產生，請不要手改
const V52_BELL_LINES = {
  // 鍾晚登場（打倒雷閣舊主的隔天早上）
  'nd-2-1': [
    ['narr', '打倒雷閣舊主的隔天早上，客棧門口站著一位穿月白長衫的女子，腰間掛著一枚小銅鈴。她看著門檻，一直沒有跨進來。'],   // nd-2-1-0
    ['zhongwan', '早安。我叫鍾晚，在雲海天闕守更。雷閣舊主一倒，雲階才頭一回騰出下山的路，我就順著你們的腳步跟下來了。'],   // nd-2-1-1
    ['player', '妳跟著我們走了一整夜嗎？那怎麼站在門檻外不進來？'],   // nd-2-1-2
    ['zhongwan', '更夫只管黑夜的事，天亮以後該做什麼，我從沒經歷過……不敢隨便跨進去。掌櫃的，人間的明天，到底是什麼樣子？'],   // nd-2-1-3
    ['player', '明天嘛，一樣要早起買菜、卸門板，跑堂的偶爾會撞翻兩張桌子，客人多的時候還會為了一盤紅燒肉吵起來。妳先進來吃飯吧，吃飽了再留下來自己看。'],   // nd-2-1-4
    ['zhongwan', '好，那我就進去吃飯。我正好想找一道好吃的菜，帶回去給天闕上睡著的仙人。'],   // nd-2-1-5
    ['narr', '更夫鍾晚住了下來。晚上可以去和她談談。'],   // nd-2-1-6
  ],
  // 顧曲登場（九霄鸞鳥平息的隔天早上）
  'nd-2-2': [
    ['narr', '九霄鸞鳥平息下來的隔天早上，客棧門口站著一位青衣人。他懷裡抱著一把琵琶，琵琶上斷了一根弦。'],   // nd-2-2-0
    ['guqu', '早。我是瑤闕的樂師，名叫顧曲。這三百年來，我每天傍晚都替那隻鸞鳥彈同一首曲子。'],   // nd-2-2-1
    ['guqu', '可是現在鸞鳥已經不需要我彈琵琶了。瑤闕的大殿又空空的，我不管彈什麼都只聽得到回音。'],   // nd-2-2-2
    ['player', '你就這麼抱著把斷了弦的琵琶下山了？'],   // nd-2-2-3
    ['guqu', '那根斷弦，就先留著吧。瑤闕太大，怎麼彈都只剩回音，連咳嗽一聲都能傳回來三遍。聽說人間的客棧每天都很熱鬧，我就想來找個有人聽曲子的地方。'],   // nd-2-2-4
    ['player', '這裡是真的很吵。你就先住下來吧，至於聽不聽得慣，等過幾天再說。'],   // nd-2-2-5
    ['narr', '九霄樂師顧曲住了下來。晚上可以去和他談談。'],   // nd-2-2-6
  ],
  // 鍾晚專屬支線第 3 步開頭（陪她回雲海天闕）
  'nz-1-1': [
    ['narr', '客棧忙完的那個晚上，你陪鍾晚回到了雲海天闕。雷閣舊主已經不在了，所以往望更樓的路上沒有東西擋著你們。'],   // nz-1-1-0
    ['narr', '經過漏刻長廊的時候，鍾晚停了下來。她以前每晚添水的那幾只漏壺，也已經不滴了。'],   // nz-1-1-1
    ['zhongwan', '我才離開幾十天，這幾只漏壺就乾了。可是旁邊那些漏壺的壺底都結了水垢，它們到底乾了多久，我以前從來沒有想過。'],   // nz-1-1-2
    ['narr', '她走到望更樓的門前。這扇門她每一夜都會經過，卻從來沒有碰過。'],   // nz-1-1-3
    ['zhongwan', '少掌櫃，更夫的規矩是不能敲仙人的門，也不能進仙人的屋子。可是今天，我要壞一次規矩。'],   // nz-1-1-4
    ['narr', '她敲了三下門，等了很久，沒有人應。她把門推開，門軸響得很大聲，她自己嚇得縮了一下肩膀。'],   // nz-1-1-5
    ['narr', '屋裡有一張床，被子摺得很整齊，上面的灰厚到看不出被面的顏色。床頭的漏壺是乾的，壺底結了一圈白色的水垢。'],   // nz-1-1-6
    ['zhongwan', '被褥摺得方方正正的。……原來不是睡著了，是早就出遠門了。'],   // nz-1-1-7
    ['narr', '她又去了九霄雷閣。桌上那盤沒下完的棋還在，棋盤上長了青苔，棋子被青苔黏住，拿不起來。'],   // nz-1-1-8
    ['zhongwan', '這盤棋我從窗外看了很多年。我以為下棋的仙人只是睡了，醒來還要接著下。'],   // nz-1-1-9
    ['zhongwan', '青苔都把棋子咬死了。少掌櫃，他們不是睡了，是搬走了……搬走很久很久了。'],   // nz-1-1-10
    ['player', '他們走的時候，沒有人來跟妳說一聲嗎？'],   // nz-1-1-11
    ['zhongwan', '沒有。我都是等到夜深了才出來巡更，大家白天收拾行李，忘了跟更夫說一聲，也不奇怪。我不怪他們。'],   // nz-1-1-12
    ['zhongwan', '我只是想算一算，我替一座沒有人的城報了多少夜的更，可是我算不出來。'],   // nz-1-1-13
    ['narr', '她爬上望更樓的樓頂，把掛在木架上的那口小鐘取下來，抱在懷裡。'],   // nz-1-1-14
    ['narr', '下雲階以前，她替第一級的那盞燈添了油，把它點亮了。'],   // nz-1-1-15
    ['zhongwan', '我知道不會有人回來看這盞燈。可是我走了以後，這裡就連一個醒著的人都沒有了，我想留一盞燈給它。'],   // nz-1-1-16
    ['player', '等燈油燒完了，我們再一起上來添。我們回去吧，客棧那邊快要三更了，今晚還沒有人替大家報更呢。'],   // nz-1-1-17
    ['narr', '下雲階的時候，她還是踮著腳走，一千級台階，一級也沒有踩出聲音。'],   // nz-1-1-18
  ],
  // 蘇嵐夜裡傳授「蘇嵐劍訣」
  'nz-4-9': [
    ['narr', '夜深了，後院傳來揮劍的破風聲。蘇嵐看到你，就把劍收起來，朝你招了招手。'],   // nz-4-9-0
    ['qing', '{P}，你過來一下，把這根竹枝拿好。'],   // nz-4-9-1
    ['qing', '我要教你的這一招，青嵐山上可學不到，是我夜裡打烊後自己在後院琢磨出來的野路子。'],   // nz-4-9-2
    ['qing', '師門的劍一往無前，這招卻能收能放，是我端熱湯端久了，手腕自己悟出來的！'],   // nz-4-9-3
    ['qing', '青嵐劍訣是師門的，不能外傳。可是這一招是我自己的，我想教誰就教誰！'],   // nz-4-9-4
    ['player', '這一招有名字嗎？'],   // nz-4-9-5
    ['qing', '還、還沒想好……就叫「蘇嵐劍訣」！你不准笑！'],   // nz-4-9-6
    ['qing', '看好了，肩膀要放鬆，手腕要靈活，劍尖要跟著呼吸走。一、二、刺！'],   // nz-4-9-7
    ['narr', '蘇嵐握著你的手腕，一招一式地帶著你練了三遍。到了第三遍，竹枝「咻」地響了一聲。'],   // nz-4-9-8
    ['qing', '嘿嘿，有模有樣嘛！以後晚上出門，不准再躲在我後面了。'],   // nz-4-9-9
  ],
};
// </gen52_bell>

const V52Bell = {
  // [誰, 舊名字, 新名字]
  RENAME: [['player', '青嵐劍訣', '蘇嵐劍訣'], ['zhongwan', '光陰回溯', '報平安'], ['zhongwan', '無始', '巡更']],
  L(sid) { return ((typeof V52_BELL_LINES !== 'undefined' && V52_BELL_LINES[sid]) || []).map(l => [...l]); },
  // 魄練過的等級：舊名字搬到新名字（兩邊都有就取高的）
  skMig(id) {
    const m = typeof G !== 'undefined' && G && G.skLv && G.skLv[id];
    if (!m) return;
    for (const [who, a, b] of V52Bell.RENAME) if (who === id && m[a] != null) { m[b] = Math.max(m[b] || 1, m[a] || 1); delete m[a]; }
  },
};

(function () {
  const L = V52Bell.L;

  // ---------- 一、登場：鍾晚、顧曲 ----------
  if (typeof LEGENDS !== 'undefined') {
    if (LEGENDS.zhongwan && L('nd-2-1').length) LEGENDS.zhongwan.intro = L('nd-2-1');
    if (LEGENDS.guqu && L('nd-2-2').length) LEGENDS.guqu.intro = L('nd-2-2');
  }

  // ---------- 二、鍾晚專屬支線第 3 步：先陪她回天闕 ----------
  const zq = typeof MATE_QUESTS !== 'undefined' && MATE_QUESTS.zhongwan;
  const s3 = zq && zq.steps && zq.steps[2];
  if (s3 && !s3._v52 && L('nz-1-1').length) {
    s3._v52 = true;
    const pre = (x) => (Array.isArray(x) ? [...L('nz-1-1'), ...x] : x);
    if (typeof s3.lines === 'function') { const f = s3.lines; s3.lines = function () { return pre(f.apply(this, arguments)); }; }
    else s3.lines = pre(s3.lines);
    for (const a of s3.alt || []) a.lines = pre(a.lines);   // v35order：羈絆事件先掛了銅鈴的版本
  }

  // ---------- 三、蘇嵐傳授的是她自創的「蘇嵐劍訣」 ----------
  if (typeof MateQuest !== 'undefined' && L('nz-4-9').length) MateQuest.teachLines = function () { return L('nz-4-9'); };

  // ---------- 四、技能改名 ----------
  // 報平安的出招樣子（v53）：舉起梆子敲兩下，提燈升到大家頭上，暖光一圈一圈漫開
  if (typeof VFX !== 'undefined' && typeof FX !== 'undefined' && FX.seg && !VFX.baoping) {
    const CL = (v) => Math.max(0, Math.min(1, v)), seg = FX.seg, lerp = (a, b, u) => a + (b - a) * u;
    const PX = (g, rows, pal, x, y, s, a) => {
      if (a <= 0) return;
      g.globalAlpha = CL(a);
      const w = rows[0].length, h = rows.length, ox = Math.round(x - w * s / 2), oy = Math.round(y - h * s / 2);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = rows[j][i]; if (c === '.') continue; g.fillStyle = pal[c]; g.fillRect(ox + i * s, oy + j * s, s, s); }
    };
    const LANT = ['..k..', '.kkk.', 'rrrrr', 'rryrr', 'ryyyr', 'rryrr', 'rrrrr', '.kkk.', '..y..'];
    const LP = { k: '#4a2a1a', r: '#d8482a', y: '#ffe08a' };
    const snd = (e, k, n) => { if (FX.once) FX.once(e, '♪' + k, () => { if (typeof Sfx !== 'undefined' && Sfx.play && !(typeof Explore !== 'undefined' && Explore.run && Explore.run.fast)) Sfx.play(n); }); };
    const IMPB = 0.5;
    VFX.baoping = (g, e, p) => {
      const c = e.from, party = e.party && e.party.length ? e.party : [c];
      const xs = party.map((m) => m.x), mx = (Math.min(...xs) + Math.max(...xs)) / 2, span = Math.max(...xs) - Math.min(...xs) + 40;
      const a = 1 - seg(p, 0.85, 1);
      // 梆子：舉起來，敲兩下
      if (p < 0.4) {
        const down = [0.12, 0.26].some((t) => p >= t && p < t + 0.05);
        const bx = c.x + 8, by = c.y - 30 - (down ? 0 : 3), ba = Math.min(1, p * 8) * (1 - seg(p, 0.32, 0.4));
        g.globalAlpha = CL(ba); g.fillStyle = '#8a5a2a'; g.fillRect(bx - 5, by - 2, 10, 4); g.fillStyle = '#c08a48'; g.fillRect(bx - 5, by - 2, 10, 1); g.fillStyle = '#5a3a1a'; g.fillRect(bx - 1, by + 2, 2, 6);
        for (const t of [0.12, 0.26]) { const q = seg(p, t, t + 0.14); if (q > 0 && q < 1) FX.ring(g, bx, by, 3 + q * 12, 1, '#fff0c0', (1 - q) * ba); }
      }
      if (p >= 0.12) snd(e, 'bp1', 'x_thunk');
      if (p >= 0.26) snd(e, 'bp2', 'x_thunk');
      // 提燈：升到大家頭上，暖光一圈一圈漫開
      const o = seg(p, 0.2, 0.45);
      if (o > 0) {
        const lx = lerp(c.x, mx, o), ly = lerp(c.y - 30, 60, o);
        if (FX.glow) FX.glow(g, lx, ly, 10 + 14 * o, '#ffb050', 0.45 * a);
        PX(g, LANT, LP, lx, ly, 2, a);
        for (let k = 0; k < 3; k++) { const q = seg(p, 0.3 + k * 0.1, 0.75 + k * 0.08); if (q > 0 && q < 1) FX.ring(g, lx, ly, 6 + q * span * 0.7, 2, '#ffd890', (1 - q) * 0.7 * a); }
      }
      if (p >= IMPB) {
        snd(e, 'bpheal', 'x_heal_warm');
        const r = seg(p, IMPB, 1);
        if (FX.heal) FX.heal(g, e, CL(r), ['#ffb050', '#fff0c0', '#ffd890']);
        party.forEach((m, i) => PX(g, LANT, LP, m.x + Math.sin(e.t * 3 + i) * 3, m.y - 28 - r * 14, 1, (1 - r) * a));
      }
      g.globalAlpha = 1;
      return {};
    };
    if (typeof VFX_LIFE !== 'undefined') VFX_LIFE.baoping = 1.7;
    if (typeof Explore !== 'undefined' && Explore.fxImp) Explore.fxImp.baoping = IMPB;
    const wind = () => { if (typeof SFX_VFX !== 'undefined') SFX_VFX.baoping = 'wu_bell'; };
    wind();
    if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', wind);
  }
  const hasVfx = (k) => typeof VFX !== 'undefined' && !!VFX[k];
  // 少掌櫃的蘇嵐劍訣（說明在戀人時會換成加強版，見 v45love：兩種都換掉開頭）
  const P = typeof PLAYER_SKILLS !== 'undefined' && PLAYER_SKILLS.qinglan;
  if (P && P.name !== '蘇嵐劍訣') {
    const fix = (t) => (typeof t === 'string' ? t.replace(/^蘇嵐親授的清風劍路/, '蘇嵐自己琢磨出來、親手教你的一招').replace(/^蘇嵐留下的劍訣。/, '蘇嵐自己琢磨出來、親手教你的一招：') : t);
    const d = Object.getOwnPropertyDescriptor(P, 'desc');
    if (d && d.get) Object.defineProperty(P, 'desc', { enumerable: true, configurable: true, get() { return fix(d.get.call(this)); }, set(v) { if (d.set) d.set.call(this, v); } });
    else P.desc = fix(P.desc);
    P.name = '蘇嵐劍訣';
    if (hasVfx('qinglan')) P.vfx = 'qinglan';   // 出招的樣子照舊（原本是靠名字對到的）
  }
  // 鍾晚：報平安、巡更（bellkeeper.js 已經改名；這裡補上原本靠舊名字對到的全隊回復與出招樣子）
  const ZS = typeof CHAR_SKILLS !== 'undefined' && CHAR_SKILLS.zhongwan && CHAR_SKILLS.zhongwan.skills;
  if (ZS) {
    const hp42 = typeof HP42 !== 'undefined';
    const heal = ZS.find(s => s.name === '報平安' || s.name === '光陰回溯');
    if (heal) {
      heal.name = '報平安';
      heal.reqText = '鍾晚好感 60（願意替大家報一聲平安）';
      heal.desc = hp42 ? '輕輕敲一下小鐘，替大家報一聲平安，全隊回復生命（每場一次）' : '輕輕敲一下小鐘，替大家報一聲平安，回復生命（每場一次）';
      if (hp42) { heal.all = true; delete heal.one; if (HP42.KIND) HP42.KIND['報平安'] = 'all'; }
      if (hasVfx('baoping')) heal.vfx = 'baoping'; else if (hasVfx('huisu')) heal.vfx = 'huisu';
    }
    const ward = ZS.find(s => s.name === '無始');
    if (ward) ward.name = '巡更';
  }
  // 技能圖示（v47skill 用名字查圖形；這裡只補新名字）
  if (typeof SKI47 !== 'undefined' && SKI47.GLYPH) Object.assign(SKI47.GLYPH, {
    蘇嵐劍訣: ['sword', 0, ['#86c46a', '#3c6e3a', '#f4fff0']],
    報平安: ['bell', 0, ['#e8b84a', '#8a5820', '#fff4d0']],
    巡更: ['lantern', 0, ['#e89a40', '#7a4a2a', '#fff4b0']],
  });
  // 魄等級：讀到的時候順手搬名字
  if (typeof Soul !== 'undefined' && Soul.lv && !Soul._v52) {
    const lv0 = Soul.lv;
    Soul.lv = function (id) { try { V52Bell.skMig(id); } catch (e) { } return lv0.apply(this, arguments); };
    Soul._v52 = true;
  }

  // ---------- 五、別的檔案裡還在講舊設定的文字 ----------
  if (typeof LOVE_LINES !== 'undefined' && LOVE_LINES.zhongwan) LOVE_LINES.zhongwan.rest = '以前我一個人在天闕報更，累了也沒有人知道。現在累了，可以跟你說。';
  if (typeof COMBO_SOLO !== 'undefined' && Array.isArray(COMBO_SOLO.zhongwan)) COMBO_SOLO.zhongwan[0] = '天闕更夫';
  if (typeof ACHVS !== 'undefined') { const a = ACHVS.find(x => x.id === 'zhongwan'); if (a) a.name = '更夫下凡'; }
  if (typeof HINT39_PEND !== 'undefined') HINT39_PEND['zhongwan.2'] = '你答應過要陪鍾晚回天闕。等客棧這幾天忙完，先讓她在客棧上工一陣子吧。';

  // 換過的句子要讓性別標記重新掃一次
  if (typeof GenderText !== 'undefined') GenderText.store = null;
})();
