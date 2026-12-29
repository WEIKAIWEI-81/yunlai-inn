// ===== [v236out] 戀人結局最後一起出遊 22 段的走位，加上出遊和七夕的 CG 放在哪幾句 =====
// 用途：作者 2026-12-29「全部一起裝」。這是介面包的第八包（ui-07 超過 600 KB，不再加）
//  ・台詞在 story-03.js 的 LOVE_PLACE；背景和道具在 art-10.js 的 [v236outbg]；CG 特效在 art-10.js 的 [v236cgfx]；圖是 img/cg/out_夥伴-m、-f
//  ・年底的長對話裡，出遊那一段會切出來自己演一場（ui-06 的 Play140.trip），前後各轉場一次
//  ・play(夥伴, 第一句, 分鐘, 開場站位, [[哪一句, [動作], 'with']…])：動作的寫法跟其他演出表一樣（ui-06 的 Play140.H、art-07 的 ACT），同一個人的動作照順序做、不同的人同時做
//    開場站位寫 put、face、sit、floor、kneel、back、flag（一亮起來就要有的記號），換場景的時候就放好；其他動作等亮了才做
//  ・改台詞的話，這裡對句子的 /…/ 和下面 Cg233.T 的句子要一起改（tools/check.js 會檢查）
(function () {
  const { flow, ent, set, off, leap, spin, scoot, snd } = Play140.H;
  const play = (id, when, min, start, cue) => {
    const open = {}, flag = [], rest = [], POSE = { floor: 'floor', sit: 'sitEdge', kneel: 'kneel' };
    for (const a of start) {
      const W = [].concat(a[1]);
      if (a[0] === 'put') open[a[1]] = { ...a[2] };
      else if (a[0] === 'face') W.forEach((w) => { open[w].face = a[2]; });
      else if (POSE[a[0]]) W.forEach((w) => { open[w].pose = POSE[a[0]]; });
      else if (a[0] === 'back') open[a[1]].back = true;
      else if (a[0] === 'flag') flag.push(...a.slice(1));
      else rest.push(a);
    }
    Play140.S.push({ first: true, when, scene: 'out_' + id, min, auto: false, open, flag, start: rest, cue: cue.map(([m, A, w]) => [m, flow(A), ...(w ? [w] : [])]) });
  };

  // ---------- 阿蓮 ----------
  play('lian', /阿蓮就拉著你到了桃溪碼頭/, 420, [['put', 'o:船家大叔', { x: 262, y: 131 }], ['face', 'o:船家大叔', 'L'], ['put', 'lian', { x: 318, y: 156 }], ['put', 'player', { x: 332, y: 157 }], ['face', ['lian', 'player'], 'L']], [
    [/阿蓮就拉著你到了桃溪碼頭/, [['go', 'lian', { x: 152, y: 148 }, { run: true, face: 'L' }], ['go', 'player', { x: 176, y: 153 }, { run: true, face: 'L' }]], 'with'],
    [/我娘天還沒亮就會到河邊洗菜/, [['face', 'lian', 'R']]],
    [/她在石階上蹲下來/, [['seq', ['face', 'lian', 'L'], ['go', 'lian', { x: 150, y: 142 }, { face: 'L' }], ['loop', 'lian', 'f_weed'], set('wash'), snd('x_splash', 0.35)]], 'with'],
    [/我來洗，妳在旁邊教我/, [['go', 'player', { x: 168, y: 146 }, { face: 'L' }]]],
    [/你會把葉子搓爛的/, [['face', 'lian', 'R'], ['headshake', 'lian']]],
    [/我一直想帶一個人來這裡/, [off('wash'), ['loop', 'lian', null], ['stand', 'lian'], ['go', 'lian', { x: 150, y: 148 }, { face: 'R' }]]],
    [/那以後每天早上，我都陪妳來/, [['face', 'player', 'L']], 'with'],
    [/她把籃子遞過來/, [['go', 'lian', { x: 146, y: 152 }, { face: 'R' }], ['go', 'player', { x: 166, y: 152 }, { face: 'L' }], set('both')], 'with'],
    [/兩個人的倒影並排/, [set('clear')], 'with'],
    [/船上的大叔喊了一聲/, [['loop', 'o:船家大叔', 'f150_wave'], ['wait', 0.5], ['face', ['lian', 'player'], 'R']], 'with'],
    [/挑肥的，中午熬湯/, [['jump', 'lian'], ['loop', 'lian', 'f150_wave']]],
    [/她喊得比大叔還響/, [['loop', 'o:船家大叔', null], ['wait', 0.9], ['loop', 'lian', null], ['face', 'lian', 'player'], ['emote', 'lian', '!', 0.9], ['wait', 0.7], ['face', 'lian', 'L'], ['loop', 'lian', 'r150_cover'], ['emote', 'lian', '♥', 3], ['face', 'player', 'L']], 'with'],
  ]);

  // ---------- 蘇嵐 ----------
  const stair = (x) => ({ x, y: Math.round(167 - (196 - x) * 0.4) });
  play('qing', /一口氣跑上了山道/, 1350, [['put', 'player', { x: 236, y: 172 }], ['put', 'qing', { x: 210, y: 170 }], ['face', ['player', 'qing'], 'L']], [
    [/一口氣跑上了山道/, [['seq', ['go', 'qing', stair(92), { run: true }], ['face', 'qing', 'R'], ['loop', 'qing', 'f150_wave']], ['go', 'player', stair(190), { face: 'L' }]], 'with'],
    [/石階上全是冰/, [['loop', 'qing', null], ['go', 'player', stair(178), { slow: true, face: 'L' }]]],
    [/冰算什麼/, [['face', 'qing', 'L'], ['go', 'qing', stair(80), { run: true }]]],
    [/腳下一滑/, [['seq', snd('ex_ice', 0.6), leap('qing', stair(88).x, stair(88).y, 4, 0.22), ['emote', 'qing', '!', 1], ['kneel', 'qing'], ['item', 'qing', 'blade', 1.6], ['tremble', 'qing', 0.5], ['wait', 0.6], ['stand', 'qing'], ['face', 'qing', 'R'], ['emote', 'qing', '汗', 1.8]]], 'with'],
    [/又往下跑回來兩階/, [['go', 'qing', { x: stair(178).x - 10, y: stair(178).y - 3 }, { run: true, face: 'R', pass: true }]], 'with'],
    [/剛才是誰叫我快一點的/, [['face', 'player', 'qing']], 'with'],
    [/剛才那個不算/, [['emote', 'qing', '汗', 1.6], ['face', 'qing', 'L']]],
    [/山道兩旁的舊劍在風裡/, [set('ring'), snd('ex_ting', 0.4), ['go', 'qing', { x: 74, y: stair(74).y - 1 }, { slow: true, pass: true }], ['go', 'player', { x: 86, y: stair(86).y + 1 }, { slow: true, pass: true }]], 'with'],
  ]);

  // ---------- 白墨 ----------
  play('mo', /白墨在最角落的舊書攤前停下了腳步/, 1400, [['put', 'mo', { x: 22, y: 152 }], ['put', 'player', { x: 6, y: 155 }], ['face', ['mo', 'player'], 'R']], [
    [/白墨在最角落的舊書攤前停下了腳步/, [['seq', ['go', 'mo', { x: 152, y: 146 }], ['back', 'mo']], ['seq', ['go', 'player', { x: 128, y: 164 }], ['go', 'player', { x: 160, y: 164 }], ['go', 'player', { x: 178, y: 151 }, { face: 'L' }]]], 'with'],
    [/三次都在這樣的舊書攤前面站到天亮/, [['wait', 0.4], ['back', 'mo', false], ['face', 'mo', 'R']]],
    [/在攤子上翻了翻/, [['back', 'mo'], ['wait', 1.5], ['back', 'mo', false], ['face', 'mo', 'R'], snd('ui_page', 0.7), ['item', 'mo', 'book', 2.2], ['wait', 1.4], snd('prop_coin', 0.7), ['item', 'mo', 'coin', 1.4]], 'with'],
    [/是本菜譜/, [['headshake', 'mo'], ['item', 'mo', 'book', 2.4]]],
    [/把書抱在懷裡/, [['go', 'mo', { x: 164, y: 151 }, { face: 'R' }]], 'with'],
    [/燈籠也熄了/, [set('out'), ['go', 'mo', { x: 276, y: 160 }, { slow: true, pass: true }], ['go', 'player', { x: 288, y: 162 }, { slow: true, pass: true }]], 'with'],
  ]);

  // ---------- 胡九娘 ----------
  play('jiu', /胡九娘帶你走進了林子最深處/, 1420, [['put', 'jiu', { x: 20, y: 165 }], ['put', 'player', { x: 4, y: 167 }], ['face', ['jiu', 'player'], 'R']], [
    [/胡九娘帶你走進了林子最深處/, [['go', 'jiu', { x: 146, y: 162 }], ['go', 'player', { x: 120, y: 165 }]], 'with'],
    [/睡在這裡的，都是等過人的狐狸/, [['go', 'player', { x: 138, y: 174 }, { pass: true }], ['go', 'player', { x: 156, y: 174 }, { pass: true }], ['go', 'player', { x: 174, y: 165 }, { face: 'L', pass: true }], ['face', 'jiu', 'L']]],
    [/專程來笑她們傻/, [['face', 'jiu', 'R'], ['headshake', 'jiu']]],
    [/先把耳朵和尾巴都放了出來/, [['wait', 0.7], snd('x_shimmer', 0.5), ['glow', 'jiu', '#f4f0ff', 2.6], set('tails'), ['wait', 1.4], ['emote', 'player', '!', 1.6]], 'with'],
    [/今年奴家不笑了/, [['face', 'player', 'L']], 'with'],
    [/地上的影子也跟著搖/, [['go', 'player', { x: 166, y: 163 }, { face: 'L', pass: true }]], 'with'],
    [/再站下去，她們要眼紅了/, [['nod', 'jiu'], ['face', 'jiu', 'L']], 'with'],
    [/走出林子以前/, [['go', 'player', { x: 26, y: 167 }, { pass: true, face: 'R' }], ['seq', ['go', 'jiu', { x: 48, y: 164 }, { pass: true }], ['face', 'jiu', 'R'], ['loop', 'jiu', 'f150_wave']]], 'with'],
  ]);

  // ---------- 姜鐵兒 ----------
  play('tie', /姜鐵兒舉著火把，帶你鑽進了石窟/, 1320, [['put', 'tie', { x: 326, y: 158 }], ['put', 'player', { x: 342, y: 160 }], ['face', ['tie', 'player'], 'L']], [
    [/帶你鑽進了石窟/, [['seq', ['go', 'tie', { x: 254, y: 156 }], snd('ex_grit', 0.6), ['emote', 'tie', '!', 0.9], ['tremble', 'tie', 0.5]], ['go', 'player', { x: 284, y: 159 }]], 'with'],
    [/低頭低頭/, [['face', 'tie', 'R'], ['emote', 'tie', '汗', 1.6]]],
    [/還要走多遠/, [['go', 'player', { x: 262, y: 159 }, { face: 'L' }], ['go', 'tie', { x: 226, y: 157 }, { face: 'R' }]]],
    [/你先把眼睛閉起來/, [['go', 'tie', { x: 142, y: 157 }, { run: true }], ['go', 'player', { x: 168, y: 159 }, { face: 'L' }], ['face', 'tie', 'R'], ['loop', 'player', 'r150_cover'], ['wait', 0.5], set('high')]],
    [/滿壁的水晶全都亮了起來/, [set('lit'), snd('x_shimmer', 0.6), ['loop', 'player', null]], 'with'],
    [/第一個字總可以說吧/, [off('high'), ['face', 'player', 'L']], 'with'],
    [/你套我的話/, [['jump', 'tie'], ['wait', 0.5], ['loop', 'tie', 'r150_cover'], ['emote', 'tie', '!', 1.6]]],
  ]);

  // ---------- 金鈴 ----------
  play('jinling', /提著裙角踩進沙洲的淺水裡/, 1110, [['put', 'jinling', { x: 96, y: 150 }], ['put', 'player', { x: 74, y: 156 }], ['face', ['jinling', 'player'], 'R']], [
    [/提著裙角踩進沙洲的淺水裡/, [['seq', ['go', 'jinling', { x: 134, y: 128 }], snd('x_splash', 0.35)]], 'with'],
    [/下來啊。喏，鞋子幫我拿著/, [['face', 'jinling', 'L'], ['wait', 0.3], set('shoes')]],
    [/光著腳跟下了水/, [['go', 'player', { x: 112, y: 129 }, { face: 'R' }], snd('x_splash', 0.3)], 'with'],
    [/鹽就在前面/, [['go', 'jinling', { x: 176, y: 127 }], ['go', 'player', { x: 142, y: 129 }]]],
    [/回頭抓住你的手腕/, [['go', 'jinling', { x: 153, y: 128 }, { run: true, face: 'L', pass: true }]], 'with'],
    [/第一口只准你吃/, [['wait', 1], ['put', 'jinling', { x: 204, y: 156 }], ['put', 'player', { x: 232, y: 157 }], ['wait', 0.05], ['face', 'jinling', 'R'], ['face', 'player', 'L'], ['kneel', 'player'], ['kneel', 'jinling'], set('salt')], 'with'],
    [/鹽只挖了一小包/, [snd('st_rub', 0.5), ['wait', 1.2], ['item', 'jinling', 'bundle', 2.6], ['nod', 'jinling']], 'with'],
    [/沙洲上留著你們兩個人的腳印/, [['stand', 'jinling'], ['stand', 'player'], off('salt'), set('prints'), ['go', 'jinling', { x: 60, y: 160 }, { slow: true, pass: true }], ['go', 'player', { x: 73, y: 166 }, { slow: true, pass: true }]], 'with'],
  ]);

  // ---------- 沈硯 ----------
  play('shenyan', /在墓園門口擺下三副碗筷/, 1330, [['put', 'shenyan', { x: 146, y: 164 }], ['put', 'player', { x: 106, y: 160 }], ['face', ['shenyan', 'player'], 'R'], ['kneel', 'shenyan']], [
    [/在墓園門口擺下三副碗筷/, [set('bowls'), snd('prop_cup', 0.5), ['wait', 2.4], ['nod', 'shenyan'], snd('st_pour', 0.6), set('pour')], 'with'],
    [/我來過這裡多少回/, [['stand', 'shenyan'], ['face', 'shenyan', 'L']]],
    [/今天我是帶你來見他們的/, [['go', 'player', { x: 122, y: 163 }]]],
    [/在石板上跪下來，把衣襬拉平/, [['seq', ['go', 'shenyan', { x: 122, y: 166 }, { pass: true, face: 'R' }], set('blade'), snd('prop_blade', 0.4), ['kneel', 'shenyan']], ['seq', ['go', 'player', { x: 141, y: 166 }, { pass: true, face: 'R' }], ['wait', 0.9], ['kneel', 'player']]], 'with'],
    [/墓園口的白幡也不響了/, [set('still')], 'with'],
    [/把三只碗疊起來收好/, [['seq', ['stand', 'shenyan'], off('blade'), ['go', 'shenyan', { x: 172, y: 170 }, { slow: true, pass: true, face: 'R' }], ['kneel', 'shenyan'], ['wait', 0.6], set('pack'), snd('prop_cup', 0.5), ['stand', 'shenyan'], ['go', 'shenyan', { x: 86, y: 174 }, { pass: true }], ['face', 'shenyan', 'R'], ['wait', 0.5], ['bow', 'shenyan'], ['wait', 0.8]], ['seq', ['wait', 1.4], ['stand', 'player'], ['go', 'player', { x: 102, y: 176 }, { pass: true }], ['face', 'player', 'R']]], 'with'],
    [/回家吃麵/, [['face', 'player', 'shenyan'], ['nod', 'shenyan']]],
  ]);

  // ---------- 柳如煙 ----------
  play('ruyan', /柳如煙登上烽火台/, 1110, [['put', 'ruyan', { x: 336, y: 158 }], ['put', 'player', { x: 352, y: 160 }], ['face', ['ruyan', 'player'], 'L']], [
    [/柳如煙登上烽火台/, [['seq', ['go', 'ruyan', { x: 188, y: 151 }], snd('show_gavel', 0.6), ['face', 'ruyan', 'L'], ['loop', 'ruyan', 'gavel']], ['go', 'player', { x: 236, y: 157 }]], 'with'],
    [/我說了半輩子別人的故事/, [['go', 'player', { x: 206, y: 170 }, { pass: true }], ['go', 'player', { x: 164, y: 170 }, { pass: true }], ['go', 'player', { x: 140, y: 157 }, { face: 'R', pass: true }], ['loop', 'ruyan', 'p157_tale']]],
    [/那今天說哪一段/, [['loop', 'ruyan', 'gavel']]],
    [/今天不開講/, [['headshake', 'ruyan']]],
    [/連一句下文都沒有/, [['loop', 'ruyan', null], ['back', 'ruyan'], ['wait', 0.6]]],
    [/所以我把你帶到這裡來/, [['back', 'ruyan', false], ['face', 'ruyan', 'L'], ['loop', 'ruyan', 'gavel']], 'with'],
    [/在烽火台的石垛上一拍/, [['seq', ['loop', 'ruyan', null], ['go', 'ruyan', { x: 184, y: 146 }, { face: 'R' }], ['back', 'ruyan'], ['wait', 0.35], snd('spell_gavel', 0.9), ['quake', 0.25, 1], ['wait', 1], snd('show_gavel', 0.35), ['wait', 0.4], ['back', 'ruyan', false], ['face', 'ruyan', 'L']]], 'with'],
    [/底下那些英雄好漢，也都說准/, [['loop', 'ruyan', 'gavel'], ['emote', 'ruyan', '♪', 2]]],
  ]);

  // ---------- 艾山 ----------
  play('aishan', /艾山在村口的驛道邊生了一小堆火/, 1360, [['put', 'aishan', { x: 138, y: 163 }], ['put', 'player', { x: 216, y: 158 }], ['face', 'aishan', 'R'], ['face', 'player', 'L'], ['kneel', 'aishan']], [
    [/艾山在村口的驛道邊生了一小堆火/, [['seq', ['wait', 0.5], snd('st_spark', 0.6), ['wait', 0.4], set('fire'), snd('ex_fire', 0.5), ['wait', 0.6], ['stand', 'aishan'], set('bag'), snd('prop_cloth', 0.6), ['face', 'aishan', 'R'], ['floor', 'aishan']], ['seq', ['go', 'player', { x: 190, y: 162 }, { slow: true, face: 'L' }], ['floor', 'player']]], 'with'],
    [/我阿娜教我認的第一顆星/, [['emote', 'aishan', '♪', 1.6], set('star')]],
    [/不過要踮腳/, [['jump', 'aishan']]],
    [/走在路上的時候，我抬頭看過它好多回/, [off('star')], 'with'],
    [/歌聲不大，順著驛道傳了很遠/, [['emote', 'aishan', '♪', 2.2], ['wait', 1.2], snd('st_dog', 0.35), ['wait', 0.7], snd('st_dog', 0.25), ['face', ['aishan', 'player'], 'R']], 'with'],
    [/桃溪的狗也懂歌/, [['face', 'aishan', 'player'], ['face', 'player', 'L'], ['stand', 'aishan'], ['jump', 'aishan'], ['loop', 'aishan', 'f150_thumb']]],
  ]);

  // ---------- 瑤光 ----------
  play('yaoguang', /瑤光站在摘星台的最高處/, 1400, [['put', 'yaoguang', { x: 96, y: 145 }], ['back', 'yaoguang'], ['put', 'player', { x: 336, y: 158 }], ['face', 'player', 'L']], [
    [/瑤光站在摘星台的最高處/, [['go', 'player', { x: 126, y: 151 }, { face: 'L' }]], 'with'],
    [/那裡本來是我的位置/, [['wait', 0.3], ['back', 'yaoguang', false], ['face', 'yaoguang', 'R']]],
    [/現在懂了/, [['face', 'player', 'yaoguang']]],
    [/我看不到客棧了/, [['seq', ['nod', 'yaoguang'], ['go', 'yaoguang', { x: 66, y: 145 }], ['back', 'yaoguang'], ['wait', 0.7], ['go', 'yaoguang', { x: 104, y: 145 }], ['back', 'yaoguang'], ['emote', 'yaoguang', '?', 1.6]]]],
    [/半個身子都探出去了/, [['go', 'player', { x: 114, y: 147 }, { run: true, face: 'L', pass: true }]], 'with'],
    [/雲破了一個洞/, [set('lamp')], 'with'],
    [/你先不要放手喔/, [['back', 'yaoguang', false], ['face', 'yaoguang', 'R'], ['nod', 'yaoguang']], 'with'],
    [/跟你回客棧喝湯去了/, [['go', 'yaoguang', { x: 40, y: 172 }, { slow: true, pass: true }], ['go', 'player', { x: 51, y: 171 }, { slow: true, pass: true }]], 'with'],
  ]);

  // ---------- 白芷 ----------
  play('baizhi', /白芷停下來，把藥箱從肩上放下/, 1300, [['put', 'baizhi', { x: 326, y: 164 }], ['put', 'player', { x: 344, y: 166 }], ['face', ['baizhi', 'player'], 'L']], [
    [/白芷停下來，把藥箱從肩上放下/, [['seq', ['go', 'baizhi', { x: 206, y: 164 }], ['wait', 0.2], set('box'), snd('prop_wood', 0.5)], ['go', 'player', { x: 236, y: 166 }]], 'with'],
    [/撥開落葉，底下是一片剛冒頭的藥草/, [['seq', ['go', 'baizhi', { x: 186, y: 168 }, { face: 'L' }], ['loop', 'baizhi', 'f_weed'], set('sprout'), snd('st_leaves', 0.5), ['wait', 1.2], ['loop', 'baizhi', null], ['kneel', 'baizhi']], ['seq', ['go', 'player', { x: 214, y: 156 }, { pass: true }], ['go', 'player', { x: 146, y: 156 }, { pass: true }], ['go', 'player', { x: 138, y: 168 }, { pass: true, face: 'R' }]]], 'with'],
    [/這片藥草，是你第一次帶我來這裡的時候種的/, [['kneel', 'player']]],
    [/藥箱放在一旁，沒有扣上/, [set('open'), ['stand', 'baizhi'], ['face', 'baizhi', 'R'], ['wait', 1.1], ['stand', 'player'], ['face', 'baizhi', 'L'], ['emote', 'baizhi', '♥', 2.4]], 'with'],
  ]);

  // ---------- 墨羽 ----------
  play('moyu', /墨羽在林子裡走，腳下一點聲音都沒有/, 1350, [['put', 'moyu', { x: 326, y: 162 }], ['put', 'player', { x: 346, y: 164 }], ['face', ['moyu', 'player'], 'L']], [
    [/墨羽在林子裡走，腳下一點聲音都沒有/, [['go', 'moyu', { x: 128, y: 160 }], ['go', 'player', { x: 166, y: 164 }]], 'with'],
    [/看看有沒有長高/, [['back', 'moyu'], ['wait', 0.7]]],
    [/還有那頭白狼/, [['back', 'moyu', false], ['face', 'moyu', 'R']]],
    [/底下那一道。牠不肯站好/, [['face', 'moyu', 'L'], ['kneel', 'moyu'], ['wait', 0.4]]],
    [/背貼著樹/, [['stand', 'moyu'], ['go', 'moyu', { x: 148, y: 164 }, { pass: true, face: 'L' }], ['go', 'player', { x: 126, y: 160 }, { pass: true, face: 'R' }]]],
    [/墨羽拔出小刀/, [['item', 'moyu', 'blade', 1.8], ['go', 'moyu', { x: 139, y: 162 }, { pass: true, face: 'L' }], snd('prop_blade', 0.5), set('mark')], 'with'],
    [/林子深處傳來遠遠的一聲狼嚎/, [snd('bs_wolf', 0.3), set('howl'), ['face', ['moyu', 'player'], 'R'], ['go', 'player', { x: 128, y: 163 }, { pass: true, face: 'R' }]], 'with'],
    [/牠也要來/, [['face', 'moyu', 'player'], ['nod', 'moyu']]],
  ]);

  // ---------- 海若 ----------
  play('haire', /海若帶你登上燈塔的最頂層/, 1380, [['put', 'haire', { x: 276, y: 166 }], ['put', 'player', { x: 292, y: 174 }], ['face', ['haire', 'player'], 'L']], [
    [/海若帶你登上燈塔的最頂層/, [['go', 'haire', { x: 186, y: 157 }], ['go', 'player', { x: 214, y: 163 }]], 'with'],
    [/我在這裡點了三百年的燈/, [['go', 'player', { x: 200, y: 172 }, { pass: true }], ['go', 'player', { x: 174, y: 172 }, { pass: true }], ['go', 'player', { x: 160, y: 157 }, { pass: true, face: 'R' }], ['face', 'haire', 'L']]],
    [/遠遠有一艘船順著燈光開過去/, [set('ship'), snd('st_row', 0.3), ['back', 'haire'], ['back', 'player'], ['wait', 1.2]], 'with'],
    [/以前的你，我都記得/, [['back', 'haire', false], ['back', 'player', false], ['face', 'haire', 'L'], ['face', 'player', 'R'], ['droop', 'haire', 1.6]]],
    [/你把手擱在欄杆上/, [['go', 'player', { x: 174, y: 156 }, { pass: true, face: 'R' }]], 'with'],
    [/下塔的時候，她提著燈走在前面/, [['seq', set('hand'), ['face', 'haire', 'R'], ['go', 'haire', { x: 216, y: 160 }, { slow: true, pass: true }], ['face', 'haire', 'L'], ['wait', 0.7], ['go', 'haire', { x: 246, y: 164 }, { slow: true, pass: true }], ['face', 'haire', 'L'], ['wait', 0.6]], ['seq', ['wait', 1], ['go', 'player', { x: 222, y: 162 }, { slow: true, pass: true, face: 'R' }]]], 'with'],
    [/燈在我手上，不會滅的/, [['face', 'haire', 'L']]],
  ]);

  // ---------- 莫回 ----------
  play('mohui', /倒影城裡每一面牆都是鏡子/, 1330, [['put', 'mohui', { x: 16, y: 166 }], ['put', 'player', { x: -12, y: 168 }], ['face', ['mohui', 'player'], 'R']], [
    [/倒影城裡每一面牆都是鏡子/, [['go', 'mohui', { x: 138, y: 165 }, { slow: true }], ['seq', ['wait', 1], ['go', 'player', { x: 92, y: 168 }, { slow: true }]]], 'with'],
    [/我還不習慣/, [['droop', 'mohui', 2]]],
    [/你快走兩步，牽住/, [['go', 'player', { x: 122, y: 175 }, { run: true, pass: true }], ['go', 'player', { x: 146, y: 176 }, { run: true, pass: true }], ['go', 'player', { x: 149, y: 166 }, { run: true, pass: true, face: 'L' }], ['face', 'player', 'L'], ['call', () => [['face', 'mohui', 'R'], ['emote', 'mohui', '!', 1]]]], 'with'],
    [/以前來這裡的人，都是哭著走進來的/, [['face', 'mohui', 'L']]],
    [/你看看你的那一面/, [['face', 'mohui', 'R'], ['face', 'player', 'R']]],
    [/滿城的鏡子同時亮了一下/, [set('flash')], 'with'],
    [/一面一面看過去/, [['seq', ['go', 'mohui', { x: 106, y: 164 }, { slow: true, pass: true }], ['wait', 0.5], ['face', 'mohui', 'R'], ['go', 'mohui', { x: 140, y: 165 }, { slow: true, pass: true }], ['wait', 0.3]], ['face', 'player', 'L']], 'with'],
    [/頭髮翹起來一撮，每一面都翹著/, [['face', 'mohui', 'R'], ['face', 'player', 'L'], ['emote', 'player', '?', 1.4]]],
    [/伸手替你把那一撮壓下去/, [['go', 'mohui', { x: 141, y: 166 }, { pass: true, face: 'R' }], ['wait', 0.2], ['loop', 'mohui', 'f150_think'], ['droop', 'player', 2.2], ['wait', 1.2], ['loop', 'mohui', null], ['emote', 'player', '♥', 2]], 'with'],
  ]);

  // ---------- 血手廚魔 ----------
  play('xueshou', /熔岩深淵裡熱氣撲面而來/, 1330, [['put', 'xueshou', { x: 326, y: 162 }], ['put', 'player', { x: 344, y: 166 }], ['face', ['xueshou', 'player'], 'L']], [
    [/熔岩深淵裡熱氣撲面而來/, [['seq', ['go', 'xueshou', { x: 146, y: 172 }, { pass: true }], ['go', 'xueshou', { x: 142, y: 168 }, { pass: true, face: 'R' }], ['kneel', 'xueshou'], ['wait', 0.3], set('open'), snd('prop_jar', 0.6)], ['go', 'player', { x: 208, y: 168 }]], 'with'],
    [/還帶我來？/, [['go', 'player', { x: 184, y: 169 }, { face: 'L' }]]],
    [/本座最要緊的東西在這裡/, [['face', 'xueshou', 'player']]],
    [/是說這一甕紅麴嗎/, [['kneel', 'player']]],
    [/又拿袖子把甕口擦了一圈/, [off('open'), ['wait', 0.6], ['stand', 'xueshou'], ['wait', 0.2], ['stand', 'player']], 'with'],
    [/手給本座/, [['go', 'xueshou', { x: 174, y: 173 }, { pass: true, face: 'R' }]]],
    [/他牽得很緊/, [['go', 'xueshou', { x: 292, y: 168 }, { slow: true, pass: true }], ['go', 'player', { x: 281, y: 169 }, { slow: true, pass: true }], ['emote', 'player', '♥', 2.4]], 'with'],
  ]);

  // ---------- 鍾晚 ----------
  play('zhongwan', /鍾晚坐在雲階的第一級上/, 320, [['put', 'zhongwan', { x: 98, y: 152 }], ['sit', 'zhongwan', 'edge'], ['put', 'player', { x: 156, y: 164 }], ['face', 'player', 'L'], ['face', 'zhongwan', 'L']], [
    [/鍾晚坐在雲階的第一級上/, [['seq', ['go', 'player', { x: 78, y: 160 }, { pass: true }], ['go', 'player', { x: 76, y: 152 }, { pass: true, face: 'R' }], ['sit', 'player', 'edge']]], 'with'],
    [/這裡的日出，我一次也沒有看過/, [['face', 'player', 'R']]],
    [/可以靠著你嗎/, [scoot('zhongwan', -11, 0.8)]],
    [/東邊的雲先紅了一道邊/, [set('dawn'), ['face', 'player', 'L']], 'with'],
    [/風吹過來，銅鈴響了一聲/, [set('ding'), snd('st_bell3', 0.5), ['wait', 0.5], ['nod', 'zhongwan']], 'with'],
    [/少掌櫃，早安/, [['face', 'zhongwan', 'L'], ['face', 'player', 'R']]],
    [/^早安。$/, [['emote', 'zhongwan', '♥', 2.4]]],
  ]);

  // ---------- 顧曲 ----------
  play('guqu', /顧曲抱著琵琶在湖邊坐下/, 1150, [['put', 'guqu', { x: 200, y: 166 }], ['put', 'player', { x: 226, y: 168 }], ['face', ['guqu', 'player'], 'L']], [
    [/顧曲抱著琵琶在湖邊坐下/, [['seq', ['go', 'guqu', { x: 84, y: 166 }, { pass: true }], ['go', 'guqu', { x: 82, y: 159 }, { pass: true, face: 'R' }], ['sit', 'guqu', 'edge']], ['seq', ['go', 'player', { x: 118, y: 167 }, { pass: true }], ['go', 'player', { x: 118, y: 159 }, { pass: true, face: 'L' }], ['sit', 'player', 'edge']]], 'with'],
    [/只想彈給你一個人聽/, [['face', 'guqu', 'R']]],
    [/那我坐近一點/, [scoot('player', -20, 1)]],
    [/第一個音彈下去/, [['loop', 'guqu', 'pipa']], 'with'],
    [/最後一個音停下來/, [set('night'), ['wait', 0.8], ['loop', 'guqu', null]], 'with'],
    [/就叫「不急」/, [['face', 'player', 'L']]],
    [/是不用急/, [['nod', 'guqu'], ['loop', 'guqu', 'pipa']]],
  ]);

  // ---------- 紅綃 ----------
  play('hongxiao', /戲台上還留著兩盞燈籠/, 1420, [['put', 'hongxiao', { x: 30, y: 164 }], ['put', 'player', { x: 14, y: 166 }], ['face', ['hongxiao', 'player'], 'R']], [
    [/戲台上還留著兩盞燈籠/, [['seq', ['go', 'hongxiao', { x: 178, y: 160 }, { run: true, pass: true }], leap('hongxiao', 214, 142, 22, 0.5), snd('land_soft', 0.6), set('shoes'), ['go', 'hongxiao', { x: 240, y: 142 }, { pass: true }], ['face', 'hongxiao', 'L']], ['go', 'player', { x: 150, y: 164 }]], 'with'],
    [/哪塊板子翹起來我比你清楚/, [['loop', 'hongxiao', 'f150_hips']]],
    [/台下一個人都沒有/, [['loop', 'hongxiao', null], ['go', 'hongxiao', { x: 256, y: 141 }, { slow: true }], ['back', 'hongxiao']]],
    [/其實我是在騙自己/, [['back', 'hongxiao', false], ['face', 'hongxiao', 'L'], ['droop', 'hongxiao', 1.6]]],
    [/手指差一點就點到你的鼻尖/, [['go', 'hongxiao', { x: 204, y: 143 }, { run: true, pass: true, face: 'L' }], ['go', 'player', { x: 176, y: 160 }, { pass: true, face: 'R' }]], 'with'],
    [/紅衣在台上轉了開來/, [set('dance', 'wind'), ['seq', ['loop', 'hongxiao', 'ribbon'], snd('x_dance', 0.5), ['wait', 1], leap('hongxiao', 246, 142, 10, 0.5), ['face', 'hongxiao', 'R'], ['loop', 'hongxiao', 'ribbon'], ['wait', 1], leap('hongxiao', 208, 143, 12, 0.5), ['face', 'hongxiao', 'L'], ['loop', 'hongxiao', 'p157_dance'], ['wait', 0.8], ['loop', 'hongxiao', null], ['face', 'hongxiao', 'R'], ['call', () => { const e = ent('hongxiao'); if (e) { e.pose = 'lie'; e.poseT = 0; e.face = -1; } return []; }], leap('hongxiao', 186, 156, 5, 0.42), ['call', () => { const e = ent('hongxiao'), p = ent('player'); if (e) { e.pose = null; e.x = 186; e.y = 160; e.face = -1; } if (p) p.face = 1; return []; }], ['jump', 'player'], ['glow', 'hongxiao', '#ff8a6a', 2.4], ['emote', 'hongxiao', '♥', 2.4]]], 'with'],
    [/妳再跳一次，我還要看/, [['nod', 'player']]],
    [/想得美。要看等明年/, [['face', 'hongxiao', 'R'], ['go', 'hongxiao', { x: 192, y: 163 }, { pass: true, face: 'L' }]]],
    [/那隻手還是揪著你的袖子/, [['go', 'hongxiao', { x: 188, y: 162 }, { slow: true, pass: true, face: 'L' }], ['emote', 'player', '♥', 2.4]], 'with'],
  ]);

  // ---------- 秋水 ----------
  play('qiushui', /秋水撐著一條小船/, 1330, [['flag', 'in'], ['put', 'qiushui', { x: 188, y: 146 }], ['put', 'player', { x: 140, y: 147 }], ['face', 'player', 'R'], ['face', 'qiushui', 'L'], ['floor', 'player']], [
    [/秋水撐著一條小船/, [snd('st_row', 0.5), ['wait', 2]], 'with'],
    [/洞頂滴下一滴水/, [set('drip'), ['wait', 0.55], ['emote', 'player', '!', 1.2], ['tremble', 'player', 0.6]], 'with'],
    [/一手扶著槳，一手伸過來/, [['call', () => { const e = ent('qiushui'); if (e) e.pose = null; return []; }], ['go', 'qiushui', { x: 158, y: 146 }, { pass: true, face: 'L' }]], 'with'],
    [/她把槳收起來，讓船自己漂/, [set('stow', 'drift'), snd('prop_wood', 0.5), ['go', 'qiushui', { x: 166, y: 147 }, { pass: true, face: 'L' }], ['floor', 'qiushui']], 'with'],
    [/它自己認得路/, [['nod', 'qiushui']]],
  ]);

  // ---------- 劍無歸 ----------
  play('yan', /劍心崖上下著雪/, 1380, [['put', 'yan', { x: 98, y: 168 }], ['face', 'yan', 'R'], ['floor', 'yan'], ['put', 'player', { x: 330, y: 170 }], ['face', 'player', 'L']], [
    [/劍心崖上下著雪/, [['seq', ['go', 'player', { x: 144, y: 169 }, { face: 'L' }], ['floor', 'player']]], 'with'],
    [/先把斗篷解下來，披在你肩上/, [['seq', ['tremble', 'player', 0.7], ['stand', 'yan'], ['go', 'yan', { x: 114, y: 174 }, { pass: true }], ['go', 'yan', { x: 154, y: 173 }, { pass: true, face: 'L' }], snd('prop_cloth', 0.6), set('cloak'), ['emote', 'player', '!', 1.2], ['wait', 0.5]]], 'with'],
    [/不冷？/, [['face', 'player', 'R']]],
    [/習慣了。喝茶/, [['go', 'yan', { x: 114, y: 174 }, { pass: true }], ['go', 'yan', { x: 98, y: 168 }, { pass: true, face: 'R' }], ['floor', 'yan'], ['face', 'player', 'L']]],
    [/雪落在兩只茶杯裡/, [['loop', 'yan', 'e_cup191'], ['wait', 0.6], ['loop', 'player', 'e_cup191']], 'with'],
  ]);

  // ---------- 鐵山 ----------
  play('shan', /古關的城門還立著/, 960, [['put', 'shan', { x: 20, y: 161 }], ['put', 'player', { x: 4, y: 164 }], ['face', ['shan', 'player'], 'R']], [
    [/古關的城門還立著/, [['seq', ['go', 'shan', { x: 128, y: 159 }, { pass: true }], ['go', 'shan', { x: 162, y: 137 }, { pass: true }], ['back', 'shan']], ['seq', ['go', 'player', { x: 112, y: 163 }, { pass: true }], ['go', 'player', { x: 128, y: 149 }, { pass: true, face: 'R' }]]], 'with'],
    [/都不曉得城門長什麼樣子/, [['back', 'shan', false], ['face', 'shan', 'L'], ['droop', 'shan', 2.2]]],
    [/那今天可以慢慢看了/, [['nod', 'player']]],
    [/身邊就你一個人/, [['seq', ['back', 'shan'], ['wait', 1], ['back', 'shan', false], ['face', 'shan', 'L']]]],
    [/手給俺。以前過關/, [['go', 'shan', { x: 144, y: 145 }, { slow: true, face: 'L' }], ['emote', 'shan', '…', 1.6]]],
    [/兩個人並肩穿過了城門/, [['seq', ['go', 'player', { x: 133, y: 147 }, { pass: true, face: 'R' }], ['emote', 'player', '♥', 1.8]], ['wait', 0.5], ['go', 'shan', { x: 165, y: 133 }, { slow: true, pass: true }], ['go', 'player', { x: 154, y: 134 }, { slow: true, pass: true }], ['wait', 0.1], ['go', 'shan', { x: 165, y: 127 }, { slow: true, pass: true }], ['go', 'player', { x: 154, y: 127 }, { slow: true, pass: true }], ['fade', ['shan', 'player'], { quiet: true }]], 'with'],
    [/往回走的路上/, [['put', 'shan', { x: 165, y: 130 }], ['put', 'player', { x: 153, y: 131 }], ['wait', 0.05], ['face', ['shan', 'player'], 'L'], ['go', 'shan', { x: 134, y: 159 }, { slow: true, pass: true }], ['go', 'player', { x: 122, y: 160 }, { slow: true, pass: true }], ['wait', 0.02], ['go', 'shan', { x: 62, y: 163 }, { slow: true, pass: true }], ['go', 'player', { x: 50, y: 164 }, { slow: true, pass: true }]], 'with'],
  ]);

  // ---------- 陸小七 ----------
  const GIRL = 'o:捏糖人的姑娘', far = () => { const e = ent('xiaoqi'), p = ent('player'); return [['go', 'xiaoqi', { x: p ? p.x + 24 : e.x, y: 159 }, { run: true, pass: true, face: 'L' }]]; };
  play('xiaoqi', /夜市收攤以後，陸小七拉著你/, 1440, [['put', GIRL, { x: 206, y: 141 }], ['face', GIRL, 'L'], ['put', 'xiaoqi', { x: 304, y: 160 }], ['put', 'player', { x: 317, y: 162 }], ['face', ['xiaoqi', 'player'], 'L']], [
    [/夜市收攤以後，陸小七拉著你/, [['seq', ['go', 'xiaoqi', { x: 92, y: 160 }, { run: true, pass: true }], ['face', 'xiaoqi', 'R']], ['go', 'player', { x: 128, y: 163 }, { run: true, pass: true, face: 'L' }]], 'with'],
    [/這裡就是我的老位子/, [['jump', 'xiaoqi'], ['wait', 1.2], spin('xiaoqi', 74, 158), ['wait', 0.25], ['face', 'xiaoqi', 'R'], spin('xiaoqi', 96, 160)]],
    [/我最討厭的是收攤/, [['seq', ['wait', 0.4], ['kneel', 'xiaoqi'], ['droop', 'xiaoqi', 2.6]]]],
    [/那今天我陪你撿/, [['seq', ['go', 'player', { x: 114, y: 162 }, { pass: true, face: 'L' }], ['kneel', 'player']]]],
    [/今天沒有銅板要撿/, [['stand', 'xiaoqi'], ['face', 'xiaoqi', 'R'], ['wait', 0.4], ['stand', 'player']]],
    [/他把手心在衣服上擦了兩下/, [['tremble', 'xiaoqi', 0.7], ['wait', 0.2], ['go', 'xiaoqi', { x: 102, y: 160 }, { slow: true, pass: true, face: 'R' }], ['emote', 'player', '♥', 2]]],
    [/朝你們喊了一聲恭喜/, [['loop', GIRL, 'f150_wave']], 'with'],
    [/你們踩過那圈白印子/, [['loop', GIRL, null], ['put', 'xiaoqi', { x: 114, y: 159 }], ['put', 'player', { x: 102, y: 161 }], set('bye'), ['wait', 0.05], ['face', ['xiaoqi', 'player'], 'R'], ['go', 'player', { x: 300, y: 163 }, { slow: true, pass: true }], ['seq', ['go', 'xiaoqi', { x: 136, y: 159 }, { pass: true }], spin('xiaoqi', 166, 159), ['wait', 0.2], ['call', far], ['wait', 0.35], ['go', 'xiaoqi', { x: 180, y: 159 }, { pass: true, face: 'R' }], spin('xiaoqi', 212, 159, 28), ['wait', 0.2], ['call', far], ['emote', 'player', '♪', 1.8], ['wait', 0.6], ['go', 'xiaoqi', { x: 312, y: 159 }, { slow: true, pass: true }]]], 'with'],
  ]);
})();

// ===== [v237play] 初次相遇、主線、支線、拾光有圖的那幾場走位 =====
// 用途：作者 2026-12-29「照試播的樣子裝進遊戲」。圖在 img/cg，特效在 art-10.js 的 [v237cgfx]，哪幾句放圖在下面的 Cg233.T
//  ・這裡是整場重排的：青苗、衛清商和殷照夜、白衣客、海若上門、仙魔衝突、雷九擂台、無字的書庫。
//    開場、蘇嵐的師兄、長桌、地宮的門、匾額、鶴使、拾光上門和年底的結局，直接改在 ui-06.js 原本的那幾場
//  ・T(第一句, 場景, 分鐘, 開場站位, [[哪一句, [動作], 'with']…], 其他)：開場站位一格是 [誰, x, y, 面向, 姿勢]，要看桌子位置的寫成函式；
//    其他：set 天氣（{ wx: 'rain' }）、alone／with 藏起旁人、extras 臨時人物的樣子
(function () {
  const { flow, snd, set, off } = Play140.H;
  const tab = (k) => Table35.list(G.innLevel).filter((t) => t.x < SCENE.F2).sort(k === 'N' ? (a, b) => a.y - b.y || a.x - b.x : k === 'W' ? (a, b) => a.x - b.x || b.y - a.y : (a, b) => b.x - a.x || b.y - a.y)[0];
  const at = (k, i) => { const q = Sim.seatPos(tab(k), i); return [Math.round(q.x), Math.round(q.y)]; };
  const sat = (id, k, i) => [id, ...at(k, i), i ? 'L' : 'R', 'sit'];   // 坐在大堂的桌子旁邊：k 是哪一桌（W 最西、E 最東、N 靠窗），i 是左邊還是右邊的椅子
  const open = (L) => { const o = {}; for (const [id, x, y, face, pose] of typeof L === 'function' ? L() : L) o[id] = { x, y, ...(face ? { face } : {}), ...(pose ? { pose } : {}) }; return o; };
  const put = (L) => ['call', () => (typeof L === 'function' ? L() : L).flatMap(([id, x, y, face, pose]) => [['put', id, { x, y }], ...(face ? [['face', id, face]] : []), ...(pose ? [[pose, id]] : [])])];
  const scene = (sc, L, min, more, flag) => ['call', () => [['seq', ['scene', sc, open(L), min, flag], ['wait', 0.05], ...(more ? flow(more) : [])]]];
  const go = (id, x, y, face, o) => ['go', id, { x, y }, Object.assign({ face }, o || {})];
  const LIST = [];
  const T = (when, sc, min, L, cue, more = {}) => LIST.push(Object.assign({ first: true, when, scene: sc, min, auto: false, gx: true, prep: () => { Fest197.set(more.set || {}); return []; },
    ...(sc === 'f1' ? { start: [['call', () => [['scene', 'f1', open(L), min]]]] } : { open: open(L) }), cue: cue.map(([m, A, w]) => [m, flow(A), ...(w ? [w] : [])]) }, more));

  // ---------- 青苗：老桃樹下 ----------
  T(/冒出了一個綠油油的小傢伙/, 'rest', 400, [['player', 60, 92, 'R']], [
    [/冒出了一個綠油油的小傢伙/, [['show', 'miao', { x: 270, y: 108 }], ['face', 'miao', 'L'], ['emote', 'miao', 'zz', 1.8], go('player', 226, 118, 'R'), ['emote', 'player', '!', 1.6]], 'with'],
    UNDER237(/睡得好飽/, [put([['player', 230, 118, 'R'], ['miao', 262, 112, 'L']])]),
    [/妳先把三百年的事說清楚/, [['emote', 'player', '汗', 1.8]]],
    [/蘿蔔種子放哪裡了/, [go('miao', 206, 134, 'R', { run: true }), ['face', 'player', 'miao']], 'with'],
    [/青苗加入了/, [['jump', 'miao'], ['emote', 'miao', '♪', 2]], 'with'],
  ], { alone: true, with: ['miao'] });

  // ---------- 衛清商和殷照夜在門檻上對看 ----------
  T(/門口同時進來了兩位客人/, 'f1', 1170, [['player', 116, 154, 'L']], [
    [/門口同時進來了兩位客人/, [['in', 'wei0', { x: 40, y: 146 }], ['seq', ['wait', 0.15], ['in', 'yin0', { x: 56, y: 156 }]]], 'with'],
    [/左邊那位一身白衣/, [['face', ['wei0', 'yin0'], 'R']], 'with'],
    UNDER237(/居然也敢進桃溪/, [put([['player', 86, 146, 'L'], ['wei0', 40, 146, 'R'], ['yin0', 56, 156, 'R']])]),
    [/「喀」地響了一聲/, [['quake', 0.35, 1.4], ['put', 'p:g1ring', { x: 38, y: 142 }]], 'with'],
    [/誰也不說話了/, [['face', ['wei0', 'yin0'], 'L'], ['emote', ['wei0', 'yin0'], '!', 1.6]], 'with'],
    [/是我失禮了/, [['face', 'wei0', 'player'], ['bow', 'wei0']]],
    [/要最烈的/, [['face', 'yin0', 'player']]],
    [/一個坐在最東邊，一個坐在最西邊/, [['call', () => [['seq', ['cut', ['guests', 0], put(() => [sat('wei0', 'E', 1), sat('yin0', 'W', 0), ['player', 136, 152, 'R']])], ['item', 'wei0', 'bowl', 2.4], ['item', 'yin0', 'wine', 2.4], ['wait', 1.4],
      ['cut', ['stand', 'wei0'], ['stand', 'yin0'], put([['wei0', 62, 148, 'R'], ['yin0', 44, 160, 'R'], ['player', 90, 146, 'L']])]]]]], 'with'],
    [/省得我們兩個又在你店裡大眼瞪小眼/, [['face', 'yin0', 'wei0']]],
    [/一前一後走進了雨裡/, [['call', () => [['out', ['yin0', 'wei0'], { gap: 0.5 }], ['go', 'player', 'inside', { d: 1.2 }]]]], 'with'],
    [/匾額背後刻的|這塊匾什麼來頭/, [['emote', 'player', '?', 2]]],
  ], { tag: 'sx_start', set: { wx: 'rain' }, alone: true, with: ['wei0', 'yin0'] });

  // ---------- 白衣客：打烊後的角落（第二輪起） ----------
  T(/角落裡還坐著一位白衣客/, 'f1', 1330, () => [sat('wanderer', 'N', 1), ['player', 84, 156, 'R']], [
    [/角落裡還坐著一位白衣客/, [['item', 'wanderer', 'cup', 1.6], ['call', () => { const [x, y] = at('N', 0); return [['go', 'player', { x: x - 6, y: y + 10 }, { face: 'R' }]]; }]], 'with'],
    UNDER237(/我就告訴你我是誰/, [['hide', 'wanderer'], ['put', 'player', { x: 150, y: 150 }], ['face', 'player', 'L']]),   // 圖退掉的時候椅子已經空了
    [/椅子上已經沒有人了/, [['wait', 0.8], ['emote', 'player', '?', 2]], 'with'],
  ], { tag: 'er_lh_start', alone: true, with: ['wanderer'] });

  // ---------- 海若：起霧的早上 ----------
  T(/一個起霧的早上，客棧門口站著一位女子/, 'front', 380, [['haire', 184, 152, 'L'], ['p:fogday', 160, 130], ['p:g1fog', 160, 172], ['player', 160, 136, 'R']], [
    [/客棧門口站著一位女子/, [['item', 'haire', 'lamp', 8], go('player', 156, 150, 'R')], 'with'],
    UNDER237(/我想到岸上住幾天|住幾天/, [put([['haire', 180, 150, 'L'], ['player', 148, 148, 'R']])]),
    [/提燈的女子住了下來/, [['wait', 0.4], ['out', 'haire', { to: 'door' }]], 'with'],
  ], { alone: true, with: ['haire'], set: { wx: 'cloudy' } });

  // ---------- 仙魔衝突：打烊後回想中午那一場 ----------
  const WHITE = { skin: '#f4d0ae', hair: '#1a1a24', style: ['topknot'], cloth: '#eef2fa', clothS: '#c0cce0', accent: '#6a9ad0', pants: '#8a94a8' }, RED = { skin: '#f0c8a4', hair: '#1a0c10', style: ['topknot'], cloth: '#6a1622', clothS: '#480e16', accent: '#1a1418', pants: '#2a1418' };
  const FIVE = ['xm1', 'xm2', 'xm3', 'mm1', 'mm2'], sheathe = ['call', () => { for (const m of Stage140.S.props) if (FIVE.includes(m.e.id)) m.dur = m.t; return []; }];   // 收劍收刀
  T(/靠門的兩桌客人忽然同時掀了桌子/, 'f1', 1340, [['player', 62, 156, 'L']], [
    [/你蹲在門口撿碗盤的碎片/, [['go', 'player', 'inside'], ['kneel', 'player'], ['item', 'player', 'plate', 2.4], ['wait', 0.4], ['emote', 'player', '…', 1.8]], 'with'],
    [/中午生意正忙/, [['call', () => [['cut', ['memory', 720], ['stand', 'player'], put([['player', 106, 166, 'R'], ['xm1', 50, 140, 'R'], ['xm2', 62, 132, 'R'], ['xm3', 66, 148, 'R'], ['mm1', 114, 138, 'L'], ['mm2', 122, 150, 'L']]), ['guests', 5]]]]], 'pre'],
    [/靠門的兩桌客人忽然同時掀了桌子/, [['quake', 0.5, 2], ['emote', 'player', '!', 1.6], ['guests', '!', 2]], 'with'],
    [/一邊是三個穿白衣的年輕人/, [['emote', ['xm1', 'mm1'], '怒', 1.8]], 'with'],
    UNDER237(/劍拔出了一半，刀也拔出了一半/, [put([['player', 90, 150, 'R']]), ['item', FIVE, 'blade', 60]]),
    // 選完以後換回小人
    [/大堂裡沒了聲音/, [sheathe, ['emote', FIVE, '…', 2], ['wait', 1]]],
    [/五個修行人在後院的水井邊挽起袖子/, [scene('rest', [['xm1', 120, 86], ['xm2', 136, 86], ['xm3', 152, 88], ['mm1', 176, 86], ['mm2', 192, 86], ['player', 112, 120]])], 'pre'],
    [/蹲成一排洗碗/, [['kneel', FIVE]], 'with'],
    [/紅衣少年咬著牙把刀收了起來/, [sheathe, ['call', () => [['out', ['mm1', 'mm2'], { gap: 0.4 }]]]]],
    [/人還是走了/, [sheathe, ['call', () => [['out', ['xm1', 'xm2', 'xm3'], { gap: 0.35 }]]]]],
  ], { tag: 'sx_brawl', alone: true, with: FIVE, extras: { xm1: WHITE, xm2: { ...WHITE, hair: '#22202a', style: ['bun'], cloth: '#f0f4fa' }, xm3: { ...WHITE, skin: '#eec8a4', style: ['long'], cloth: '#e8eef8' }, mm1: RED, mm2: { ...RED, hair: '#2a1018', style: ['long'], cloth: '#7a1a2a', accent: '#c8a040' } } });

  // ---------- 鐵山和雷九：前院的擂台 ----------
  T(/客棧前院站著一個獨臂的漢子/, 'front', 400, [['leijiu', 206, 150, 'L'], ['player', 146, 146, 'R']], [
    [/客棧前院站著一個獨臂的漢子/, [['in', 'shan', { x: 172, y: 148 }, { from: 'door' }], ['face', 'shan', 'R']], 'with'],
    [/就把俺這條賠給/, [['droop', 'shan', 2]]],
    [/我是來打擂台的/, [['jump', 'leijiu']], 'with'],
    [/兩人在前院擺開架勢/, [go('player', 122, 156, 'R'), ['call', () => (Here202.in('lian') ? [['in', 'lian', { x: 140, y: 144 }, { from: 'door', face: 'R' }]] : [])], go('leijiu', 206, 152, 'L'), ['loop', ['shan', 'leijiu'], 'punch'], ['quake', 0.4, 1]], 'with'],
    UNDER237(/那隻空袖管垂了下來/, [put([['shan', 180, 150, 'R'], ['leijiu', 204, 150, 'L']]), ['loop', 'shan', null], ['loop', 'leijiu', null]]),
    [/我恨的是/, [['droop', 'shan', 2.4]]],
    [/俺對不住/, [['bow', 'shan'], ['emote', 'shan', '淚', 2.4]]],
    [/我們喝酒去/, [['go', 'leijiu', ['near', 'shan', 15, 0], { run: true }], ['face', 'leijiu', 'L'], ['jump', 'leijiu']], 'with'],
    [/兩個大男人在後院喝光了一罈酒/, [scene('rest', [['shan', 266, 112, 'R'], ['leijiu', 302, 112, 'L'], ['player', 214, 122, 'R']], 750, [['item', ['shan', 'leijiu'], 'wine', 2.4], ['emote', ['shan', 'leijiu'], '淚', 2.8], ['wait', 1], ['emote', 'player', '汗', 1.8]])], 'with'],
  ], { tag: 'er_shan_bout' });

  // ---------- 拾光：碎裂迴廊「無字的書庫」最後一格（story-11 的 v176shiguang 走到那一層時演） ----------
  Village141.paint('jl3_end', '無字的書庫', (g) => g.drawImage(Explore.bgFor('jl3').c, 0, 0)); Stage140.MAP.jl3_end = 1; Stage140.SPOT.jl3_end = { ...Stage140.SPOT.hourglass_heart };
  Village141.live.jl3_end = { back(g, t) { try { if (Explore.deco.jl3) Explore.deco.jl3(g, t); } catch (e) { Dbg.err(e, 'v237play'); } } };
  T(/書架一路往裡面排，排到看不見的地方/, 'jl3_end', 720, [['shiguang', 60, 168, 'R'], ['player', 34, 170, 'R']], [
    [/書架一路往裡面排/, [go('shiguang', 158, 160, 'R'), go('player', 122, 166, 'R')], 'with'],
    [/最後一格只剩一本冊子/, [go('shiguang', 178, 154, 'R'), ['back', 'shiguang'], ['wait', 0.9]], 'with'],
    UNDER237(/一共一千多本/, [put([['shiguang', 176, 158, 'L'], ['player', 146, 162, 'R']]), ['back', 'shiguang', false]]),
    [/把冊子收進懷裡/, [['item', 'shiguang', 'book', 1.8]]],
    [/我們再去敲一次沙漏吧/, [['nod', 'shiguang']]],
    [/不過還得等一等/, [['face', 'shiguang', 'R'], ['wait', 1], ['face', 'shiguang', 'L'], ['emote', 'player', '?', 1.6]]],
    [/先把你們這一年的事做完吧/, [['item', 'shiguang', 'book', 3], ['nod', 'player']]],
  ]);

  // ---------- 拾光：戀人的兩條出遊（v238，作者 2026-12-29「六段照試播裝進遊戲」） ----------
  //  台詞在 story-04.js 的 HEART_ENDINGS.shiguang；背景和牽著的手、燈籠、腳印在 art-10.js 的 [v238sgbg]；灶房那一幕在 ui-06.js 的 SG238
  const py = Village141.live.sg_path.py, slow = { slow: true }, two = { alone: true, with: ['shiguang'] };
  const up = (xp, xs) => [['go', 'player', { x: xp, y: py(xp) + 2 }, { slow: true, face: 'R' }], ['go', 'shiguang', { x: xs, y: py(xs) - 1 }, { slow: true, face: 'R' }]];   // 兩個人一起沿著山路慢慢走
  // 沙漏還在的那一年：走上山腰
  T(/拾光提著燈籠走在你旁邊，嘴裡一步一步地數/, 'sg_path', 1350, [['player', 14, py(14) + 2, 'R'], ['shiguang', 31, py(31) - 1, 'R']], [
    [/一步一步地數/, up(62, 79), 'with'],
    [/一千七百二十一/, up(88, 105), 'with'],
    [/從哪裡開始數的/, up(104, 121), 'with'],
    [/鎮外的岔路口/, [['face', 'shiguang', 'L']], 'with'],
    [/一定要今天晚上走嗎/, [['face', 'player', 'L'], ['wait', 0.7], ['face', 'player', 'R']], 'with'],
    [/都會回到山腰那道縫裡面/, [['droop', 'shiguang', 1.8]], 'with'],
    [/我不想話說到一半，人就不見了/, [['nod', 'shiguang']], 'with'],
    [/空著的那隻手牽了過來/, [['seq', ['wait', 0.5], ['go', 'player', { x: 107, y: py(107) + 2 }, { slow: true, face: 'R' }], set('held'), ['wait', 0.3], ['emote', 'shiguang', '♥', 2.2]]], 'with'],
    [/只數了自己跌幾次/, up(136, 150), 'with'],
    [/今天一次都沒有跌/, up(160, 174), 'with'],
    [/因為有你牽著/, up(184, 198), 'with'],
    [/再慢就要停下來了/, up(196, 210), 'with'],
    [/停下來也可以/, [['face', 'shiguang', 'L'], ['nod', 'shiguang']], 'with'],
    UNDER237(/三千零四十一步。山腰上的那道縫/, [['scene', 'sg_rift', open([['player', 212, 161, 'R'], ['shiguang', 227, 158, 'L']]), 1370, ['held']]], 3),
    [/不能一見面就說嗎/, [['nod', 'player']], 'with'],
    [/那樣你會把門關起來/, [['headshake', 'shiguang']], 'with'],
    [/你笑了出來/, [['loop', 'player', 'r150_cover'], ['jump', 'player']], 'with'],
    [/剛才這樣笑，我記住了/, [['loop', 'player', null], ['nod', 'shiguang']], 'with'],
    [/把燈籠塞進你手裡/, [['seq', off('held'), set('hand'), ['wait', 0.7], go('shiguang', 247, 157, 'R', slow), ['wait', 0.7], ['face', 'shiguang', 'L'], ['wait', 0.25], go('shiguang', 219, 160, 'L', { run: true }), ['emote', 'player', '♥', 2.4], ['wait', 1.4]]], 'with'],
    [/這樣就夠暖了/, [go('shiguang', 230, 158, 'L', slow)], 'with'],
    [/金光一點一點暗了下去/, [['seq', ['face', 'shiguang', 'R'], go('shiguang', 259, 156, 'R', slow), ['fade', 'shiguang'], set('dim'), ['wait', 3.4], ['face', 'player', 'L'], ['wait', 0.4], go('player', 96, 166, 'L', slow)]], 'with'],
  ], { ...two, flag: ['prints'] });
  // 真結局之後的新世界：從鎮口走回客棧
  T(/拾光拉著你走到鎮口，在路邊一塊石頭旁邊站好/, 'sg_gate', 1015, [['player', 110, 153, 'R'], ['shiguang', 125, 151, 'R']], [
    [/在路邊一塊石頭旁邊站好/, [go('player', 204, 156, 'R'), ['seq', go('shiguang', 219, 154, 'R'), ['wait', 0.3], off('held'), go('shiguang', 230, 154, 'R'), ['wait', 0.3], ['face', 'shiguang', 'L']]], 'with'],
    [/我就是在這裡醒過來的/, [['face', 'shiguang', 'R'], ['droop', 'shiguang', 1.2], ['face', 'shiguang', 'L']], 'with'],
    [/那是我們客棧的燈/, [['face', 'player', 'L'], ['wait', 0.9], ['face', 'player', 'R']], 'with'],
    [/今天我想再走一遍，好好看/, [['nod', 'shiguang']], 'with'],
    [/彎著腰看雪地上的一排貓腳印/, [scene('sg_bridge', [['player', 262, 125, 'L'], ['shiguang', 246, 124, 'L']], 1050, [go('player', 204, 125, 'L', slow), ['seq', go('shiguang', 184, 124, 'L', slow), ['droop', 'shiguang', 2]]])], 'with'],
    [/走到這裡少了一個/, [['kneel', 'shiguang']], 'with'],
    [/連這個都看得出來/, [go('player', 199, 125, 'L', slow)], 'with'],
    [/我看到一樣就說一樣/, [['stand', 'shiguang'], ['face', 'shiguang', 'R'], ['nod', 'shiguang']], 'with'],
    [/自己留在門檻外面/, [scene('front', [['p:sgdoor', 160, 130], ['player', 138, 152, 'R'], ['shiguang', 124, 154, 'R']], 1170, [['seq', go('player', 152, 142), ['out', 'player', { to: 'door' }]], go('shiguang', 146, 145, 'R', slow)])], 'with'],
    UNDER237(/還是伸手敲了兩下/, [['scene', 'front', open([['p:sgdoor', 160, 130], ['player', 166, 134, 'L'], ['shiguang', 146, 145, 'R']]), 1180], snd('knock')], 2.8),
    [/外面冷，快進來/, [go('player', 162, 138, 'L', slow)], 'with'],
    [/拾光握住，跨過了門檻/, [['call', () => [['seq', go('shiguang', 152, 141, 'R', slow), ['emote', 'shiguang', '♥', 1.4], ['wait', 0.8], ['scene', 'f1', open([['player', 62, 158, 'L'], ['shiguang', 34, 172, 'R']]), 1185], go('shiguang', 44, 160, 'R', slow)]]]], 'with'],
    [/明天我也想出去一下/, [go('player', 136, 170, 'L', slow), go('shiguang', 119, 170, 'R', slow)], 'with'],
    [/哪裡都好。我想再回來一次/, [['jump', 'shiguang'], ['wait', 0.4], ['emote', 'player', '♥', 2.4]], 'with'],
  ], { ...two, flag: ['prints', 'held'], set: { wx: 'sunny' } });
  Play140.S.unshift(...LIST);
})();

// ---------- 出遊、七夕、初次相遇、主線、支線、結局的 CG 放在哪幾句（寫法看 ui-07.js 的 Cg233） ----------
//  句子前面加 ^ 是「從這幾個字開始的那一句」。qx_ 只有第一年的七夕（story-04 的 QIXI），之後幾年的七夕沒有圖
const ENDS237 = ['——　', '仙脈封死了', '仙脈完全敞開了', '十二月初十，子時'];
Object.assign(Cg233.T, {
  out_lian: { at: '那以後每天早上', to: '船上的大叔喊了一聲', cue: [['兩個人的倒影並排', 'clear']] },
  out_qing: { at: '又往下跑回來兩階', to: '剛才是誰叫我快一點的', cue: [['讓滿山的劍都看清楚', 'swords']] },
  out_mo: { at: '碰了兩次，第三次才握住', to: '攤子一個一個收了', cue: [['那就走到底', 'dim']] },
  out_jiu: { at: '今年奴家不笑了', to: '走啦，回去吧', cue: [['地上的影子也跟著搖', 'sway']] },
  out_tie: { at: '火光照過去', to: '第一個字總可以說吧', cue: [['滿壁的水晶全都亮了起來', 'light'], ['把火把舉得更高', 'high']] },
  out_jinling: { at: '她嫌你走得慢', to: '鹽只挖了一小包', cue: [['第一口只准你吃', 'sun']] },
  out_shenyan: { at: '我爹就葬在裡面', to: '把三只碗疊起來收好', cue: [['白幡也不響了', 'still']] },
  out_ruyan: { at: '所以我把你帶到這裡來', to: '柳如煙把醒木也帶來了', cue: [['你准不准', 'fire'], ['結局一定要是好的', 'smile']] },
  out_aishan: { at: '走在路上的時候', to: '他又從頭唱了一遍', cue: [['它指著你', 'star'], ['你聽見了自己的名字', 'sing']] },
  out_yaoguang: { at: '她趴到欄杆上', to: '你先不要放手喔', cue: [['雲破了一個洞', 'lamp']] },
  out_baizhi: { at: '那妳輸了', to: '藥箱放在一旁', cue: [['自己的臉先紅了', 'pulse']] },
  out_moyu: { at: '墨羽拔出小刀', to: '林子深處傳來遠遠的一聲狼嚎', cue: [['墨羽拔出小刀', 'mark']] },
  out_haire: { at: '這一年不一樣。', to: '下塔的時候', cue: [['那我以後點燈', 'lamp'], ['燈光又從海面上掃過去', 'beam']] },
  out_mohui: { at: '你看向鏡子', to: '莫回抬起頭', cue: [['滿城的鏡子同時亮了一下', 'flash']] },
  out_xueshou: { at: '血手廚魔手裡還拿著甕蓋', to: '地火映著兩個人的影子', cue: [['^我。', 'you'], ['嗯。就是字面上的意思', 'steam']] },
  out_zhongwan: { at: '東邊的雲先紅了一道邊', to: '風吹過來，銅鈴響了一聲', cue: [['東邊的雲先紅了一道邊', 'dawn'], ['太陽整個出來了', 'sun']] },
  out_guqu: { at: '第一個音彈下去的時候', to: '最後一個音停下來的時候', cue: [['第一個音彈下去', 'note'], ['誰都沒有急著回去', 'night']] },
  out_hongxiao: { at: '她走到台邊彎下腰', to: '紅衣在台上轉了開來', cue: [['那就洗兩個月', 'lantern']] },
  out_qiushui: { at: '秋水一手扶著槳', to: '她把槳收起來', cue: [['因為不會變。像你', 'glow']] },
  out_yan: { at: '他把茶遞過來', to: '雪落在兩只茶杯裡', cue: [['還天天喝', 'steam']] },
  out_shan: { at: '他照老習慣回頭數了數', to: '往回走的路上', cue: [['一個，兩個。', 'count'], ['數到俺走不動', 'wind']] },
  out_xiaoqi: { at: '捏糖人的姑娘正在對面收攤', to: '你們踩過那圈白印子', cue: [['舌頭一點也沒有打結', 'wave'], ['我怕一放手', 'ring']] },
  qx_lian: { at: '最後擺上案板的那一團', to: '巧果起鍋以後', cue: [['她拿指尖捏了兩下', 'wing']] },
  qx_qing: { at: '你接過來，一次就穿好了', to: '把那根穿好線的針別在劍鞘上', cue: [['你接過來，一次就穿好了', 'tip'], ['以後你負責穿針', 'line']], late: 1 },
  qx_mo: { at: '偷聽可不是君子該做的事', to: '你往後退了三步', cue: [['在下忘詞了', 'near']] },
  qx_jiu: { at: '胡九娘還是買了一條紅線', to: '你們就這樣牽著一條紅線往前走', cue: [['手指上的線又多繞了一圈', 'knot']] },
  qx_tie: { at: '針眼大到可以塞進你的小指頭', to: '她把那根針收進一個新釘的小木盒', cue: [['針眼大到可以塞進你的小指頭', 'hot'], ['臉上還沾著煤灰', 'laugh']] },
  qx_jinling: { at: '喀的一聲咬掉了頭', to: '她把剩下的那隻糖喜鵲推到你面前', cue: [['喀的一聲咬掉了頭', 'crack'], ['明年我再做一座', 'shine']], late: 1 },
  qx_shenyan: { at: '又回來重新牽起你的手', to: '你們準時坐在麵攤上', cue: [['寫的是你的名字', 'name']] },
  qx_ruyan: { at: '她把摺扇一合', to: '她又把摺扇打開', cue: [['她把摺扇一合', 'tap']], late: 1 },
  qx_aishan: { at: '我們的故事後面還有一段', to: '所以奶茶要先煮好', cue: [['我們的故事後面還有一段', 'road'], ['然後駱駝就迷路了', 'lost'], ['自己用走的', 'walk']], late: 1 },
  qx_baizhi: { at: '再拿棉線一圈一圈纏緊', to: '你的十根手指全包著葉子', cue: [['不用找理由', 'shy']] },
  qx_moyu: { at: '他伸手過來', to: '露水越來越重', cue: [['遠遠有別的聲音回了牠', 'deer']] },
  qx_hongxiao: { at: '跟著我的拍子', to: '她一次都沒有喊停', cue: [['一頭繞到了你的背後', 'wind'], ['你是故意的吧', 'step']] },
  qx_qiushui: { at: '浮標忽然往下一沉', to: '等肩膀不抖了', cue: [['浮標忽然往下一沉', 'shoe'], ['她拉低斗笠轉過頭去', 'laugh']] },
  qx_haire: { at: '你們坐在黑漆漆的屋頂上', to: '艾草燒完了', cue: [['你們坐在黑漆漆的屋頂上', 'slap'], ['小紅點上揉了兩下', 'rub']], late: 1 },
  qx_mohui: { at: '兩隻眼睛盯著它看', to: '你打了一個呵欠', cue: [['那就明年再抓一隻', 'year']] },
  qx_zhongwan: { at: '你們又走回門口', to: '她提著燈上樓', cue: [['它又亮了', 'lit'], ['明天比明年近很多', 'near']] },
  qx_guqu: { at: '把調子改得又快又吵', to: '顧曲笑得琵琶都抱不穩', cue: [['一連彈錯了三個音', 'wrong']] },
  qx_yaoguang: { at: '你看河兩邊那兩顆', to: '她比了左手', cue: [['閉起一隻眼睛', 'gap'], ['一步就跨過去了', 'step']] },
  qx_yan: { at: '倒了兩杯茶', to: '你往他那邊挪了挪', cue: [['現在我嫌少了', 'leaf']] },
  qx_xueshou: { at: '裡面帶一點酒香', to: '隔壁的孩子又探頭進來', cue: [['今年本座記得', 'warm']] },
  qx_shiguang: { at: '竄了過去，王大娘在後面追', to: '橋頭那邊傳來一陣叫好', cue: [['竄了過去，王大娘在後面追', 'run'], ['嚼得很仔細', 'eat']] },
  qx_shan: { at: '他蹲下來的時候兩條腿一直抖', to: '漂走了沒有', cue: [['他蹲下來的時候兩條腿一直抖', 'shake'], ['好，放！', 'calm']] },
  qx_xiaoqi: { at: '^今晚的月亮真好看', to: '把多的那一堆推到你面前', cue: [['^今晚的月亮真好看', 'moon'], ['最後停在牆上那一排刻痕上', 'marks'], ['今晚不刻了', 'fade']] },
  // ---------- v237：初次相遇、主線、支線、拾光 ----------
  meet_qing: { at: '櫃檯上鋪了一塊布', wait: 0.5, to: '雲伯不在，灶上還有阿蓮呢', cue: [['我身上只有三十文錢', 'coin']] },
  meet_miao: { at: '她腰以下還埋在土裡', to: '妳先把三百年的事說清楚', cue: [['^我是青苗', 'name']] },
  meet_yujian: { at: '兩個人在門檻上對了一眼', to: '門楣上那塊舊匾額不知道為什麼', cue: [['外面一道閃電劈下來', 'bolt']] },
  meet_heshi: { at: '他一身白衣，頭髮也全白了', to: '你請他進來坐。他在大堂角落', cue: [['抬頭看了看屋樑', 'dust']] },
  meet_mohui: { at: '又見面了，少掌櫃', to: '你低頭收完隔壁桌的碗', cue: [['那是時光留下來的碎片', 'shard']] },
  meet_haire: { at: '霧濃得看不見對街的屋子', to: '提燈的女子住了下來' },
  meet_shiguang: { at: '總算走到了。原來從山腰走到這間客棧', to: '的手好冰喔。先進來', cue: [['沙漏還是翻了過去', 'flip']] },
  ml_brawl: { at: '你們這些魔教的人', cue: [['沒有人敢出聲', 'look']] },
  ml_ward: { at: '「那就好……', to: '這條仙脈有你的靈脈引著', cue: [['門板上多了一個人影', 'man'], ['人影從腳邊開始淡掉', 'gone']] },
  sd_brother: { at: '最後一遍，蘇嵐一劍掃過去', to: '後門開著，師兄已經走了' },
  sd_bout: { at: '三十招過後，雷九的拳頭', to: '這二十年，我在外地的碼頭', cue: [['^風停了', 'still']] },
  sd_table: { at: '喝完第六杯', to: '那天晚上，瑤光喝著甜湯睡著了', cue: [['^現在不冷了', 'warm']] },
  sd_gate: { at: '左邊那一扇先立了起來', to: '主人的房間，不會再進水了', cue: [['^還差，半寸', 'h1'], ['^謝夫的左', 'h2'], ['最後一根門軸', 'h3'], ['兩扇城門關了起來', 'light']] },
  shiguang: { at: '拾光把它抽出來翻開', to: '把冊子收進懷裡，和自己那一本', cue: [['我想用來寫明年的事', 'next']] },
  // ---------- v237：結局。年底是一整段話，停到下一個結局的標題（——　）、走到街對面看店、假結局的獨白或封脈開脈最後那段旁白 ----------
  end_true: { at: '那天晚上叔父喝多了', wait: 3.2, to: ['你等他兩隻腳都踩到地上', '才停下來回頭看這間店'], cue: [['一個一個擦過去', 'wipe'], ['^大哥，今天也坐滿了', 'bro']] },
  end_three: { at: '趁著叔父進灶房熱酒', to: '才停下來回頭看這間店' },
  end_partial: { at: '不要緊，客棧還在，人也都還在', to: '才停下來回頭看這間店' },
  end_xian: { at: '盟裡怕這道封印', to: ['——　', '仙脈封死了', '十二月初十，子時'], cue: [['是水變了', 'water']] },
  end_mo: { at: '歸墟有人傳信來', to: ['——　', '仙脈完全敞開了', '十二月初十，子時'], cue: [['把那隻布老虎放在桌上', 'tiger']] },
  end_ren: { at: '今晚大堂裡，穿白衣的', to: ['——　', '十二月初十，子時'], cue: [['^掌櫃，先給她吧', 'wei'], ['^先給他。', 'yin'], ['兩碗一起上', 'mid']] },
  end_fake: { at: '沒有人回答。整座沙漏晃了一下', to: ['那我就自己走到客棧去找', '——　'] },
  end_fin: { at: '有，今年由我來坐', to: '飯吃完了，碗盤疊得老高', cue: [['有，今年由我來坐', 'shiguang'], ['我走的時候店裡只有三張桌子', 'uncle'], ['這隻雞腿是吾的', 'lubu'], ['你們太吵了', 'yan'], ['在下算過了。今晚這一桌', 'mo'], ['添第六碗', 'aniu'], ['用鏡子照了一下', 'mohui'], ['這把湯勺', 'uncle'], ['他說敲完要記得洗', 'player']] },
  rank5: { at: '樓上樓下的燈籠全都點上了', to: ENDS237, cue: [['叔父得叫你一聲', 'boss']] },
  rank4: { at: '這麼晚了，門口還是有人', to: ENDS237 },
  rank3: { at: '鄰鎮來的馬車剛停好', to: ENDS237 },
  rank2: { at: '門口掛著兩盞紅燈籠', to: ENDS237 },
  rank1: { at: '茅草屋頂上積著厚厚的雪', to: ENDS237 },
  sp_deep: { at: '那一夜叔父捲起袖子', wait: 1.6, to: ENDS237 },
  sp_mirror: { at: '鏡面輕輕一響', to: ENDS237 },
  sp_rekindle: { at: '那時候的我，也這麼喜歡你嗎', to: ENDS237, cue: [['燈芯「噗」的一聲滅了', 'out']] },
  sp_grand: { at: '你端著杯子站起來', to: ENDS237, cue: [['^那就開動吧', 'go']] },
  sp_emperor: { at: '紅綢揭開', to: ENDS237 },
  sp_legends: { need: '吾那一串被瑤光拿走了', at: '三百年前的劍客、天上掉下來的星星', to: '雲來客棧，連神仙都愛來' },
  sp_rivals: { at: '的烤魚又焦了啦', to: '這一年還沒過完，桃溪鎮上就傳開了' },
  sp_skyinn: { at: '二樓……還有雅座', to: ENDS237, cue: [['琉璃燈全點上了', 'glaze']] },
  sp_master: { at: '夥伴們把這一年練的招式', to: ENDS237 },
  sp_rich: { at: '等明天一早，雲來客棧門口大概就會', to: ENDS237 },
  sp_lonely: { at: '人少也好，清靜。這一年', to: ENDS237, cue: [['人就會來的', 'come']] },
  sp_again: { at: '明天天還沒亮，叔父大概', to: ENDS237 },
  sp_collect2: { at: '叔父把兩本冊子從頭翻到尾', to: ENDS237, cue: [['叔父把兩本冊子從頭翻到尾', 'p1'], ['^這個我聽過', 'p2'], ['還嫌我把鐘畫得太小', 'p3'], ['蠟燭換了兩根', 'new']] },
  sp_hidden: { at: '這些……全是你打下來的', to: ENDS237, cue: [['它不會再動了吧', 'crack']] },
  sp_bell: { at: '雲縫裡露出那座空城的一角', to: ENDS237, cue: [['雲又合了起來', 'close']] },
  // v238：拾光是戀人的出遊。1 沙漏還在的那一年，走到山腰的裂縫前面；2 真結局之後的新世界，回到客棧門口
  out_shiguang1: { at: '山腰上的那道縫透著金光', wait: 0.9, to: '不能一見面就說嗎', cue: [['今天我站在外面，連你呼吸都聽得到', 'breath']] },
  out_shiguang2: { at: '還是伸手敲了兩下', wait: 0.5, late: 1, to: '外面冷，快進來', cue: [['還是伸手敲了兩下', 'knock'], ['^……我回來了。', 'home'], ['說完，拾光自己先笑了', 'laugh']] },
});
