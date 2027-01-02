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
    [/青菜種子放哪裡了/, [go('miao', 206, 134, 'R', { run: true }), ['face', 'player', 'miao']], 'with'],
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
  meet_heshi: { at: '他一身白衣，頭髮也全白了', to: '你請他進來坐。他在大堂角落', cue: [['往屋樑指了指', 'dust']] },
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

// ===== [v239duel] 料理比賽的專屬畫面：兩邊同時做菜、評審試吃、上秤比分、揭曉 =====
// 用途：作者 2026-12-30「料理比賽時希望可以跟冶煉一樣有專屬動畫畫面，增加臨場感、刺激感、有趣感，評審評比時也有各種有趣的反應」
//  ・分數早就算好了（Duel.evaluate），這裡只演出來。Duel.showRound、skipShow、next、showFinal（duel.js）叫這裡的 round、skip、final
//  ・一道菜分成幾段（segs）：open 開場、cook 兩邊一起做（COOK 是做法，WAY 決定哪一道菜用哪一套，手藝不足另外有出糗的）、serve 端上去、
//    taste 試吃（主審 REACT，吃到很好吃的會看見幻覺 DREAM；副審 SIDE 各有喜歡和不喜歡的反應）、weigh 上秤、end 結果
//  ・每一段的 ev 是 [第幾秒, 種類, …]：'s' 聲音、'f' 只有畫面、'do' 一定要做到（字、分數、小標籤）。快轉和跳過只做 'do'，所以不會漏掉分數
//  ・小人是遊戲裡的兩頭身小人（Pose39 的身體和手臂），放大兩倍；評審試吃的時候主審放大四倍、旁邊的人三倍。畫布 228×128 點
//  ・人物一定是遊戲原本的方塊小人，不補順、不換畫法（作者 12-30「不要改畫風，只要讓圖更細緻」），要更細就畫在物件和背景上
//  ・細圖用 spr、back 畫一次存起來；開場布幕還關著的時候，warm 先把後面會用到的都畫好，演到那裡才不會頓一下
//  ・二樓左邊是沒上場的夥伴，會照自己的口氣喊（FAN）；右邊是對手帶來的人和鎮上的人（TOWN）
const Duel239 = {
  W: 228, H: 128, cur: null, raf: 0, cp: null, hand: null, M: null, DISH: {},
  // 畫一塊。特寫的時候整個放大兩倍，所以可以用到半格（hi，見下面的「特寫用的細圖」）
  rr(g, x, y, w, h, c) { const s = Duel239.hi ? 2 : 1; g.fillStyle = c; g.fillRect(Math.round(x * s) / s, Math.round(y * s) / s, Math.round(w * s) / s, Math.round(h * s) / s); },
  // a→b 之間的進度（0～1）；eo 是先快後慢
  sg(u, a, b) { return Math.max(0, Math.min(1, (u - a) / (b - a))); },
  eo(k) { return 1 - Math.pow(1 - k, 3); },
  hop(u, a, b) { const k = Duel239.sg(u, a, b); return Math.sin(k * Math.PI); },
  // ---------- 人 ----------
  // x 左邊、y 腳底、k 一格幾點、m 身體、l／r 兩隻手的格子、flip 面向左邊、walk 走路的腳、eye 眼睛（shut happy wide star x tear side）、
  // mouth 嘴巴的顏色、skin 換臉色、tint [顏色, 濃度] 整個染色、spin 轉幾度、back 背影、held 手上的東西（畫在手的後面）、over 蓋在最前面的東西
  who(g, id, look0, p) {
    const look = p.skin ? Object.assign({}, look0, { skin: p.skin }) : look0, k = p.k || 2, m = p.m || 'idle', X = Math.round(p.x), Y = Math.round(p.y - 18 * k);
    const sx = m === 'wind' ? -1 : m === 'act' ? 1 : 0, sy = m === 'wind' ? 1 : 0, AX = X + sx * k, AY = Y + sy * k, rr = Duel239.rr;
    const img = Pose39.body(look, m, id || undefined), big = img._wide || img, off = img._wide ? 2 : 0;
    Duel239.cp = { l: p.l || [2, 12], r: p.r || [9, 12] };
    const ops = Pose39.ops(id || undefined, look, { m: 'duel239', ph: 'idle', k: 0 }), [hx, hy] = Duel239.hand;
    if (p.tint) for (const o of ops) if (o.c[0] === '#') o.c = Cook228.mix(o.c, p.tint);
    const cell = (x, y, c, w = 1, h = 1) => rr(g, AX + x * k, AY + y * k, w * k, h * k, c);
    g.save();
    try {
      if (!p.air) { g.globalAlpha = 0.35; rr(g, X + k, p.y - 1, 10 * k, k, '#0c0705'); g.globalAlpha = 1; }
      if (p.spin) { g.translate(X + 6 * k, Y + 9 * k); g.rotate(p.spin * Math.PI / 180); g.translate(-X - 6 * k, -Y - 9 * k); }
      if (p.flip) { g.translate(X * 2 + 12 * k, 0); g.scale(-1, 1); }
      const src = p.tint ? Cook228.tinted(big, p.tint) : big;
      if (p.back) { const q = Draw64.backOf(look); g.drawImage(q, X - (q.width - 12) / 2 * k, Y, q.width * k, 18 * k); return; }
      if (p.walk) {
        const legs = getCharSprite(look, id || undefined)[p.walk === 1 ? 'walk' : 'walk2'];
        g.drawImage(src, 0, 0, big.width, 16, X - off * k, Y, big.width * k, 16 * k); g.drawImage(p.tint ? Cook228.tinted(legs, p.tint) : legs, 0, 16, 12, 2, X, Y + 16 * k, 12 * k, 2 * k);
      } else g.drawImage(src, 0, 0, big.width, 18, X - off * k, Y, big.width * k, 18 * k);
      const E = Duel239.eyes(big, off);
      if (E && p.eye) Duel239.eye(g, E, X, Y, k, p.eye, p.tint ? Cook228.mix(look.skin || '#f6d3b3', p.tint) : look.skin || '#f6d3b3', p.t || 0);
      if (p.blush && E) for (const i of [0, 1]) { g.globalAlpha = 0.6; rr(g, X + (E.x[i] + (i ? 1 : -1)) * k, Y + (E.y1 + 1) * k - Math.ceil(k / 2), k, Math.ceil(k / 2), '#f0605c'); g.globalAlpha = 1; }
      if (p.mouth) cell(5, 9, p.mouth, 2, 1);
      Pose39.paint(g, ops, 'f', AX, AY, k);
      if (p.held) p.held(cell, hx, hy, AX, AY);
      Pose39.paint(g, ops, 'b', AX, AY, k);
      if (p.over) p.over(cell, X, Y);
    } finally { g.restore(); }
  },
  // 眼睛在哪幾格（找不到兩隻就不畫表情）
  eyes(big, off) {
    if (big._e239 !== undefined) return big._e239;
    const R = big._rows || [], xs = new Set(), ys = [];
    for (let y = 6; y < 10; y++) for (let x = 0; x < (R[y] || '').length; x++) if ('eEy'.includes(R[y][x])) { xs.add(x - off); ys.push(y); }
    return big._e239 = xs.size === 2 ? { x: [...xs].sort((a, b) => a - b), y0: Math.min(...ys), y1: Math.max(...ys) } : null;
  },
  eye(g, E, X, Y, k, e, skin, t) {
    const rr = Duel239.rr, d = PX.shade(skin, -0.62), h = (E.y1 - E.y0 + 1) * k, y = Y + E.y0 * k;
    E.x.forEach((c, i) => {
      const x = X + c * k, s = i ? 1 : -1;
      if (e === 'side') { rr(g, x - k, y, k * 2, h, '#ffffff'); rr(g, x, y, k, h, d); return; }   // 斜眼看
      rr(g, x, y, k, h, skin);
      if (e === 'shut' || e === 'tear') rr(g, x - (i ? 0 : 1), y + h - Math.max(2, k - 1), k + 1, Math.max(1, k - 1), d);
      if (e === 'tear') { const n = 4 + Math.floor(t * 14) % 5; rr(g, x, y + h, Math.max(2, k - 1), n * k / 2, '#9adcff'); rr(g, x, y + h + n * k / 2 - 1, Math.max(2, k - 1), 1, '#ffffff'); }
      if (e === 'happy') { if (k < 3) { rr(g, x - 1, y + 2, 1, 2, d); rr(g, x, y + 1, k, 1, d); rr(g, x + k, y + 2, 1, 2, d); } else for (const [a, b] of k < 4 ? [[-1, 4], [0, 3], [1, 2], [2, 3], [3, 4]] : [[-1, 5], [0, 4], [1, 3], [2, 3], [3, 4], [4, 5]]) rr(g, x + a, y + b - 1, 1, 2, d); }
      if (e === 'wide') { rr(g, x - 1, y - k + 1, k + 2, h + k, '#ffffff'); rr(g, x - 1, y - k, k + 2, 1, d); rr(g, x + (k - 2) / 2, y + h / 2 - 1, 2, 2, '#1a1210'); }
      if (e === 'star') { rr(g, x - 1, y + h / 2 - 1, k + 2, 2, '#ffc820'); rr(g, x + (k - 2) / 2, y - 1, 2, h + 2, '#ffc820'); rr(g, x + (k - 2) / 2, y + h / 2 - 1, 2, 2, '#fff8c8'); }
      if (e === 'x') for (let n = -2; n <= 2; n++) { rr(g, x + k / 2 + n, y + h / 2 + n, 1, 1, d); rr(g, x + k / 2 + n, y + h / 2 - n, 1, 1, d); }
      if (e === 'cross') { rr(g, x + (s < 0 ? k - 1 : -1), y + 1, k, h - 1, '#ffffff'); rr(g, x + (s < 0 ? k - 1 : 0), y + 2, Math.max(1, k - 1), h - 2, '#1a1210'); }   // 鬥雞眼
    });
  },
  // ---------- 小東西 ----------
  puff(g, x, y, t, n = 3, c = '#ffffff', w = 5) { for (let i = 0; i < n; i++) { const q = (t * 0.6 + i / n) % 1; g.globalAlpha = 0.55 * (1 - q); BGX.disc(g, Math.round(x + Math.sin(t * 2.6 + i * 2) * w * (0.4 + q)), Math.round(y - q * 20), 1 + Math.round(q * 3), c); } g.globalAlpha = 1; },
  bits(q, n, x, y, cs, v = 40) { Cook228.bits(q, n, x, y, cs, v); },
  conf(q, n, x, y, w) { const C = ['#f0c030', '#e04a3a', '#58a8e8', '#66c866', '#f088c0', '#fff0c0']; for (let i = 0; i < n; i++) q.parts.push({ k: 'f', c: C[i % 6], x: x + (Math.random() - 0.5) * w, y: y - Math.random() * 14, vx: (Math.random() - 0.5) * 16, vy: 8 + Math.random() * 18, t: -Math.random() * 1.1, d: 2.6 + Math.random() * 1.4, s: 1 + (i % 2) }); },
  pstep(q, dt) {
    for (const p of q.parts) { p.t += dt; if (p.t < 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'f') p.x += Math.sin(p.t * 7 + p.d * 9) * dt * 14; else if (p.k === 's' || p.g) p.vy += (p.g || 150) * dt; else p.r += dt * 2; }
    q.parts = q.parts.filter((p) => p.t < p.d);
  },
  pdraw(g, q) {
    for (const p of q.parts) {
      if (p.t < 0) continue; const k = p.t / p.d;
      if (p.k === 's') Duel239.rr(g, p.x, p.y, 1, 1, k < 0.4 ? '#fff6c8' : '#ff9a38');
      else if (p.k === 'b') Duel239.rr(g, p.x, p.y, p.s, p.s, p.c);
      else if (p.k === 'f') Duel239.rr(g, p.x, p.y, Math.floor(p.t * 8) % 2 ? 1 : 2, p.s + 1, p.c);
      else if (Duel239.hi) Duel239.cloudlet(g, p.x, p.y, Math.max(1, p.r * 0.75), 0.75 * (1 - k), [PX.shade(p.c, 0.35), p.c, PX.shade(p.c, -0.2)]);
      else { g.globalAlpha = 0.6 * (1 - k); BGX.disc(g, Math.round(p.x), Math.round(p.y), Math.max(1, Math.round(p.r)), p.c); g.globalAlpha = 1; }
    }
  },
  // 集中線：從畫面邊緣往 (cx,cy) 收
  speed(g, cx, cy, t, a, c = '#ffffff', r0 = 50) {
    g.globalAlpha = a; const n = 46, f = Math.floor(t * 12);
    for (let i = 0; i < n; i++) { const h = (i * 7919 + f * 104729) % 1000 / 1000, an = (i + h * 0.8) / n * Math.PI * 2, r1 = r0 + h * 26; BGX.line(g, cx + Math.cos(an) * r1 * 1.4, cy + Math.sin(an) * r1, cx + Math.cos(an) * 190, cy + Math.sin(an) * 150, c, i % 3 ? 1 : 2); }
    g.globalAlpha = 1;
  },
  dim(g, a, c = '#140a06') { if (a <= 0) return; g.globalAlpha = a; Duel239.rr(g, -4, -4, 240, 140, c); g.globalAlpha = 1; },
  // 光：從 (cx,cy) 往外一片一片
  rays(g, t, cx, cy, a, R, c) {
    if (a <= 0) return; g.save(); g.fillStyle = c; g.globalAlpha = a; const o = Math.floor(t * 8) * 0.045;
    try { for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6 + o; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(an) * R, cy + Math.sin(an) * R); g.lineTo(cx + Math.cos(an + 0.24) * R, cy + Math.sin(an + 0.24) * R); g.fill(); } } finally { g.restore(); }
  },
  // 菜：圖示（16×16）、上下的空白、平均的顏色
  async dish(rid) {
    if (Duel239.DISH[rid]) return Duel239.DISH[rid];
    const S = { ids: Object.keys((RECIPE[rid] || {}).ing || {}), id: rid }; await Cook228.icons(S);
    // 食材的圖示下面有空白，記下底在哪裡，擺在桌上才不會浮著
    const pics = S.pics.filter(Boolean).map((im) => { const d = im.getContext('2d').getImageData(0, 0, 16, 16).data; let b = 16; while (b > 1 && !d.subarray((b - 1) * 64, b * 64).some((v, i) => i % 4 === 3 && v > 60)) b--; return { im, b }; });
    return Duel239.DISH[rid] = { id: rid, im: S.icon, box: S.box, fc: S.fc, pics };
  },
  // 把幾個點連成平滑的線，每一段切 n 份
  curve(P, n) { const out = [], at = (i) => P[Math.max(0, Math.min(P.length - 1, i))]; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n, f = (k) => { const [a, b, c, d] = [at(i - 1)[k], at(i)[k], at(i + 1)[k], at(i + 2)[k]]; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); }; out.push([f(0), f(1)]); } out.push(P[P.length - 1]); return out; },
  // ---------- 大堂 ----------
  layer(k, f) { const L = Duel239.LAY = Duel239.LAY || {}; if (L[k]) return L[k]; const v = document.createElement('canvas'); v.width = Duel239.W; v.height = Duel239.H; const g = v.getContext('2d'); g.imageSmoothingEnabled = false; f(g, (x, y, w, h, c) => Duel239.rr(g, x, y, w, h, c)); return L[k] = v; },
  // 字：用系統的字畫好，再變成一點一點的
  glyph(g, s, cx, cy, n, c) {
    const v = document.createElement('canvas'); v.width = v.height = n + 6; const q = v.getContext('2d', { willReadFrequently: true });
    q.font = `900 ${n}px "Noto Serif TC", "Source Han Serif TC", "PMingLiU", "Songti TC", serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(s, (n + 6) / 2, (n + 6) / 2 + 1);
    const d = q.getImageData(0, 0, n + 6, n + 6).data; for (let y = 0; y < n + 6; y++) for (let x = 0; x < n + 6; x++) if (d[(y * (n + 6) + x) * 4 + 3] > 120) { const Y = cy - (n + 6) / 2 + y; Duel239.rr(g, cx - (n + 6) / 2 + x, Y, 1, 1, typeof c === 'function' ? c(Y) : c); }
  },
  // 二樓的觀眾。L 是 [{id, look, x, y, j 跳起來到第幾秒}]
  crowd(g, S) {
    const M = Duel239.M, b = S.cheer || 0;
    for (const f of M.up) {
      const j = Math.max(0, (f.j || 0) - S.t), up = j > 0 ? Math.abs(Math.sin(j * 11)) * 4 : b ? Math.abs(Math.sin(S.t * 8 + f.x)) * b * 3 : Math.floor(S.t * 1.3 + f.x) % 4 ? 0 : 1, im = getCharSprite(f.look, f.id || undefined).idle;
      g.drawImage(im, 0, 0, 12, 18, Math.round(f.x), Math.round(f.y - up), 12, 18);
    }
    g.drawImage(Duel239.rail(), 0, 0);
  },
  // 最前面一排觀眾的後腦勺
  heads(g, S, dy = 0) {
    const M = Duel239.M, b = S.cheer || 0;
    M.low.forEach((f, i) => { const im = Draw64.backOf(f.look), up = b ? Math.abs(Math.sin(S.t * 7.4 + i * 1.7)) * b * 6 : Math.floor(S.t * 1.1 + i * 0.7) % 3 ? 0 : 1; g.drawImage(im, Math.round(f.x - (im.width - 12)), Math.round(113 - up + dy), im.width * 2, 36); });
    g.globalAlpha = 0.28; Duel239.rr(g, 0, 112 + dy, 228, 20 - dy, '#1a0e08'); g.globalAlpha = 1;
  },
  // 評審席：S.J 主審在中間，副審在兩邊。p(i) 回傳那一位的姿勢
  seats(S) { const n = S.sides.length; return n === 2 ? [[S.J, 102], [S.sides[0], 77], [S.sides[1], 127]] : n === 1 ? [[S.J, 89], [S.sides[0], 116]] : [[S.J, 102]]; },
  bench(g, S, p) {
    const R = Duel239; R.seats(S).forEach(([J, x], i) => Duel239.who(g, null, J.look, Object.assign({ x, y: 88, air: 1 }, p ? p(i) : {})));
    g.drawImage(R.counter(), 72, 79); for (const x of S.sides.length === 1 ? [92, 137] : [114, 82, 146]) R.teacup(g, x, 80);
  },
  // 整個大堂。st 兩邊的灶台（回傳 false 就不畫）、pj 評審的姿勢
  stage(g, S, st, pj, mid) {
    g.drawImage(Duel239.hall(), 0, 0); Duel239.crowd(g, S); Duel239.bench(g, S, pj); if (mid) mid();
    for (const q of S.q) Duel239.station(g, q, () => st(q));
    Duel239.heads(g, S, S.lean || 0);
  },
  // 一邊的灶台：在這裡面用 Cook228 的座標（人在 x 17、腳底 65、灶 45～82）。右邊整個左右翻過來
  station(g, q, f) { g.save(); try { if (q.me) g.translate(-7, 50); else { g.translate(235, 50); g.scale(-1, 1); } f(); Duel239.pdraw(g, q); } finally { g.restore(); } },
  // ---------- 大堂和評審桌用的零件：木板、紅綢、燈籠、花格窗、桌布 ----------
  // 都寫在 grid 上一點一點畫，畫好存起來。ramp 是同一個顏色由暗到亮
  ramp(c, L = [-0.5, -0.3, -0.12, 0.04, 0.2, 0.42]) { return L.map((k) => Duel239.c32(BG43.shade(c, k))); },
  GOLD: ['#6c4310', '#a06c1c', '#d09a30', '#eec04c', '#ffe48c', '#fffbe0'],
  // 木板：一塊 w 寬，dir 是 1 就橫著鋪；木紋順著板子走，每一塊深淺不同，縫是暗的，旁邊有一道亮邊。o.len 每隔多長一個接縫、o.tone 再加深淺
  plank(G, x0, y0, x1, y1, c, w, dir, o = {}) {
    const P = BG43, H = P.hash, p = Duel239.ramp(c, [-0.44, -0.24, -0.1, 0, 0.1, 0.24]), s = o.s || 1, L = o.len || 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const a = dir ? y - y0 : x - x0, b = dir ? x : y, i = Math.floor(a / w), f = a % w, z = b + H(i, 3, s) * L, j = L ? Math.floor(z / L) : 0, e = L ? Math.floor(z % L) : 9, n = P.vnoise(a * 0.95 + i * 7, b * 0.075 + H(i, j, s + 1) * 40, s);
      const k = 2.7 + (H(i, j, s) - 0.5) * 1.5 + (n > 0.72 ? -1 : n < 0.22 ? 0.9 : 0) + (o.tone ? o.tone(x, y) : 0); G.put(x, y, f === w - 1 || e === 0 ? p[0] : p[Math.max(0, Math.min(5, Math.round(f === 0 || e === 1 ? k + 0.9 : k)))]);
    }
  },
  // 柱子：圓的，光從左上來
  post(G, x0, y0, y1, w, c = '#a02c20') { const p = Duel239.ramp(c, [-0.62, -0.42, -0.2, 0, 0.2, 0.5]); for (let i = 0; i < w; i++) { const u = (i + 0.5) / w, k = u < 0.12 ? 2 : u < 0.26 ? 4 : u < 0.4 ? 5 : u < 0.56 ? 3 : u < 0.72 ? 2 : u < 0.88 ? 1 : 0; for (let y = y0; y < y1; y++) G.put(x0 + i, y, p[k]); } },
  // 紅綢：每 sw 點垂一段，摺子從兩邊的結往中間散開，底邊滾金線、掛一排穗子
  swag(G, x0, x1, sw, h, d, n, off = 0) {
    const c = Duel239.c32, p = Duel239.ramp('#c23024', [-0.58, -0.38, -0.18, 0, 0.16, 0.38]), au = Duel239.GOLD.map(c);
    for (let x = x0; x < x1; x++) {
      const q = ((((x - x0 + off) % sw) + 0.5) / sw) * 2 - 1, e = h + d * (1 - q * q), E = Math.round(e);
      for (let y = 0; y < E; y++) { const t = (y + 0.5) / e, f = Math.sin(t * n * Math.PI * 2 - 0.9), l = 0.5 + f * 0.36 - (t < 0.12 ? 0.3 : 0) - q * 0.08; G.put(x, y, p[Math.max(0, Math.min(5, Math.floor(l * 6)))]); }
      G.put(x, E, au[Math.abs(q) < 0.5 ? 4 : 3]); G.put(x, E + 1, au[1]); if ((x + off) % 2) { G.put(x, E + 2, au[3]); if (sw > 40) G.put(x, E + 3, au[1]); }
    }
  },
  // 結和垂下來的兩片綢尾
  bow(G, x, y, w, h) {
    const c = Duel239.c32, p = Duel239.ramp('#c23024', [-0.58, -0.38, -0.18, 0, 0.16, 0.38]), au = Duel239.GOLD.map(c);
    for (let i = -w; i <= w; i++) { const L = h - Math.abs(((i + w) % w) - w / 2) * 1.2, k = [4, 5, 3, 2, 1, 3, 4, 2][(i + w) % 8]; for (let j = 0; j < L; j++) G.put(x + i, y + j, j > L - 2 ? au[3] : p[Math.max(0, k - (j < 3 ? 2 : 0))]); }
    Duel239.ball(G, x, y - 1, w * 0.86, w * 0.72, p, { tex: (a, b) => (Math.abs(Math.sin(Math.atan2(b - y + 1, a - x) * 3)) < 0.3 ? -0.2 : 0) }); Duel239.ball(G, x, y - 1, Math.max(1, w * 0.3), Math.max(1, w * 0.3), au.slice(1));
  },
  // 燈籠：裡面點著燈，中間最亮，外面一條一條竹骨，上下金箍，底下一束穗子
  lamp(G, cx, cy, rx, ry, top = 6, tail = 7) {
    const c = Duel239.c32, p = ['#7c140e', '#a81e16', '#d03424', '#ee5c38', '#ff9650', '#ffd890'].map(c), au = Duel239.GOLD.map(c), w1 = Math.max(2, Math.round(rx * 0.55)), nb = rx > 6 ? 5 : 3;
    for (let j = 1; j <= top; j++) G.put(cx, cy - ry - 2 - j, c('#3a2414'));
    for (let y = -Math.ceil(ry); y <= ry; y++) { const w = rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.6)) ** 2)); for (let x = -Math.floor(w); x <= w; x++) { const q = x / (w + 0.5), a = Math.asin(Math.max(-1, Math.min(1, q))) / Math.PI * nb, rib = Math.abs(a - Math.round(a)) < (rx > 6 ? 0.1 : 0.14), l = 0.98 - q * q * 0.62 - (y / ry) ** 2 * 0.3 - (x / rx) * 0.1 - (rib ? 0.2 : 0); G.put(cx + x, cy + y, p[Math.max(0, Math.min(5, Math.floor(l * 6)))]); } }
    for (const s of [-1, 1]) for (let x = -w1; x <= w1; x++) for (let j = 0; j < 2; j++) G.put(cx + x, cy + s * (ry + 0.6 + j), au[j ? 1 : x < -w1 / 3 ? 5 : x < w1 / 2 ? 3 : 2]);
    for (let j = 0; j < tail; j++) for (let i = -1; i <= 1; i++) if (j < 2 ? i === 0 : (j + i + 3) % 5 || j < tail - 2) G.put(cx + i, cy + ry + 3 + j, j < 2 ? au[4] : i === 0 ? c('#f0583c') : i < 0 ? c('#d83828') : c('#8c1c14'));
  },
  // 花格窗：外框、透著光的窗紙、格子（中間一個菱形）
  pane(G, x, y, w, h, glow = 1) {
    const c = Duel239.c32, f = ['#24140a', '#4c2e1a', '#7a5030', '#a87848'].map(c), p = ['#b87c38', '#d89c50', '#ecb868', '#f8d28c', '#ffe8b4'].map(c), cx = (w - 1) / 2, cy = (h - 1) / 2, a = Math.round(w * 0.27), r = w * 0.36;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const e = Math.min(i, j, w - 1 - i, h - 1 - j); if (e < 2) { G.put(x + i, y + j, e === 0 ? f[0] : i === 1 || j === 1 ? f[3] : f[1]); continue; }
      const d = Math.abs(i - cx) + Math.abs(j - cy) * 0.8, on = Math.abs(d - r) < 0.75 || (d > r && (i === a || i === w - 1 - a || j === Math.round(h * 0.16) || j === h - 1 - Math.round(h * 0.16) || (Math.abs(j - cy) < 0.6 && i !== a)));
      if (on) { G.put(x + i, y + j, f[1]); continue; } const l = 0.98 - Math.hypot((i - cx) / w, (j - cy) / h) * 0.95 + (BG43.hash(x + i, y + j, 4) - 0.5) * 0.1; G.put(x + i, y + j, p[Math.max(0, Math.min(4, Math.floor(l * 5 * glow)))]);
    }
  },
  // 桌布：直的摺子、金線繡的雲、一條回紋邊、一排穗子
  cloth(G, x0, x1, y0, y1, o = {}) {
    const R = Duel239, c = R.c32, p = R.ramp('#b02c22', [-0.6, -0.42, -0.22, -0.04, 0.14, 0.34]), au = R.GOLD.map(c), b = y1 - (o.b || 9);
    for (let x = x0; x < x1; x++) {
      const f = Math.sin(x * 0.36 + Math.sin(x * 0.11) * 1.5) * 0.62 + Math.sin(x * 0.155 + 1) * 0.38;
      for (let y = y0; y < y1 - 3; y++) { const z = (y - y0) / (y1 - y0), k = 2.6 + f * (0.7 + z * 1.5) - (y - y0 < 2 ? 2 : y - y0 < 4 ? 1 : 0); G.put(x, y, p[Math.max(0, Math.min(5, Math.round(k)))]); }
      const m = f < -0.4 ? 1 : f > 0.4 ? 4 : 3; G.put(x, b, au[m]); G.put(x, b + 4, au[m]); const t = (x - x0) % 8; for (let j = 1; j < 4; j++) if ([[1, 1, 1, 1, 1, 0, 0, 0], [1, 0, 0, 0, 1, 0, 1, 1], [1, 0, 1, 1, 1, 0, 0, 1]][j - 1][t]) G.put(x, b + j, au[Math.max(1, m - 1)]);
      G.put(x, y1 - 4, au[m]); for (let j = 0; j < 3; j++) if (x % 3 !== 2) G.put(x, y1 - 3 + j, au[x % 3 ? 1 : Math.min(4, m + 1) - (j > 1 ? 1 : 0)]);
    }
    const C = ['....xxx....', '..xx...x...', '.x..xx..xx.', 'x..x..x.x.x', 'x...xx..x..', '.xxxxxxxxx.']; if (o.cloud) for (let x = x0 + o.cloud / 2; x < x1; x += o.cloud) C.forEach((row, j) => { for (let i = 0; i < 11; i++) if (row[i] === 'x') G.put(x - 5 + i, y0 + (o.cy || 6) + j, au[i < 4 ? 3 : i < 8 ? 2 : 1]); });
  },
  // 牆上淡淡的祥雲，K 是一朵雲
  CLOUD: ['......xxxx.......', '.....x....x..xx..', '..xxx..xx..xx..x.', '.x....x..x....x..', 'x..xx..x.x.xx..x.', 'x.x..x..x.x..x..x', '.x....x...x...xx.', '..xxxxxxxxxxxx...'],
  clouds(G, x0, y0, x1, y1, dx, dy, c, on) { const K = Duel239.CLOUD; for (let j = 0, y = y0; y < y1; y += dy, j++) for (let x = x0 + (j % 2 ? dx / 2 : 0) - 8; x < x1; x += dx) K.forEach((r, b) => { for (let a = 0; a < r.length; a++) { const X = Math.round(x + a), Y = y + b; if (r[a] === 'x' && X >= x0 && X < x1 && Y < y1 && (!on || on(X, Y))) G.put(X, Y, c); } }); },
  // 灰泥牆：上面被紅綢擋住的地方和兩邊比較暗
  wall(G, x0, y0, x1, y1, c, top) { const P = BG43, p = Duel239.ramp(c, [-0.34, -0.2, -0.09, 0, 0.12, 0.26]), w = x1 - x0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const u = (x - x0 + 0.5) / w, l = 3.3 - Math.max(0, top + 8 - y) * 0.16 - Math.pow(Math.abs(u * 2 - 1), 5) * 1.6 + (P.vnoise(x * 0.09, y * 0.12, 3) - 0.5) * 1.5 + (P.hash(x, y, 6) - 0.5) * 0.7; G.put(x, y, p[Math.max(0, Math.min(5, Math.round(l)))]); } Duel239.clouds(G, x0 + 3, top + 4, x1 - 3, y1, 34, 15, p[2]); },
  // 評審桌後面的牆
  near() {
    return Duel239.spr('近景', 228, 104, (G, c) => {
      const R = Duel239, au = R.GOLD.map(c); R.wall(G, 40, 0, 188, 104, '#dec896', 14);
      for (const x0 of [0, 186]) { R.plank(G, x0, 0, x0 + 42, 104, '#6e472e', 9, 0, { s: x0 + 3, tone: (x, y) => (y < 20 ? -(20 - y) * 0.1 : 0) }); const o = x0 ? 5 : 3; for (const x of [o, o + 17]) R.pane(G, x0 + x, 17, 15, 37); for (let x = x0; x < x0 + 42; x++) { G.put(x, 59, c('#a87848')); G.put(x, 60, c('#7a5030')); G.put(x, 61, c('#2c180c')); } }
      for (const x of [39, 183]) { R.post(G, x, 0, 104, 6); for (const y of [20, 66]) for (let i = 0; i < 6; i++) { G.put(x + i, y, au[4 - (i > 3)]); G.put(x + i, y + 1, au[i % 2 ? 1 : 3]); G.put(x + i, y + 2, au[2 - (i > 3)]); G.put(x + i, y + 3, c('#4c100c')); } }
      R.swag(G, 0, 228, 57, 8, 8, 2.4); for (const x of [57, 171]) R.bow(G, x, 8, 5, 15); R.bow(G, 114, 8, 4, 11); for (const x of [84, 144]) R.lamp(G, x === 84 ? 63 : 165, 32, 9, 8, 9, 9);
    });
  },
  // 評審桌：上面 n 點高的桌面，底下是桌布（一直到畫面底）
  desk(n) {
    return Duel239.spr('長桌' + n, 228, n > 15 ? 46 : 32, (G, c) => {
      const R = Duel239, p = R.ramp('#c88a50', [-0.5, -0.26, -0.1, 0.06, 0.26, 0.5]); R.plank(G, 0, 0, 228, n, '#c48850', 7, 1, { len: 92, s: 4, tone: (x, y) => (y < 2 ? 1.6 : 0) + (Math.abs(x - 114) < 60 ? 0.3 : -0.2) });
      for (let x = 0; x < 228; x++) { G.put(x, 0, p[5]); G.put(x, n - 3, p[4]); G.put(x, n - 2, p[2]); G.put(x, n - 1, p[0]); } R.cloth(G, 0, 228, n, G.h, { b: 10, cloud: n > 15 ? 38 : 0, cy: 4 });
    });
  },
  // 開場的布幕，左邊那一片（116 寬）
  curtain() {
    return Duel239.spr('布幕', 116, 128, (G, c) => {
      const R = Duel239, p = R.ramp('#a82a20', [-0.62, -0.44, -0.24, -0.04, 0.14, 0.32]), au = R.GOLD.map(c); for (let x = 0; x < 116; x++) { const f = Math.sin(x * 0.42 + Math.sin(x * 0.09) * 1.8) * 0.75 + Math.sin(x * 0.17) * 0.25; for (let y = 0; y < 128; y++) G.put(x, y, x > 112 ? au[x === 113 ? 4 : x === 114 ? 3 : 1] : y > 117 ? (y === 118 || y === 122 ? au[f > 0 ? 4 : 3] : y < 122 ? au[(x + y) % 3 ? 2 : 1] : x % 3 === 2 ? p[1] : au[x % 3 ? 1 : 3]) : p[Math.max(0, Math.min(5, Math.round(2.6 + f * 2.4 - (y < 6 ? 1.2 : 0))))]); }
      for (let y = 14; y < 112; y += 32) for (const x of [y % 64 > 30 ? 24 : 56, y % 64 > 30 ? 88 : 104]) R.CLOUD.forEach((r, j) => { for (let i = 0; i < 17; i++) if (r[i] === 'x' && x - 8 + i < 112) G.put(x - 8 + i, y + j, au[2]); });
    });
  },
  // 銀罩子：上面照得出燈光，邊上一圈金線，頂上一顆金珠
  dome(g, x, y, z = 1) {
    const R = Duel239, im = R.spr('銀罩', 42, 34, (G, c) => {
      const p = ['#4c5468', '#76809a', '#a0abc0', '#c4cddb', '#e6ecf4', '#ffffff'].map(c), au = R.GOLD.map(c), wm = c('#c8a890');
      for (let y = 7; y < 30; y++) for (let x = 3; x < 39; x++) { const u = (x - 20.5) / 17.6, v = (30 - y) / 22.5, d = Math.hypot(u, v); if (d > 1) continue; let l = 0.62 - u * 0.34 + v * 0.14 - Math.pow(d, 6) * 0.34; const a = u + v * v * 0.28; if (Math.abs(a + 0.52) < 0.09 && v < 0.86) l += 0.5; if (Math.abs(a - 0.62) < 0.06 && v < 0.6) l += 0.2; if (y === 24 || y === 26) l -= 0.2; if (y === 25) l += (x % 4 < 2 ? 0.16 : -0.2); G.put(x, y, u > 0.72 && v < 0.4 ? wm : p[Math.max(0, Math.min(5, Math.floor(l * 6)))]); }
      for (let x = 1; x < 41; x++) { G.put(x, 30, au[x < 12 ? 5 : x < 28 ? 4 : 3]); G.put(x, 31, au[2]); G.put(x, 32, p[x < 30 ? 2 : 1]); } for (let i = -3; i <= 3; i++) G.put(20 + i, 7, au[2]); R.ball(G, 20, 4, 3.2, 3.2, au); G.rim(c('#2c3040'));
    }); if (z >= 2) g.drawImage(im, x - 20, y - 31); else g.drawImage(R.half(im), x - 10, y - 15);
  },
  // 菜的圖示放大兩倍再把鋸齒修細：斜的邊補半格、同一塊東西裡深淺不同的地方中間補一個顏色。輪廓線不動，所以還是原來那道菜
  big(D) {
    if (D.big) return D.big; const s = D.im.getContext('2d').getImageData(0, 0, 16, 16), S = new Uint32Array(s.data.buffer), at = (x, y) => (x < 0 || y < 0 || x > 15 || y > 15 ? 0 : S[y * 16 + x]), ch = (c) => [c & 255, c >> 8 & 255, c >> 16 & 255], cl = (c) => c >>> 24 > 60, lum = (c) => { const [r, g, b] = ch(c); return r * 0.3 + g * 0.59 + b * 0.11; };
    const eq = (a, b) => { if (!cl(a) || !cl(b)) return !cl(a) && !cl(b); const A = ch(a), B = ch(b); return Math.abs(A[0] - B[0]) + Math.abs(A[1] - B[1]) + Math.abs(A[2] - B[2]) < 40; }, G = Duel239.grid('菜' + D.id, 32, 32);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const E = at(x, y), U = at(x, y - 1), B = at(x, y + 1), L = at(x - 1, y), R = at(x + 1, y);
      [[U, L, B, R, 0, 0], [U, R, B, L, 1, 0], [B, L, U, R, 0, 1], [B, R, U, L, 1, 1]].forEach(([v, h, v2, h2, i, j]) => {
        let c = E; if (eq(v, h) && !eq(v, v2) && !eq(h, h2)) c = v; else if (cl(E) && lum(E) > 60) { const N = [v, h].filter((q) => cl(q) && lum(q) > 60 && !eq(q, E) && Math.abs(lum(q) - lum(E)) < 90); if (N.length) { const A = ch(E), Q = ch(N[0]), m = N.length > 1 ? 0.42 : 0.28; c = (0xff000000 | Math.round(A[2] + (Q[2] - A[2]) * m) << 16 | Math.round(A[1] + (Q[1] - A[1]) * m) << 8 | Math.round(A[0] + (Q[0] - A[0]) * m)) >>> 0; } }
        if (cl(c) && lum(c) <= 60) { const q = [v, h].filter((t) => cl(t) && lum(t) > 60)[0]; if (q) { const Q = ch(q); c = (0xff000000 | Math.round(Q[2] * 0.52 + 14) << 16 | Math.round(Q[1] * 0.46 + 6) << 8 | Math.round(Q[0] * 0.5 + 8)) >>> 0; } }
        if (cl(c)) G.P[(y * 2 + j) * 32 + x * 2 + i] = (c | 0xff000000) >>> 0;
      });
    }
    return D.big = G.done();
  },
  // 開始吃以後用的那一張：拿掉熱氣和亮光，再看從哪一列（t）開始是菜、哪一列（m，最寬的那一列）是碗口
  food(D) {
    if (D.eat) return D.eat; const G = Duel239.grid('*g吃' + D.id, 16, 16), d = D.im.getContext('2d').getImageData(0, 0, 16, 16), S = new Uint32Array(d.data.buffer), on = (i) => d.data[i * 4 + 3] > 60, seen = new Set(), W = [];
    for (let i = 0; i < 256; i++) { if (!on(i) || seen.has(i)) continue; const Q = [i]; seen.add(i); for (let n = 0; n < Q.length; n++) for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const X = Q[n] % 16 + x, Y = (Q[n] >> 4) + y, k = Y * 16 + X; if (X >= 0 && X < 16 && Y >= 0 && Y < 16 && on(k) && !seen.has(k)) { seen.add(k); Q.push(k); } } if (Q.length > 13 || Math.max(...Q) > 144) for (const k of Q) G.P[k] = S[k]; }
    for (let y = 0; y < 16; y++) { let n = 0; W[y] = 0; for (let x = 0; x < 16; x++) W[y] = Math.max(W[y], G.P[y * 16 + x] ? ++n : (n = 0)); } let t = 0; while (t < 15 && !W[t]) t++; const max = Math.max(...W); let m = t; while (m < 15 && W[m] < max - 1) m++; const im = G.done(); return D.eat = { im, t, m, id: D.id + '吃' };
  },
  // 把菜畫成一盤，(x,y) 是盤底中間，z 放大幾倍；n 還剩多少（1～0，從上面一口一口吃掉）；ware 青花瓷盤
  plate(g, q, x, y, z = 1, n = 1, ware) {
    const R = Duel239, D = q.D; x = Math.round(x); y = Math.round(y);
    const im = R.spr('盤' + (ware ? 1 : 0), 44, 14, (G, c) => { const p = ['#8c8a94', '#b8b4b4', '#dcd8d0', '#f2efe8', '#ffffff'].map(c), blue = c('#3458ac'), sky = c('#8cace0'); for (let x = 9; x < 35; x++) for (let j = 0; j < 3; j++) G.put(x, 9 + j, p[j > 1 ? 0 : 1]); for (let y = 0; y < 11; y++) for (let x = 0; x < 44; x++) { const u = (x - 21.5) / 20.5, v = (y - 5) / 4.4, d = Math.hypot(u, v), b = Math.hypot(u, (y - 6.4) / 4.2); if (d > 1) { if (b < 1 && y > 5) G.put(x, y, p[y > 8 ? 1 : 2]); continue; } const a = Math.atan2(v, u); G.put(x, y, d > 0.9 ? p[v < 0 || u < -0.5 ? 4 : 3] : d > 0.68 ? (ware ? (Math.abs(((a * 3.2 + 20) % 1) - 0.5) < 0.24 ? blue : d > 0.8 ? sky : p[4]) : p[3]) : d > 0.6 ? (ware ? blue : p[1]) : p[v < -0.1 ? 2 : 3]); } G.rim(c('#3c3a48')); });
    g.globalAlpha = 0.3; R.rr(g, x - 11 * z, y + z * 0.5, 22 * z, z, '#0c0705'); g.globalAlpha = 1; if (z >= 1.5) g.drawImage(im, 0, 0, 44, 14, x - Math.round(11 * z), y - Math.round(4.5 * z), 22 * z, 7 * z); else g.drawImage(R.half(im), x - 11, y - 5);
    if (!D || !D.im || n <= 0) return;
    const [a, b] = D.box, k = z > 1 ? 2 : 1, E = n < 1 ? R.food(D) : D, src = k > 1 ? R.big(E) : E.im, f = z / k, by = y - z * 1.5, X = x - 8 * z; if (n >= 1) { const h = (b - a) * k; g.drawImage(src, 0, a * k, 16 * k, h, X, by - h * f, 16 * z, h * f); return; }
    const { t, m } = E, H = (m - t) * k, h0 = (b - m) * k; g.drawImage(src, 0, m * k, 16 * k, h0, X, by - h0 * f, 16 * z, h0 * f);
    for (let i = 0; i < 16 * k; i++) { const u = Math.abs(i + 0.5 - 8 * k) / (8 * k), h = Math.round(H * n * (0.84 + u * 0.2) - (1 - u) * (0.5 + 0.5 * Math.sin(i * 1.9 / k + 1)) * k * 0.7); if (h > 0) g.drawImage(src, i, t * k, 1, H, X + i * f, by - (h0 + h) * f, f, h * f); }
  },
  // 後面的牆、二樓看台裡面、地板、紅毯
  hall() {
    return Duel239.layer('hall', (g) => {
      const R = Duel239, P = BG43; g.drawImage(R.spr('大堂', 228, 128, (G, c) => {
        const au = R.GOLD.map(c), bm = R.ramp('#6a4228'), line = (x0, x1, y, k) => { for (let x = x0; x < x1; x++) G.put(x, y, k); };
        R.plank(G, 0, 46, 228, 92, '#7e583c', 13, 0, { s: 2, tone: (x, y) => (y < 60 ? -(60 - y) * 0.14 : 0) + (y > 87 ? -0.8 : 0) });
        // 牆腳一排框板
        for (const [a, b] of [[0, 70], [158, 228]]) { line(a, b, 73, c('#a87c54')); line(a, b, 74, c('#5a3a24')); for (let x = a; x < b; x++) for (let y = 75; y < 91; y++) { const i = (x - a + 6) % 23, e = Math.min(i, 22 - i, y - 75, 90 - y); if (e === 2) G.put(x, y, c(i === 2 || y === 77 ? '#4e3220' : '#9c7048')); else if (e < 2 && i === 0) G.put(x, y, c('#4e3220')); } }
        for (const x0 of [0, 156]) {
          R.plank(G, x0, 0, x0 + 72, 40, '#50341f', 9, 0, { s: 5, tone: (x, y) => (y < 5 ? -1.4 : y > 26 ? -0.8 : 0) }); for (let x = x0 + 4; x < x0 + 60; x += 17) R.pane(G, x, 4, 14, 23);
          for (let x = x0; x < x0 + 72; x++) { for (let y = 0; y < 3; y++) G.put(x, y, bm[y === 0 ? 2 : y === 1 ? 3 : 0]); for (let y = 46; y < 51; y++) G.put(x, y, bm[[2, 3, 1, 1, 0][y - 46]]); }
          for (const x of [x0 + (x0 ? 6 : 62), x0 + (x0 ? 14 : 54)]) for (let j = 0; j < 5; j++) for (let i = 0; i < 6 - j; i++) G.put(x0 ? x + i : x + 5 - i, 51 + j, bm[i === 5 - j ? 4 : j === 0 ? 3 : 2]);   // 樑下的雀替
          for (let x = x0 + 11; x < x0 + 70; x += 27) { P.ditherGlow(g, x, 57, 13, '#ffb860', 0.4); R.lamp(G, x, 57, 4, 3.6, 3, 6); }
        }
        // 中間的牆
        R.wall(G, 76, 0, 152, 90, '#ecdab0', 12); for (const [x, y] of [[104, 9], [124, 9]]) for (let j = 0; j < 8; j++) G.put(x, y + j, c(j % 2 ? '#8a5a20' : '#d8a030'));
        // 匾：金框斜著刻一圈，四個角各一朵如意
        for (let y = 0; y < 36; y++) for (let x = 0; x < 36; x++) { const e = Math.min(x, y, 35 - x, 35 - y), up = x + y < 35, X = 96 + x, Y = 14 + y; if (e === 0) G.put(X, Y, c('#2e1a0c')); else if (e < 5) G.put(X, Y, au[e === 1 ? (up ? 5 : 2) : e === 2 ? (up ? 4 : 2) : e === 3 ? ((x + y) % 3 ? 3 : 1) : up ? 1 : 3]); else { const l = 0.55 - (y - 18) * 0.012 + (P.hash(x, y, 2) - 0.5) * 0.08 - (e === 5 ? 0.3 : 0); G.put(X, Y, c(l > 0.62 ? '#b02a24' : l > 0.42 ? '#a02420' : l > 0.32 ? '#8a1c1a' : '#6c1412')); } }
        for (const sx of [0, 1]) for (const sy of [0, 1]) ['aaaa.', 'abba.', 'ab.ba', 'aabba', '..aa.'].forEach((r, j) => { for (let i = 0; i < 5; i++) if (r[i] !== '.') G.put(96 + (sx ? 35 - i : i), 14 + (sy ? 35 - j : j), au[r[i] === 'a' ? 4 : 1]); });
        R.swag(G, 76, 152, 38, 6, 7, 1.7); R.bow(G, 114, 7, 3, 8); for (const x of [86, 142]) R.lamp(G, x, 21, 6, 5.4, 5, 7);
        for (const x of [69, 152]) { R.post(G, x, 0, 91, 7); for (const y of [12, 62]) for (let i = 0; i < 7; i++) { G.put(x + i, y, au[4 - (i > 4)]); G.put(x + i, y + 1, au[i % 2 ? 1 : 3]); G.put(x + i, y + 2, au[2 - (i > 4)]); } for (let j = 0; j < 6; j++) for (let i = -1 - (j > 3); i < 8 + (j > 3); i++) G.put(x + i, 87 + j, c(j === 0 ? '#d0d4da' : i < 1 ? '#b4b8c0' : i > 5 ? '#62656e' : j === 5 ? '#6c6f78' : '#9498a0')); }
        // 地板和紅毯
        R.plank(G, 0, 91, 228, 128, '#aa784c', 7, 1, { len: 52, s: 8, tone: (x, y) => 0.4 - (y - 91) * 0.03 - (y < 93 ? 1.4 : 0) }); line(0, 69, 91, c('#4c3020')); line(159, 228, 91, c('#4c3020'));
        const rd = R.ramp('#b03628'); for (let y = 92; y < 128; y++) { const w = 46 + (y - 91) * 0.9; for (let x = Math.ceil(114 - w); x < 114 + w; x++) { const e = Math.min(x - 114 + w, 114 + w - x), v = P.hash(x, y, 3); G.put(x, y, e < 1 ? au[1] : e < 3 ? au[3] : e < 4 ? au[1] : e > 7 && e < 8 ? au[2] : rd[v > 0.95 ? 4 : v < 0.05 ? 1 : (y * 2 + x) % 4 ? 3 : 2]); } }
      }), 0, 0);
      for (const [d, c] of [[1, '#4c0c0a'], [0, '#ffe49a']]) R.glyph(g, '味', 114 + d, 32 + d, 22, c); R.glyph(g, '味', 114, 32, 22, (y) => (y < 25 ? '#fff8d8' : y < 32 ? '#ffe9a0' : y < 38 ? '#f8d070' : '#e8b444'));
      for (const x0 of [0, 156]) for (let x = x0 + 11; x < x0 + 70; x += 27) BGX.glow(g, x, 58, 15, '#ffa850', 0.24); for (const x of [86, 142]) BGX.glow(g, x, 22, 18, '#ffa850', 0.2);
    });
  },
  // 二樓的欄杆：扶手、一根一根車出來的欄杆柱、刻著回紋的底樑
  rail() {
    return Duel239.spr('欄杆', 228, 50, (G, c) => {
      const R = Duel239, p = R.ramp('#a4643a', [-0.56, -0.36, -0.16, 0.04, 0.24, 0.46]), au = R.GOLD.map(c);
      for (const x0 of [0, 156]) {
        for (let x = x0 + 1; x < x0 + 72; x += 6) for (let y = 30; y < 39; y++) { const w = y === 32 || y === 36 ? 3 : y > 32 && y < 36 ? 2 : 1; for (let i = 0; i < w + 1; i++) G.put(x + i - (w > 2 ? 1 : 0), y, p[i === 0 ? 4 : i >= w ? 1 : 3]); }
        for (let x = x0; x < x0 + 72; x++) { [5, 4, 2, 0].forEach((k, j) => G.put(x, 26 + j, p[k])); const t = (x - x0) % 8; [4, 3, 2, 2, 2, 2, 1, 0].forEach((k, j) => G.put(x, 39 + j, p[k])); for (let j = 0; j < 3; j++) if ([[1, 1, 1, 1, 1, 0, 0, 0], [1, 0, 0, 0, 1, 0, 1, 1], [1, 0, 1, 1, 1, 0, 0, 1]][j][t]) G.put(x, 41 + j, p[0]); else G.put(x, 41 + j, p[3]); }
        for (const x of [x0, x0 + 35, x0 + 69]) for (let y = 24; y < 39; y++) for (let i = 0; i < 3; i++) G.put(x + i, y, y < 26 ? au[i ? 2 : 4] : p[i === 0 ? 5 : i === 1 ? 3 : 1]);
      }
    });
  },
  // 評審席的長桌、每個人面前一杯茶
  counter() { return Duel239.spr('評審席', 84, 24, (G, c) => { const R = Duel239, p = R.ramp('#c88a50', [-0.5, -0.26, -0.1, 0.06, 0.26, 0.5]); for (const x of [3, 78]) for (let y = 18; y < 24; y++) for (let i = 0; i < 3; i++) G.put(x + i, y, p[i ? 0 : 1]); R.cloth(G, 4, 80, 4, 21, { b: 9 }); for (let x = 2; x < 82; x++) [5, 3, 1].forEach((k, j) => G.put(x, 1 + j, p[Math.max(0, k - (x > 78 ? 1 : 0))])); }); },
  // 手上那一小杯醒神茶；喝的時候杯口朝嘴巴斜過去
  jade(g, x, y, tip) {
    const r = (a, b, w, h, c) => Duel239.rr(g, x + a, y + b, w, h, c);
    if (tip) { r(-4, -4, 2, 6, '#f4faf0'); r(-2, -5, 4, 7, '#dcecd8'); r(2, -4, 2, 5, '#a8c8a8'); r(4, -3, 1, 3, '#7ca080'); r(-2, -5, 4, 1, '#ffffff'); r(0, -3, 1, 3, '#5c9c74'); r(-1, -2, 3, 1, '#5c9c74'); r(-5, -4, 1, 5, '#6ca04c'); return; }
    r(-4, -5, 8, 1, '#ffffff'); r(-3, -4, 6, 1, '#7cb858'); r(-1, -4, 3, 1, '#a8dc7c'); r(-4, -4, 1, 2, '#f4faf0'); r(3, -4, 1, 2, '#a8c8a8'); r(-4, -3, 8, 2, '#dcecd8'); r(-3, -1, 6, 1, '#c4dcc4'); r(-2, 0, 4, 1, '#7ca080'); r(-3, -3, 1, 2, '#ffffff'); r(2, -3, 2, 2, '#a8c8a8'); r(-1, -3, 1, 2, '#5c9c74'); r(1, -3, 1, 1, '#5c9c74');
  },
  teacup(g, x, y) { const r = (a, b, w, h, c) => Duel239.rr(g, x + a, y + b, w, h, c); r(-3, -4, 6, 1, '#ffffff'); r(-3, -3, 6, 1, '#e4e8f0'); r(-2, -2, 4, 1, '#a8b4c8'); r(-2, -4, 3, 1, '#b8cc88'); r(0, -3, 1, 1, '#4a6cb8'); r(-3, -1, 6, 1, '#8c5428'); },
  // ---------- 大秤 ----------
  // 秤柱：銅的，一節一節有箍；上面一片刻度盤，指針跟著秤桿擺（t 是秤桿歪多少）
  pillar(g, t, T) {
    const R = Duel239; g.drawImage(R.spr('秤柱', 44, 84, (G, c) => {
      const p = ['#5c3a0c', '#8c5c18', '#c08a2c', '#e6b646', '#ffe08c', '#fffbe0'].map(c); for (let y = 6; y < 84; y++) { const k = y % 22, w = k < 1 ? 5 : k < 4 ? 6 : k < 5 ? 5 : 4; for (let i = -w; i <= w; i++) { const u = i / (w + 0.5), l = u < -0.7 ? 2 : u < -0.3 ? 5 : u < 0.05 ? 4 : u < 0.4 ? 3 : u < 0.75 ? 2 : 0; G.put(22 + i, y, p[Math.max(0, l - (k === 4 ? 1 : 0))]); } }
      for (let y = 14; y < 32; y++) for (let x = 3; x < 42; x++) { const d = Math.hypot(x - 22, y - 9), a = Math.atan2(y - 9, x - 22); if (d > 21 || d < 9 || a < 0.42 || a > Math.PI - 0.42) continue; const tick = Math.abs(((a * 9 + 40) % 1) - 0.5) > 0.4; G.put(x, y, d > 19.6 || d < 10.4 ? p[d > 19.6 ? 2 : 1] : tick && d > 15.5 ? c('#7c1c14') : c(d > 18.4 ? '#e8d8ac' : '#fbf2d4')); } G.rim(c('#3a2208'));
    }), 92, 20);
    // 指針最多指到刻度的盡頭，歪到底的時候會在那裡抖
    const z = Math.max(-1, Math.min(1, t * 1.7)), a = Math.PI / 2 + z * 1.02 + (Math.abs(z) === 1 ? Math.sin(T * 34) * 0.07 : 0), x = 114 + Math.cos(a) * 18, y = 29 + Math.sin(a) * 18; R.thin(g, 114, 30, x + 1, y, '#5c0f0a', 1); R.thin(g, 114, 29, x, y, '#e03a24', 1);
  },
  // 秤桿：中間粗兩頭細，箍了幾圈；a 歪多少，L 半長
  beam(g, a, L) {
    const R = Duel239, rr = R.rr, s = Math.sin(a), c = Math.cos(a), n = Math.round(L * c); for (let i = -n; i <= n; i++) { const k = Math.abs(i) / n, y = 28 + i / c * s, th = Math.round(5 - k * 2.4), b = Math.abs(k - 0.34) < 0.03 || Math.abs(k - 0.7) < 0.03; rr(g, 114 + i, y - 3, 1, 1, '#3a2208'); rr(g, 114 + i, y - 2, 1, th, b ? '#8c5c18' : '#dca83c'); rr(g, 114 + i, y - 2, 1, 1, b ? '#e6b646' : '#fff0b0'); rr(g, 114 + i, y - 3 + th, 1, 1, b ? '#5c3a0c' : '#a06c1c'); rr(g, 114 + i, y - 2 + th, 1, 1, '#3a2208'); }
    g.drawImage(R.spr('秤心', 18, 18, (G, k) => { const p = ['#5c3a0c', '#8c5c18', '#c08a2c', '#e6b646', '#ffe08c', '#fffbe0'].map(k); for (let i = 0; i < 8; i++) { const n = i * Math.PI / 4; R.ball(G, 9 + Math.cos(n) * 5.6, 9 + Math.sin(n) * 5.6, 2, 2, p); } R.ball(G, 9, 9, 5.6, 5.6, p); R.ball(G, 9, 9, 3, 3, ['#1c5458', '#2e8480', '#4cb0a0', '#a0e4cc', '#f0fff8'].map(k)); G.rim(k('#3a2208')); }), 105, 17);
  },
  // 秤盤：f 是 0 畫整個盤子，1 只畫前面那一圈邊（蓋在菜的盤底前面）
  pan(g, x, y, f) {
    const R = Duel239, im = R.spr('秤盤' + f, 54, 16, (G, c) => {
      const p = ['#5c3a0c', '#8c5c18', '#c08a2c', '#e6b646', '#ffe08c', '#fffbe0'].map(c); for (let i = -25; i <= 25; i++) { const h = Math.sqrt(1 - (i / 25.5) ** 2), u = i / 25; if (!f) { for (let j = 0; j < 9 * Math.pow(h, 0.8); j++) { const l = 3.4 - u * 1.4 - j * 0.34 + (j === 3 ? -1 : j > 3 && j < 6 && (i + 60) % 6 < 3 ? 0.9 : 0); G.put(27 + i, 3 + h * 2.4 + j, p[Math.max(0, Math.min(5, Math.round(l)))]); } for (let j = -h * 2.4; j <= h * 2.4; j++) G.put(27 + i, 3 + j, p[j < -h * 2.4 + 1 ? 4 : 1]); } const e = Math.round(3 + h * 2.4); G.put(27 + i, e, p[u < 0.2 ? 5 : 4]); G.put(27 + i, e + 1, p[3]); } if (!f) { R.ball(G, 27, 13, 2, 2, p); G.rim(c('#3a2208')); }
    }); g.drawImage(im, Math.round(x) - 27, Math.round(y) - 3);
  },
  // 吊著秤盤的鏈子：一環亮、一環暗
  chain(g, x0, y0, x1, y1) { const n = Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))); for (let i = 0; i <= n; i++) { const X = Math.round(x0 + (x1 - x0) * i / n), Y = Math.round(y0 + (y1 - y0) * i / n); Duel239.rr(g, X + 1, Y, 1, 1, '#5c3a0c'); Duel239.rr(g, X, Y, 1, 1, ['#ffe08c', '#d8a030', '#8c5c18'][i % 3]); } },
  // 元寶：兩頭翹起來、中間鼓鼓的；k 是 2 就大一號
  ingot(g, x, y, k = 1) {
    const R = Duel239, w = k > 1 ? 11 : 6, im = R.spr('元寶' + k, w * 2 + 4, w + 6, (G, c) => { const p = ['#8c4c08', '#c47c14', '#f0ac20', '#ffcc3c', '#ffe884', '#fffce0'].map(c), m = w + 2, b = w + 2; R.ball(G, m, b - w * 0.42, w * 0.5, w * 0.48, p); for (let i = -w; i <= w; i++) { const u = i / (w + 0.3), t = b - w * 0.22 - Math.pow(Math.abs(u), 2.4) * w * 0.5, e = b + w * 0.3 * Math.sqrt(1 - u * u); for (let j = Math.round(t); j <= e; j++) { const l = 4.4 - u * 1.2 - (j - t) / (w * 0.5) * 2.6; G.put(m + i, j, p[Math.max(0, Math.min(5, Math.round(j === Math.round(t) ? 5 - (u > 0.4) : l)))]); } } G.rim(c('#5c2c04')); }); g.drawImage(im, Math.round(x) - w - 2, Math.round(y) - w - 4);
  },
  // ---------- 畫細節用的工具 ----------
  // 背景跟祕境用同一套畫法（BG43），畫好存起來；r 是固定的亂數，每次畫出來都一樣
  back(k, w, h, f) { const L = Duel239.LAY = Duel239.LAY || {}; if (L[k]) return L[k]; const v = document.createElement('canvas'); v.width = w; v.height = h; const g = v.getContext('2d'); g.imageSmoothingEnabled = false; let s = 77; f(g, () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, BG43); return L[k] = v; },
  // 顏色字串變成一個數字（直接寫進圖裡用）
  c32(c) { const M = Duel239.C32 = Duel239.C32 || {}; if (M[c] !== undefined) return M[c]; const n = parseInt(c.slice(1), 16); return M[c] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; },
  // 一點一點寫的小圖：會動的魚每一格重畫都用這個。rim 在整個形狀外面描一圈邊
  grid(k, w, h) {
    const L = Duel239.LAY = Duel239.LAY || {}; if (L[k]) { L[k].P.fill(0); return L[k]; }
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), I = g.createImageData(w, h), P = new Uint32Array(I.data.buffer);
    c._G = L[k] = { k, w, h, P, c,
      put(x, y, v) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h) P[y * w + x] = v; },
      line(x0, y0, x1, y1, v) { const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) this.put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, typeof v === 'function' ? v(i / n) : v); },
      rim(v) { for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!P[i] && ((P[i - 1] && P[i + 1]) || (P[i - w] && P[i + w]))) P[i] = P[i - 1] || P[i - w]; } const Q = P.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!Q[i] && ((x && Q[i - 1]) || (x < w - 1 && Q[i + 1]) || (y && Q[i - w]) || (y < h - 1 && Q[i + w]))) P[i] = v; } },
      done() { g.putImageData(I, 0, 0); c._h = null; return c; } };
    return L[k];
  },
  // 縮成一半（四點平均成一點，邊緣還是乾淨的）：特寫的細圖在平常的灶台上用這一張
  half(im) {
    if (im._h) return im._h; const G = im._G, W = G.w >> 1, T = Duel239.grid('½' + G.k, W, G.h >> 1);
    for (let y = 0; y < T.h; y++) for (let x = 0; x < W; x++) { let n = 0, r = 0, g = 0, b = 0; for (const i of [0, 1, G.w, G.w + 1]) { const v = G.P[y * 2 * G.w + x * 2 + i]; if (v >>> 24) { n++; r += v & 255; g += v >> 8 & 255; b += v >> 16 & 255; } } if (n > 1) T.P[y * W + x] = (0xff000000 | Math.round(b / n) << 16 | Math.round(g / n) << 8 | Math.round(r / n)) >>> 0; }
    return im._h = T.done();
  },
  // 畫好就不再變的小圖：w×h，f(G) 往上面一點一點畫
  spr(k, w, h, f) { const L = Duel239.LAY = Duel239.LAY || {}; if (L['*' + k]) return L['*' + k]; const G = Duel239.grid('*g' + k, w, h); f(G, Duel239.c32); return L['*' + k] = G.done(); },
  // 圓滾滾的一塊，光從左上來。p 由暗到亮；o.a 轉多少、o.tex(x, y) 再加深淺、o.k 整塊亮一點或暗一點
  ball(G, cx, cy, rx, ry, p, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), m = Math.max(rx, ry) + 1, n = p.length;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) for (let x = Math.floor(cx - m); x <= cx + m; x++) {
      const ax = x - cx, ay = y - cy, dx = (ax * ca + ay * sa) / rx, dy = (ay * ca - ax * sa) / ry, d = dx * dx + dy * dy; if (d > 1) continue;
      const l = 0.66 - ax / m * 0.24 - ay / m * 0.44 - d * 0.2 + (o.k || 0) + (o.tex ? o.tex(x, y) : 0); G.put(x, y, p[Math.max(0, Math.min(n - 1, Math.floor(l * n)))]);
    }
  },
  // 多邊形：c 是顏色，或 (x, y) => 顏色
  poly(G, pts, c) {
    let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.round(y0); y <= y1; y++) { const X = []; for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= y && by > y) || (by <= y && ay > y)) X.push(ax + (y - ay) / (by - ay) * (bx - ax)); } X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) for (let x = Math.round(X[i]); x <= X[i + 1]; x++) G.put(x, y, typeof c === 'function' ? c(x, y) : c); }
  },
  // 照表查中間的值：T 是 [[位置, 值], …]
  tab(T, u) { for (let i = 1; i < T.length; i++) if (u <= T[i][0]) { const [a, b] = T[i - 1], [c, d] = T[i]; return b + (d - b) * (u - a) / (c - a); } return T[T.length - 1][1]; },
  // ---------- 錦鯉 ----------
  // way(n) 是魚身第 n 點（從嘴往尾巴，一點 1 格）的位置，整條魚沿著它彎。o：t 時間、look 眼珠往哪邊、open 嘴張多大、horn 長出小角、rider 夾在中間畫的人
  KOI: { L: 92, UP: [[0, 3.5], [1.5, 5.6], [4, 8], [9, 11], [17, 14], [28, 16.2], [40, 16.5], [54, 13.5], [68, 9.5], [78, 6.8], [86, 5.6], [92, 5.4]], DN: [[0, 3], [1.5, 5], [4, 7], [9, 9.5], [17, 12], [28, 14], [40, 14.5], [54, 12], [68, 8], [78, 5.6], [86, 4.8], [92, 4.8]],
    red: ['#7c1c10', '#b43416', '#dc5020', '#f47430', '#ffa050', '#ffd08c'], pale: ['#a88474', '#cfae9c', '#ead2c0', '#f8eadc', '#ffffff', '#ffffff'], belly: ['#c88c68', '#e4b48c', '#f6d4ac', '#ffecd0', '#fffaf0'], fin: ['#a83014', '#e0602a', '#f88c44', '#ffbc78', '#ffe6b8'], E: '#4a150c' },
  koi(g, way, o = {}) {
    const R = Duel239, K = R.KOI, L = K.L, t = o.t || 0, W = 150, H = 120, N = L + 1, X = new Float32Array(N), Y = new Float32Array(N), nx = new Float32Array(N), ny = new Float32Array(N), c = R.c32;
    let x0 = 1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < N; i++) { const p = way(i); X[i] = p[0]; Y[i] = p[1]; x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const ox = Math.round(x0) - 34, oy = Math.round((y0 + y1) / 2) - H / 2; for (let i = 0; i < N; i++) { X[i] -= ox; Y[i] -= oy; }
    for (let i = 0; i < N; i++) { const a = Math.max(0, i - 3), b = Math.min(N - 1, i + 3), dx = X[a] - X[b], dy = Y[a] - Y[b], l = Math.hypot(dx, dy) || 1; nx[i] = -dy / l; ny[i] = dx / l; }   // 往肚子那一邊
    const at = (s, d) => { const i = Math.max(0, Math.min(N - 1, Math.round(s))); return [X[i] + nx[i] * d, Y[i] + ny[i] * d, ny[i], -nx[i]]; };   // 後面兩個是往頭的方向
    const red = K.red.map(c), pale = K.pale.map(c), belly = K.belly.map(c), fin = K.fin.map(c), E = c(K.E);
    // 一片鰭：從魚身 a 到 b 長出來，h(k) 是長度，back 往尾巴倒多少
    const blade = (G, a, b, side, h, back, n) => { for (let i = 0; i <= n; i++) { const k = i / n, s = a + (b - a) * k, r = R.tab(side < 0 ? K.UP : K.DN, s) - 1.5, p = at(s, side * r), l = h(k), q = [p[0] + (p[2] * -back + nx[Math.round(s)] * side) * l, p[1] + (p[3] * -back + ny[Math.round(s)] * side) * l]; G.line(p[0], p[1], q[0], q[1], (z) => (i % 3 === 0 ? fin[z < 0.5 ? 1 : 2] : fin[z < 0.3 ? 1 : z < 0.72 ? 2 : z < 0.92 ? 3 : 4])); } };
    // 後層：尾鰭、背鰭
    const A = R.grid('koiA', W, H), T = at(L - 2, 0), sw = Math.sin(t * 9) * 0.34, back = Math.atan2(-T[3], -T[2]);
    for (let i = 0; i <= 46; i++) { const k = i / 23 - 1, a = back + k * 0.86 + sw, l = 12 + 23 * Math.pow(Math.abs(k), 0.8) * (1 - 0.22 * Math.pow(Math.abs(k), 6)), m = [T[0] + Math.cos(a) * l * 0.55, T[1] + Math.sin(a) * l * 0.55], a2 = a + sw * 0.9 - k * 0.3, e = [m[0] + Math.cos(a2) * l * 0.5, m[1] + Math.sin(a2) * l * 0.5], ray = i % 4 === 0; A.line(T[0], T[1] + k * 4, m[0], m[1], (z) => fin[ray ? 0 : z < 0.4 ? 1 : 2]); A.line(m[0], m[1], e[0], e[1], (z) => fin[ray ? 1 : z < 0.35 ? 2 : z < 0.8 ? 3 : 4]); }
    blade(A, 46, 71, -1, (k) => (k < 0.12 ? 9 + k * 45 : 14.5 - k * 8) + Math.sin(t * 8 - k * 5) * 0.8, 0.62, 40); A.rim(E); g.drawImage(A.done(), ox, oy);
    if (o.rider) { const p = at(33, -R.tab(K.UP, 33)); o.rider([Math.round(p[0] + ox), Math.round(p[1] + oy)], p[3]); }
    // 前層：身體
    const B = R.grid('koiB', W, H), best = new Float32Array(W * H).fill(1e9), sA = new Float32Array(W * H), dA = new Float32Array(W * H);
    for (let i = 0; i < N - 2; i += 2) {
      const ax = X[i], ay = Y[i], bx = X[i + 2] - ax, by = Y[i + 2] - ay, l2 = bx * bx + by * by || 1, r = 18, xa = Math.max(0, Math.floor(ax - r)), xb = Math.min(W - 1, ax + r), yb = Math.min(H - 1, ay + r);
      for (let y = Math.max(0, Math.floor(ay - r)); y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const u = Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / l2)), dx = x - ax - bx * u, dy = y - ay - by * u, z = dx * dx + dy * dy, j = y * W + x;
        if (z < best[j]) { best[j] = z; sA[j] = i + u * 2; dA[j] = dx * nx[i] + dy * ny[i] < 0 ? -1 : 1; }
      }
    }
    for (let j = 0; j < W * H; j++) {
      if (best[j] > 400) continue; const s = sA[j], d = dA[j] * Math.sqrt(best[j]), r = R.tab(d < 0 ? K.UP : K.DN, s); if (Math.abs(d) > r) continue;
      const v = d / r; let k;
      if (v > 0.5) { k = v > 0.93 ? 0 : v > 0.8 ? 1 : v > 0.66 ? 2 : 3; B.P[j] = belly[k + (s < 22 ? 0 : (Math.round(s) % 7 === 0 && v > 0.62) ? -(k > 0) : 0)]; continue; }
      k = v < -0.9 ? 1 : v < -0.7 ? 2 : v < -0.34 ? 4 : v < 0.12 ? 3 : v < 0.36 ? 3 : 4; let P = red;
      const gill = 17 + 7 * Math.sqrt(Math.max(0, 1 - Math.pow((v + 0.05) / 0.95, 2)));
      if (s > gill) {   // 鱗片：一片疊一片，靠頭的蓋在上面
        const w = 6, h = 5; let cs = 1e9, cd = 0; for (let a = Math.floor(d / h) - 1; a <= Math.floor(d / h) + 2; a++) { const f = (a & 1) * w / 2; for (let b = Math.floor((s - f) / w) - 1; b <= Math.floor((s - f) / w) + 1; b++) { const es = b * w + f, ed = a * h; if ((s - es) * (s - es) + (d - ed) * (d - ed) <= 17 && es < cs) { cs = es; cd = ed; } } }
        const cv = cd / r, spot = Math.pow((cs - 37) / 10, 2) + Math.pow((cv + 0.75) / 0.62, 2) < 1 || Math.pow((cs - 63) / 7.5, 2) + Math.pow((cv + 0.35) / 0.55, 2) < 1 || cs > 82; if (spot) P = pale;
        const e = Math.hypot(s - cs, d - cd); if (e > 3.15) k -= P === pale ? 2 : 2; else if (e > 2.1 && s > cs && d < cd + 1) k += 1; k = Math.max(0, Math.min(5, k));
      } else { if (s > gill - 1.2) k = 0; else if (s > gill - 3) k = 2; else if (v > 0.12) { P = belly; k = v > 0.36 ? 3 : 2; } if (Math.pow((s - 14) / 4.5, 2) + Math.pow((v + 0.66) / 0.17, 2) < 1) k = 5; }
      if (s > 24 && s < 80 && v > -0.6 && v < -0.5 && (Math.round(s) % 11) < 5) k = 5;
      B.P[j] = P[k];
    }
    // 腹鰭、臀鰭；胸鰭在身體前面划水
    blade(B, 48, 56, 1, (k) => 9 - k * 4, 0.9, 12); blade(B, 68, 76, 1, (k) => 8 - k * 4, 1.0, 12);
    const F = at(27, 7), fa = Math.atan2(-F[3], -F[2]) - 0.75 + Math.sin(t * 7) * 0.42; for (let i = 0; i <= 14; i++) { const k = i / 14, a = fa - k * 0.95, l = 17 - 9 * k * k; B.line(F[0], F[1], F[0] + Math.cos(a) * l, F[1] + Math.sin(a) * l, (z) => (i === 0 || i === 14 || z > 0.95 ? E : fin[i % 3 === 0 ? (z < 0.6 ? 1 : 2) : z < 0.3 ? 1 : z < 0.7 ? 2 : z < 0.88 ? 3 : 4])); }
    if (o.horn) for (const z of [6, 0]) { const p = at(13 + z, 2 - R.tab(K.UP, 13 + z)), b = c(z ? '#e0a83c' : '#ffe49a'), b2 = c(z ? '#b07820' : '#d89a38'), n = Math.round(13 * o.horn); for (let i = 0; i < n; i++) { const x = p[0] - i * 0.8 + i * i * 0.03, y = p[1] - i * 0.9; B.put(x, y, i % 3 === 2 ? b2 : b); if (i < 8) B.put(x + 1, y, b2); if (i > 6 && i < 11) B.put(x + (i - 6) * 1.5 + 1, y + 1, b); } }
    B.rim(E);
    // 嘴、鼻孔、眼睛、鬚
    const dot = (s, d, v) => { const p = at(s, d); B.put(p[0], p[1], v); }, m = o.open || 0; for (let s = 0; s < 6; s++) dot(s, 1.5 + s * 0.35, E); if (m > 0) for (let s = -1; s < 5; s++) for (let d = 1; d < 2 + m; d++) dot(s, d, d > m ? red[4] : E); dot(5, -4, red[0]); dot(18, 4, c('#ffb8a4')); dot(17, 5, c('#ffb8a4')); dot(16, 4, c('#ffb8a4')); dot(17, 4, c('#ff9c8c')); dot(18, 5, c('#ff9c8c'));
    const e = at(11, -3.4), ex = Math.round(e[0]), ey = Math.round(e[1]), [lx, ly] = o.look || [1, 0], wh = c('#ffffff'), gd = c('#f0b030'), bk = c('#1c1010');
    ['.xxxxx.', 'xxwwwxx', 'xwwwwwx', 'xwwwwwx', 'xwwwwwx', 'xxgggxx', '.xxxxx.'].forEach((row, y) => { for (let x = 0; x < 7; x++) if (row[x] !== '.') B.put(ex + x - 3, ey + y - 3, row[x] === 'x' ? E : row[x] === 'g' ? gd : wh); });
    if (o.shut) { for (let x = -3; x < 4; x++) for (let y = -3; y < 4; y++) if (Math.abs(x) + Math.abs(y) < 6) B.put(ex + x, ey + y, red[3]); for (let x = -3; x < 4; x++) { const y = Math.abs(x) === 3 ? 1 : Math.abs(x) === 2 ? 0 : -1; B.put(ex + x, ey + y, E); B.put(ex + x, ey + y + 1, E); } } else { for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) B.put(ex + x - 1 + lx, ey + y - 1 + ly, bk); B.put(ex + lx - 1, ey + ly - 1, wh); }
    for (const [d, n, z] of [[5, 20, 0], [6.5, 14, 1.3]]) { const p = at(4, d), a0 = Math.atan2(-p[3], -p[2]); const hn = Math.round(n * (1 + (o.horn || 0) * 0.6)), gd = c('#ffdc78'); let x = p[0], y = p[1]; for (let i = 0; i < hn; i++) { const a = a0 - 1.3 + i / n * 0.95 + Math.sin(t * 6 - i * 0.3 + z) * 0.24; x += Math.cos(a); y += Math.sin(a); B.put(x, y + 1, E); B.put(x, y, o.horn ? gd : fin[i < n * 0.6 ? 3 : 4]); } }
    g.drawImage(B.done(), ox, oy); if (o.over) o.over(at, ox, oy);
  },
  // ---------- 浪、水花 ----------
  // 一層浪：y0 水面、amp 高低、v 速度、C [底色, 亮帶, 水紋, 暗部]。浪頭往前捲、下面掛著白沫，浪面上有順著水勢的細紋
  sea(g, y0, amp, u, v, C, ph = 0, wl = 0.058) {
    const R = Duel239, rr = R.rr, H = BG43.hash, f = (x) => y0 + Math.sin(x * wl + u * v + ph) * amp + Math.sin(x * wl * 2.2 - u * v * 0.7 + ph * 2) * amp * 0.35; if (y0 - amp * 1.5 > 130) return;
    for (let x = 0; x < 228; x++) {
      const y = Math.round(f(x)), cr = (y0 - y) / amp, up = Math.max(0, cr); rr(g, x, y, 1, 130 - y, C[0]); rr(g, x, y + 26, 1, 130, C[3]); rr(g, x, y + 1, 1, 3 + up * 3, C[1]);
      const m = Math.round(x + u * v / wl), z = H(m >> 1, 3, 7), w = 1 + (cr > 0.2) + (cr > 0.8); rr(g, x, y, 1, w, '#ffffff'); if (cr > 0.15 && z > 0.42) rr(g, x, y + w, 1, 1 + z * 3 * up, '#e4f6fc'); if (cr > 0.5 && H(m, 9, 4) > 0.8) rr(g, x, y + w + 3 + z * 4, 1, 1, '#ffffff');
      const q = x + u * v * 9; for (let j = 0; j < 4; j++) { const d = 8 + j * 7, z2 = Math.sin(q * 0.11 + j * 2.4) + Math.sin(q * 0.047 + j * 1.3); if (z2 > 0.55 - j * 0.1) rr(g, x, y0 + (y - y0) * (1 - j * 0.22) + d, 1, z2 > 1.2 ? 2 : 1, j % 2 ? C[1] : C[2]); }
    }
    const T = Math.PI * 2 / wl, big = amp > 4.5; for (let x = ((-Math.PI / 2 - u * v - ph) / wl % T + T) % T - T; x < 246; x += T) R.art(g, Math.round(x) - (big ? 9 : 7), Math.round(f(x)) - (big ? 5 : 4), big ? R.CURL[0] : R.CURL[1], C[1]);   // 往前捲的浪頭
  },
  // 捲浪的兩種大小：w 白沫、l 亮的水
  CURL: [['.....wwwwww........', '...wwwwwwwwwww.....', '..wwwllllllwwwww...', '.wwwl......lllwwww.', '.www..www....lllwww', '.wwl.wwlww....lllll', '..ww..w.lw.........', '..wwww.lww.........', '....wwww...........'], ['....wwwww......', '..wwwwwwwwww...', '.wwlllllllwwww.', '.ww..ww...lllww', '.wwl.wlw....lll', '..wwwlww.......', '....www........']],
  art(g, x, y, rows, l, C) { for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) { const c = rows[j][i]; if (c !== '.') Duel239.rr(g, x + i, y + j, 1, 1, C ? C[c] : c === 'w' ? '#ffffff' : l); } },
  // 破水的那一下：水從水面往兩邊噴起來，散成水珠再落下。dt 過了幾秒、w 往外噴多遠、h 噴多高
  crown(g, x, y, dt, w, h) {
    if (dt <= 0 || dt > 1) return; const rr = Duel239.rr, H = BG43.hash, T = 0.3, G = 2 * h / T / T, n = 11;
    for (const b of [0, 1]) for (let i = 0; i < n; i++) {
      const u = i / (n - 1) * 2 - 1, z = H(i, 5, h | 0), vy = G * T * (0.5 + 0.5 * Math.cos(u * 1.35)) * (0.72 + z * 0.36) * (b ? 1 : 0.8), vx = u * w * 2.6 + (b ? 0 : 6);
      for (let e = 0; e < 0.2; e += 0.008) { const a = dt - e; if (a <= 0) break; const q = 1 - e * 3.4, X = x + u * w * 0.4 + vx * q * a, Y = y - vy * q * a + G * a * a / 2; if (Y > y + 3) continue; if (a > 0.32 && H(i, Math.round(e * 125), b) < (a - 0.3) * 2.4) continue; const s = Math.max(1, Math.round((e < 0.02 ? 1.6 : 1 + e * 15) * (1 - a * 0.7))); rr(g, X - s / 2, Y - s / 2, s, s, b ? '#ffffff' : '#b4dff2'); }
    }
    const f = w * (0.7 + dt * 0.9); for (let i = -f; i <= f; i++) { const z = H(Math.round(i), 2, 8); if (z > dt * 0.9) rr(g, x + i, y + Math.sin(i * 0.5) - 1, 1, Math.max(1, 3 * (1 - Math.abs(i) / f) + z - dt * 2), '#ffffff'); }
  },
  // 灑出來的水珠（不用記狀態）：從 (x,y) 出發、過了 dt 秒
  drop(g, x, y, vx, vy, dt, s = 2, c = '#ffffff') { if (dt < 0 || dt > 1.1) return; const X = x + vx * dt, Y = y + vy * dt + 95 * dt * dt; Duel239.rr(g, X, Y, s, s, c); if (s > 1) Duel239.rr(g, X, Y, 1, 1, '#ffffff'); },
  leaf(g, x, y, rows, c) { for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) if (rows[j][i] !== '.') Duel239.rr(g, x + i, y + j, 1, 1, c[rows[j][i] === 'a' ? 0 : 1]); },
  // 水面下的小錦鯉（從上面看），d 游的方向
  minnow(g, x, y, d, t, n) {
    const C = [['#f0602c', '#fff4e8'], ['#fbfbf6', '#e85038'], ['#f0b83c', '#fff0c0'], ['#e85038', '#fbfbf6']][n % 4], rr = Duel239.rr, w = [2, 4, 5, 6, 6, 6, 6, 5, 5, 4, 3, 3, 2, 2]; g.globalAlpha = 0.3; for (let i = 0; i < 14; i++) rr(g, x - i * d + 2, y + 5 - w[i] / 2, 1, w[i], '#1c5464'); g.globalAlpha = 0.92;
    for (let i = 0; i < 20; i++) { const b = Math.sin(t * 9 - i * 0.42) * i * 0.13, X = x - i * d; if (i < 14) { rr(g, X, y + b - w[i] / 2, 1, w[i], C[(i > 3 && i < 7) || i > 10 ? 1 : 0]); rr(g, X, y + b - w[i] / 2, 1, 1, PX.shade(C[0], -0.2)); } else { const k = i - 13; rr(g, X, y + b - 1.2 - k * 0.45, 1, 1.6 + k * 0.28, i > 17 ? PX.shade(C[0], 0.25) : C[0]); rr(g, X, y + b - 0.4 + k * 0.17, 1, 1.6 + k * 0.28, i > 17 ? PX.shade(C[0], 0.25) : C[0]); } if (i === 5 || i === 6) { rr(g, X - d, y + b - 5, 1, 2, C[0]); rr(g, X - d, y + b + 3, 1, 2, C[0]); } }
    rr(g, x - 2 * d, y - 2, 1, 1, '#1c1010'); rr(g, x - 2 * d, y + 1, 1, 1, '#1c1010'); g.globalAlpha = 1;
  },
  // 從旁邊看的小魚，一欄一欄錯開畫：a 往上衝是正的、往下掉是負的
  fry(g, x, y, a, n, t) {
    const R = Duel239, K = [['#e8743c', '#ffb070', '#fff4e8', '#a83c1c'], ['#f0f0f0', '#ffffff', '#f0785c', '#9cacb8'], ['#e8b43c', '#ffe08c', '#fffaf0', '#a87418']][n % 3];
    const im = R.spr('fry' + n % 3, 15, 9, (G, c) => ['......dd.......', 'd....dddd......', 'dd..oolllloo...', '.ddollllllllo..', '..ooooooooooeo.', '.ddowwoowwwooo.', 'dd..wwwwwwww...', 'd.....d..d.....', '...............'].forEach((s, j) => [...s].forEach((k, i) => { if (k !== '.') G.put(i, j, c(k === 'e' ? '#1c1010' : K['olwd'.indexOf(k)])); })));
    for (let i = 0; i < 15; i++) g.drawImage(im, i, 0, 1, 9, Math.round(x) - 7 + i, Math.round(y) - 4 + Math.round((7 - i) * a + (i < 5 ? Math.sin(t * 22) * (5 - i) * 0.35 : 0)), 1, 9);
  },
  // 竹竿（一節一節）和一叢叢往下垂的竹葉
  cane(g, x, y0, y1, w, c, sd, n = 3) {
    const P = BG43, rr = Duel239.rr, pal = [-0.42, -0.2, 0, 0.2, 0.46].map((k) => P.shade(c, k)), L = 15 + w * 1.6; let z = y1 - P.hash(sd, 1, 2) * L; const lean = (P.hash(sd, 4, 1) - 0.5) * 0.05;
    for (let i = 0; i < w; i++) { const u = (i + 0.5) / w, k = u < 0.18 ? 3 : u < 0.42 ? 4 : u < 0.64 ? 2 : u < 0.86 ? 1 : 0; for (let y = y0; y < y1; y++) rr(g, Math.round(x + (y1 - y) * lean) + i, y, 1, 1, pal[k]); }
    for (let m = 0; z > y0; z -= L, m++) { const X = Math.round(x + (y1 - z) * lean); rr(g, X - 1, z, w + 2, 1, pal[0]); rr(g, X - 1, z + 1, w + 2, 1, pal[4]); rr(g, X, z + 2, w, 1, pal[1]); if (P.hash(sd, m, 7) < n / 6) { const d = P.hash(sd, m, 9) < 0.5 ? -1 : 1, b = 8 + w * 1.6; for (let i = 0; i < b; i++) rr(g, X + (d > 0 ? w : 0) + i * d, z - i * 0.45, 1, 1, pal[1]); Duel239.fronds(g, X + (d > 0 ? w : 0) + b * d, z - b * 0.45, 5, 5 + w * 1.1, pal, sd * 13 + m); Duel239.fronds(g, X + (d > 0 ? w : 0) + b * 0.5 * d, z - b * 0.22, 3, 4 + w, pal, sd * 17 + m); } }
  },
  fronds(g, x, y, n, len, pal, sd) {
    const H = BG43.hash; for (let i = 0; i < n; i++) { const a = Math.PI * (0.12 + 0.76 * (i + H(sd, i, 1) * 0.8) / n), l = len * (0.75 + H(sd, i, 2) * 0.6), dx = Math.cos(a), dy = Math.sin(a), hi = dx < 0.1; for (let t = 0; t < l; t += 0.5) { const w = Math.sin(Math.min(1, (t + 1) / l) * Math.PI) * Math.max(1, len * 0.14), X = x + dx * t, Y = y + dy * t + t * t / l * 0.16; Duel239.rr(g, X - w / 2, Y, Math.max(1, w), 1, t < l * 0.22 ? pal[1] : hi ? pal[3] : pal[2]); if (w > 1.2) Duel239.rr(g, X + (hi ? -w / 2 : w / 2 - 1), Y, 1, 1, hi ? pal[4] : pal[1]); } }
  },
  // 往下噴的火：從 (x,y) 噴到 h 那麼遠，w 是最寬的一半；一層一層由紅到白，邊緣會抖
  jet(g, x, y, w, h, t) {
    const H = BG43.hash, rr = Duel239.rr, f = Math.floor(t * 20), L = [['#a81c14', 1], ['#e0401c', 0.9], ['#ff7a24', 0.74], ['#ffb43c', 0.56], ['#ffe47c', 0.38], ['#fffbe0', 0.2]];
    for (const [c, k] of L) for (let j = 0; j < h * (0.42 + 0.58 * k); j++) { const q = j / (h * (0.42 + 0.58 * k)), b = w * k * Math.pow(Math.sin(Math.min(1, q * 1.25 + 0.16) * Math.PI * 0.72), 0.8) * (1 - Math.pow(q, 3)), n = Math.sin(j * 0.5 - t * 26) * 1.6 * q + (H(j >> 1, f, 3) - 0.5) * 3 * q, l = b + (H(j >> 1, f, 5) - 0.3) * 3 * q, m = b + (H(j >> 1, f, 8) - 0.3) * 3 * q; if (l + m > 0) rr(g, x + n - l, y + j, l + m, 1, c); }
    for (let i = 0; i < 12; i++) { const k = (t * 1.9 + i / 12) % 1, s = k < 0.5 ? 2 : 1; rr(g, x + (H(i, 1, 2) - 0.5) * w * 2.6 * (0.4 + k), y + h * (0.3 + k * 1.1), s, s + 1, k < 0.4 ? '#fff0a0' : i % 2 ? '#ff9c38' : '#e0481c'); }
  },
  // 一團煙：k 0～1 越來越大越淡
  smoke(g, x, y, k, z = 1, c = ['#f4f0ec', '#c8c0bc', '#8c8484']) { if (k <= 0 || k >= 1) return; g.globalAlpha = Math.min(1, (1 - k) * 1.6); for (const [a, b, r, i] of [[2, 3, 5, 2], [-4, 2, 4, 2], [0, 0, 5, 1], [5, 1, 4, 1], [-4, -1, 3, 1], [-1, -2, 4, 0], [4, -2, 2, 0]]) BGX.disc(g, Math.round(x + a * z * (0.5 + k)), Math.round(y + b * z * (0.5 + k)), Math.max(1, Math.round(r * z * (0.4 + k * 0.8))), c[i]); g.globalAlpha = 1; },
  // 飛劍：從 x 往右 40 點
  blade(g, x, y) { const r = (a, b, w, h, c) => Duel239.rr(g, x + a, y + b, w, h, c); r(-1, -1, 9, 4, '#5a3418'); r(0, 0, 7, 2, '#a86c34'); for (let i = 1; i < 7; i += 2) r(i, 0, 1, 2, '#e8b45c'); r(-3, -1, 2, 4, '#e8b83c'); r(8, -3, 3, 8, '#8c6420'); r(8, -2, 2, 6, '#f0c850'); r(11, -1, 28, 4, '#4c6484'); r(11, 0, 28, 1, '#f4faff'); r(11, 1, 28, 1, '#9cbcdc'); r(39, 0, 3, 2, '#c8dcf0'); r(42, 0, 2, 1, '#ffffff'); r(-7, 1, 4, 1, '#d83c30'); r(-10, 2, 4, 2, '#d83c30'); },
  // 棉花糖：B 是一團一團 [x, y, 橫半徑, 直半徑]，bite 是被咬掉的 [x, y, 半徑]；上面有一絲一絲的糖
  floss(G, B, bite, pal) {
    const P = BG43, n = pal.length; for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) {
      const wob = (P.vnoise(x * 0.22, y * 0.22, 5) - 0.5) * 0.34 + (P.hash(x >> 1, y >> 1, 3) - 0.5) * 0.12; if (bite.some(([a, b, c]) => (x - a) * (x - a) + (y - b) * (y - b) < c * c * (1 + wob * 1.6))) continue;
      let top = -1, z = 0; for (let i = B.length - 1; i >= 0; i--) { const [a, b, c, d] = B[i], q = Math.pow((x - a) / c, 2) + Math.pow((y - b) / d, 2); if (q < 1 + wob) { top = i; z = q; break; } } if (top < 0) continue;
      const [a, b, c, d] = B[top], an = Math.atan2(y - b, x - a), th = Math.sin(z * 9 + an * 2 + top) > 0.72 ? 0.13 : Math.sin(z * 9 + an * 2 + top + 0.9) < -0.85 ? -0.12 : 0, near = bite.some(([p, q, s]) => (x - p) * (x - p) + (y - q) * (y - q) < (s + 2.4) * (s + 2.4)) ? 0.22 : 0;
      const l = 0.7 - (x - a) / c * 0.14 - (y - b) / d * 0.34 - z * 0.12 + th + near + (P.vnoise(x * 0.5 + y * 0.3, y * 0.9, 8) - 0.5) * 0.2; G.put(x, y, pal[Math.max(0, Math.min(n - 1, Math.floor(l * n)))]);
    }
  },
  puffy(g, x, y, a) { if (a < 1) return; BGX.disc(g, Math.round(x), Math.round(y), Math.round(a), '#f8b0d0'); BGX.disc(g, Math.round(x), Math.round(y - 1), Math.round(a - 0.6), '#fff0f8'); },
  // ---------- 做菜用的細圖 ----------
  // 特寫把灶台放大兩倍（hi 是 1），圖的一點就是畫布的一點；平常的灶台用同一張圖縮成一半。(x,y) 都是灶台的座標
  hi: 0,
  put(g, im0, x, y, sx = 1, sy = 1) { const s = Duel239.hi ? 2 : 1, im = s > 1 ? im0 : Duel239.half(im0), w = im.width / s, h = im.height / s; g.drawImage(im, Math.round((x + w * (1 - sx) / 2) * s) / s, Math.round((y + h * (1 - sy) / 2) * s) / s, Math.max(1 / s, Math.round(w * sx * s) / s), Math.max(1 / s, Math.round(h * sy * s) / s)); },
  disc(g, x, y, r, c) { const s = Duel239.hi ? 0.5 : 1; g.fillStyle = c; x = Math.round(x / s) * s; y = Math.round(y / s) * s; for (let j = -Math.floor(r / s) * s; j <= r; j += s) { const w = Math.round(Math.sqrt(Math.max(0, r * r - j * j)) / s) * s; g.fillRect(x - w, y + j, w * 2 + s, s); } },
  // 細線：w 幾格粗
  thin(g, x0, y0, x1, y1, c, w = 1) { const s = Duel239.hi ? 0.5 : 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / s)), v = Math.max(s, w); g.fillStyle = c; for (let i = 0; i <= n; i++) g.fillRect(Math.round((x0 + (x1 - x0) * i / n) / s) * s, Math.round((y0 + (y1 - y0) * i / n) / s) * s, v, v); },
  // 一朵熱氣：三個圓疊在一起，亮面在左上
  cloudlet(g, x, y, r, a, c) { const D = Duel239.disc; g.globalAlpha = a; for (const [p, q, z] of [[-0.75, 0.25, 0.62], [0.72, 0.2, 0.58], [0, -0.1, 0.86]]) D(g, x + p * r + 0.5, y + q * r + 0.5, r * z, c[2]); for (const [p, q, z] of [[-0.75, 0.25, 0.62], [0.72, 0.2, 0.58], [0, -0.1, 0.86]]) D(g, x + p * r, y + q * r, r * z, c[1]); D(g, x - r * 0.28, y - r * 0.42, r * 0.48, c[0]); D(g, x - r * 0.92, y + r * 0.05, r * 0.26, c[0]); g.globalAlpha = 1; },
  steam(g, x, y, t, n = 4, w = 7, c = ['#ffffff', '#e6eff6', '#c4d4e2']) { for (let i = 0; i < n; i++) { const q = (t * 0.55 + i / n) % 1; Duel239.cloudlet(g, x + Math.sin(t * 2.3 + i * 2.1) * w * (0.35 + q), y - q * 24, 1.6 + q * 3.6, 0.78 * (1 - q) * Math.min(1, q * 6), c); } },
  mist(g, x, y, t, n = 3, w = 5, c = '#ffffff') { Duel239.steam(g, x, y, t, n + 1, w + 2, c === '#ffffff' ? undefined : [PX.shade(c, 0.2), c, PX.shade(c, -0.3)]); },
  // 往上的火：一層一層由紅到白
  burn(g, x, y, w, h, t) {
    const R = Duel239, s = R.hi ? 0.5 : 1, H = BG43.hash, f = Math.floor(t * 18);
    for (const [c, k] of [['#a8201a', 1], ['#e0451c', 0.9], ['#ff7f28', 0.74], ['#ffb840', 0.54], ['#fff0a0', 0.32]]) { g.fillStyle = c; for (let i = -w; i <= w; i += s) { const q = Math.abs(i) / (w * (0.42 + 0.58 * k) + 0.4); if (q >= 1) continue; const n = h * k * (1 - q * q) * (0.6 + 0.26 * Math.sin(i * 1.1 + t * 17) + 0.14 * Math.sin(i * 2.6 - t * 27)) + (H(Math.round(i / s), f, 3) - 0.4) * h * 0.1, m = Math.round(n / s) * s; if (m > 0) g.fillRect(Math.round((x + i) / s) * s, y - m, s, m); } }
    if (h > 14) for (let i = 0; i < 12; i++) { const k = (t * 1.5 + i / 12) % 1, X = x + (H(i, 2, 4) - 0.5) * w * 2.2 + Math.sin(t * 8 + i) * 2; R.rr(g, X, y - h * (0.3 + k * 0.95), k < 0.4 ? 1 : 0.5, k < 0.6 ? 1.5 : 0.5, k < 0.35 ? '#fff0a0' : i % 2 ? '#ffa040' : '#e8501c'); }
  },
  // 灶：一塊一塊深淺不同的磚、石板檯面、拱形的灶口、燒著的柴
  stove(g, q) {
    const R = Duel239, t = q.t;
    R.put(g, R.spr('灶', 84, 46, (G, c) => {
      const P = BG43, H = P.hash, B = ['#8a4030', '#a0523c', '#b05e46', '#944836', '#7c3a2c'];
      for (let y = 8; y < 46; y++) for (let x = 6; x < 78; x++) {
        const row = Math.floor((y - 8) / 6), ox = x + (row & 1) * 6, col = Math.floor(ox / 12), fx = ox % 12, fy = (y - 8) % 6, b = B[Math.floor(H(col, row, 3) * 5)], d = Math.hypot((x - 42) / 19, (y - 34) / 15);
        let k = fy === 5 || fx === 11 ? '#54281e' : fy === 0 ? P.shade(b, 0.2) : fx === 0 ? P.shade(b, 0.1) : fy === 4 || fx === 10 ? P.shade(b, -0.18) : b; if (H(x, y, 7) > 0.94) k = P.shade(k, -0.2); if (d < 1.35) k = P.mix(k, '#ff9a48', 0.34 * (1.35 - d) / 0.35); if (x < 8) k = P.shade(k, 0.14); if (x > 74) k = P.shade(k, -0.3); G.put(x, y, c(k));
      }
      for (let y = 14; y < 46; y++) for (let x = 20; x < 64; x++) { const d = Math.hypot((x - 42) / 20, (Math.min(y, 34) - 34) / 17), a = Math.atan2(34 - Math.min(y, 34), x - 42); if (d < 0.8) G.put(x, y, c(y > 38 ? '#3a1810' : d > 0.68 ? '#0e0606' : '#1c0c0a')); else if (d < 1) G.put(x, y, c(Math.abs((a * 4.4) % 1) < 0.16 || (y >= 34 && y % 6 === 0) ? '#5a4a42' : d < 0.86 ? '#8c7466' : '#b8a090')); }
      for (const [x, y, w] of [[28, 41, 22], [36, 38, 20], [31, 43, 26]]) for (let i = 0; i < w; i++) for (let j = 0; j < 4; j++) G.put(x + i, y + j, c(i < 2 ? '#d8a878' : j === 0 ? '#8a5432' : j === 3 ? '#3a1c10' : (i + j) % 7 === 0 ? '#ff8a3c' : '#5c3420'));
      for (let y = 0; y < 9; y++) for (let x = 1; x < 83; x++) { const h = H(x, y, 5); G.put(x, y, c(y === 0 ? '#d4d8de' : y === 1 ? '#b8bcc4' : y > 7 ? '#4c4f58' : y > 5 ? '#72757e' : h > 0.9 ? '#a8acb4' : h < 0.1 ? '#80838c' : '#94979f')); } for (const x of [1, 82]) for (let y = 1; y < 9; y++) G.put(x, y, c(x < 5 ? '#c4c8ce' : '#5a5d66'));
    }), 42, 47);
    R.burn(g, 63, 68, 8, 11, t); BGX.glow(g, 63, 60, 20, '#ff8030', 0.3 + 0.06 * Math.sin(t * 9));
  },
  // 特寫右邊的小桌：擺這道菜的食材
  rack(g, q) {
    const R = Duel239; R.put(g, R.spr('小桌', 58, 34, (G, c) => {
      const H = BG43.hash; for (let x = 0; x < 58; x++) for (let y = 0; y < 7; y++) G.put(x, y, c(y === 0 ? '#e8bc80' : y > 4 ? (y === 6 ? '#4c2c18' : '#7c4c28') : H(x >> 3, y, 2) > 0.7 ? '#b07c48' : '#c48c54')); for (const a of [4, 48]) for (let y = 7; y < 34; y++) for (let x = 0; x < 6; x++) G.put(a + x, y, c(x === 0 ? '#b07c48' : x > 3 ? '#5c3820' : '#8c5830')); for (let x = 10; x < 48; x++) for (let y = 22; y < 25; y++) G.put(x, y, c(y === 22 ? '#a87444' : '#6c4428'));
    }), 85, 50);
    ((q.D && q.D.pics) || []).forEach((p, i, L) => { const n = Math.min(3, L.length), up = i > 2; g.drawImage(p.im, 0, 0, 16, 16, 99.5 - n * 4.5 + (up ? n * 4.5 - 4 : i * 9), (up ? 43 : 50) - p.b / 2, 8, 8); });
  },
  // 食材：一小塊一小塊，拋起來會翻
  BIT: {
    meat: [['.ddddddd.', 'daaaaaaad', 'bbbbbbbbb', 'aaabaaaaa', 'bbbbbbbbb', '.bccccccb', '..ccccc..'], { a: '#ffe0d0', b: '#d06a50', c: '#8c3424', d: '#e8b080' }], beef: [['..aabb..', '.aabbbb.', 'aabbabbc', 'abbbbbcc', 'bbabbbcc', '.bbbbcc.', '..cccc..'], { a: '#dc9870', b: '#a85634', c: '#64281a' }], chick: [['..aaab..', '.aaaabb.', 'aaaabbbc', 'aaabbbcc', 'babbbbcc', '.bbbbcc.', '..cccc..'], { a: '#fff0c8', b: '#f0bc70', c: '#bc7834' }],
    shrimp: [['...aabb..', '.aabbbba.', 'aabbccaba', 'abbc...ab', 'abb......', 'abbc.....', '.abbc..cc', '..abbcccc', '...aaacc.'], { a: '#ff8c5c', b: '#ffd8bc', c: '#e4582f' }], egg: [['..aaa.aa.', '.abbaaaba', 'aabbaabba', 'aaaaaaaac', '.aacaaacc', '..ccaacc.', '....cc...'], { a: '#ffd440', b: '#fff8c0', c: '#ec9c20' }], rice: [['..ab.ba.', '.abbabb.', 'abbaabba', '.aabbaa.', '..a.ba..'], { a: '#ffffff', b: '#ece2cc' }],
    rice2: [['ab..', 'aab.', '.aab', '..aa'], { a: '#ffffff', b: '#ece2cc' }], scallion: [['.aaa.', 'abbba', 'ab.ba', 'abbba', '.aaa.'], { a: '#48a838', b: '#ccf4a0' }], pepper: [['dd.......', '.daa.....', '..abaa...', '..aabaaa.', '...aaaaac', '.....aacc'], { a: '#ec341c', b: '#ffa48c', c: '#a01810', d: '#5ca038' }],
    veg: [['...bbb..', '..baabb.', '.baabbab', '.baabaab', '.bbaabb.', '..bdab..', '..ddb...', '.ddd....', '.dd.....'], { a: '#94e064', b: '#3c9430', d: '#f0fce0' }], mushroom: [['..aaaaa..', '.aababaa.', 'aabaaabaa', 'aaaaaaaac', '.cccccc..', '...dde...', '...dde...', '...dee...'], { a: '#ac6c3e', b: '#e4b080', c: '#6c3c20', d: '#fff2dc', e: '#d4bc98' }], tofu: [['..aaaaa.', '.aaaaaab', 'aaaaaabb', 'cccccbbb', 'cccccbb.', 'cccccb..'], { a: '#ffffff', b: '#d0c09c', c: '#f8eed8' }],
    fish: [['..cccccc..', '.cddddddc.', 'aaaaaaaaaa', 'aabaaabaaa', '.aaabaaab.', '..aaaaaa..'], { a: '#ffffff', b: '#f4c8bc', c: '#486880', d: '#94b0c4' }], lotus: [['..aaaaa..', '.aaabaaa.', 'aabaaabaa', 'aaaabaaaa', 'abaabaaba', 'aaaaaaaaa', 'aabaaabaa', '.aaabaaa.', '..aaaaa..'], { a: '#fff8f0', b: '#b48868' }], radish: [['..aaaa..', '.aaaaaab', 'aaaaaabb', 'aaaaaabb', '.aaaabb.', '..bbbb..'], { a: '#fffdf8', b: '#e0d4c4' }],
    bamboo: [['......aa.', '...aabba.', '.aabbabba', 'aabbabbac', '.aabbacc.', '...cccc..'], { a: '#fef2bc', b: '#e8cc80', c: '#b48c44' }], date: [['..aaa..', '.abbaa.', 'abaaaac', 'aaaaacc', '.aaccc.', '..ccc..'], { a: '#b83024', b: '#f49478', c: '#701810' }],
  },
  OF: { pork: 'meat', ham: 'meat', beef: 'beef', lamb: 'beef', duck: 'beef', chicken: 'chick', fish: 'fish', goldcarp: 'fish', icecod: 'fish', yinyu: 'fish', shrimp: 'shrimp', dragonshrimp: 'shrimp', crab: 'shrimp', egg: 'egg', xiaegg: 'egg', thunderegg: 'egg', rice: 'rice', glutinous: 'rice', chili: 'pepper', firepepper: 'pepper', veg: 'veg', aicao: 'veg', tea: 'veg', bohe: 'veg', mushroom: 'mushroom', cloudear: 'mushroom', yanshier: 'mushroom', jadeshroom: 'mushroom', tofu: 'tofu', lotusroot: 'lotus', starroot: 'lotus', radish: 'radish', bamboo: 'bamboo', jianshun: 'bamboo', dates: 'date', redbean: 'date' },
  // 這道菜的料：照食材挑，種類太少就加蔥花
  bitsOf(r) { const M = Duel239.BITS = Duel239.BITS || {}; if (M[r.id]) return M[r.id]; const L = [...new Set(Object.keys(r.ing || {}).map((k) => Duel239.OF[k]).filter(Boolean))], rice = L.includes('rice'); if (rice) L.push('rice2', 'rice', 'rice2'); if (L.length < 3 || rice) L.push('scallion'); return M[r.id] = L; },
  // 畫一塊食材：f 轉到第幾格（0～3）
  bit(g, k, x, y, f = 0) {
    const R = Duel239, [rows, C] = R.BIT[k] || R.BIT.scallion;
    f = ((f % 4) + 4) % 4; const w = rows[0].length, h = rows.length; R.put(g, R.spr('料' + k + f, (f & 1 ? h : w) + 2, (f & 1 ? w : h) + 2, (G, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = rows[j][i]; if (v === '.') continue; const [a, b] = f === 0 ? [i, j] : f === 1 ? [h - 1 - j, i] : f === 2 ? [w - 1 - i, h - 1 - j] : [j, w - 1 - i]; G.put(a + 1, b + 1, c(C[v])); } G.rim(c(PX.shade(C.c || C.b, -0.52))); }), x - (f & 1 ? h : w) / 4, y - (f & 1 ? w : h) / 4);
  },
  // 堆成一堆的料
  heap(g, r, x, y, w, n, up = 4) { const R = Duel239, L = R.bitsOf(r); for (let i = 0; i < n; i++) { const a = BG43.hash(i, 1, 4) * 2 - 1, z = i / n; R.bit(g, L[i % L.length], x + a * w * (1 - z * 0.45), y - z * up - (1 - a * a) * 1.5, i); } },
  // 鐵鍋：up 往上拋幾點、c 裡面的顏色、n 鍋裡剩幾塊料
  wok(g, up, c, q, n = 26) {
    const R = Duel239, y = 37 - up; R.put(g, R.spr('鍋裡', 84, 18, (G, k) => { for (let x = -32; x <= 32; x++) { const h = Math.sqrt(1 - (x / 32.5) ** 2) * 4.6; for (let j = -h; j <= h; j++) G.put(48 + x, 8 + j, k(j < -h + 1.2 ? '#aeb4bc' : j < -h + 2.2 ? '#6c7078' : '#26282e')); } }), 39, y);
    if (c) R.heap(g, q.r, 63, 40 - up, 12, n);
    R.put(g, R.spr('鍋', 84, 34, (G, k) => {
      const p = ['#17181c', '#25272d', '#363941', '#4b4f58', '#686d77', '#8d939d'].map(k); for (let x = -32; x <= 32; x++) { const h = Math.sqrt(1 - (x / 32.5) ** 2) * 4.6, u = x / 32; for (let y = 8 + h; y < 9 + 20 * Math.sqrt(1 - u * u); y++) { const d = (y - 8) / 20; let l = 0.5 - u * 0.3 - d * 0.34; if (Math.abs(u + 0.5) < 0.06 + d * 0.05) l += 0.34; if (BG43.hash(x >> 1, y >> 1, 4) > 0.86) l -= 0.1; G.put(48 + x, y, d > 0.72 && Math.abs(u) < 0.55 ? k(d > 0.86 ? '#7c3018' : '#4c2018') : p[Math.max(0, Math.min(5, Math.floor(l * 6)))]); } G.put(48 + x, 8 + h, p[5]); G.put(48 + x, 9 + h, p[4]); }
      for (let x = 0; x < 17; x++) for (let j = 0; j < 5; j++) G.put(x, 6 + j + Math.round((16 - x) * 0.12), k(x > 13 ? (j === 0 ? '#c8ccd4' : '#80848c') : j === 0 ? '#c08c58' : j === 4 ? '#5c3820' : (x + j * 3) % 6 === 0 ? '#744828' : '#94602f')); G.rim(k('#121318'));
    }), 39, y);
  },
  // 大湯鍋：鑄鐵的肚子、一圈回紋、兩個環。c 湯的顏色；front 只畫前面（料堆得比鍋口高的時候，前緣要蓋在料的上面）
  pot(g, c, dy = 0, t = Duel239.tk, front) {
    const R = Duel239, r = (x, y, w, h, k) => R.rr(g, x, y + dy, w, h, k), im = R.spr('湯鍋', 90, 36, (G, k) => {
      const p = ['#16171b', '#22242a', '#31343b', '#434751', '#5d626d', '#838995'].map(k); for (let y = 8; y < 33; y++) { const d = (y - 8) / 25, hw = 28 + 6 * Math.sin(Math.min(1, d * 1.6) * Math.PI / 2) - Math.pow(d, 3) * 15; for (let x = -Math.round(hw); x <= hw; x++) { const u = x / hw, fret = y > 13 && y < 20; let l = 0.52 - u * 0.3 - d * 0.22; if (Math.abs(u + 0.52) < 0.07) l += 0.3; if (Math.abs(u - 0.86) < 0.05) l += 0.12; if (BG43.hash(x, y, 9) > 0.93) l -= 0.12; let n = Math.floor(l * 6); if (y === 13 || y === 20) n += 1; if (fret) { const a = (x + 60) % 8, b = y - 14; n += (b === 0 && a < 7) || a === 0 || (b === 5 && a > 1 && a < 7) || (a === 6 && b > 1) || (b === 2 && a > 1 && a < 5) || (a === 4 && b > 1 && b < 4) ? 1 : -1; } G.put(45 + x, y, d > 0.8 && Math.abs(u) < 0.6 ? k(d > 0.9 ? '#7c3018' : '#4c2018') : p[Math.max(0, Math.min(5, n))]); } }
      for (const s of [-1, 1]) for (let a = 0; a < 40; a++) { const n = a / 40 * Math.PI * 2, x = 45 + s * 37 + Math.cos(n) * 4.5, y = 17 + Math.sin(n) * 5; G.put(x, y, p[Math.sin(n) < 0 ? 5 : 3]); G.put(x, y + 1, p[2]); }
      for (let x = -33; x <= 33; x++) { const h = Math.sqrt(1 - (x / 33.5) ** 2) * 4; for (let j = -h; j <= h; j++) G.put(45 + x, 6 + j, p[j > h - 1.2 ? 4 : j < -h + 1.2 ? 5 : 3]); } G.rim(k('#101115'));
    }); if (front) { g.drawImage(im, 0, 9, 90, 27, 40.5, 36.5 + dy, 45, 13.5); return; } R.put(g, im, 40.5, 32 + dy);
    for (let x = -14.5; x <= 14.5; x += 0.5) { const h = Math.sqrt(1 - (x / 14.8) ** 2) * 1.5; r(63 + x, 35 - h, 0.5, h * 2, Math.sin(x * 1.3 + t * 3) > 0.7 ? PX.shade(c, 0.35) : c); r(63 + x, 35 - h, 0.5, 0.5, PX.shade(c, -0.35)); }
    for (let i = 0; i < 7; i++) { const k = (t * 1.6 + i * 0.37) % 1, x = 51 + (i * 11) % 24; if (k < 0.7) { r(x - k * 2, 35 - k * 2, 1 + k * 4, 0.5, PX.shade(c, 0.6)); r(x - k * 2, 35.5 - k * 2, 0.5, k * 2, PX.shade(c, 0.4)); r(x + 0.5 + k * 2, 35.5 - k * 2, 0.5, k * 2, PX.shade(c, 0.4)); } }
  },
  // 一個圓盤狀的木頭：上面一塊一塊木板，w 半寬、h 上面有多扁、th 厚度
  wood(G, c, x, y, w, h, th, pal) { const H = BG43.hash, p = pal.map(c), n = p.length; for (let i = -w; i <= w; i++) { const q = Math.sqrt(1 - (i / (w + 0.5)) ** 2) * h, b = Math.floor((i + w) / 9), e = (i + w) % 9; for (let j = -q; j <= q; j++) G.put(x + i, y + j, p[e === 0 ? 1 : Math.max(1, Math.min(n - 1, 3 + (H(b, 1, 2) > 0.5 ? 1 : 0) + (H(i, 3, 5) > 0.72 ? -1 : 0) + (j < -q + 1.2 ? 1 : 0)))]); for (let j = 0; j < th; j++) G.put(x + i, y + q + j, p[j === 0 ? n - 1 : j === th - 1 ? 0 : e === 0 ? 0 : i < -w * 0.5 ? 3 : i > w * 0.5 ? 1 : 2]); } },
  WOOD: ['#4c2c14', '#6c4420', '#8c5c2e', '#a87440', '#c49054', '#e0b478'],
  // 木鍋蓋：(x,y) 是蓋子底下的中間，f 翻了多少（1 是平的）
  lid(g, x, y, f = 1) {
    const R = Duel239; R.put(g, R.spr('木蓋', 72, 26, (G, c) => { R.wood(G, c, 36, 14, 33, 6, 5, R.WOOD); for (let i = -11; i < 12; i++) for (let j = 0; j < 8; j++) if (j < 5 || Math.abs(i) > 6) G.put(36 + i, 6 + j, c(j === 0 ? '#e8bc80' : j < 3 ? '#b07c48' : j < 5 ? '#80502a' : '#5c3820')); for (let i = -6; i < 7; i++) G.put(36 + i, 11, c('#5c3820')); G.rim(c('#2e1a0c')); }), x - 18, y - 10.5, 1, f);
  },
  // 一層蒸籠：竹片編的外圈，(x,y) 是左上角
  tier(g, x, y, open) {
    const R = Duel239; R.put(g, R.spr('籠' + (open ? 1 : 0), 62, 22, (G, c) => {
      const p = ['#6c4820', '#946a34', '#b88c4c', '#d8b070', '#f0d098', '#ffecc0'].map(c); if (open) for (let i = -28; i <= 28; i++) { const h = Math.sqrt(1 - (i / 28.5) ** 2) * 3.6; for (let j = -h; j <= h; j++) G.put(31 + i, 4 + j, j < -h + 1.2 ? p[4] : (i + 40) % 4 === 0 ? p[0] : p[1]); }
      for (let i = -28; i <= 28; i++) { const u = i / 28, e = open ? Math.sqrt(1 - u * u * 0.98) * 3.6 : 0, s = u < -0.82 ? -1 : u < -0.3 ? 1 : u > 0.8 ? -2 : u > 0.45 ? -1 : 0; for (let j = 0; j < 14; j++) { let k = 3; if (j < 3) k = j === 0 ? 5 : j === 1 ? 4 : 2; else if (j > 10) k = j === 11 ? 4 : j === 13 ? 0 : 2; else { const a = (i + 60) >> 1, b = j >> 1; k = (a + b) % 4 < 2 ? 3 : (a + b) % 4 === 2 ? 2 : 1; } if ((i + 30) % 19 === 0 && (j < 3 || j > 10)) k = 0; G.put(31 + i, 4 + e + j - (open ? 0 : 1), p[Math.max(0, Math.min(5, k + s))]); } } G.rim(c('#3c2410'));
    }), x - 1.5, y - 1.5);
  },
  // 蒸籠蓋：竹篾一圈一圈編成的圓頂
  cap(g, x, y, f = 1) {
    const R = Duel239; R.put(g, R.spr('籠蓋', 70, 28, (G, c) => {
      const p = ['#6c4820', '#946a34', '#b88c4c', '#d8b070', '#f0d098', '#ffecc0'].map(c); for (let j = 0; j < 14; j++) { const w = 31 * Math.sqrt(1 - Math.pow((14 - j) / 14.6, 2)) + 1; for (let i = -Math.round(w); i <= w; i++) { const u = i / w, a = Math.floor((i + 60) / 3), b = Math.floor(j / 2); let k = (a + b) % 2 ? 3 : 2; if (j % 2 === 0) k++; k += u < -0.1 && u > -0.7 ? 1 : u > 0.5 ? -1 : 0; if (j < 3) k++; G.put(35 + i, 6 + j, p[Math.max(0, Math.min(5, k))]); } }
      for (let i = -32; i <= 32; i++) for (let j = 0; j < 5; j++) G.put(35 + i, 20 + j, p[j === 0 ? 5 : j === 4 ? 0 : (i + 40) % 21 === 0 ? 0 : j === 1 ? 4 : i > 18 ? 1 : 2]); for (let i = -4; i < 5; i++) for (let j = 0; j < 6; j++) if (j < 2 || Math.abs(i) > 2) G.put(35 + i, 1 + j, p[j === 0 ? 4 : 1]); G.rim(c('#3c2410'));
    }), x - 17.5, y - 12.5, 1, f);
  },
  // 蒲扇：柄在 (x,y)，a 扇面朝哪邊
  palm(g, x, y, a) {
    const R = Duel239, k = Math.round(a * 4), d = k / 4; R.put(g, R.spr('扇' + k, 60, 60, (G, c) => {
      const p = ['#7c5c28', '#b0904c', '#d0b470', '#e8d49c', '#fbf0cc'].map(c), X = 30 + Math.cos(d) * 7, Y = 30 + Math.sin(d) * 7; for (let y = 0; y < 60; y++) for (let x = 0; x < 60; x++) { const dx = x - X, dy = y - Y, m = Math.hypot(dx, dy); let z = Math.atan2(dy, dx) - d; z = Math.atan2(Math.sin(z), Math.cos(z)); if (Math.abs(z) > 1.22) continue; const q = Math.abs((z * 6.5) % 1), l = 22 * (1 - 0.16 * z * z) + (q > 0.5 ? 1 - q : q) * 3; if (m > l) continue; G.put(x, y, p[m > l - 1.6 ? 0 : q < 0.16 || q > 0.9 ? 1 : m < 6 ? 1 : (m + z * 4) % 9 < 1 ? 2 : z < -0.2 ? 4 : 3]); }
      for (let i = -9; i < 9; i++) for (let j = -1; j < 2; j++) G.put(30 + Math.cos(d) * i - Math.sin(d) * j, 30 + Math.sin(d) * i + Math.cos(d) * j, c(j < 0 ? '#c08c58' : j ? '#5c3820' : '#8c5c34')); G.rim(c('#4c3414'));
    }), x - 15, y - 15);
  },
  // 案板：灶上鋪一塊木板，撒了麵粉
  board(g) {
    const R = Duel239; R.put(g, R.spr('案板', 88, 16, (G, c) => { const H = BG43.hash; for (let x = 2; x < 86; x++) for (let y = 3; y < 14; y++) { const s = y < 8 ? (8 - y) * 0.7 : 0; if (x < 2 + s || x > 85 - s) continue; const v = Math.sin(x * 0.16 + Math.sin(y * 1.3) * 1.5) + H(x >> 2, y, 3) * 0.6; G.put(x, y, c(y === 3 ? '#f8dcaa' : y < 8 ? (v > 1 ? '#c8965c' : v > 0.1 ? '#dcae74' : '#e8c088') : y === 8 ? '#f4d098' : y === 13 ? '#6c4424' : v > 0.7 ? '#94602f' : '#a87440')); } for (let i = 0; i < 90; i++) { const x = 8 + H(i, 1, 9) * 72, y = 3 + H(i, 2, 9) * 4; G.put(x, y, c(i % 3 ? '#ffffff' : '#f4ecdc')); if (i % 4 === 0) G.put(x + 1, y, c('#ffffff')); } G.rim(c('#3c2410')); }), 41, 40);
  },
  // ---------- 湯的白煙捲成的龍 ----------
  DRA: ['..........hh......................', '.........hhH....hh................', '........hhH....hhH................', '....hh..hhH...hhH.................', '...hhHH.hhH..hhH..................', '.....hHhhhH.hhH....ooo............', '..m....hhhHhhHoooooowwoo..........', '.mmm..oohhHhhowwwwwwwwwwoo........', '..mmmoowhhHwwwwwwwwwwwwwwwoo......', 'm..mmowwwwwwwwwoooooowwwwwwwooo...', 'mm.mmowwwwwwwwoeeeeeeowwwwwwwwwoo.', '.mmmowwwwwwwwoeGGKKGeowwwwwwwwwwwo', '..mmowwwwwwwwoeGGKKGeowwwwwwwnwwwo', 'm.mmowwwwwwwwwoeGGGeowwwwwwwnnwwwo', 'mmmmowwwwwwwwwwoooooowwwwwwwwwwwwo', '.mmmmowwwwwwwwwwwwwwwwwwwwwwwwwwo.', '..mmmowwwwwwwwwwwwwooooooooooooo..', 'm..mmmowwwwwwwwwwworrrrrrw.w.w....', 'mm..mmowwwwwwwwwwworrtttttr.......', '.mm..mmowwwwwwwwwwworrtttttr......', '..mm..mmowwwwwwwwwwwowrwrwooo.....', '...m...mmoowwwwwwwwwwwwwwwwwo.....', '.........m.oowwwwwwwwwwwwwwo......', '...........m.ooowwwwwwwwooo.......', '............mm..oooooooo..........', '.............mmm..................'],
  DRA1: ['....h.h.......', '...h.h........', '...hhhoooo....', '.m.owwwwwwo...', 'mmowwoewwwwoo.', '.mowwwwwwwwwwo', 'mmowwwwwoooo..', '.m.olwwwwrr...', '....oolwwwo...', '......oooo....'],
  // P(z) 是牠繞的路（z 0 在鍋裡、1 是頭停下來的地方），k 出來多少，L 身體佔這條路多長，face 頭朝右 1 朝左 -1，lick 吐舌頭
  dragon(g, P, k, t, face, lick) {
    const R = Duel239, hi = R.hi, C = { o: '#6c98b4', w: '#ffffff', l: '#e2eff6', m: '#a4c8de', n: '#88b4cc', h: '#ffeaac', H: '#d8a848', e: '#244c68', G: '#ffd040', K: '#101c24', r: '#c83c3c', t: '#ff9c90' }, n = hi ? 64 : 34, L = 0.86, B = []; if (k <= 0.02) return;
    for (let i = 0; i <= n; i++) { const z = k - L * (1 - i / n); if (z < 0) continue; const p = P(z), a = i / n, r = (hi ? 3.1 : 3.2) * (0.24 + 0.76 * Math.sin(Math.min(1, a * 0.72 + 0.16) * Math.PI)); B.push([p[0] + Math.sin(t * 5 - i * (hi ? 0.2 : 0.38)) * 1.6 * (1 - a * 0.6), p[1] + Math.cos(t * 4 - i * (hi ? 0.17 : 0.3)) * 0.8, r, a]); }
    if (B.length < 3) return; g.globalAlpha = 0.95;
    for (let i = 1; i < B.length; i += hi ? 3 : 3) { const [x, y, r] = B[i], [px, py] = B[i - 1], a = Math.atan2(y - py, x - px) - Math.PI / 2, up = Math.sin(a) < 0 ? 1 : -1; R.thin(g, x, y, x + Math.cos(a) * up * (r + 1.8) - Math.cos(a - 1.57) * 0.8, y + Math.sin(a) * up * (r + 1.8), C.m, hi ? 1 : 1); }   // 背上的鰭
    for (const [x, y, r] of B) R.disc(g, x, y, r + (hi ? 0.5 : 0.3), C.o); for (const [x, y, r] of B) R.disc(g, x, y, r, C.l); for (const [x, y, r] of B) R.disc(g, x - r * 0.22, y - r * 0.28, r * 0.62, C.w);
    // 肚子是淡金色、背上一片一片的鱗
    if (hi) for (let i = 2; i < B.length - 2; i++) { const [x, y, r] = B[i], [px, py] = B[i - 1], a = Math.atan2(y - py, x - px) - Math.PI / 2, up = Math.sin(a) < 0 ? 1 : -1, nx = Math.cos(a) * up, ny = Math.sin(a) * up; R.disc(g, x - nx * r * 0.62, y - ny * r * 0.62, r * 0.3, i % 3 ? '#fff0c4' : '#e0c488'); if (i % 3 === 0) for (const d of [0.62, 0.05]) { const X = x + nx * r * d, Y = y + ny * r * d; R.rr(g, X, Y, 1, 0.5, '#94bed6'); R.rr(g, X - 0.5, Y - 0.5, 0.5, 0.5, '#94bed6'); R.rr(g, X + 1, Y - 0.5, 0.5, 0.5, '#94bed6'); } }
    if (hi) for (const f of [0.42, 0.76]) { const p = B.find((b) => b[3] >= f); if (p) for (const s of [-1, 1]) { const w = Math.sin(t * 6 + f * 9 + s) * 1.2, x = p[0] + s * 5.5, y = p[1] + 4 + w; R.thin(g, p[0] + s * 1.5, p[1] + 1, x, y, C.o, 1.5); R.thin(g, p[0] + s * 1.5, p[1] + 1, x, y, C.w, 1); for (let j = -1; j < 2; j++) R.thin(g, x, y, x + s * 1.5 + j, y + 2 - Math.abs(j) * 0.5, C.H, 0.5); } }   // 爪子
    const [x, y] = B[B.length - 1], S = hi ? R.DRA : R.DRA1, glad = hi && lick > 0, im = R.spr('龍頭' + hi + glad, S[0].length, S.length, (G, c) => { S.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== '.') G.put(i, j, c(C[glad && j > 8 && j < 15 && i > 12 && i < 22 ? 'w' : row[i]])); }); if (glad) for (const [a, b] of [[13, 13], [14, 12], [15, 11], [16, 10], [17, 10], [18, 11], [19, 12], [20, 13]]) { G.put(a, b, c(C.e)); G.put(a, b + 1, c(C.e)); } }), w = hi ? 0.5 : 1; g.globalAlpha = 1;
    g.save(); try {
      g.translate(Math.round(x * 2) / 2, Math.round(y * 2) / 2); g.scale(face, 1);
      for (let i = 0; i < (hi ? 26 : 9); i++) { const q = i / (hi ? 26 : 9), d = Math.sin(t * 7 - q * 5) * q * 2.5; R.rr(g, (hi ? 11 : 6) + q * 9, 1 - q * 8 + q * q * 9 + d, w, w, i % 3 ? '#ffffff' : C.H); }
      if (lick > 0) { for (let i = 0; i < 5 * lick; i += w) R.rr(g, (hi ? 8 : 4) + i, (hi ? 3.5 : 3) - i * 0.35 + Math.sin(i * 1.2 + t * 16) * 0.8, 1, hi ? 1.5 : 1, i > 3.5 ? C.t : '#f07068'); }
      g.drawImage(im, 0, 0, im.width, im.height, hi ? -5.5 : -6, hi ? -7.5 : -6, im.width * w, im.height * w);
    } finally { g.restore(); }
  },
  // ---------- 烤的 ----------
  // 這道菜烤的是什麼形狀
  MEAT: { roastduck: 'bird', beggarchicken: 'bird', roastleg: 'leg', phoenixlamb: 'leg', beefribs: 'ribs', emberlamb: 'ribs', mintlamb: 'ribs', grillfish: 'fish', charsiu: 'strip' },
  // 架在火上轉的一整隻：表面的油光、焦痕跟著轉。rot 轉到哪裡
  roast(g, id, x, y, rot, burnt) {
    const R = Duel239, k = R.MEAT[id] || 'leg', G = R.grid('烤', 96, 56), c = R.c32, H = BG43.hash, V = BG43.vnoise, cx = 46, cy = 28;
    const p = (burnt ? ['#0c0807', '#181110', '#261c19', '#342824', '#483832', '#6c564c'] : k === 'strip' ? ['#4c0c0a', '#7c1a14', '#ac2c20', '#d44a34', '#f07858', '#ffc4a0'] : k === 'ribs' ? ['#3c140a', '#642410', '#90401c', '#b8602c', '#dc8c48', '#ffc888'] : ['#4a1c0c', '#7c3414', '#ac5820', '#d4822c', '#f0ac4c', '#ffe098']).map(c), rim = c(burnt ? '#050303' : '#2c0e06'), bone = [c(burnt ? '#5c5048' : '#a8947c'), c(burnt ? '#7c7068' : '#e0d0b4'), c(burnt ? '#94887c' : '#fffaec')];
    const spit = () => { for (let i = 0; i < 96; i++) for (let j = 0; j < 3; j++) G.put(i, cy - 1 + j, c(j === 0 ? '#e8ecf2' : j === 1 ? '#a0a6b0' : '#5c616c')); };
    const seg = (x0, y0, x1, y1, r0, r1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) { const z = i / n, r = r0 + (r1 - r0) * z, X = x0 + (x1 - x0) * z, Y = y0 + (y1 - y0) * z; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (a * a + b * b <= r * r) { const l = 0.55 - a / (r + 1) * 0.12 - b / (r + 1) * 0.4; G.put(X + a, Y + b, r < 2.6 ? bone[l > 0.6 ? 2 : l > 0.4 ? 1 : 0] : p[Math.max(0, Math.min(5, Math.floor(l * 6)))]); } } };
    // 一圈一圈轉的身體：f(i) 是那一欄的半徑
    const body = (x0, x1, f) => { for (let i = x0; i <= x1; i++) { const r = f(i); if (r <= 0) continue; for (let j = -Math.floor(r); j <= r; j++) { const v = Math.max(-1, Math.min(1, j / r)), an = Math.asin(v) + rot, tx = V(i * 0.16, an * 3.2 + 40, 5), cut = Math.abs(((i * 0.11 + an * 1.3) % 1 + 1) % 1 - 0.5) < 0.06; let l = 0.56 - v * 0.34 + (tx - 0.5) * 0.42; if (cut) l -= 0.26; if (v > -0.72 && v < -0.42 && tx > 0.42) l += 0.3; G.put(i, cy + j, p[Math.max(0, Math.min(5, Math.floor(l * 6)))]); } } };
    if (k === 'bird') {
      spit(); const e = (a) => [Math.sin(a + rot), Math.cos(a + rot)], L = [[0.55, 1], [-0.55, 1]].map(([a]) => e(a)), W = [1.5, -1.5].map(e), leg = ([s, d]) => { seg(66, cy + s * 11, 80, cy + s * 13 - 1, 6.5, 3); seg(80, cy + s * 13 - 1, 88, cy + s * 13 - 2, 1.6, 2.2); }, wing = ([s]) => { seg(36, cy + s * 11, 48, cy + s * 13 + 3, 4.5, 3.2); };
      for (const a of L) if (a[1] < 0) leg(a); for (const a of W) if (a[1] < 0) wing(a); seg(12, cy, 24, cy, 3.6, 7); body(18, 74, (i) => 17 * Math.pow(Math.max(0, 1 - Math.pow((i - 47) / 29, 2)), 0.42)); for (const a of L) if (a[1] >= 0) leg(a); for (const a of W) if (a[1] >= 0) wing(a);
    } else if (k === 'leg') { spit(); seg(70, cy, 90, cy, 3.2, 2.6); seg(90, cy - 3, 91, cy + 3, 2.6, 2.6); body(8, 74, (i) => { const z = (i - 8) / 66; return 18 * Math.pow(Math.sin(Math.min(1, z * 0.86 + 0.02) * Math.PI), 0.62) * (1 - z * 0.42); });
    } else if (k === 'ribs') {   // 一整排肋骨：翻面的時候變扁
      const f = Math.cos(rot), h = 19 * Math.abs(f), front = f > 0; for (let n = 0; n < 7; n++) { const X = 14 + n * 11; seg(X, cy - h * 0.7, X + 1.5, cy - h - 7 * Math.abs(f), 2.4, 2.1); } for (let i = 8; i <= 88; i++) for (let j = -Math.round(h * 0.86); j <= h * 0.8; j++) { const n = ((i - 14) % 11 + 11) % 11, v = j / (h || 1), tx = V(i * 0.2, v * 5 + 9, 6); let l = 0.6 - v * 0.24 + (tx - 0.5) * 0.4 - (n < 2 ? 0.16 : n > 7 ? 0.1 : 0); if (front && Math.abs(((i * 0.09 + v * 0.8) % 1 + 1) % 1 - 0.5) < 0.09) l -= 0.34; if (v < -0.5 && n > 3 && n < 7) l += 0.24; if ((i < 10 || i > 86) && Math.abs(v) > 0.6) continue; G.put(i, cy + j, p[Math.max(0, Math.min(5, Math.floor(l * 6)))]); }
      if (!burnt) for (let i = 0; i < 26; i++) G.put(12 + H(i, 1, 3) * 72, cy + (H(i, 2, 3) - 0.5) * h * 1.4, c(i % 3 ? '#fff0c0' : id === 'mintlamb' ? '#6ab04a' : '#e03c1c'));
    } else if (k === 'fish') {   // 整條魚：翻面的時候變扁
      const f = Math.max(0.12, Math.abs(Math.cos(rot))); for (let i = 6; i <= 90; i++) { const z = (i - 6) / 84, r = (z < 0.78 ? 14.5 * Math.pow(Math.sin(Math.min(1, (z + 0.03) * 1.12) * Math.PI), 0.7) : 4 + (z - 0.78) * 58) * f; for (let j = -Math.round(r); j <= r; j++) { const v = j / r; if (z > 0.78 && Math.abs(v) < (z - 0.86) * 4) continue; const sc = (Math.floor(i / 4) + Math.floor((j / f + 40) / 3)) % 2, cut = z > 0.28 && z < 0.74 && Math.abs(((i + j * 0.6) % 13 + 13) % 13 - 6) < 1; let l = 0.58 - v * 0.3 + (sc ? 0.08 : -0.06) + (V(i * 0.2, j * 0.2, 3) - 0.5) * 0.24; if (cut) l = 0.12; if (z < 0.2) l += 0.06; if (z > 0.78) l = 0.34 + ((i + j) % 4 === 0 ? 0.2 : 0); if (v < -0.45 && v > -0.7) l += 0.22; G.put(i, cy + j, p[Math.max(0, Math.min(5, Math.floor(l * 6)))]); } }
      for (let a = 0; a < 9; a++) G.put(24 + Math.sin(a * 0.35) * 2, cy + (a - 5) * f, p[0]); for (const [a, b, v] of [[15, -4, '#fff4d8'], [16, -4, '#fff4d8'], [15, -3, '#fff4d8'], [16, -3, '#2a1008'], [14, -4, '#2a1008'], [17, -4, '#2a1008'], [14, -3, '#2a1008'], [17, -3, '#2a1008'], [15, -5, '#2a1008'], [16, -5, '#2a1008'], [15, -2, '#2a1008'], [16, -2, '#2a1008']]) G.put(a, cy + b * f, c(v)); if (!burnt) for (let i = 0; i < 22; i++) G.put(28 + H(i, 1, 6) * 46, cy + (H(i, 2, 6) - 0.5) * 18 * f, c(i % 3 ? '#e03018' : '#ffe8a0'));
    } else for (let n = 0; n < 4; n++) {   // 叉燒：一條一條掛在橫桿上，刷了蜜汁
      if (!n) for (let i = 0; i < 96; i++) for (let j = 0; j < 3; j++) G.put(i, 1 + j, c(j === 0 ? '#e8ecf2' : j === 1 ? '#a0a6b0' : '#5c616c'));
      const X = 14 + n * 22, sw = Math.sin(rot * 1.5 + n) * 2; for (let j = 0; j < 5; j++) G.put(X + 5, 2 + j, c('#c8ccd4')); for (let j = 0; j < 44; j++) { const w = 7.2 * Math.pow(Math.sin(Math.min(1, (j + 4) / 52) * Math.PI), 0.45), o = sw * j / 44; for (let i = -Math.round(w); i <= w; i++) { const u = i / w, tx = V((X + i) * 0.24, j * 0.16, 7); let l = 0.6 - u * 0.24 - Math.abs(u) * 0.16 + (tx - 0.5) * 0.5; if (Math.abs(u) > 0.78 && tx > 0.4) l = 0.08; if (u > -0.55 && u < -0.2 && tx > 0.35) l += 0.32; G.put(X + 5 + i + o, 6 + j, p[Math.max(0, Math.min(5, Math.floor(l * 6)))]); } } if (!burnt) { const d = (rot * 1.1 + n * 0.37) % 1; G.put(X + 5 + sw, 50 + d * 5, p[4]); G.put(X + 5 + sw, 51 + d * 5, p[5]); } }
    G.rim(rim); R.put(g, G.done(), x - 24, y - 14);
  },
  // 一串一串的：k 哪一種，w 轉到多寬（0～1）
  stick(g, id, x, y, w, burnt) {
    const R = Duel239; R.put(g, R.spr('串' + id + (burnt ? 1 : 0), 18, 54, (G, c) => {
      for (let j = 0; j < 54; j++) for (let i = 0; i < 2; i++) G.put(8 + i, j, c(i ? '#a87c44' : '#f0d49c')); const p = (burnt ? ['#0c0807', '#1a1210', '#2a1e1a', '#3c2e28', '#584840'] : id === 'mushroomskewer' ? ['#4c2814', '#7c4824', '#a86c38', '#d09858', '#f0cc94'] : id === 'honeywings' ? ['#6c2c0c', '#a85418', '#dc8428', '#f8b448', '#ffe8a0'] : ['#4c1c10', '#7c3420', '#a85434', '#cc7c50', '#f0b088']).map(c);
      for (let n = 0; n < 3; n++) { const y = 10 + n * 12, V = BG43.vnoise; if (id === 'mushroomskewer') { for (let i = -7; i <= 7; i++) { const h = Math.sqrt(1 - (i / 7.4) ** 2); for (let j = -Math.round(h * 5); j <= h * 3; j++) G.put(9 + i, y + j, p[Math.max(0, Math.min(4, Math.floor((0.66 - i * 0.03 - j * 0.07) * 5)))]); } if (!burnt) for (const [a, b] of [[-3, -2], [-2, -1], [-1, 0], [0, 1], [2, -3], [1, -2], [-1, 1], [3, -4]]) G.put(9 + a, y + b, c('#fff0d0')); } else if (id === 'honeywings') { const s = n % 2 ? 1 : -1; R.ball(G, 9 + s * 4.5, y - 3.2, 3.6, 2.6, p, { k: -0.08 }); R.ball(G, 9 - s * 0.5, y, 6.4, 4.6, p, { tex: (x, z) => (V(x * 0.4, z * 0.4 + n * 9, 4) > 0.66 ? -0.24 : 0) }); if (!burnt) { G.put(9 + s * 8, y - 5, c('#fff4dc')); G.put(9 + s * 7, y - 5, c('#fff4dc')); G.put(9 - s * 3, y - 2, c('#fffbe8')); G.put(9 - s * 2, y - 3, c('#fffbe8')); } } else for (let i = -7; i <= 7; i++) for (let j = -5; j <= 5; j++) { if (Math.abs(i) > 5 && Math.abs(j) > 3) continue; let l = 0.62 - i * 0.03 - j * 0.06 + (V((i + n * 20) * 0.3, j * 0.3, 4) - 0.5) * 0.5; if (Math.abs(((i + j * 0.5 + 20) % 5) - 2) < 0.6) l -= 0.3; G.put(9 + i, y + j, p[Math.max(0, Math.min(4, Math.floor(l * 5)))]); } } G.rim(c(burnt ? '#050303' : '#2c1008'));
    }), x - 4, y - 5, Math.max(0.2, w), 1);
  },
  // ---------- 麵點 ----------
  // 半空中的麵餅：x、y 中心，w、h 半徑，一邊飛一邊轉。F 是煎餅
  dough(g, x, y, w, h, t, F) {
    const R = Duel239, L = F ? ['#8c5420', '#c08038', '#e0ac5c', '#f0cc84', '#fce4ac'] : ['#b89468', '#dcc498', '#eee0bc', '#f8f0dc', '#ffffff'];
    const G = R.grid('麵', 64, 32), p = L.map(R.c32), a = w * 2, b = h * 2; for (let j = 0; j < 32; j++) for (let i = 0; i < 64; i++) { const u = (i - 31.5) / a, v = (j - 15.5) / b, th = Math.atan2(v, u), d = Math.hypot(u, v) / (1 + 0.05 * Math.sin(th * 3 + t * 13) + 0.03 * Math.sin(th * 5 - t * 9)); if (d > 1) continue; const s = th + t * 7, m = BG43.hash(Math.floor(s * 2.6), Math.floor(d * 5), 4); let l = d > 0.8 ? (v > 0 ? 1 : 4) : 3; if (d > 0.62 && d <= 0.8) l = v > 0 ? 2 : 3; if (d < 0.8 && m > 0.8) l = F ? 1 : 4; else if (d < 0.8 && m < 0.14) l = 2; if (v > 0.45 && d > 0.88) l = 0; G.put(i, j, p[l]); } G.rim(R.c32(F ? '#5c3414' : '#7c5c38')); R.put(g, G.done(), x - 16, y - 8);
  },
  // 做好的點心長什麼樣子
  DIM: { bun: 'bun', vegbun: 'bun', crabbun: 'bun', hargow: 'jiao', dragondumpling: 'jiao', kelpdumpling: 'jiao', zongzi: 'zong', pearlball: 'pearl', qingtuan: 'ball', mooncake: 'moon', peachcake: 'cake', qionghuacake: 'cake', naan: 'naan', qiaoguo: 'twist', jianbing: 'naan' },
  // 一個點心，(x,y) 是底下中間；sq 落下來壓扁多少
  snack(g, id, fc, x, y, sq = 0) {
    const R = Duel239, k = R.DIM[id] || 'bun', im = R.spr('點' + id, 24, 24, (G, c) => {
      const S = (m) => [-0.42, -0.22, -0.04, 0.16, 0.42].map((v) => c(PX.shade(m, v))), dough = ['#b08c5c', '#d8bc90', '#f0e0c0', '#fcf4e4', '#ffffff'].map(c);
      if (k === 'bun') { R.ball(G, 12, 15, 10, 8, dough, { tex: (x, y) => { const a = Math.atan2(y - 5, (x - 12) * 1.5); return y < 14 && Math.sin(a * 13) > 0.55 ? -0.24 : 0; } }); for (let i = -9; i < 10; i++) for (let j = 21; j < 23; j++) G.put(12 + i, j, dough[j === 21 ? 1 : 0]); for (const [a, b, v] of [[11, 6, 3], [12, 6, 4], [13, 7, 1], [11, 7, 1], [12, 8, 0], [12, 5, 3]]) G.put(a, b, dough[v]); if (id === 'crabbun') for (const [a, b] of [[12, 6], [13, 6], [12, 7], [11, 6], [12, 5]]) G.put(a, b, c('#ff9c30')); if (id === 'vegbun') for (const [a, b] of [[12, 7], [13, 7]]) G.put(a, b, c('#58a038')); }
      else if (k === 'jiao') { const p = (id === 'kelpdumpling' ? ['#2c6c54', '#4c9c78', '#84ccA4', '#c0ecd0', '#f0fff4'] : ['#c07c64', '#eCac94', '#fcd4c0', '#fff0e4', '#ffffff']).map(c); for (let i = -11; i <= 11; i++) { const h = Math.sqrt(1 - (i / 11.5) ** 2) * 12, f = Math.abs(Math.sin(i * 0.95)); for (let j = 0; j < h + 1; j++) { const l = j > h - 3.5 ? (f > 0.5 ? 4 : 1) : 0.62 - i * 0.02 + j * 0.03 - (Math.sin(i * 0.95) > 0.8 ? 0.16 : 0); G.put(12 + i, 22 - j, p[l > 1 ? l : Math.max(0, Math.min(4, Math.floor(l * 5)))]); } } for (const [a, b] of [[9, 17], [10, 17], [11, 18], [14, 16], [15, 17]]) G.put(a, b, c(id === 'kelpdumpling' ? '#1c5440' : '#ff9470')); }
      else if (k === 'zong') { const p = ['#24401c', '#3c6428', '#5c8c38', '#84b04c', '#b4d470'].map(c); for (let j = 0; j < 19; j++) { const w = 1 + j * 0.56; for (let i = -Math.round(w); i <= w; i++) G.put(12 + i, 4 + j, p[Math.max(0, Math.min(4, (i < 0 ? 3 : 1) + ((i * 2 + j + 60) % 6 === 0 ? 1 : (i * 2 + j + 60) % 6 === 3 ? -1 : 0)))]); } for (let i = -7; i < 8; i++) G.put(12 + i, 15 + (i < 0 ? 1 : 0), c(i % 3 ? '#f8f0e0' : '#e04838')); for (let j = 4; j < 22; j++) G.put(12 + (j > 14 ? 1 : 0), j, c(j % 3 ? '#f8f0e0' : '#e04838')); }
      else if (k === 'pearl') { R.ball(G, 12, 14, 9, 8.5, ['#8c7858', '#b4a07c', '#d0c0a0', '#dccfb2', '#e8dcc4'].map(c)); const H = BG43.hash; for (let i = 0; i < 40; i++) { const a = H(i, 1, 2) * 6.3, d = Math.sqrt(H(i, 2, 2)) * 8.4, x = 12 + Math.cos(a) * d, y = 14 + Math.sin(a) * d, s = i % 3 - 1, k = c(x + y < 27 ? '#ffffff' : '#f4ecdc'); for (let n = 0; n < 3; n++) G.put(x + n * (s ? 0.7 : 1), y + n * s * 0.7, k); } }
      else if (k === 'ball') { R.ball(G, 12, 14, 9.5, 8.5, S(fc)); for (const [a, b] of [[7, 10], [8, 9], [9, 9], [8, 10]]) G.put(a, b, c('#ffffff')); for (let i = -10; i < 11; i++) G.put(12 + i, 22, c('#3c6c30')); }
      else if (k === 'twist') { const p = ['#9c5c1c', '#cc8830', '#ecb450', '#fcd884', '#fff0c0'].map(c); for (let a = 0; a < 90; a++) { const n = a / 90 * Math.PI * 2, X = 12 + Math.sin(n) * 8.5, Y = 13 + Math.sin(n * 2) * 5.5; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (Math.abs(i) + Math.abs(j) < 4) G.put(X + i, Y + j, p[Math.max(0, Math.min(4, 2 - Math.round((i + j) * 0.6)))]); } }
      else { const p = k === 'moon' || k === 'naan' ? ['#7c4414', '#b07024', '#d89c40', '#f0c468', '#ffe8a8'].map(c) : S(fc), th = k === 'naan' ? 3 : 7; for (let i = -10; i <= 10; i++) { const h = Math.sqrt(1 - (i / 10.5) ** 2) * 5, e = k === 'moon' && Math.sin(i * 1.9) > 0.3 ? 1 : 0; for (let j = 0; j < th; j++) G.put(12 + i, 13 + h + j, p[Math.max(0, (i < -3 ? 2 : i > 5 ? 0 : 1) - e)]); for (let j = -h; j <= h; j++) { const d = Math.hypot(i / 10.5, j / 5), a = Math.atan2(j * 2, i); let l = d > 0.86 ? 4 : 3; if (k === 'moon') l = d > 0.86 ? 4 : d > 0.7 ? 2 : Math.sin(a * 6) > 0.2 && d > 0.3 ? 4 : 2; if (k === 'cake') l = d > 0.86 ? 4 : d < 0.55 && Math.sin(a * 5) > -0.1 ? 4 : 2; if (k === 'naan') l = BG43.hash(i, Math.round(j), 5) > 0.82 ? 1 : BG43.hash(i, Math.round(j), 8) > 0.86 ? 4 : 3; G.put(12 + i, 13 + j, p[l]); } } if (k === 'cake') G.put(12, 13, c('#ffd848')); }
      G.rim(c(k === 'zong' ? '#142810' : '#5c3818'));
    }); R.put(g, im, x - 6, y - 11.5 + sq * 2.6, 1 + sq * 0.22, 1 - sq * 0.44);
  },
  // ---------- 糖 ----------
  // 熬糖的小銅鍋
  syrup(g, t) {
    const R = Duel239, r = (x, y, w, h, c) => R.rr(g, x, y, w, h, c); R.put(g, R.spr('糖鍋', 66, 26, (G, c) => { const p = ['#54200c', '#8c3c18', '#b8602c', '#dc8c50', '#f8bc88', '#ffe4c4'].map(c); for (let i = -21; i <= 21; i++) { const u = i / 21.5, h = Math.sqrt(1 - u * u) * 3.6; for (let j = h; j < 16 + Math.sqrt(1 - u * u) * 3; j++) { let l = 0.56 - u * 0.34 - j * 0.012; if (Math.abs(u + 0.5) < 0.07) l += 0.34; if (BG43.hash(i >> 1, j >> 1, 6) > 0.8) l += 0.1; G.put(42 + i, 5 + j, p[Math.max(0, Math.min(5, Math.floor(l * 6)))]); } for (let j = -h; j <= h; j++) G.put(42 + i, 5 + j, c(j > h - 1.2 ? '#f8bc88' : j < -h + 1.2 ? '#8c3c18' : '#ffb030')); } for (let i = 0; i < 20; i++) for (let j = 0; j < 3; j++) G.put(1 + i, 9 + j - Math.round(i * 0.1), c(i > 16 ? '#dc8c50' : j === 0 ? '#c08c58' : j === 2 ? '#5c3820' : '#94602f')); G.rim(c('#34140a')); }), 42, 36.5);
    for (let i = 0; i < 6; i++) { const k = (t * 1.3 + i * 0.31) % 1, x = 55 + (i * 7) % 16; if (k < 0.75) { r(x - k, 38.5 - k, 1 + k * 2, 0.5, '#fff0a8'); r(x - k, 39 - k, 0.5, k, '#ffd868'); r(x + 0.5 + k, 39 - k, 0.5, k, '#ffd868'); } } r(56, 38, 5, 0.5, '#fff4c0');
  },
  // 糖絲蝴蝶：B 是照著畫的線，n 畫到第幾點，f 翅膀張多開；畫完以後翅膀裡面是透亮的糖片
  bfly(g, B, n, cx, cy, f, t) {
    const R = Duel239, hi = R.hi, N = B.length, full = n >= N - 1; if (full) {
      const im = R.spr('蝶', 84, 68, (G, c) => { const p = ['#b05c10', '#dc8c20', '#f8b838', '#ffdc70', '#fff4c0'].map(c), W = [B.slice(0, 55), B.slice(54, 100), B.slice(99, 145), B.slice(144, 199)]; for (const w of W) if (w.length > 2) R.poly(G, w.map(([a, b]) => [42 + a * 2, 32 + b * 2]), (x, y) => { const d = Math.hypot(x - 42, y - 32), a = Math.atan2(y - 32, x - 42), v = Math.abs((a * 5.2) % 1); return v < 0.12 || Math.abs(d % 15 - 7) < 0.8 ? p[1] : p[d < 12 ? 2 : (d + BG43.hash(x >> 1, y >> 1, 3) * 6) % 15 < 5 ? 4 : 3]; }); });
      g.globalAlpha = 0.78; R.put(g, im, cx - 21, cy - 16, f, 1); g.globalAlpha = 1;
    }
    let P = [cx, cy]; for (const pass of hi ? [0, 1] : [1]) for (let i = 0; i <= n; i++) { const [a, c] = B[i], z = i ? B[i - 1] : B[i]; P = [cx + a * f, cy + c]; if (pass) R.thin(g, cx + z[0] * f, cy + z[1], P[0], P[1], (i + Math.floor(t * 40)) % 41 < 5 ? '#ffffff' : '#ffc43c', 1); else R.thin(g, cx + z[0] * f - 0.5, cy + z[1] - 0.5, P[0] - 0.5, P[1] - 0.5, '#9c5410', 2); }
    if (full && hi) { for (let j = -5; j < 8; j++) R.disc(g, cx, cy + j, 1.2 - Math.abs(j - 1) * 0.08, j % 3 ? '#e09828' : '#8c4c10'); R.disc(g, cx, cy - 6.5, 1.5, '#ffd868'); }
    return P;
  },
  // ---------- 茶酒 ----------
  // 茶壺（0，銅的）和酒壺（1，青花瓷）。單位是細圖的一點，(0,0) 是壺肚中間：
  // V 壺身一層一層的半寬、S 壺嘴的中線（從壺肚下面長出來，往上彎，頂端再往前彎）、W 壺嘴的粗細（底下粗、前面細）、H 後面的把手、C 顏色由暗到亮、E 描邊
  POT: [
    { V: [[-21, 0.6], [-20, 2], [-18.4, 2.5], [-17, 1.6], [-16.6, 3.2], [-15, 6.2], [-13, 8], [-11.6, 8.6], [-11.5, 6.8], [-10, 7], [-8.8, 8.8], [-6, 11.4], [-2, 13.2], [2, 13.6], [6, 12.4], [9, 10], [10, 9.2], [10.1, 10], [12, 9.8]], S: [[8.5, 3.5], [14.6, -0.5], [18.6, -8], [21, -17], [24.6, -24.6], [30, -28.8], [35.5, -29.2]], W: [[0, 4.4], [0.1, 3.7], [0.25, 2.8], [0.5, 2.2], [0.92, 1.6], [0.95, 2.1], [1, 2]],
      H: [[-8, -8], [-15, -11.5], [-20, -6.5], [-19.5, 1.5], [-11.5, 6.5]], C: ['#481a0c', '#743018', '#9a4a24', '#c26c38', '#e2985a', '#ffd6a4'], E: '#280e08' },
    { V: [[-27, 0.6], [-26, 2], [-24.6, 2.3], [-23.4, 1.5], [-23, 3], [-21.6, 4.6], [-20.4, 5], [-20.3, 3.9], [-16, 3.5], [-12, 4.2], [-8, 6.6], [-4, 9.6], [0, 11.8], [4, 12.2], [7.5, 10.6], [10, 8], [10.1, 8.8], [12, 8.6]], S: [[7, 3.5], [12.6, -0.5], [16.2, -8], [18.4, -16.5], [21.8, -23.6], [27, -27.4], [32, -27.8]], W: [[0, 4], [0.1, 3.3], [0.25, 2.5], [0.5, 1.9], [0.92, 1.4], [0.95, 1.9], [1, 1.8]],
      H: [[-4, -14], [-10, -17], [-15, -11.5], [-14.5, -3], [-9.5, 3.5]], C: ['#7488b0', '#a4b6d2', '#ccd8e8', '#e8eff6', '#fafcff', '#ffffff'], E: '#33466e' },
  ],
  // (x,y) 壺肚中間、a 往前傾多少（弧度）、f 是 -1 就左右翻過來。壺身和壺嘴一起轉，光一直從左上來。回傳壺嘴尖端的位置
  kettle(g, x, y, a, wine, f = 1) {
    const R = Duel239, k = wine ? 1 : 0, K = R.POT[k], z = Math.round(a * 30 / Math.PI), A = z * Math.PI / 30, ca = Math.cos(A), sa = Math.sin(A), N = 104, o = N / 2;
    R.put(g, R.spr(`壺${k}/${((z % 60) + 60) % 60}/${f}`, N, N, (G, c) => {
      const p = K.C.map(c), V = K.V, n = p.length, blue = c('#3458ac'), sky = c('#86a4d8'), lit = (nx, ny, e = 0) => p[Math.max(0, Math.min(n - 1, Math.floor(((wine ? 0.6 : 0.53) - nx * 0.28 - ny * 0.36 + e) * n)))], to = ([X, Y]) => [f * (X * ca - Y * sa), X * sa + Y * ca];
      // 一根管子：沿著中線，近的那一段蓋在上面；t(k 走到哪, nx, ny) 回傳顏色
      const tube = (P, w, t) => { const M = new Map(), L = R.curve(P, 14).map(to); L.forEach(([X, Y], i) => { const k = i / (L.length - 1), r = w(k); for (let j = Math.floor(Y - r); j <= Y + r + 1; j++) for (let h = Math.floor(X - r); h <= X + r + 1; h++) { const d = Math.hypot(h - X, j - Y) / r; if (d > 1) continue; const q = (j + o) * N + h + o, m = M.get(q); if (!m || d < m[0]) M.set(q, [d, k, (h - X) / r, (j - Y) / r]); } }); for (const [q, [d, k, nx, ny]] of M) { const v = t(k, nx, ny, d, G.P[q]); if (v) G.P[q] = v; } };
      tube(K.H, () => (wine ? 1.5 : 1.8), (k, nx, ny) => (wine ? lit(nx, ny) : c(Math.floor(k * 13) % 2 ? (ny < -0.2 ? '#e8bc78' : '#b88444') : ny < -0.2 ? '#a06c38' : '#6c4420')));   // 茶壺的把手纏著藤皮
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const u = f * (i - o), v = j - o, X = u * ca + v * sa, Y = v * ca - u * sa; if (Y < V[0][0] || Y > 12) continue; const w = R.tab(V, Y); if (Math.abs(X) > w) continue;
        const s = (R.tab(V, Math.min(12, Y + 0.6)) - R.tab(V, Math.max(V[0][0], Y - 0.6))) / 1.2, b = Math.atan(Math.max(-3, Math.min(3, s))), q = X / w, nx = q * Math.cos(b), ny = -Math.sin(b) * 0.9, an = Math.asin(Math.max(-1, Math.min(1, q))), sx = f * (nx * ca - ny * sa), sy = nx * sa + ny * ca;
        let e = (1 - q * q) * 0.06; if (!wine) { if (Y > -6.6 && Y < 8.6) e += Math.sin(an * 10 + (Math.round(Y / 3) % 2) * 1.6) > 0.55 && Math.abs(((Y + 30) % 3) - 1.5) < 0.8 ? 0.13 : 0; if (Math.abs(Y + 11.5) < 0.6 || Math.abs(Y - 10) < 0.6) e -= 0.4; if (Math.abs(Y + 7.4) < 0.5) e -= 0.16; }
        let C = lit(sx, sy, e); if (Math.hypot(sx + 0.45, sy + 0.38) < 0.17) C = p[n - 1];
        if (wine) { const d = ((an * 1.7 + 20.5) % 1) - 0.5, h = Y - 1 + Math.sin(an * 10.7) * 2.4, m = Math.hypot(d * 9, Y - 1); if (Math.abs(Y + 20.4) < 0.5 || Math.abs(Y + 9) < 0.5 || Math.abs(Y - 8.4) < 0.5 || Math.abs(Y - 10) < 0.5) C = blue; else if (Math.abs(q) < 0.93 && Y > -7 && Y < 7.4) { if (m < 2.7) C = m < 0.9 ? p[n - 1] : m > 1.9 && Math.abs(d * 9) > 0.8 && Math.abs(Y - 1) > 0.8 ? sky : blue; else if (Math.abs(h) < 0.6) C = blue; else if (Math.abs(d) > 0.3 && Math.abs(Math.abs(h) - 2) < 0.7) C = sky; } else if (Y < -11 && Y > -18.6 && Math.abs(Y + 15) < 0.6) C = sky; }
        G.P[j * N + i] = C;
      }
      // 壺嘴：貼在壺肚前面，接的地方有一圈焊痕；前端的口是空的
      tube(K.S, (k) => R.tab(K.W, k), (k, nx, ny, d, b) => (k > 0.985 && d < 0.62 ? c(K.E) : b && d > 0.74 && k < 0.3 ? p[0] : wine && (Math.abs(k - 0.3) < 0.02 || Math.abs(k - 0.36) < 0.012 || Math.abs(k - 0.9) < 0.016) ? blue : !wine && (Math.abs(k - 0.34) < 0.018 || Math.abs(k - 0.9) < 0.016) ? p[1] : lit(nx, ny, 0.05)));
      G.rim(c(K.E));
    }), x - o / 2, y - o / 2);
    const [X, Y] = K.S[K.S.length - 1]; return [x + f * (X * ca - Y * sa) / 2, y + (X * sa + Y * ca) / 2];
  },
  // 從壺嘴 (x,y) 倒到 (a,c) 的一道水：越往下越細，亮的地方一直往下跑，落下去濺起幾滴
  pour(g, x, y, a, c, t, tea) {
    const R = Duel239, s = R.hi ? 0.5 : 1, n = Math.ceil((Math.abs(a - x) + Math.abs(c - y)) * 2 / s), P = (k) => [x + (a - x) * k, y + (c - y) * (0.2 * k + 0.8 * k * k)], dk = PX.shade(tea, -0.34), lt = PX.shade(tea, 0.55);
    for (const m of [0, 1]) for (let i = 0; i <= n; i++) { const k = i / n, [X, Y] = P(k), w = s * (k < 0.4 ? 2 : 1); if (!m) R.rr(g, X, Y, w + s, s * 2, dk); else R.rr(g, X, Y, w, s * 2, (Math.round(i * s) - Math.floor(t * 60) + 6000) % 9 < 3 ? lt : tea); }
    for (let i = 0; i < 9; i++) { const k = (t * 2.4 + i / 9) % 1; R.rr(g, a + (i - 4) * 1.1 * (0.4 + k * 1.6), c - 1 - Math.sin(k * Math.PI) * (2.5 + i % 3 * 1.5), k < 0.6 ? 1 : s, 1, i % 3 ? lt : tea); }
  },
  // 板凳：(x,y) 椅面中間
  stool(g, x, y) {
    const R = Duel239; R.put(g, R.spr('板凳', 52, 24, (G, c) => { const H = BG43.hash, p = R.WOOD.map(c); for (let i = -14; i <= 14; i++) for (let j = 0; j < 3; j++) G.put(26 + i, 13 + j, p[j ? (j > 1 ? 0 : 2) : 4]); for (const s of [-1, 1]) for (let j = 5; j < 21; j++) for (let i = 0; i < 5; i++) G.put(24 + s * (14 + (j - 5) * 0.3) + i, j, p[i === 0 ? 4 : i > 3 ? 0 : i > 2 ? 1 : 3]); for (let i = 3; i < 49; i++) for (let j = 1; j < 7; j++) G.put(i, j, p[j === 1 ? 5 : j === 6 ? 0 : j === 5 ? 1 : H((i + j * 3) >> 3, j, 5) > 0.68 ? 3 : 4]); G.rim(c('#26130a')); }), x - 13, y - 0.5);
  },
  // 青花碗，full 倒了多滿（0～1）
  cup(g, x, y, tea, full) {
    const R = Duel239; R.put(g, R.spr('茶碗', 38, 26, (G, c) => { const p = ['#8c98ac', '#b8c4d4', '#dce4ec', '#f4f8fb', '#ffffff'].map(c), blue = c('#3a62b8'); for (let i = -15; i <= 15; i++) { const u = i / 15.5, h = Math.sqrt(1 - u * u); for (let j = 0; j < 14 * Math.pow(h, 0.7); j++) { const l = u < -0.5 ? 4 : u > 0.6 ? 1 : j < 2 ? 4 : 3; G.put(19 + i, 6 + h * 3 + j, p[Math.max(0, l - (j > 9 ? 1 : 0))]); if (j === 2 || (j > 3 && j < 9 && Math.abs(((i + 30) % 10) - 5) + Math.abs(j - 6) < 3 && Math.abs(((i + 30) % 10) - 5) + Math.abs(j - 6) > 0)) G.put(19 + i, 6 + h * 3 + j, blue); } for (let j = -h * 3; j <= h * 3; j++) G.put(19 + i, 6 + j, p[j < -h * 3 + 1.2 ? 2 : j > h * 3 - 1.2 ? 4 : 1]); } for (let i = -7; i < 8; i++) for (let j = 0; j < 2; j++) G.put(19 + i, 22 + j, p[j ? 0 : 2]); G.rim(c('#44506c')); }), x - 9.5, y - 12);
    const w = 6.8 * (0.55 + 0.45 * full); for (let i = -w; i <= w; i += 0.5) { const h = Math.sqrt(1 - (i / (w + 0.2)) ** 2) * 1.2; R.rr(g, x + i, y - 9 + (1 - full) * 0.8 - h, 0.5, h * 2, tea); } R.rr(g, x - w * 0.6, y - 9.5, w * 0.5, 0.5, PX.shade(tea, 0.5));
  },
  // ---------- 八種菜的做法（Cook228 的座標：人在 x 17、腳底 65；灶 45～82、灶面 47） ----------
  me(g, q, p) { Duel239.who(g, q.id, q.look, Object.assign({ x: 17, y: 65, t: q.t }, p)); },
  // 這道菜怎麼做：平常照種類，種類裡面做法不一樣的（飯麵有炒飯、粥、煎餅；蒸燉有燉的；甜品有甜湯）另外指定。回傳 { c COOK 的哪一套, say, bad, 其他的給 COOK 用 }
  WAY: {
    炒飯: { ids: 'friedrice yangzhou', c: '炒菜', say: '鐵鍋一顛，米粒在半空中翻了個身！', bad: '鍋子一甩，半鍋飯落在自己頭上。', bit: ['#fff6d8', '#f4d070', '#6ab04a', '#fff6d8'] },
    粥: { ids: 'datecongee labacongee crabcongee lampcongee baiguocongee lotuscongee', c: '湯羹', say: '米粒熬到開花，白煙捲成了一條龍！', bad: '火開得太大，粥整鍋撲了出來！' },
    甜湯: { ids: 'redbeansoup lotussoup gancaobean tangyuan', c: '湯羹', say: '糖水一滾開，白煙捲成了一條龍！', bad: '火開得太大，糖水整鍋撲了出來！' },
    雲吞: { ids: 'wonton', c: '湯羹', say: '雲吞一顆顆滑進滾水，白煙捲成了一條龍！', bad: '水開得太滾，連雲吞帶湯全撲了出來！' },
    飯: { ids: 'porkrice pilaf goldeggrice thunderrice', c: '悶', say: '木蓋一掀，飯香撲得滿堂都是！', bad: '木蓋一掀，鍋底焦了，噴得滿臉黑煙。' },
    燉: { ids: 'pepperchicken braised saltduck lionhead dezhouchicken braisedbeef redwinechicken drunkchicken westlakefish dongpo bamboopork hambamboo yipinguo lingzhichicken hundredbirds jadeshroomstew samsarafeast wushifeast dangguiduck tianmafish kaixuanchicken tieshenstew', c: '悶', say: '木蓋一掀，香氣撲得滿堂都是！', bad: '木蓋一掀，鍋底焦了，噴得滿臉黑煙。' },
    煎餅: { ids: 'jianbing', c: '點心', flat: 1, say: '麵糊攤得又薄又圓，往上一拋翻了個面！', bad: '餅拋得太高，落下來蓋住了整張臉。' },
    包: { ids: 'bun vegbun crabbun', c: '點心', say: '麵團往上一拋，落下來已經是一排包子！' },
    餃: { ids: 'hargow dragondumpling kelpdumpling', c: '點心', say: '麵團往上一拋，落下來已經是一排餃子！' },
    糯米: { ids: 'zongzi pearlball', c: '點心', own: 1, say: '糯米往上一拋，落下來已經是一排{D}！', bad: '糯米拋得太高，落下來蓋住了整張臉。' },
    點心: { c: '點心', own: 1, say: '麵團往上一拋，落下來已經是一排{D}！' },
    串: { ids: 'mushroomskewer lambskewer honeywings', c: '燒烤', stick: 1 },
    酒: { c: '茶酒', say: '一跳跳上板凳，酒從高處拉成一條線，一滴也沒灑！', bad: '酒壺從頭頂滑下來，一壺酒全倒在自己腳上。' },
  },
  way(r) {
    const W = Duel239.WAY, k = Object.keys(W).find((x) => W[x].ids && W[x].ids.split(' ').includes(r.id)) || (r.cat === '點心' ? '點心' : r.cat === '茶酒' && r.tags.includes('醇') ? '酒' : null), w = k ? W[k] : { c: r.cat }, C = Duel239.COOK[w.c] || Duel239.COOK.炒菜;
    return Object.assign({ sip: r.cat === '茶酒' ? 'cup' : w.c === '湯羹' ? 'spoon' : null }, w, { C, say: (w.say || C.say).replace('{D}', r.name), bad: w.bad || C.bad });
  },
  // 特寫要剛好拍到最精彩的那一下，所以每個人的動作各自對到時間上。q.z 是 [特寫從第幾秒開始, 那時候動作做到哪裡]
  at(q, u) { const [a, p] = q.z || [0, 0]; return Math.min(4.98, p >= a || u >= a ? u + p - a : u * p / a); },
  // 反過來：動作做到 v 的時候是這一段的第幾秒
  when(q, v) { const [a, p] = q.z || [0, 0]; return p >= a || v >= p ? v - p + a : v * a / p; },
  tk: 0,
  cook(g, q, u0) {
    const R = Duel239, C = q.way.C, rr = R.rr, u = R.at(q, u0); R.tk = q.t; if (R.hi) R.rack(g, q);
    if (q.kit === 'tonic' && u0 < 0.75) {   // 先喝一口醒神茶
      R.idle(g, q);
      R.me(g, q, { r: u0 < 0.15 ? [9, 11] : [7, 10], eye: 'shut', held: (cell, x, y, X, Y) => R.jade(g, X + x * 2, Y + y * 2, u0 >= 0.15) });
      R.mist(g, 30, 42, q.t, 2, 5, '#c8f0a8'); return;
    }
    if (q.kit === 'tonic') for (let i = 0; i < 6; i++) { const k = (q.t * 0.8 + i / 6) % 1; rr(g, 15 + (i * 11) % 30, 62 - k * 40, 1, 3, '#b8f088'); rr(g, 15 + (i * 11) % 30, 61 - k * 40, 1, 1, '#f0ffd8'); }
    C.draw(g, q, u, q.bad ? u - R.BAD : -1);
    if (q.kit === 'spice') for (const a of [1.1, 3.4]) if (u0 > a && u0 < a + 0.8) for (let i = 0; i < 14; i++) { const k = ((u0 - a) * 1.6 + i / 14) % 1; rr(g, 48 + (i * 13) % 30 + Math.sin(i + k * 5) * 2, 14 + k * 28, 1 + (i % 2), 1 + (i % 2), i % 3 ? '#ffd040' : '#ff8a3a'); }
  },
  BAD: 2.35,   // 手藝不足的那一邊，動作做到哪裡出糗
  // hi 是特寫從動作的哪裡開始拍
  COOK: {
    炒菜: {
      hi: 3.75, say: '大火一開，一鍋菜全飛到半空中！', bad: '鍋子一甩，半鍋菜落在自己頭上。',
      ev: (q) => [[0.05, 's', 'inn_fry'], ...[0.35, 1.2, 2.05, 2.9, 3.75].map((t) => [t, 's', 'wok_toss', 0.6]), ...(q.bad ? [[2.5, 's', 'inn_spill'], [2.5, 'f', () => Duel239.bits(q, 12, 29, 30, q.way.bit || [q.fc, '#6ab04a'], 38)]] : [[4.15, 's', 'ex_fire', 0.7], [4.2, 'f', () => Forge217.spark(q, 18, 63, 40)], [4.8, 's', 'ex_eat', 0.6]])],
      draw(g, q, u, b) {
        const R = Duel239, p = (u % 0.85) / 0.85, end = u > 4.15 && !q.bad, k = end ? R.sg(u, 4.15, 4.95) : R.sg(p, 0.35, 1), up = Math.sin(k * Math.PI), air = k > 0 && k < 1, L = R.bitsOf(q.r);
        R.stove(g, q); if (up > 0.08) R.burn(g, 63, 47, 20, up * (end ? 46 : 22), q.t);
        R.wok(g, up * 8, 1, q, air ? 7 : 20);
        if (end && up > 0.1) for (const s of [-1, 1]) R.burn(g, 63 + s * 14, 48, 5, up * 16, q.t + s);
        // 菜跟著鍋子的弧線甩出去，一塊一塊各自翻
        if (air) for (let i = 0, n = end ? 26 : 15; i < n; i++) { const h = BG43.hash(i, 2, 6), z = (k - i / n * 0.3) / 0.7; if (z <= 0 || z >= 1) continue; const s = Math.sin(z * Math.PI); R.bit(g, L[i % L.length], 77 - z * 26 + (h - 0.5) * 16 * s, 38 - up * 4 - s * (end ? 21 : 13) * (0.62 + h * 0.5), Math.floor(z * 6 + i)); }
        // 最後有一塊飛進自己嘴裡
        const v = end ? R.sg(u, 4.3, 4.8) : 0; if (v > 0 && v < 1) R.bit(g, L[0], 58 - v * 28, 15 + v * v * 32 - Math.sin(v * Math.PI) * 5, Math.floor(v * 7));
        const over = b < 0 ? null : (cell, X, Y) => { R.heap(g, q.r, X + 12, Y + 3, 9, 17, 5); for (const [x, y, n] of [[3, 9, 0], [21, 12, 1], [23, 22, 2]]) if (b > n * 0.3) R.bit(g, L[n % L.length], X + x, Y + y + (b > 0.8 ? (b * 9 + n * 3) % 8 : 0), n); };
        R.me(g, q, b >= 0 && b < 1.3 ? { l: [0, 9], r: [11, 9], eye: b < 0.8 ? 'wide' : 'shut', over } : v > 0.4 ? { y: 65 - up * 3, m: 'act', r: [12, 9], l: [1, 11], eye: v < 1 ? 'wide' : 'happy', mouth: v < 1 ? '#7a2a24' : R.chewing(u) } : up > 0.4 ? { y: 65 - up * 3, m: 'act', r: [12, 8], l: [1, 9], eye: b > 0 ? 'shut' : end ? 'happy' : '', over } : { r: [12, 10], l: [2, 12], eye: b > 0 ? 'shut' : '', over });
      },
    },
    飯麵: {
      hi: 3.3, say: '一條麵甩成兩條，兩條甩成四條，越甩越細！', bad: '麵沒甩開，反而把自己捆了起來。',
      ev: (q) => [[0.05, 's', 'inn_dough'], ...[0.7, 1.4, 2.1, 2.8, 3.5].map((t) => [t, 's', 'prop_cloth', 0.9]), ...(q.bad ? [[2.4, 's', 'st_boom', 0.4]] : [[4.2, 's', 'x_splash', 0.5], [4.45, 'f', () => Duel239.bits(q, 14, 63, 38, ['#bfe4f0', '#ffffff'], 46)], [4.62, 's', 'ex_drink', 0.5]])],
      draw(g, q, u, b) {
        const R = Duel239, hi = R.hi, C = ['#a87c38', '#d8b468', '#f6e6b4', '#fffbe0'], n = 1 << Math.min(4, Math.floor(u / 0.7)), sw = Math.cos(u * 4.5), f = Math.floor(q.t * 9) % 2, thr = u > 4.0 && !q.bad;
        // 一根麵：k 0～1 沿著 P 走，w 多粗
        const strand = (P, a, z, w, s) => { const m = hi ? 64 : 22; for (let i = 0; i <= m; i++) { const [x, y] = P(a + (z - a) * i / m); if (hi) { R.rr(g, x, y, 1, w + 0.5, w > 0.5 ? C[0] : C[1]); R.rr(g, x, y, 1, w, C[2]); if ((i + s * 5) % 17 < 11) R.rr(g, x, y, 1, 0.5, C[3]); } else R.rr(g, x, y, 1, w, (s + i) % 5 ? C[2] : C[1]); } };
        R.stove(g, q); R.pot(g, '#cfe8ee'); R.mist(g, 63, 33, q.t, 4);
        if (thr && u > 4.3) { for (let i = 0; i < 9; i++) strand((z) => [51 + i * 2.6 + z * 5, 34.6 + Math.sin(z * 6 + i * 2 + q.t * 4) * 0.8 - (i % 3) * 0.3], 0, 1, hi ? 0.5 : 1, i); R.crown(g, 63, 35, u - 4.3, 12, 15); }
        if (b >= 0 && b < 2) {   // 把自己捆起來
          R.me(g, q, { x: 17 + (f ? 1 : -1), l: [2, 12], r: [9, 12], eye: b < 1 ? 'wide' : 'shut', over: (cell, X, Y) => {
            for (const j of [0, 1, 4, 5, 6, 7, 8, 9]) { const y = Y + 8 + j * 2.6, w = j < 4 ? 11.5 : 9 + (j % 2); strand((z) => [X + 12 - w + z * w * 2, y + Math.sin(z * Math.PI) * 2.4 + Math.sin(z * 3 + j * 2) * 1.2], 0, 1, 1.5, j); } strand((z) => [X + 21 + Math.sin(z * 4 + q.t * 9) * 2.5, Y + 20 + z * 14], 0, 1, 1, 1); strand((z) => [X + 2 + Math.sin(z * 5 + q.t * 8) * 2, Y + 14 + z * 15], 0, 1, 1, 2); strand((z) => [X + 12 + z * 11, Y + 3 - Math.sin(z * Math.PI * 0.86) * 7], 0, 1, 1, 0); } }); return;
        }
        const hy = thr ? 8 : 9 + sw * 0.8, slurp = thr ? R.sg(u, 4.55, 4.92) : 0;
        R.me(g, q, { l: [0, hy], r: thr ? [12, slurp ? 10 : 9] : [11, hy], m: thr ? 'act' : 'idle', y: 65 - (sw < -0.6 ? 2 : 0), eye: thr ? (slurp && slurp < 1 ? 'shut' : 'happy') : '', mouth: slurp ? (slurp < 1 ? '#7a2a24' : R.chewing(u)) : null });
        const x0 = 18, x1 = 40, y0 = 29 + hy * 2 + 1;
        if (thr) {   // 整把麵甩進鍋裡，自己先吸一根
          const k = R.sg(u, 4.0, 4.5) * 1.75, a = Math.max(0, k - 0.75), z = Math.min(1, k); if (a < 1) for (let s = 0; s < 16; s++) strand((i) => [40 + 23 * i + Math.sin(i * Math.PI) * ((s % 4) - 1.5) * 1.6 + Math.sin(i * 7 - q.t * 16 + s * 0.3) * 1.6 * i, 47 - Math.sin(Math.min(1, i * 0.94 + 0.03) * Math.PI) * (27 - (s >> 2) * 3) - i * 11 + Math.sin(i * 9 + s + q.t * 18) * 1.1], a, z, hi ? 0.5 : 1, s);
          if (slurp > 0 && slurp < 1) strand((i) => [31 + (57 - 31) * i, 47 - i * 13 - Math.sin(i * Math.PI) * (9 - slurp * 6) + Math.sin(i * 9 - q.t * 40) * 1.6 * i], 0, 1 - slurp, hi ? 1.5 : 1, 1); return;
        }
        for (let s = 0; s < n; s++) { const sag = sw * (sw < 0 ? 17 : 24) * (0.34 + 0.66 * (n > 1 ? s / (n - 1) : 1)); strand((k) => { const w = Math.sin(k * Math.PI); return [x0 + (x1 - x0) * k + (k - 0.5) * w * 14, y0 + Math.pow(w, 0.7) * sag + Math.sin(k * 9 + q.t * 14 + s * 0.4) * 0.8]; }, 0, 1, hi ? [4, 3, 2, 1, 0.5][Math.log2(n)] : n > 4 ? 1 : 3 - Math.log2(n), s); }
        if (hi) for (let i = 0; i < 10; i++) { const k = (q.t * 1.1 + i / 10) % 1; g.globalAlpha = 0.8 * (1 - k); R.rr(g, 22 + (i * 7) % 18, y0 + sw * 18 + k * 12, 0.5, 0.5, '#ffffff'); g.globalAlpha = 1; }   // 抖下來的麵粉
      },
    },
    湯羹: {
      hi: 3.15, say: '湯一滾開，白煙捲成了一條龍！', bad: '火開得太大，湯整鍋撲了出來！',
      ev: (q) => [[0.05, 's', 'inn_soup'], [0.9, 's', 'st_stir', 0.8], [2, 's', 'st_stir', 0.8], ...(q.bad ? [[2.35, 's', 'inn_spill'], [2.4, 's', 'in_quenchbad', 0.6], [2.4, 'f', () => Forge217.smoke(q, 20, 63, 40, '#f0ece0')]] : [[3.3, 's', 'st_skyrip', 0.45], [3.3, 'f', () => Forge217.smoke(q, 12, 63, 38, '#ffffff')], [4.35, 's', 'ex_drink', 0.6]])],
      draw(g, q, u, b) {
        const R = Duel239, a = u * 5.2, lx = 63 + Math.cos(a) * 7, up = u > 3.2 && !q.bad, k = R.eo(R.sg(u, 3.2, 4.25)), lick = R.sg(u, 4.3, 4.45) * (1 - R.sg(u, 4.85, 4.95)), T = R.LOONG = R.LOONG || R.curve([[63, 41], [66, 35], [78, 33], [88, 28], [86, 19], [74, 16], [64, 22], [54, 28], [45, 25], [44, 17], [52, 14]], 12);
        // 湯勺：木柄、銅的勺子
        const ladle = (x0, y0, x1, y1) => { R.thin(g, x0, y0, x1, y1, '#4c2c14', 2); R.thin(g, x0, y0 - 0.5, x1, y1 - 0.5, '#c08c58', 1); };
        R.stove(g, q); R.pot(g, q.fc);
        if (b >= 0) {   // 整鍋撲出來
          const v = R.sg(b, 0, 0.4), H = BG43.hash;
          {
            const G = R.grid('沫', 76, 74), V = BG43.vnoise, p = ['#b8a884', '#dccfac', '#f2e8cc', '#fdf7e4', '#ffffff'].map(R.c32), t = q.t, len = (x) => v * (7 + V(x * 0.13, 3, 5) * 12 + Math.pow(V(x * 0.34, 9, 2), 2) * 30) * (b > 0.3 ? 1.5 : 1);
            for (let x = 4; x < 72; x++) { const L = Math.min(62, len(x)), e = (x - 38) / 34, top = 9 - Math.sqrt(1 - e * e) * 3; for (let y = 0; y < L; y++) { const n = V(x * 0.42, (y - t * 26) * 0.1, 6), z = L - y; G.put(x, top + y, p[z < 1.5 ? 0 : z < 4 ? (len(x - 1) > L ? 1 : 4) : n > 0.66 ? 4 : n > 0.4 ? 3 : n > 0.24 ? 2 : 1]); } }
            for (let i = 0; i < 34; i++) { const z = (t * 1.3 + H(i, 3, 5)) % 1, r = (1.6 + H(i, 4, 5) * 3.6) * (0.45 + z * 0.6), x = 6 + H(i, 7, 5) * 64, y = 9 - H(i, 5, 5) * 8 * v - z * 3; R.ball(G, x, y, r, r, p); if (r > 2) G.put(x - r * 0.4, y - r * 0.4, p[4]); if (z > 0.94) for (const [a, d] of [[-r - 1, -1], [r + 1, -1], [0, -r - 2]]) G.put(x + a, y + d, p[4]); }
            G.rim(R.c32('#8c7c58')); R.put(g, G.done(), 44, 30);
          }
        } else R.mist(g, 63, 32, q.t, up ? 2 : 4);
        if (up) R.dragon(g, (z) => { const i = Math.max(0, Math.min(1, z)) * (T.length - 1), n = Math.floor(i), A = T[n], B = T[Math.min(T.length - 1, n + 1)]; return [A[0] + (B[0] - A[0]) * (i - n), A[1] + (B[1] - A[1]) * (i - n) + 0]; }, k, q.t, k < 0.42 ? 1 : k < 0.88 ? -1 : 1, lick);
        R.me(g, q, b >= 0 ? { l: [0, 8], r: [11, 8 + Math.floor(q.t * 9) % 2], eye: 'wide', y: 65 - Math.abs(Math.sin(q.t * 10)) * 3 } : up ? { l: [0, 8], r: [12, 8], eye: k < 0.6 ? 'wide' : 'happy', y: 65 - R.hop(u, 3.2, 3.6) * 4, held: (cell, x, y, AX, AY) => { const X = AX + x * 2 + 1, Y = AY + y * 2; ladle(X, Y + 3, X + 3, Y - 8); R.disc(g, X + 3.5, Y - 9.5, 3, '#5c3010'); R.disc(g, X + 3.5, Y - 9.5, 2.4, '#d89048'); R.disc(g, X + 3, Y - 10, 1.2, '#f8c890'); } }
          : { m: Math.cos(a) > 0 ? 'act' : 'idle', r: [12, 9], held: (cell, x, y, AX, AY) => ladle(AX + x * 2 + 1, AY + y * 2, lx, 34) });
      },
    },
    悶: {
      hi: 2.95,
      ev: (q) => [[0.05, 's', 'inn_soup'], [1.3, 's', 'in_huff', 0.7], [2.1, 's', 'in_rattle', 0.7], ...(q.bad ? [[2.35, 's', 'in_huff', 1], [2.4, 'f', () => Forge217.smoke(q, 26, 52, 34, '#2e2a28')], [2.7, 's', 'st_sniff', 0.8]] : [[3.35, 's', 'reveal', 0.9], [3.35, 'f', () => Forge217.smoke(q, 14, 63, 30, '#ffffff')], [3.7, 'f', () => Forge217.smoke(q, 8, 63, 18, '#ffffff')], [4.02, 's', 'st_woodfish', 0.6]])],
      draw(g, q, u, b) {
        const R = Duel239, fly = q.bad ? R.eo(R.sg(b, 0, 0.3)) : R.sg(u, 3.3, 4.0), op = q.bad ? fly : R.eo(R.sg(u, 3.3, 3.75)), rat = op ? 0 : u > 1.9 ? Math.round(Math.sin(q.t * 34)) : 0, f = Math.floor(q.t * 7) % 2, black = b > 0.45, hat = !q.bad && fly >= 1;
        R.stove(g, q); if (op && b < 0) R.rays(g, q.t, 63, 32, 0.4 * op, 46, '#ffe49a'); R.pot(g, b >= 0 ? '#2a2420' : q.fc);
        if (op && b < 0) { R.heap(g, q.r, 63, 35, 10, 22, 8 + R.hop(u, 3.35, 3.8) * 5); R.pot(g, q.fc, 0, q.t, 1); }
        // 蓋子飛起來轉兩圈，好好的那次正好戴在自己頭上
        if (!op) { R.lid(g, 63, 34 + (rat > 0 ? -1 : 0)); if (u > 1.2) for (const s of [-1, 1]) R.mist(g, 63 + s * 17, 34, q.t + s, 2, 3); }
        else { if (q.bad) { const z = R.sg(b, 0.35, 0.8), n = R.sg(b, 0.8, 1.05); R.lid(g, 63 + op * 18 + z * 18, 34 - op * 20 + z * z * 34 - Math.sin(n * Math.PI) * 4, z > 0 && z < 1 ? 0.4 + 0.6 * Math.abs(Math.cos(z * 6)) : 1); } else if (!hat) R.lid(g, 63 - fly * 34, 34 - fly * 4 - Math.sin(fly * Math.PI) * 26, Math.max(0.2, Math.abs(Math.cos(fly * Math.PI * 2)))); R.mist(g, 63, 28, q.t, 5, 9, b >= 0 ? '#3a3634' : '#ffffff'); }
        R.me(g, q, b >= 0 ? { l: [0, 9], r: [11, 9], eye: 'wide', tint: black ? ['#1c1614', 0.7] : null } : hat ? { m: 'act', l: [0, 8], r: [12, 8], eye: u < 4.25 ? 'wide' : 'happy', y: 65 + (u < 4.12 ? 1 : 0), over: (cell, X, Y) => R.lid(g, X + 12, Y + 3 + (u < 4.12 ? 1 : 0)) } : op ? { m: 'act', l: [0, 8], r: [12, 8], eye: 'happy', y: 65 - R.hop(u, 3.3, 3.7) * 4 } : R.fanning(g, f));
        if (black) R.mist(g, 29, 27, q.t, 3, 3, '#6a6260');
      },
    },
    蒸燉: {
      hi: 3.0, say: '四層蒸籠一起頂開，白霧漫得滿堂都是！', bad: '蓋子彈了起來，正好敲在額頭上。',
      ev: (q) => [[0.05, 's', 'inn_steam'], [1.2, 's', 'in_huff', 0.7], [2.0, 's', 'in_rattle', 0.7], ...(q.bad ? [[2.35, 's', 'fly_up', 0.6], [2.7, 's', 'st_woodfish', 1]] : [[3.4, 's', 'inn_steam'], ...[3.4, 3.55, 3.7, 3.85].map((t) => [t, 's', 'st_woodfish', 0.5]), [3.4, 'f', () => Forge217.smoke(q, 10, 63, 22, '#ffffff')], [3.8, 'f', () => Forge217.smoke(q, 12, 63, 16, '#ffffff')]])],
      draw(g, q, u, b) {
        const R = Duel239, pop = q.bad ? 0 : R.hop(u, 3.35, 5.4) * (u < 4.2 ? 1 : 0.8), rat = u > 1.8 && u < 3.4 ? 1 : 0, f = Math.floor(q.t * 7) % 2, L = R.bitsOf(q.r), base = 39.5, top = base - 5.6 * 3, ly = top + 1.5 + pop * 3 - (rat ? Math.floor(q.t * 14) % 2 : 0);
        R.stove(g, q); if (b < 0 && pop > 0.1) R.cap(g, 63 + pop * 25, ly, 0.7 + 0.3 * Math.cos(u * 9)); R.wok(g, -3);
        // 一層一層頂開，裡面的料跟著跳
        for (let i = 0; i < 4; i++) {
          const w = pop > 0.1 ? Math.sin(u * 11 - i * 0.9) * 0.6 : 0, y = base - i * 5.6 - pop * (i + 1) * 3 - w, x = 49 + (rat ? Math.round(Math.sin(q.t * 34 + i * 2)) : 0);
          R.tier(g, x, y, pop > 0.1);
          if (pop > 0.1) { for (let j = 0; j < 5; j++) { const z = Math.abs(Math.sin(u * 8 + j * 1.3 + i)) * 3 * pop; R.bit(g, L[(j + i) % L.length], x + 4.5 + j * 4.7, y + 0.5 - z, j + Math.floor(u * 6)); } for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const z = (q.t * 2.4 + j / 4 + i * 0.3) % 1; g.globalAlpha = 0.7 * (1 - z); R.disc(g, x + 14 + s * (14 + z * 9), y + 0.5 - z * 2, 0.8 + z * 2.2, '#ffffff'); g.globalAlpha = 1; } }
        }
        if (b < 0 && pop <= 0.1) R.cap(g, 63, ly);
        R.mist(g, 63, 16, q.t, 2, 9);
        if (b >= 0) {
          const v = R.sg(b, 0, 0.36), w = R.sg(b, 0.36, 0.9);
          R.me(g, q, { l: v < 1 ? [2, 12] : [1, 9], r: v < 1 ? [9, 12] : [10, 8], eye: v < 1 ? 'wide' : 'x', m: v < 1 ? 'idle' : 'wind' });
          if (v < 1) R.cap(g, 63 - 34 * v, 16 - Math.sin(v * Math.PI) * 5 + 14 * v, 0.5 + 0.5 * Math.abs(Math.cos(v * 5))); else if (w < 1) R.cap(g, 29 - w * 16, 30 - Math.sin(w * Math.PI) * 12 + w * 34); else R.cap(g, 10, 65);
          if (v === 1) R.stars(g, 29, 25, q.t);
        } else R.me(g, q, pop > 0.1 ? { l: [0, 8], r: [11, 8], eye: 'happy', y: 65 - pop * 2 - Math.abs(Math.sin(u * 7)) * 1.5 } : R.fanning(g, f));
      },
    },
    燒烤: {
      hi: 3.5, say: '油一滴下去，火就竄得比人還高！', bad: '火一下子竄上來，整張臉都燻黑了。',
      ev: (q) => [[0.05, 's', 'inn_grill'], ...[0.9, 1.9, 2.9].map((t) => [t, 's', 'prop_wood', 0.7]), ...(q.bad ? [[2.35, 's', 'inn_burn'], [2.4, 'f', () => Forge217.smoke(q, 18, 40, 40, '#4a4442')]] : [[3.75, 's', 'st_drop', 0.8], [3.9, 's', 'ex_fire', 0.8], [3.95, 'f', () => Forge217.spark(q, 26, 63, 40)]])],
      draw(g, q, u, b) {
        const R = Duel239, p = u % 1, big = q.bad ? R.hop(b, 0, 0.7) : R.hop(u, 3.85, 4.95), burnt = b > 0.2;
        R.stove(g, q); R.grate(g, q.t); R.burn(g, 63, 44, 16, 6 + big * 32, q.t);
        if (!q.way.stick) { const top = R.MEAT[q.rid] === 'strip' ? 13 : 26; for (const x of [43, 82]) { R.rr(g, x, top, 1.5, 46 - top, '#5c616c'); R.rr(g, x, top, 0.5, 46 - top, '#c8ccd4'); R.rr(g, x - 0.5, top - 1, 2.5, 2, '#8c929c'); } R.roast(g, q.rid, 63, 27 - big * 1.5, (u + (big > 0.1 ? (u - 3.85) * 1.5 : 0)) * 3.4, burnt); }
        else for (let i = 0; i < 4; i++) { const d = R.sg(p, 0.72 + i * 0.05, 0.9 + i * 0.03); R.stick(g, q.rid, 51 + i * 8, 22.5 - Math.sin(d * Math.PI) * 6 - big * 4, Math.abs(Math.cos(d * Math.PI)), burnt); }
        // 前面再竄一層火；滴下來的油
        if (big > 0.1) for (const s of [-1, 0, 1]) R.burn(g, 63 + s * 13, 46, 5, big * (11 + (s ? 5 : 0)), q.t + s * 2);
        if (!q.bad) { const d = u > 3.5 && u < 3.86 ? (u - 3.5) / 0.36 : (u * 1.7) % 1; R.rr(g, 60, 33 + d * d * 10, 1, 1.5, '#ffe080'); R.rr(g, 60, 34 + d * d * 10, 1, 0.5, '#fffbe0'); if (u > 3.5 && u < 3.86) R.disc(g, 60.5, 34 + d * d * 10, 1.3, '#ffe080'); }
        if (b < 0 && p > 0.25 && p < 0.7 && !big) for (let i = 0; i < 22; i++) { const k = ((u * 2.4) + i / 9) % 1; R.rr(g, 42 + (i * 3.4) % 38, 16 + k * 20, 0.5 + (i % 2) * 0.5, 0.5, i % 2 ? '#ffd060' : i % 3 ? '#e05a34' : '#6ab04a'); }
        R.me(g, q, b >= 0 ? { l: [0, 9], r: [11, 9], eye: 'wide', tint: b > 0.25 ? ['#1c1614', 0.7] : null, y: 65 - (b < 0.5 ? 3 : 0) } : big > 0.15 ? { x: 17 - big * 2, l: [0, 8], r: [11, 9], eye: big > 0.8 ? 'wide' : 'happy' } : p > 0.25 && p < 0.7 ? { l: [2, 12], r: [11, 8 + Math.floor(q.t * 10) % 2] } : { m: 'act', r: [12, 9], l: [1, 11] });
        if (b > 0.25) R.mist(g, 29, 27, q.t, 3, 3, '#6a6260');
      },
    },
    點心: {
      hi: 2.35, say: '麵團往上一拋，落下來已經是一排包子！', bad: '麵團拋得太高，落下來蓋住了整張臉。',
      ev: (q) => [[0.05, 's', 'inn_dough'], ...[0.9, 1.7].map((t) => [t, 's', 'fly_up', 0.5]), ...(q.bad ? [[2.35, 's', 'fly_up', 0.6], [2.75, 's', 'st_boom', 0.5], [2.75, 'f', () => Duel239.bits(q, 14, 29, 36, ['#ffffff', '#f6e8c8'], 34)]] : (q.way.flat ? [2.6, 3.4, 4.25].map((t) => [t, 's', 'fly_up', 0.5]) : [2.62, 2.78, 2.94, 3.1].map((t) => [t, 's', 'drum', 0.35]).concat([[3.26, 's', 'st_woodfish', 0.5], [3.59, 's', 'drum', 0.5]])))],
      draw(g, q, u, b) {
        const R = Duel239, F = q.way.flat, f = Math.floor(q.t * 11) % 2, e = q.way.own ? q.fc : F ? '#f0cc84' : '#f8ecd0';
        R.stove(g, q); R.board(g);
        if (b >= 0) {
          const v = R.sg(b, 0, 0.42), on = v >= 1 && b < 2.1;
          R.me(g, q, { l: on ? [0, 9 + f] : [0, 8], r: on ? [11, 9 + (1 - f)] : [11, 8], x: 17 + (on ? (f ? 1 : -1) : 0), eye: v < 1 ? 'wide' : 'shut', skin: b >= 2.1 ? '#fffaf0' : null, over: on ? (cell, X, Y) => {
            // 整塊麵皮貼在臉上，看得出底下的眼睛鼻子嘴巴
            R.put(g, R.spr('糊臉' + (F ? 1 : 0), 60, 64, (G, k) => {
              const p = (F ? ['#7c4418', '#b87430', '#dca454', '#f0cc84', '#fce4ac'] : ['#98784c', '#ccb284', '#e8d6b0', '#f8efd8', '#ffffff']).map(k), V = BG43.vnoise;
              const dent = (x, y, a, c2, rx, ry) => { const m = Math.hypot((x - a) / rx, (y - c2) / ry); return m < 1 ? (y < c2 - ry * 0.2 ? -0.52 : -0.3) : m < 1.45 && y > c2 ? 0.16 : m < 1.35 ? -0.1 : 0; };
              for (let y = 0; y < 64; y++) for (let x = 0; x < 60; x++) { const u = (x - 29.5) / 26, top = 25 - Math.sqrt(Math.max(0, 1 - u * u)) * 23, h = 50 + Math.sin(x * 0.42) * 2 + (x > 40 && x < 47 ? 11 - Math.abs(x - 43.5) * 1.5 : 0) + (x > 11 && x < 18 ? 8 - Math.abs(x - 14.5) * 1.5 : 0); if (Math.abs(u) > 1 || y < top || y > h) continue; let l = 0.74 - u * 0.2 - (y - 14) * 0.006 + (V(x * 0.16, y * 0.05, 4) - 0.5) * 0.24; l += dent(x, y, 21, 34, 4, 3.4) + dent(x, y, 38, 34, 4, 3.4) + dent(x, y, 29.5, 43, 5, 3.6); if (Math.hypot(x - 29.5, y - 38) < 2.6) l += 0.24; if (y > h - 2.4) l -= 0.28; if (y > 30 && Math.abs(u) > 0.82) l -= 0.16; G.put(x, y, p[Math.max(0, Math.min(4, Math.floor(l * 5)))]); } G.rim(k('#6c4c2c'));
            }), X - 3, Y - 2.5 + (f ? 0.5 : 0)); } : null });
          if (v < 1) R.dough(g, 29, 10 + v * 26, 11, 4, q.t, F); return;
        }
        const toss = F || u < 2.45 ? (u % 0.85) / 0.85 : -1;
        if (toss >= 0) { const h = Math.sin(toss * Math.PI), w = F ? 12 : 7 + h * (3 + u * 2.2); R.me(g, q, { l: [0, 8], r: [11, 8], eye: '', y: 65 - (toss < 0.15 ? 2 : 0) }); if (F) for (let i = 0; i < 3; i++) R.snack(g, q.rid, e, 51 + i * 12, 43 - i * 0.5); R.dough(g, 29, 25 - h * (R.hi ? 10 : 24), w * (0.75 + 0.25 * Math.cos(q.t * 16)), 3.4 + Math.abs(Math.cos(q.t * 8)) * 2, q.t, F); return; }
        // 一個一個落在案板上，最後一個先在自己頭上彈了一下
        for (let i = 0; i < 5; i++) {
          const a = 2.45 + i * 0.16, last = i === 4, k = R.sg(u, a, a + 0.17), x = 48 + i * 7.6; if (k <= 0) continue;
          let X = 29 + (x - 29) * k, Y = 8 + (42 - 8) * k * k - Math.sin(k * Math.PI) * 6, s = k >= 1 ? Math.max(0, 1 - (u - a - 0.17) * 6) : 0;
          if (last) { const m = R.sg(u, a + 0.17, a + 0.5); X = k < 1 ? 29 : 29 + (x - 29) * m; Y = k < 1 ? 6 + 22 * k * k : m < 1 ? 28 + 14 * m - Math.sin(m * Math.PI) * 14 : 42; s = m >= 1 ? Math.max(0, 1 - (u - a - 0.5) * 6) : 0; }
          Y -= u > 4 ? Math.abs(Math.sin((u - 4) * 9 - i * 0.7)) * 2.5 * (u < 4.7 ? 1 : 0) : 0;
          R.snack(g, q.rid, e, X, Y + 1, s); if (s > 0.3) for (const z of [-1, 1]) R.rr(g, X + z * (5 + (1 - s) * 5), Y - (1 - s) * 2, 1, 0.5, '#ffffff');
        }
        if (u > 3.9) for (let i = 0; i < 3; i++) R.mist(g, 52 + i * 11, 34, q.t + i, 1, 2);
        R.me(g, q, u > 3.26 && u < 3.46 ? { l: [1, 11], r: [10, 11], eye: 'shut', y: 66 } : u > 3.46 ? { l: [0, 8], r: [11, 8], eye: 'happy', y: 65 - R.hop(u, 3.6, 3.95) * 4 } : { m: 'act', r: [12, 9 + f], l: [1, 8 + f], eye: 'wide' });
      },
    },
    甜品: {
      hi: 3.35, say: '糖絲在空中一繞，飛出一隻金色的蝴蝶！', bad: '糖絲黏在兩隻手上，越拉越黏。',
      ev: (q) => [[0.05, 's', 'inn_dough'], [0.7, 's', 'st_spark', 0.7], [2.2, 's', 'st_spark', 0.7], ...(q.bad ? [[2.4, 's', 'prop_cloth', 1]] : [[3.85, 's', 'appear', 0.7], [3.85, 'f', () => { for (let i = 0; i < 16; i++) q.parts.push({ k: 'b', c: i % 2 ? '#ffe078' : '#fff6d0', x: 64, y: 24, vx: Math.cos(i * 0.4) * 34, vy: Math.sin(i * 0.4) * 26, t: 0, d: 0.7, g: 20, s: 1 }); }]])],
      draw(g, q, u, b) {
        const R = Duel239, hi = R.hi, B = R.BFLY = R.BFLY || R.curve([[0, 2], [3, -6], [9, -13], [16, -15], [19, -9], [15, -2], [2, 1], [11, 3], [15, 8], [11, 14], [5, 11], [0, 3], [-5, 11], [-11, 14], [-15, 8], [-11, 3], [-2, 1], [-15, -2], [-19, -9], [-16, -15], [-9, -13], [-3, -6], [0, 1], [0, -5], [4, -13], [6, -14]], 9), N = B.length;
        R.stove(g, q); R.syrup(g, q.t); R.mist(g, 63, 36, q.t, 2, 3, '#fff0c8');
        if (b >= 0) {   // 兩隻手黏在一起，越拉越長
          const f = Math.floor(q.t * 8) % 2, l = [0, 9 + f], r = [11, 10 - f], n = hi ? 15 : 10;
          R.me(g, q, { l, r, eye: 'cross', x: 17 + (f ? 1 : 0), over: (cell, X, Y) => { for (const [a, c, d, e] of [[6, 7, 8, 21], [8, 21, 17, 19], [15, 5, 17, 19]]) { R.thin(g, X + a, Y + c, X + d, Y + e, '#a85c14', 1.5); R.thin(g, X + a, Y + c, X + d, Y + e, '#ffd868', 1); } for (const [a, c] of [[6, 7], [15, 5], [8, 21]]) { R.disc(g, X + a, Y + c, 1.6, '#d88420'); R.disc(g, X + a, Y + c, 1, '#ffe48c'); } } });
          for (let i = 0; i < n; i++) { const y0 = 29 + l[1] * 2 + (i % 3), y1 = 29 + r[1] * 2 + (i % 2) * 2, S = Math.sin(q.t * 8 + i) * 0.6; for (let x = 18; x <= 41; x += hi ? 0.5 : 1) { const k = (x - 18) / 23, y = y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * (4 + i * (hi ? 1.5 : 2.2) + S) * (i % 5 ? 1 : 0.16); if (hi) R.rr(g, x, y + 0.5, 0.5, 0.5, '#b0681c'); R.rr(g, x, y, hi ? 0.5 : 1, hi ? 0.5 : 1, (Math.floor(x * 2) + i * 7 + Math.floor(q.t * 30)) % 19 < 4 ? '#ffffff' : i % 3 ? '#ffc040' : '#fff0b0'); } if (hi && i % 3 === 0) { const k = (q.t * 0.7 + i * 0.13) % 1, y = (y0 + y1) / 2 + (4 + i * 1.5) * (i % 5 ? 1 : 0.16); R.rr(g, 29 + i * 0.4, y + k * k * 8, 1, 1.5, '#ffc040'); } }
          return;
        }
        // 畫好以後拍拍翅膀，飛過去停在自己鼻子上
        const k = R.sg(u, 0.5, 3.8), n = Math.floor(k * (N - 1)), w = R.sg(u, 4.1, 4.5), z = w * w * (3 - 2 * w), flap = u > 3.85 ? 0.62 + 0.38 * Math.abs(Math.cos((u - 3.85) * (w < 1 ? 10 : 4))) : 1, y0 = hi ? 24 : 16, cx = 64 - z * 34, ey = 31.5, cy = y0 + (ey - y0) * z - Math.sin(w * Math.PI) * 5, s = 0.88 * (1 - 0.6 * z); let P;
        if (u > 3.85) for (let i = 0; i < 10; i++) { const e = (u * 1.3 + i * 0.37) % 1, x = cx + Math.cos(i * 0.8) * (18 + e * 12) * s, y = cy + Math.sin(i * 0.8) * (14 + e * 10) * s, r = hi ? 0.5 : 1; R.rr(g, x - r, y, r * 3, r, '#fff0b0'); R.rr(g, x, y - r, r, r * 3, '#fff0b0'); }
        const a0 = () => { g.save(); try { g.translate(cx, cy); g.scale(s, s); g.translate(-64, -y0); P = R.bfly(g, B, n, 64, y0, flap, q.t); } finally { g.restore(); } };
        if (w <= 0) a0(); if (k < 1) { R.thin(g, 63, 39, P[0], P[1], '#9c5410', hi ? 1.5 : 1); R.thin(g, 63, 39, P[0], P[1], '#ffd878', 1); const r = hi ? 0.5 : 1; for (let i = -4; i <= 4; i++) { R.rr(g, P[0] + i * r, P[1], r, r, '#ffffff'); R.rr(g, P[0], P[1] + i * r, r, r, '#ffffff'); } }
        const a = k < 1 ? Math.atan2(P[1] - 51, P[0] - 34) : 0;
        R.me(g, q, k < 1 ? { m: 'act', l: [1, 11], r: [8 + Math.cos(a) * 4, 11 + Math.sin(a) * 4], held: (cell, x, y) => { cell(x + 1, y - 1, '#e8d8a8', 1, 1); cell(x + 2, y - 2, '#e8d8a8', 1, 1); } } : w < 1 ? { l: [0, 8], r: [11, 8], eye: w > 0.3 ? 'wide' : 'happy' } : { l: [1, 11], r: [10, 11], eye: 'cross' }); if (w > 0) a0();
      },
    },
    茶酒: {
      hi: 2.65, say: '一跳跳上板凳，茶水從高處拉成一條線，一滴也沒灑！', bad: '茶壺從頭頂滑下來，熱水全澆在自己腳上。',
      ev: (q) => [[0.05, 's', 'inn_tea'], [0.3, 's', 'st_pour', 0.8], [1.7, 's', 'st_pour', 0.8], ...(q.bad ? [[2.4, 's', 'inn_spill']] : [[3.12, 's', 'prop_wood', 0.7], [3.2, 's', 'st_pour', 0.9], [3.9, 's', 'prop_cup', 1]])],
      draw(g, q, u, b) {
        const R = Duel239, wine = q.way.say !== q.way.C.say, tea = wine ? '#f4ecd0' : '#e8b45c', T = 0.42, mix = (a, c, k) => a + (c - a) * k;
        // 壺在 (x,y)、往前傾 a；on 有沒有水流出來
        const pot = (x, y, a, on) => { const p = R.kettle(g, x, y, a, wine); if (on) R.pour(g, p[0], p[1], 64, 37, q.t, tea); return p; };
        R.stove(g, q); R.board(g); R.cup(g, 64, 46, tea, R.sg(u, 0.3, 3.8)); R.mist(g, 64, 34, q.t, 3, 3);
        if (b >= 0) {   // 壺從頭頂滑下來翻了個身，整壺倒在腳上，燙得一直跳
          const z = R.sg(b, 0, 0.26), j = z < 1 ? 0 : Math.abs(Math.sin(b * 11)) * 7; if (b > 0.3) { const w = R.sg(b, 0.3, 0.9) * 13; R.rr(g, 34 - w, 65, w * 2, 1, tea); R.rr(g, 34 - w * 0.7, 66, w * 1.4, 1, tea); if (b < 1.7) for (let i = 0; i < 12; i++) { const k = (q.t * 1.8 + i / 12) % 1; R.rr(g, 24 + (i * 7) % 24, 65 - Math.sin(k * Math.PI) * 4, 1, 1, i % 3 ? '#fff4c8' : tea); } }
          R.me(g, q, { y: 65 - j, l: z < 1 ? [0, 10] : [0, 8], r: z < 1 ? [11, 9] : [12, 7], eye: 'wide', mouth: '#7a2a24', walk: z < 1 ? 0 : 1 + Math.floor(b * 8) % 2 });
          const p = R.kettle(g, mix(28, 45, z), mix(26, 37 - j, z * z), mix(T, 2.62, z), wine); if (z === 1 && b < 1.7) R.pour(g, p[0], p[1], p[0] - 4, 65, q.t, tea); if (!wine && z === 1) R.mist(g, 34, 66, q.t, 2, 6); return;
        }
        // 先好好倒一次；再把壺頂在頭上倒；最後往上一拋，自己跳上板凳接住，舉得高高的倒
        if (u < 1.5) { const z = R.sg(u, 1.2, 1.5), a = T * R.sg(u, 0.05, 0.28) * (1 - R.sg(u, 1.1, 1.25)); R.me(g, q, { x: 14 + z * 3, r: [12, z > 0.5 ? 10 : 7], l: [1, 11] }); pot(mix(39.5, 28, z), mix(36.5, 27, z) - Math.sin(z * Math.PI) * 9, a, u > 0.28 && u < 1.12); return; }
        if (u < 2.66) { const w = Math.sin(u * 9), a = T * R.sg(u, 1.55, 1.7) * (q.bad ? 1 : 1 - R.sg(u, 2.45, 2.62)); R.me(g, q, { x: 17 + w * 0.6, l: [0, 10 + w * 0.7], r: [11, 10 - w * 0.7], eye: 'shut' }); pot(28 + w * 0.8, 26 + (T - a) * 2.4, a + w * 0.05, u > 1.7 && (q.bad || u < 2.48)); return; }
        const z = R.sg(u, 2.66, 3.15), k = R.sg(u, 3.15, 3.85), n = k > 0 && k < 1 ? Math.abs(Math.sin(k * Math.PI * 3)) : 0, a = z < 1 ? z * (Math.PI * 2 + T) : T * (1 - R.sg(u, 3.86, 4));
        R.stool(g, mix(-14, 26, R.eo(R.sg(u, 2.7, 2.98))), 55); R.me(g, q, { x: mix(17, 14, z), y: 65 - z * 10 - Math.sin(z * Math.PI) * (R.hi ? 6 : 10), spin: z < 1 ? Math.floor(z * 4) * 90 : 0, l: [1, 10], r: z < 0.8 ? [11, 9] : [12, 8.2 - n * 1.2], eye: u > 3.85 ? 'happy' : z < 1 ? 'shut' : '' });
        const p = pot(z < 1 ? mix(28, 40, z) + Math.sin(z * Math.PI) * 5 : 40, z < 1 ? mix(27, 28.6, z) - Math.sin(z * Math.PI) * (R.hi ? 9 : 18) : 28.6 - n * 2.6, a, k > 0 && k < 1); if (k === 1 && u < 4.05) R.rr(g, p[0], p[1] + 1 + (u - 3.85) * 70, 1, 2, tea);
        if (u > 3.9) { const m = R.sg(u, 3.9, 4.3); R.love(g, 64, 32 - m * 9, m, q.t); }
      },
    },
  },
  // 搧火：兩張圖輪流
  fanning(g, f) { return { m: f ? 'idle' : 'act', r: f ? [10, 10] : [11, 11], held: (cell, x, y, AX, AY) => { Duel239.palm(g, AX + x * 2 + 3, AY + y * 2 - (f ? 3 : 0), f ? -1.35 : -0.25); } }; },
  // 烤架：燒紅的炭、鐵網
  grate(g, t) {
    const R = Duel239, r = (x, y, w, h, c) => R.rr(g, x, y, w, h, c); R.put(g, R.spr('烤架', 84, 18, (G, c) => { const H = BG43.hash; for (let x = 4; x < 80; x++) for (let y = 4; y < 17; y++) G.put(x, y, c(y < 6 ? '#8c929c' : y === 16 ? '#1c1c20' : x < 7 || x > 76 ? '#3c3e46' : '#1c1412')); for (let i = 0; i < 30; i++) { const x = 9 + H(i, 1, 4) * 64, y = 8 + H(i, 2, 4) * 6; for (let a = -3; a <= 3; a++) for (let b = -2; b <= 2; b++) if (Math.abs(a) * 0.7 + Math.abs(b) < 2.8) G.put(x + a, y + b, c(b === -2 ? '#e8a878' : (a + b + i) % 4 === 0 ? '#ff7a30' : i % 3 ? '#3a2622' : '#a8301c')); } for (let x = 2; x < 82; x++) { G.put(x, 2, c('#e8ecf2')); G.put(x, 3, c('#8c929c')); if (x % 5 === 0) G.put(x, 4, c('#5c616c')); } }), 42, 39);
    for (let i = 0; i < 14; i++) { const k = 0.5 + 0.5 * Math.sin(t * 5 + i * 2.1); g.globalAlpha = k * 0.8; r(47 + (i * 9.3) % 31, 43 + (i * 5) % 3, 1.5, 1, i % 3 ? '#ff8c38' : '#ffd868'); } g.globalAlpha = 1;
  },
  // 頭上轉的星星
  stars(g, x, y, t) { const R = Duel239; for (let i = 0; i < 4; i++) { const a = t * 5 + i * Math.PI / 2, X = x + Math.cos(a) * 14, Y = y + Math.sin(a) * 3.5; if (Math.sin(a) < -0.7) continue; ['...x...', '...x...', 'xxwwwxx', '.xwwwx.', '..www..', '.xx.xx.', '.x...x.'].forEach((row, j) => { for (let n = 0; n < 7; n++) if (row[n] !== '.') R.rr(g, X - 1.75 + n * 0.5, Y - 1.75 + j * 0.5, 0.5, 0.5, row[n] === 'w' ? '#fff8c0' : '#ffc428'); }); } },
  // 熱氣變成一顆心
  love(g, x, y, k, t) { const R = Duel239, w = R.hi ? 0.5 : 1, s = (R.hi ? 5 : 4) * k; g.globalAlpha = 0.9; for (let j = -s; j <= s * 1.3; j += w) for (let i = -s * 1.2; i <= s * 1.2; i += w) { const a = i / s, b = -j / s + 0.25, q = a * a + b * b - 0.8; if (q * q * q - a * a * b * b * b < 0) R.rr(g, x + i + Math.sin(t * 5 + j) * 0.4, y + j, w, w, a < -0.2 && b > 0.35 ? '#ffffff' : b < -0.3 ? '#f0a8b8' : '#ffd4dc'); } g.globalAlpha = 1; },
  // ---------- 評審桌：主審放大四倍，其他人三倍 ----------
  // 我方的菜：掌勺的人站左邊、副審坐右邊；對手的菜左右對調。P：main 主審、chef 掌勺、side 副審的姿勢，dish { n 剩多少, x、y 挪幾點, hide }，back／front 多畫的東西，dark 後面多暗
  spot(S, q, x) { return q.me ? x : 192 - x; },
  table(g, S, q, P) {
    const R = Duel239, r = (x, y, w, h, c) => R.rr(g, x, y, w, h, c), n = S.sides.length, D = P.dish || {}, o = S.q.find((x) => x !== q);
    g.drawImage(R.near(), 0, 0); R.dim(g, P.dark || 0);
    if (P.back) P.back(g);
    R.who(g, q.id, q.look, Object.assign({ x: R.spot(S, q, 8), y: 97, k: 3, flip: !q.me, air: 1, t: S.t, l: [4, 12], r: [7, 12] }, P.chef));
    if (n < 2) R.who(g, o.id, o.look, Object.assign({ x: R.spot(S, q, 188), y: 97, k: 3, flip: q.me, air: 1, t: S.t, eye: S.t % 3.4 < 0.15 ? 'shut' : '' }, P.rival));
    S.sides.forEach((s, i) => R.who(g, null, s.look, Object.assign({ x: R.spot(S, q, [146, 188][i]), y: 95, k: 3, flip: q.me, air: 1, t: S.t + i }, P.side && P.side(s, i))));
    const m = P.main || {}; R.who(g, null, S.J.look, Object.assign({ x: 90 + (m.dx || 0), y: 101 + (m.dy || 0), k: 4, flip: !q.me, air: 1, t: S.t }, m));
    // 桌子
    g.drawImage(R.desk(20), 0, 82);
    S.sides.forEach((s, i) => { if (!(P.nob && P.nob(s, i))) R.bowl(g, R.spot(S, q, [146, 188][i]) + 18, 99 + (P.by || 0), q); });
    if (!D.hide) R.plate(g, q, 114 + (D.x || 0), 101 + (D.y || 0), 2, D.n == null ? 1 : D.n, q.kit === 'plate');
    if (!D.hide && !D.cold) for (const e of [-1, 1]) R.mist(g, 114 + (D.x || 0) + e * 17, 82 + (D.y || 0), S.t + e * 0.4, 2, 3);
    if (P.front) P.front(g);
  },
  // 副審面前的一碗：湯和茶酒是平的，其他的堆得尖尖的；旁邊橫著一雙筷子
  bowl(g, x, y, q) {
    const R = Duel239, c = q.fc, d = PX.shade(c, -0.35), l = PX.shade(c, 0.45), sip = q.way.sip; R.cup(g, x, y, c, 1); if (!sip) { for (const [a, b, w] of [[-5, -10, 11], [-4, -11, 9], [-3, -12, 6], [-1, -13, 3]]) R.rr(g, x + a, y + b, w, 1, c); for (const [a, b, k] of [[-3, -11, l], [-1, -12, l], [0, -13, l], [2, -11, d], [4, -10, d], [-1, -10, d], [1, -12, d], [-4, -10, l]]) R.rr(g, x + a, y + b, 1, 1, k); }
    if (sip !== 'cup') { R.thin(g, x + 7, y - 1, x + 17, y - 4, '#5a2a14', 1); R.thin(g, x + 7, y - 2, x + 17, y - 5, '#b8623a', 1); R.thin(g, x + 8, y + 1, x + 18, y - 2, '#5a2a14', 1); R.thin(g, x + 8, y, x + 18, y - 3, '#b8623a', 1); }
  },
  // 夾起來的一小口：這道菜的料，細圖的大小
  morsel(g, q, x, y, n = 0) { const R = Duel239, L = R.bitsOf(q.r), k = L[n % L.length]; R.hi = 1; g.save(); try { g.translate(x, y); g.scale(2, 2); if (k) R.bit(g, k, 0, 0, n); else { R.rr(g, -2, -1.5, 4, 3, q.fc); R.rr(g, -2, -1.5, 4, 0.5, PX.shade(q.fc, 0.4)); R.rr(g, -2, 1, 4, 0.5, PX.shade(q.fc, -0.35)); } } finally { g.restore(); R.hi = 0; } },
  // 倒過來的大湯碗，(x,y) 是碗口中間：喝的時候扣在臉上，喝完戴在頭上
  upturned(g, x, y) {
    g.drawImage(Duel239.spr('倒碗', 48, 27, (G, c) => {
      const p = ['#7c88a0', '#aab6ca', '#d4dce8', '#eef2f8', '#ffffff'].map(c), blue = c('#3458ac'), sky = c('#8cace0');
      for (let y = 0; y < 23; y++) { const w = Math.round(y < 3 ? 9 : 9 + 12.5 * Math.pow((y - 2) / 20, 0.55)); for (let x = -w; x <= w; x++) { const u = x / w, m = Math.abs(((x + 63) % 14) - 7) + Math.abs(y - 13); let l = u < -0.66 ? 3 : u < -0.34 ? 4 : u < 0.36 ? 3 : u < 0.7 ? 2 : 1; if (y < 4) l = Math.max(0, l - (y > 2 ? 2 : 1)); G.put(24 + x, 2 + y, y === 7 || y === 20 ? blue : y === 19 || y === 8 ? sky : y === 22 ? p[Math.max(1, l)] : m < 4 && m > 1 ? blue : m < 2 ? sky : p[l]); } } G.rim(c('#3c4660'));
    }), Math.round(x) - 24, Math.round(y) - 25);
  },
  // 盤子的背面：端起來舔的時候看得到的那一面
  underside(g, x, y) {
    g.drawImage(Duel239.spr('盤背', 50, 32, (G, c) => {
      const p = ['#8c8a94', '#b8b4b4', '#d8d4cc', '#f0ede6', '#ffffff'].map(c), blue = c('#3458ac'); for (let y = -14; y <= 14; y++) for (let x = -23; x <= 23; x++) { const d = Math.hypot(x / 23.4, y / 14.4), f = Math.hypot(x / 12, y / 7.4), n = -x * 0.6 - y; if (d > 1) continue; G.put(25 + x, 16 + y, p[d > 0.93 ? (n > 0 ? 4 : 1) : f > 0.86 && f < 1.1 ? (n > 0 ? 4 : 1) : f >= 1.1 && f < 1.24 ? (n > 0 ? 2 : 3) : f <= 0.86 ? 2 : d > 0.8 && n < -6 ? 2 : 3]); }
      ['bbbbb', 'b.b.b', 'bbbbb', 'b.b.b', 'bbbbb'].forEach((r, j) => { for (let i = 0; i < 5; i++) if (r[i] === 'b') G.put(23 + i, 14 + j, blue); }); G.rim(c('#3c3a48'));
    }), Math.round(x) - 25, Math.round(y) - 16);
  },
  // 手帕：k 是 0 攤開（捂嘴、擦嘴），1 是包成一小包打了結
  hanky(g, x, y, k = 0) {
    g.drawImage(Duel239.spr('手帕' + k, 36, 26, (G, c) => {
      const p = ['#9c9cb8', '#c4c4d8', '#e4e4f0', '#f8f8fc', '#ffffff'].map(c), hem = c('#5c88c8'), red = c('#d8485c');
      if (k) { Duel239.ball(G, 18, 17, 9, 6.4, p); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) for (let j = 0; j < 4 - i * 0.3; j++) G.put(18 + s * (1 + i), 10 - Math.round(i * 0.7) + j, i > 6 ? hem : p[s > 0 && j > 1 ? 1 : j ? 3 : 4]); for (let i = -2; i < 3; i++) { G.put(18 + i, 11, p[1]); G.put(18 + i, 12, p[i < 1 ? 3 : 2]); } for (const [a, b] of [[-4, 17], [-5, 18], [3, 16], [5, 18], [0, 19]]) G.put(18 + a, b, p[1]); }
      else { for (let i = -14; i <= 14; i++) { const w = Math.round(Math.sin(i * 0.8) * 1.4), f = Math.sin(i * 0.55 + 0.6); for (let j = 0; j < 17 + w; j++) { const e = Math.min(j, 16 + w - j, 14 - Math.abs(i)); G.put(18 + i, 4 + j, e === 1 && (i + j) % 3 ? hem : p[Math.max(0, Math.min(4, Math.round(3 + f * 1.3 - (j > 12 ? 0.7 : 0))))]); } } for (const [a, b] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) G.put(27 + a, 16 + b, red); G.put(27, 16, c('#ffe080')); }
      G.rim(c('#5c5c78'));
    }), Math.round(x) - 18, Math.round(y) - 13);
  },
  // 兩隻手把盤子圈起來：跟人物一樣用方塊拼，一格 4 點
  arms(g, look) {
    const c = look.clothS || PX.shade(look.cloth, -0.24), l = PX.shade(c, 0.2), d = PX.shade(c, -0.3), sk = look.skin || '#f6d3b3', out = PX.shade(c, -0.6), M = [['  cl  ', 13], ['  dcl ', 14], ['   dcl', 15], ['  dcl ', 16], ['sgccl ', 17]];
    for (const z of [0, 1]) for (const o of [1, 0]) M.forEach(([r, y]) => { for (let i = 0; i < 6; i++) { const k = r[i]; if (k === ' ') continue; const x = z ? 114 + 8 + i * 4 : 114 - 12 - i * 4, h = 29 + y * 4 - (y > 16 ? 1 : 0); if (o) Duel239.rr(g, x - 1, h - 1, 6, 6, k === 's' ? PX.shade(sk, -0.5) : out); else { Duel239.rr(g, x, h, 4, 4, k === 's' ? sk : k === 'g' ? '#e8b83c' : k === 'l' ? l : k === 'd' ? d : c); if (k === 's') Duel239.rr(g, x, h + 2, 4, 1, PX.shade(sk, -0.18)); if (k === 'g') Duel239.rr(g, x + (z ? 3 : 0), h, 1, 4, '#a87820'); } } });
  },
  // 桌上橫著的一雙筷子
  pair(g, x, y) { const R = Duel239; for (const [a, b] of [[0, 0], [1, 3]]) { R.thin(g, x + a, y + b + 1, x + a + 20, y + b - 2, '#4c2210', 1); R.thin(g, x + a, y + b, x + a + 20, y + b - 3, '#b05a30', 1); R.thin(g, x + a + 15, y + b - 2, x + a + 20, y + b - 3, '#e8b83c', 1); } },
  // 主審自己那一碗（比副審的大一號）；full 還有多滿
  bigbowl(g, x, y, c, full) { const R = Duel239; g.save(); try { g.translate(Math.round(x), Math.round(y)); g.scale(2, 2); R.hi = 1; if (full > 0) R.cup(g, 0, 0, c, full); else R.cup(g, 0, 0, '#c8d2de', 0.1); } finally { R.hi = 0; g.restore(); } },
  // 端在手上的茶杯；c 茶的顏色，沒有就是空的
  mug(g, x, y, c) { const r = (a, b, w, h, k) => Duel239.rr(g, x + a, y + b, w, h, k); r(-7, -4, 14, 1, '#ffffff'); r(-7, -3, 14, 4, '#f4f2ec'); r(-6, 1, 12, 2, '#e0dcd2'); r(-5, 3, 10, 1, '#c0bab0'); r(-3, 4, 6, 1, '#98928a'); r(6, -3, 1, 4, '#c8c2b8'); for (const a of [-5, -1, 3]) { r(a, -1, 3, 1, '#3a62b8'); r(a + 1, -2, 1, 3, '#3a62b8'); } if (c) { r(-6, -4, 12, 1, c); r(-4, -4, 4, 1, PX.shade(c, 0.5)); } },
  // 筷子：從手到 (x,y)；c 夾著的東西（菜的顏色，或整個 q）
  sticks(g, k, x, y, c) {
    return (cell, hx, hy, AX, AY) => {
      const R = Duel239, X = AX + hx * k + 1, Y = AY + hy * k + 1; if (c && c.r) R.morsel(g, c, x + 1, y); else if (c) { R.rr(g, x - 2, y - 2, 6, 4, c); R.rr(g, x - 2, y - 2, 6, 1, PX.shade(c, 0.35)); }
      for (const [a, b] of [[2, 1], [0, 0]]) { R.thin(g, X + a, Y + b + 1, x + a, y + 1, '#4c2210', 1); R.thin(g, X + a, Y + b, x + a, y, '#b05a30', 1); const s = 0.3; R.thin(g, X + a, Y + b, X + a + (x - X) * s, Y + b + (y - Y - b) * s, '#e8b83c', 1); }
    };
  },
  // 舀湯的瓷湯匙、喝茶酒的小杯子
  sip(g, q, x, y, c) {
    return (cell, hx, hy, AX, AY) => {
      const R = Duel239, X = AX + hx * 4 + 1, Y = AY + hy * 4 + 1, r = (a, b, w, h, k) => R.rr(g, x + a, y + b, w, h, k);
      if (q.way.sip === 'spoon') { for (const [o, k] of [[1, '#a8a498'], [0, '#fbf8f0']]) R.thin(g, X, Y + o, x + 4, y + o, k, 2); r(-5, -1, 11, 1, '#ffffff'); r(-5, 0, 11, 2, '#f4f0e4'); r(-4, 2, 9, 1, '#dcd6c8'); r(-2, 3, 5, 1, '#a8a498'); r(-6, -1, 1, 2, '#c8c2b4'); r(6, -1, 1, 2, '#c8c2b4'); r(1, 1, 3, 1, '#4a6cb8'); if (c) { r(-4, -2, 9, 2, c); r(-3, -2, 3, 1, PX.shade(c, 0.5)); } }
      else R.mug(g, x, y, c);
    };
  },
  chewing(t) { return Math.floor(t * 6.5) % 2 ? '#7a3a30' : null; },
  // 夾一口：0～0.4 伸手、0.4～0.7 送進嘴裡、之後嚼
  bite(g, S, q, u) {
    const k = Duel239.sg(u, 0.38, 0.62), c = u > 0.3 && u < 0.72 ? q.fc : null, sip = q.way.sip;
    if (u < 0.72) return { r: k < 0.5 ? [9, 14] : [9, 10], l: [2, 13], held: sip ? Duel239.sip(g, q, k < 0.5 ? 118 : 114, k < 0.5 ? 86 : 66, c) : Duel239.sticks(g, 4, k < 0.5 ? 115 : 113, k < 0.5 ? 90 : 66, c && q), mouth: k > 0.5 ? '#6a2a24' : null };
    return { r: [9, 12], l: [2, 13], mouth: sip ? null : Duel239.chewing(u), eye: 'shut' };
  },
  sweat(g, x, y, t) { const k = (t * 1.3) % 1; Duel239.rr(g, x, y + k * 7, 2, 3, '#9adcff'); Duel239.rr(g, x, y + k * 7 - 1, 1, 1, '#ffffff'); },
  heart(g, x, y, c = '#f0607c') { Cook228.art(g, x, y, ['xx.xx', 'xxxxx', 'xxxxx', '.xxx.', '..x..'], { x: c }, 1); },
  // 掀蓋、夾一口、停住
  taste(g, S, q, u) {
    const R = Duel239, up = R.eo(R.sg(u, 0.22, 0.6)), v = u - 0.75, ch = v > 0.72;
    R.table(g, S, q, {
      dark: 0.26 * R.sg(u, 1.3, 2),
      back: (g) => { if (up > 0) R.rays(g, S.t, 114, 88, 0.34 * up * (1 - R.sg(u, 1.4, 1.9)), 110, PX.shade((TIERS[q.r.tier] || TIERS[1]).color, 0.3)); },
      main: v > 0 ? R.bite(g, S, q, v) : { l: up > 0 && up < 0.9 ? [1, 9] : [2, 12], eye: up > 0.5 ? 'wide' : '' },
      side: () => (v > 0.2 ? { mouth: ch ? R.chewing(u + 0.3) : null, eye: ch ? 'shut' : '' } : {}),
      chef: { eye: ch ? 'wide' : '', y: 97 - (ch ? Math.floor(u * 9) % 2 : 0) },
      dish: { n: v > 0.3 ? 0.88 : 1 },
      front: (g) => { if (u < 0.75) R.dome(g, 114, 100 - up * 96, 2); Duel241.lid(g, S, q, u); if (ch) R.sweat(g, q.me ? 40 : 186, 46, S.t); },
    });
  },
  // ---------- 主審的反應 ----------
  // c 分數的等級（Duel.reactCls）、act 旁白（{J} 是評審的名字）、say 自己的一句（沒寫就從 SAYS 挑）、d 演幾秒、if 什麼時候才演得了、draw 回傳桌邊的姿勢（table 的 P）
  REACT: {
    slam: { c: 'r3', act: '{J}一巴掌拍在桌上，碗碟都跳了起來！', snd: [[0.28, 'in_slam', 1], [0.34, 'clatter', 0.8]], at: [[0.28, (S) => { S.shake = 5; }]],
      draw: (g, S, q, u) => { const R = Duel239, h = R.hop(u, 0.28, 0.72); return { main: u < 0.28 ? { l: [0, 8], r: [11, 8], eye: 'wide' } : { l: [1, 14], r: [10, 14], eye: u < 1 ? 'star' : 'happy', mouth: '#7a2a24', dy: -R.hop(u, 0.28, 0.5) * 4 }, dish: { n: 0.85, y: -h * 13 }, chef: { eye: 'happy', y: 97 - h * 9 }, side: () => ({ eye: 'wide', y: 95 - h * 6 }), by: -Math.round(h * 9), front: (g) => { for (const [x, k] of [[60, 8], [81, 12]]) R.cup(g, q.me ? x : 228 - x, 98 - Math.round(h * k), '#b8cc88', 1); } }; } },
    chew: { c: 'r3', if: (S, q) => !q.way.sip, act: '{J}閉著眼睛，菜早就吞下去了，嘴巴還在嚼。', snd: [[0.2, 'ex_eat', 0.8], [1.1, 'ex_eat', 0.7]],
      draw: (g, S, q, u) => ({ main: { eye: 'happy', mouth: Duel239.chewing(u), dy: -(Math.floor(u * 3) % 2), blush: 1 }, dish: { n: 0.8 }, side: () => ({ eye: 'side' }), chef: { eye: u > 1 ? 'happy' : 'wide' }, front: (g) => { for (let i = 0; i < 4; i++) { const k = (u * 0.5 + i / 4) % 1; Cook228.art(g, 82 + i * 19 + Math.sin(k * 6) * 4, 34 - k * 26, Cook228.MARK.n, { x: '#ffe49a' }, 1); } } }) },
    gulp: { c: 'r3', act: '{J}還沒說話，滿堂的客人先跟著吞了一口口水。', snd: [[0.35, 'bs_gulp', 1], [0.6, 'bs_gulp', 0.8], [0.9, 'bs_gulp', 0.7]], at: [[0.3, (S) => Duel239.cry(S, 40, 96, '咕嚕……', '', 1200)], [0.6, (S) => Duel239.cry(S, 190, 92, '咕嚕……', '', 1200)], [0.9, (S) => Duel239.cry(S, 112, 98, '咕嚕……', '', 1200)]],
      draw: (g, S, q, u) => ({ main: { eye: 'happy', mouth: Duel239.chewing(u), blush: 1 }, dish: { n: 0.8 }, front: (g) => { S.cheer = 0; Duel239.heads(g, S, -8 + Math.round(3 * Math.sin(Math.min(1, u % 0.9 / 0.5) * Math.PI))); } }) },
    lick: { c: 'r3', if: (S, q) => q.way.sip !== 'cup', act: '{J}把盤子端起來，連湯汁都舔得乾乾淨淨。', say: '盤子不用洗了。', snd: [[0.2, 'ex_slurp', 1], [0.9, 'ex_slurp', 0.9], [1.9, 'st_spark', 0.6]],
      draw: (g, S, q, u) => { const up = u < 1.8, dx = Math.round(Math.sin(u * 8)); return { main: up ? { l: [2, 9], r: [9, 9], eye: 'shut', over: (cell, X, Y) => { Duel239.underside(g, X + 24 + dx * 3, Y + 30); for (const x of [0, 11]) cell(x + dx * 0.75, 7, S.J.look.skin || '#f6d3b3', 1, 2); } } : { l: [1, 10], r: [10, 10], eye: 'happy', blush: 1 }, dish: { n: 0, hide: up, cold: 1 }, side: () => ({ eye: 'wide' }), chef: { eye: up ? 'wide' : 'happy' }, front: (g) => { if (!up) { const k = Duel239.hop(u, 1.8, 2.5); Duel239.rr(g, 119, 97 - k * 4, 1, 1 + k * 8, '#ffffff'); Duel239.rr(g, 119 - k * 4, 97, 1 + k * 8, 1, '#ffffff'); } } }; } },
    guard: { c: 'r3', if: (S, q) => S.sides.length > 0 && !q.way.sip, act: '{J}兩隻手把盤子圈起來，不讓旁邊的人伸筷子。', say: '這一盤是我的。', snd: [[0.55, 'st_woodfish', 0.8], [1.25, 'st_woodfish', 0.9]],
      draw: (g, S, q, u) => { const R = Duel239, k = u % 0.7, go = R.hop(k, 0, 0.6), s = q.me ? 1 : -1; return { main: { l: [4, 15], r: [8, 15], eye: 'side', dy: 2, flip: q.me ? k > 0.35 : k <= 0.35 }, dish: { n: 0.8 }, side: (x, i) => ({ r: [12, 12], l: [2, 13], eye: k > 0.45 ? 'wide' : '', held: i ? null : (cell, hx, hy, AX, AY) => { for (const o of [0, 3]) { const a = AX + hx * 3, b = AY + hy * 3 + 1 + o, x = a + 8 + go * 12, y = b + 5 + (k > 0.45 ? -8 : 0); R.thin(g, a, b + 1, x, y + 1, '#4c2210', 1); R.thin(g, a, b, x, y, '#b05a30', 1); } } }), chef: { eye: 'happy' }, front: (g) => { R.arms(g, S.J.look); if (k > 0.42 && k < 0.6) { const x = 114 + s * 30; for (const [a, b] of [[-4, -4], [4, -4], [0, -6]]) R.rr(g, x + a, 82 + b, 2, 2, '#fff0a0'); } } }; } },
    again: { c: 'r2', if: (S, q) => !q.way.sip, act: '{J}還沒開口，筷子就又伸了過去。', say: '再一口，我再確定一下。', snd: [[0.4, 'ex_eat', 0.7], [1.6, 'ex_eat', 0.7]], draw: (g, S, q, u) => ({ main: Duel239.bite(g, S, q, u % 1.25), dish: { n: 0.85 - Math.floor(u / 1.25) * 0.12 }, chef: { eye: u > 1.3 ? 'happy' : '' } }) },
    nod: { c: 'r2', act: '{J}「嗯」了一聲，過一會兒又「嗯」了一聲。', at: [[0.25, (S) => Duel239.cry(S, 114, 30, '嗯。', '', 900)], [1.2, (S) => Duel239.cry(S, 114, 30, '嗯！', '', 900)]], draw: (g, S, q, u) => { const h = Duel239.hop(u, 0.25, 0.6) + Duel239.hop(u, 1.2, 1.6) * 1.6; return { main: { eye: 'shut', dy: Math.round(h * 3), mouth: u < 0.2 ? '#7a3a30' : null }, dish: { n: 0.88 }, chef: { eye: u > 1.2 ? 'happy' : '' } }; } },
    sleeve: { c: 'r2', if: (S, q) => !q.way.sip, act: '{J}捲起袖子，又夾了好大一塊。', snd: [[0.3, 'prop_cloth', 1], [1.5, 'ex_eat', 0.9]], draw: (g, S, q, u) => ({ main: u < 0.9 ? { l: [8, 11 + Math.floor(u * 8) % 2], r: [10, 13] } : Duel239.bite(g, S, q, u - 0.9), dish: { n: u > 1.3 ? 0.55 : 0.88 }, front: (g) => { if (u > 1.2 && u < 1.62) [[-7, 1], [6, 2], [0, -4], [-1, 5]].forEach(([a, b], n) => Duel239.morsel(g, q, 114 + a, 66 + b, n)); } }) },
    think: { c: 'r2', if: (S, q) => !q.way.sip, act: '{J}放下筷子想了想，又把筷子拿起來。', snd: [[0.1, 'prop_wood', 0.7], [1.6, 'ex_eat', 0.8]], draw: (g, S, q, u) => ({ main: u < 1.2 ? { r: [6, 10], l: [4, 13], eye: 'shut' } : Duel239.bite(g, S, q, u - 1.2), dish: { n: u > 1.6 ? 0.75 : 0.88 }, front: (g) => { if (u < 1.2) Cook228.mark(g, 138, 22, '…'); } }) },
    swallow: { c: 'r1', if: (S, q) => !q.way.sip, act: '{J}嚼了兩下就吞下去了，臉上看不出喜不喜歡。', snd: [[0.1, 'ex_eat', 0.5], [0.7, 'bs_gulp', 0.7]], draw: (g, S, q, u) => ({ main: { mouth: u < 0.6 ? Duel239.chewing(u) : null }, dish: { n: 0.88 }, chef: { eye: 'wide' }, front: (g) => { if (u > 0.9) Cook228.mark(g, 138, 22, '…'); } }) },
    tea: { c: 'r1', if: (S, q) => q.way.sip !== 'cup', act: '{J}端起茶喝了一大口，把嘴裡的味道沖掉。', snd: [[0.35, 'ex_drink', 1]], draw: (g, S, q, u) => { const up = u > 0.3 && u < 1.5; return { main: { r: up ? [8, 9] : [10, 13], eye: up ? 'shut' : '', held: (cell, x, y, AX, AY) => Duel239.mug(g, AX + x * 4 - (up ? 6 : 2), AY + y * 4, u < 1.4 ? '#b8cc88' : '') }, dish: { n: 0.88 }, chef: { eye: 'side' } }; } },
    look: { c: 'r1', act: '{J}把盤子抬起來看底下，好像在找什麼東西。', say: '就這樣？後面沒有了？', snd: [[0.3, 'prop_cup', 0.8]], draw: (g, S, q, u) => { const h = Duel239.hop(u, 0.25, 2.2); return { main: { l: [4, 13 - Math.round(h * 3)], r: [8, 13 - Math.round(h * 3)], dy: Math.round(h * 5), eye: h > 0.4 ? 'wide' : '' }, dish: { n: 0.88, y: -Math.round(h * 26), cold: 1 }, chef: { eye: 'wide' }, front: (g) => { if (h > 0.5) Cook228.mark(g, 142, 18, '?'); } }; } },
    yawn: { c: 'r1', if: (S, q) => !q.way.sip, act: '{J}嚼到一半，打了一個大呵欠。', say: '嗯？喔，還行，還行。', snd: [[0.4, 'in_huff', 0.7]], draw: (g, S, q, u) => { const y = u > 0.4 && u < 1.6; return { main: { eye: y ? 'shut' : '', r: y ? [8, 10] : [9, 12], over: y ? (cell) => cell(4, 8, '#5a1c1c', 3, 2) : null, dy: -(y ? 2 : 0) }, dish: { n: 0.88 }, side: () => ({ eye: y ? 'side' : '' }), chef: { eye: 'wide' } }; } },
    down: { c: 'r0', if: (S, q) => !q.way.sip, act: '{J}皺起眉頭，把筷子放下了。', snd: [[0.35, 'prop_wood', 1]], draw: (g, S, q, u) => ({ main: { eye: 'shut', dx: (u > 0.6 && u < 1.6 ? Math.round(Math.sin(u * 16)) * 2 : 0), l: [2, 13], r: [9, 13] }, dish: { n: 0.9 }, chef: { eye: 'shut', m: 'wind', l: [2, 13], r: [9, 13] }, front: (g) => { if (u > 0.3) Duel239.pair(g, q.me ? 66 : 141, 98 - Math.round(Duel239.hop(u, 0.3, 0.45) * 3)); } }) },
    face: { c: 'r0', act: '{J}的臉青一陣白一陣，半天才吞下去。', say: '水……給我一杯水。', snd: [[0.2, 'bs_gulp', 0.8], [0.9, 'st_floorboom', 0.3], [1.5, 'bs_gulp', 0.9]], draw: (g, S, q, u) => ({ main: { skin: ['#a8c890', '#f4f0ec', '#c0a8d0', '#f4f0ec'][Math.floor(u * 4) % 4], eye: 'wide', mouth: Math.floor(u * 9) % 2 ? '#5a3040' : null, l: [4, 12], r: [7, 11], dx: (Math.floor(u * 16) % 2) }, dish: { n: 0.9 }, chef: { eye: 'wide' }, side: () => ({ eye: 'side' }), front: (g) => { Duel239.sweat(g, 137, 38, S.t); Duel239.sweat(g, 90, 42, S.t + 0.5); } }) },
    smoke: { c: 'r0', if: (S, q) => !q.way.sip, act: '{J}張開嘴想說話，嘴裡先飄出一縷黑煙。', say: '咳……咳咳！', snd: [[0.4, 'in_huff', 0.9], [1.2, 'in_huff', 0.6]], draw: (g, S, q, u) => ({ main: { eye: 'x', over: (cell) => cell(5, 9, '#3a1414', 2, 1) }, dish: { n: 0.9 }, chef: { eye: 'shut', m: 'wind', l: [2, 13], r: [9, 13] }, front: (g) => { if (u > 0.35) for (let i = 0; i < 6; i++) { const k = (u * 0.55 + i / 6) % 1; Duel239.cloudlet(g, 118 + k * 28 + Math.sin(i + u * 3) * 3, 66 - k * 46, 1.6 + k * 4.4, 0.85 * (1 - k), ['#8c8480', '#544c48', '#2e2826']); } } }) },
    cat: { c: 'r0', act: '{J}偷偷把盤子往地上放。貓過來聞了一下，走掉了。', say: '連貓都不吃……', snd: [[0.3, 'inn_plate', 0.7], [1.0, 'st_cat', 0.9]],
      draw: (g, S, q, u) => { const R = Duel239, k = R.eo(R.sg(u, 0, 0.5)), a = R.sg(u, 0.5, 1.1), z = R.sg(u, 1.9, 2.9), f = Math.floor(u * 9) % 2; return { main: { l: [2, 14], r: [9, 14], eye: 'side', dy: Math.round(R.hop(u, 0, 1) * 5) }, dish: { hide: 1 }, chef: { eye: u > 1.8 ? 'shut' : 'wide', m: u > 1.8 ? 'wind' : 'idle', l: [2, 13], r: [9, 13] }, side: () => ({ eye: 'side' }),
        front: (g) => { R.plate(g, q, 114 - k * 26, 101 + k * 25, 1.5, 0.9); if (u > 0.5) Cook228.cat(g, z > 0 ? 124 + z * 110 : 236 - a * 112, 126, z > 0 ? 1 : -1, (a < 1 || z > 0) && f ? 1 : 0); if (u > 1.25 && u < 1.95) Cook228.mark(g, 116, 92, '…'); } }; } },
    fold: { c: 'r0', if: (S, q) => !q.way.sip, act: '{J}掏出手帕，把嘴裡那一口包了起來。', snd: [[0.3, 'prop_cloth', 1]], draw: (g, S, q, u) => { const a = u > 0.3 && u < 1.4; return { main: { l: a ? [4, 10] : [3, 13], r: a ? [7, 10] : [8, 13], eye: a ? 'side' : 'shut', over: a ? (cell, X, Y) => { Duel239.hanky(g, X + 24, Y + 38 + Math.round(Math.sin(u * 14))); for (const x of [2, 9]) cell(x, 10, S.J.look.skin || '#f6d3b3'); } : null }, dish: { n: 0.9 }, chef: { eye: 'wide' }, front: (g) => { if (!a && u > 1) Duel239.hanky(g, q.me ? 74 : 154, 90 - Math.round(Duel239.hop(u, 1.4, 1.6) * 5), 1); } }; } },
    // 湯和茶酒專用
    bottoms: { c: 'r3', if: (S, q) => q.way.sip, act: '{J}仰起頭一口氣喝乾，把空碗倒過來給大家看。', say: '一滴都沒剩！', snd: [[0.2, 'ex_drink', 1], [0.8, 'bs_gulp', 0.9], [1.2, 'bs_gulp', 0.8], [1.65, 'prop_cup', 1]],
      draw: (g, S, q, u) => { const R = Duel239, up = u < 1.6, h = R.hop(u, 1.55, 1.85), z = R.sg(u, 2.35, 2.62), wet = u > 2.62 && u < 3.05; return { main: up ? { l: [1, 9], r: [10, 9], eye: 'shut', dy: -3 - Math.round(R.hop(u % 0.5, 0, 0.4) * 2), over: (cell, X, Y) => { R.upturned(g, X + 24, Y + 45); for (const x of [0, 11]) cell(x, 8, S.J.look.skin || '#f6d3b3', 1, 2); } } : { l: [0, 8], r: [11, 8], eye: wet ? 'cross' : 'happy', mouth: wet ? null : '#7a2a24', over: (cell, X, Y) => R.upturned(g, X + 24, Y + 8 - Math.round(h * 10)) }, dish: { hide: 1 }, chef: { eye: u > 1.6 ? 'happy' : 'wide' }, side: () => ({ eye: u > 1.6 ? 'wide' : 'side' }), front: (g) => { if (z > 0 && z < 1) { const y = 38 + z * z * 24; R.rr(g, 113, y, 2, 3, q.fc); R.rr(g, 113, y - 1, 1, 1, PX.shade(q.fc, 0.5)); } if (wet) for (const s of [-1, 1]) R.rr(g, 113 + s * (3 + (u - 2.62) * 26), 62 - R.hop(u, 2.62, 3.05) * 7, 2, 2, q.fc); } }; } },
    refill: { c: 'r2', if: (S, q) => q.way.sip, act: '{J}把碗推了出去，要人再添半碗。', say: '再添一點，我再確定一下。', snd: [[0.3, 'inn_plate', 0.7], [1.2, 'st_pour', 0.8]], draw: (g, S, q, u) => { const s = q.me ? -1 : 1, k = Duel239.eo(Duel239.sg(u, 0.3, 0.8)) * (1 - Duel239.eo(Duel239.sg(u, 1.7, 2.2))); const R = Duel239, X = (v) => (q.me ? v : 228 - v), ld = R.eo(R.sg(u, 0.75, 1.05)) * (1 - R.eo(R.sg(u, 1.6, 1.9))), full = R.sg(u, 1.12, 1.6), bx = 114 + s * (27 + k * 23); return { main: { l: s < 0 ? [1, 13] : [4, 14], r: s < 0 ? [8, 14] : [11, 13], eye: k > 0.4 ? 'side' : '' }, dish: { x: -s * 13, n: 0.88 }, chef: { eye: 'happy', r: ld > 0.2 ? [11, 11] : [7, 12] }, front: (g) => {
      R.bigbowl(g, bx, 101, q.fc, full); if (ld > 0) { const x = X(34 + ld * 26), y = 80 - ld * 4, d = q.me ? 1 : -1; R.thin(g, X(42), 82, x, y - 1, '#5c3a20', 1); R.thin(g, X(42), 80, x, y - 3, '#c08c58', 2); for (let i = 0; i < 11; i++) { const h = Math.sqrt(1 - ((i - 5) / 5.6) ** 2) * 5; R.rr(g, x + d * i, y - 2, 1, h + 1, i < 3 ? '#b88450' : i < 8 ? '#94602f' : '#6c4420'); R.rr(g, x + d * i, y - 2, 1, 1, full < 1 ? q.fc : '#d8a870'); } if (full > 0 && full < 1) { R.rr(g, x + d * 11, y - 1, 2, 98 - 13 - y, q.fc); R.rr(g, x + d * 11, y - 1, 1, 98 - 13 - y, PX.shade(q.fc, 0.5)); } }
    } }; } },
    swirl: { c: 'r2', if: (S, q) => q.way.sip, act: '{J}含在嘴裡轉了一圈，才慢慢吞下去。', snd: [[1.6, 'bs_gulp', 0.9]], draw: (g, S, q, u) => ({ main: u < 1.6 ? { eye: 'shut', dx: Math.round(Math.sin(u * 9) * 2), blush: 1 } : { eye: '', dy: Math.round(Duel239.hop(u, 1.6, 2) * 4) }, dish: { n: 0.8 }, side: () => ({ eye: 'side' }) }) },
    aside: { c: 'r1', if: (S, q) => q.way.sip, act: '{J}喝了一口，默默把碗推遠了一點。', snd: [[0.6, 'inn_plate', 0.6]], draw: (g, S, q, u) => { const s = q.me ? 1 : -1, k = Duel239.eo(Duel239.sg(u, 0.5, 1.1)); return { main: { l: [2, 13], r: s > 0 ? [10, 14] : [8, 13], eye: k > 0.3 ? 'side' : '' }, dish: { x: s * k * 20, n: 0.88 }, chef: { eye: 'wide' }, front: (g) => { if (u > 1.2) Cook228.mark(g, 138, 22, '…'); } }; } },
    spit: { c: 'r0', if: (S, q) => q.way.sip, act: '{J}轉過頭去，把嘴裡那一口全噴了出來。', say: '抱歉，它自己跑出來的。', snd: [[0.35, 'x_splash', 0.8], [0.4, 'in_huff', 0.9]], draw: (g, S, q, u) => { const s = q.me ? 1 : -1, go = u > 0.35 && u < 1.1; return { main: u < 1.2 ? { flip: s < 0, dx: s * (go ? 4 : 0), l: [2, 13], r: [9, 13], eye: go ? 'x' : 'wide', mouth: '#5a1c1c' } : { eye: 'shut', l: [4, 10], r: [7, 13], over: (cell, X, Y) => { Duel239.hanky(g, X + 24 + Math.round(Math.sin(u * 11) * 3), Y + 37); cell(5 + Math.sin(u * 11) * 0.7, 10, S.J.look.skin || '#f6d3b3', 2, 1); } }, dish: { n: 0.88 }, chef: { eye: 'shut', m: 'wind', l: [2, 13], r: [9, 13] }, side: () => ({ eye: 'wide', l: [2, 9], r: [9, 9] }), front: (g) => { for (let i = 0; i < 26; i++) { const k = (u - 0.35 - (i % 7) * 0.03) / 0.7; if (k > 0 && k < 1) { const a = -0.5 + (i * 0.37) % 1; Duel239.rr(g, 114 + s * (18 + k * (38 + (i * 13) % 50)), 62 + a * k * 40 + k * k * 34, i % 3 ? 2 : 3, 2, i % 4 ? q.fc : '#ffffff'); } } } }; } },
    // 犯了忌口、還沒熟：優先演
    taboo: { c: 'x', act: '{J}一看清楚盤子裡是什麼，連人帶椅子往後退了半步。', snd: [[0.2, 'clatter', 0.8]], at: [[0.2, (S) => { S.shake = 2; }]], draw: (g, S, q, u) => { const k = Duel239.eo(Duel239.sg(u, 0.15, 0.4)), s = q.me ? 1 : -1; return { main: { dx: s * k * 16, dy: -k * 4, l: [0, 9], r: [12, 10], eye: u < 1.2 ? 'wide' : 'shut' }, dish: { n: 0.95, x: -s * k * 16 }, chef: { eye: 'wide' }, side: () => ({ eye: 'side' }), front: (g) => { if (u > 0.2 && u < 1.6) Cook228.mark(g, 134 + s * 14, 14, '!'); } }; } },
    raw: { c: 'b', if: (S, q) => !q.way.sip, act: '{J}咬到一塊沒熟的，整張臉都皺了起來。', snd: [[0.15, 'st_floorboom', 0.5], [0.2, 'prop_wood', 1]], at: [[0.15, (S) => { S.shake = 2; Duel239.cry(S, 114, 30, '喀！', '', 900); }]], draw: (g, S, q, u) => ({ main: { eye: 'cross', skin: u > 0.3 ? '#e8d890' : null, mouth: '#5a3040', dx: (u < 1.6 ? Math.floor(u * 18) % 2 : 0), l: [3, 10], r: [8, 10] }, dish: { n: 0.92 }, chef: { eye: 'wide', l: [0, 9], r: [11, 9] }, side: () => ({ eye: 'wide' }) }) },
  },
  SAYS: {
    r4: ['這、這是……！小時候家裡灶上就是這個味道！', '天上人間，找不到比這更好吃的了！', '別收盤子！誰都不准收！', '我……我還能再吃一盤嗎？', '我這輩子的舌頭，原來都白長了。', '誰都別動，讓我把這個味道記住。'],
    r3: ['妙啊！這一道有功夫！', '香得我差點把舌頭吞下去。', '飯呢？快給我添一碗飯！', '好吃！剛才是誰說這家店不行的？'],
    r2: ['不錯，有幾分功夫。', '中規中矩，挑不出大毛病。', '嗯，吃得出來有用心。', '再練一練，就很像樣了。'],
    r1: ['普普通通吧。', '嗯……還行。', '說不上哪裡不好，也說不上哪裡好。', '肚子餓的時候，應該會好吃一點。'],
    r0: ['這……下一道吧。', '可惜了這些好食材。', '做菜的人……盡力了吧。', '我先歇一會兒。'],
  },
  // 吃到最好吃的（r4）：先在桌邊愣住，再看見幻覺
  PRE: {
    stand: { act: '{J}的屁股都離開椅子了，眼睛還死盯著盤子！', snd: [[0.12, 'appear', 0.6], [0.5, 'clatter', 0.6]], draw: (g, S, q, u) => ({ main: { dy: -Duel239.eo(Duel239.sg(u, 0.1, 0.35)) * 15, l: [1, 14], r: [10, 14], eye: 'wide' }, dish: { n: 0.85 }, chef: { eye: 'wide' }, side: () => ({ eye: 'wide' }) }) },
    snap: { if: (S, q) => !q.way.sip, act: '{J}手裡的筷子「啪」的一聲，斷成兩截！', snd: [[0.25, 'prop_wood', 1], [0.25, 'st_boom', 0.4]], at: [[0.25, (S) => { S.shake = 3; }]], draw: (g, S, q, u) => ({ main: { r: [11, 9], l: [2, 13], eye: u < 0.25 ? '' : 'wide', held: u < 0.25 ? Duel239.sticks(g, 4, 118, 62) : (cell, x, y, AX, AY) => { for (const o of [0, 3]) { const a = AX + x * 4 + o, b = AY + y * 4; Duel239.rr(g, a, b - 8, 1, 9, '#b05a30'); Duel239.rr(g, a + 1, b - 7, 1, 8, '#4c2210'); Duel239.rr(g, a, b - 9 - (o ? 1 : 0), 1, 2, '#f0d8a8'); } } }, dish: { n: 0.85 }, chef: { eye: 'wide' }, front: (g) => { if (u > 0.25) { const k = u - 0.25; for (const [a, b] of [[1, 0], [1.5, 6]]) { const x = 132 + k * 60 * a, y = 60 - k * 70 + k * k * 130 + b; const c = Math.cos(k * 20 + a), d = Math.sin(k * 20 + a); Duel239.thin(g, x, y + 1, x + c * 12, y + d * 12 + 1, '#4c2210', 1); Duel239.thin(g, x, y, x + c * 12, y + d * 12, '#b05a30', 1); Duel239.rr(g, x, y, 2, 2, '#f0d8a8'); } } } }) },
    cry: { act: '{J}低著頭不說話，拿袖子去揉眼睛，還說是被灶煙熏的。', snd: [[0.2, 'st_sniff', 1], [0.8, 'st_sob', 0.6]], draw: (g, S, q, u) => ({ main: { eye: 'tear', l: u % 0.7 < 0.35 ? [4, 9] : [2, 11], r: [9, 13], dy: (Math.floor(u * 7) % 2) }, dish: { n: 0.85 }, chef: { eye: 'wide' }, side: () => ({ eye: 'side' }) }) },
    jump: { act: '才一口，{J}整個人就從椅子上彈了起來！', snd: [[0.12, 'fly_up', 0.8], [0.85, 'st_floorboom', 0.6]], at: [[0.85, (S) => { S.shake = 4; }]], draw: (g, S, q, u) => { const h = Duel239.hop(u, 0.1, 0.85); return { main: { dy: -h * 58, spin: h > 0 ? Math.round(Duel239.sg(u, 0.1, 0.85) * 4) * 90 : 0, l: [0, 8], r: [11, 8], eye: 'star' }, dish: { n: 0.85 }, chef: { eye: 'wide' }, side: () => ({ eye: 'wide' }) }; } },
  },
  // 幻覺：照菜的味道挑（先挑題目想吃的那一味），同一場不重複；五星以上還會飄起來
  boss(g, S, p) { Duel239.who(g, null, S.J.look, Object.assign({ k: 3, air: 1, t: S.t }, p)); },
  DREAM: {
    清: { act: '{J}閉上眼睛，兩隻腳像是泡進了竹林裡的溪水。', snd: [[0, 'x_tide', 0.6], [1.2, 'x_whistle', 0.4]],
      bg: () => Duel239.back('bg清', 228, 128, (g, r, P) => {   // 一層一層的竹林，遠的淡、近的深
        P.ditherGrad(g, 0, 100, ['#f6fce4', '#e2f4cc', '#c4e4b8', '#a4d4ac']); P.ditherGlow(g, 60, 16, 70, '#fffde0', 0.8);
        const R = Duel239, hang = (n, y0, c, len) => { const pal = [-0.42, -0.2, 0, 0.2, 0.46].map((k) => P.shade(c, k)); for (let i = 0; i < n; i++) R.fronds(g, r() * 240 - 6, y0 + r() * 16, 5, len, pal, i * 7 + n); };
        for (let i = 0; i < 18; i++) R.cane(g, 2 + i * 13 + r() * 8, 0, 97, 2, '#b4d8a4', i + 1, 1); hang(22, -4, '#b8dca4', 10); P.mistBand(g, 34, 100, '#e8f6d8', 0.8);
        for (let i = 0; i < 10; i++) R.cane(g, 6 + i * 24 + r() * 11, 0, 98, 4, '#84bc6c', i + 40, 2); hang(16, -8, '#8cc470', 13); P.mistBand(g, 60, 100, '#d8f0cc', 0.55);
        for (const [i, x] of [1, 27, 176, 203, 221].entries()) R.cane(g, x, 0, 99, 7, '#4a9a48', i + 80, 3); hang(13, -12, '#58a84c', 16);
        for (let k = 0; k < 4; k++) for (let y = 0; y < 92; y++) { const x = 30 + k * 34 + y * 0.62; g.globalAlpha = 0.2 * (1 - y / 100); Duel239.rr(g, x, y, 9 + k * 3, 1, '#fffff0'); } g.globalAlpha = 1;
        for (let i = 0; i < 16; i++) P.rock(g, i * 16 + r() * 8, 97, 10 + r() * 14, 5 + r() * 6, i % 3 ? '#8c9c8c' : '#a4b09c');
      }),
      brook: () => Duel239.back('brook', 228, 40, (g, r, P) => {   // 看得到底的溪水
        P.ditherGrad(g, 0, 40, ['#a4e0dc', '#74c8cc', '#4ca4b4', '#38889c']);
        for (let i = 0; i < 90; i++) { const x = r() * 228, y = 6 + r() * 36, a = 1 + r() * 3.5 * (y / 40), c = r(); g.globalAlpha = 0.4; for (let j = -a; j <= a; j++) { const w = Math.sqrt(1 - (j / (a + 0.5)) ** 2) * a * 1.8; Duel239.rr(g, x - w, y + j * 0.6, w * 2, 1, j < 0 ? (c < 0.5 ? '#c8e8d8' : '#8cc4c0') : (c < 0.5 ? '#6ca8a8' : '#3c7c88')); } } g.globalAlpha = 1;
      }),
      panda: (f) => Duel239.spr('panda' + f, 52, 58, (G, c) => {   // 一起泡腳的食鐵獸，頭上頂著一塊布巾
        const R = Duel239, w = ['#8c949c', '#b8bec4', '#dcdfdf', '#f4f4ee', '#ffffff'].map(c), b = ['#101018', '#1c1c26', '#2c2c3a', '#44445a'].map(c), E = c('#15151d'), gn = ['#2c6a2c', '#4c9a3c', '#84c858', '#c0ec88'].map(c);
        R.ball(G, 26, 45, 21, 16, w); R.ball(G, 26, 31, 20, 7, b, { k: -0.1 }); R.ball(G, 8, 40, 6, 11, b, { a: 0.25 });
        R.ball(G, 9, 9, 5.5, 5.5, b); R.ball(G, 43, 9, 5.5, 5.5, b); R.ball(G, 26, 20, 20, 15 + f * 0.4, w, { k: 0.05 }); R.ball(G, 17, 20, 5, 6.2, b, { a: 0.5 }); R.ball(G, 35, 20, 5, 6.2, b, { a: -0.5 });
        for (const x of [17, 35]) { for (const [a, e] of [[-3, 1], [-2, 0], [-1, -1], [0, -1], [1, -1], [2, 0], [3, 1]]) G.put(x + a, 20 + e, w[4]); } R.ball(G, 26, 25, 3, 2, b); G.put(25, 24, w[1]);
        for (const [x, y] of [[26, 27], [25, 29], [24, 30], [23, 30], [22, 29], [27, 29], [28, 30], [29, 30], [30, 29], [26, 28]]) G.put(x, y + f, E); for (const x of [11, 12, 13, 39, 40, 41]) for (const y of [26, 27]) G.put(x, y, c('#f8a8a0'));
        for (let i = 0; i < 26 - f * 3; i++) { const x = 25 + i, y = 31 + f - i * 0.42; for (let j = 0; j < 4; j++) G.put(x, y + j, gn[(i % 9 === 8 ? 0 : [3, 2, 1, 0][j])]); } for (const [x, y, d] of [[44, 20, 1], [47, 24, 1], [41, 19, -1]]) for (let i = 0; i < 7; i++) { G.put(x + i * d * 0.8, y - i * 0.9, gn[2]); G.put(x + i * d * 0.8 + 1, y - i * 0.9 + 1, gn[1]); }
        R.ball(G, 39, 35, 6, 7, b, { a: -0.6, k: 0.06 }); for (let x = 17; x < 36; x++) for (let y = 2; y < 8; y++) if (!(y === 2 && (x < 19 || x > 33))) G.put(x, y, c(y === 2 ? '#ffffff' : y === 5 && x % 3 ? '#5c98c8' : y === 7 ? '#a8c0d0' : x > 32 ? '#c0d4e0' : '#e8f2f8'));
        G.rim(E);
      }),
      LEAF: [['.aa...', 'aabb..', '..bbb.'], ['..ab..', '.aabb.', '.abb..'], ['...aa.', '.aabb.', 'bbb...'], ['.aaab.', '..bb..', '......']],
      draw(g, S, q, u) {
        const R = Duel239, me = R.DREAM.清, r = (x, y, w, h, c) => R.rr(g, x, y, w, h, c), W = 96; g.drawImage(me.bg(), 0, 0); g.drawImage(me.brook(), 0, W - 4);
        const rk = R.back('rock清', 110, 34, (g, r, P) => { P.rock(g, 55, 33, 96, 27, '#8f9a98'); for (let x = 12; x < 98; x++) { const h = P.vnoise(x * 0.3, 1, 4) * 6 - 1; if (h > 0) for (let y = 0; y < 34; y++) { const d = g.getImageData(x, y, 1, 1).data; if (d[3] > 200) { Duel239.rr(g, x, y, 1, h, x % 3 ? '#6ca850' : '#98cc68'); break; } } } }); g.drawImage(rk, 38, 79);
        R.boss(g, S, { x: 74, y: 113, l: [1, 13], r: [10, 13], eye: 'happy', blush: 1 }); g.drawImage(me.panda(Math.floor(u * 5) % 2), 138, 62 + Math.round(Math.sin(u * 1.8)));
        // 蓋在腳上的水：半透明的一層，加上水紋和一圈圈的漣漪
        g.globalAlpha = 0.62; g.drawImage(me.brook(), 0, 8, 228, 32, 0, 105, 228, 23); g.globalAlpha = 1; for (const [x, w] of [[92, 26], [164, 30]]) for (let i = 0; i < 3; i++) { const k = (u * 0.5 + i / 3) % 1, a = w * (0.7 + k * 0.9), b = 2 + k * 6; g.globalAlpha = 0.8 * (1 - k); for (let z = 0; z < 60; z++) { const n = z / 60 * Math.PI * 2; if ((z + i * 7) % 9 < 6) r(x + Math.cos(n) * a, 107 + Math.sin(n) * b, 2, 1, '#e8fcf8'); } } g.globalAlpha = 1;
        for (let i = 0; i < 4; i++) { const a = u * 0.8 + i * 1.6, x = 112 + Math.cos(a) * (70 + i * 10), y = 118 + Math.sin(a) * 6; R.minnow(g, x, y, Math.sin(a) > 0 ? -1 : 1, u + i, i); }
        for (let i = 0; i < 24; i++) { const x = ((i * 53 + u * (16 + (i % 4) * 7)) % 260) - 16, y = 98 + (i * 7) % 29, w = 5 + (i % 4) * 3 + (y - 98) * 0.25; r(x, y, w, 1, i % 3 ? '#b8f0ec' : '#ffffff'); if (i % 4 === 0) r(x + 3, y + 1, w - 5, 1, '#80ccd0'); }
        for (let i = 0; i < 9; i++) { const k = (u * 0.2 + i / 9) % 1, x = 10 + (i * 47) % 214 + Math.sin(k * 8 + i) * 9, y = k * 112 - 6, f = Math.floor(k * 14 + i) % 4; R.leaf(g, x, y, me.LEAF[f], i % 3 === 0 ? ['#d8e878', '#a0b840'] : ['#8ccc58', '#4c9838']); }
        // 蜻蜓飛過來，停在帽子上
        const k = R.eo(R.sg(u, 0.3, 2.3)), dx = 214 - k * 118 + Math.sin(u * 2.6) * 16 * (1 - k), dy = 20 + k * 42 - Math.sin(k * 3.14) * 14 + (k < 1 ? Math.sin(u * 9) * 2 : 0), fl = k < 1 || u % 1.1 < 0.12 ? Math.floor(u * 26) % 2 : 0; R.leaf(g, dx - 4, dy - 7, fl ? ['...ww...ww..', '...www.www..', '....wwwww...'] : ['............', 'wwww....wwww', '..wwwwwwww..'], ['#ffffff', '#ffffff']); r(dx - 5, dy - 5, fl ? 0 : 14, 1, '#8cc0c8');
        r(dx - 8, dy - 4, 13, 2, '#d8402c'); r(dx - 8, dy - 4, 13, 1, '#f47850'); r(dx - 5, dy - 4, 1, 2, '#8c1c18'); r(dx - 2, dy - 4, 1, 2, '#8c1c18'); r(dx + 1, dy - 5, 4, 4, '#a82420'); r(dx + 4, dy - 5, 2, 3, '#2c6a6c'); r(dx + 4, dy - 5, 1, 1, '#c8fcf4'); if (!fl) for (const a of [-1, 2]) r(dx + a, dy - 2, 1, 2, '#5a1814');
      } },
    香: { act: '{J}被香味勾住鼻子，整個人飄過了三條街。', snd: [[0, 'fly_up', 0.6], [1.4, 'st_cat', 0.5]],
      sky: () => Duel239.back('sky香', 228, 128, (g, r, P) => { P.ditherGrad(g, 0, 128, ['#0e1436', '#1a2450', '#343c74', '#64548c', '#a4708c']); P.stars(g, r, 90, 80); P.moon(g, 42, 30, 15, '#fff2c8', '#ffe8a8'); for (const [x, y, w, h] of [[96, 26, 40, 8], [170, 44, 50, 9], [12, 52, 36, 7]]) P.cloud(g, x, y, w, h, '#5c649c', '#444c84', '#343a6c'); }),
      far: () => Duel239.back('far香', 320, 74, (g, r, P) => { P.peaks(g, r, 46, 26, '#3c3c6c', { count: 5, mist: '#6c5c90', mistH: 12, extra: 20 }); g.save(); g.beginPath(); g.rect(0, 0, 320, 74); g.clip(); try { P.pagoda(g, 236, 62, '#2c2a50', '#ffd078'); P.houses(g, r, 66, '#2a2a52', '#f0b058'); } finally { g.restore(); } Duel239.rr(g, 0, 66, 320, 8, '#24264a'); }),
      // 一排屋子：屋頂、亮著的窗、門口的燈籠；有幾扇窗有人在看
      row: (k, w, h, c, wall, n, sc) => Duel239.back(k, w, h, (g, r, P) => {
        const R = Duel239, rr = R.rr, st = w / n; for (let i = 0; i < n; i++) {
          const x = Math.round(i * st + st * 0.5), bw = Math.round(st * (0.52 + r() * 0.12)), y = Math.round(h * (0.3 + r() * 0.14)), rc = P.shade(c, (r() - 0.5) * 0.2), x0 = x - (bw >> 1);
          rr(g, x0, y, bw, h - y, wall); for (let a = 0; a < bw; a += 9 * sc) rr(g, x0 + a, y, 1 * sc, h - y, P.shade(wall, -0.35)); rr(g, x0, y, bw, 3 * sc, P.shade(wall, -0.45));
          const nw = Math.max(1, Math.floor(bw / (20 * sc))); for (let q = 0; q < nw; q++) { const wx = Math.round(x0 + (q + 0.5) * bw / nw - 6 * sc), wy = y + 7 * sc, ww = 12 * sc, wh = 11 * sc, on = r() > 0.25; rr(g, wx - 1, wy - 1, ww + 2, wh + 2, P.shade(wall, -0.55)); rr(g, wx, wy, ww, wh, on ? '#ffcf6c' : '#3a3658'); if (on) { rr(g, wx, wy, ww, 2, '#ffe8a4'); rr(g, wx, wy + wh - 2, ww, 2, '#e8a048'); } if (on && r() > 0.45) { rr(g, wx + ww * 0.34, wy + wh * 0.4, ww * 0.34, wh * 0.3, '#5a3448'); rr(g, wx + ww * 0.2, wy + wh * 0.68, ww * 0.62, wh * 0.32, '#5a3448'); } for (let a = 1; a < 3; a++) rr(g, wx + a * ww / 3, wy, 1, wh, '#7a4a34'); rr(g, wx, wy + wh / 2, ww, 1, '#7a4a34'); }
          P.roof(g, x, y + 1, Math.round(bw * 1.42), Math.round(h * 0.26), { c: rc, gold: '#b88c48' }); if (r() > 0.35) P.lantern(g, x0 - 2, y + 13 * sc, '#e0422e', true);
        } }),
      // 香味變成的手，從上面伸下來，一根手指勾住鼻子
      HAND: ['........oo..........', '.......owyo.........', '......owwyo.........', '.....owwwyyo........', '....owwwwwyyo.......', '...owwwwwwyyyo......', '..owwwwwwwwyyyoo....', '.oowwwwwwwwwyyyyo...', 'owoowwwwwwwwwyyyyo..', 'owwoowwwwwwwwwyyyyo.', 'owwwoowwwwowwwowyyo.', '.owwwoowwwowwwowyyo.', '..owwyoowwowwwowyyo.', '...owyyowwowwwowydo.', '....oooowwoyyyoyydo.', '......owwwoyydoyddo.', '......owwyooddoodo..', '......owwyo.oo..o...', ...Array(9).fill('......owwyo.........'), '......owwyoooo......', '......owwwyyyyo.....', '.......owwwwyyo.....', '........oooooo......'],
      cat: () => Duel239.spr('cat香', 40, 24, (G, c) => {   // 跟著飄起來的貓
        const R = Duel239, p = ['#a8541c', '#d0742c', '#f09a40', '#ffbc68', '#ffdca0'].map(c), E = c('#3a1c10'), st = (x, y) => (Math.floor(x / 3.2 + y * 0.12) % 3 === 0 && y < 13 ? -0.32 : 0);
        for (const [x, d] of [[9, 0], [13, 2], [22, 1], [26, 3]]) for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) G.put(x + j - i * 0.3, 13 + i - d * 0.4, i > 6 ? c('#fff4e4') : p[2 - (j > 1)]);
        R.ball(G, 17, 11, 13, 5.6, p, { tex: st }); for (const [x, d] of [[26, 0], [35, 1]]) for (let i = 0; i < 6; i++) for (let j = 0; j <= i; j++) G.put(x + (d ? 1 - i + j : j) + (d ? 2 : 0), 1 + i, j > 0 && j < i && i > 2 ? c('#ffb0a0') : p[3]);
        R.ball(G, 32, 10, 7, 6.2, p, { k: 0.08, tex: (x, y) => (y < 7 && x % 3 === 0 ? -0.35 : 0) }); for (const x of [29, 34]) { G.put(x - 1, 10, E); G.put(x, 9, E); G.put(x + 1, 10, E); } R.ball(G, 32, 13, 2.6, 1.8, [c('#fff0dc'), c('#ffffff')]); G.put(32, 12, c('#f07880')); G.put(31, 14, E); G.put(33, 14, E); G.put(32, 13, E);
        G.rim(E);
      }),
      draw(g, S, q, u) {
        const R = Duel239, me = R.DREAM.香, r = (x, y, w, h, c) => R.rr(g, x, y, w, h, c), run = (im, w, v, y) => { const x = Math.round(u * v) % w; for (let a = -x; a < 228; a += w) g.drawImage(im, a, y); };
        g.drawImage(me.sky(), 0, 0); for (let i = 0; i < 7; i++) if (Math.floor(u * 3 + i * 1.7) % 4 === 0) { const x = (i * 61 + 90) % 228, y = (i * 23 + 6) % 58; r(x - 1, y, 3, 1, '#ffffff'); r(x, y - 1, 1, 3, '#ffffff'); }
        run(me.far(), 320, 12, 52); run(me.row('mid香', 300, 70, '#3c4a78', '#4c3c5c', 5, 1), 300, 42, 70); r(0, 116, 228, 12, '#1c1830'); run(me.row('near香', 420, 74, '#2c3458', '#382c48', 4, 1.6), 420, 104, 95);
        const y = Math.round(63 + Math.sin(u * 3.6) * 4), f = Math.sin(u * 9) > 0 ? 3 : 0, cx = 98 + (f ? 1 : 0), wx = cx, wy = y - 29 - f, px = 202, py = 54 + Math.sin(u * 3.6 + 1) * 3, cy = Math.round(y - 2 + Math.sin(u * 3.6 - 1.3) * 5);
        // 香味：三股金色的煙繞在一起，從盤子一路牽過來
        for (let s = 0; s < 3; s++) for (let z = 0; z <= 1; z += 0.01) { const a = z * 9 - u * 7 + s * 2.1, x = px - 4 + (wx - px + 4) * z, Y = py - 18 + (wy - py + 18) * z - Math.sin(z * Math.PI) * 13 + Math.sin(a) * (6.5 * (1 - z) + 0.8), b = Math.cos(a) > 0; g.globalAlpha = b ? 0.95 : 0.6; r(x, Y, 2, b ? 3 : 1, s === 2 ? '#fff6d0' : s ? '#ffd884' : '#ffb44c'); if (b) r(x, Y + 2, 2, 1, s === 2 ? '#ffe49a' : s ? '#f0ac50' : '#d88430'); } g.globalAlpha = 1;
        for (let i = 0; i < 6; i++) { const k = (u * 0.7 + i / 6) % 1, x = px - 10 - k * 80, Y = py - 28 - Math.sin(k * 3.1) * 14 + Math.sin(i * 9) * 7, n = k < 0.5 ? 1 : 0; r(x - n, Y, 1 + n * 2, 1, '#fff2b8'); r(x, Y - n, 1, 1 + n * 2, '#fff2b8'); }
        R.plate(g, q, px, py + 6, 2, 0.95);
        for (let i = 0; i < 13; i++) { const Y = cy + 9 + Math.sin(u * 6 - i * 0.45) * i * 0.32; r(22 - i, Y - 1, 1, 4, '#3a1c10'); r(22 - i, Y, 1, 2, i % 4 < 2 ? '#f09a40' : '#c06824'); } g.drawImage(me.cat(), 18, cy);
        R.boss(g, S, { x: cx - 18, y: y + 27, spin: 90, l: [5, 13], r: [13, 13], eye: 'happy', blush: 1 });
        r(cx + 1, y - 4 - f, 4, 7 + f, '#c88468'); r(cx + 1, y - 4 - f, 3, 7 + f, '#ffd4b4'); r(cx + 1, y - 4 - f, 3, 2, '#f08c74'); R.art(g, cx - 9, y - 29 - f, me.HAND, null, { o: '#9c5414', w: '#fff0b8', y: '#ffce70', d: '#e8a03c' });   // 鼻子被勾得長長的
      } },
    鮮: { act: '{J}騎上一條大鯉魚，迎著浪躍過了龍門！', snd: [[0, 'x_tide', 0.8], [1.0, 'x_splash', 0.9], [1.75, 'st_spark', 0.7], [2.5, 'x_splash', 0.9]], at: [[2.5, (S) => { S.shake = 3; }]],
      // 魚頭在第 t 秒的高度：先往下沉一下，再一躍而起，落水以後又小跳一次
      y: (t) => 88 + Math.sin(t * 5.2) * 2.4 + Duel239.hop(t, 0.6, 1.08) * 10 - Math.sin(Duel239.sg(t, 1.0, 2.5) * Math.PI) * 64 + Duel239.hop(t, 2.42, 3.05) * 13 - Duel239.hop(t, 3.1, 3.8) * 15,
      gate: () => Duel239.back('gate', 150, 112, (g, r, P) => {   // 龍門：飛簷牌坊立在兩塊岩石上
        P.archway(g, 75, 98, 92, 56, '#c4372a', '#2f6a58', '龍門'); for (const [x, w, h] of [[26, 34, 20], [124, 36, 22], [12, 16, 11], [139, 16, 10]]) P.rock(g, x, 112, w, h, '#6e7c88'); }),
      sky: () => Duel239.back('sky鮮', 228, 180, (g, r, P) => { P.ditherGrad(g, 0, 180, ['#4c9ce0', '#6cb8ec', '#94d4f4', '#c4ecfa', '#f4f8e4']); P.ditherGlow(g, 150, 60, 74, '#fff4c0', 0.7); BGX.disc(g, 150, 60, 21, '#fff0b0'); BGX.disc(g, 150, 60, 18, '#fffbe0'); for (const [x, y, w, h] of [[10, 34, 52, 13], [184, 24, 46, 12], [88, 104, 40, 9], [30, 88, 30, 8], [196, 96, 34, 9]]) P.cloud(g, x, y, w, h, '#ffffff', '#e4f2fa', '#bcdcee'); }),
      hill: () => Duel239.back('hill鮮', 320, 90, (g, r, P) => { P.peaks(g, r, 62, 38, '#7cb0c8', { count: 5, mist: '#cfeaf4', mistH: 16, extra: 26 }); P.peaks(g, r, 74, 22, '#5c98a8', { count: 7, mist: '#bfe2ec', mistH: 12, extra: 16 }); }),
      draw(g, S, q, u) {
        const R = Duel239, me = R.DREAM.鮮, V = 132, fly = Math.sin(R.sg(u, 1.0, 2.5) * Math.PI), cam = Math.round(46 * Math.pow(Math.max(0, fly), 1.1)), hx = 158;
        g.drawImage(me.sky(), 0, -48 + Math.round(cam * 0.5)); const hs = Math.round(u * 13) % 320; for (const x of [-hs, 320 - hs]) g.drawImage(me.hill(), x, 24 + Math.round(cam * 0.72));
        if (fly > 0.5) R.rays(g, S.t, 114, 62 , 0.3 * (fly - 0.5) * 2, 170, '#fff6c8');
        const gx = Math.round(112 + (1.76 - u) * V); if (gx > -80 && gx < 310) g.drawImage(me.gate(), gx - 75, -10 + cam);
        R.sea(g, 94 + cam, 5, u, 5, ['#3b8cc4', '#62b0dc', '#8ccbe8', '#2f78b0']);
        for (const z of [0, 1, 2]) { const t = u * 1.1 + z * 0.37, k = t % 1.2 / 1.2; if (k < 0.62) { const h = Math.sin(k / 0.62 * Math.PI); const fx = 20 + z * 17 - k * 9, fy = Math.round(90 + cam - h * 15); R.fry(g, fx + 3, fy, Math.cos(k / 0.62 * Math.PI) * 0.7, z, u); if (gx + 20 < fx) { R.rr(g, fx + 8, fy - 2, 1, 2, '#ffe49a'); R.rr(g, fx + 7, fy - 3, 1, 1, '#ffe49a'); R.rr(g, fx + 10, fy - 2, 1, 2, '#d89a38'); } } }   // 後面跟著的小魚
        const at = (t) => (i) => [hx - i * (0.98 - 0.16 * fly), me.y(t - i / 168) + cam + Math.sin(t * 11 - i * 0.075) * i * 0.03 * (1 - fly * 0.4)], wx = (t0) => hx - 10 - (u - t0) * V, seaY = 95 + cam;
        for (const [t0, w, h] of [[1.02, 26, 34], [2.42, 30, 38], [3.12, 15, 15], [3.76, 17, 18]]) R.crown(g, wx(t0), seaY + 4, u - t0, w, h);
        R.koi(g, at(u), { t: u, look: fly > 0.3 ? [1, -1] : [1, 0], open: u > 0.9 && u < 1.5 ? 3 : 0, shut: u > 2.45 && u < 2.9, horn: R.eo(R.sg(u, 1.76, 2.1)),
          rider: ([x, y], sl) => { x -= Math.round(Math.max(0, sl) * 5); y -= Math.round(Math.max(0, sl) * 2); const lean = u > 0.75 && u < 1.5 ? 'act' : u > 2.35 && u < 2.8 ? 'wind' : 'idle'; R.boss(g, S, { x: x - 18, y: y + 9, m: lean, l: [0, 8], r: [12, 8], eye: u > 2.4 && u < 2.8 ? 'shut' : 'star', mouth: '#7a2a24' }); } });
        // 一路灑下來的水珠；過龍門以後變成金光
        for (let i = 0; i < 46; i++) { const t0 = 1.02 + i * 0.03, p = at(t0)(60 + (i * 17) % 32), dt = u - t0; if (dt > 0 && dt < 1) { const cy = 46 * Math.pow(Math.max(0, Math.sin(R.sg(t0, 1.0, 2.5) * Math.PI)), 1.1); R.drop(g, p[0] - V * 0.55 * dt, me.y(t0 - 0.36) + cam + ((i * 7) % 12) - 4 + cy * 0, (i % 7) * 3 - 9, 14 - (i % 5) * 9, dt, 1 + (i % 3 === 0), t0 > 1.72 ? (i % 2 ? '#ffd860' : '#fff4b8') : i % 2 ? '#a8e0f4' : '#ffffff'); } }
        if (u > 1.7 && u < 2.5) for (let i = 0; i < 9; i++) { const k = (u * 1.9 + i * 0.29) % 1, x = 76 + (i * 41) % 100, y = 40 + (i * 23) % 56, s = Math.round(Math.sin(k * Math.PI) * 3); R.rr(g, x - s, y, s * 2 + 1, 1, '#ffe88c'); R.rr(g, x, y - s, 1, s * 2 + 1, '#fff8d8'); }
        for (const [t0, w, h] of [[1.04, 20, 17], [2.5, 26, 22], [3.8, 14, 11]]) R.crown(g, wx(t0) + 4, 113 + cam, u - t0, w, h);
        R.sea(g, 111 + cam, 4, u, 7.5, ['#2b74ae', '#4a98cc', '#74b8dc', '#215f98'], 1.7);
      } },
    辣: { act: '{J}辣得從椅子上噴了出去，一路衝上雲端！', snd: [[0, 'ex_fire', 1], [1, 'ex_fire', 0.7], [2, 'ex_fire', 0.5], [2.55, 'in_huff', 0.6]], at: [[0, (S) => { S.shake = 6; }]],
      // 一整片往上捲的天空：最底下是客棧的屋頂（破了一個洞），再來是雲，最上面是星星
      H: 720, sky: () => Duel239.back('sky辣', 228, 720, (g, r, P) => {
        P.ditherGrad(g, 0, 720, ['#080c26', '#121a44', '#24387c', '#3c78bc', '#78bce4', '#b4d8dc', '#f8dcac', '#fcc880']); g.globalAlpha = 1; for (let i = 0; i < 150; i++) { const x = r() * 228, y = r() * 250, b = r(); Duel239.rr(g, x, y, 1, 1, b > 0.6 ? '#ffffff' : '#a8b8f0'); if (b > 0.92) { Duel239.rr(g, x - 1, y, 3, 1, '#dce4ff'); Duel239.rr(g, x, y - 1, 1, 3, '#dce4ff'); } } P.milkyWay(g, r, -10, 130, 240, 20, 34);
        P.moon(g, 186, 178, 13, '#fff2c8', '#f8e8b0'); for (let i = 0; i < 16; i++) { const y = 236 + i * 23, k = (y - 236) / 370; P.cloud(g, r() * 200 - 10, y, 40 + r() * 46, 11 + r() * 6, k < 0.4 ? '#c4d8f4' : '#ffffff', k < 0.4 ? '#8ca4d4' : '#f4e8dc', k < 0.4 ? '#5c74ac' : '#e8c8a8'); }
        const q = Duel239.back('town辣', 320, 100, (g, r, P) => { P.peaks(g, r, 52, 28, '#c89c84', { count: 5, mist: '#fcdcb0', mistH: 14, extra: 24 }); P.houses(g, r, 84, '#7c5a5c', '#ffd884'); P.houses(g, r, 100, '#5c4048', '#ffcf6c'); }); g.drawImage(q, 0, 610); Duel239.rr(g, 0, 706, 228, 14, '#5c4048');
        P.roof(g, 114, 716, 150, 34, { c: '#3c5c5c', gold: '#e8b850' }); for (let x = -13; x < 14; x++) for (let y = 0; y < 15; y++) if (Math.abs(x) < 10 + P.hash(x, y >> 1, 3) * 4 - Math.abs(y - 7) * 0.5) Duel239.rr(g, 114 + x, 688 + y, 1, 1, y < 2 ? '#2a1c18' : '#120c0c'); for (let i = 0; i < 14; i++) Duel239.rr(g, 98 + r() * 32, 686 + r() * 16, 3, 2, '#7ca49c');
      }),
      TILE: [['aaa.', 'abb.', '.bb.'], ['.aa.', 'aabb', '.bb.'], ['.aa.', '.abb', '.abb']],
      CHILI: [['....g', '...gg', '.rrr.', 'rrr..', 'r....'], ['.g...', '.gg..', '..rr.', '..rrr', '....r'], ['g....', 'grr..', '.rrrr', '...rr', '.....']],
      draw(g, S, q, u) {
        const R = Duel239, me = R.DREAM.辣, r = (x, y, w, h, c) => R.rr(g, x, y, w, h, c), k = R.sg(u, 0.22, 3.5), up = 592 * (1 - Math.pow(1 - k, 2.1)), v = 592 * 2.1 / 3.5 * Math.pow(1 - k, 1.1) / 240, x = 96 + Math.sin(u * 31) * 1.5, y = 76 + Math.sin(u * 5) * 4 + (1 - R.eo(R.sg(u, 0, 0.4))) * 44; g.drawImage(me.sky(), 0, Math.round(-592 + up));
        for (let i = 0; i < 9; i++) { const X = (i * 71 + 13) % 228, Y = ((i * 53 + up * 1.7) % 220) - 46, l = 6 + v * 30; g.globalAlpha = Math.min(0.55, v * 0.4); r(X, Y, 1, l, '#ffffff'); r(X + 1, Y + 3, 1, l * 0.6, '#ffffff'); } g.globalAlpha = 1;
        if (u < 1) for (let i = 0; i < 12; i++) { const a = -0.3 - (i * 7 % 12) / 12 * 2.6, w = 70 + (i * 31) % 60; R.leaf(g, 114 + Math.cos(a) * w * u * 1.5, 100 + Math.sin(a) * w * u * 1.7 + 190 * u * u, me.TILE[Math.floor(u * 14 + i) % 3], ['#7cb0a4', '#33544e']); }
        for (let i = 0; i < 9; i++) { const z = (u * 1.5 + i / 9) % 1; R.smoke(g, 114 + Math.sin(i * 2.4) * 8 * z, y + 58 + z * 26, z, 1.1, k > 0.6 ? ['#a4a8c8', '#6c7098', '#484c70'] : undefined); }
        // 剛好路過的御劍仙人，從火旁邊經過就黑了
        const fx = -46 + (u - 1.9) * 148, black = fx > 78; if (u > 1.9 && fx < 250) { const fy = 82 + Math.sin(u * 7) * 2; R.blade(g, fx - 6, fy + 1); R.who(g, null, S.imm = S.imm || Sim.makeGuestLook(GUEST_TYPES.immortal), { k: 2, x: fx, y: fy + 1, air: 1, t: S.t, l: black ? [0, 9] : [4, 11], r: black ? [11, 9] : [7, 11], eye: black ? 'wide' : 'shut', tint: black ? ['#181214', 0.86] : null }); if (black) for (let i = 0; i < 3; i++) R.smoke(g, fx + 12 - ((u * 1.4 + i / 3) % 1) * 20, fy - 36 - ((u * 1.4 + i / 3) % 1) * 14, (u * 1.4 + i / 3) % 1, 0.8, ['#6c6468', '#48424a', '#2c282e']); }
        R.jet(g, x + 18, y - 3, 13, 62, S.t); R.boss(g, S, { x, y, l: [0, 8], r: [11, 8], skin: Math.floor(u * 6) % 4 ? '#f0705c' : '#f88c70', eye: 'wide', mouth: '#5a1414' }); r(x + 14, y - 27, 7, 3, '#5a1414'); r(x + 15, y - 25, 5, 4, '#f05a58'); r(x + 17, y - 25, 1, 3, '#c83c40');   // 吐著舌頭
        for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const z = (u * 2.2 + i / 3) % 1; R.smoke(g, x + 18 + d * (19 + z * 13), y - 32 - z * 7, z, 0.6); }   // 耳朵冒煙
        for (let i = 0; i < 5; i++) { const z = (u * 2.4 + i / 5) % 1, X = x + 2 + i * 8 + (i - 2) * z * 7, Y = y - 46 + z * 62; r(X, Y, 2, 4, '#a4e0ff'); r(X, Y, 1, 2, '#ffffff'); } for (let i = 0; i < 6; i++) { const a = u * 3.4 + i * 1.05, X = x + 18 + Math.cos(a) * 42, Y = y - 24 + Math.sin(a) * 15; if (Math.sin(a) > -0.3) R.art(g, Math.round(X) - 2, Math.round(Y) - 2, me.CHILI[Math.floor(u * 9 + i) % 3], null, { r: '#e8301c', g: '#4c9c30' }); }
      } },
    甜: { act: '{J}躺在一大朵棉花糖上，伸手掰了一塊塞進嘴裡。', snd: [[0, 'st_spark', 0.7], [0.75, 'ex_eat', 0.8], [1.75, 'ex_eat', 0.8], [2.75, 'ex_eat', 0.8], [3.0, 'vanish', 0.4]],
      sky: () => Duel239.back('sky甜', 228, 128, (g, r, P) => { P.ditherGrad(g, 0, 128, ['#f49cc8', '#f8b8d8', '#fcd4e4', '#ffeadc', '#fff4d8']); P.ditherGlow(g, 176, 28, 60, '#fff8dc', 0.8); for (const [c, d] of [['#ffb0b8', 0], ['#ffd4a0', 3], ['#fff0a8', 6], ['#c4ecc0', 9], ['#b4dcf4', 12], ['#dcc4f0', 15]]) for (let a = 0; a < 300; a++) { const n = Math.PI * (1 + a / 300), q = 96 - d; g.globalAlpha = 0.6; Duel239.rr(g, 74 + Math.cos(n) * q * 1.1, 112 + Math.sin(n) * q, 2, 3, c); } g.globalAlpha = 1; }),
      far: () => Duel239.back('far甜', 320, 70, (g, r, P) => { P.peaks(g, r, 46, 30, '#dca4d4', { count: 6, snow: '#fff8fc', mist: '#ffe4ec', mistH: 16, extra: 24, lit: '#f4c8e4', dark: '#b87cb8' }); for (const [x, y, w, h] of [[14, 46, 60, 12], [96, 52, 74, 13], [190, 48, 66, 12], [264, 54, 56, 11]]) P.cloud(g, x, y, w, h, '#ffffff', '#ffe4f0', '#f8bcd8'); }),
      PINK: ['#c06494', '#dc84b0', '#f0a4c8', '#fcc4dc', '#ffdcec', '#fff0f8', '#ffffff'],
      puff: (n) => Duel239.spr('棉花糖' + n, 228, 80, (G, c) => { const p = Duel239.DREAM.甜.PINK.map(c); Duel239.floss(G, [[60, 30, 26, 22], [40, 46, 26, 18], [178, 42, 34, 20], [114, 50, 66, 24], [152, 40, 24, 14]], [[72, 9, 11], [56, 6, 12], [82, 22, 13]].slice(0, n), p); G.rim(c('#a85080')); }),
      front: () => Duel239.spr('棉花糖前', 228, 50, (G, c) => { const p = Duel239.DREAM.甜.PINK.map(c); Duel239.floss(G, [[66, 26, 40, 20], [168, 27, 42, 20], [116, 30, 40, 18], [30, 32, 24, 14], [202, 34, 20, 12]], [], p); }),
      // 飄來飄去的糖葫蘆、星星糖
      stick: () => Duel239.spr('糖葫蘆', 13, 46, (G, c) => { const p = ['#7c1018', '#b81c24', '#e4383c', '#ff6c60', '#ffc0b0'].map(c); for (let y = 1; y < 46; y++) { G.put(6, y, c('#d8a860')); G.put(7, y, c('#a87434')); } for (let i = 0; i < 4; i++) { Duel239.ball(G, 6.4, 8 + i * 8.4, 5, 4.6, p); G.put(4, 5 + Math.round(i * 8.4), c('#ffffff')); G.put(5, 5 + Math.round(i * 8.4), c('#ffffff')); G.put(4, 6 + Math.round(i * 8.4), c('#ffffff')); } G.rim(c('#6c1420')); }),
      draw(g, S, q, u) {
        const R = Duel239, me = R.DREAM.甜, r = (x, y, w, h, c) => R.rr(g, x, y, w, h, c), b = Math.round(Math.sin(u * 2.4) * 2), n = u < 0.42 ? 0 : u < 1.42 ? 1 : u < 2.42 ? 2 : 3, f = u % 1, fall = R.sg(u, 2.95, 3.15), sag = Math.round(11 * (fall < 1 ? fall * fall : 1 - 0.25 * Math.sin(R.sg(u, 3.15, 3.5) * Math.PI)));
        g.drawImage(me.sky(), 0, 0); const o = Math.round(u * 7); for (const x of [-o, 320 - o]) g.drawImage(me.far(), x, 50);
        for (const [x, y, a] of [[24, 18, 0], [204, 40, 2]]) g.drawImage(me.stick(), Math.round(x + Math.sin(u * 0.9 + a) * 5), Math.round(y + Math.sin(u * 1.7 + a) * 4)); for (let i = 0; i < 6; i++) { const x = (i * 47 + 70 + u * 6) % 240 - 6, y = 12 + (i * 29) % 44 + Math.sin(u * 2 + i) * 3; R.art(g, Math.round(x), Math.round(y), ['...a...', '..aba..', 'aabbbaa', '.abbba.', '.ab.ba.', '.a...a.'], null, [{ a: '#fff4a8', b: '#ffd24c' }, { a: '#d4f4ff', b: '#84ccf4' }, { a: '#e4ffd4', b: '#98dc84' }][i % 3]); }
        g.drawImage(me.puff(n), 0, 58 + b); const cx = 108, cy = 80 + b + sag, reach = f < 0.42, pull = f >= 0.34 && f < 0.5, hx = reach ? 9 : f < 0.52 ? 9 : 8, hy = reach ? 5 : f < 0.52 ? 6 : 9, HX = cx + (hy + 0.5 - 9) * 3, HY = cy - (hx + 2.5 - 6) * 3;
        if (pull) { const [x, y] = [[72, 70], [60, 66], [80, 78]][Math.min(2, Math.floor(u))]; for (let i = -2; i < 3; i++) for (let k = 0; k <= 1; k += 0.05) r(x + i * 2 + (HX - x - i * 2) * k, y + b + (HY - y - b) * k + Math.sin(k * 3.1) * 3, 1, 1, i % 2 ? '#ffffff' : '#f8b0d0'); }
        R.boss(g, S, { x: cx - 18, y: cy + 27, spin: -90, l: [1, 13], r: [hx, hy], eye: fall > 0 && u < 3.45 ? 'wide' : f > 0.6 ? 'happy' : 'shut', blush: 1, mouth: f > 0.55 && f < 0.95 && !(fall > 0) ? R.chewing(u) : fall > 0 && u < 3.45 ? '#7a2a24' : null, held: f > 0.36 && f < 0.64 ? (cell, x, y) => { cell(x - 1, y - 3, '#fcc4dc', 4, 3); cell(x, y - 4, '#fff0f8', 2, 3); cell(x + 2, y - 3, '#f0a4c8', 1, 3); } : null });
        g.drawImage(me.front(), 0, 88 + b); if (u > 3 && u < 3.6) for (let i = 0; i < 10; i++) { const k = R.sg(u, 3, 3.6), a = -Math.PI * i / 9; R.puffy(g, 108 + Math.cos(a) * (32 + k * 40), 108 + b + Math.sin(a) * (4 + k * 22), 3.4 - k * 2.4); }
        for (let i = 0; i < 7; i++) { const k = (u * 0.35 + i / 7) % 1; g.globalAlpha = 1 - k; R.heart(g, 46 + i * 24 + Math.sin(k * 7 + i) * 5, 92 - k * 90, i % 2 ? '#f0607c' : '#ff94b0'); } g.globalAlpha = 1; for (let i = 0; i < 9; i++) { const k = (u * 1.3 + i * 0.31) % 1, x = 20 + (i * 53) % 190, y = 74 + (i * 19) % 40 + b, s = Math.round(Math.sin(k * Math.PI) * 2); r(x - s, y, s * 2 + 1, 1, '#ffffff'); r(x, y - s, 1, s * 2 + 1, '#ffffff'); }
      } },
    補: { act: '{J}渾身都是力氣，把門口的石獅子頂在頭上拋著玩！', snd: [[0.2, 'in_huff', 1], [0.7, 'st_floorboom', 1], [1.6, 'st_floorboom', 0.8], [2.4, 'st_floorboom', 0.8]], at: [[0.7, (S) => { S.shake = 5; }], [1.6, (S) => { S.shake = 4; }], [2.4, (S) => { S.shake = 4; }]],
      // 客棧大門口：磚牆、飛簷、紅門、燈籠、石板地
      gate: () => Duel239.back('gate補', 228, 128, (g, r, P) => {
        const rr = Duel239.rr; P.ditherGrad(g, 0, 60, ['#f49c54', '#f8bc6c', '#fcdc98', '#fcecc0']); P.ditherGlow(g, 114, 24, 80, '#fff6cc', 0.7); for (const [x, y, w] of [[6, 10, 44], [170, 6, 50]]) P.cloud(g, x, y, w, 9, '#fff4e0', '#fcd4a4', '#f0b080');
        P.bricks(g, 0, 36, 228, 98, '#a89c90', { bw: 14, bh: 6, seed: 5, moss: 0.05 }); for (const x of [0, 190]) P.roof(g, x + 19, 40, 66, 15, { c: '#4a5c6c', gold: '#8c8474' });
        rr(g, 66, 30, 96, 68, '#4c1c14'); for (const x of [70, 116]) { rr(g, x, 36, 42, 62, '#a82c20'); rr(g, x, 36, 42, 1, '#d0503c'); rr(g, x, 36, 1, 62, '#c84030'); rr(g, x + 41, 36, 1, 62, '#741810'); for (let a = 0; a < 4; a++) for (let b = 0; b < 5; b++) { rr(g, x + 5 + a * 10, 42 + b * 11, 3, 3, '#e8b440'); rr(g, x + 5 + a * 10, 42 + b * 11, 2, 1, '#fff0a8'); } }
        for (const x of [62, 160]) P.column(g, x, 26, 98, 7, '#b03426', { stone: '#9c968c' }); P.roof(g, 114, 30, 136, 26, { c: '#3a5c58', gold: '#e8b850' }); for (const x of [54, 175]) P.lantern(g, x, 50, '#e0422e', true);
        const w = Glyph201.plaque(g, 114, 31, '雲來客棧', { pad: 1 }); rr(g, 0, 98, 228, 30, '#b49c80'); P.paving(g, 98, '#b49c80', { hz: 40, vx: 114, rowH: 26, tileW: 74, y1: 128, seed: 7, moss: 0.05 }); rr(g, 0, 98, 228, 1, '#6c5c4c');
      }),
      // 石獅子：f 0 本來的樣子、1 被嚇到
      lion: (f) => Duel239.spr('lion' + f, 52, 62, (G, c) => {
        const R = Duel239, s = ['#3e3e3c', '#5a5a56', '#7a7a72', '#9a9a90', '#bcbcb0', '#dadacc', '#f0f0e4'].map(c), E = c('#2c2c2e'), rect = (x, y, w, h, k) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) G.put(x + i, y + j, typeof k === 'function' ? k(i, j) : s[k]); };
        // 石座
        rect(4, 49, 44, 13, 2); rect(3, 49, 46, 3, 4); rect(3, 49, 46, 1, 5); rect(3, 59, 46, 3, 3); rect(3, 61, 46, 1, 1); rect(4, 52, 44, 1, 1); rect(8, 54, 36, 4, 1); for (let x = 9; x < 43; x++) G.put(x, 56 + Math.round(Math.sin(x * 0.75)), s[4]);
        // 身體、尾巴、前腳
        R.ball(G, 42, 32, 5, 8, s, { a: 0.4 }); for (let i = 0; i < 9; i++) G.put(41 + Math.sin(i) * 2, 26 + i, s[1]); R.ball(G, 26, 37, 15, 13, s); for (const x of [13, 39]) R.ball(G, x, 43, 6, 6, s);
        rect(15, 34, 7, 13, (i) => s[i < 1 ? 5 : i < 3 ? 4 : i < 5 ? 3 : 2]); R.ball(G, 18, 46, 6, 3.6, s, { k: 0.1 }); for (const x of [15, 18, 21]) G.put(x, 48, s[1]);
        R.ball(G, 34, 43, 6.4, 6.4, s, { k: 0.08, tex: (x, y) => ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0 ? -0.22 : 0) }); R.ball(G, 33, 35, 4.4, 6, s, { a: -0.3 }); R.ball(G, 34, 38, 4.4, 2.8, s, { k: 0.12 });
        R.ball(G, 26, 35, 3.2, 3.4, ['#8c6420', '#c8942c', '#f0c850', '#fff0a8'].map(c)); G.put(26, 37, c('#5c3c10')); G.put(26, 38, c('#5c3c10')); for (let x = 14; x < 39; x++) G.put(x, 31 + Math.round(Math.pow((x - 26) / 12, 2) * -2 + 1), c(x % 3 ? '#b83428' : '#e86848'));
        // 一圈捲毛
        for (let i = 0; i < 13; i++) { const a = Math.PI * (0.86 + i / 12 * 1.28), x = 26 + Math.cos(a) * 16, y = 18 + Math.sin(a) * 14; R.ball(G, x, y, 4.6, 4.6, s, { k: -0.06 }); for (const [p, q, k] of [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 5], [-1, 0, 5], [-1, 1, 5], [0, -1, 5], [2, 0, 1], [2, -1, 1]]) G.put(x + p, y + q, s[k]); }
        R.ball(G, 26, 19, 14, 13, s, { k: 0.06 }); for (let i = 0; i < 5; i++) { const x = 18 + i * 4; R.ball(G, x, 7 + Math.abs(i - 2) * 0.8, 3, 3, s, { k: 0.04 }); G.put(x, 7 + Math.abs(i - 2), s[1]); G.put(x + 1, 7 + Math.abs(i - 2), s[1]); }
        // 臉：眉、眼、鼻、嘴
        for (const [x, d] of [[19, 1], [33, -1]]) { R.ball(G, x, 14 - f, 4.6, 2.4, s, { a: f ? -0.35 * d : 0.3 * d, k: 0.1 }); R.ball(G, x, 18, 4, f ? 4.2 : 3.4, [s[4], s[6], c('#ffffff')], { k: 0.2 }); for (let a = 0; a < 14; a++) { const q = a / 14 * Math.PI * 2; G.put(x + Math.cos(q) * 4.4, 18 + Math.sin(q) * (f ? 4.6 : 3.8), s[1]); } for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) G.put(x - (f ? 0 : 1) + i, 18 + (f ? 1 : -1) + j, E); }
        R.ball(G, 26, 22, 4.4, 2.8, s, { k: 0.12 }); G.put(24, 23, E); G.put(28, 23, E);
        if (f) { rect(20, 26, 13, 5, () => c('#3a2420')); for (let x = 20; x < 33; x++) { G.put(x, 26 + (x % 4 < 2 ? 0 : 1), s[6]); G.put(x, 30 - (x % 4 < 2 ? 0 : 1), s[6]); } } else { for (let x = 17; x < 36; x++) { const y = 27 - Math.abs(x - 26) * 0.24; G.put(x, y, E); if (x > 19 && x < 33) G.put(x, y + 1, c('#4a2c28')); } for (const x of [20, 31]) { G.put(x, 27, s[6]); G.put(x + 1, 27, s[6]); G.put(x, 28, s[6]); } } for (const x of [20, 24, 28, 32]) { R.ball(G, x, 32, 2.6, 2.2, s, { k: 0.04 }); G.put(x, 32, s[1]); }
        G.rim(E);
      }),
      draw(g, S, q, u) {
        const R = Duel239, me = R.DREAM.補, r = (x, y, w, h, c) => R.rr(g, x, y, w, h, c), h = R.eo(R.sg(u, 0.28, 0.66)), t1 = R.hop(u, 1.12, 1.6), t2 = R.hop(u, 1.92, 2.4), up = Math.max(t1, t2) * 26, cam = Math.round(up * 0.3), hit = [0.66, 1.6, 2.4].reduce((m, t) => Math.max(m, u > t && u < t + 0.16 ? 1 : 0), 0), Y = 122 + cam;
        r(0, 0, 228, 20, '#f49c54'); g.drawImage(me.gate(), 0, cam); R.rays(g, S.t, 114, 50 + cam, 0.3 * h, 170, '#fff4c0');
        g.drawImage(me.lion(h > 0.3 ? 1 : 0), 6, 46 + cam); if (h > 0.3) for (let i = 0; i < 2; i++) { const k = (u * 1.2 + i / 2) % 1; r(10 + i * 40, 58 + k * 12 + cam, 2, 4, '#bfe8ff'); }   // 剩下的那一隻看得冒汗
        R.M.low.slice(0, 3).forEach((f, i) => { const j = h > 0.6 ? Math.abs(Math.sin(u * 7 + i * 1.3)) * 4 : 0; R.who(g, null, f.look, { x: [62, 160, 188][i], y: 114 + cam - j, eye: up > 8 || h < 0.6 ? 'wide' : 'star', flip: i > 0, l: h > 0.5 ? [0, 9] : [2, 12], r: h > 0.5 ? [11, 9] : [9, 12], mouth: '#7a2a24' }); });
        g.globalAlpha = 0.3; r(88, Y - 1, 54, 4, '#2a1a10'); g.globalAlpha = 1; if (u > 0.66) for (const [x, y, w] of [[70, -1, 17], [66, 1, 9], [139, 0, 21], [152, 2, 12], [98, 4, 12], [120, 5, 14]]) { r(x, Y + y, w, 1, '#6a5440'); r(x + w * 0.5, Y + y + 1, w * 0.4, 1, '#6a5440'); }   // 踩出來的裂縫
        R.boss(g, S, { x: 96, y: Y, l: h < 1 ? [1, 7] : [2, 11], r: h < 1 ? [11, 7] : [9, 11], eye: h < 0.9 ? 'shut' : up > 6 ? 'happy' : 'star', mouth: h > 0.9 ? '#7a2a24' : null, blush: h < 0.9 });
        const ly = Y - 62 - 53 * h + hit * 2 - up, wob = h >= 1 && !up ? Math.round(Math.sin(u * 9) * 1.4) : 0; g.drawImage(me.lion(u > 0.2 ? 1 : 0), 88 + wob, Math.round(ly)); if (h > 0.5) for (let i = 0; i < 4; i++) { const k = (u * 1.6 + i / 4) % 1, d = i % 2 ? 1 : -1; r(114 + d * (22 + k * 12), ly + 12 + (i > 1 ? 9 : 0) - Math.sin(k * 3) * 8 + k * 9, 2, 3, '#c4ecff'); }
        for (const t0 of [0.66, 1.6, 2.4]) { const k = (u - t0) / 0.6; if (k > 0 && k < 1) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) R.smoke(g, 114 + d * (24 + i * 10 + k * 22), Y - 2 - i * 2 - k * 5, k, 0.9 - i * 0.16, ['#f4e4c8', '#d8bc94', '#b4946c']); if (k > 0 && k < 0.4) for (let i = 0; i < 8; i++) { const a = -Math.PI * (i + 0.5) / 8; r(114 + Math.cos(a) * (30 + k * 60), Y - 57 + Math.sin(a) * (8 + k * 30), 2, 2, '#fff0a8'); } }
      } },
    醇: { act: '{J}坐在酒杯裡，拿筷子當槳，慢慢划過月亮。', snd: [[0, 'st_pour', 0.6], [1.0, 'x_tide', 0.4], [2.0, 'x_tide', 0.4]], at: [[1.5, (S) => Duel239.cry(S, 130, 26, '嗝。', '', 1000)]],
      lake: () => Duel239.back('lake醇', 228, 128, (g, r, P) => {
        P.ditherGrad(g, 0, 88, ['#0a1030', '#162050', '#2a3a78', '#50609c']); P.stars(g, r, 130, 72); P.milkyWay(g, r, -10, 64, 150, -8, 26); P.moon(g, 150, 40, 27, '#fff4cc', '#ffe8a0'); P.cloud(g, 176, 50, 52, 8, '#8c9ccc', '#6474ac', '#48588c'); P.cloud(g, 2, 28, 46, 8, '#6474ac', '#4c5c94', '#384878');
        const q = Duel239.back('peak醇', 320, 60, (g, r, P) => { P.peaks(g, r, 34, 24, '#2c3c70', { count: 6, mist: '#5868a0', mistH: 10, extra: 20 }); P.peaks(g, r, 42, 12, '#1c2a54', { count: 8, extra: 14 }); }); g.drawImage(q, -40, 46);
        P.water(g, r, 86, 128, '#3c5898', '#142048', 150, '#fff0b8');
      }),
      // 青花大酒杯：o 0 後面的杯沿和酒、1 前面的杯身
      cup: (o) => Duel239.spr('cup' + o, 66, 34, (G, c) => {
        const w = ['#8c9cb8', '#b4c4d8', '#d8e4ee', '#f0f6fa', '#ffffff'].map(c), b = ['#1c3c80', '#3460b0', '#6890d4'].map(c), hw = (y) => (y < 22 ? 31 - Math.pow(y / 22, 2.2) * 17 : y < 25 ? 11 : 12 + (y - 25) * 0.5);
        if (!o) { for (let x = -31; x <= 31; x++) { const h = Math.sqrt(1 - (x / 31.5) ** 2) * 5; for (let y = -h; y <= h; y++) G.put(33 + x, 6 + y, y < -h + 1.4 ? w[4] : y < -h + 2.6 ? w[1] : (Math.sin(x * 0.4 + y) > 0.6 ? c('#f8dc94') : y < -1 ? c('#c88c3c') : c('#e0ac54'))); } G.rim(c('#38507c')); return; }
        for (let y = 0; y < 27; y++) { const h = hw(y); for (let x = -Math.floor(h); x <= h; x++) { const front = Math.sqrt(Math.max(0, 1 - (x / 31.5) ** 2)) * 5; if (y < 22 && y < front + 0.5 && Math.abs(x) < 31.5 && y < 6) continue; const u = x / h, l = 0.62 - u * 0.34 - Math.abs(u) * 0.22 - (y > 21 ? 0.15 : 0); let k = Math.max(0, Math.min(4, Math.floor(l * 5.4))), v = w[k];
          const a = Math.asin(Math.max(-1, Math.min(1, u))) * 10, yy = y - front * 0.55; if (Math.abs(yy - 4.6) < 0.55 || Math.abs(yy - 17.5) < 0.6 || y === 23) v = b[1]; else if (yy > 6 && yy < 16.4) { const s1 = Math.sin(a * 0.9 + Math.sin(yy * 0.7) * 1.4), fl = Math.hypot((((a + 50) % 5.2) - 2.6) * 1.1, (yy - 11) * 0.62); if (fl < 1.1) v = b[2]; else if (fl < 2.1) v = b[1]; else if (fl < 2.7 && (Math.round(a * 2) + y) % 2) v = b[0]; else if (Math.abs(s1) < 0.18) v = b[1]; } G.put(33 + x, 6 + y, v); } }
        for (let x = -30; x <= 30; x++) { const h = Math.sqrt(1 - (x / 31.5) ** 2) * 5; G.put(33 + x, 6 + h, w[4]); G.put(33 + x, 7 + h, w[2]); } for (let y = 10; y < 22; y++) { G.put(33 - hw(y) + 5, y + 5, w[4]); G.put(33 - hw(y) + 6, y + 5, w[4]); } G.rim(c('#38507c'));
      }),
      // 蓮花燈
      lamp: () => Duel239.spr('lamp醇', 19, 15, (G, c) => { const p = ['#a83868', '#d85c8c', '#f48cb0', '#ffc0d4', '#ffe8f0'].map(c); Duel239.ball(G, 9, 13, 8, 2, [c('#1c4838'), c('#2c6c4c'), c('#48946c')]); for (const [x, a] of [[3, -0.7], [15, 0.7], [6, -0.3], [12, 0.3], [9, 0]]) Duel239.ball(G, x, 9 - (a === 0 ? 0 : 0), 2.4, 4.6, p, { a, k: a === 0 ? 0.12 : 0 }); for (let y = 3; y < 7; y++) { G.put(9, y, c('#fff0b0')); G.put(8, y + 1, c('#ffc850')); G.put(10, y + 1, c('#ffc850')); } G.put(9, 2, c('#ffffff')); }),
      draw(g, S, q, u) {
        const R = Duel239, me = R.DREAM.醇, r = (x, y, w, h, c) => R.rr(g, x, y, w, h, c), hic = R.hop(u, 1.5, 1.72), x = Math.round(34 + u * 19), y = Math.round(96 + Math.sin(u * 2.2) * 2 - hic * 7), row = Math.sin(u * 3.2), tip = Math.round(row * 4); g.drawImage(me.lake(), 0, 0);
        for (let i = 0; i < 8; i++) if (Math.floor(u * 2.6 + i * 1.7) % 5 === 0) { const X = (i * 53 + 11) % 116, Y = (i * 19 + 5) % 56; r(X - 1, Y, 3, 1, '#ffffff'); r(X, Y - 1, 1, 3, '#ffffff'); }
        // 打了一個嗝，月亮也醉了
        const d = R.sg(u, 1.6, 2.1); if (d > 0) { const mx = 150 + Math.round(Math.sin(u * 2.4) * 1), my = 40; g.globalAlpha = d * 0.75; BGX.disc(g, mx - 14, my + 7, 5, '#ff9c84'); BGX.disc(g, mx + 14, my + 7, 5, '#ff9c84'); g.globalAlpha = d; for (const s of [-1, 1]) for (let i = -4; i <= 4; i++) r(mx + s * 10 + i, my + 1 - Math.round(Math.sqrt(16 - i * i) * 0.8), 1, 2, '#8c6444'); for (let i = -3; i <= 3; i++) r(mx + i, my + 9 + Math.round(Math.sqrt(9 - i * i) * 0.8), 1, 2, '#8c6444'); g.globalAlpha = 1; for (let i = 0; i < 3; i++) { const k = (u * 0.7 + i / 3) % 1; g.globalAlpha = d * (1 - k); BGX.disc(g, Math.round(mx + 30 + k * 12 + Math.sin(k * 6 + i) * 3), Math.round(my - 6 - k * 26), 1 + Math.round(k * 2), '#fff4cc'); } g.globalAlpha = 1; }
        for (let i = 0; i < 9; i++) { const w = 40 - i * 3 + Math.sin(u * 3 + i) * 5; r(150 - w / 2 + Math.sin(i * 1.3 + u * 2.4) * 5, 89 + i * 4.3, w, 1, i % 2 ? '#fff4c8' : '#e8d49c'); }
        for (const [X, Y, a] of [[206, 95, 0], [26, 93, 1.4], [176, 104, 2.6]]) { const px = X - u * 5, py = Y + Math.sin(u * 1.8 + a); BGX.glow(g, px, py, 15, '#ffb060', 0.35); g.drawImage(me.lamp(), Math.round(px - 9), Math.round(py - 9)); for (let i = 0; i < 4; i++) r(px - 4 + i + Math.sin(u * 4 + i) * 2, py + 6 + i * 2, 8 - i * 2, 1, i % 2 ? '#ffb878' : '#f88ca0'); }
        g.drawImage(me.cup(0), x, y); R.boss(g, S, { x: x + 15, y: y + 26, l: [2, 12], r: [11, 11 + Math.round(row)], eye: hic > 0.02 ? 'wide' : 'happy', blush: 1, mouth: hic > 0.02 ? '#7a2a24' : null });
        // 筷子當槳：在杯子前面划水
        const hx = x + 50, hy = y - 2 + Math.round(row * 3), ex = x + 70 - tip * 2, ey = y + 31; BGX.line(g, hx - 9, hy - 14, ex, ey, '#5c2c18', 3); BGX.line(g, hx - 9, hy - 14, ex, ey, '#c87840', 1); BGX.line(g, hx - 8, hy - 14, ex + 1, ey, '#a05428', 1); r(hx - 10, hy - 15, 3, 7, '#d83c30'); r(hx - 10, hy - 15, 1, 7, '#ff8c70'); r(hx - 3, hy - 3, 5, 5, S.J.look.skin); r(hx - 3, hy + 1, 5, 1, PX.shade(S.J.look.skin, -0.25));
        g.drawImage(me.cup(1), x, y); for (let i = 0; i < 3; i++) { const k = (u * 0.55 + i / 3) % 1, w = 24 + k * 26; g.globalAlpha = 0.8 * (1 - k); for (let z = 0; z < 50; z++) { const n = z / 50 * Math.PI * 2; if (Math.sin(n) > -0.3 && (z + i * 5) % 8 < 5) r(x + 33 + Math.cos(n) * w, y + 31 + Math.sin(n) * (3 + k * 5), 2, 1, '#c8dcff'); } } g.globalAlpha = 1; for (let i = 0; i < 5; i++) { const k = (u * 1.4 + i * 0.2) % 1; R.drop(g, ex + 2, y + 32, (i - 2) * 9, -20 - (i % 3) * 8, k * 0.6, 1, '#dcecff'); }
        for (let i = 0; i < 16; i++) { const X = ((i * 41 - u * 18) % 250 + 250) % 250 - 14, Y = 104 + (i * 7) % 23; r(X, Y, 8 + (i % 4) * 4, 1, i % 3 ? '#5474b4' : '#a4bce8'); }
        // 前面的荷葉
        const lf = R.spr('荷葉醇', 228, 34, (G, c) => { const p = ['#0c2828', '#14403a', '#1e5c4c', '#2c7c60', '#4ca07c'].map(c), pk = ['#a84874', '#e07ca4', '#f8b4cc', '#ffe4ec'].map(c); for (const [a, b, w, h] of [[14, 27, 24, 7], [44, 31, 18, 5], [206, 28, 26, 7], [172, 32, 16, 4]]) { R.ball(G, a, b, w, h, p, { tex: (x, y) => (Math.abs(((Math.atan2((y - b) * 3.2, x - a) * 4) % 1)) < 0.16 ? 0.16 : 0) }); } for (let y = 12; y < 27; y++) G.put(26, y, p[2]); for (const [a, k] of [[-0.8, 0], [0.8, 0], [-0.4, 0.05], [0.4, 0.05], [0, 0.12]]) R.ball(G, 26 + a * 8, 9 + Math.abs(a) * 3, 3, 6, pk, { a: a * 0.9, k }); G.rim(c('#081a1c')); }); g.drawImage(lf, 0, 96);
      } },
    fly: { act: '{J}往天上飄了三丈高，低頭看見盤子裡還有菜，又趕快下來。', snd: [[0, 'fly_up', 0.8], [2.0, 'vanish', 0.7], [2.55, 'prop_wood', 0.8], [2.9, 'ex_eat', 0.8], [3.35, 'prop_cup', 0.6]], at: [[2.55, (S) => { S.shake = 4; }]],
      // 往上捲的天：最底下是遠山和雲海，最上面是南天門
      H: 440, sky: () => Duel239.back('sky飛', 228, 440, (g, r, P) => {
        P.ditherGrad(g, 0, 440, ['#ffe49c', '#fff0c8', '#c4e4f8', '#84c0f0', '#a8d8f8', '#dcf0fc']); P.ditherGlow(g, 114, 62, 110, '#fff8dc', 0.8); for (let i = 0; i < 13; i++) { const y = 118 + i * 22; P.cloud(g, r() * 210 - 16, y, 40 + r() * 44, 10 + r() * 6, '#ffffff', '#e8f0fa', '#c0d4ec'); }
        const q = Duel239.back('gate飛', 228, 120, (g, r, P) => { P.archway(g, 114, 98, 132, 58, '#f0e4cc', '#3c74b4', '南天門', { gold: '#f0c050' }); }); g.drawImage(q, 0, -14); for (const [x, y, w, h] of [[-14, 76, 90, 18], [60, 84, 110, 18], [150, 76, 96, 18]]) P.cloud(g, x, y, w, h, '#ffffff', '#fff0dc', '#f4d8ac');
        const m = Duel239.back('hill飛', 320, 90, (g, r, P) => { for (let i = 0; i < 7; i++) r(); P.peaks(g, r, 60, 34, '#84b0b8', { count: 5, mist: '#dcf0f8', mistH: 16, extra: 28 }); }); g.drawImage(m, -30, 352); P.ditherGrad(g, 432, 440, ['#dcf0f8', '#e4f4fa']);
      }),
      // 鶴：f 翅膀上或下
      CRANE: [['.....ww...........', '.....www..........', '......wwww........', '......wwwwk.......', '.......wwwwk......', 'yy.....wwwwk......', '.rwwwwwwwwwwwwkk..', '.w...wwwwwwwwkk...', '........kkk.kkkk..'], ['yy................', '.rwwwwwwwwwwwwkk..', '.w...wwwwwwwwkk...', '......wwwwk.kkkk..', '......wwwk........', '.....wwwk.........', '.....wwk..........', '....wwk...........', '....w.............']],
      draw(g, S, q, u) {
        const R = Duel239, me = R.DREAM.fly, r = (x, y, w, h, c) => R.rr(g, x, y, w, h, c), k0 = R.sg(u, 0, 1.55), up = k0 * k0 * (3 - 2 * k0), dv = R.sg(u, 2.0, 2.55), a = up * (1 - dv * dv), top = Math.round(-312 + a * 306), low = dv >= 1, ty = 100 + a * 260;   // a 飄了多高（0～1）
        g.drawImage(me.sky(), 0, top); if (a > 0.5 && u < 2) R.rays(g, S.t, 114, 58, 0.4 * (a - 0.5) * 2, 170, '#fff8d8');
        for (let i = 0; i < 3; i++) { const x = 250 - ((u * 34 + i * 96) % 290), y = top + 64 + i * 26 + Math.sin(u * 2 + i) * 4; R.art(g, Math.round(x), Math.round(y), me.CRANE[Math.floor(u * 4 + i) % 2], null, { w: '#ffffff', k: '#34344c', r: '#d83c30', y: '#8c8c74' }); }
        if (dv > 0 && !low) { for (let i = 0; i < 14; i++) { const x = (i * 37 + 9) % 228, y = (i * 61 + u * 900) % 190 - 40; g.globalAlpha = 0.6; r(x, y, 1, 30 + (i % 4) * 12, '#ffffff'); } g.globalAlpha = 1; }
        // 桌子和盤子
        if (ty < 140) { r(0, ty + 8, 228, 60, '#a4643a'); r(0, ty + 8, 228, 2, '#dc9c64'); r(0, ty + 10, 228, 1, '#c07c4a'); for (let i = 0; i < 9; i++) { r((i * 47) % 228 - 12, ty + 13 + (i * 5) % 14, 26, 1, '#8c5230'); r((i * 61) % 228, ty + 15 + (i * 7) % 12, 14, 1, '#b87448'); } }
        const Y = low ? 112 : 108 - Math.sin(k0 * Math.PI) * 8, glow = u < 1.7; if (glow) { BGX.glow(g, 114, Y - 30, 40, '#fff0a0', 0.55); for (let i = 0; i < 10; i++) { const k = (u * 0.9 + i / 10) % 1, x = 114 + Math.sin(i * 2.6 + k * 3) * 28; r(x, Y - k * 70, 1, 3, '#fff4b8'); r(x - 1, Y - k * 70 + 1, 3, 1, '#ffe070'); } }
        // 頭上的光圈：人跳下去了，它還留在原地，過一會兒才掉下來套在帽子上
        const hk = R.sg(u, 2.9, 3.35), hy = u < 2 ? Y - 62 : low ? -30 + hk * hk * 84 : Y - 62 + (top - (-6)) * 0.4 - dv * 60, tilt = hk >= 1 ? 0.22 : 0; const ring = (f) => { for (let i = 0; i < 64; i++) { const n = i / 64 * Math.PI * 2; if ((Math.sin(n) > 0) !== f) continue; const x = Math.cos(n) * 15, y = Math.sin(n) * 4; r(114 + x, hy + y + x * tilt, 2, 2, i % 9 === Math.floor(u * 12) % 9 ? '#ffffff' : f ? '#ffd848' : '#e0a828'); } };
        if (u < 2 || low) ring(false);
        if (!low) R.boss(g, S, u < 1.7 ? { x: 96, y: Y, l: [4, 11], r: [7, 11], eye: 'happy', blush: 1 } : { x: 96, y: Y, spin: dv > 0 ? 180 : 0, l: [0, 8], r: [11, 8], eye: 'wide', mouth: '#7a2a24' }); else { const e = (u - 2.55) % 0.5; R.boss(g, S, { x: 96, y: Y, l: [3, 12], r: e < 0.25 ? [9, 12] : [7, 10], eye: hk >= 1 && u < 3.55 ? 'wide' : 'happy', blush: 1, mouth: u > 2.8 ? R.chewing(u) : '#7a2a24', held: e < 0.25 ? R.sticks(g, 3, 120, 94, q.fc) : R.sticks(g, 3, 116, 86, q.fc) }); }
        if (u < 2 || low) ring(true); if (ty < 150) { if (low) { r(0, ty + 8, 228, 30, '#a4643a'); r(0, ty + 8, 228, 2, '#dc9c64'); r(0, ty + 10, 228, 1, '#c07c4a'); for (let i = 0; i < 9; i++) r((i * 47) % 228 - 12, ty + 13 + (i * 5) % 14, 26, 1, '#8c5230'); } R.plate(g, q, 114, ty + 16, low ? 2 : 2, low ? Math.max(0.3, 0.85 - (u - 2.55) * 0.3) : 0.85); }
        if (low) for (let i = 0; i < 6; i++) { const k = R.sg(u, 2.55, 3.05); if (k < 1) R.smoke(g, 114 + (i - 2.5) * (18 + k * 16), ty + 8 - k * 8, k, 0.8); } if (u > 1.65 && u < 2.05) { Cook228.mark(g, 130, Y - 72, '!'); for (let i = 0; i < 5; i++) { const s = Math.sin(u * 20 + i) > 0 ? 2 : 1; r(114 + (i - 2) * 8 - s, 122 - (i % 2) * 5, s * 2 + 1, 1, '#fff4b0'); r(114 + (i - 2) * 8, 122 - (i % 2) * 5 - s, 1, s * 2 + 1, '#fff4b0'); } }
      } },
  },
  // ---------- 副審手上的東西 ----------
  // 詩人的紙：n 寫了幾個字（直的寫，由右到左），blot 滴下去的墨漬
  sheet(g, x, y, n, blot = 0) {
    const R = Duel239, r = (a, b, w, h, c) => R.rr(g, x + a, y + b, w, h, c); r(-16, 1, 33, 12, '#7c4c28'); r(-16, 0, 32, 12, '#fffaf0'); r(-16, 11, 32, 1, '#d8c8a8'); for (const a of [-16, 14]) { r(a, 0, 2, 12, '#ece0c4'); r(a + (a < 0 ? 1 : 0), 0, 1, 12, '#c8b48c'); } for (let i = 0; i < 6; i++) r(-13 + i * 5, 1, 1, 10, '#f0c0b0');
    for (let i = 0; i < Math.min(15, n); i++) { const a = 9 - Math.floor(i / 3) * 5, b = 1 + (i % 3) * 3.4, k = Math.floor(BG43.hash(i, 3, 7) * 4); r(a, b, 3, 1, '#2c2420'); r(a + (k & 1), b + 1, k > 1 ? 1 : 2, 1, '#2c2420'); r(a + (k > 1 ? 2 : 0), b + 2, 1 + (k & 1), 1, '#4c403a'); } if (blot > 0) { BGX.disc(g, x + 6, y + 6, blot, '#2c2420'); r(6 + blot, 7, 2, 1, '#2c2420'); r(4 - blot, 4, 1, 1, '#2c2420'); }
  },
  // 飛起來的一張詩稿，f 翻到哪一面
  leaflet(g, x, y, f) { const r = (a, b, w, h, c) => Duel239.rr(g, x + a, y + b, w, h, c); for (let j = 0; j < 7; j++) { const o = f ? Math.floor(j / 2) : 3 - Math.floor(j / 2); r(o, j, 10, 1, j > 5 ? '#d8c8a8' : '#fffaf0'); if (j && j < 6) for (const a of [2, 5, 8]) if ((j + a) % 4) r(o + a, j, 1, 1, '#5a4c44'); } },
  // 銅錢，f 轉到第幾格
  coin(g, x, y, f) { g.drawImage(Duel239.spr('銅錢' + (f & 3), 11, 11, (G, c) => { const w = [3.6, 2.4, 0.6, 2.4][f & 3]; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = Math.hypot(i / w, j / 3.8); if (d <= 1 || (w < 1 && i === 0 && Math.abs(j) < 4)) G.put(5 + i, 5 + j, c(d > 0.7 && w > 1 ? (i + j < 0 ? '#fff0a0' : '#c8881c') : '#ffcc3c')); } if (w > 3) for (const [a, b] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) G.put(5 + a, 5 + b, c('#6c4008')); G.rim(c('#6c4008')); }), Math.round(x) - 5, Math.round(y) - 5); },
  // 食盒：竹篾編的，上下兩條木框，旁邊搭著一塊藍布
  basket(g, x, y) {
    g.drawImage(Duel239.spr('食盒', 32, 22, (G, c) => {
      const w = ['#8a5a28', '#b07c3c', '#d0a05c', '#e8c084'].map(c), m = ['#4c2810', '#7c4820', '#a8683a'].map(c), au = Duel239.GOLD.map(c), b = ['#234a80', '#3a68a8', '#6494d0'].map(c);
      for (let y = 5; y < 20; y++) for (let x = 2; x < 29; x++) { const v = Math.floor(x / 3), k = (Math.floor(y / 2) + v) % 2; G.put(x, y, y < 8 ? m[y === 5 ? 2 : y === 6 ? 1 : 0] : y > 16 ? m[y === 17 ? 2 : y === 18 ? 1 : 0] : w[k ? (x % 3 === 0 ? 1 : 2) : y % 2 ? 0 : x % 3 === 1 ? 3 : 1]); }
      for (const x of [2, 3, 27, 28]) for (const y of [5, 6, 7, 17, 18, 19]) G.put(x, y, au[y === 5 || y === 17 ? 4 : y > 17 ? 1 : 3]); for (let x = 5; x < 26; x++) G.put(x, 4, c('#2c1608'));
      for (let i = 0; i < 11; i++) for (let j = 0; j < 9 - Math.abs(i - 4) * 0.7; j++) G.put(16 + i, 3 + j, b[(i + j * 2) % 6 === 0 ? 2 : j < 1 ? 2 : i > 7 ? 0 : 1]); G.rim(c('#3a1c08'));
    }), Math.round(x) - 16, Math.round(y) - 20);
  },
  // 和尚的缽
  alms(g, x, y) { g.drawImage(Duel239.spr('缽', 28, 16, (G, c) => { const p = ['#1c1a18', '#34302c', '#544e46', '#7c7466', '#aca290', '#dcd4c0'].map(c); for (let i = -11; i <= 11; i++) { const u = i / 11.5, h = Math.sqrt(1 - u * u); for (let j = 0; j < 10 * Math.pow(h, 0.7); j++) { const l = u < -0.55 ? 2 : u < -0.3 ? 4 : u < 0.2 ? 3 : u < 0.65 ? 2 : 1; G.put(14 + i, 3 + h * 1.8 + j, p[Math.max(0, l - (j > 6 ? 1 : 0) - (j === 2 ? 1 : 0))]); } for (let j = -h * 1.8; j <= h * 1.8; j++) G.put(14 + i, 3 + j, p[j > h * 1.8 - 1 ? 5 : j < -h * 1.8 + 1 ? 3 : 0]); } G.rim(c('#141210')); }), Math.round(x) - 14, Math.round(y)); },
  // 一條跳起來的青花魚：a 是頭往上（負）或往下（正）斜多少，s 1 朝右、-1 朝左，f 尾巴擺哪一邊
  mackerel(g, x, y, s, a, f) {
    const im = Duel239.spr('青花魚' + f, 36, 18, (G, c) => {
      const p = ['#16304c', '#24547c', '#3c80ac', '#84bcd4', '#d8ecf0', '#ffffff'].map(c), h = (t) => 5.4 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t * 0.94 + 0.04))), 0.75);
      for (let i = 0; i < 26; i++) { const t = i / 25, w = h(t), m = 9 + (t < 0.4 ? (f ? 1 : -1) * Math.pow(1 - t / 0.4, 2) * 1.6 : 0); for (let j = -w; j <= w; j++) { const v = j / (w || 1); G.put(7 + i, m + j, p[v < -0.72 ? 0 : v < -0.05 ? ((i + Math.round(j * 1.6) + 40) % 5 < 2 ? 0 : v < -0.4 ? 1 : 2) : v < 0.2 ? 3 : v < 0.62 ? ((i + Math.round(j)) % 3 ? 4 : 3) : 5]); } }
      const m = 9 + (f ? 1.6 : -1.6); for (let i = 0; i < 6; i++) for (let j = 0; j <= 1 + i * 0.3; j++) { G.put(7 - i, m - i * 0.9 - j + 1, p[j ? 1 : 2]); G.put(7 - i, m + i * 0.9 + j - 1, p[j ? 1 : 2]); } for (let i = 0; i < 6; i++) { G.put(17 + i, 2 + (i > 3 ? 1 : 0), p[1]); G.put(17 + i, 3, p[2]); G.put(18 + i * 0.7, 15 - (i > 4 ? 1 : 0), p[3]); }
      for (let j = -3; j < 4; j++) G.put(26 - (Math.abs(j) > 2 ? 1 : 0), 9 + j, p[j < 0 ? 0 : 2]); for (const [a, b] of [[28, 7], [29, 7], [28, 8], [29, 8]]) G.put(a, b, p[5]); G.put(29, 8, c('#0c1018')); G.put(31, 10, c('#1c3448')); G.rim(c('#0e2034'));
    });
    for (let i = 0; i < 36; i++) g.drawImage(im, i, 0, 1, 18, Math.round(x) + (s > 0 ? i - 18 : 17 - i), Math.round(y - 9 + (i - 18) * a), 1, 18);
  },
  // 跳出來的一小塊料，n 是第幾塊
  crumb(g, q, x, y, n) { const L = Duel239.bitsOf(q.r); Duel239.bit(g, L[n % L.length], x, y, n); },
  // 飄上去的藥草葉子
  herbs(g, C, u) { for (let i = 0; i < 4; i++) { const k = (u * 0.5 + i / 4) % 1; g.globalAlpha = Math.min(1, (1 - k) * 2); Duel239.bit(g, i % 2 ? 'veg' : 'scallion', C - 17 + i * 11 + Math.sin(k * 7 + i) * 3, 54 - k * 36, Math.floor(k * 6 + i)); } g.globalAlpha = 1; },
  // ---------- 副審：喜歡（up）和不喜歡（down） ----------
  // 每一段 [說的話, 演的樣子(g, u, X 左邊, C 中間, S, q) → { p 姿勢, f 畫在桌子前面的, nob 不畫桌上那碗 }, 聲音]
  SIDE: {
    gourmet: { up: [['別跟我說話，我在吃。', '這火候，沒炒過幾百回出不來。', '好！掌勺的跟這道菜是老交情了。'], (g, u, X, C, S, q) => { const f = Math.floor(u * 10) % 2; return { nob: 1, p: { l: [4, 11], r: f ? [7, 9] : [8, 11], eye: 'shut', mouth: f ? '#6a2a24' : null, y: 95 + f }, f: (g) => { Duel239.cup(g, C, 83 + f, q.fc, 1); for (let i = 0; i < 4; i++) { const k = (u * 1.6 + i / 4) % 1; if (k < 0.9) Duel239.crumb(g, q, C + (i % 2 ? 1 : -1) * (7 + k * 17), 68 - Math.sin(k * 3) * 17 + k * 10, i + Math.floor(k * 5)); } } }; }, 'ex_slurp'],
      down: [['這道菜跟掌勺的還不太熟吧？', '火候差一點。回去再多做幾回。', '嗯……這是第幾次做？'], (g, u, X, C) => ({ p: { eye: 'shut', x: X + Math.round(Math.sin(u * 12)) * (u < 1.1 ? 1 : 0), r: [10, 13], l: [2, 13] }, f: (g) => Cook228.mark(g, C + 12, 26, '…') }), 'prop_wood'] },
    master: { up: [['好手勢！這一手我練了十年！', '這麼難的菜，居然一點都沒走樣！', '等一下教我，剛才那一下是怎麼弄的？'], (g, u) => { const f = Math.floor(u * 9) % 2; return { p: { l: f ? [5, 11] : [3, 11], r: f ? [6, 11] : [9, 11], eye: 'happy', y: 95 - f } }; }, 'in_applause'],
      down: [['……忍住。我不進灶房。', '這個，我徒弟第一天就會了。', '就這樣？我袖子都捲好了。'], (g, u, X, C) => ({ p: { x: X + (Math.floor(u * 20) % 2), l: [2, 14], r: [9, 14], eye: 'shut', skin: '#f0a088' }, f: (g) => { for (const s of [-1, 1]) { const k = (u * 1.7) % 1; Duel239.smoke(g, C + s * (15 + k * 9), 56 - k * 12, k, 0.8); } } }), 'in_huff'] },
    poet: { up: [['等等再上菜，我還沒寫完！', '這個時節，就該吃這個！', '有了有了！下一句也有了！'], (g, u, X, C) => { const f = Math.floor(u * 11) % 3; return { nob: 1, p: { l: [3, 13], r: [8 + f, 13], eye: 'star' }, f: (g) => { const R = Duel239, n = Math.floor(u * 11), a = n < 15 ? C + 11 - Math.floor(n / 3) * 5 : C + 14, b = n < 15 ? 92 + (n % 3) * 3 : 88; R.sheet(g, C, 88, n); R.thin(g, a, b - 1, a + 3, b - 15, '#5c2c14', 1); R.thin(g, a + 1, b - 1, a + 4, b - 15, '#c08048', 1); R.rr(g, a, b - 3, 2, 3, '#f0e8d8'); R.rr(g, a, b - 1, 1, 2, '#1c1614'); for (let i = 0; i < 3; i++) { const k = (u * 0.7 + i / 3) % 1; R.leaflet(g, C - 22 + i * 16 + Math.sin(k * 8) * 6, 62 - k * 54, Math.floor(k * 9) % 2); } } }; }, 'st_write'],
      down: [['這個季節吃這個？這一頁先空著。', '寫不出來……一個字都寫不出來。', '外面是什麼天氣，盤子裡好歹也配合一下。'], (g, u, X, C) => ({ nob: 1, p: { r: [6, 10], l: [3, 13], eye: 'shut' }, f: (g) => { const R = Duel239, k = R.sg(u, 0.35, 0.6); R.sheet(g, C, 88, 0, k < 1 ? 0 : 1 + Math.min(2, Math.floor((u - 0.6) * 4))); if (k > 0 && k < 1) R.rr(g, C + 6, 74 + k * k * 18, 1, 2, '#2c2420'); } }), 'prop_paper'] },
    rich: { up: [['好！這一盤端出來就是有面子！', '多少錢？我全包了！', '我家宴客就缺這一道！'], (g, u, X, C) => ({ p: { l: [0, 8], r: [11, 8], eye: 'happy', y: 95 - Math.abs(Math.sin(u * 7)) * 3 }, f: (g) => { for (let i = 0; i < 9; i++) { const k = (u * 0.9 + i / 9) % 1; Duel239.coin(g, C - 22 + (i * 17) % 44, 18 + k * 76 - (k > 0.88 ? Math.sin((k - 0.88) * 26) * 5 : 0), Math.floor(u * 12 + i)); } } }), 'prop_coin'],
      down: [['就這樣？連一片金箔都沒有？', '這個……我家門房也吃這個。', '盤子倒是挺乾淨的。'], (g, u, X, C, S, q) => { const h = Duel239.hop(u, 0.1, 1.9); return { nob: 1, p: { l: [4, 10 - Math.round(h * 2)], r: [7, 10 - Math.round(h * 2)], eye: 'wide' }, f: (g) => Duel239.cup(g, C, 96 - h * 44, q.fc, 1) }; }, 'prop_cup'] },
    folk: { up: [['這味道對！我包一點回去給老伴。', '跟我娘做的一個味兒！', '踏實！吃了肚子暖和。'], (g, u, X, C, S, q) => { const f = Math.floor(u * 6) % 2; return { nob: 1, p: { l: [f ? 3 : 5, 13], r: [f ? 9 : 7, 13], eye: u % 0.9 < 0.45 ? 'side' : 'happy' }, f: (g) => { const R = Duel239; R.cup(g, C - 17, 100, q.fc, Math.max(0.2, 1 - u * 0.5)); for (const o of [0, 0.5]) { const k = (u * 1.8 + o) % 1; R.crumb(g, q, C - 16 + k * 22, 90 - Math.sin(k * 3.1) * 15, Math.floor(u * 1.8 + o) * 3 + Math.floor(k * 4)); } R.basket(g, C + 7, 101); } }; }, 'prop_cloth'],
      down: [['這麼花俏，筷子要從哪裡下去？', '好看是好看，吃得飽嗎？', '這一盤要用掉我幾天的菜錢啊？'], (g, u, X, C) => ({ p: { r: [10, 12 + Math.floor(u * 4) % 2], l: [2, 13], x: X + Math.round(Math.sin(u * 5) * 2), eye: 'wide' }, f: (g) => Cook228.mark(g, C + 10, 26, '?') }), 'prop_wood'] },
    monk: { up: [['阿彌陀佛。貧僧還要一缽。', '清清爽爽，走一天的路都不累了。', '善哉善哉。鍋底還有沒有？'], (g, u, X, C) => ({ nob: 1, p: { l: [3, 8], r: [8, 8], eye: 'happy', y: 95 + Math.round(Duel239.hop(u, 0.7, 1.1) * 4) }, f: (g) => Duel239.alms(g, C, 50 + Duel239.hop(u, 0.7, 1.1) * 4) }), 'st_woodfish'],
      down: [['善……善哉。水、水在哪裡？', '貧、貧僧的舌頭不見了……', '阿彌陀佛。佛祖沒看見，沒看見。'], (g, u, X, C) => ({ p: { skin: '#f07a60', eye: 'wide', l: [1, 9], r: [10, 9 + Math.floor(u * 8) % 2], mouth: '#5a1c1c' }, f: (g) => { Duel239.sweat(g, C - 14, 46, u); Duel239.sweat(g, C + 12, 44, u + 0.4); Duel239.steam(g, C, 40, u * 1.7, 4, 7, ['#fff0e8', '#ffd0bc', '#f0a088']); } }), 'in_huff'] },
    escort: { up: [['夠味！這才下得了飯！', '痛快！吃完能再走一趟鏢！', '就是這個味！再來三碗飯！'], (g, u, X, C) => ({ p: u < 0.25 ? { l: [1, 9], r: [11, 8] } : { l: [2, 14], r: [11, 8], eye: 'happy', mouth: '#7a2a24', y: 95 - Duel239.hop(u, 0.25, 0.5) * 5 } }), 'in_slam'],
      down: [['鹽呢？誰把鹽扣下來了？', '這菜是不是還沒放料？', '我拿這個餵馬，馬都會回頭看我一眼。'], (g, u, X, C, S, q) => ({ p: { r: [10, 13], l: [1, 10], flip: (Math.floor(u * 2.6) % 2 === 1) !== q.me, eye: 'side' }, f: (g) => Cook228.mark(g, C + 10, 26, '!') }), 'prop_blade'] },
    child: { up: [['我還要！我還要！', '甜甜的！我可以帶回家嗎？', '我以後要住在這裡！'], (g, u, X) => { const h = Math.abs(Math.sin(u * 8)); return { p: { y: 95 - h * 16, l: [0, 8], r: [11, 8], eye: 'star', mouth: '#7a2a24' } }; }, 'st_joy'],
      down: [['呸。……我有小聲一點了。', '嘴巴好痛！娘——！', '我不要了，給叔叔吃。'], (g, u, X, C, S, q) => ({ p: { eye: 'shut', mouth: u < 1 ? '#e0605a' : null, l: [3, 13], r: [8, 13], y: 95 + (u < 0.8 ? Math.floor(u * 10) % 2 * 2 : 0) }, f: (g) => { if (u < 1) for (let i = 0; i < 5; i++) { const k = (u * 2 + i / 5) % 1; Duel239.crumb(g, q, C + (q.me ? -1 : 1) * k * 24, 70 + k * k * 24 - i, i); } } }), 'st_sniff'] },
    doctor: { up: [['這一碗比我開的藥還管用。', '以後藥方直接寫菜名算了。', '好，臉色都紅潤起來了。'], (g, u, X, C) => ({ p: { r: [6, 11], l: [3, 13], eye: 'happy', y: 95 + Math.round((Duel239.hop(u, 0.2, 0.6) + Duel239.hop(u, 0.9, 1.3)) * 3) }, f: (g) => Duel239.herbs(g, C, u) }), 'st_spark'],
      down: [['辣成這樣。吃完都別走，我來扎針。', '舌頭伸出來我看看。……果然上火了。', '這一盤吃下去，明天我的生意就來了。'], (g, u, X, C) => ({ p: { r: [11, 8], l: [2, 13], eye: u > 0.6 ? 'happy' : '', held: (cell, x, y, AX, AY) => { const R = Duel239, a = AX + x * 3 + 1, b = AY + y * 3; R.rr(g, a, b - 14, 1, 14, '#ffffff'); R.rr(g, a + 1, b - 13, 1, 13, '#8c9cb4'); R.rr(g, a, b - 4, 2, 4, '#d8a838'); } }, f: (g) => { const k = (u * 1.2) % 1; if (k < 0.4) { const x = C + 16, y = 50; Duel239.rr(g, x - 3, y, 7, 1, '#ffffff'); Duel239.rr(g, x, y - 3, 1, 7, '#ffffff'); } } }), 'prop_blade'] },
    sailor: { up: [['鮮！跟剛撈上船的一樣！', '閉上眼睛，我還以為自己在船上！', '就這一口，出海三天都值得！'], (g, u, X, C) => { const k = u * 1.6 % 1; return { p: { l: [2, 10], r: [9, 10], eye: 'happy', mouth: '#7a2a24' }, f: (g) => { const R = Duel239, d = Math.floor(u * 1.6) % 2 ? 1 : -1, x = (C > 185 ? C - 5 : C < 43 ? C + 5 : C) + d * (k - 0.5) * 20, y = 62 - Math.sin(k * Math.PI) * 36; for (let i = 0; i < 5; i++) { const w = k + i * 0.05; if (k < 0.7) R.rr(g, x - d * (12 + i * 4), y + 8 + i * 3 + w * 14, i % 2 ? 1 : 2, 2, i % 2 ? '#ffffff' : '#9cd4ec'); } R.mackerel(g, x, y, d, -Math.cos(k * Math.PI) * 0.62, Math.floor(u * 9) % 2); } }; }, 'x_splash'],
      down: [['這魚下船幾天了？……沒有魚？', '海呢？我怎麼吃不到海？', '少一個字。鮮！'], (g, u, X, C, S, q) => ({ nob: 1, p: { l: [4, 10], r: [7, 10], eye: u < 1 ? 'shut' : 'wide', y: 95 + (u < 1 ? Math.floor(u * 8) % 2 : 0) }, f: (g) => { Duel239.cup(g, C, 84, q.fc, 1); if (u > 1) Cook228.mark(g, C + 12, 26, '?'); } }), 'st_sniff'] },
    tea: { up: [['總算有人記得，吃飯要配一口茶。', '香！這一壺誰都別跟我搶。', '倒得好，一滴都沒有糟蹋。'], (g, u, X, C, S, q) => { const e = Math.abs(C - 114) > 70 ? (C > 114 ? -1 : 1) : C > 114 ? 1 : -1; return { nob: 1, p: Object.assign({ eye: 'happy' }, (e > 0) === !!q.me ? { l: [1, 9], r: [8, 13] } : { r: [10, 9], l: [3, 13] }), f: (g) => { const R = Duel239, k = R.eo(R.sg(u, 0, 0.35)), full = R.sg(u, 0.35, 1.5), x = C - e * 9, p = R.kettle(g, C + e * 14, 58 - k * 7, k * 0.62, 0, -e); R.cup(g, x, 100, '#c8b050', full); if (k === 1 && full < 1) R.pour(g, p[0], p[1], x, 91, u, '#c8b050'); if (full > 0.5) R.mist(g, x, 88, u, 3, 4); } }; }, 'st_pour'] },
    homesick: { up: [['我想起來了！出了村口往東走！', '就是這個味……我娘也是這樣做的。', '我要回家！……我吃完再回去。'], (g, u, X, C) => ({ p: { y: 95 - Duel239.eo(Duel239.sg(u, 0.1, 0.3)) * 10, r: [12, 9], l: [1, 13], eye: 'star', mouth: '#7a2a24' }, f: (g) => { if (u < 1) Cook228.mark(g, C - 6, 14, '!'); } }), 'st_joy'] },
    herbal: { up: [['這味藥下得好，是跟我買的吧？', '藥味一點都不苦，你們怎麼辦到的？', '改天來我鋪子，算你們便宜一點。'], (g, u, X, C) => ({ p: { r: [7, 10], l: [3, 13], eye: 'happy' }, f: (g) => Duel239.herbs(g, C, u) }), 'st_sniff'],
      down: [['一味藥都沒放。那我就不多嘴了。', '可惜，差那麼一片當歸。', '我帶了藥材來，怎麼都沒有人問我？'], (g, u, X) => ({ p: { l: [6, 12], r: [5, 12], eye: 'side' } }), 'prop_cloth'] },
  },
  // 副審輪流反應，一次一位：沒加沒扣的就安靜地吃。主審在旁邊照剛才的心情繼續
  sides(g, S, q, u) {
    const R = Duel239, hi = q.cls === 'r3' || q.cls === 'r4', lo = q.cls === 'r0' || q.cls === 'r1', who = S.sides.filter((s) => R.sideOf(q, s)), A = S.sides.map((s, i) => { const T = R.sideOf(q, s), v = u - who.indexOf(s) * 1.6; return T && v >= 0 ? T[1](g, v, R.spot(S, q, [146, 188][i]), R.spot(S, q, [146, 188][i]) + 18, S, q) : { p: { mouth: R.chewing(u), eye: 'shut' } }; });
    R.table(g, S, q, { main: hi ? R.bite(g, S, q, u % 1.1) : lo ? { eye: 'shut', l: [6, 13], r: [5, 13] } : { l: [2, 13], r: [9, 13] }, dish: { n: hi ? 0.6 - Math.floor(u / 1.1) * 0.15 : lo ? 0.9 : 0.75 }, side: (s, i) => A[i].p, nob: (s, i) => A[i].nob, chef: hi ? { eye: 'happy' } : lo ? { eye: 'shut', m: 'wind', l: [2, 13], r: [9, 13] } : {}, front: (g) => { for (const a of A) if (a.f) a.f(g); } });
  },
  sideOf(q, s) { const v = q.P[`〈${s.name}〉`] || 0, T = Duel239.SIDE[s.id]; return v && T ? T[v > 0 ? 'up' : 'down'] || null : null; },
  // ---------- 上秤 ----------
  // 評分的項目從小到大放，落後的那邊先放，所以領先會一直換
  order(S) {
    const L = S.q.map((q) => q.sc.parts.filter(([, v]) => v).map(([k, v]) => ({ k, v })).sort((a, b) => Math.abs(a.v) - Math.abs(b.v))), run = [0, 0], out = [];
    S.q.forEach((q, i) => { if (q.sc.mul !== 1) L[i].push({ k: q.sc.note, mul: q.sc.mul }); });
    while (L[0].length || L[1].length) { const i = !L[0].length ? 1 : !L[1].length ? 0 : run[0] <= run[1] ? 0 : 1, c = L[i].shift(); run[i] = c.mul ? run[i] * c.mul : run[i] + c.v; out.push(Object.assign(c, { i, a: Math.max(0, Math.round(run[0])), b: Math.max(0, Math.round(run[1])) })); }
    return out;
  },
  scale(g, S, u) {
    const R = Duel239, a = S.tilt * 0.3, L = 68, d = S.lead, wait = S.hold === 1;
    g.drawImage(R.near(), 0, 0); R.dim(g, wait ? 0.45 : 0.12); if (S.hold === 2 && d) R.rays(g, S.t, d > 0 ? 46 : 182, 74, 0.5, 130, '#ffe49a'); R.pillar(g, S.tilt, S.t);
    // 主審站在秤桿前面扶著，眼睛跟著重的那一邊跑
    R.who(g, null, S.J.look, { x: 96, y: wait ? 107 : 106, k: 3, air: 1, flip: d > 0, eye: wait ? 'shut' : S.hold === 2 ? (d ? 'happy' : 'wide') : d ? 'side' : '', t: S.t, l: wait ? [4, 9] : [0, 8], r: wait ? [7, 9] : [11, 8] }); if (wait) R.sweat(g, 136, 62, S.t);
    g.drawImage(R.desk(12), 0, 98); R.beam(g, a, L);
    S.q.forEach((q, i) => {
      const s = i ? 1 : -1, ex = 114 + s * L * Math.cos(a), ey = 28 + s * L * Math.sin(a), y = ey + 40; R.chain(g, ex, ey + 3, ex - 1, y - 3); R.pan(g, ex, y, 0); BGX.disc(g, Math.round(ex), Math.round(ey), 4, '#3a2208'); BGX.disc(g, Math.round(ex), Math.round(ey), 3, '#e6b646'); R.rr(g, ex - 2, ey - 2, 2, 2, '#fffbe0'); R.rr(g, ex, ey, 1, 1, '#7c1c14');
      R.plate(g, q, ex, y + 1 - S.jump[i], 2, 0.9, q.kit === 'plate');
      // 元寶一個一個往兩邊堆高，中間留給菜
      const n = Math.min(10, S.pile[i]); for (const j of [8, 9, 4, 5, 6, 7, 0, 1, 2, 3]) if (j < n) R.ingot(g, ex + [-18, 18, -8, 8, -20, 20, -12, 12, -17, 17][j], y + [1, 1, 3, 3, -4, -4, -3, -3, -9, -9][j] - Math.round(S.jump[i] / 2)); R.pan(g, ex, y, 1); for (const c of [-24, 24]) R.chain(g, ex, ey + 3, ex + c, y);
      for (const f of S.fall) if (f.i === i) { const k = Math.min(1, (S.t - f.t) / 0.16); if (k < 1 && f.c > 0) R.ingot(g, ex + f.x, y - 56 + k * 50, f.big ? 2 : 1); }
      // 扣分：一個元寶翻著跟斗滾出秤盤，在掌勺的人頭上敲一下再彈走
      const off = S.fall.filter((f) => f.i === i && f.c < 0 && S.t - f.t < 0.7).map((f) => (S.t - f.t) / 0.7), bonk = off.some((z) => z > 0.55 && z < 0.95), cx = i ? 212 : 16;
      const w = d === (i ? -1 : 1); R.who(g, q.id, q.look, { x: i ? 200 : 4, y: bonk ? 124 : 122, flip: !!i, t: S.t, eye: bonk ? 'x' : wait ? 'shut' : w ? 'happy' : d ? 'wide' : '', l: wait ? [5, 11] : w ? [0, 8] : [2, 12], r: wait ? [6, 11] : w ? [11, 8] : [9, 12] }); if (!w && d && !wait) R.sweat(g, i ? 204 : 24, 90, S.t);
      for (const z of off) { const hit = z > 0.55, p = hit ? (z - 0.55) / 0.45 : z / 0.55, sx = ex + s * 18; g.save(); try { g.translate(Math.round(hit ? cx + s * p * 20 : sx + (cx - sx) * p), Math.round(hit ? 84 - Math.sin(p * 2.4) * 13 + p * p * 16 : (y - 6) * (1 - p) + 84 * p - Math.sin(p * Math.PI) * 12)); g.rotate(s * Math.floor(z * 9) * Math.PI / 2); R.ingot(g, 0, 5); } finally { g.restore(); } }
    });
    R.heads(g, S, 6);
  },
  // ---------- 開場、做菜、端上去、結果 ----------
  // 還沒做、做完的時候灶上放什麼
  idle(g, q) {
    const R = Duel239, k = q.way.C.board ? '點心' : q.way.c; R.tk = q.t; R.stove(g, q);
    if (k === '炒菜') R.wok(g, 0); else if (['湯羹', '飯麵', '悶'].includes(k)) R.pot(g, '#8a8f98'); else if (k === '燒烤') R.grate(g, q.t); else if (k === '甜品') R.syrup(g, q.t);
    else if (k === '蒸燉') { R.wok(g, -3); for (let i = 0; i < 4; i++) R.tier(g, 49, 39.5 - i * 5.6); R.cap(g, 63, 24); } else { R.board(g); if (k === '茶酒') R.cup(g, 64, 46, '#e8ecf2', 0); }
  },
  open(g, S, u) {
    const R = Duel239, b = R.hop(u, 0.75, 1.25);
    R.stage(g, S, (q) => { R.idle(g, q); R.me(g, q, { y: 65, l: b > 0.2 ? [5, 11] : [2, 12], r: b > 0.2 ? [6, 11] : [9, 12], m: b > 0.4 ? 'wind' : 'idle', eye: b > 0.3 ? 'shut' : '' }); }, (i) => ({ l: [4, 12], r: [7, 12] }));
    const w = Math.round(116 * (1 - R.eo(R.sg(u, 0.05, 0.6)))); if (w > 1) { const im = R.curtain(); g.drawImage(im, w - 116, 0); g.save(); try { g.translate(228, 0); g.scale(-1, 1); g.drawImage(im, w - 116, 0); } finally { g.restore(); } }
  },
  cooking(g, S, u) {
    const R = Duel239; R.stage(g, S, (q) => R.cook(g, q, u), (i) => ({ eye: (u + i * 0.7) % 2.3 < 0.12 ? 'shut' : u > 3.9 && i % 2 === 0 ? 'wide' : '', flip: (u + i) % 3 > 1.5 }));
    for (const c of S.cuts) if (u >= c.a && u < c.b) R.cutin(g, S, c.q, (u - c.a) / (c.b - c.a), u);
  },
  // 特寫的底：中間亮、上下暗，淡淡的捲雲紋。C 是 [暗, 中, 亮]
  cutBack(k, C) {
    return Duel239.back('特寫' + k, 320, 128, (g, r, P) => {
      P.ditherGrad(g, 0, 64, [P.shade(C[0], -0.35), C[0], P.mix(C[0], C[1], 0.75)]); P.ditherGrad(g, 64, 128, [P.mix(C[0], C[1], 0.75), C[0], P.shade(C[0], -0.35)]);
      const c = P.mix(C[0], C[1], 0.55), d = P.shade(C[0], -0.22), curl = (x, y, z, f) => { for (let a = 0; a < 210; a++) { const t = a / 210 * 11, m = z * (1 - t / 12.5); for (const [o, k] of [[1, d], [0, c]]) { g.fillStyle = k; g.fillRect(Math.round(x + f * Math.cos(t) * m), Math.round(y + Math.sin(t) * m * 0.8) + o, 2, 1); } } for (let a = 0; a < z * 2.4; a++) for (const [o, k] of [[1, d], [0, c]]) { g.fillStyle = k; g.fillRect(Math.round(x + f * (z + a) ), Math.round(y + Math.sin(a * 0.16) * 3) + o, 1, 1); } };
      for (let i = 0; i < 10; i++) { const x = i * 32 + 8, y = 26 + (i * 37) % 80, z = 7 + (i * 5) % 6, f = i % 2 ? 1 : -1; curl(x, y, z, f); curl(x - f * z * 1.5, y + z * 0.7, z * 0.6, -f); }
    });
  },
  // 斜斜切進來的特寫：把那一邊的灶台放大兩倍，換成細圖（hi）
  cutin(g, S, q, v, u) {
    const R = Duel239, s = q.me ? 1 : -1, off = Math.round((-(1 - R.eo(R.sg(v, 0, 0.16))) + Math.pow(R.sg(v, 0.86, 1), 2)) * 250 * s), y = (x) => (q.me ? 1 : -1) * -0.06 * (x - 114), sig = !q.me && q.sig, C = sig ? ['#7a5410', '#a87c1c', '#f0d060'] : q.me ? ['#1c3c60', '#2c5c8c', '#a8d8f8'] : ['#601c18', '#8c342a', '#f8b8a0'];
    R.dim(g, 0.4 * R.sg(v, 0, 0.12) * (1 - R.sg(v, 0.86, 1)));
    g.save();
    try {
      g.translate(off, 0); const band = (t) => { g.beginPath(); g.moveTo(-6, t + y(-6)); g.lineTo(234, t + y(234)); g.lineTo(234, 114 + y(234)); g.lineTo(-6, 114 + y(-6)); g.closePath(); g.save(); g.clip(); }; band(14);
      const im = R.cutBack(sig ? 2 : q.me ? 0 : 1, C), ox = Math.round(((-s * u * 40) % 320 + 320) % 320); g.drawImage(im, ox - 326, 0); g.drawImage(im, ox - 6, 0);
      for (let i = 0; i < 26; i++) { const h = (i * 7919) % 97 / 97, w = 26 + h * 64, x = Math.round(((i * 53 - s * u * (220 + h * 260)) % 330 + 330) % 330 - 70), z = 5 + i * 4.6, a = s > 0 ? 0 : 1, c = i % 4 ? C[1] : C[2]; g.globalAlpha = 0.45; R.rr(g, x, z, w, 1, c); g.globalAlpha = 0.9; R.rr(g, x + a * w * 0.45, z, w * 0.55, 1, c); if (i % 3 === 0) R.rr(g, x + a * w * 0.66, z + 1, w * 0.34, 1, c); } g.globalAlpha = 1;
      g.restore(); for (const b of [14, 113]) { BGX.line(g, -6, b + y(-6), 234, b + y(234), '#ffffff', 2); BGX.line(g, -6, b + y(-6) + (b < 50 ? -2 : 2), 234, b + y(234) + (b < 50 ? -2 : 2), C[2], 1); }
      band(-20); if (q.me) g.translate(0, -16); else g.translate(228, -16); g.scale(q.me ? 2 : -2, 2); R.hi = 1; try { R.cook(g, q, u); R.pdraw(g, q); } finally { R.hi = 0; } g.restore();   // 人和鍋子可以衝出上面那條邊
    } finally { g.restore(); }
  },
  serve(g, S, u) {
    const R = Duel239, k = R.sg(u, 0.05, 0.85), put = u > 0.95, f = Math.floor(u * 10) % 2;
    R.stage(g, S, (q) => {
      R.tk = q.t; R.stove(g, q); const x = 17 + 36 * R.eo(k);
      R.me(g, q, put ? { x, l: [5, 11], r: [6, 11], m: u < 1.25 ? 'wind' : 'idle', eye: u < 1.25 ? 'shut' : '' } : { x, y: 65 - (k < 1 ? f : 0), walk: k < 1 ? 1 + f : 0, l: [5, 12], r: [10, 12], over: (cell, X, Y) => { R.dome(g, X + 22, Y + 25, 1); R.rr(g, X + 12, Y + 25, 20, 2, '#ffffff'); } });
    }, () => ({ eye: put ? 'wide' : '' }), () => { if (put) for (const x of [98, 130]) R.dome(g, x, 82 - R.hop(u, 0.95, 1.1) * 3, 1); });
  },
  over(g, S, u) {
    const R = Duel239, w = S.win; S.cheer = w ? 0.35 + 0.65 * (1 - R.sg(u, 0.4, 2.4)) : 0.2;
    R.stage(g, S, (q) => {
      const me = q.me ? 1 : -1, won = w === me, h = won ? Math.abs(Math.sin(u * 5.2)) * (u < 3 ? 9 : 3) : 0; R.idle(g, q);
      R.me(g, q, won ? { y: 65 - h, l: [0, 8], r: [11, 8], eye: 'happy', mouth: '#7a2a24' } : w ? { m: 'wind', l: [2, 13], r: [9, 13], eye: 'shut' } : { l: [2, 12], r: [8, 9], eye: 'side' }); if (!won && w) R.sweat(g, 40, 32, S.t);
    }, (i) => (i ? { l: [5, 11 - (Math.floor(u * 8) % 2)], r: [6, 11 - (Math.floor(u * 8) % 2)], eye: 'happy' } : { r: w ? (w > 0 ? [9, 12] : [12, 9]) : [9, 12], l: w > 0 ? [-1, 9] : [2, 12] }), () => { S.q.forEach((q, i) => { const x = i ? 130 : 98; if (w === (i ? -1 : 1)) BGX.glow(g, x, 76, 16, '#ffe080', 0.7); R.plate(g, q, x, 83, 1, 0.7, q.kit === 'plate'); }); });
  },
  // ---------- 三道都比完：揭曉 ----------
  dark() { if (!Duel239.MASK) { const v = document.createElement('canvas'); v.width = 228; v.height = 128; Duel239.MASK = v.getContext('2d'); } return Duel239.MASK; },
  last(g, S, u) {
    const R = Duel239, T = 3.1, on = u >= T, w = S.win, v = u - T, team = (L, s) => L.forEach((c, i) => {
      const x0 = s > 0 ? 8 + i * 25 : 196 - i * 25, won = w === s, star = c.top && on && won, z = v * 2.6 / Math.PI, th = star ? Math.abs(Math.sin(v * 2.6)) : 0, cx = s > 0 ? 33 : 171, lie = L.length < 2 ? 0 : z % 2 < 1 ? -90 : -90 + Math.floor(z % 1 * 4) * 90;
      R.who(g, c.id, c.look, star ? { x: cx, y: 100 - th * 42, air: 1, spin: lie, l: [0, 8], r: [11, 8], eye: 'happy', mouth: '#7a2a24', t: S.t } : on && won ? { x: L.length > 1 ? x0 + (x0 < cx ? 3 : -3) : x0, y: 118 - Math.abs(Math.sin(v * 5.2)) * 3, flip: x0 > cx, l: [1, 7], r: [11, 7], eye: 'happy', t: S.t }
        : on && w ? { x: x0, y: 118, flip: s < 0, m: 'wind', l: [2, 13], r: [9, 13], eye: 'shut', t: S.t } : on ? { x: x0, y: 118, flip: s < 0, l: [5, 11], r: [6, 11], m: v % 2 < 0.8 ? 'wind' : 'idle', eye: 'happy', t: S.t } : { x: x0, y: 118, flip: s < 0, l: [5, 11], r: [6, 11], eye: u > 1.6 && c.top ? 'shut' : '', t: S.t }); });
    S.cheer = on ? (w > 0 ? 1 : 0.45) * (1 - 0.55 * R.sg(v, 1, 4)) : 0;
    g.drawImage(R.hall(), 0, 0); R.crowd(g, S); R.bench(g, S, (i) => (i ? { eye: on ? 'happy' : '' } : on ? { y: 84, l: w > 0 ? [-1, 9] : w < 0 ? [2, 12] : [-1, 9], r: w < 0 ? [12, 9] : w > 0 ? [9, 12] : [12, 9], mouth: v < 1.6 ? '#7a2a24' : null } : { y: 84, flip: Math.floor(u * 1.4) % 2 === 1, l: [4, 12], r: [7, 12] }));
    if (!on) {   // 全暗，兩道燈來回晃
      const q = R.dark(); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 228, 128); q.globalAlpha = 0.8 * R.sg(u, 0, 0.35); q.fillStyle = '#08040a'; q.fillRect(0, 0, 228, 128); q.globalAlpha = 1; q.globalCompositeOperation = 'destination-out';
      for (const [x, p] of [[114 + Math.sin(u * 3.1) * 78, 0], [114 - Math.sin(u * 3.1 + 0.4) * 78, 1]]) { q.beginPath(); q.moveTo(114 + (p ? 40 : -40), -6); q.lineTo(x - 24, 112); q.ellipse(x, 112, 24, 9, 0, Math.PI, 0, true); q.closePath(); q.fill(); }
      team(S.us, 1); team(S.them, -1); R.heads(g, S, 4); g.drawImage(q.canvas, 0, 0); return;
    }
    if (w) { const x = w > 0 ? 45 : 183; R.rays(g, S.t, x, 84, 0.42, 150, '#fff0b0'); }
    team(w > 0 ? S.them : S.us, w > 0 ? -1 : 1); team(w > 0 ? S.us : S.them, w > 0 ? 1 : -1); R.heads(g, S, 4);
  },
  // ---------- 觀眾 ----------
  // 夥伴在二樓喊的：[看人做菜的時候, 贏了一道的時候]
  FAN: {
    player: ['大家加油！', '贏了贏了！'], lian: ['火候到了，可以起鍋了呀！', '贏了呢！阿蓮手都拍紅了。'], qing: ['上啊！別輸給那口鍋！', '好耶！這一道是我們的！'], mo: ['步驟一步都沒錯，穩住。', '在下算過，這一道該贏。'],
    miao: ['吶吶，鍋裡的菜在笑耶！', '贏了！青苗去告訴後院的樹！'], shan: ['穩住！手別抖！', '好！俺就知道！'], jiu: ['呵呵，奴家都聞餓了。', '哎呀，奴家可沒有偷偷幫忙喔。'], tie: ['火再大一點！對，就是這樣！', '贏啦！火色剛剛好！'],
    xuan: ['要不要我先替大家試一口？', '贏了贏了！剩下的歸我！'], jinling: ['手腕放鬆！連這個都要我教嗎？', '哼，本來就該贏。'], shenyan: ['別看對面，看自己的鍋。', '證據都在盤子裡了。'], ruyan: ['各位看官，好戲在後頭！', '這一段，我今晚就說給客人聽！'],
    aishan: ['香味都飄到沙海去了！', '哈哈哈！好！再來一道！'], yan: ['手很穩。', '嗯，贏得乾淨。'], xiefu: ['鍋溫正常。請繼續。', '結論：這一道，勝利。'], lubu: ['衝啊！吾在上面看著！', '哈哈哈！痛快！'],
    yaoguang: ['心跳得好快呀。這就是緊張嗎？', '胸口又暖起來了呀。'], baizhi: ['別慌，先喘口氣。', '贏了就好。手有沒有燙到？'], moyu: ['……好香。', '……好。'], aniu: ['加油！柴俺都劈好了！', '嘿嘿，贏了！俺肚子也餓了！'],
    sunpo: ['慢慢來，不急。', '好好好，都有出息。'], haire: ['海風都沒有這麼香。', '三百年來，我頭一次喊這麼大聲。'], mohui: ['別急，時間還夠。', '這一刻，我會好好記住。'], tiangu: ['加糖！加糖啦！', '嘻嘻，贏啦！今天吃糖慶祝！'],
    hailao: ['給老子站穩了！', '哈哈哈！老子嗓子都喊啞了！'], zhongwan: ['……我可以喊大聲一點嗎？', '贏了！……啊，我太大聲了。'], guqu: ['鍋鏟的拍子對了。', '這一道，真好聽。'], hongxiao: ['手腕轉快一點！再快一點！', '看得我腳都癢了！'],
    xiaoqi: ['各位看官，別眨眼啊！', '贏啦！有錢的捧個錢場！'], qiushui: ['……火的聲音變了，快好了。', '……贏了。晚上我去撈魚。'], laohuai: ['不急，火到了自然就熟。', '好，好。熟得剛剛好。'], huiming: ['阿彌陀佛，貧僧肚子叫了。', '善哉。……貧僧剛才拍手了嗎？'],
    xueshou: ['本座沒有在緊張。', '本座……咳，還不錯。'], shiguang: ['這一手，我還沒看過呢。', '真好，今天也值得記下來。'],
  },
  TOWN: {
    start: ['開始了開始了！', '前面的坐下啦，後面看不到！', '借過借過，我的位子在前面。', '誰踩到我的腳？', '我連午飯都沒吃，就等著聞這個。'],
    cook: ['好香啊……', '那把刀快到看不見了！', '我家那口鍋怎麼就甩不起來？', '看得我口水都流下來了。', '噓，別吵到掌勺的。', '這一手我回家也要試試。', '我押左邊！', '我押右邊！', '靠近一點，聞一聞也好。'],
    bad: ['哎呀！', '小心小心！', '那個還能吃嗎？', '我不敢看了……'],
    hi: ['連評審都吃成這樣！', '我也要一盤！', '分我聞一下就好！', '那盤還有剩嗎？', '我聞著就飽了……不對，更餓了！'],
    lo: ['有那麼難吃嗎？', '快倒杯茶過去！', '看得我都不餓了。', '評審好辛苦。'],
    swap: ['追上了！', '又換邊了！', '我心臟受不了！', '別眨眼！', '超過去了！', '啊！又翻過來了！', '兩邊咬得好緊！', '那根秤桿不會斷吧？', '我押的能改嗎？'],
    hold: ['快說啊！', '到底是哪一邊？', '急死我了！', '秤別抖，別抖啊……', '我不敢喘氣了。'],
    win: ['雲來客棧！雲來客棧！', '我就說吧！', '好！', '贏得漂亮！', '今天的酒我請！'],
    lose: ['唉……', '可惜啊。', '就差那麼一點。', '下回再贏回來！'],
    tie: ['一樣重？', '平手！那我押的錢算誰的？', '再秤一次！'],
  },
  looks(n) { const K = Object.keys(GUEST_TYPES), out = []; for (let i = 0; i < n; i++) out.push(Sim.makeGuestLook(GUEST_TYPES[U.pick(K)])); return out; },
  // 一場比賽的觀眾：左邊二樓先坐沒上場的夥伴，右邊先坐對手帶來的人
  match(D) {
    const on = D.rounds.map((r) => r.chef), fans = State.joined().filter((id) => !on.includes(id) && LOOKS[id] && State.available(id)), kin = [], seen = new Set();
    if (D.ch.look) { seen.add(D.ch.name); } for (const r of D.rounds) if (!seen.has(r.opp.chef)) { seen.add(r.opp.chef); if (r.opp.look) kin.push(r.opp.look); }
    const me = fans.includes('player') ? ['player'] : [], L = [...me, ...U.shuffle(fans.filter((x) => x !== 'player'))].slice(0, 9), T = Duel239.looks(26 - L.length), up = [];
    for (let i = 0; i < 9; i++) { const f = i < 5, x = f ? 2 + i * 14 : 9 + (i - 5) * 14, y = f ? 15 : 8, id = L[i]; up.push(id ? { id, look: LOOKS[id], x, y } : { look: T.pop(), x, y }); }
    for (let i = 0; i < 9; i++) { const f = i < 5; up.push({ look: (i < kin.length && kin[i]) || T.pop(), x: 158 + (f ? i * 14 : 7 + (i - 5) * 14), y: f ? 15 : 8 }); }
    up.sort((a, b) => a.y - b.y);
    return { used: new Set(), said: new Set(), up, low: Array.from({ length: 8 }, (_, i) => ({ look: T.pop(), x: -8 + i * 31 + (i % 2) * 3 })) };
  },
  pick(L, used) { const A = L.filter((x) => !used.has(x)), x = U.pick(A.length ? A : L); used.add(x); return x; },
  // 有人喊一句：k 是 TOWN 的種類；fan 是夥伴那兩句的第幾句（沒寫就一定是鎮上的人）
  yell(S, k, fan) {
    const M = Duel239.M, W = (S.segs[S.at] || {}).k === 'weigh', E = /drum|reveal/.test((S.segs[S.at] || {}).k), at = (f) => (W ? [(S.yl = !S.yl) ? 78 : 150, 125] : E ? [(S.yl = !S.yl) ? 104 : 124, S.yl ? 104 : 120] : [f.x + 6, f.y + 6]);   // 上秤的時候上面有分數和秤盤，喊的話放在下面的人群
    const F = M.up.filter((f) => f.id && Duel239.FAN[f.id] && !M.said.has(f.id + fan)), f = fan != null && F.length && Math.random() < 0.72 ? U.pick(F) : null;
    if (f) { M.said.add(f.id + fan); f.j = S.t + 1.4; Duel239.cry(S, ...at(f), Gender.tx(Duel239.FAN[f.id][fan], f.id), 'fan', 1900); return; }
    const o = U.pick(M.up.filter((x) => !x.id)) || M.up[0]; o.j = S.t + 1; Duel239.cry(S, ...at(o), Duel239.pick(Duel239.TOWN[k].concat(Duel241.town(S, k)).filter((t) => t !== '就差那麼一點。' || S.D.close), M.said), '', 1700);
  },
  // 畫面上的小泡泡：(x,y) 是畫布上的點
  cry(S, x, y, text, cls = '', ms = 1700) {
    const box = document.querySelector('#modal .du-cry'); if (!box || S.still) return;
    const old = box.querySelectorAll('span:not(.sd)'); if (old.length > 2 && cls !== 'sd') old[0].remove();
    const e = document.createElement('span'); e.className = cls; e.textContent = text; e.style.bottom = `${(1 - y / 128) * 100}%`; if (x < 76) e.style.left = `${Math.max(1, x / 228 * 100 - 6)}%`; else if (x > 152) e.style.right = `${Math.max(1, (1 - x / 228) * 100 - 6)}%`; else { e.style.left = `${x / 228 * 100}%`; e.classList.add('mid'); }
    box.appendChild(e); if (e.offsetTop < 2) { e.style.bottom = 'auto'; e.style.top = '2px'; } setTimeout(() => e.remove(), ms);
    // 新的一句蓋到舊的，就把舊的收掉
    const at = (a) => { const w = a.offsetWidth, l = a.offsetLeft - (a.classList.contains('mid') ? w / 2 : 0); return [l, a.offsetTop, l + w, a.offsetTop + a.offsetHeight]; }, n = at(e);
    for (const a of [...box.children]) if (a !== e && !a.classList.contains('sd')) { const o = at(a); if (n[0] < o[2] && o[0] < n[2] && n[1] < o[3] && o[1] < n[3]) a.remove(); }
  },
  // ---------- 一道菜從頭到尾 ----------
  // 掌勺的人和菜。P 是評分項目
  quad(D, rd, me) {
    const sc = me ? rd.sc : rd.opp, rid = me ? rd.rid : rd.opp.rid, score = me ? rd.mine : rd.theirs, P = Object.fromEntries(sc.parts), ch = D.ch;
    return { me, rid, r: RECIPE[rid], sc, P, score, cls: D.reactCls(score), id: me ? rd.chef : null, look: me ? LOOKS[rd.chef] || LOOKS.player : rd.opp.look || ch.look || LOOKS.judge, name: me ? State.name(rd.chef) : rd.opp.chef, way: Duel239.way(RECIPE[rid]),
      tag: me ? '雲來客棧' : rd.opp.lead && rd.opp.chef === ch.name ? '主廚' : ch.name, kit: me ? rd.kit : rd.opp.kit || null, sig: !me && rd.opp.sig, weak: !me && rd.opp.weak, bad: (P['手藝不足'] || 0) <= DUEL_BADHAND, parts: [], t: 0 };
  },
  // 一段：k 名稱、d 演幾秒、draw、ev（第一欄是秒數，會照時間排好）
  seg(k, d, draw, ev) { return { k, d, draw, ev: ev.filter(Boolean).sort((a, b) => a[0] - b[0]), i: 0 }; },
  segs(S) {
    const R = Duel239, [m, o] = S.q, say = (q) => (q.bad ? q.way.bad : q.way.say), L = [], J = S.J.name;
    // 兩段特寫，各自拍到最精彩的那一下（出糗的就拍出糗），所以兩邊的動作各自挪時間；出糗的那一邊排後面
    const [x, y] = m.bad && !o.bad ? [o, m] : [m, o]; S.cuts = [{ q: x, a: 1.3, b: 2.75 }, { q: y, a: 3.2, b: 4.65 }]; for (const c of S.cuts) c.q.z = [c.a, c.q.bad ? 2.15 : c.q.way.C.hi];
    const quiet = (q, ev) => ev.map((e, i) => [i ? R.when(q, e[0]) : Math.max(0.05, R.when(q, e[0])), ...(e[1] === 's' ? ['s', e[2], (e[3] == null ? 0.9 : e[3]) * (q.me ? 1 : 0.6)] : e.slice(1))]).filter((e) => e[0] >= 0);
    const O = Duel241.cue(S, 'open', R.M.used), V = Duel241.cue(S, 'serve', R.M.used);   // 開場和上菜演哪一種
    L.push(R.seg('open', 1.7, O.draw, [[0, 'do', () => R.say(S, '', O.say(S))], ...(O.ev || []), [0.1, 's', 'prop_cloth', 0.8], [0.35, 'do', () => R.rib(S)], [0.35, 's', 'in_gong', 1], [0.75, 'f', () => R.yell(S, 'start')]]));
    L.push(R.seg('cook', 5, R.cooking, [
      ...S.q.flatMap((q) => quiet(q, q.way.C.ev(q))),
      ...S.cuts.flatMap((c) => [[c.a, 'do', () => R.say(S, c.q.name, say(c.q), c.q.me ? 'me' : 'opp')], [c.a, 's', 'flash_soft', 0.5]]),
      ...S.q.filter((q) => q.kit === 'tonic').map(() => [0.2, 's', 'ex_drink', 0.8]), ...S.q.filter((q) => q.kit === 'spice').flatMap(() => [[1.1, 's', 'st_spark', 0.6], [3.4, 's', 'st_spark', 0.6]]),
      [0.3, 'f', () => R.yell(S, 'cook', 0)], [2.1, 'f', () => R.yell(S, 'cook', 0)], [4.4, 'f', () => R.yell(S, 'cook', 0)], ...S.q.filter((q) => q.bad).slice(-1).flatMap((q) => [[R.when(q, 2.75), 'f', () => R.yell(S, 'bad')], [R.when(q, 3.0), 'f', () => { S.shake = 2; }]]),
    ]));
    L.push(R.seg('serve', 1.75, V.draw, [[0, 'do', () => R.say(S, '', V.say(S))], ...V.ev, [0.95, 's', 'inn_plate', 1], [1.0, 's', 'inn_plate', 0.7]]));
    for (const q of S.i === 2 ? [o, m] : [m, o]) {   // 壓軸那一道，對手的先吃
      const T = R.react(S, q), hot = T.pre ? 1.25 : 0, big = q.cls === 'r4', low = q.cls === 'r0' || q.cls === 'r1';
      L.push(R.seg('taste', 2.75, (g, S1, u) => R.taste(g, S, q, u), [[0, 'do', () => R.say(S, J, `掀開${q.name}的「${q.r.name}」，${{ cup: '喝', spoon: '舀' }[q.way.sip] || '夾'}了一口。`, 'act')], [0, 'do', () => { S.eat = q; }], [0.25, 's', 'reveal', 0.8], [0.3, 'f', () => R.lower(0.45, 2300)], [1.45, 's', q.way.sip ? 'ex_drink' : 'ex_eat', 0.8], [1.95, 's', 'in_beat', 0.8], [2.3, 's', 'in_beat', 1]]));
      if (T.pre) L.push(R.seg('pre', hot, (g, S1, u) => R.table(g, S, q, T.pre.draw(g, S, q, u)), [[0, 'do', () => R.say(S, '', T.pre.act.replace('{J}', J), 'act')], ...T.pre.snd.map(([t, n, v]) => [t, 's', n, v]), ...(T.pre.at || []).map(([t, f]) => [t, 'f', () => f(S)])]));
      const Q = T.main, end = big ? 4.0 : 3.5, talk = big ? 1.6 : 1.4;
      L.push(R.seg('react', end, big ? (g, S1, u) => Q.draw(g, S, q, u) : (g, S1, u) => R.table(g, S, q, Q.draw(g, S, q, u)), [[0, 'do', () => R.say(S, '', Q.act.replace('{J}', J), 'act')], ...(Q.snd || []).map(([t, n, v]) => [t, 's', n, v]), ...(Q.at || []).map(([t, f]) => [t, 'f', () => f(S)]),
        [talk, 'do', () => R.say(S, J, T.line, q.cls)], (big || low) && [0.9, 'f', () => R.yell(S, big ? 'hi' : 'lo')], big && [0.05, 's', 'in_applause', 0.8]]));
      const who = S.sides.filter((s) => R.sideOf(q, s));
      if (who.length) L.push(R.seg('sides', 0.7 + who.length * 1.6, (g, S1, u) => R.sides(g, S, q, u), who.flatMap((s, n) => { const T2 = R.sideOf(q, s), i = S.sides.indexOf(s); return [[0.1 + n * 1.6, 'f', () => R.cry(S, R.spot(S, q, [146, 188][i]) + 18, 38, Gender.tx(R.pick(T2[0].concat(Duel241.sideSay(q, s)), R.M.said), 'narr'), 'sd', n < who.length - 1 ? 1500 : 2000)], [0.05 + n * 1.6, 's', T2[2], 0.8]]; })));
    }
    // 上秤：照 S.ord 一項一項放
    const N = S.ord.length, gap = Math.max(0.15, Math.min(0.34, 4 / N)), t0 = 0.55, tH = t0 + N * gap + 0.2, tB = tH + 1.05; let was = 0, sw = 0;
    L.push(R.seg('weigh', tB + 1.1, R.scale, [[0, 'do', () => R.say(S, '', `${J}搬出一座大秤，把兩盤菜放了上去。`)], [0.15, 's', 'in_total', 0.7],
      ...S.ord.flatMap((c, n) => {
        const t = t0 + n * gap, ld = Math.sign(c.a - c.b), up = c.mul ? c.mul > 1 : c.v > 0, flip = was && ld && ld !== was && n > 2 && sw < 3; if (flip) sw++; if (ld) was = ld;
        return [[t, 'do', () => { R.chip(S, n); R.nums(S, c.a, c.b); S.lead = ld; S.pile[c.i] = Math.max(0, S.pile[c.i] + (up ? 1 : -1)); S.tt = Math.max(-1, Math.min(1, (c.b - c.a) / 70)); }], [t, 's', up ? 'in_beat' : 'score_bad', up ? 0.75 : 0.5], [t, 'f', () => { S.fall.push({ i: c.i, t: S.t, c: up ? 1 : -1, x: (n * 7) % 30 - 15, big: c.v >= 30 }); }], !up && [t + 0.39, 's', 'st_woodfish', 0.5], flip && [t + 0.05, 'f', () => R.yell(S, 'swap')]].filter(Boolean);
      }),
      [tH, 'do', () => { S.hold = 1; R.say(S, '', `${J}扶著秤桿，等它自己停下來……`); }], [tH, 's', 'drumroll', 0.9], [tH + 0.1, 'f', () => R.lower(0.25, 1300)], [tH + 0.25, 'f', () => R.yell(S, 'hold')],
      [tB, 'do', () => { S.hold = 2; S.lead = S.win; S.tt = -S.win; R.nums(S, m.score, o.score, 1); }], [tB, 's', 'in_slam', 1], [tB + 0.05, 's', S.win > 0 ? 'score_good' : S.win ? 'score_bad' : 'score_ok', 1], [tB, 'f', () => { S.shake = 5; S.tv = -S.win * 9; S.pop = S.t; Forge217.spark(S, 26, S.win > 0 ? 46 : S.win ? 182 : 114, 84); }]]));
    L.push(R.seg('over', Infinity, R.over, [[0, 'do', () => R.done(S)], [0.02, 's', S.win > 0 ? 'win' : S.win ? 'duel_lost' : 'duel_tie', 1], S.win > 0 && [0.25, 's', 'cheer', 0.9], S.win > 0 && [0.05, 'f', () => R.conf(S, 60, 114, 0, 230)], [0.4, 'f', () => R.yell(S, S.win > 0 ? 'win' : S.win ? 'lose' : 'tie', S.win > 0 ? 1 : null)], S.win > 0 && [1.3, 'f', () => R.yell(S, 'win', 1)]]));
    return L;
  },
  // 挑主審的反應：吃到最好吃的先愣住（PRE）再看見幻覺（DREAM）；犯了忌口、還沒熟的優先演那一段
  react(S, q) {
    const R = Duel239, D = S.D, U0 = R.M.used, cls = q.cls, low = cls === 'r0' || cls === 'r1', self = D.emperor ? null : S.J.self !== undefined ? S.J.self : S.J.look === LOOKS.judge ? '老夫' : null;
    const rough = q.sc.parts.some(([k, v]) => v < 0 && /手藝不足|生疏|火候不足/.test(k)), com = D.comment(S.rd, q.me ? 'me' : 'opp');
    const b = Duel241.band(q.r), L = [...R.SAYS[cls], ...Duel241.SAYS[b][cls], ...(cls === 'r4' && self ? [`${self}活了這把歲數，今天才算吃過飯！`] : []), ...(cls === 'r3' && !rough ? ['好！火候、刀工、滋味，樣樣到位！'] : [])];
    if (cls === 'r4') {
      const want = (D.dm && D.dm.tags) || [], tags = q.r.tags.filter((t) => R.DREAM[t]), A = [...tags.filter((t) => want.includes(t)), ...tags.filter((t) => !want.includes(t)), ...(q.r.tier >= 5 || !tags.length ? ['fly'] : [])], own = Object.keys(R.DREAM).filter((x) => R.DREAM[x].star === b && !U0.has(x)), k = (own.length && Math.random() < 0.4 && U.pick(own)) || A.find((x) => !U0.has(x)) || U.pick(A); U0.add(k);
      return { pre: R.PRE[R.pick(Object.keys(R.PRE).filter((x) => (!R.PRE[x].star || R.PRE[x].star === b) && (!R.PRE[x].if || R.PRE[x].if(S, q))), U0)], main: R.DREAM[k], line: D.zhen(`「${R.pick(L, U0)}」${com}`) };
    }
    const k = low && q.P['犯忌口'] ? 'taboo' : low && q.bad ? Duel241.react('b', S, q, U0) : Duel241.react(cls, S, q, U0), Q = R.REACT[k];
    return { main: Q, line: D.zhen((Q.c === 'x' || k === 'raw' ? '' : `「${Q.say || R.pick(L, U0)}」`) + com) };
  },
  // ---------- 畫面上的字 ----------
  $(s) { return document.querySelector('#modal .du239 ' + s); },
  // 旁白（name 空的）或某個人說的話；cls：me、opp 是哪一邊，act 是動作
  say(S, name, text, cls = '') {
    const e = Duel239.$('.du-say'); if (!e) return; const act = cls === 'act';
    e.className = `du-say ${cls}`; e.innerHTML = `<span>${name ? `<b>${U.esc(name)}</b>` : ''}${act || !name ? `<i>${U.esc(Gender.tx(text, 'narr'))}</i>` : U.esc(Gender.tx(text, 'narr'))}</span>`;
  },
  rib() { const e = Duel239.$('.du-rib'); if (e) e.classList.add('on'); },
  chip(S, n) { const e = Duel239.$(`.du-chips [data-n="${n}"]`); if (e) e.classList.add('on'); },
  nums(S, a, b, end) { const L = document.querySelectorAll('#modal .du239 .du-num'); [a, b].forEach((v, i) => { const e = L[i]; if (!e) return; e.textContent = v; e.classList.add('on'); e.classList.toggle('ld', i ? b > a : a > b); if (end) { e.classList.add('end'); e.classList.toggle('lo', i ? b < a : a < b); } }); },
  lower(k, ms) { try { Snd180.lower(k, ms); } catch (e) { Dbg.err(e, 'v239duel'); } },
  // 這一道比完：總分、誰贏、下一道的按鈕。壓軸比完先不亮總分，留到揭曉
  done(S) {
    S.done = true; const box = document.querySelector('#modal .du239'); if (!box) return; const [m, o] = S.q, w = S.win, D = S.D;
    S.ord.forEach((c, n) => Duel239.chip(S, n)); box.classList.remove('play'); box.classList.add('done');
    box.querySelectorAll('.du-num').forEach((e) => e.classList.remove('on')); box.querySelectorAll('.du-col').forEach((e, i) => { e.classList.toggle('win', w === (i ? -1 : 1)); e.querySelector('.du-pt').textContent = i ? o.score : m.score; });
    const a = S.a0 + m.score, b = S.b0 + o.score, t = box.querySelectorAll('.du-tot'); if (S.i < 2) { t[0].textContent = a; t[1].textContent = b; box.querySelector('.du-bar i').style.width = `${Math.round(a / Math.max(1, a + b) * 100)}%`; } else { t[0].textContent = t[1].textContent = '？'; box.querySelector('.du-bar i').style.width = '50%'; }
    const e = Duel239.$('.du-say'); e.className = `du-say res ${w > 0 ? 'me' : w ? 'opp' : ''}`; e.innerHTML = `<span>${w ? `這一道，<b>${w > 0 ? '雲來客棧' : U.esc(D.ch.name)}</b>${w > 0 ? '勝！' : '勝。'}` : '這一道，兩邊<b>平手</b>。'}（${m.score} : ${o.score}）</span>`;
    box.querySelectorAll('.du-run').forEach((x) => { x.hidden = true; }); const nx = box.querySelector('.du-next'); nx.hidden = false; if (Duel239.top()) nx.focus({ preventScroll: true });
  },
  html(S) {
    const D = S.D, i = S.i, C = DUEL_COURSE[i], col = (q) => `<div class="du-col ${q.me ? 'me' : 'opp'}">
        <div class="du-dish">${iconImg(q.rid, 32)}<div><b>${q.r.name}</b><small>${U.esc(q.name)}</small></div><strong class="du-pt"></strong></div>
        <div class="du-tags"><span class="tier">${'★'.repeat(q.r.tier)}</span>${q.sig ? '<em class="dk-sig">招牌菜</em>' : q.weak ? '<em class="dk-weak">弱項</em>' : ''}${q.kit ? `<em class="dk-kit">${Duel.kitIcon(q.kit, 14)}${DUEL_KIT[q.kit].name}</em>` : ''}</div>
        <div class="du-chips">${S.ord.map((c, n) => (S.q[c.i] !== q ? '' : c.mul ? `<span class="pp ${c.mul < 1 ? 'neg' : 'big'}" data-n="${n}">${U.esc(c.k)} ×${c.mul}</span>` : `<span class="pp ${c.v < 0 ? 'neg' : c.v >= 30 ? 'big' : ''}" data-n="${n}">${U.esc(c.k)} ${c.v > 0 ? '+' : ''}${c.v}</span>`)).join('')}</div>
      </div>`;
    return `<div class="du239 play">
      <div class="du-top"><b>雲來客棧</b><span class="du-tot">${S.a0}</span><div class="du-bar"><i style="width:${S.a0 + S.b0 ? Math.round(S.a0 / (S.a0 + S.b0) * 100) : 50}%"></i></div><span class="du-tot">${S.b0}</span><b>${U.esc(D.ch.name)}</b></div>
      <div class="du-scene" data-act="duelFast"><canvas class="du-cv" width="228" height="128" role="img" aria-label="料理比賽"></canvas><div class="du-rib">第${'一二三'[i]}道・${C.name}${C.w !== 1 ? `<small>×${C.w}</small>` : ''}</div><div class="du-num me"></div><div class="du-num opp"></div><div class="du-cry" aria-hidden="true"></div></div>
      <p class="du-say" aria-live="polite"></p>
      <div class="du-cols">${S.q.map(col).join('')}</div>
      <div class="du-ctrl"><button class="btn du-run" data-act="duelFast">快轉 ▶▶</button><button class="btn du-run" data-act="duelSkip">跳過這一道</button><button class="btn big primary du-next" data-act="duelNext" hidden>${i >= 2 ? '揭曉結果' : '下一道 ▶'}</button></div>
    </div>`;
  },
  round(D) {
    const R = Duel239, i = D.round, rd = D.rounds[i], J = D.judge(), P = D.rounds.slice(0, i); if (!i || !R.M) R.M = R.match(D);
    const q = [R.quad(D, rd, true), R.quad(D, rd, false)], S = { D, i, rd, J, q, sides: ((D.dm && D.dm.side) || []).map((s) => ({ id: s.id, name: D.sideName(s), look: DUEL_JUDGES[s.id].look || LOOKS.judge })), a0: P.reduce((a, x) => a + x.mine, 0), b0: P.reduce((a, x) => a + x.theirs, 0), win: Math.sign(rd.mine - rd.theirs) };
    q.forEach((x) => Duel241.show(x, R.M.used)); S.ord = R.order(S); S.segs = R.segs(S); return R.play(S, R.html(S), q.map((x) => x.rid));
  },
  // ---------- 揭曉 ----------
  final(D) {
    const R = Duel239, rev = D.review(), T = 3.1, w = D.won ? 1 : D.draw ? 0 : -1, seen = new Set(), best = (L, f) => L.reduce((a, b) => (f(b) > f(a) ? b : a)); if (!R.M) R.M = R.match(D);
    const us = [...new Set(D.rounds.map((r) => r.chef))].map((id) => ({ id, look: LOOKS[id] || LOOKS.player })), them = []; for (const r of D.rounds) if (!seen.has(r.opp.chef)) { seen.add(r.opp.chef); them.push({ name: r.opp.chef, look: r.opp.look || D.ch.look }); }
    const a = best(D.rounds, (r) => r.mine), b = best(D.rounds, (r) => r.theirs); us.forEach((c) => { c.top = c.id === a.chef; }); them.forEach((c) => { c.top = c.name === b.opp.chef; });
    const S = { D, J: D.judge(), q: [], sides: ((D.dm && D.dm.side) || []).map((s) => ({ id: s.id, name: D.sideName(s), look: DUEL_JUDGES[s.id].look || LOOKS.judge })), us, them, win: w, ord: [], fin: 1 };
    const rows = D.rounds.map((rd, i) => `<tr class="${rd.mine === rd.theirs ? '' : rd.mine > rd.theirs ? 'w' : 'l'}"><td>${DUEL_COURSE[i].name}</td><td>${RECIPE[rd.rid].name}<small>${U.esc(State.name(rd.chef))}</small></td><td><b>${rd.mine}</b></td><td><b>${rd.theirs}</b></td><td>${RECIPE[rd.opp.rid].name}<small>${U.esc(rd.opp.chef)}</small></td></tr>`).join('');
    const roll = (t, hi) => [t, 'f', () => R.nums(S, ...[D.sumMine, D.sumTheirs].map((n) => (hi ? Math.floor(Math.random() * 900) + 100 : Math.round(Math.min(D.sumMine, D.sumTheirs) * t / 2.6))))];
    S.segs = [R.seg('drum', T, R.last, [[0, 'do', () => R.say(S, '', `${S.J.name}站了起來，看看左邊，又看看右邊。`)], [0.02, 's', 'drumroll', 1], [0.05, 'f', () => R.lower(0.2, 3000)], [1.5, 's', 'drumroll', 1], ...Array.from({ length: 14 }, (_, i) => roll(0.15 + i * 0.1)), ...Array.from({ length: 22 }, (_, i) => roll(1.6 + i * 0.07, 1)), [0.9, 'f', () => R.yell(S, 'hold')], [2.0, 'f', () => R.yell(S, 'hold')]]),
      R.seg('reveal', Infinity, (g, S1, u) => R.last(g, S, u + T), [[0, 'do', () => R.shown(S)], [0.01, 's', 'in_slam', 0.9], [0.05, 's', w > 0 ? 'fanfare' : w ? 'lose' : 'duel_tie', 1], w > 0 && [0.4, 's', 'cheer', 1], w > 0 && [1.6, 's', 'in_applause', 0.8], [0, 'f', () => { S.shake = 5; }], w > 0 && [0.05, 'f', () => R.conf(S, 90, 114, 0, 230)], w > 0 && [1.6, 'f', () => R.conf(S, 70, 114, 0, 230)], w < 0 && [0.05, 'f', () => R.conf(S, 24, 184, 0, 80)],
        [0.5, 'f', () => R.yell(S, w > 0 ? 'win' : w ? 'lose' : 'tie', w > 0 ? 1 : null)], w > 0 && [1.4, 'f', () => R.yell(S, 'win', 1)], w > 0 && [2.4, 'f', () => R.yell(S, 'win', 1)]])];
    return R.play(S, `<div class="du239 fin play ${w > 0 ? 'won' : w ? 'lost' : 'drawn'}">
      <div class="du-scene" data-act="duelFast"><canvas class="du-cv" width="228" height="128" role="img" aria-label="揭曉"></canvas><div class="du-win">${w > 0 ? '守館勝利！' : !w ? '平手' : D.close ? '惜敗……' : '敗北……'}</div><div class="du-num me" data-w="雲來客棧"></div><div class="du-num opp" data-w="${U.esc(D.ch.name)}"></div><div class="du-cry" aria-hidden="true"></div></div>
      <p class="du-say" aria-live="polite"></p>
      <div class="du-after"><table class="ds-table"><tr><th></th><th>我方</th><th colspan="2">分數</th><th>對手</th></tr>${rows}</table>
      ${rev.length ? `<div class="ds-review"><b>${w >= 0 ? '評審講評' : D.close ? '評審講評：只差一點' : '評審講評：輸在哪裡'}</b><ul>${rev.map((t) => `<li>${U.esc(t)}</li>`).join('')}</ul></div>` : ''}</div>
      <div class="du-ctrl"><button class="btn du-run" data-act="duelFast">快轉 ▶▶</button><button class="btn big primary du-next" data-act="duelFinal" hidden>繼續 ▶</button></div>
    </div>`, []);
  },
  shown(S) {
    S.done = true; const D = S.D, box = document.querySelector('#modal .du239'); if (!box) return; box.classList.remove('play'); box.classList.add('done'); Duel239.nums(S, D.sumMine, D.sumTheirs, 1);
    Duel239.say(S, '', S.win > 0 ? '掌勺的被大家抬起來，一次又一次往上拋。' : S.win ? `${D.ch.name}那一邊歡呼了起來。` : '兩邊的人抱了抱拳，誰也沒有輸。'); box.querySelectorAll('.du-run').forEach((x) => { x.hidden = true; }); const nx = box.querySelector('.du-next'); nx.hidden = false; if (Duel239.top()) nx.focus({ preventScroll: true });
  },
  // ---------- 播放 ----------
  top() { return !!document.querySelector('#modal.show .du239'); },
  // 每一段各挑幾格先畫在看不見的小畫布上，大背景和細圖就會存好，真的演到那裡才不會頓一下
  warm(S) {
    const c = document.createElement('canvas'); c.width = 228; c.height = 128; const g = c.getContext('2d'), at = { cook: [0.3, 1.35, 2.1, 3.25, 4.4], taste: [0.02, 1.2], react: [0.02, 0.3, 0.95, 2.4], sides: [0.1, 1.7], drum: [0.5], reveal: [0.1] };
    return S.segs.flatMap((G, n) => (at[G.k] || [0.02]).map((u) => () => { const c0 = S.cheer; g.save(); try { G.draw(g, S, u); } catch (e) { Dbg.err(e, 'v239duel'); } finally { g.restore(); Duel239.hi = 0; S.cheer = c0; } }));
  },
  async play(S, html, rids) {
    const R = Duel239; Object.assign(S, { t: 0, u: 0, at: 0, parts: [], shake: 0, cheer: 0, tilt: 0, tv: 0, tt: 0, hold: 0, lead: 0, pile: [0, 0], jump: [0, 0], fall: [], pop: -9, done: false }); R.cur = S; cancelAnimationFrame(R.raf);
    UI.modal(html, [], { noClose: true, wide: true, cls: 'du239-mod' });
    const cv = document.querySelector('#modal .du-cv'); if (!cv) return; S.g = cv.getContext('2d'); S.g.imageSmoothingEnabled = false;
    await Promise.all(rids.map(R.dish)); if (R.cur !== S) return; S.q.forEach((q) => { q.D = R.DISH[q.rid]; q.fc = q.D.fc; });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { S.still = 1; R.skip(); }
    S.warm = S.still ? [] : R.warm(S); let last = performance.now(); const loop = (now) => {
      if (R.cur !== S || !cv.isConnected) return; const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
      if (S.warm.length && !S.at) { const end = performance.now() + 12; do S.warm.shift()(); while (S.warm.length && performance.now() < end); R.raf = requestAnimationFrame(loop); return; }   // 布幕還關著
      if (!S.still) R.step(S, dt); R.draw(S); R.raf = requestAnimationFrame(loop);
    };
    R.draw(S); R.raf = requestAnimationFrame(loop);
  },
  fire(S, e, quiet) { if (e[1] === 'do') e[2](S); else if (quiet) return; else if (e[1] === 's') Act180.say(e[2], e[3]); else e[2](S); },
  step(S, dt) {
    const R = Duel239, G0 = S.segs[S.at]; S.t += dt; S.u += dt; S.shake = Math.max(0, S.shake - dt * 13); for (const q of S.q) { q.t = S.t; R.pstep(q, dt); } R.pstep(S, dt);
    // 秤桿：像彈簧一樣晃過頭再晃回來
    S.tv += ((S.tt - S.tilt) * 70 - S.tv * (S.hold === 2 ? 7 : 5)) * dt; S.tilt += S.tv * dt; S.tilt = Math.max(-1.25, Math.min(1.25, S.tilt)); const v = S.t - S.pop; S.jump = [0, 1].map((i) => (v < 0.6 && S.win && (S.win > 0) === !!i ? Math.sin(v / 0.6 * Math.PI) * 16 : 0));
    while (G0.i < G0.ev.length && G0.ev[G0.i][0] <= S.u) { const e = G0.ev[G0.i++]; try { R.fire(S, e); } catch (x) { Dbg.err(x, 'v239duel'); } }
    if (S.u >= G0.d) R.go(S);
  },
  // 到下一段；沒做到的事補做（只補 'do'）
  go(S) { const G0 = S.segs[S.at]; while (G0.i < G0.ev.length) Duel239.fire(S, G0.ev[G0.i++], true); if (S.at < S.segs.length - 1) { S.at++; S.u = 0; for (const q of S.q) q.parts = []; } },
  playing() { const S = Duel239.cur; return !!S && !S.done && Duel239.top(); },
  // 快轉：直接到下一段
  fast() { const S = Duel239.cur; if (!Duel239.playing() || S.t < 0.2) return; Sfx.quietUntil = Sfx.now() + 120; Duel239.go(S); Duel239.settle(S); Duel239.step(S, 0); },
  skip() { const S = Duel239.cur; if (!S || S.done) return; Sfx.quietUntil = Sfx.now() + 150; while (S.at < S.segs.length - 1) Duel239.go(S); Duel239.settle(S); if (S.still) { Duel239.go(S); S.u = 0.8; } else Duel239.step(S, 0); },
  settle(S) { S.shake = 0; S.tilt = S.tt; S.tv = 0; S.parts = []; const c = document.querySelector('#modal .du-cry'); if (c) c.textContent = ''; },
  draw(S) {
    const g = S.g; if (!g) return; g.save(); g.globalAlpha = 1; g.clearRect(0, 0, 228, 128);
    try { if (S.shake > 0.3) g.translate(Math.round(S.shake) % 3 - 1, Math.round(S.shake) % 2 ? 1 : -1); S.segs[S.at].draw(g, S, S.u); Duel239.pdraw(g, S); } catch (e) { Dbg.err(e, 'v239duel'); } finally { g.restore(); }
  },
  close() { Duel239.cur = null; Duel239.M = null; Duel239.LAY = null; cancelAnimationFrame(Duel239.raf); },
};
// 兩隻手的位置（Pose39.ops 會叫這一段）：右手記在後層，等手上的東西畫好再疊上去
POSE39_MOTIONS.duel239 = (d) => { const p = Duel239.cp; d.armTo('L', p.l[0], p.l[1]); d.back(() => { const h = d.armTo('R', p.r[0], p.r[1]); Duel239.hand = [h.x, h.y]; }); };
UI.onAct('duelFast', function () { Duel239.fast(); }, 'v239duel');
// 鍵盤：Enter、空白鍵快轉（停在按鈕上就是按那顆按鈕），Esc 也是快轉
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('keydown', (e) => { if (!['Enter', ' ', 'Escape'].includes(e.key) || !Duel239.playing()) return; if (e.key !== 'Escape' && e.target.closest && e.target.closest('.du-ctrl .btn')) return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) Duel239.fast(); }, true);
if (typeof window !== 'undefined') Object.assign(window, { Duel239 });

// ===== [v241group] 第二輪起幾個人一起上門的走位 =====
// 用途：作者 2026-12-31「一次站在門外，把台詞接順，一次三人直接加入」。台詞在 story-07.js 的 R52_SCENE
//  ・每次來的人不一定齊（沒請過的、還沒遇到的不會來），所以站位照這一場真的有說話的人排：由右邊那扇門板旁邊往外站
//  ・ITEM：一開場手上拿著的東西；cue：哪一句做什麼動作（寫法跟其他演出表一樣，不在場的人的動作自動拿掉）
(function () {
  const SPOTS = [{ x: 178, y: 146 }, { x: 201, y: 154 }, { x: 223, y: 146 }, { x: 245, y: 154 }];
  const GROUPS = {
    wood: { when: '誰也不認識誰', who: ['shan', 'aniu', 'sunpo'], item: { shan: 'bundle', aniu: 'pole', sunpo: 'pole' }, cue: [
      [/俺還以為是到家了/, [['emote', 'shan', '?', 1.6]]],
      [/怎麼一開口就叫你乖孫/, [['nod', 'sunpo']]],
      [/俺是來找活做的/, [['jump', 'aniu']]],
      [/有沒有東西要扛/, [['droop', 'aniu', 1.8]]],
      [/分你一半，咱們一起扛/, [['give', 'shan', 'aniu', 'bundle']]],
      [/這捆柴俺扛去後院放/, [['item', 'shan', 'bundle', 2]]],
      [/哪個乖孫先借婆婆一隻手/, [['item', 'sunpo', 'pole', 2.2]]],
      [/婆婆，俺揹妳進去/, [['go', 'aniu', ['near', 'sunpo', -13, 2], { d: 0.2 }]]],
      [/婆婆，妳扶穩了/, [['go', 'shan', ['near', 'sunpo', -13, 2], { d: 0.2 }]]],
      [/就在等你這句話了/, [['jump', 'shan']]],
      [/那俺可以吃五碗嗎/, [['jump', 'aniu']]],
    ] },
    gate: { when: '客棧門口同時來了', who: ['shenyan', 'jinling', 'ruyan'], item: { shenyan: 'book', ruyan: 'token' }, cue: [
      [/例行巡查/, [['item', 'shenyan', 'book', 2.2]]],
      [/我都聞到焦味/, [['headshake', 'jinling']]],
      [/這一項，我也會記下來/, [['item', 'shenyan', 'brush', 2]]],
      [/替那鍋好高湯抱不平/, [['emote', 'jinling', '怒', 1.4]]],
      [/剛才在門口站一下就有了/, [['item', 'ruyan', 'token', 1.8], ['emote', 'ruyan', '♪', 1.8]]],
      [/先說第一回/, [['jump', 'ruyan']]],
      [/我順便抽查一下/, [['nod', 'shenyan']]],
      [/^……巡查看到的/, [['emote', 'shenyan', '汗', 1.8]]],
      [/算了，鍋在哪裡/, [['go', 'jinling', { x: 166, y: 146 }, { face: 'L' }]]],
    ] },
    sign: { when: '看的卻是書生的臉色', who: ['mo', 'baizhi'], face: { baizhi: 'L' }, cue: [
      [0, [['back', 'mo']]],
      [/在下不是來投宿的/, [['back', 'mo', false], ['face', 'mo', 'L']]],
      [/青衫書生的肚子叫了一聲/, [['emote', 'mo', '汗', 2], ['droop', 'mo', 1.6]]],
      [/先喝半碗，別急著吃飯/, [['item', 'baizhi', 'herb', 2], ['seq', ['wait', 0.9], ['go', 'baizhi', ['near', 'player', 14, 6]]]]],
      [/我只是出來問要不要喝湯的/, [['emote', 'player', '!', 1.4]]],
      [/得連喝幾副藥才見效/, [['headshake', 'baizhi']]],
      [/在下會算帳/, [['bow', 'mo']]],
    ] },
    market: { when: '夜市遇到的', who: ['xiaoqi', 'aishan', 'hongxiao', 'tiangu'], item: { xiaoqi: 'plate', aishan: 'bundle', hongxiao: 'bundle', tiangu: 'bowl' }, cue: [
      [/我就是欠你一場雜耍/, [['jump', 'xiaoqi']]],
      [/牠在啃我們菜園的葉子/, [['emote', 'player', '!', 1.6]]],
      [/別慌！牠肯啃/, [['jump', 'aishan']]],
      [/我來看看你們這裡有沒有台子/, [['headshake', 'hongxiao']]],
      [/我在那邊拋碗/, [['loop', 'xiaoqi', 'juggle']]],
      [/肚子咕嚕響了一聲/, [['loop', 'xiaoqi', null], ['emote', 'hongxiao', '汗', 1.8]]],
      [/又從門口走了過去/, [['go', 'tiangu', { x: 296, y: 162 }, { pass: true, face: 'L' }]]],
      [/她一拐彎，直接站到了門口/, [['seq', ['go', 'tiangu', ['near', 'player', 15, 9]], ['give', 'tiangu', 'player', 'bowl']]]],
      [/你們的灶房還缺一個煮甜湯的人/, [['jump', 'tiangu']]],
      [/留下來多耍幾場/, [['jump', 'xiaoqi']]],
    ] },
    river: { when: '補網的那個姑娘提著兩簍活魚', who: ['qiushui', 'hailao'], item: { qiushui: 'bundle', hailao: 'wine' }, cue: [
      [/我就送來了/, [['give', 'qiushui', 'player', 'bundle']]],
      [/他就跟著我走到這裡了/, [['face', 'qiushui', 'R']]],
      [/一定是有什麼要緊的東西忘了拿/, [['headshake', 'hailao']]],
      [/魚會怕/, [['face', 'qiushui', 'R']]],
      [/明天就叫他們挪/, [['jump', 'hailao']]],
      [/一天哪賣得完啊/, [['face', 'qiushui', 'L'], ['emote', 'player', '汗', 1.6]]],
      [/就給老子下酒/, [['item', 'hailao', 'wine', 2.2]]],
    ] },
    tomb: { when: '獵戶提著一隻山雞站在後面', who: ['xuan', 'moyu'], item: { xuan: 'talisman', moyu: 'bundle' }, cue: [
      [/急缺一位.*鎮宅/, [['item', 'xuan', 'talisman', 2]]],
      [/反過來貼，妖怪才看得懂/, [['emote', 'xuan', '汗', 1.8]]],
      [/那是天機不可洩露/, [['emote', 'xuan', '汗', 1.4]]],
      [/這隻山雞給你，換一頓飯/, [['give', 'moyu', 'player', 'bundle']]],
      [/^……嗯。$/, [['nod', 'moyu']]],
      [/可以算在雞的帳上嗎/, [['droop', 'xuan', 1.4]]],
      [/貧道一張符，啪/, [['item', 'xuan', 'talisman', 2], ['glow', 'xuan', '#ffe080', 1.8]]],
      [/我只射了一箭，牠就跑了/, [['item', 'moyu', 'arrow', 2.2]]],
    ] },
  };
  const bare = (l) => (Array.isArray(l) && typeof l[1] === 'string' ? l[1] : '');
  const LIST = Object.values(GROUPS).map((D) => {
    const s = { scene: 'front', auto: false };
    s.when = (lines) => {
      if (!bare(lines[0]).includes(D.when)) return false;
      const ids = D.who.filter((id) => lines.some((l) => l && l[0] === id)), on = (a) => (a[0] === 'seq' ? a.slice(1).every(on) : a.slice(1, 3).every((x) => typeof x !== 'string' || !D.who.includes(x) || ids.includes(x)));
      s.start = [...ids.map((id, i) => ['put', id, SPOTS[i]]), ['face', ids, 'L'], ['put', 'player', 'door'], ['go', 'player', 'midL', { face: 'R' }]];
      s.cue = [
        [0, ids.filter((id) => D.item && D.item[id]).map((id) => ['item', id, D.item[id], 3.4]), 'with'],
        ...D.cue.map(([rx, A]) => [rx, A.filter(on), 'with']),
        [/加入了！$/, [['out', [...ids, 'player'], { to: 'door', gap: 0.4 }]], 'pre'],
      ];
      return true;
    };
    return s;
  });
  // 一月初一早上：阿蓮在灶房後門外看蘿蔔，搬進灶房以後換到大堂，蘇嵐從大門衝進來
  LIST.push({ first: true, when: /蘿蔔剛搬進灶房，大門口就衝進來/, scene: 'kitchen', start: [['hide', 'qing'], ['put', 'lian', { x: 304, y: 178 }], ['face', 'lian', 'R'], ['kneel', 'lian']], cue: [
    ['@lian', [['stand', 'lian'], ['face', 'lian', 'player']], 'pre'],
    [/所以阿蓮想幫忙把蘿蔔搬進去/, [['item', 'lian', 'bundle', 2.4]], 'with'],
    [/那阿蓮就進去看一下下/, [['go', 'lian', { x: 268, y: 150 }]], 'with'],
    [/蘿蔔剛搬進灶房，大門口就衝進來/, [['seq', ['scene', 'f1', { player: 'mid', lian: 'midR' }], ['in', 'qing', { x: 112, y: 154 }, { run: true, face: 'R' }]]], 'with'],
    [/我不是來吃飯的/, [['jump', 'qing']], 'with'],
    [/也是路過的呀/, [['nod', 'lian']], 'with'],
    [/自己倒。汗都滴到門檻上了/, [['item', 'qing', 'cup', 2.6]], 'with'],
    [/好啦，三炷香/, [['emote', 'qing', '汗', 1.6]], 'with'],
    [/這件事以前是不是發生過啊/, [['emote', 'qing', '?', 1.8]], 'with'],
    [/已經想好要怎麼煮了/, [['bow', 'lian']], 'with'],
    [/端菜是順便/, [['jump', 'qing']], 'with'],
  ] });
  Play140.S.unshift(...LIST);
})();
// ===== [v241duel] 料理比賽更多的表演：照菜的星等做菜和試吃，加上隨機的開場、上菜 =====
// 用途：1～3 星演家常的手勢和反應，4～6 星演大菜的絕活和反應，其他的不分星等。畫面和播放都用上面的 Duel239，分數還是 Duel.evaluate 算好的
//  SHOW 做菜（格式和 Duel239.COOK 一樣，多了 star、cats、if、board）、REACT／PRE／DREAM 主審的反應（多了 star）、OPEN 開場、SERVE 上菜
const Duel241 = {
  band(r) { return r.tier >= 4 ? 'hi' : 'lo'; },
  // 從 L 挑一個：這一場演過的不要，前幾場剛看過的也盡量不要。k 是記在存檔裡的分類，n 記幾個；全都演過就回傳 null
  fresh(L, used, k, n) {
    const A = L.filter((x) => !used.has(k + x)); if (!A.length) return null;
    const M = G.duel241 = G.duel241 || {}, old = M[k] = M[k] || [], B = A.filter((x) => !old.includes(x)), x = U.pick(B.length ? B : A);
    used.add(k + x); old.push(x); if (old.length > n) old.splice(0, old.length - n); return x;
  },
  // 這道菜做菜的時候演哪一段：三成照種類原本的做法，其他的先挑照星等的
  show(q, used) {
    const T = Duel241.SHOW, b = Duel241.band(q.r), fit = (k) => (!T[k].cats || T[k].cats.split(' ').includes(q.way.c)) && (!T[k].if || T[k].if(q));
    if (q.bad && Math.random() < 0.8) { const k = Duel241.fresh(Object.keys(T).filter((x) => T[x].poor && fit(x)), used, 'poor', 6); if (k) return Duel241.use(q, k); }   // 廚藝太低的人（下面 [v250poor] 的 POOR）
    const L = Object.keys(T).filter((k) => !T[k].poor && fit(k) && (!T[k].star || T[k].star === b));
    if (Math.random() < 0.3) return; const k = (Math.random() < 0.65 && Duel241.fresh(L.filter((x) => T[x].star), used, 'cook', 9)) || Duel241.fresh(L, used, 'cook', 9); if (k) Duel241.use(q, k);
  },
  use(q, k) { const S = Duel241.SHOW[k], f = (v) => (typeof v === 'function' ? v(q) : v); q.way = Object.assign({}, q.way, { C: S, say: f(S.say), bad: f(S.bad) }); },
  // 主審的反應：同一個等級裡，照星等的放兩份，比較常看到
  react(cls, S, q, used) {
    const T = Duel239.REACT, b = Duel241.band(q.r), L = Object.keys(T).filter((x) => T[x].c === cls && (!T[x].star || T[x].star === b) && (!T[x].if || T[x].if(S, q)));
    return (Math.random() < 0.6 && Duel241.fresh(L.filter((x) => T[x].star), used, cls, 3)) || Duel241.fresh(L, used, cls, 3) || U.pick(L);
  },
  // ---------- 小東西 ----------
  // 轉了角度的東西：at(u, v) 回傳那一點的顏色（細圖的一點，(0,0) 是轉軸），r 半徑；角度分成 48 格存起來。raw 是畫在評審桌上（不縮小）
  turn(g, k, x, y, a, r, at, rim, raw) {
    const R = Duel239, n = ((Math.round(a / Math.PI * 24) % 48) + 48) % 48, d = n * Math.PI / 24, C = Math.cos(d), S = Math.sin(d), im = R.spr(k + n, r * 2, r * 2, (G, c) => { for (let j = 0; j < r * 2; j++) for (let i = 0; i < r * 2; i++) { const X = i - r + 0.5, Y = j - r + 0.5, v = at(X * C + Y * S, Y * C - X * S); if (v) G.put(i, j, c(v)); } G.rim(c(rim)); });
    if (raw) g.drawImage(im, Math.round(x) - r, Math.round(y) - r); else R.put(g, im, x - r / 2, y - r / 2);
  },
  // 菜刀：握把在 (x,y)，刀身往右、刀口朝下
  knife(g, x, y, a) {
    Duel241.turn(g, '菜刀', x, y, a, 34, (u, v) => {
      if (u < 9) return u > -6 && Math.abs(v) < 2.7 ? (v < -1 ? '#d09a60' : v > 1 ? '#5c3418' : Math.abs(u) < 0.8 || Math.abs(u - 5) < 0.8 ? '#f0d080' : '#90582c') : null;
      if (u > 32 || v < -4 || v > 13 - Math.max(0, u - 28) * 0.9) return null; const s = ((u * 0.8 - v) % 15 + 15) % 15;
      return v < -2.6 ? '#59616e' : v > 10.6 ? '#ffffff' : v > 8.8 ? '#dfe7ee' : Math.hypot(u - 28, v + 0.4) < 1.5 ? '#3a404a' : s < 3 ? '#e8eef4' : s < 4.6 ? '#ccd5de' : '#a9b4c0';
    }, '#2a2e38');
  },
  // 雕花的小刀
  graver(g, x, y, a) { Duel241.turn(g, '小刀', x, y, a, 20, (u, v) => (u < 4 ? (u > -8 && Math.abs(v) < 1.9 ? (v < -0.6 ? '#e06c50' : v > 0.8 ? '#7c1c14' : '#b8382c') : null) : u < 6 && Math.abs(v) < 2.6 ? '#f0c850' : u < 18 && v < 1.6 && v > -1.8 + Math.max(0, u - 11) * 0.4 ? (v > 0.4 ? '#ffffff' : v < -0.6 ? '#7c8898' : '#c4d0dc') : null), '#2a2430'); },
  // 調味罐：n 0 紅 1 藍 2 綠；z 大小；open 沒有塞子
  jar(g, x, y, a, n = 0, z = 1, raw, open) {
    const C = [['#7c2014', '#b83c28', '#e06c4c', '#ffbca0'], ['#1c4078', '#3060a4', '#6494d4', '#c4e0f8'], ['#285c34', '#408848', '#74b86c', '#ccf0b8']][n];
    Duel241.turn(g, '罐' + n + z + (open ? 1 : 0), x, y, a, Math.ceil(17 * z), (u0, v0) => {
      const u = u0 / z, v = v0 / z, w = v < -9 ? (v > -14 && !open ? 4.4 : 0) : v < -5.5 ? 5.4 : v < 11 ? 10.4 - Math.pow((v - 3) / 8.5, 2) * 2.6 : 0; if (Math.abs(u) > w) return null;
      if (v < -9) return u < -1 ? '#e8c088' : u > 2 ? '#94602f' : '#c08c50'; if (v < -7.4) return u < 0 ? C[3] : C[2];
      if (Math.abs(u) < 5.4 && v > -2 && v < 7.6) return (Math.abs(u) < 0.7 && v > -0.6 && v < 6) || (Math.abs(u) < 3 && (Math.abs(v - 1.4) < 0.7 || Math.abs(v - 4.4) < 0.7)) ? '#8c2c20' : u < -4.4 || v < -1 ? '#fffaf0' : '#f0e0c0';
      const s = u / w; return s < -0.72 ? C[2] : s < -0.4 ? C[3] : s < 0.34 ? C[2] : s < 0.72 ? C[1] : C[0];
    }, PX.shade(C[0], -0.45), raw);
  },
  // 一根大白蘿蔔：葉子在右邊；bare 沒有葉子
  radish(g, x, y, a, bare, cut = 0) {
    Duel241.turn(g, '蘿蔔' + (bare ? 1 : 0) + cut, x, y, a, 34, (u, v) => {
      const k = (u + 21) / 39; if (k < cut) return null; if (k >= 0 && k <= 1) { const w = (1.4 + 8.8 * Math.pow(k, 0.5)) * (k > 0.86 ? Math.sqrt(1 - Math.pow((k - 0.86) / 0.17, 2) * 0.8) : 1); if (Math.abs(v) <= w) { const s = v / w, e = Math.abs(((u + s * s * 2 + 40) % 7.5) - 3) < 0.5 && s > -0.3; if (cut && k - cut < 0.07) return s < -0.5 ? '#ffffff' : '#f0ece0'; return k > 0.9 ? (s < 0 ? '#d8f0a8' : '#a8cc78') : s < -0.45 ? '#ffffff' : e ? '#d4c8b8' : s < 0.3 ? '#fbf7ee' : s < 0.72 ? '#e8dfd0' : '#cbbfae'; } }
      if (u < -21 && u > -30 && Math.abs(v - (u + 21) * 0.12) < 0.9) return '#d8ccbc';
      if (!bare && u > 16 && u < 32) { const h = 1.6 + (u - 16) * 0.72, q = v / h; if (Math.abs(q) <= 1) { const f = Math.abs(((q * 2.4 + 6) % 1) - 0.5); if (u > 25 && f > 0.36) return null; return f < 0.1 ? '#c8ec94' : (Math.floor(u) + Math.floor(q * 5) + 20) % 3 ? '#4ca03c' : '#2f7430'; } }
      return null;
    }, '#4c4434');
  },
  // 一根羽毛：從 (x,y) 往 a 的方向長 l、半寬 w，越往尖端越往 b 彎；p 由根到尖
  quill(G, x, y, a, l, w, b, p) {
    for (let i = 0; i <= l; i += 0.5) { const k = i / l, d = a + b * k, C = Math.cos(d), S = Math.sin(d), h = w * Math.pow(Math.sin(Math.min(1, k * 0.86 + 0.14) * Math.PI), 0.62); x += C * 0.5; y += S * 0.5; for (let j = -h; j <= h; j += 0.5) { const e = Math.abs(j) / (h || 1); G.put(x - S * j, y + C * j, p[Math.max(0, Math.min(p.length - 1, Math.floor((k * 0.82 + (e > 0.72 ? 0.2 : e < 0.2 ? -0.1 : 0.02)) * p.length)))]); } }
  },
  // 火鳳凰：f 翅膀 0 上 1 平 2 下
  phoenix(f) {
    return Duel239.spr('鳳凰' + f, 220, 150, (G, c) => {
      const Q = Duel241.quill, B = Duel239.ball, p = ['#fffbe0', '#ffe890', '#ffc848', '#ff9a2c', '#f0601c', '#c8301c', '#8c1814'].map(c), q = p.slice(1), X = 110, Y = 74, H = Math.PI / 2;
      for (const [s, l, w, b] of [[-0.62, 52, 3.4, 0.9], [0.62, 52, 3.4, -0.9], [-0.3, 60, 4, 0.5], [0.3, 60, 4, -0.5], [0, 64, 4.4, 0]]) { Q(G, X + s * 8, Y + 12, H - s * 0.7, l, w, b * 0.6, q); }
      for (const s of [-1, 1]) for (const [n0, k, w] of [[9, 1, 4.6], [8, 0.66, 4], [6, 0.4, 3.4]]) for (let i = 0; i < n0; i++) { const z = i / (n0 - 1), up = [-1.18, -0.5, 0.28][f] + z * [1.0, 0.98, 0.9][f], a = s > 0 ? up : Math.PI - up; Q(G, X + s * (7 + z * 3), Y - 7 + z * 11, a, (96 - Math.pow(z - 0.22, 2) * 88) * k, w, s * (f === 2 ? -0.2 : 0.3), k < 0.5 ? p : k < 0.8 ? p.slice(0, 6) : q); }
      B(G, X, Y + 2, 11, 16, [p[4], p[3], p[2], p[1], p[0]], { tex: (x, y) => ((x + Math.floor(y / 3) * 2) % 5 === 0 && y % 3 === 0 ? -0.22 : 0) });
      for (let i = 0; i <= 26; i++) { const k = i / 26, w = 6.4 - k * 2.6; B(G, X + Math.sin(k * 3.1) * 3.4, Y - 10 - i, w, 3, [p[4], p[3], p[2], p[1], p[0]]); }
      for (const [a, l] of [[-2.2, 17], [-1.75, 20], [-1.35, 17]]) Q(G, X - 1, Y - 43, a, l, 2, 0.5, [p[1], p[2], p[4], p[5]]);
      B(G, X, Y - 39, 6.6, 6, [p[3], p[2], p[1], p[0]]); for (let i = 0; i < 6; i++) for (let j = 0; j <= 3 - i * 0.6; j++) { G.put(X + 6 + i, Y - 39 + j + i * 0.3, c('#fff4c0')); G.put(X + 6 + i, Y - 36 + j * 0.3, c('#d88420')); }
      for (const [a, b, v] of [[1, -41, '#5c1008'], [2, -41, '#5c1008'], [3, -41, '#5c1008'], [2, -40, '#ffffff'], [1, -40, '#2c0804'], [3, -40, '#2c0804'], [4, -42, '#5c1008']]) G.put(X + a, Y + b, c(v)); G.rim(c('#6c100c'));
    });
  },
  // 茶煙化成的白鶴（側面，頭朝右）：f 翅膀 0 上 1 平 2 下
  crane(f) {
    return Duel239.spr('白鶴' + f, 132, 96, (G, c) => {
      const Q = Duel241.quill, B = Duel239.ball, w = ['#ffffff', '#ffffff', '#f0f6fb', '#dce8f2', '#bcd0e0'].map(c), k = ['#ffffff', '#f0f6fb', '#dce8f2', '#8c9cb0', '#343c50', '#20263a'].map(c), wing = (x, y, dim) => { for (const [n0, z, P] of [[8, 1, k], [7, 0.6, w]]) for (let i = 0; i < n0; i++) { const e = i / (n0 - 1), a = [-2.3, -2.75, 2.5][f] + e * [0.92, 0.9, -0.95][f]; Q(G, x - e * 7, y, a, (50 - Math.pow(e - 0.3, 2) * 40) * z * dim, 3.4, f === 2 ? 0.2 : -0.2, P); } };
      wing(70, 50, 0.86); for (const y of [0, 3]) for (let i = 0; i < 30; i++) { G.put(48 - i, 57 + y + i * 0.12, c('#4c5468')); G.put(48 - i, 58 + y + i * 0.12, c('#2c3244')); }
      for (let i = 0; i < 5; i++) Q(G, 50, 53 + i * 0.8, Math.PI - 0.25 + i * 0.16, 15, 2.2, 0, k); B(G, 63, 54, 18, 8, [w[4], w[3], w[2], w[0], w[0]], { a: -0.1 });
      for (let i = 0; i <= 34; i++) { const z = i / 34; B(G, 78 + z * 24, 50 - Math.sin(z * 1.5) * 20 - z * 4, 4 - z * 1.6, 3.4 - z * 1.2, z > 0.35 && z < 0.8 ? [c('#20263a'), c('#343c50'), c('#5c6880')] : [w[4], w[2], w[0]]); }
      B(G, 104, 26, 4, 3.4, [w[4], w[2], w[0]]); for (let i = -3; i < 3; i++) for (let j = 0; j < 2; j++) G.put(104 + i, 22 + j, c(j ? '#c82c20' : '#f0584c')); for (let i = 0; i < 13; i++) { G.put(108 + i, 26 + i * 0.12, c('#c8b478')); if (i < 8) G.put(108 + i, 27 + i * 0.12, c('#8c7848')); } G.put(105, 25, c('#141824')); G.put(106, 25, c('#141824'));
      wing(66, 50, 1); G.rim(c('#7c94ac'));
    });
  },
  // 蘿蔔雕的牡丹：f 開到第幾格（0～3）。(x,y) 是花的底下中間
  PEONY: (f) => Duel239.spr('牡丹' + f, 84, 72, (G, c) => {
    const o = [0.42, 0.62, 0.84, 1][f], p = ['#d08098', '#eca8b8', '#fbd0d6', '#fff0ee', '#ffffff'].map(c), w = ['#c8b8b4', '#e4d8d2', '#f8f0ea', '#ffffff', '#ffffff'].map(c), g0 = ['#1c4c20', '#2f7430', '#4ca03c', '#88cc60'].map(c), B = Duel239.ball;
    for (const [a, l] of [[-0.35, 30], [Math.PI + 0.35, 30], [0.25, 24], [Math.PI - 0.25, 24]]) Duel241.quill(G, 42, 58, a, l * (0.6 + o * 0.4), 6, 0.3, [g0[3], g0[2], g0[2], g0[1], g0[0]]);
    for (const [n, r, s, P, ph] of [[9, 25, 11, w, 0], [8, 18, 10, w, 0.4], [7, 12, 8.4, p, 0.1], [6, 6.4, 6.4, p, 0.6]]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + ph, x = 42 + Math.cos(a) * r * o, y = 36 + Math.sin(a) * r * 0.76 * o - (1 - o) * 6; B(G, x, y, s * (0.62 + o * 0.38), s * 0.78, P, { a: a + Math.PI / 2, k: -0.04 + (Math.sin(a) < 0 ? 0.06 : -0.06), tex: (X, Y) => (Math.hypot(X - x, Y - y) > s * 0.62 ? -0.16 : 0) }); }
    B(G, 42, 35 - (1 - o) * 6, 4.4, 3.8, ['#c87818', '#f0b030', '#ffe070', '#fff8c0'].map(c)); G.rim(c('#6c4450'));
  }),
  peony(g, x, y, f, raw) { const im = Duel241.PEONY(f); if (raw) g.drawImage(im, Math.round(x) - 42, Math.round(y) - 62); else Duel239.put(g, im, x - 21, y - 31); },
  // 音符：c 顏色。raw 是畫在評審桌上
  note(g, x, y, c, raw) { const im = Duel239.spr('音符' + c, 18, 20, (G, k) => { const p = [PX.shade(c, -0.25), c, PX.shade(c, 0.45)].map(k); for (let j = 1; j < 15; j++) { G.put(10, j, p[1]); G.put(11, j, p[0]); } for (let i = 0; i < 6; i++) for (let j = 0; j < 4 - i * 0.3; j++) G.put(11 + i * 0.8, 1 + i * 0.9 + j, p[j ? 1 : 2]); Duel239.ball(G, 7.5, 15, 4.6, 3.2, p, { a: -0.4 }); G.rim(k(PX.shade(c, -0.7))); }); if (raw) g.drawImage(im, Math.round(x) - 9, Math.round(y) - 10); else Duel239.put(g, im, x - 4.5, y - 5); },
  // 一閃一閃的十字光
  gleam(g, x, y, s, c = '#fff8c8') { const R = Duel239, w = R.hi ? 0.5 : 1; if (s <= 0) return; for (let i = -s; i <= s; i += w) { const h = Math.max(w, (1 - Math.abs(i) / s) * s * 0.34); R.rr(g, x + i, y - h / 2, w, h, c); R.rr(g, x - h / 2, y + i, h, w, c); } R.rr(g, x - 1, y - 1, 2, 2, '#ffffff'); },
  // 灶上本來的那一鍋（照菜的種類）：up 往上抬幾點，n 鍋裡剩幾塊
  pan(g, q, up = 0, n = 20) {
    const R = Duel239, k = q.way.c, t = q.t, L = R.bitsOf(q.r);
    if (k === '炒菜') R.wok(g, up, 1, q, n);
    else if (k === '燒烤') { R.grate(g, t); if (q.way.stick) for (let i = 0; i < 4; i++) R.stick(g, q.rid, 51 + i * 8, 22.5 - up, 1); else { const y = R.MEAT[q.rid] === 'strip' ? 13 : 26; for (const x of [43, 82]) { R.rr(g, x, y, 1.5, 46 - y, '#5c616c'); R.rr(g, x, y, 0.5, 46 - y, '#c8ccd4'); R.rr(g, x - 0.5, y - 1, 2.5, 2, '#8c929c'); } R.roast(g, q.rid, 63, 27 - up, t * 1.1); } }
    else if (k === '蒸燉') { R.wok(g, -3); for (let i = 0; i < 3; i++) R.tier(g, 49, 39.5 - i * 5.6 - up * (i + 1) * 0.3, i === 2); for (let i = 0; i < 6; i++) R.bit(g, L[i % L.length], 53 + i * 4.2, 28.5 - up * 0.9 - (i % 2), i); R.mist(g, 63, 24 - up, t, 2, 8); }
    else if (k === '甜品') { R.syrup(g, t); R.mist(g, 63, 36, t, 2, 3, '#fff0c8'); }
    else if (k === '點心') { R.board(g); for (let i = 0; i < 4; i++) R.snack(g, q.rid, q.way.own ? q.fc : '#f8ecd0', 51 + i * 8, 43 - Math.max(0, up - (i % 2))); }
    else if (k === '茶酒') { R.board(g); R.cup(g, 64, 46 - up, Duel241.tea(q), 1); if (!up) R.mist(g, 64, 34, t, 2, 3); }
    else { R.pot(g, k === '飯麵' ? '#cfe8ee' : q.fc, -up); if (k === '悶') { R.heap(g, q.r, 63, 36 - up, 10, 18, 6); R.pot(g, q.fc, -up, t, 1); } R.mist(g, 63, 31 - up, t, 3, 6); }
  },
  tea(q) { return q.r.tags.includes('醇') ? '#f4ecd0' : '#e8b45c'; },
  // 東西要落到多高：那一鍋的上緣
  rim(q) { return { 炒菜: 35, 燒烤: 28, 蒸燉: 27, 甜品: 38, 點心: 38, 茶酒: 37 }[q.way.c] || 34; },
  // ---------- 做菜 ----------
  // 座標跟 Duel239.COOK 一樣：人在 x 17、腳底 65，灶 45～82。hi 是特寫從動作的哪裡開始拍；b 是手藝不足出糗過了幾秒（沒有就是 -1）
  SHOW: {
    // ----- 1～3 星：家常的手勢 -----
    chop: {
      star: 'lo', cats: '炒菜 飯麵 湯羹 蒸燉 燒烤 悶', board: 1, hi: 3.1, say: '菜刀剁得像下雨，蘿蔔片排著隊跳進碗裡！', bad: '刀剁得太快，蘿蔔整根彈起來，打中自己的額頭。',
      ev: (q) => [...Array.from({ length: q.bad ? 7 : 12 }, (_, i) => [0.1 + i * 0.3, 's', 'st_woodfish', 0.4]), ...(q.bad ? [[2.4, 's', 'fly_up', 0.6], [2.68, 's', 'st_woodfish', 1]] : [[3.75, 's', 'fly_up', 0.6], [4.22, 's', 'in_spar', 0.7], [4.22, 'f', () => Forge217.spark(q, 14, 48, 38)]])],
      draw(g, q, u, b) {
        const R = Duel239, D = Duel241, k = R.sg(u, 0.1, 3.7), cut = Math.floor(k * 8) / 10, ch = Math.abs(Math.sin(u * 16)), end = u > 3.75 && !q.bad, X = 50 - cut * 19.5;
        R.stove(g, q); R.board(g); if (b < 0 && cut < 0.8) D.radish(g, X + 11, 40.5, 0, 0, cut);
        R.cup(g, 80, 47, '#f4ecdc', 1); for (let i = 0, n = Math.floor(k * 13); i < n; i++) R.bit(g, i % 3 ? 'radish' : 'scallion', 80 + (BG43.hash(i, 1, 4) - 0.5) * 10 * (1 - i / 18), 37.5 - i * 0.55, i);
        if (b < 0 && !end) for (let i = 0; i < 6; i++) { const z = (u * 1.5 + i / 6) % 1; R.bit(g, i % 3 ? 'radish' : 'scallion', 52 + z * 28, 37 - Math.sin(z * Math.PI) * 19 - z * 1, Math.floor(z * 8 + i)); }
        if (b >= 0) {
          const v = R.sg(b, 0, 0.32), w = R.sg(b, 0.32, 0.95), hx = 60 + (29 - 60) * v, hy = 38 - Math.sin(v * Math.PI) * 24 - v * 4;
          R.me(g, q, { l: v < 1 ? [1, 10] : [1, 9], r: v < 1 ? [11, 10] : [10, 8], eye: v < 1 ? 'wide' : 'x', m: v < 1 ? 'idle' : 'wind', held: v < 1 ? (cell, x, y, AX, AY) => D.knife(g, AX + x * 2 + 1, AY + y * 2 + 1, 0.2) : null });
          if (v < 1) D.radish(g, hx, hy, v * 9, 0, 0); else if (w < 1) D.radish(g, 29 - w * 20, 32 - Math.sin(w * Math.PI) * 14 + w * 30, 9 + w * 5, 0, 0); else D.radish(g, 11, 62, 3.4, 0, 0);
          if (v === 1) { R.disc(g, 30, 34.5, 2.2, '#f0605c'); R.disc(g, 29.5, 34, 1, '#ffb0a8'); R.stars(g, 29, 28, q.t); } return;
        }
        if (!end) { R.me(g, q, { l: [2, 12], r: [12, 8 - ch * 2], eye: u > 2.4 ? 'happy' : '', y: 65 - (ch > 0.7 ? 1 : 0), held: (cell, x, y, AX, AY) => D.knife(g, 43, 40 - ch * 5, -0.22 - ch * 0.34) }); return; }
        // 刀往上一拋，轉兩圈，接住以後往案板上一剁
        const v = R.sg(u, 3.75, 4.12), z = R.sg(u, 4.12, 4.22);
        R.me(g, q, z < 1 ? { l: [1, 9], r: [12, 8], eye: 'wide' } : { m: 'act', l: [0, 9], r: [12, 10], eye: 'happy', mouth: '#7a2a24' });
        if (v < 1) D.knife(g, 43 + Math.sin(v * Math.PI) * 3, 42 - Math.sin(v * Math.PI) * 26, -v * Math.PI * 4); else { D.knife(g, 45, 30 + z * 8, 0.35 + z * 0.35); if (z === 1) D.gleam(g, 56, 40, 5 * (1 - R.sg(u, 4.25, 4.75)) + 1.5); }
      },
    },
    bellow: {
      star: 'lo', cats: '炒菜 飯麵 湯羹 蒸燉 燒烤 悶', hi: 3.05, say: '腮幫子一鼓，灶裡的火「轟」的一聲竄上來！', bad: '一口氣吹得太猛，灶裡的灰全撲到自己臉上。',
      ev: (q) => [...[0.45, 1.35, 2.25].filter((t) => !q.bad || t < 2).map((t) => [t, 's', 'in_huff', 0.6]), ...(q.bad ? [[2.35, 's', 'in_huff', 1], [2.38, 'f', () => Forge217.smoke(q, 26, 42, 48, '#5a5450')], [3.0, 's', 'st_sniff', 0.8]] : [[3.1, 's', 'st_sniff', 0.9], [3.5, 's', 'in_huff', 1], [3.56, 's', 'ex_fire', 1], [3.6, 'f', () => Forge217.spark(q, 28, 63, 40)]])],
      draw(g, q, u, b) {
        const R = Duel239, c = u % 0.9, big = q.bad ? 0 : R.hop(u, 3.5, 5.2), last = !q.bad && u > 3.0, blow = last ? u > 3.5 && u < 4.35 : c > 0.42 && c < 0.85, up = last ? R.sg(u, 3.05, 3.4) * (1 - R.sg(u, 3.46, 3.52)) : c < 0.4 ? R.hop(c, 0, 0.42) : 0;
        if (big > 0.05) { R.burn(g, 63, 48, 23, big * 45, q.t); for (const s of [-1, 1]) R.burn(g, 63 + s * 17, 48, 6, big * 26, q.t + s); }
        R.stove(g, q); Duel241.pan(g, q, big * 5 + (big ? Math.sin(q.t * 30) * 0.6 : 0), 20); if (blow) R.burn(g, 63, 68, 13, 17, q.t * 1.4);
        if (b >= 0) { const f = b < 0.25; R.me(g, q, { l: f ? [6, 11] : [0, 9], r: f ? [9, 11] : [11, 9], eye: 'wide', tint: b > 0.12 ? ['#4a4440', 0.72] : null, y: 65 - (b < 0.4 ? 2 : 0), over: b > 0.6 ? (cell) => { cell(5, 9, '#ffffff', 2, 1); } : null }); if (b < 1.4) R.mist(g, 40, 46, q.t * 1.6, 5, 9, '#8c8480'); if (b > 0.3) R.mist(g, 29, 27, q.t, 3, 3, '#8c8480'); return; }
        // 竹子做的吹火筒：從嘴邊斜斜伸到灶口
        const tube = (X, Y) => { const x0 = X + 15, y0 = Y + 19, x1 = X + 34, y1 = Y + 31; for (const [o, k] of [[-1.5, '#d8e88c'], [-0.5, '#a8c850'], [0.5, '#7ca038'], [1.5, '#54742c']]) R.thin(g, x0 - o * 0.4, y0 + o, x1 - o * 0.4, y1 + o, k, 1); for (const z of [0.3, 0.66]) { const x = x0 + (x1 - x0) * z, y = y0 + (y1 - y0) * z; R.thin(g, x + 1, y - 2, x - 1, y + 2, '#3c5420', 1); } if (blow) for (let i = 0; i < 7; i++) { const k = (q.t * 3 + i / 7) % 1; R.rr(g, x1 + k * 11, y1 + k * 7 + (i % 3 - 1) * k * 3, 2.5, 0.5, '#ffffff'); } };
        if (last && u > 4.35) { R.me(g, q, { l: [0, 8], r: [11, 8], eye: 'happy', mouth: '#7a2a24', y: 65 - R.hop(u, 4.35, 4.7) * 5 }); return; }
        R.me(g, q, { m: blow ? 'act' : up > 0.3 ? 'wind' : 'idle', l: [7, 11], r: [9, 12], eye: blow ? 'shut' : up > 0.5 ? 'wide' : '', y: 65 - up * (last ? 3 : 1), blush: blow ? 1 : 0, over: (cell, X, Y) => { tube(X + (blow ? 2 : 0), Y + (blow ? 0 : 0)); const r = blow ? 1.2 : 1 + up * (last ? 1.9 : 1.1); if (up > 0.2 || blow) for (const x of [6.5, 17.5]) { R.disc(g, X + x, Y + 19.5, r + 0.6, '#c87860'); R.disc(g, X + x, Y + 19.5, r, '#f8b8a0'); R.disc(g, X + x - 0.6, Y + 18.8, r * 0.4, '#ffe4d8'); } } });
      },
    },
    salt: {
      star: 'lo', cats: '炒菜 飯麵 湯羹 蒸燉 燒烤 悶 點心 甜品', hi: 3.05, say: (q) => `一撮${/點心|甜品/.test(q.way.c) ? '糖粉' : '鹽'}從頭頂撒下去，在半空中畫了一個圈！`, bad: (q) => `罐子的塞子掉了，整罐${/點心|甜品/.test(q.way.c) ? '糖' : '鹽'}都倒了進去。`,
      ev: (q) => [...[0.4, 1.3, 2.2].filter((t) => !q.bad || t < 2).map((t) => [t, 's', 'st_leaf', 0.6]), ...(q.bad ? [[2.35, 's', 'prop_wood', 0.8], [2.4, 's', 'ex_sandfall', 0.8]] : [[3.1, 's', 'prop_cloth', 0.8], [3.5, 's', 'st_spark', 0.8], [4.45, 's', 'appear', 0.6]])],
      draw(g, q, u, b) {
        const R = Duel239, D = Duel241, y1 = D.rim(q), last = !q.bad && u > 3.05, w = R.hi ? 0.5 : 1; R.stove(g, q); D.pan(g, q);
        const grain = (x, y, i) => { R.rr(g, x, y, w * 2, w * 2, i % 4 ? '#ffffff' : '#ffe8a0'); if (i % 5 === 0) { R.rr(g, x - w, y + w * 0.5, w * 4, w, '#ffffff'); R.rr(g, x + w * 0.5, y - w, w, w * 4, '#ffffff'); } };
        if (b >= 0) {   // 罐子倒過來，停不下來
          const z = R.sg(b, 0, 0.2), n = R.sg(b, 0.15, 1.6); for (let i = 0; i < 70 * z && b < 1.7; i++) { const k = (q.t * 2.2 + i * 0.137) % 1; R.rr(g, 57 + (BG43.hash(i, 2, 3) - 0.5) * 4, 24 + k * k * (y1 - 24), w * 2, w * 3, i % 3 ? '#ffffff' : '#e4e8f0'); }
          for (let i = -15; i <= 15; i += w) { const h = (1 - (i / 15.5) ** 2) * 11 * n; if (h > 0.4) { const e = y1 + 3 + Math.sqrt(1 - (i / 15.5) ** 2) * 3; R.rr(g, 61 + i, y1 + 3 - h, w, e - y1 - 3 + h, i < -4 ? '#ffffff' : i < 5 ? '#f4f6fa' : '#dde3ec'); R.rr(g, 61 + i, y1 + 3 - h, w, 0.5, '#c0c8d6'); R.rr(g, 61 + i, e - 0.5, w, 0.5, '#aab4c4'); if ((Math.round(i * 2) * 7 + 90) % 11 === 0) R.rr(g, 61 + i, y1 + 4 - h * 0.5, 1, 0.5, '#c8d0dc'); } }
          D.jar(g, 58, 22, Math.PI * z, 1, 1, 0, 1); R.me(g, q, { m: 'act', r: [13, 8], l: b > 0.5 ? [0, 8] : [2, 11], eye: 'wide', mouth: b > 0.4 ? '#7a2a24' : null }); if (b > 0.2 && b < 0.8) R.rr(g, 66 + b * 12, 30 + b * b * 40, 2, 2, '#c08c50'); return;
        }
        if (!last) { const c = u % 0.9, go = c > 0.35; if (go) for (let i = 0; i < 16; i++) { const k = (c - 0.35) * 2.2 - i * 0.03; if (k > 0 && k < 1) grain(44 + k * 16 + Math.sin(i * 2.4) * 5 * k, 27 - Math.sin(k * 2.4) * 5 + k * k * (y1 - 22), i); } R.me(g, q, { m: go ? 'act' : 'idle', r: go ? [12, 7] : [4, 11], l: [1, 11], held: null, over: (cell, X, Y) => D.jar(g, X + 3 + (go ? 1 : 0), Y + 22, 0, 1, 0.7, 0, 1) }); return; }
        // 轉一圈，手舉到最高，鹽從手裡繞成一個圈，再整圈落下去
        const s = R.sg(u, 3.05, 3.4), k = R.sg(u, 3.4, 4.0), f = R.sg(u, 4.1, 4.5), ring = 24 + f * f * (y1 - 24);
        R.me(g, q, s < 1 ? { flip: Math.floor(s * 4) % 2 === 1, back: s > 0.25 && s < 0.6, l: [0, 9], r: [11, 9] } : { m: 'act', r: [12, 7], l: [1, 12], eye: f < 1 ? 'shut' : 'happy', y: 65 - R.hop(u, 4.5, 4.8) * 3 });
        if (k > 0 && f < 1) { for (let i = 0; i < 150 * k; i++) { const a = i / 150 * Math.PI * 2 + u * 3, d = 13.5 + Math.sin(i * 7) * 1.3, x = 63 + Math.cos(a) * d, y = ring + Math.sin(a) * d * 0.32 + Math.cos(i * 5) * 0.9; grain(x, y, i); } for (let i = 0; i < 10; i++) { const a = i * 0.63 + u * 3; if (k > i / 10) D.gleam(g, 63 + Math.cos(a) * 14, ring + Math.sin(a) * 4.5, 1.5 + Math.abs(Math.sin(u * 9 + i * 2)) * 1.6); } for (let i = 0; i < 12 && k < 1; i++) { const z = (q.t * 3 + i / 12) % 1; grain(43 + z * 6, 28 - z * 7 + z * z * 5, i); } }
        if (f >= 1) { const z = R.sg(u, 4.5, 4.98); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; D.gleam(g, 63 + Math.cos(a) * (15 + z * 8), y1 - 3 + Math.sin(a) * 5 - z * 9, 2.4 * (1 - z)); } }
      },
    },
    juggle: {
      star: 'lo', hi: 3.0, say: '三個調味罐輪流拋上去，最後一個疊一個，全站在頭上！', bad: '三個罐子只接住兩個，第三個砸在頭上。',
      ev: (q) => [...[0.1, 0.55, 1.0, 1.45, 1.9, 2.35, 2.8].filter((t) => !q.bad || t < 2.2).map((t) => [t, 's', 'prop_cup', 0.4]), ...(q.bad ? [[2.62, 's', 'st_woodfish', 1], [2.66, 'f', () => Duel239.bits(q, 16, 29, 30, ['#e06c4c', '#ffffff', '#ffbca0'], 34)]] : [[3.4, 's', 'prop_cup', 0.7], [3.66, 's', 'prop_cup', 0.8], [3.92, 's', 'prop_cup', 0.9], [4.0, 's', 'st_spark', 0.7]])],
      draw(g, q, u, b) {
        const R = Duel239, D = Duel241, y1 = D.rim(q), P = [['#c8402c', '#ffb090'], ['#ffffff', '#c4e0f8'], ['#6ab04a', '#ccf0b8']]; R.stove(g, q); D.pan(g, q);
        const Z = 0.72, fly = (i, t) => { const p = ((t * 0.75 + i / 3) % 1 + 1) % 1; return p < 0.72 ? [42 - p / 0.72 * 26, 42 - Math.sin(p / 0.72 * Math.PI) * 21, p] : [16 + (p - 0.72) / 0.28 * 26, 45 + Math.sin((p - 0.72) / 0.28 * Math.PI) * 2, p]; };
        const dust = (i, p) => { if (p > 0.3) return; for (let n = 0; n < 9; n++) { const k = p / 0.3, h = BG43.hash(n, i, 6); R.rr(g, 48 + h * 24 * (0.4 + k), 24 + k * k * (y1 - 22) + h * 5, 1, 1, P[i][n % 2]); } };
        if (b >= 0) {
          const v = R.sg(b, 0, 0.26), w = R.sg(b, 0.26, 0.9); R.me(g, q, { l: [0, 9], r: [12, 9], eye: v < 1 ? 'wide' : 'x', m: v < 1 ? 'idle' : 'wind', over: (cell, X, Y) => { D.jar(g, X, Y + 13, 0, 1, Z); D.jar(g, X + 25, Y + 13, 0, 2, Z); } });
          if (v < 1) D.jar(g, 29, 6 + v * v * 20, v * 3, 0, Z); else if (w < 1) { D.jar(g, 29 - w * 17, 26 - Math.sin(w * Math.PI) * 13 + w * 34, 3 + w * 8, 0, Z); } else D.jar(g, 12, 61, 1.6, 0, Z);
          if (v === 1) { R.disc(g, 29, 34, 2.4, '#f0605c'); R.stars(g, 29, 28, q.t); } return;
        }
        if (u < 3.1) { const L = [0, 1, 2].map((i) => fly(i, u)); R.me(g, q, { l: [0, 9 + Math.round(Math.sin(u * 14))], r: [12, 9 - Math.round(Math.sin(u * 14))], eye: '' }); L.forEach(([x, y, p], i) => { dust(i, p); D.jar(g, x, y, p < 0.72 ? p * 8.7 : 0, i, Z); }); return; }
        // 三個一起拋得高高的，一個一個落在頭上疊起來
        const T = [3.4, 3.66, 3.92], n = T.filter((t) => u >= t).length, wob = u > 4 ? Math.sin(u * 9) * 0.8 * (1 - R.sg(u, 4, 4.8)) : 0, sq = T.some((t) => u >= t && u < t + 0.09) ? 1 : 0;
        R.me(g, q, { l: n < 3 ? [0, 9] : [0, 8], r: n < 3 ? [11, 9] : [11, 8], eye: n < 3 ? 'wide' : 'happy', y: 65 + sq, over: (cell, X, Y) => { T.forEach((t, i) => { if (u >= t) D.jar(g, X + 12 + wob * (i + 1) * 0.7, Y - 0.6 - i * 7.6 + sq, 0, i, Z); else { const k = R.sg(u, 3.1, t); D.jar(g, X + 12 + (1 - k) * (i - 1) * 13, Y - 1 - i * 7.6 - Math.sin(k * Math.PI) * 9, k * 6.3, i, Z); } }); } });
        if (n === 3) for (let i = 0; i < 5; i++) { const k = R.sg(u, 3.95 + i * 0.05, 4.5 + i * 0.05), a = -0.5 - i * 0.55; if (k > 0 && k < 1) D.gleam(g, 29 + Math.cos(a) * (13 + k * 10), 22 + Math.sin(a) * (10 + k * 8), 2.6 * (1 - k)); }
      },
    },
    hum: {
      star: 'lo', hi: 3.1, say: '筷子敲著鍋邊打拍子，一邊唱一邊做，連菜都跟著跳！', bad: '唱得太起勁，一筷子敲在自己的手指頭上。',
      ev: (q) => [...Array.from({ length: q.bad ? 5 : 10 }, (_, i) => [0.1 + i * 0.45, 's', i % 2 ? 'prop_cup' : 'prop_wood', 0.6]), ...(q.bad ? [[2.38, 's', 'st_woodfish', 1]] : [[3.7, 's', 'st_joy', 0.5]])],
      draw(g, q, u, b) {
        const R = Duel239, L = R.bitsOf(q.r), bt = (u - 0.1) / 0.45, n = Math.floor(bt), f = bt - n, hit = Math.max(0, 1 - Math.abs(f < 0.5 ? f : 1 - f) * 5), sw = n % 2 ? 1 : -1, y1 = Duel241.rim(q), big = q.bad ? 0 : R.sg(u, 3.1, 3.5); R.stove(g, q); Duel241.pan(g, q, hit * 1.6, 18);
        // 菜排成一排，照拍子高高低低地跳
        const up = b >= 0 ? 0 : 0.35 + 0.65 * big, tea = q.way.c === '茶酒'; if (up) for (let i = 0; i < 9; i++) { const h = Math.abs(Math.sin(bt * Math.PI * 0.5 + i * 0.7)) * 14 * up, x = 47 + i * 4; if (tea) { R.disc(g, x, y1 - 2 - h, 1.4, '#c89440'); R.disc(g, x - 0.4, y1 - 2.4 - h, 0.6, '#ffe8b0'); } else R.bit(g, L[i % L.length], x, y1 - 2 - h, Math.floor(bt * 2 + i)); }
        const C = ['#ff8a70', '#ffd848', '#7cd070', '#70b8f0', '#d890f0']; if (b < 0) for (let i = 0; i < 5; i++) { const k = (u * 0.45 + i / 5) % 1; g.globalAlpha = Math.min(1, (1 - k) * 2); Duel241.note(g, 40 + i * 10 + Math.sin(k * 7 + i) * 4, 32 - k * 18, C[i]); g.globalAlpha = 1; }
        const stick = (cell, x, y, X, Y, d) => { const a = X + x * 2 + 1, c = Y + y * 2 + 1; R.thin(g, a, c + 0.5, a + d * 11, c - 5 + hit * 6, '#4c2210', 1); R.thin(g, a, c, a + d * 11, c - 5.5 + hit * 6, '#d07c44', 1); };
        if (b >= 0) { const j = b < 1.2 ? Math.abs(Math.sin(b * 12)) * 5 : 0; R.me(g, q, { y: 65 - j, l: [7, 9], r: [9, 8 + Math.floor(q.t * 8) % 2], eye: b < 0.35 ? 'wide' : 'tear', mouth: '#7a2a24', over: (cell, X, Y) => { const z = 1.6 + R.sg(b, 0.1, 0.6) * 2.2; R.disc(g, X + 20, Y + 18, z + 0.5, '#a02820'); R.disc(g, X + 20, Y + 18, z, '#f05848'); R.disc(g, X + 19, Y + 17, z * 0.4, '#ffc0b0'); if (b < 0.4) Duel241.gleam(g, X + 22, Y + 15, 5 * (1 - b * 2)); } }); return; }
        const spin = u > 3.55 && u < 3.95; R.me(g, q, { x: 17 + sw * (1 - f) * 1.4, y: 65 - Math.sin(f * Math.PI) * (big ? 4 : 1.5), flip: spin && Math.floor(u * 12) % 2 === 1, l: n % 2 ? [1, 9] : [2, 11], r: n % 2 ? [12, 9] : [12, 8], eye: 'happy', mouth: f < 0.5 ? '#7a2a24' : null, held: (cell, x, y, X, Y) => stick(cell, x, y, X, Y, 1) });
      },
    },
    // ----- 4～6 星：大菜的絕活 -----
    phoenix: {
      star: 'hi', cats: '炒菜 飯麵 燒烤 悶', hi: 2.95, say: '火從鍋邊張開翅膀，變成了一隻鳳凰！', bad: '火鳳凰才剛張開翅膀，就把自己的眉毛燒掉了。',
      ev: (q) => [[0.05, 's', 'inn_fry'], [1.2, 's', 'ex_fire', 0.4], [2.1, 's', 'ex_fire', 0.5], ...(q.bad ? [[2.35, 's', 'ex_fire', 0.8], [2.75, 's', 'in_huff', 0.8], [2.7, 'f', () => Forge217.smoke(q, 14, 29, 34, '#3a3634')]] : [[3.05, 's', 'ex_fire', 1], [3.25, 's', 'st_skyrip', 0.5], [3.1, 'f', () => Forge217.spark(q, 26, 63, 38)], [4.6, 'f', () => Forge217.spark(q, 30, 63, 24)]])],
      draw(g, q, u, b) {
        const R = Duel239, a = q.bad ? R.sg(b, 0, 0.3) * (1 - R.sg(b, 0.4, 0.55)) : R.eo(R.sg(u, 3.0, 3.55)), z = q.bad ? 0 : R.sg(u, 4.55, 4.95), toss = a > 0.05 ? 0 : Math.max(0, Math.sin((u % 0.85) / 0.85 * Math.PI)) * 5, S = q.bad ? 0.45 * a : (0.32 + 0.56 * a) * (1 - z * 0.7);
        const heat = q.bad ? 14 : 10 + R.sg(u, 0.5, 3) * 22; if (a > 0.05 && a * (1 - z) > 0.05) {
          const f = [0, 1, 2, 1][Math.floor(q.t * 7) % 4], im = Duel241.phoenix(f), y = 42 - a * (q.bad ? 16 : 11) + z * 12 + Math.sin(q.t * 5) * 1.2; BGX.glow(g, 63, y, 46 * S, '#ff9030', 0.55);
          g.save(); try { g.globalAlpha = 1 - z * 0.8; const s = (R.hi ? 0.5 : 1), w = (R.hi ? im : R.half(im)); g.translate(Math.round(63 / s) * s, Math.round(y / s) * s); g.scale(S, S); g.drawImage(w, -55, -37, 110, 75); } finally { g.restore(); }
          for (let i = 0; i < 26; i++) { const k = (q.t * 1.2 + i / 26) % 1, h = BG43.hash(i, 3, 8); R.rr(g, 63 + (h - 0.5) * 104 * S + Math.sin(k * 6 + i) * 3, y + 14 - k * 40, k < 0.5 ? 1 : 0.5, k < 0.5 ? 1.5 : 1, i % 3 ? '#ffd060' : '#ff7a28'); }
        } else R.burn(g, 63, 47, 18, toss * 3 + (u > 2 ? 6 : 0), q.t);
        R.stove(g, q); Duel241.pan(g, q, toss + a * 3 * (1 - z), 20); for (const s of [-1, 1]) R.burn(g, 63 + s * 15, 48, 5, heat * 0.5 * (1 - z), q.t + s);
        if (b >= 0) { const o = b > 0.4; R.me(g, q, { l: [0, 9], r: [11, 9], eye: b < 0.9 ? 'wide' : 'shut', tint: o ? ['#3a2c28', 0.38] : null, m: o ? 'wind' : 'idle', over: o ? (cell, X, Y) => { for (const x of [7, 15]) { R.mist(g, X + x, Y + 14, q.t + x, 2, 1, '#6a6260'); } } : null }); return; }
        R.me(g, q, a > 0.05 ? { l: [0, 8], r: [12, 8], eye: a < 0.8 ? 'wide' : z > 0.3 ? 'happy' : 'star', mouth: a > 0.5 ? '#7a2a24' : null, y: 65 - R.hop(u, 3.0, 3.5) * 4 } : { m: toss > 1 ? 'act' : 'idle', r: [12, 10 - (toss > 1 ? 1 : 0)], l: [2, 12] });
      },
    },
    slash: {
      star: 'hi', cats: '炒菜 飯麵 湯羹 燒烤 蒸燉 悶', board: 1, hi: 2.75, say: '食材拋到半空中，刀光閃了十幾下，落下來開成一朵花！', bad: '刀光閃了十幾下，落下來還是一整根。',
      ev: (q) => [[0.2, 's', 'prop_blade', 0.6], [1.0, 's', 'prop_blade', 0.5], [1.8, 's', 'prop_blade', 0.6], ...(q.bad ? [[2.3, 's', 'x_whistle', 0.4], [2.5, 's', 'prop_blade', 0.9], [2.65, 's', 'prop_blade', 0.9], [3.02, 's', 'st_woodfish', 1]] : [[2.7, 's', 'fly_up', 0.8], ...[3.02, 3.14, 3.26, 3.38].map((t) => [t, 's', 'prop_blade', 0.9]), [3.72, 's', 'in_spar', 0.8], [4.02, 's', 'inn_plate', 0.7], [4.05, 's', 'st_spark', 0.6]])],
      draw(g, q, u, b) {
        const R = Duel239, D = Duel241, L = R.bitsOf(q.r), T = q.bad ? { a: 0, b: 0.12, c: 0.5, v: b } : { a: 2.7, b: 3.0, c: 3.5, v: u }, go = T.v >= T.a && (q.bad ? b >= 0 : 1), ox = 62, oy = 26;
        R.stove(g, q); R.board(g); if (!q.bad) { R.rr(g, 48, 43.5, 30, 2, '#c8c4bc'); R.rr(g, 46, 42.5, 34, 1.5, '#ffffff'); R.rr(g, 50, 44, 26, 0.5, '#8c8a94'); }
        const thing = (x, y, a) => D.radish(g, x, y, a, 0, 0);
        const cuts = (k) => { for (let i = 0; i < 11; i++) { const z = (k - i / 13) * 7; if (z <= 0 || z >= 1.6) continue; const a = i * 2.4 + 0.4, C = Math.cos(a), S = Math.sin(a) * 0.8, l = 27 * Math.min(1, z * 2), m = Math.max(0.5, 2 * (1 - z / 1.6)); R.thin(g, ox - C * l, oy - S * l + 0.5, ox + C * l, oy + S * l + 0.5, '#7cc4f0', m + 0.5); R.thin(g, ox - C * l, oy - S * l, ox + C * l, oy + S * l, '#ffffff', m); } };
        if (!go) { const w = u * 6, h = Math.sin(((u % 0.9) / 0.9) * Math.PI); R.me(g, q, { l: [0, 10 - h], r: [12, 9], held: (cell, x, y, X, Y) => D.knife(g, X + x * 2 + 1, Y + y * 2 + 1, -w) }); thing(16 + h * 2, 40 - h * 20, u * 5); return; }
        const j = R.hop(T.v, T.b, T.c), k = R.sg(T.v, T.b, T.c), fl = k > 0 && k < 1; if (fl) { g.globalAlpha = 0.28; R.rr(g, 0, -20, 130, 90, '#0c1428'); g.globalAlpha = 1; }
        if (q.bad) {
          const f = R.sg(b, 0.5, 0.68), w = R.sg(b, 0.68, 1.3); R.me(g, q, f < 1 ? { x: 17, y: 65 - j * 11, r: fl ? [12, 8 + Math.floor(b * 24) % 4] : [11, 11], l: [0, 9], eye: 'shut', held: (cell, x, y, X, Y) => D.knife(g, X + x * 2 + 1, Y + y * 2 + 1, fl ? Math.sin(b * 34) * 1.3 : 0.6) } : { l: [1, 9], r: [10, 8], eye: 'x', m: 'wind' });
          if (f < 1) thing(ox - f * 33, oy + f * f * 12 - Math.sin(f * Math.PI) * 6, 0.3 + f * 3); else if (w < 1) thing(29 - w * 18, 30 - Math.sin(w * Math.PI) * 13 + w * 32, 3.3 + w * 6); else thing(12, 62, 3.3); if (fl) cuts(k); if (f === 1) { R.disc(g, 29, 34.5, 2.2, '#f0605c'); R.stars(g, 29, 28, q.t); } return;
        }
        // 拋上去、人跟著跳起來、一陣刀光；落地以後過一會兒才散開
        const up = R.sg(u, 2.7, 3.0), hang = u < 3.72, w = R.sg(u, 3.72, 4.04); R.me(g, q, u < 3.0 ? { l: [0, 8], r: [12, 9], eye: 'wide', held: (cell, x, y, X, Y) => D.knife(g, X + x * 2 + 1, Y + y * 2 + 1, -0.8) } : fl ? { x: 17 + k * 6, y: 65 - j * 13, m: 'act', l: [0, 10], r: [12, 8 + Math.floor(u * 24) % 4], eye: 'shut', held: (cell, x, y, X, Y) => D.knife(g, X + x * 2 + 1, Y + y * 2 + 1, Math.sin(u * 34) * 1.3) } : { x: 19, l: [0, 10], r: [11, 12], eye: w < 1 ? 'shut' : 'happy', flip: hang, held: (cell, x, y, X, Y) => D.knife(g, X + x * 2 + 1, Y + y * 2 + 1, 0.9) });
        if (hang) thing(ox - (1 - up) * 44, oy + (1 - up) * 18 - Math.sin(up * Math.PI) * 8 + Math.sin(u * 40) * (u > 3.55 ? 0.6 : 0), up * 6.6); if (fl) cuts(k); if (u > 3.5 && hang) { const e = 24 * R.sg(u, 3.5, 3.66); R.thin(g, ox - e, oy, ox + e, oy, '#ffffff', 1); }
        if (!hang) { for (let i = 0; i < 19; i++) { const r = i < 1 ? 0 : i < 7 ? 5 : 10.5, a = i < 7 ? i * Math.PI / 3 : (i - 7) * Math.PI / 6, X = 63 + Math.cos(a) * r, Y = 40.5 + Math.sin(a) * r * 0.24 - (i < 1 ? 3 : i < 7 ? 1.6 : 0), sx = ox + (i - 9) * 2, sy = oy + (i % 3 - 1) * 3; R.bit(g, i < 1 ? 'pepper' : i < 7 ? L[i % L.length] : 'radish', sx + (X - sx) * w, sy + (Y - sy) * w * w - Math.sin(w * Math.PI) * 5, w < 1 ? Math.floor(w * 8 + i) : i); } if (w === 1) for (let i = 0; i < 6; i++) { const z = R.sg(u, 4.02 + i * 0.05, 4.7); if (z > 0 && z < 1) D.gleam(g, 47 + i * 6.4, 35 - (i % 2) * 6 - z * 5, 3 * (1 - z)); } }
      },
    },
    carve: {
      star: 'hi', cats: '炒菜 飯麵 湯羹 燒烤 蒸燉 悶 點心 甜品', board: 1, hi: 3.0, say: '小刀轉了幾圈，蘿蔔皮紛紛落下，裡面開出一朵牡丹！', bad: '雕到最後一刀，花瓣整朵掉了下來。',
      ev: (q) => [...[0.2, 0.9, 1.6, 2.3].map((t) => [t, 's', 'st_rub', 0.6]), ...(q.bad ? [[2.4, 's', 'ex_ting', 0.7], [2.95, 's', 'st_drop', 0.8]] : [[3.3, 's', 'st_leaf', 0.8], [3.55, 's', 'st_spark', 0.8], [3.95, 's', 'appear', 0.7]])],
      draw(g, q, u, b) {
        const R = Duel239, D = Duel241, k = R.sg(u, 0.1, q.bad ? 2.2 : 3.2), done = q.bad ? b >= -0.1 && u > 2.25 : u > 3.25, a = u * 11, H = BG43.hash; R.stove(g, q); R.board(g);
        const peel = (n, v) => { for (let i = 0; i < n; i++) { const z = (u * v + i / n) % 1, h = H(i, 4, 2), x = 63 + (h - 0.5) * 30 * (0.4 + z), y = 24 + z * z * 20 - (1 - z) * 4, s = Math.sin(z * 9 + i); g.globalAlpha = Math.min(1, (1 - z) * 3); R.rr(g, x, y, 1.5 + Math.abs(s) * 2, 1, '#ffffff'); R.rr(g, x + (s > 0 ? 1 : 0), y + 1, 1.5, 0.5, '#d8ccbc'); g.globalAlpha = 1; } };
        if (!done) { D.radish(g, 63, 34.5, Math.PI / 2, 1, 0); for (let i = 0; i < 12 * k; i++) R.rr(g, 59 + H(i, 1, 9) * 7, 30 + H(i, 2, 9) * 11, 2, 0.5, i % 2 ? '#f4b8c4' : '#d8ccbc'); peel(14, 1.7); R.me(g, q, { m: 'act', l: [7, 11], r: [12, 9 + Math.round(Math.sin(a) * 1.2)], eye: Math.floor(u * 1.3) % 3 === 0 ? 'side' : '', held: null }); D.graver(g, 48 + Math.cos(a) * 2, 36 + Math.sin(a) * 5, Math.sin(a) * 0.5); return; }
        if (b >= -0.1 && q.bad) {
          const v = R.sg(b, 0.35, 0.62), w = R.sg(b, 0.62, 1.3); R.rr(g, 61.5, 36, 3, 8, '#4ca03c'); R.rr(g, 61.5, 36, 1, 8, '#88cc60'); const f = b < 0.12 ? 2 : 3;
          if (v < 1) { g.save(); try { g.translate(63, 43); g.rotate(v * v * 1.3); D.peony(g, 0, 0, f); } finally { g.restore(); } } else { const y = 47 + w * w * 17 - Math.sin(w * Math.PI) * 4; g.save(); try { g.translate(84 + w * 8, y); g.rotate(1.3 + w * 2); g.scale(0.8, 0.8); D.peony(g, 0, 14, 3); } finally { g.restore(); } }
          R.me(g, q, { l: b < 0.4 ? [0, 9] : [1, 9], r: b < 0.4 ? [12, 10] : [10, 8], eye: b < 0.3 ? 'happy' : b < 1.1 ? 'wide' : 'tear', m: b > 0.6 ? 'wind' : 'idle' }); return;
        }
        // 皮落光了，花一層一層打開
        const f = u < 3.45 ? 0 : u < 3.6 ? 1 : u < 3.75 ? 2 : 3, z = R.sg(u, 3.75, 4.2); if (z > 0) R.rays(g, q.t, 63, 27, 0.4 * z, 44, '#ffe0a0'); D.peony(g, 63, 44 - R.hop(u, 3.72, 3.95) * 2, f); peel(10, 1.1); if (z > 0) for (let i = 0; i < 7; i++) { const e = (u * 0.8 + i / 7) % 1; D.gleam(g, 63 + Math.cos(i * 2.4) * (20 + e * 8), 27 + Math.sin(i * 2.4) * (15 + e * 6), 2.6 * Math.sin(e * Math.PI)); }
        R.me(g, q, f < 3 ? { m: 'act', l: [1, 10], r: [12, 9], eye: 'shut', held: null } : { l: [0, 8], r: [12, 9], eye: 'happy', y: 65 - R.hop(u, 3.75, 4.1) * 4 }); if (f < 3) D.graver(g, 44, 38, -0.4);
      },
    },
    float: {
      star: 'hi', cats: '湯羹 悶 甜品 茶酒', hi: 2.95, say: (q) => (q.way.c === '茶酒' ? `雙掌一推，整碗${q.r.tags.includes('醇') ? '酒' : '茶'}離開桌面，在半空中轉成一顆珠子！` : `雙掌一推，整鍋${q.way.c === '甜品' ? '糖水' : '湯'}離開灶台，在半空中轉成一顆珠子！`), bad: (q) => `${q.way.c === '茶酒' ? (q.r.tags.includes('醇') ? '酒' : '茶') : q.way.c === '甜品' ? '糖水' : '湯'}才剛浮起來，就整團落在自己頭上。`,
      ev: (q) => [[0.05, 's', 'inn_soup'], [1.3, 's', 'x_hum', 0.5], ...(q.bad ? [[2.75, 's', 'inn_spill'], [2.78, 'f', () => Duel239.bits(q, 24, 29, 34, [q.way.c === '茶酒' ? Duel241.tea(q) : q.fc, '#ffffff'], 44)]] : [[2.95, 's', 'appear', 0.8], [4.2, 's', 'x_splash', 0.8], [4.6, 's', 'ex_drink', 0.4]])],
      draw(g, q, u, b) {
        const R = Duel239, D = Duel241, L = R.bitsOf(q.r), cup = q.way.c === '茶酒', c = cup ? D.tea(q) : q.way.c === '甜品' ? '#f0b040' : q.fc, y1 = D.rim(q), up = R.eo(R.sg(u, 1.0, 1.9)), hi = q.bad ? 0 : R.eo(R.sg(u, 2.9, 3.5)), f = q.bad ? 0 : R.sg(u, 3.95, 4.2), r = (cup ? 8 : 10) * (0.5 + 0.5 * up), cy = y1 + 2 - up * 8 - hi * 5 + f * f * 15 + Math.sin(q.t * 3) * 0.8, on = f < 1 && (q.bad ? b < 0.4 : 1);
        const ball = (x, y, s, sx = 1, sy = 1) => { const G = R.grid('湯珠', 60, 60), p = [-0.5, -0.32, -0.14, 0.04, 0.26, 0.56].map((k) => R.c32(PX.shade(c, k))), V = BG43.vnoise, t = q.t; R.ball(G, 30, 30, 24, 24, p, { tex: (a, d) => { const e = Math.hypot(a - 30, d - 30) / 24; return (V(a * 0.11 + t * 2.4, d * 0.2 + Math.sin(a * 0.12 + t * 3) * 1.2, 5) - 0.5) * 0.42 + (e > 0.9 ? -0.16 : 0); } }); for (const [a, d, w] of [[-11, -12, 7], [-13, -10, 5], [-14, -8, 3], [9, 14, 5]]) for (let i = 0; i < w; i++) G.put(30 + a + i, 30 + d, R.c32('#ffffff')); G.rim(R.c32(PX.shade(c, -0.62))); const k = s / 24 * 2; R.put(g, G.done(), x - 15, y - 15, k * sx, k * sy); };
        const ring = (z, n, o, front) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + q.t * 2.6 * (o ? -1 : 1), s = Math.sin(a); if ((s > 0) !== front) continue; const x = 63 + Math.cos(a) * z, y = cy + s * z * 0.28; if (o) { if (!cup) R.bit(g, L[i % L.length], x, y, Math.floor(q.t * 5 + i)); else { R.disc(g, x, y, 1.3, '#6c8c38'); R.disc(g, x, y - 0.5, 0.7, '#b8d870'); } } else R.rr(g, x, y, 1.5, 0.5, i % 6 ? '#ffe49a' : '#ffffff'); } };
        R.stove(g, q); if (up < 0.05) D.pan(g, q); else if (cup) { R.board(g); R.cup(g, 64, 46, '#dce4ec', f >= 1 ? 1 : 0.1); if (f >= 1) R.cup(g, 64, 46, c, 1); } else if (q.way.c === '甜品') R.syrup(g, q.t); else R.pot(g, on ? '#3a3632' : c);
        if (on && up >= 0.05) { BGX.glow(g, 63, cy, 26, '#ffe49a', 0.4 * up); if (hi > 0) R.rays(g, q.t, 63, cy, 0.32 * hi * (1 - f), 46, '#fff0b8'); }
        if (b >= 0) {   // 往自己頭上飛過去，破了
          const v = R.sg(b, 0, 0.4); if (v < 1) { ball(63 - v * 34, cy + v * 6 - Math.sin(v * Math.PI) * 14, r); R.me(g, q, { l: [0, 8], r: [11, 8], eye: 'wide', mouth: '#7a2a24' }); return; }
          R.me(g, q, { l: [1, 12], r: [10, 12], eye: 'shut', m: 'wind', tint: [c, 0.22], over: (cell, X, Y) => { for (let i = -12; i <= 12; i += 0.5) { const h = 3 + Math.sqrt(1 - (i / 12.5) ** 2) * 3 + Math.max(0, Math.sin(i * 1.4) * 5); R.rr(g, X + 12 + i, Y + 5 - Math.sqrt(1 - (i / 12.5) ** 2) * 3, 0.5, h, i < -3 ? PX.shade(c, 0.4) : i > 7 ? PX.shade(c, -0.2) : c); } if (!cup) { R.bit(g, L[0], X + 7, Y + 4, 0); R.bit(g, L[1 % L.length], X + 16, Y + 5, 1); } else for (const x of [6, 15]) { R.disc(g, X + x, Y + 5, 1.6, '#6c8c38'); R.disc(g, X + x - 0.4, Y + 4.6, 0.8, '#b8d870'); } } }); for (let i = 0; i < 6; i++) { const k = (q.t * 1.5 + i / 6) % 1; R.rr(g, 19 + i * 4, 40 + k * 24, 1, 2, c); } return;
        }
        if (on && up >= 0.05) { ring(r + 9, 46, 0, false); ring(r + 4, 6, 1, false); if (up < 1) for (let i = 0; i < 9; i++) { const z = i / 9; R.rr(g, 63 - 1.5 + Math.sin(i + q.t * 9), cy + r + (y1 + 2 - cy - r) * z, 3, 2, c); } ball(63, cy, r, 1 + Math.sin(q.t * 7) * 0.05, 1 - Math.sin(q.t * 7) * 0.05); ring(r + 4, 6, 1, true); ring(r + 9, 46, 0, true); }
        if (f >= 1) { R.crown(g, 63, y1 + 1, u - 4.2, 15, 18); for (let i = 0; i < 8; i++) R.drop(g, 63, y1, (i - 3.5) * 9, -46 - (i % 3) * 9, u - 4.2, 1, i % 2 ? c : '#ffffff'); }
        R.me(g, q, up < 0.05 ? { r: [12, 10], l: [2, 12] } : f >= 1 ? { l: [2, 12], r: [9, 12], eye: 'happy', m: 'wind' } : { m: hi > 0 ? 'act' : 'idle', l: hi > 0 ? [9, 8] : [9, 11], r: hi > 0 ? [12, 7] : [12, 10], eye: 'shut', y: 65 - (hi > 0 ? 1 : 0) }); if (up > 0.05 && f < 1) for (let i = 0; i < 5; i++) { const k = (q.t * 1.4 + i / 5) % 1; g.globalAlpha = 1 - k; R.rr(g, 42 + k * (12 - r * 0.2), 42 - hi * 6 - k * (40 - cy) * 0.4 + (i % 3 - 1) * 3, 3, 0.5, '#ffe49a'); g.globalAlpha = 1; }
      },
    },
    crane: {
      star: 'hi', cats: '茶酒 點心 甜品 蒸燉', hi: 2.95, say: (q) => `${q.way.c === '茶酒' ? (q.r.tags.includes('醇') ? '酒氣' : '茶煙') : '熱氣'}往上一繞，變成一隻白鶴，拍著翅膀飛了一圈！`, bad: (q) => `${q.way.c === '茶酒' ? (q.r.tags.includes('醇') ? '酒氣' : '茶煙') : '熱氣'}才變出一隻鶴，低頭就啄了自己一口。`,
      ev: (q) => [[0.05, 's', 'inn_tea'], [1.4, 's', 'st_blow', 0.5], ...(q.bad ? [[2.35, 's', 'fly_up', 0.6], [2.75, 's', 'st_woodfish', 0.9], [3.05, 's', 'st_woodfish', 0.9]] : [[3.0, 's', 'appear', 0.8], [3.2, 's', 'fly_up', 0.8], [3.9, 's', 'x_whistle', 0.35]])],
      draw(g, q, u, b) {
        const R = Duel239, D = Duel241, y1 = D.rim(q), k = R.sg(u, 0.6, 2.9); R.stove(g, q); D.pan(g, q);
        const fly = (x, y, s, f, face, al = 1, rot = 0) => { const im = D.crane(f), z = R.hi ? 1 : 2, w = R.hi ? im : R.half(im); g.save(); try { g.globalAlpha = al; g.translate(Math.round(x * 2) / 2, Math.round(y * 2) / 2); g.rotate(rot); g.scale(face * s, s); g.drawImage(w, -33, -27, 66, 48); } finally { g.restore(); } };
        if (u < 2.95 && b < 0) { for (let s = 0; s < 2; s++) for (let i = 0; i < 26 * k; i++) { const z = i / 26, a = z * 9 - q.t * 4 + s * Math.PI; R.cloudlet(g, 63 + Math.cos(a) * (3 + z * 9), y1 - z * 26, 1 + z * 1.4, 0.8 * (1 - z * 0.5), ['#ffffff', '#eef4fa', '#c8d8e6']); } R.me(g, q, { m: Math.floor(u * 1.2) % 2 ? 'act' : 'idle', l: [7, 10], r: [12, 9 + Math.round(Math.sin(u * 5))], eye: u > 1.6 ? 'shut' : '' }); return; }
        if (b >= 0) { const z = R.sg(b, 0, 0.35), pk = b > 0.35 && b < 1.0 ? Math.abs(Math.sin((b - 0.35) * 10)) : 0, o = R.sg(b, 1.05, 1.5); R.me(g, q, { l: z < 1 ? [0, 9] : [1, 9], r: z < 1 ? [11, 9] : [10, 8], eye: z < 1 ? 'wide' : 'x', m: z < 1 ? 'idle' : 'wind' }); if (o < 1) fly(63 - z * 8 - pk * 3, 30 - z * 5 + pk * 4, 0.7, Math.floor(b * 9) % 3, -1, 1 - o, -0.35 - pk * 0.35); if (pk > 0.7) D.gleam(g, 32, 33, 4); if (z === 1) { R.disc(g, 31, 34.5, 2, '#f0605c'); R.stars(g, 29, 28, q.t); } return; }
        // 從熱氣裡出來，繞一圈，最後停在頭頂散掉
        const v = R.sg(u, 2.95, 4.5), a = -0.4 - v * Math.PI * 2, x = 60 + Math.cos(a) * 25 * Math.min(1, v * 4), y = 31 + Math.sin(a) * 6, face = Math.sin(a) > 0 ? 1 : -1, gone = R.sg(u, 4.5, 4.95), back = Math.sin(a) < 0;
        for (let i = 1; i < 9; i++) { const w = a + i * 0.16; if (v * 40 > i) R.cloudlet(g, 60 + Math.cos(w) * 25, 32 + Math.sin(w) * 6, 1.6 + i * 0.25, 0.6 * (1 - i / 9), ['#ffffff', '#eef4fa', '#c8d8e6']); }
        const c = () => fly(x, y, 0.62 + 0.22 * Math.min(1, v * 5) + (back ? -0.08 : 0.06), [0, 1, 2, 1][Math.floor(q.t * 6) % 4], face, 1 - gone, Math.sin(a) * 0.12); if (back) c(); R.me(g, q, { l: [0, 8], r: [12, 8], eye: v < 0.3 ? 'wide' : 'happy', y: 65 - R.hop(u, 2.95, 3.3) * 3 }); if (!back) c();
        for (let i = 0; i < 7; i++) { const e = (u * 0.7 + i / 7) % 1; R.rr(g, 40 + (i * 13) % 48 + Math.sin(e * 6 + i) * 4, 8 + e * 34, 1.5, 0.5, '#ffffff'); R.rr(g, 40.5 + (i * 13) % 48 + Math.sin(e * 6 + i) * 4, 8.5 + e * 34, 1, 0.5, '#d4e2ee'); }
      },
    },
    // ----- 不分星等：隨機的小插曲 -----
    cat: {
      cats: '炒菜 湯羹 燒烤 蒸燉 悶', if: (q) => Duel239.bitsOf(q.r).some((k) => /meat|beef|chick|shrimp|fish/.test(k)), hi: 2.75, say: '貓剛跳上灶台，嘴裡就被塞了一塊，乖乖走掉了。', bad: '才轉個頭，貓就叼走了最大的一塊。',
      ev: (q) => [[0.05, 's', 'inn_fry'], [2.0, 's', 'st_cat', 0.7], ...(q.bad ? [[2.75, 's', 'ex_eat', 0.7], [3.2, 's', 'st_cat', 0.7]] : [[3.3, 's', 'prop_wood', 0.4], [3.45, 's', 'ex_eat', 0.8], [3.9, 's', 'st_cat', 0.6]])],
      draw(g, q, u, b) {
        const R = Duel239, L = R.bitsOf(q.r), m = L.find((k) => /meat|beef|chick|shrimp|fish/.test(k)), f = Math.floor(q.t * 8) % 2, y1 = Duel241.rim(q), st = (q.bad ? 0 : 0.0); R.stove(g, q); Duel241.pan(g, q, u < 1.8 ? Math.max(0, Math.sin(u * 7)) * 3 : 0, 20);
        // 貓：從右邊跳上灶台，得手以後往回跑
        const a = R.eo(R.sg(u, 1.95, 2.45)), G1 = q.bad ? R.sg(b, 0.45, 1.1) : R.sg(u, 3.75, 4.5), cx = 108 - a * 21 + G1 * 40, cy = 65 - (G1 > 0 ? (1 - Math.min(1, G1 * 2)) * 17 : Math.min(1, a * 1.6) * 17) - (G1 > 0 ? Math.sin(Math.min(1, G1 * 2) * Math.PI) * 5 : Math.sin(a * Math.PI) * 9), got = q.bad ? b > 0.42 : u > 3.4, dir = G1 > 0 ? 1 : -1;
        if (u > 1.95 && G1 < 1) { const reach = q.bad ? R.hop(b, 0.1, 0.8) * 8 : 0; Cook228.cat(g, Math.round(cx - reach), Math.round(cy + (reach ? -2 : 0)), dir, (a < 1 || G1 > 0) && f ? 1 : 0); if (got) { g.save(); try { const hx = cx - reach + dir * 13, hy = cy - 7; g.translate(hx, hy); g.scale(1.7, 1.7); R.bit(g, m, 0, 0, 1); } finally { g.restore(); } } }
        if (b >= 0) { R.me(g, q, b < 0.45 ? { flip: true, r: [12, 9], l: [2, 12], eye: 'happy' } : { m: 'act', l: [0, 8], r: [12, 8 + f], eye: 'wide', mouth: '#7a2a24', y: 65 - Math.abs(Math.sin(b * 9)) * 2 }); if (b > 0.45 && b < 1.2) Cook228.mark(g, 34, 18, '!'); return; }
        // 頭也不回，手一伸就塞過去
        const h = R.sg(u, 3.05, 3.4); if (h > 0 && h < 1) R.bit(g, m, 60 + h * 15, y1 - 6 - Math.sin(h * Math.PI) * 9 + h * h * 14, Math.floor(h * 6)); R.me(g, q, u < 1.8 ? { m: Math.sin(u * 7) > 0 ? 'act' : 'idle', r: [12, 10], l: [2, 12] } : u < 3.05 ? { r: [12, 10], l: [2, 12], eye: 'side' } : u < 3.6 ? { m: 'act', r: [12, 8], l: [2, 12], eye: 'shut' } : { r: [12, 10], l: [0, 9], eye: 'happy', y: 65 - R.hop(u, 3.8, 4.1) * 3 }); if (u > 2.4 && u < 3.0) Cook228.mark(g, 93, 34, '…'); if (u > 3.5 && u < 4.3) R.heart(g, Math.round(cx - 2), Math.round(cy - 24 - (u - 3.5) * 6));
      },
    },
    blind: {
      hi: 2.95, say: '眼睛蒙了起來，只靠鼻子聞，手一點都沒有停！', bad: (q) => `眼睛蒙了起來，${/茶酒|點心/.test(q.way.c) ? '一伸手，端起來的是自己的鞋子。' : '一鏟子從鍋裡撈出自己的鞋子。'}`,
      ev: (q) => [[0.2, 's', 'prop_cloth', 0.9], [1.0, 's', 'st_sniff', 0.8], [1.9, 's', 'st_sniff', 0.7], ...(q.bad ? [[2.4, 's', 'st_stir', 0.7], [2.9, 's', 'st_boom', 0.4]] : [[2.95, 's', 'prop_cloth', 0.7], ...[3.1, 3.35, 3.6, 3.85].map((t) => [t, 's', 'prop_wood', 0.6]), [4.15, 's', 'st_spark', 0.7]])],
      draw(g, q, u, b) {
        const R = Duel239, D = Duel241, L = R.bitsOf(q.r), y1 = D.rim(q), on = R.sg(u, 0.1, 0.5); R.stove(g, q); D.pan(g, q, u > 3 && !q.bad ? Math.max(0, Math.sin(u * 12)) * 3 : 0);
        const band = (cell, X, Y) => { const w = Math.round(on * 11); if (w < 1) return; R.rr(g, X + 1, Y + 12, w * 2, 5, '#7c1810'); R.rr(g, X + 1, Y + 12, w * 2, 4, '#c8342c'); R.rr(g, X + 1, Y + 12, w * 2, 1, '#f07860'); for (let i = 4; i < w * 2; i += 6) R.rr(g, X + i, Y + 14, 1, 1, '#ffd070'); if (on === 1) for (const s of [0, 1]) for (let i = 0; i < 13; i++) { const y = Y + 12 + s * 2 + Math.sin(q.t * 8 - i * 0.6 + s) * i * 0.24 + i * (0.12 + s * 0.24); R.rr(g, X - i, y, 1, 2, i % 5 === 4 ? '#7c1810' : s ? '#a82820' : '#d84838'); } };
        // 一雙布鞋裡的一隻
        const shoe = (x, y, a) => D.turn(g, '布鞋', x, y, a, 18, (p, v) => { const h = p < -3 ? -7 : -7 + (p + 3) * 0.55; if (p < -13 || p > 13 || v > 6 || v < h) return null; if (v > 4) return v > 5 ? '#b8b0a0' : '#f4efe4'; if (p < -3 && v < -4.6) return Math.abs(p + 8) < 4 ? '#1c1418' : '#f4efe4'; return p > 8 ? '#5a6c94' : (Math.floor(p) + Math.floor(v)) % 7 === 0 ? '#5a6c94' : v < h + 1.6 ? '#7c90b8' : '#3a4a70'; }, '#1c1c2c');
        if (b >= 0) { const k = R.eo(R.sg(b, 0.05, 0.5)), sip = /茶酒|點心/.test(q.way.c), x = sip ? 47 : 46 + (1 - k) * 12, y = y1 + 4 - k * 13; R.me(g, q, { m: 'act', l: [1, 11], r: [12, 9 - k], mouth: b > 0.7 ? '#7a2a24' : null, held: sip ? null : (cell, a, c, X, Y) => { R.thin(g, X + a * 2 + 1, Y + c * 2 + 1.5, x + 1, y + 5, '#4c2c14', 1.5); R.thin(g, X + a * 2 + 1, Y + c * 2 + 1, x + 1, y + 4, '#c08c58', 1); }, over: band }); if (!sip) { R.rr(g, x - 5, y + 4, 11, 1.5, '#8c929c'); R.rr(g, x - 5, y + 3.5, 11, 0.5, '#e8ecf2'); } shoe(x, y, -0.1 + Math.sin(q.t * 3) * 0.06); if (k === 1) { for (let i = 0; i < 3; i++) { const z = (q.t * 1.4 + i / 3) % 1; R.rr(g, x - 4 + i * 4, y + 6 + z * 12, 1, 1.5, q.way.c === '炒菜' ? '#e8b060' : '#bfe0f0'); } R.mist(g, x, y - 5, q.t, 2, 3, '#b8c08c'); if (b > 0.5 && b < 1.6) Cook228.mark(g, 18, 22, '?'); } return; }
        if (u < 2.95) { const sn = u > 0.8 && (u % 0.9) > 0.45; for (let i = 0; i < 18 && u > 0.7; i++) { const z = (q.t * 0.9 + i / 18) % 1, x = 60 - z * 25, y = y1 - 4 + (43 - y1) * z - Math.sin(z * Math.PI) * 11 + Math.sin(z * 9 + q.t * 4) * 1.6; g.globalAlpha = 0.85 * (1 - z * 0.5); R.rr(g, x, y, 2, 1, '#ffe49a'); g.globalAlpha = 1; } R.me(g, q, { m: sn ? 'act' : 'idle', l: on < 1 ? [2, 8] : [2, 12], r: on < 1 ? [9, 8] : [12, 10], y: 65 - (sn ? 1 : 0), over: band }); return; }
        // 左右手輪流抓，一樣一樣丟進鍋裡，每一樣都進
        const e = R.sg(u, 4.1, 4.4); for (let i = 0; i < 7; i++) { const z = R.sg(u, 2.95 + i * 0.16, 3.4 + i * 0.16); if (z > 0 && z < 1) R.bit(g, L[i % L.length], (i % 2 ? 18 : 41) + (63 - (i % 2 ? 18 : 41)) * z, 34 - Math.sin(z * Math.PI) * (11 + (i % 3) * 3) + (y1 - 34) * z * z, Math.floor(z * 7 + i)); }
        R.me(g, q, e < 0.5 ? { l: Math.floor(u * 6) % 2 ? [0, 8] : [2, 11], r: Math.floor(u * 6) % 2 ? [11, 11] : [12, 8], over: band } : { m: 'act', l: [1, 11], r: [12, 8], over: (cell, X, Y) => { band(cell, X, Y); D.gleam(g, X + 17, Y + 14, 4 * R.hop(u, 4.25, 4.8)); }, mouth: '#7a2a24' });
      },
    },
    sip: {
      cats: '炒菜 飯麵 湯羹 蒸燉 悶 甜品 茶酒', hi: 2.9, say: '舀一點嚐了嚐，加一小撮，再嚐一次，成了！', bad: '自己先嚐了一口，舌頭伸出來就收不回去了。',
      ev: (q) => [[0.3, 's', 'st_stir', 0.7], [1.3, 's', 'ex_drink', 0.6], [2.1, 's', 'st_leaf', 0.5], ...(q.bad ? [[2.4, 's', 'ex_drink', 0.7], [2.7, 's', 'st_floorboom', 0.4]] : [[3.25, 's', 'ex_drink', 0.8], [3.6, 's', 'appear', 0.7], [3.65, 's', 'st_spark', 0.7]])],
      draw(g, q, u, b) {
        const R = Duel239, D = Duel241, y1 = D.rim(q), c = q.way.c === '茶酒' ? D.tea(q) : q.way.c === '甜品' ? '#f0b040' : q.fc; R.stove(g, q); D.pan(g, q);
        const at = (t) => { const k = R.eo(R.sg(t, 0, 0.35)); return [58 - k * 22, y1 + 1 + (45 - y1) * k - Math.sin(k * Math.PI) * 8]; }, spoon = (x, y, full) => (cell, a, d, X, Y) => { R.thin(g, X + a * 2 + 1, Y + d * 2 + 1.5, x, y + 0.5, '#8c8a94', 1); R.thin(g, X + a * 2 + 1, Y + d * 2 + 1, x, y, '#ffffff', 1); R.disc(g, x, y + 0.5, 2.6, '#8c8a94'); R.disc(g, x, y, 2.4, '#f4f2ec'); if (full) { R.disc(g, x, y - 0.4, 1.7, c); R.rr(g, x - 1, y - 1.4, 1, 0.5, '#ffffff'); } };
        if (b >= 0) { const [x, y] = at(b), k = b > 0.35, w = b > 0.6; R.me(g, q, { r: k ? [11, 10] : [12, 9], l: w ? [0, 9] : [2, 12], eye: w ? 'x' : k ? 'wide' : 'shut', skin: w ? '#b8d08c' : null, m: w ? 'wind' : 'idle', y: 65 - (b > 0.5 && b < 0.9 ? 3 : 0), held: k ? null : spoon(x, y, 1), over: w ? (cell, X, Y) => { const h = 6 + Math.sin(q.t * 14) * 1.5; R.rr(g, X + 10, Y + 18, 5, h, '#a83040'); R.rr(g, X + 10.5, Y + 18, 4, h - 0.5, '#f07080'); R.rr(g, X + 12, Y + 18, 1, h - 2, '#d04c60'); } : null }); if (w) { R.sweat(g, 40, 30, q.t); R.sweat(g, 15, 32, q.t + 0.4); } return; }
        if (u < 0.9) { const a = u * 7; R.me(g, q, { m: 'act', r: [12, 10], l: [2, 12], held: spoon(60 + Math.cos(a) * 5, y1 + 1, 0) }); return; }
        if (u < 1.9) { const [x, y] = at(u - 0.95); R.me(g, q, { r: u < 1.35 ? [11, 10] : [10, 10], l: [2, 12], eye: u > 1.4 ? 'shut' : '', held: spoon(x, y, u < 1.4) }); if (u > 1.45) Cook228.mark(g, 34, 17, '…'); return; }
        if (u < 2.7) { for (let i = 0; i < 12; i++) { const k = (u - 2.05) * 2.2 - i * 0.035; if (k > 0 && k < 1) R.rr(g, 46 + k * 15 + (i % 4) * k, 30 - Math.sin(k * 2.6) * 5 + k * k * (y1 - 24), 1, 1, i % 3 ? '#ffffff' : '#ffe49a'); } R.me(g, q, { m: u > 2.05 ? 'act' : 'idle', r: [12, 8], l: [2, 12] }); return; }
        const [x, y] = at(u - 2.85), z = u > 3.3, k = R.sg(u, 3.55, 3.9), j = R.hop(u, 3.55, 4.0); if (k > 0) R.rays(g, q.t, 29, 38, 0.42 * k, 46, '#ffe49a');
        R.me(g, q, k <= 0 ? { r: z ? [10, 10] : [11, 10], l: [2, 12], eye: 'shut', held: spoon(x, y, !z), blush: z ? 1 : 0 } : { l: [0, 8], r: [12, 8], y: 65 - j * 8, eye: 'star', mouth: '#7a2a24', blush: 1, held: spoon(43, 34 - j * 8, 0) }); if (k > 0) { for (let i = 0; i < 6; i++) { const e = (u * 0.9 + i / 6) % 1; D.gleam(g, 29 + Math.cos(i * 1.05) * (18 + e * 6), 36 + Math.sin(i * 1.05) * (17 + e * 5), 2.8 * Math.sin(e * Math.PI)); } R.love(g, 63, y1 - 8 - R.sg(u, 3.7, 4.6) * 9, R.sg(u, 3.7, 4.1), q.t); }
      },
    },
    behind: {
      cats: '炒菜 飯麵 湯羹 悶 燒烤 蒸燉', hi: 2.95, say: '背對著鍋子往後一拋，每一塊都落進鍋裡！', bad: '背對著鍋子往後一拋，全都掉在地上。',
      ev: (q) => [[0.05, 's', 'inn_fry'], [1.0, 's', 'fly_up', 0.4], [1.9, 's', 'fly_up', 0.4], ...(q.bad ? [[2.35, 's', 'fly_up', 0.7], [2.85, 's', 'st_drop', 0.8], [3.0, 's', 'st_drop', 0.8], [3.15, 's', 'st_drop', 0.8]] : [[3.05, 's', 'fly_up', 0.8], ...[3.6, 3.72, 3.84, 3.96, 4.08].map((t) => [t, 's', 'st_drop', 0.6]), [4.2, 's', 'ex_fire', 0.6]])],
      draw(g, q, u, b) {
        const R = Duel239, L = R.bitsOf(q.r), y1 = Duel241.rim(q), fire = q.bad ? 0 : R.hop(u, 4.15, 5.1), n = 9; if (fire) R.burn(g, 63, 47, 18, fire * 30, q.t); R.stove(g, q); Duel241.pan(g, q, fire * 3, 16);
        if (b >= 0) { for (let i = 0; i < n; i++) { const k = R.sg(b, i * 0.05, 0.6 + i * 0.05), x1 = i % 2 ? 91 + (i * 5) % 17 : 46 - (i * 3) % 5, bo = R.sg(b, 0.6 + i * 0.05, 0.85 + i * 0.05); if (k > 0) R.bit(g, L[i % L.length], 24 + (x1 - 24) * k, 38 - Math.sin(k * Math.PI) * 26 + 26 * k * k - Math.sin(bo * Math.PI) * 3, Math.floor(k * 9 + i)); } R.me(g, q, b < 0.9 ? { back: 1 } : b < 1.5 ? { flip: false, eye: 'wide', l: [1, 10], r: [10, 10] } : { l: [2, 12], r: [8, 9], eye: 'side' }); if (b > 0.95 && b < 1.6) Cook228.mark(g, 34, 17, '!'); return; }
        if (u < 2.75) { const k = (u % 0.9) / 0.9, h = Math.sin(k * Math.PI); for (let i = 0; i < 3; i++) R.bit(g, L[i % L.length], 41 + i * 3 - k * 4, 38 - h * (15 + i * 2), Math.floor(k * 7 + i)); R.me(g, q, { l: [1, 10], r: [12, 10 - Math.round(h)], eye: 'happy' }); return; }
        // 轉過身，往後一拋，一塊一塊落進鍋裡，一眼都沒有看
        for (let i = 0; i < n; i++) { const k = R.sg(u, 3.02 + i * 0.05, 3.55 + i * 0.07); if (k > 0 && k < 1) R.bit(g, L[i % L.length], 24 + (54 + (i * 5) % 19 - 24) * k, 36 - Math.sin(k * Math.PI) * (14 + (i % 3) * 3) + (y1 - 36) * k * k, Math.floor(k * 9 + i)); }
        R.me(g, q, u < 4.2 ? { back: 1, y: 65 - R.hop(u, 3.0, 3.25) * 3 } : { l: [0, 9], r: [12, 9], eye: 'happy', mouth: '#7a2a24', flip: true }); if (u > 3.0 && u < 3.3) for (const s of [0, 1]) R.thin(g, 22 + s * 10, 34, 26 + s * 12, 26, '#ffffff', 0.5);
      },
    },
  },
  // ---------- 評審桌上的東西（畫在桌上，不縮小） ----------
  // 飯碗：full 1 堆得尖尖的白飯，0 吃光了；small 小一半
  rice(g, x, y, full, small) {
    const im = Duel239.spr('飯碗' + full, 30, 26, (G, c) => {
      const p = ['#7c88a0', '#aab6ca', '#d4dce8', '#f0f4f8', '#ffffff'].map(c), blue = c('#3458ac'), sky = c('#8cace0');
      if (full) Duel239.ball(G, 15, 10, 10.6, 7.6, ['#c8bca0', '#e4dcc8', '#f8f4e8', '#ffffff', '#ffffff'].map(c), { tex: (a, b) => ((a * 7 + b * 13) % 6 === 0 ? -0.32 : (a * 5 + b * 3) % 7 === 0 ? 0.2 : 0) });
      else for (let i = -11; i <= 11; i++) for (let j = -2; j <= 2; j++) if (Math.hypot(i / 11.5, j / 2.6) <= 1) G.put(15 + i, 11 + j, p[j < 0 ? 0 : 1]);
      for (let j = 0; j < 11; j++) { const w = j > 8 ? 5 : Math.round(12 - Math.pow(j / 9, 2.2) * 6.4); for (let i = -w; i <= w; i++) { const u = i / w, m = Math.abs(((i + 60) % 8) - 4) + Math.abs(j - 5); G.put(15 + i, 12 + j, j === 0 ? p[4] : j === 1 || j === 8 ? blue : m < 2.4 ? (m < 1 ? sky : blue) : p[u < -0.6 ? 3 : u < 0.1 ? 4 : u < 0.6 ? 2 : 1]); } }
      G.rim(c('#3c4660'));
    }); if (small) g.drawImage(Duel239.half(im), Math.round(x) - 7, Math.round(y) - 7); else g.drawImage(im, Math.round(x) - 15, Math.round(y) - 13);
  },
  // 饅頭：h 0 一整個、1 左半、2 右半（撕開的那一面毛毛的）
  bun(g, x, y, h = 0) {
    g.drawImage(Duel239.spr('饅頭' + h, 30, 22, (G, c) => {
      const p = ['#b49c7c', '#d8c4a4', '#f0e4cc', '#fdf8ea', '#ffffff'].map(c), cut = (b) => 15 + Math.round(Math.sin(b * 1.7) * 1.3 + Math.sin(b * 0.7));
      for (let b = -9; b <= 7; b++) for (let a = -12; a <= 12; a++) { const d = Math.hypot(a / 12.4, b < 0 ? b / 9.2 : b / 7.6); if (d > 1) continue; const X = 15 + a, e = X - cut(b); if ((h === 1 && e > 0) || (h === 2 && e < 0)) continue; const n = 0.62 - a / 12 * 0.3 - b / 9 * 0.42 - d * d * 0.16; G.put(X, 12 + b, h && Math.abs(e) < 2.4 ? p[(X + b) % 3 ? 2 : 3] : p[Math.max(0, Math.min(4, Math.floor(n * 5)))]); }
      G.rim(c('#6c5438'));
    }), Math.round(x) - 15, Math.round(y) - 12);
  },
  // 算盤：f 撥到哪一格
  abacus(g, x, y, f) {
    g.drawImage(Duel239.spr('算盤' + (f % 4), 54, 28, (G, c) => {
      const w = ['#4c2814', '#7c4824', '#a4683a', '#cc9058'].map(c), b = ['#5c140c', '#a42c1c', '#e06048', '#ffb8a0'].map(c); for (let j = 1; j < 27; j++) for (let i = 1; i < 53; i++) { const o = i < 4 || i > 49 || j < 4 || j > 23, m = j === 10 || j === 11; if (o || m) G.put(i, j, w[j === 1 || i === 1 || j === 10 ? 3 : j === 3 || j === 23 || i === 3 ? 0 : (i + j * 3) % 11 ? 2 : 1]); else G.put(i, j, c('#2c1a10')); }
      for (let n = 0; n < 7; n++) { const X = 8 + n * 6.3, on = Math.floor(BG43.hash(n, f % 4, 5) * 5); for (let j = 4; j < 24; j++) if (j < 10 || j > 11) G.put(X + 2, j, c('#d8b070')); for (const Y of [on > 2 ? 7 : 4, ...[0, 1, 2, 3].map((k) => 12 + k * 3 - (k < on ? 0 : 0) + (k >= on ? 0 : 0)).map((v, k) => (k < on ? v : Math.min(21, v + 0)))]) for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) if (!(j !== 1 && (i === 0 || i === 4))) G.put(X + i, Y + j, b[j === 0 ? 3 : i < 2 ? 2 : j === 2 ? 0 : 1]); if (on < 4) for (let i = 0; i < 5; i++) if (i !== 2) for (let j = 0; j < 2; j++) G.put(X + i, 12 + on * 3 + j, c('#2c1a10')); }
      G.rim(c('#241008'));
    }), Math.round(x) - 27, Math.round(y) - 14);
  },
  // 琉璃鏡的框：中間空的，裡面的東西另外畫
  lens(g, x, y) {
    g.drawImage(Duel239.spr('琉璃鏡', 46, 46, (G, c) => { const p = ['#6c4008', '#b87c1c', '#f0c040', '#fff0a8'].map(c); for (let j = -16; j <= 16; j++) for (let i = -16; i <= 16; i++) { const d = Math.hypot(i, j); if (d > 11.4 && d < 15) { const n = (-i - j) / d; G.put(18 + i, 18 + j, p[n > 0.7 ? 3 : n > -0.2 ? 2 : n > -0.9 ? 1 : 0]); } else if (d <= 11.4 && Math.abs(i + j + 9) < 1.6 && d > 5) G.put(18 + i, 18 + j, c('#ffffff')); } for (let i = 0; i < 17; i++) for (let k = 0; k < 4; k++) G.put(28 + i * 0.8 + k * 0.5, 28 + i * 0.8 - k * 0.5 + 1, k === 0 ? c('#8c5428') : k < 3 ? c(i < 3 ? '#f0c040' : '#c4824c') : c('#e4b080')); G.rim(c('#3c2008')); }), Math.round(x) - 18, Math.round(y) - 18);
  },
  // 麻雀：f 0 翅膀上、1 翅膀下、2 站著；s 面向哪邊
  sparrow(g, x, y, f, s = 1) {
    const im = Duel239.spr('麻雀' + f, 30, 26, (G, c) => {
      const B = Duel239.ball, br = ['#4c2c18', '#7c4c28', '#a86c3c', '#cc9458'].map(c), lt = ['#a89478', '#d0c0a4', '#ece4d0', '#fffaf0'].map(c), dk = c('#2c1c14');
      for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) G.put(6 - i, 15 + j - i * 0.2 + (f === 2 ? i * 0.5 : 0), br[j ? 0 : 1]); B(G, 13, 15, 8, 5.4, lt); B(G, 12, 13.4, 7.4, 3.8, br); B(G, 20, 10, 4.8, 4.4, lt); B(G, 20, 8.4, 4.6, 2.8, br);
      if (f === 2) { B(G, 11, 14, 6, 3, br, { a: 0.2, k: -0.12 }); for (let i = 0; i < 4; i++) G.put(7 + i * 2, 16, lt[1]); for (const a of [12, 15]) for (let j = 0; j < 4; j++) G.put(a, 20 + j, c('#c08850')); }
      else for (let i = 0; i < 6; i++) Duel241.quill(G, 14 - i, 13, f ? 1.7 + i * 0.16 : -1.5 - i * 0.18, 11 - i * 0.8, 1.8, 0, [br[3], br[2], br[1], br[0]]);
      G.put(21, 9, dk); G.put(22, 9, dk); G.put(21, 10, dk); G.put(22, 10, dk); G.put(21, 9, c('#ffffff')); for (const [a, b] of [[18, 12], [19, 13], [18, 13]]) G.put(a, b, dk); for (let i = 0; i < 4; i++) for (let j = 0; j < 3 - i * 0.7; j++) G.put(24 + i, 10 + j + i * 0.3, c(j ? '#a87830' : '#e8b850')); G.rim(dk);
    }), X = Math.round(x), Y = Math.round(y); if (s > 0) g.drawImage(im, X - 15, Y - 23); else { g.save(); try { g.translate(X, 0); g.scale(-1, 1); g.drawImage(im, -15, Y - 23); } finally { g.restore(); } }
  },
  // 小香爐，插著三炷香；t 用來讓煙飄
  burner(g, x, y, t) {
    const R = Duel239; for (const [a, h] of [[-5, 19], [0, 23], [5, 18]]) { R.thin(g, x + a * 0.5, y - 9, x + a, y - 9 - h, '#a8643c', 1); R.rr(g, x + a, y - 10 - h, 1, 2, '#ff7030'); BGX.glow(g, x + a, y - 10 - h, 4, '#ff9048', 0.5); for (let i = 0; i < 7; i++) { const k = (t * 0.32 + i / 7) % 1; g.globalAlpha = 0.55 * (1 - k); R.rr(g, x + a + Math.sin(k * 7 + a) * 5 * k, y - 11 - h - k * 34, k < 0.4 ? 1 : 2, 3, '#f0f0f4'); } g.globalAlpha = 1; }
    g.drawImage(R.spr('香爐', 28, 20, (G, c) => { const p = ['#3c2c14', '#6c5424', '#a4843c', '#dcbc68', '#fff0b0'].map(c); R.ball(G, 14, 10, 10, 6, p, { tex: (a, b) => (Math.abs(b - 10) < 1 && a % 3 ? -0.3 : 0) }); for (let i = -10; i <= 10; i++) { G.put(14 + i, 4, p[4]); G.put(14 + i, 5, p[i < 0 ? 3 : 2]); G.put(14 + i, 6, p[1]); } for (const s of [-1, 1]) for (const [a, b] of [[11, 7], [12, 6], [12, 5], [12, 4], [11, 3], [11, 8]]) G.put(14 + s * a, b, p[s < 0 ? 3 : 2]); for (const a of [-7, 0, 6]) for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) G.put(14 + a + i, 15 + j, p[i ? 1 : 2]); G.rim(c('#241808')); }), Math.round(x) - 14, Math.round(y) - 15);
  },
  // 說話的框，裡面是一朵雲和半個太陽；k 1 是裝著點點
  chatbox(g, x, y, k) {
    const r = (a, b, w, h, c) => Duel239.rr(g, x + a, y + b, w, h, c); r(-17, -12, 34, 23, '#2a1c14'); r(-18, -10, 36, 19, '#2a1c14'); r(-16, -11, 32, 21, '#fffaf0'); r(-17, -9, 34, 17, '#fffaf0'); r(-13, 10, 6, 1, '#fffaf0'); r(-13, 11, 5, 2, '#2a1c14'); r(-12, 10, 4, 2, '#fffaf0');
    if (k) { for (const a of [-9, -1, 7]) r(a, -1, 3, 3, '#4a3a30'); return; } BGX.disc(g, x + 5, y - 3, 5, '#ffb838'); for (const [a, b, w, h] of [[4, -11, 2, 2], [12, -4, 2, 2], [10, -9, 2, 2]]) r(a, b, w, h, '#ffb838'); for (const [a, b, z, c] of [[-7, 3, 4, '#8cb4d8'], [0, 1, 6, '#8cb4d8'], [7, 3, 4, '#8cb4d8'], [-7, 2, 4, '#dceaf6'], [0, 0, 6, '#dceaf6'], [7, 2, 4, '#dceaf6'], [-1, -2, 3, '#ffffff']]) BGX.disc(g, x + a, y + b, z, c);
  },
  // 實心的多邊形，一格一格填（不會有糊掉的邊）
  poly(g, P, c, a = 1) { const ys = P.map((p) => p[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys)); g.globalAlpha = a; for (let y = y0; y <= y1; y++) { const X = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; if ((p[1] <= y) !== (q[1] <= y)) X.push(p[0] + (y - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }); X.sort((m, n) => m - n); for (let i = 0; i + 1 < X.length; i += 2) Duel239.rr(g, X[i], y, X[i + 1] - X[i], 1, c); } g.globalAlpha = 1; },
  side(q) { return q.me ? 1 : -1; },
  // ---------- 主審的反應：lo 是一到三星、hi 是四星以上，沒寫的都會出現 ----------
  REACT: {
    bowls: { c: 'r3', star: 'lo', if: (S, q) => !q.way.sip, act: '{J}就著這一道菜，一連扒了三碗白飯！', say: '飯還有沒有？再來一碗！', snd: [[0.05, 'ex_eat', 0.9], [0.68, 'inn_plate', 0.7], [0.8, 'ex_eat', 0.9], [1.43, 'inn_plate', 0.7], [1.55, 'ex_eat', 0.9], [2.18, 'inn_plate', 0.9]],
      draw: (g, S, q, u) => { const R = Duel239, D = Duel241, X = (v) => (q.me ? v : 228 - v), n = Math.min(3, Math.floor((u + 0.07) / 0.75)), k = u % 0.75, eat = u < 2.18, sk = S.J.look.skin || '#f6d3b3'; return { main: eat ? { l: [3, 11], r: [8, 8 + (Math.floor(u * 14) % 2)], eye: 'shut', dy: -(Math.floor(u * 14) % 2), held: R.sticks(g, 4, 118, 64), over: (cell, x, y) => { D.rice(g, x + 24, y + 47, k < 0.4 ? 1 : 0); for (const a of [2, 9]) cell(a, 11, sk, 1, 2); } } : { l: [0, 8], r: [11, 8], eye: 'happy', mouth: '#7a2a24', blush: 1, over: (cell, x, y) => { for (const [a, b] of [[14, 38], [32, 40], [30, 33]]) { R.rr(g, x + a, y + b, 3, 2, '#ffffff'); R.rr(g, x + a, y + b + 1, 3, 1, '#d8ccb4'); } } }, dish: { n: 0.85 - n * 0.24, cold: u > 2 }, chef: { eye: eat ? 'wide' : 'happy' }, side: () => ({ eye: 'side' }), front: (g) => { for (let i = 0; i < n; i++) D.rice(g, X(68), 96 - i * 7 - (i === n - 1 ? R.hop(u, i * 0.75 + 0.68, i * 0.75 + 0.92) * 8 : 0), 0); } }; } },
    tune: { c: 'r3', star: 'lo', act: '{J}往椅背上一靠，拍著肚子哼起小調來。', say: '這種味道，來一輩子都不會膩。', snd: [[0.2, 'x_whistle', 0.7], [1.7, 'x_whistle', 0.5]],
      draw: (g, S, q, u) => { const f = Math.floor(u * 3.4) % 2, C = ['#ffe070', '#8cd8f8', '#f8a0c8', '#a8e890']; return { main: { eye: 'happy', blush: 1, dx: Math.round(Math.sin(u * 3.4) * 3), dy: 2, l: [4, 12 + f], r: [7, 13 - f], mouth: u % 0.9 < 0.5 ? '#7a2a24' : null }, dish: { n: 0.25, cold: 1 }, chef: { eye: 'happy' }, side: () => ({ dx: 0, eye: u > 1.6 ? 'happy' : 'side' }), front: (g) => { for (let i = 0; i < 4; i++) { const k = (u * 0.42 + i / 4) % 1; g.globalAlpha = Math.min(1, (1 - k) * 2.4); Duel241.note(g, 82 + i * 21 + Math.sin(k * 7 + i) * 5, 36 - k * 28, C[i], 1); } g.globalAlpha = 1; } }; } },
    bun: { c: 'r2', star: 'lo', if: (S, q) => !q.way.sip, act: '{J}掰開一個饅頭，把盤子裡的湯汁擦得乾乾淨淨。', say: '家常菜就該這樣，一滴都別留。', snd: [[0.45, 'prop_cloth', 0.6], [0.9, 'inn_plate', 0.5], [1.5, 'inn_plate', 0.5], [2.35, 'ex_eat', 0.9]],
      draw: (g, S, q, u) => { const R = Duel239, D = Duel241, z = R.sg(u, 0.45, 0.8), w = R.sg(u, 0.85, 2.2), on = u > 0.8 && u < 2.25, x = Math.sin(u * 8) * 13, e = u > 2.25; return { main: on ? { l: [3, 12], r: [8, 14], eye: '', dy: 3 } : { l: z < 1 ? [4 - z, 11] : [3, 12], r: e ? [7, 10] : [7 + z, 11], eye: e ? 'happy' : '', mouth: e ? R.chewing(u) : null, blush: e, over: (cell, X, Y) => { if (z <= 0) D.bun(g, X + 24, Y + 47); else if (z < 1) { D.bun(g, X + 24 - z * 7, Y + 47, 1); D.bun(g, X + 24 + z * 7, Y + 47, 2); } else D.bun(g, X + 22, Y + 40, 1); } }, dish: { n: 0.3 * (1 - w), cold: 1 }, chef: { eye: e ? 'happy' : 'wide' }, front: (g) => { if (on) D.bun(g, 114 + x, 95 + Math.abs(Math.cos(u * 8)) * 2, 2); if (u > 2.2) D.gleam(g, 126, 97, R.hop(u, 2.25, 2.9) * 7, '#ffffff'); } }; } },
    pocket: { c: 'r2', star: 'lo', if: (S, q) => !q.way.sip, act: '{J}左看看、右看看，包了一塊悄悄塞進袖子裡。', say: '我……我帶回去給我家的狗。', snd: [[1.0, 'prop_cloth', 0.9], [1.75, 'prop_cloth', 0.7]],
      draw: (g, S, q, u) => { const R = Duel239, s = Duel241.side(q), k = R.eo(R.sg(u, 1.45, 1.9)), hid = u > 1.9; return { main: u < 0.95 ? { eye: 'side', flip: Math.floor(u / 0.48) % 2 ? q.me : !q.me, l: [3, 13], r: [8, 13] } : hid ? { eye: u > 2.1 && u < 2.8 ? 'shut' : 'side', l: [5, 12], r: [6, 12], blush: 1 } : { eye: 'side', l: [4, 13], r: [8, 13 - k * 2] }, dish: { n: u > 1 ? 0.62 : 0.88 }, chef: { eye: u > 1.4 ? 'happy' : '' }, side: () => ({ eye: 'side' }), front: (g) => { if (u > 1 && !hid) { g.save(); try { g.translate(114 + s * 26 * (1 - k) - s * k * 6, 90 - k * 18); const z = 1 - k * 0.5; g.scale(z, z); R.hanky(g, 0, 0, 1); } finally { g.restore(); } } if (hid) Duel241.note(g, 140, 30 - R.sg(u, 2, 3.4) * 14, '#ffe49a', 1); } }; } },
    pickle: { c: 'r1', star: 'lo', if: (S, q) => !q.way.sip && !q.r.tags.includes('甜'), act: '{J}從懷裡掏出一小罐辣醬，往盤子裡倒了半罐。', say: '嗯，這樣就好多了。', snd: [[0.2, 'prop_cloth', 0.6], [0.7, 'prop_jar', 0.9], [1.05, 'st_pour', 0.6], [2.6, 'ex_eat', 0.8]],
      draw: (g, S, q, u) => { const R = Duel239, D = Duel241, s = D.side(q), up = R.eo(R.sg(u, 0.05, 0.4)), t = R.eo(R.sg(u, 0.75, 1.05)) * (1 - R.eo(R.sg(u, 2.0, 2.25))), n = R.sg(u, 1.1, 2.0), jx = 114 + s * (24 - t * 10), jy = 92 - up * 24, L = u > 2.3; return { main: L ? R.bite(g, S, q, u - 2.3) : { l: [3, 13], r: [10, 10], eye: t > 0.5 ? '' : 'side', flip: !q.me }, dish: { n: 0.9 }, chef: { eye: 'wide' }, side: () => ({ eye: 'side' }), front: (g) => { if (n > 0) for (let i = 0; i < 26 * n; i++) { const a = i * 2.4, d = Math.sqrt(i / 26) * 14; R.disc(g, 114 + Math.cos(a) * d, 85 + Math.sin(a) * d * 0.34 + (d > 11 ? 3 : 0), 2.4, i % 3 ? '#c4281c' : '#e8543c'); if (i % 4 === 0) R.rr(g, 113 + Math.cos(a) * d, 84 + Math.sin(a) * d * 0.34, 2, 1, '#ffb090'); } if (t > 0.9) for (let i = 0; i < 7; i++) { const k = (u * 3 + i / 7) % 1; R.disc(g, 114 + s * 3 + Math.sin(i * 3 + u * 6) * 1.5, 76 + k * 9, 2, i % 2 ? '#c4281c' : '#e8543c'); } if (u < 2.35) D.jar(g, jx, jy, -s * t * 2.1, 0, 1, 1, u > 0.7); } }; } },
    chat: { c: 'r1', star: 'lo', if: (S) => S.sides.length > 0, act: '{J}嘗了一口，轉過頭跟旁邊的人聊起天氣。', say: '今天雲有點多啊。……喔，這一道？還可以。', snd: [[0.3, 'st_laugh', 0.5]],
      draw: (g, S, q, u) => { const f = Math.floor(u * 5) % 2, X = (v) => (q.me ? v : 228 - v), end = u > 2.4; return { main: { l: [2, 13], r: end ? [9, 13] : [11, 9 + f], mouth: !end && f ? '#7a3a30' : null, eye: end ? 'wide' : u % 1.6 > 1.45 ? 'shut' : '', flip: end ? q.me : !q.me }, dish: { n: 0.88 }, chef: { eye: 'side', m: end ? 'idle' : 'wind' }, side: (s, i) => (i ? { eye: 'side' } : { eye: end ? '' : 'happy', dy: 0, y: 95 + (end ? 0 : f), mouth: !end && !f ? '#7a3a30' : null }), front: (g) => { Duel241.chatbox(g, X(142), 22 - (Math.floor(u * 2) % 2), end ? 1 : 0); } }; } },
    water: { c: 'r0', star: 'lo', if: (S, q) => q.way.sip !== 'cup' && !q.r.tags.includes('甜'), act: '{J}一連灌了三大杯水，舌頭還是收不回來。', say: '鹽……鹽不用錢嗎？', snd: [[0.05, 'ex_drink', 0.9], [0.72, 'prop_cup', 0.8], [0.8, 'ex_drink', 0.9], [1.47, 'prop_cup', 0.8], [1.55, 'ex_drink', 0.9], [2.2, 'prop_cup', 0.9]],
      draw: (g, S, q, u) => { const R = Duel239, X = (v) => (q.me ? v : 228 - v), n = Math.min(3, Math.floor((u + 0.05) / 0.75)), k = u % 0.75, dr = u < 2.2; return { main: dr ? { l: [2, 10], r: [8, 9], eye: 'shut', dy: -Math.round(R.hop(k, 0, 0.6) * 4), over: (cell, x, y) => { R.mug(g, x + 26, y + 36, k < 0.45 ? '#bfe4f8' : ''); } } : { l: [3, 10], r: [8, 12], eye: 'x', skin: '#f0a890', over: (cell) => { cell(5, 9, '#7a2a24', 2, 1); cell(5, 10, '#f07888', 2, 2); cell(6, 10, '#c84860', 0.5, 2); } }, dish: { n: 0.9 }, chef: { eye: 'shut', m: 'wind', l: [2, 13], r: [9, 13] }, side: () => ({ eye: 'wide' }), front: (g) => { [[62, 99], [78, 99], [70, 91]].slice(0, n).forEach(([x, y]) => R.mug(g, X(x), y, '')); R.sweat(g, 137, 38, S.t); if (!dr) R.sweat(g, 90, 42, S.t + 0.5); } }; } },
    stone: { c: 'r0', star: 'lo', if: (S, q) => !q.way.sip, act: '{J}拿筷子敲了敲，盤子裡傳出「叩、叩」兩聲。', say: '我家的磨刀石，也是這個聲音。', snd: [[0.4, 'st_woodfish', 1], [0.9, 'st_woodfish', 1]], at: [[0.4, (S) => Duel239.cry(S, 114, 30, '叩！', '', 700)], [0.9, (S) => Duel239.cry(S, 114, 30, '叩！', '', 900)]],
      draw: (g, S, q, u) => { const R = Duel239, s = Duel241.side(q), h = u < 0.4 ? 1 - R.sg(u, 0.22, 0.4) : u < 0.9 ? R.hop(u, 0.4, 0.9) : 0, off = u > 1.3; return { main: { l: [2, 13], r: off ? [8, 13] : [9, 12 - Math.round(h * 2)], eye: off ? 'side' : 'wide', dy: off ? 0 : 3 }, dish: { n: 0.95, cold: 1, y: R.hop(u, 0.4, 0.5) + R.hop(u, 0.9, 1) }, chef: { eye: off ? 'shut' : 'wide', m: off ? 'wind' : 'idle', l: [2, 13], r: [9, 13] }, side: () => ({ eye: 'side' }), front: (g) => { if (!off) for (const o of [0, 4]) { const y = 84 - h * 15 + o * 0.6; R.thin(g, 112 + s * 4 + o, y + 1, 112 + s * 24 + o, y - 15, '#4c2210', 1); R.thin(g, 112 + s * 4 + o, y, 112 + s * 24 + o, y - 16, '#b05a30', 1); } for (const t of [0.4, 0.9]) { const k = R.sg(u, t, t + 0.28); if (k > 0 && k < 1) for (const a of [-2.6, -2, -1.1, -0.5]) R.thin(g, 116 + Math.cos(a) * (7 + k * 9), 86 + Math.sin(a) * (7 + k * 9), 116 + Math.cos(a) * (11 + k * 12), 86 + Math.sin(a) * (11 + k * 12), '#fff0a0', 1); } if (off) R.pair(g, q.me ? 60 : 146, 99); } }; } },

    bow: { c: 'r3', star: 'hi', act: '{J}站起來整了整衣領，朝著掌勺的人拱手行禮。', say: '這一道，我受教了。', snd: [[0.1, 'prop_cloth', 0.9], [0.85, 'in_beat', 0.8]],
      draw: (g, S, q, u) => { const R = Duel239, up = R.eo(R.sg(u, 0, 0.3)), b = R.eo(R.sg(u, 0.8, 1.1)) * (1 - R.eo(R.sg(u, 2.1, 2.5))), fix = u < 0.75; return { dark: 0.12, back: (g) => R.rays(g, S.t, 114, 60, 0.2 * up, 150, '#ffe8a0'), main: { flip: q.me, dy: -up * 13 + b * 9, m: b > 0.4 ? 'wind' : 'idle', l: fix ? [4, 9 + (Math.floor(u * 9) % 2)] : [5, 11], r: fix ? [7, 9] : [6, 11], eye: b > 0.3 ? 'shut' : fix ? '' : 'happy' }, dish: { n: 0.8 }, chef: u > 1.1 ? { l: [5, 11], r: [6, 11], m: u < 2.5 ? 'wind' : 'idle', eye: u < 2.5 ? 'shut' : 'happy' } : { eye: 'wide' }, side: () => ({ eye: 'wide', y: 95 - R.hop(u, 0.3, 0.7) * 3 }) }; } },
    glass: { c: 'r3', star: 'hi', if: (S, q) => !q.way.sip, act: '{J}掏出一片琉璃鏡，湊到盤子邊看了又看。', say: '這刀工，拿尺來量都挑不出毛病。', snd: [[0.15, 'prop_cloth', 0.6], [0.45, 'st_spark', 0.6], [2.1, 'st_spark', 0.7]],
      draw: (g, S, q, u) => { const R = Duel239, D = Duel241, up = R.eo(R.sg(u, 0.05, 0.4)), eye = u > 2, m = R.sg(u, 1.95, 2.15), x = eye ? 114 - 12 + 0 : 114 + Math.sin((u - 0.4) * 3.6) * 14 * up, y = eye ? 58 : 118 - up * 36, X = m > 0 && m < 1 ? x : x, sk = S.J.look.skin || '#f6d3b3'; return { main: { dy: eye ? 0 : 8, l: [2, 13], r: eye ? [8, 13] : [10, 13], eye: 'wide', flip: !q.me }, dish: { n: 0.88, cold: 1 }, chef: { eye: eye ? 'happy' : 'wide' }, side: () => ({ eye: 'side' }), front: (g) => {
        g.save(); try { g.beginPath(); g.arc(X, y, 12.5, 0, 7); g.clip(); if (eye) { R.rr(g, X - 13, y - 13, 26, 26, sk); R.rr(g, X - 11, y - 9, 22, 18, '#ffffff'); R.rr(g, X - 13, y - 13, 26, 5, PX.shade(sk, -0.12)); R.rr(g, X - 11, y - 9, 22, 2, '#3a241c'); const e = Math.round(Math.sin(u * 5) * 4); BGX.disc(g, X + e, y, 6, '#5a3420'); BGX.disc(g, X + e, y, 4, '#1a100c'); R.rr(g, X + e - 3, y - 4, 3, 3, '#ffffff'); }
          else { R.rr(g, X - 13, y - 13, 26, 26, '#f4efe4'); const im = q.D && q.D.im; if (im) { const z = 5; g.drawImage(im, X - 8 * z - (X - 114) * 1.6, y - 8 * z - 4, 16 * z, 16 * z); } g.globalAlpha = 0.16; R.rr(g, X - 13, y - 13, 26, 26, '#a8e0f8'); g.globalAlpha = 1; } } finally { g.restore(); } D.lens(g, X, y); if (!eye) D.gleam(g, X - 9, y - 9, 3 + Math.sin(u * 8) * 2, '#ffffff'); else D.gleam(g, 128, 82, R.hop(u, 2.1, 3) * 8); } }; } },
    cloud: { c: 'r3', star: 'hi', act: '{J}腳底下冒出一團雲，整個人浮高了半尺。', say: '我沒有飄。我坐得很穩。', snd: [[0.15, 'fly_up', 0.6], [2.4, 'in_huff', 0.3]],
      draw: (g, S, q, u) => { const R = Duel239, f = R.eo(R.sg(u, 0.15, 0.9)), dy = -21 * f + Math.sin(u * 3) * 2 * f; return { back: (g) => BGX.glow(g, 114, 76 + dy, 40 * f, '#fff4c8', 0.4), main: { dy, dx: Math.round(Math.sin(u * 1.7) * 3 * f), l: [2, 13], r: [9, 13], eye: u < 0.4 ? 'wide' : 'shut', blush: 1, over: (cell, X, Y) => { for (const [a, b, z] of [[-20, 2, 7], [20, 2, 7], [-10, 4, 8], [11, 4, 8], [0, 5, 9]]) R.cloudlet(g, X + 24 + a + Math.sin(u * 3 + a) * 1.5, Y + 70 + b, z * f, 1, ['#ffffff', '#f0f6fc', '#b4cce4']); } }, dish: { n: 0.82 }, chef: { eye: 'wide' }, side: () => ({ eye: 'wide', y: 95 }), front: (g) => { for (let i = 0; i < 5; i++) { const k = (u * 0.6 + i / 5) % 1; Duel241.gleam(g, 84 + i * 15 + Math.sin(i * 4) * 4, 92 - k * 60, 3 * Math.sin(k * Math.PI) * f); } } }; } },
    notes: { c: 'r2', star: 'hi', act: '{J}一邊回味一邊動筆，一下子就記滿了一張紙。', say: '料好，手藝也跟得上。就差那麼一點。', snd: [[0.2, 'prop_cloth', 0.5], [0.45, 'x_brush', 0.8], [1.2, 'x_brush', 0.8], [1.9, 'x_brush', 0.7]],
      draw: (g, S, q, u) => { const R = Duel239, X = (v) => (q.me ? v : 228 - v), n = Math.floor(R.sg(u, 0.4, 2.5) * 15), sx = X(68), i = Math.min(14, n), tx = sx + 10 - Math.floor(i / 3) * 5, ty = 89 + (i % 3) * 3.4 + Math.sin(u * 24), on = u < 2.5; return { main: { flip: q.me, l: [2, 13], r: on ? [9, 13] : [7, 10], eye: on ? (u % 1.1 > 0.9 ? 'shut' : '') : 'shut', dy: on ? 3 : 0 }, dish: { n: 0.85, x: (q.me ? 1 : -1) * 6 }, chef: { eye: 'side' }, side: () => ({ eye: 'side' }), front: (g) => { R.sheet(g, sx, 86, n); const hx = on ? tx + (q.me ? 10 : -10) : X(94), hy = on ? ty - 14 : 74; if (on) { R.thin(g, tx, ty, tx + (hx - tx) * 0.24, ty - 3.4, '#1c1614', 2); R.thin(g, tx + (hx - tx) * 0.24, ty - 3.4, hx, hy, '#6c3c1c', 2); R.thin(g, tx + (hx - tx) * 0.24, ty - 4.4, hx, hy - 1, '#c88c50', 1); R.rr(g, hx - 1, hy - 1, 3, 2, '#e04a3a'); } } }; } },
    sniff: { c: 'r2', star: 'hi', if: (S, q) => !q.way.sip, act: '{J}湊過去聞了三下，才捨得咬下去。', say: '這麼大的菜，做到這樣不容易。功夫還可以再深一點。', snd: [[0.1, 'st_sniff', 0.8], [0.55, 'st_sniff', 0.8], [1.0, 'st_sniff', 0.9], [2.0, 'ex_eat', 0.8]],
      draw: (g, S, q, u) => { const R = Duel239, sm = u < 1.5, h = Math.sin((u % 0.45) / 0.45 * Math.PI); return { main: sm ? { l: [2, 14], r: [9, 14], eye: 'shut', dy: 5 + Math.round(h * 5), blush: 1 } : R.bite(g, S, q, u - 1.5), dish: { n: u > 1.9 ? 0.75 : 0.9 }, chef: { eye: u > 2.2 ? 'happy' : 'wide' }, front: (g) => { if (sm) for (let i = 0; i < 8; i++) { const k = (u * 1.5 + i / 8) % 1; R.cloudlet(g, 114 + Math.sin(i * 2.6 + k * 4) * 12 * (1 - k), 84 - k * 18, 1 + (1 - k) * 1.3, 0.7 * (1 - k * 0.6), ['#ffffff', '#fff4d8', '#ecd0a0']); } } }; } },
    abacus: { c: 'r1', star: 'hi', act: '{J}從袖子裡拿出算盤，把這一盤的料錢算了一遍。', say: '這麼貴的料，做成這樣……唉。', snd: [[0.2, 'prop_cloth', 0.6], ...[0.6, 0.8, 1.0, 1.3, 1.5, 1.7, 1.9].map((t) => [t, 'prop_wood', 0.5]), [2.3, 'in_huff', 0.6]],
      draw: (g, S, q, u) => { const R = Duel239, s = Duel241.side(q), up = R.eo(R.sg(u, 0.05, 0.4)), on = u > 0.5 && u < 2.1, f = Math.floor(u * 9); return { main: { l: [2, 13], r: on ? [7 + (f % 3), 13] : [8, 13], eye: on ? '' : u > 2.1 ? 'shut' : 'side', dy: on ? 2 : 0, m: u > 2.2 ? 'wind' : 'idle' }, dish: { n: 0.88, x: -s * 36 }, chef: { eye: u > 2 ? 'shut' : 'wide', m: u > 2 ? 'wind' : 'idle', l: [2, 13], r: [9, 13] }, side: () => ({ eye: 'side' }), front: (g) => { Duel241.abacus(g, 114 + s * 7, 112 - up * 20, on ? f : 2); if (on) R.rr(g, 114 + s * 7 - 18 + (f * 13) % 34, 80, 5, 5, S.J.look.skin || '#f6d3b3'); for (let i = 0; i < 6; i++) { const k = R.sg(u, 0.7 + i * 0.24, 1.9 + i * 0.24); if (k > 0 && k < 1) { g.globalAlpha = Math.min(1, (1 - k) * 2); R.coin(g, 114 + s * 7 + (i - 2.5) * 12 + Math.sin(k * 6 + i) * 3, 74 - k * 58, Math.floor(u * 10 + i)); g.globalAlpha = 1; } } } }; } },
    garnish: { c: 'r1', star: 'hi', if: (S, q) => !q.way.sip, act: '{J}把盤邊那朵蘿蔔花吃了，其他的沒有再動。', say: '這朵蘿蔔花不錯。', snd: [[0.75, 'ex_eat', 0.8], [1.6, 'inn_plate', 0.6]],
      draw: (g, S, q, u) => { const R = Duel239, D = Duel241, s = D.side(q), k = R.eo(R.sg(u, 0.35, 0.7)), P = R.eo(R.sg(u, 1.6, 2.1)), im = R.half(D.PEONY(2)), fx = 114 + s * 25 * (1 - k), fy = 94 - k * 24; return { main: u < 0.75 ? { l: [2, 13], r: [9, 13 - k * 3], mouth: k > 0.8 ? '#6a2a24' : null } : { l: [2, 13], r: u > 1.5 && u < 2.3 ? [10, 14] : [9, 12], mouth: u < 1.7 ? R.chewing(u) : null, eye: u < 1.5 ? 'happy' : 'side' }, dish: { n: 0.95, x: -s * P * 20 }, chef: { eye: 'wide', m: u > 2.2 ? 'wind' : 'idle' }, side: () => ({ eye: 'side' }), front: (g) => { if (u < 0.78) { const z = 0.5 - k * 0.12; g.drawImage(im, Math.round(fx - im.width * z / 2), Math.round(fy - im.height * z * 0.7), Math.round(im.width * z), Math.round(im.height * z)); if (k > 0.05) for (const o of [0, 3]) { R.thin(g, fx + s * 3, fy - 2 + o, fx + s * 24, fy - 8 + o, '#4c2210', 1); R.thin(g, fx + s * 3, fy - 3 + o, fx + s * 24, fy - 9 + o, '#b05a30', 1); } } if (u > 2.2) Cook228.mark(g, 138, 22, '…'); } }; } },
    pray: { c: 'r0', star: 'hi', act: '{J}點了三炷香，對著盤子裡的好材料拜了三拜。', say: '你們……一路好走。', snd: [[0.1, 'ex_incense', 0.8], [0.7, 'st_woodfish', 0.7], [1.3, 'st_woodfish', 0.7], [1.9, 'st_woodfish', 0.7]],
      draw: (g, S, q, u) => { const R = Duel239, X = (v) => (q.me ? v : 228 - v), b = Math.max(R.hop(u, 0.6, 1.1), R.hop(u, 1.2, 1.7), R.hop(u, 1.8, 2.3)); return { dark: 0.3 * R.sg(u, 0, 0.5), main: { l: [5, 11], r: [6, 11], eye: 'shut', dy: Math.round(b * 9), m: b > 0.4 ? 'wind' : 'idle' }, dish: { n: 0.95, cold: 1 }, chef: { eye: 'tear', m: 'wind', l: [5, 11], r: [6, 11] }, side: () => ({ eye: 'shut', l: [5, 11], r: [6, 11], y: 95 + Math.round(b * 4) }), front: (g) => { Duel241.burner(g, X(72), 98, S.t); } }; } },
    faint: { c: 'r0', star: 'hi', act: '{J}咚的一聲往後倒下去，桌子後面慢慢伸出一面小白旗。', say: '我……我看見河對岸有人在招手……', snd: [[0.3, 'fly_up', 0.3], [0.62, 'st_floorboom', 1], [0.65, 'clatter', 0.9], [1.5, 'prop_cloth', 0.7]], at: [[0.62, (S) => { S.shake = 5; }]],
      draw: (g, S, q, u) => { const R = Duel239, s = Duel241.side(q), k = R.sg(u, 0.25, 0.62), w = R.eo(R.sg(u, 1.4, 2.0)), sk = S.J.look.skin || '#f6d3b3'; return { main: k < 1 ? { eye: 'x', mouth: '#5a3040', l: [0, 9], r: [11, 9], spin: k > 0.45 ? -90 : 0, dy: k * k * 60, dx: -s * k * 8 + (u < 0.25 ? Math.floor(u * 24) % 2 * 3 : 0) } : { dy: 300 }, dish: { n: 0.92 }, chef: { eye: 'wide', l: [1, 9], r: [10, 9] }, side: () => ({ eye: 'wide', y: 95 - R.hop(u, 0.62, 0.9) * 6 }), back: (g) => {
        if (w > 0) { const y = 86 - w * 42, x = 112 - s * 33 + Math.round(Math.sin(u * 4) * 2); R.rr(g, x, y, 2, 60, '#5c3418'); R.rr(g, x, y, 1, 60, '#b07840'); for (let i = 0; i < 24; i++) { const o = Math.round(Math.sin(i * 0.42 - u * 7) * 2 * Math.min(1, i / 8)); R.rr(g, x + 2 + i, y + 1 + o, 1, 15, i % 9 > 5 ? '#dcdce8' : '#ffffff'); R.rr(g, x + 2 + i, y + o, 1, 1, '#8c8ca4'); R.rr(g, x + 2 + i, y + 16 + o, 1, 1, '#8c8ca4'); } R.rr(g, x + 26, y + Math.round(Math.sin(23 * 0.42 - u * 7) * 2), 1, 17, '#8c8ca4'); R.rr(g, x - 5, 76 + (1 - w) * 30, 11, 14, PX.shade(sk, -0.5)); R.rr(g, x - 4, 77 + (1 - w) * 30, 9, 12, sk); for (const a of [2, 5, 8]) R.rr(g, x - 4, 77 + (1 - w) * 30 + a, 9, 1, PX.shade(sk, -0.18)); }
        const p = R.sg(u, 0.62, 1.3); if (p > 0 && p < 1) for (let i = 0; i < 6; i++) R.smoke(g, 114 + (i - 2.5) * (12 + p * 9), 82 - p * 12, p, 0.8); } }; } },

    fire: { c: 'r3', if: (S, q) => q.r.tags.includes('辣'), act: '{J}一張嘴就噴出一條火龍，旁邊的人趕快低頭！', say: '過癮！再來！', snd: [[0.3, 'ex_fire', 1], [1.65, 'ex_fire', 0.8]], at: [[0.3, (S) => { S.shake = 4; }], [1.65, (S) => { S.shake = 3; }]],
      draw: (g, S, q, u) => { const R = Duel239, s = Duel241.side(q), P = [[0.3, 1.25], [1.65, 2.35]], on = P.some(([a, b]) => u > a && u < b), C = ['#fffbe0', '#fff090', '#ffc83c', '#ff8c24', '#e84c18', '#a82c14']; return { main: { skin: '#f49878', flip: !q.me, l: on ? [1, 10] : [0, 8], r: on ? [8, 13] : [11, 8], eye: on ? 'shut' : 'star', dx: on ? -s * (2 + Math.floor(u * 20) % 2) : 0, over: (cell) => cell(6, 9, '#5a1410', 2, 1.5) }, dish: { n: 0.8 }, chef: { eye: on ? 'wide' : 'happy' }, side: () => ({ eye: on ? 'shut' : 'wide', y: 95 + (on ? 26 : 0), l: on ? [3, 8] : [2, 12], r: on ? [8, 8] : [9, 12] }), rival: on ? { y: 97 + 26, eye: 'shut' } : {}, front: (g) => { if (on) BGX.glow(g, 114 + s * 50, 60, 50, '#ff9838', 0.5); for (const [e, m, z0, h] of [[4, 0.99, 1.15, 0], [3, 0.94, 0.85, 1], [2, 0.86, 0.6, 1], [0, 0.72, 0.34, 1]]) for (const [a, b] of P) for (let i = 0; i < 72; i++) { const t = a + i / 72 * (b - a - 0.1), k = (u - t) / 0.46; if (k <= 0 || k >= m) continue; const w = R.eo(k), x = 114 + s * (9 + w * 106), y = 66 + h + Math.sin(i * 2.4) * w * 11 + Math.sin(u * 15 - w * 6) * w * 5 - k * k * 14, z = (2.4 + w * 8.5) * z0 * (1 - k * k * 0.75); BGX.disc(g, Math.round(x), Math.round(y), Math.round(z), C[Math.min(5, e + (k > 0.7 && e > 1 ? 1 : 0))]); if (e === 4 && i % 3 === 0) R.rr(g, x + s * z, y - z - 2 - (i % 5), 2, 2, '#ffb040'); } if (!on && u > 1.25) R.mist(g, 114 + s * 8, 60, S.t, 3, 3, '#a09890'); } }; } },
    drum: { c: 'r3', act: '{J}拿筷子敲起碗來，敲一下喊一聲好！', say: '好！好！好！', snd: [0.3, 0.55, 0.8, 1.2, 1.45, 1.7, 2.1, 2.35, 2.6].map((t, i) => [t, i % 3 === 2 ? 'prop_cup' : 'st_woodfish', 0.8]), at: [[0.3, (S) => Duel239.cry(S, 60, 60, '好！', '', 700)], [0.55, (S) => Duel239.cry(S, 114, 30, '好！', '', 700)], [0.8, (S) => Duel239.cry(S, 168, 60, '好！', '', 900)]],
      draw: (g, S, q, u) => { const R = Duel239, f = Math.floor((u + 0.2) / 0.25) % 2, h = Math.abs(Math.sin((u + 0.2) / 0.25 * Math.PI)); return { main: { l: [1, 12 - (f ? 0 : 1)], r: [10, 12 - (f ? 1 : 0)], eye: 'happy', mouth: h > 0.4 ? '#7a2a24' : null, dy: -Math.round(h * 3), blush: 1 }, dish: { n: 0.7, y: -Math.round(h * 2) }, chef: { eye: 'happy', y: 97 - h * 4 }, side: (s, i) => ({ eye: 'happy', y: 95 - Math.round((i ? 1 - h : h) * 3) }), front: (g) => { for (const [x, d, k] of [[82, 1, f ? 0 : h], [146, -1, f ? h : 0]]) { R.cup(g, x, 100, '#c8d2de', 0.1); for (const o of [0, 3]) { const y = 88 - k * 14 + o; R.thin(g, x + d * 3, y + 1, x + d * 19, 79 + o, '#4c2210', 1); R.thin(g, x + d * 3, y, x + d * 19, 78 + o, '#b05a30', 1); } if (k < 0.2) for (const a of [-6, 0, 6]) R.rr(g, x + a, 82 - Math.abs(a) * -0.3, 1, 3, '#fff0a0'); } } }; } },
    cheeks: { c: 'r2', if: (S, q) => !q.way.sip, act: '{J}左邊嚼一嚼，又換到右邊嚼一嚼，想了很久才點頭。', say: '好吃是好吃，好像還少了一點什麼。', snd: [[0.1, 'ex_eat', 0.7], [1.0, 'ex_eat', 0.7]],
      draw: (g, S, q, u) => { const R = Duel239, side = u < 0.95 ? 0 : u < 1.9 ? 1 : -1, sk = S.J.look.skin || '#f6d3b3', n = R.hop(u, 2.2, 2.6) + R.hop(u, 2.7, 3.1); return { main: { eye: side < 0 ? 'shut' : u % 0.95 < 0.5 ? '' : 'shut', l: [2, 13], r: side < 0 ? [6, 10] : [9, 13], dy: Math.round(n * 4), over: (cell, X, Y) => { if (side >= 0) { const x = X + (side ? 33 : 15), y = Y + 35 + (Math.floor(u * 7) % 2), z = 5; BGX.disc(g, x + (side ? 1 : -1), y, z, PX.shade(sk, -0.3)); BGX.disc(g, x, y, z, sk); BGX.disc(g, x - 1, y - 2, 2, PX.shade(sk, 0.4)); R.rr(g, x - 3, y + 3, 6, 1, PX.shade(sk, -0.16)); } } }, dish: { n: 0.86 }, chef: { eye: n > 0.1 ? 'happy' : '' }, front: (g) => { if (u > 1.9 && u < 2.7) Cook228.mark(g, 138, 22, '…'); } }; } },
    bird: { c: 'r1', act: '一隻麻雀飛了進來，{J}的眼睛就一路跟著牠跑。', say: '嗯？有，我有在吃。', snd: [[0.1, 'prop_cloth', 0.4], [1.1, 'prop_cup', 0.4], [2.3, 'prop_cloth', 0.5]],
      draw: (g, S, q, u) => { const R = Duel239, s = Duel241.side(q), a = R.sg(u, 0, 1.05), z = R.sg(u, 2.2, 3.1), sit = a >= 1 && z <= 0, f = Math.floor(u * 14) % 2, x = z > 0 ? 114 + s * 24 + s * z * 100 : 114 + s * (24 - (1 - a) * 150), y = z > 0 ? 97 - z * 92 : 97 - Math.sin(a * Math.PI * 0.5 + Math.PI / 2) * 70 - Math.sin(a * 9) * 6 * (1 - a), pk = sit && u % 0.4 < 0.2 ? 3 : 0; return { main: { eye: sit ? 'wide' : 'side', flip: x < 114, l: [2, 13], r: sit ? [10, 11] : [9, 12], dy: sit ? 4 : 0 }, dish: { n: sit || z > 0 ? 0.82 : 0.88 }, chef: { eye: 'side' }, side: () => ({ eye: x > 170 || x < 58 ? 'wide' : 'side' }), front: (g) => { Duel241.sparrow(g, x, y + pk, sit ? 2 : f, sit ? -s : s); if (z > 0 && z < 0.7) R.rr(g, x + s * 13, y - 11, 3, 2, q.fc); } }; } },
    wall: { c: 'r0', act: '{J}慢慢轉過身去，背對著盤子坐了好一會兒。', say: '讓我靜一靜。', snd: [[0.5, 'prop_cloth', 0.7], [1.1, 'in_huff', 0.6]],
      draw: (g, S, q, u) => { const R = Duel239, on = u > 0.55, k = R.sg(u, 0.55, 1); return { dark: 0.24 * k, main: on ? { back: 1, dy: 4 + Math.round(Math.sin(u * 2) * 1) } : { eye: 'shut', l: [2, 13], r: [9, 13], m: 'wind' }, dish: { n: 0.92 }, chef: { eye: on ? 'wide' : '', m: u > 1.6 ? 'wind' : 'idle', l: [2, 13], r: [9, 13] }, side: () => ({ eye: 'side' }), front: (g) => { if (on) { for (let i = 0; i < 9; i++) R.rr(g, 92 + i * 5.4, 10 + (i * 7) % 5, 1, (10 + (i * 11) % 9) * k, '#5c74a8'); Cook228.mark(g, 142, 26, '…'); } } }; } },
  },
  PRE: {
    bury: { star: 'lo', act: '{J}把臉埋進碗裡，半天沒有抬起來！', snd: [[0.1, 'ex_slurp', 0.9], [0.6, 'ex_slurp', 0.9]], draw: (g, S, q, u) => { const R = Duel239, k = R.eo(R.sg(u, 0.02, 0.22)), f = Math.floor(u * 11) % 2; return { main: { dy: k * 15 + f, l: [2, 13], r: [9, 13], eye: 'happy' }, dish: { hide: 1 }, chef: { eye: 'wide' }, side: () => ({ eye: 'wide' }), front: (g) => { R.bigbowl(g, 114 + f, 98 - f, q.fc, 0.9); for (let i = 0; i < 8; i++) { const z = (u * 2 + i / 8) % 1; R.drop(g, 114 + (i % 2 ? 14 : -14), 82, (i % 2 ? 1 : -1) * (14 + i * 5), -46 - (i * 13) % 20, z * 0.7, 2, q.fc); } } }; } },
    drop: { if: (S, q) => !q.way.sip, act: '{J}手裡的筷子掉了，自己一點都沒有發現！', snd: [[0.42, 'prop_wood', 0.9], [0.66, 'prop_wood', 0.6]], draw: (g, S, q, u) => { const R = Duel239, a = R.sg(u, 0.15, 0.42), h = R.hop(u, 0.42, 0.66) * 7, X = 132, y = 68 + a * a * 30 - h, w = a < 1 ? a * 1.4 : 1.4 - R.sg(u, 0.42, 0.66) * 1.3; return { main: { l: [2, 13], r: [10, 10], eye: 'star', mouth: '#7a2a24', blush: 1 }, dish: { n: 0.85 }, chef: { eye: 'wide' }, side: () => ({ eye: 'side' }), front: (g) => { for (const o of [0, 4]) { const c = Math.cos(w + o * 0.06) * 21, d = -Math.sin(w + o * 0.06) * 21; R.thin(g, X + o - c * 0.5, y - d * 0.5 + 1, X + o + c * 0.5, y + d * 0.5 + 1, '#4c2210', 1); R.thin(g, X + o - c * 0.5, y - d * 0.5, X + o + c * 0.5, y + d * 0.5, '#b05a30', 1); } } }; } },
    gale: { star: 'hi', act: '一道金光從盤子裡衝出來，把{J}照得睜不開眼睛！', snd: [[0, 'reveal', 1], [0.1, 'fly_up', 0.7]], at: [[0.05, (S) => { S.shake = 4; }]], draw: (g, S, q, u) => { const R = Duel239, k = R.eo(R.sg(u, 0, 0.3)); return { dark: 0.42 * k, back: (g) => { R.rays(g, S.t, 114, 92, 0.6 * k, 170, '#ffe070'); BGX.glow(g, 114, 70, 60 * k, '#fff0a0', 0.6); }, main: { l: [0, 8 + Math.floor(u * 14) % 2], r: [11, 9 - Math.floor(u * 14) % 2], eye: u < 0.55 ? 'shut' : 'star', mouth: '#7a2a24', dy: -4 * k - Math.floor(u * 14) % 2 }, dish: { n: 0.85, cold: 1 }, chef: { eye: 'wide', l: [3, 8], r: [8, 8] }, side: () => ({ eye: 'wide', l: [3, 8], r: [8, 8] }), front: (g) => { g.globalAlpha = 0.5 * k; for (let i = 0; i < 9; i++) { const w = 3 - Math.abs(i - 4) * 0.5; R.rr(g, 96 + i * 4.4, 0, w, 88, '#fff6c0'); } g.globalAlpha = 1; for (let i = 0; i < 22; i++) { const z = (u * 1.6 + i * 0.37) % 1, a = (i * 0.61) % 1 * 2 - 1; R.rr(g, 114 + a * (16 + z * 90), 88 - z * 84, 2, 2 + z * 5, i % 3 ? '#ffe070' : '#ffffff'); } } }; } },
  },
  // ---------- 幻覺 ----------
  DREAM: {
    // 小時候的灶房
    home: { star: 'lo', act: '{J}又變回五歲那年，坐在門檻上，等著灶房裡喊吃飯。', snd: [[0.6, 'st_growlbelly', 0.7], [1.75, 'inn_plate', 0.7], [2.7, 'ex_eat', 0.8], [3.4, 'ex_eat', 0.7]], at: [[0.6, (S) => Duel239.cry(S, 176, 62, '咕嚕……', '', 1000)], [1.75, (S) => Duel239.cry(S, 74, 34, '吃飯囉！', '', 1300)]],
      bg: () => Duel239.back('家', 228, 128, (g, r, P) => {
        const R = Duel239, q = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
        P.ditherGrad(g, 0, 96, ['#5c3a20', '#8c5c34', '#b07c48', '#a06c3c']); P.ditherGlow(g, 60, 78, 84, '#ffb860', 0.6);
        for (let i = 0; i < 520; i++) { const x = r() * 228, y = r() * 94; g.globalAlpha = 0.35; q(Math.round(x), Math.round(y), 1 + Math.round(r() * 3), 1, r() < 0.5 ? '#6c4424' : '#d09c60'); } g.globalAlpha = 1;
        for (let x = 0; x < 228; x++) { const h = 9 + (P.vnoise(x * 0.05, 3, 2) * 2 | 0); q(x, 0, 1, h, '#3c2414'); q(x, 2, 1, 1, '#6c4828'); q(x, h - 1, 1, 1, '#24140a'); } for (const x of [18, 118]) { q(x, 0, 9, 96, '#4c2c18'); q(x + 1, 0, 2, 96, '#7c5030'); q(x + 7, 0, 2, 96, '#2c180c'); }
        for (const x of [36, 48, 60]) { q(x, 9, 1, 5, '#c8a870'); for (let j = 0; j < 6; j++) { R.disc(g, x - 2, 15 + j * 3, 2, j % 2 ? '#f4ecd8' : '#e0d0b4'); R.disc(g, x + 2, 16 + j * 3, 2, '#fffaf0'); } } for (const x of [84, 94]) { q(x, 9, 1, 4, '#c8a870'); for (let j = 0; j < 9; j++) { q(x - 3 + (j % 2) * 3, 13 + j * 2, 4, 1, '#e04028'); q(x - 3 + (j % 2) * 3, 14 + j * 2, 3, 1, '#a42818'); } }
        // 門外：傍晚的天、山、一棵大樹、一群歸巢的鳥
        const o = R.back('家外', 92, 96, (h, r2, P2) => { P2.ditherGrad(h, 0, 74, ['#7c5ca0', '#d87c8c', '#ffac6c', '#ffdc94']); P2.ditherGlow(h, 62, 56, 34, '#fff4c0', 0.9); BGX.disc(h, 62, 54, 9, '#fff0b0'); for (const [y, c, a] of [[58, '#a86c84', 0.05], [66, '#7c5470', 0.08]]) for (let x = 0; x < 92; x++) { const t = Math.round(P2.vnoise(x * a, y, 3) * 16); h.fillStyle = c; h.fillRect(x, y - t + 4, 1, 60); } P2.ditherGrad(h, 70, 96, ['#8c7848', '#a88c54', '#7c6438']); for (let i = 0; i < 70; i++) { h.fillStyle = i % 2 ? '#6c7838' : '#94a04c'; h.fillRect(Math.round(r2() * 92), 70 + Math.round(r2() * 24), 2, 1); } for (let y = 24; y < 74; y++) { h.fillStyle = '#3c2420'; h.fillRect(16 + Math.round(Math.sin(y * 0.1) * 1.4), y, 5 + (y > 66 ? y - 66 : 0), 1); h.fillStyle = '#6c4434'; h.fillRect(16 + Math.round(Math.sin(y * 0.1) * 1.4), y, 1, 1); } for (let i = 0; i < 150; i++) { const a = r2() * 6.3, d = Math.sqrt(r2()) * 20; BGX.disc(h, Math.round(19 + Math.cos(a) * d), Math.round(20 + Math.sin(a) * d * 0.72), 2, ['#3c4c2c', '#54682c', '#748438', '#c89c48'][Math.min(3, Math.floor(r2() * 2.4 + (Math.sin(a) < 0 ? 1.4 : 0)))]); } });
        q(134, 12, 90, 88, '#2c180c'); q(136, 14, 86, 86, '#6c4426'); q(136, 14, 86, 1, '#a87444'); q(139, 17, 80, 82, '#1c1008'); g.drawImage(o, 0, 0, 78, 81, 140, 18, 78, 81);
        P.ditherGrad(g, 96, 128, ['#8c6440', '#75502f', '#543620']); for (let i = 0; i < 90; i++) q(Math.round(r() * 228), 98 + Math.round(r() * 30), 2 + Math.round(r() * 5), 1, r() < 0.5 ? '#64422a' : '#a87c50'); for (let i = 0; i < 30; i++) { g.globalAlpha = 0.34 * (1 - i / 32); q(142 - i, 98 + i, 74, 1, '#ffd080'); } g.globalAlpha = 1;
        // 土灶
        g.drawImage(R.spr('土灶', 88, 46, (G, c) => { for (let y = 6; y < 45; y++) for (let x = 2; x < 86; x++) { const e = Math.min(x - 2, 85 - x), bx = (x + (Math.floor(y / 6) % 2) * 6) % 12, m = y < 11 ? 0 : (bx === 0 || y % 6 === 5 ? -0.24 : 0) + BG43.hash(Math.floor((x + (Math.floor(y / 6) % 2) * 6) / 12), Math.floor(y / 6), 4) * 0.16, l = 0.1 - (x / 86) * 0.26 - (e < 2 ? 0.14 : 0) + m; G.put(x, y, c(PX.shade(y < 11 ? '#c0a484' : '#a47450', Math.round(l * 14) / 14))); } for (let y = -12; y <= 0; y++) for (let x = -11; x <= 11; x++) if (Math.hypot(x / 11, y / 12) < 1) G.put(60 + x, 43 + y, c(Math.hypot(x / 9, y / 10) < 1 ? '#2c0f08' : '#5c3c28')); G.rim(c('#3c2010')); }), 26, 62);
      }),
      draw(g, S, q, u) {
        const R = Duel239, D = Duel241, me = R.DREAM.home, r = (x, y, w, h, c) => R.rr(g, x, y, w, h, c), kid = S.kid241 = S.kid241 || Object.assign({}, DUEL_JUDGES.child.look, { cloth: S.J.look.cloth || '#8a5a3a', clothS: S.J.look.clothS || PX.shade(S.J.look.cloth || '#8a5a3a', -0.24), skin: S.J.look.skin || '#f6d3b3' }), ma = DUEL_JUDGES.folk.look, turn = u > 1.6, fly = R.sg(u, 2.15, 2.5), has = fly >= 1; g.drawImage(me.bg(), 0, 0);
        R.burn(g, 86, 105, 14, 9, S.t); BGX.glow(g, 86, 99, 26, '#ff9c40', 0.4 + Math.sin(u * 13) * 0.06);
        // 鍋子和蒸氣
        g.drawImage(R.spr('家鍋', 56, 20, (G, c) => { const p = ['#14141c', '#2c2c38', '#4c4c5c', '#7c7c8c'].map(c); for (let y = 0; y < 15; y++) { const w = Math.round(24 * Math.sqrt(1 - Math.pow(y / 16, 2))); for (let x = -w; x <= w; x++) G.put(28 + x, 4 + y, p[x < -w * 0.6 ? 2 : x < -w * 0.4 ? 3 : x > w * 0.5 ? 0 : 1]); } for (let x = -24; x <= 24; x++) { const h = Math.sqrt(1 - Math.pow(x / 24.5, 2)) * 3; for (let y = -h; y <= h; y++) G.put(28 + x, 4 + y, c(Math.abs(y) > h - 1 ? '#7c7c8c' : (x * 3 + Math.round(y) * 7) % 9 ? '#d8a860' : '#f8dc9c')); } G.rim(c('#0c0c14')); }), 0, 0, 56, 14, 56, 56, 56, 14); r(58, 69, 52, 1, '#4c3020');
        for (const x of [74, 85, 96]) R.mist(g, x, 54, S.t + x, 4, 6, '#fff4e0');
        // 大娘：先背對著攪鍋子，再端著碗轉過來
        const w = Math.sin(u * 6), bx = 28; R.who(g, null, ma, turn ? { x: bx, y: 112, k: 3, t: S.t, l: has ? [2, 12] : [5, 11], r: has ? [11, 9] : [8, 11], eye: 'happy', mouth: u < 2.1 || u % 0.8 < 0.3 ? '#7a2a24' : null } : { x: bx + Math.round(w), y: 112, k: 3, back: 1, t: S.t });
        if (!turn) { R.thin(g, bx + 33 + w * 3, 84, 82 + w * 8, 60, '#5c3418', 2); R.thin(g, bx + 33 + w * 3, 83, 82 + w * 8, 59, '#c08850', 1); }
        // 門檻上的小孩
        const kx = 166, sw = Math.sin(u * 7) * 2, by = 105, eat = has && (u - 2.5) % 0.7 < 0.45; r(140, 97, 78, 3, '#a87444');
        r(138, 101, 82, 7, '#7c5030'); r(138, 101, 82, 1, '#c89058'); r(138, 107, 82, 2, '#3c2414'); for (let i = 0; i < 7; i++) r(142 + i * 11, 103 + (i % 3), 7, 1, '#5c3820');
        // 坐在門檻上，兩隻腳碰不到地，一前一後地晃。腿跟平常的小人一樣長（全身圖最下面那兩列），不另外拉長
        g.globalAlpha = 0.3; r(kx + 3, 109, 18, 2, '#1c1008'); g.globalAlpha = 1; g.save(); try { g.beginPath(); g.rect(0, 0, 228, 103); g.clip(); R.who(g, null, kid, { x: kx, y: 107, k: 2, air: 1, flip: 1, t: S.t, l: has ? [3, 11] : [4, 10], r: has ? [8, 11] : [7, 10], eye: has ? 'happy' : u > 1.75 ? 'star' : u % 1.3 > 1.15 ? 'shut' : '', blush: has, mouth: eat ? '#7a3a30' : null }); } finally { g.restore(); }
        for (const [x, s] of [[kx + 4, sw], [kx + 14, -sw]]) { const f = s > 0.7 ? 1 : 0, b = s < -0.7 ? 1 : 0; r(x, 103, 6, 3 + f, '#1c1210'); r(x + 2, 103, 2, 2 + f, kid.pants || '#5a3a6a'); r(x - f, 105 + f - b, 6, 3, '#1c1210'); r(x + 2 - f, 105 + f - b, 2, 2, '#5c3c30'); }
        if (turn) { const X = has ? kx + 12 : bx + 20 + (kx + 12 - bx - 20) * fly, Y = has ? 96 - (eat ? 2 : 0) : 95 - Math.sin(fly * Math.PI) * 26 + fly; D.rice(g, X, Y, u < 3.5 ? 1 : 0, 1); if (u < 3.5) { r(X - 2, Y - 6, 4, 2, q.fc); r(X - 2, Y - 6, 2, 1, PX.shade(q.fc, 0.4)); } if (!has || !eat) R.mist(g, X, Y - 8, S.t, 2, 3); }
        if (u > 2.7) for (let i = 0; i < 3; i++) { const k = ((u - 2.7) * 0.8 + i / 3) % 1; g.globalAlpha = 1 - k; R.heart(g, kx + 2 + i * 9 + Math.sin(k * 6 + i) * 3, 66 - k * 30); g.globalAlpha = 1; }
        for (let i = 0; i < 12; i++) { const k = (u * 0.13 + i * 0.083) % 1; g.globalAlpha = 0.5 * Math.sin(k * Math.PI); r(140 + (i * 31) % 74 - k * 30, 96 - k * 60 + (i % 4) * 6, 1, 1, '#fff4c0'); } g.globalAlpha = 1;
      } },
    // 北斗七星從銀河裡舀湯
    dipper: { star: 'hi', act: '北斗七星彎下腰，從銀河裡舀了一碗，端到{J}面前。', snd: [[0, 'st_spark', 0.8], [0.9, 'x_tide', 0.7], [1.3, 'x_splash', 0.5], [2.45, 'st_pour', 0.8], [3.1, 'st_spark', 1]],
      STAR: [[0, 0], [34, 2], [31, 22], [5, 21], [-15, -7], [-31, -15], [-52, -14]],   // 斗口兩顆、斗底兩顆、斗柄三顆（(0,0) 是斗口接柄的那一顆）
      bg: () => Duel239.back('銀河', 228, 128, (g, r, P) => {
        P.ditherGrad(g, 0, 128, ['#060a24', '#101a48', '#24306c', '#3c4888']); P.stars(g, r, 190, 118); P.milkyWay(g, r, -20, 96, 180, 52, 34); P.milkyWay(g, r, -10, 108, 150, 74, 26);
        for (let i = 0; i < 260; i++) { const x = r() * 160, y = 100 - x * 0.24 + (r() - 0.5) * 26; g.globalAlpha = 0.3 + r() * 0.6; g.fillStyle = ['#ffffff', '#c8dcff', '#ffe8c0', '#f0c8f8'][Math.floor(r() * 4)]; g.fillRect(Math.round(x), Math.round(y), 1, 1); } g.globalAlpha = 1;
        for (const [x, y, w, h] of [[-20, 112, 90, 16], [44, 118, 90, 16], [116, 112, 80, 16], [176, 108, 74, 18]]) P.cloud(g, x, y, w, h, '#8c9cd4', '#6474b4', '#40508c');
      }),
      draw(g, S, q, u) {
        const R = Duel239, D = Duel241, me = R.DREAM.dipper, E = (k) => k * k * (3 - 2 * k), a = E(R.sg(u, 0.35, 1.05)), b = E(R.sg(u, 1.3, 2.2)), c = E(R.sg(u, 2.3, 2.6)), z = E(R.sg(u, 3.2, 3.9)), M = (p, n, k) => p + (n - p) * k; g.drawImage(me.bg(), 0, 0);
        const px = M(M(M(74, 46, a), 124, b), 92, z), py = M(M(M(26, 66, a), 26, b), 18, z), an = M(M(M(M(-0.15, 0.55, a), -0.05, b), 0.95, c), 0, z), C = Math.cos(an), N = Math.sin(an), P = me.STAR.map(([x, y]) => [px + x * C - y * N, py + x * N + y * C]);
        for (let i = 0; i < 10; i++) if (Math.floor(u * 3 + i * 1.7) % 4 === 0) D.gleam(g, (i * 47 + 13) % 228, (i * 23 + 7) % 60, 2.4, '#dce8ff');
        // 湯杓：淡淡的一層光，裝著一杓星星
        D.poly(g, [P[0], P[1], P[2], P[3]], '#88b0ff', 0.22); const full = R.sg(u, 1.0, 1.3) * (1 - R.sg(u, 2.45, 3.05)); if (full > 0) { const lv = (p, n) => [M(n[0], p[0], full * 0.86), M(n[1], p[1], full * 0.86)]; D.poly(g, [lv(P[0], P[3]), lv(P[1], P[2]), P[2], P[3]], '#fff0b8', 0.75); for (let i = 0; i < 9; i++) { const s = (i * 0.37) % 1, t = ((i * 0.61) % 1) * full * 0.8, x = M(M(P[3][0], P[2][0], s), M(P[0][0], P[1][0], s), t), y = M(M(P[3][1], P[2][1], s), M(P[0][1], P[1][1], s), t); R.rr(g, x, y, 1 + (i % 2), 1 + (i % 2), i % 3 ? '#ffffff' : '#ffc860'); } }
        for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 5], [5, 6]]) { R.thin(g, P[i][0], P[i][1] + 1, P[j][0], P[j][1] + 1, '#3c5cb0', 1); R.thin(g, P[i][0], P[i][1], P[j][0], P[j][1], '#c4d8ff', 1); }
        P.forEach(([x, y], i) => { BGX.glow(g, x, y, 9, '#a8c8ff', 0.6); D.gleam(g, x, y, 5 + Math.sin(u * 7 + i * 1.4) * 1.4, '#ffffff'); });
        const dip = R.sg(u, 0.95, 1.5); if (dip > 0 && dip < 1) for (let i = 0; i < 12; i++) R.drop(g, P[2][0] + (i - 6) * 3, P[2][1] - 2, (i - 6) * 7, -40 - (i * 17) % 26, dip * 0.62, 2, i % 3 ? '#dce8ff' : '#ffe8a0');
        // 評審站在雲上，兩手捧著一個大碗
        const jx = 152, jy = 106 + Math.round(Math.sin(u * 2) * 1.4), got = R.sg(u, 2.55, 3.1); R.boss(g, S, { x: jx, y: jy, l: [4, 12], r: [11, 12], eye: u < 0.7 ? 'wide' : got >= 1 ? 'star' : u < 2.3 ? '' : 'wide', mouth: u > 0.4 && u < 2.9 ? '#7a2a24' : null, blush: got > 0.5, flip: 1 });
        const bx = jx - 5, byy = jy - 1; if (got > 0) BGX.glow(g, bx, byy - 18, 26 * got, '#fff0a8', 0.7);
        if (u > 2.45 && u < 3.1) { const x0 = P[1][0], y0 = P[1][1]; for (let i = 0; i < 46; i++) { const k = i / 46, x = x0 + (bx + 2 - x0) * Math.min(1, k * 2.4), y = y0 + (byy - 20 - y0) * k * k; R.rr(g, x + Math.sin(i * 2 + u * 20), y, 2, 2, (i + Math.floor(u * 24)) % 5 ? '#fff0b8' : '#ffffff'); } }
        g.save(); try { g.translate(bx, byy); R.bigbowl(g, 0, 0, '#ffe9a0', Math.max(0, got * 0.95)); } finally { g.restore(); } if (got > 0.3) for (let i = 0; i < 8; i++) { const k = (u * 0.8 + i / 8) % 1; D.gleam(g, bx + Math.sin(i * 2.6 + k * 3) * 17, byy - 24 - k * 30, 2.6 * Math.sin(k * Math.PI), i % 2 ? '#fff4c0' : '#dce8ff'); }
        for (const [x, y, w] of [[-22, 3, 8], [22, 3, 8], [-10, 5, 10], [12, 5, 10], [0, 7, 11]]) R.cloudlet(g, jx + 18 + x + Math.sin(u * 2 + x) * 1.2, jy + y, w, 1, ['#ffffff', '#dce4fa', '#94a8dc']);
      } },
  },
  // 照星等多幾句
  SAYS: {
    lo: { r4: ['誰說家常東西上不了台面？這一道就站得穩穩的！', '就這幾樣便宜的料，怎麼能好成這樣？'], r3: ['越簡單的越騙不了人。這一道，功夫是真的。', '明天我還想再來一份。'], r2: ['家常的味道，舒服。', '簡單歸簡單，該有的都有。'], r1: ['我自己在家也做得出來。', '就是……很平常。'], r0: ['這麼簡單的東西，也能弄成這樣？', '這一道應該很難失敗才對啊。'] },
    hi: { r4: ['這樣的手藝，我還以為早就失傳了！', '開一間店只賣這一道，都夠吃三代了！'], r3: ['這麼難的一道，居然端得這麼穩！', '沒有十年功夫，做不出這一道。'], r2: ['敢端這一道出來，膽子不小。', '大菜就是大菜，架勢有了。'], r1: ['名字很響亮，味道沒有跟上。', '看起來很貴。嗯，看起來。'], r0: ['這一盤的料錢，夠我吃半個月了……', '好材料也救不回來啊。'] },
  },
  // 副審照星等多講一句（加分扣分的條件和 DUEL_JUDGES 對得上才寫）：[加分的時候, 扣分的時候]
  SIDE: {
    gourmet: { lo: ['小菜最看火候。這一道，過關！', '這麼簡單的菜，更要多練。'], hi: ['大菜也壓得住火，佩服！', '大菜急不得。再多練幾回吧。'] },
    master: { lo: ['看起來簡單，其實難得很！', '這一道，我閉著眼睛都會做。'], hi: ['這一手，我只教給關門徒弟！', ''] },
    poet: { lo: ['小小一盤，滿滿都是這個時節。', '小菜也該挑季節啊。'], hi: ['為了這一盤，我要寫滿一整卷！', '排場是有了，季節呢？'] },
    rich: { lo: ['', '這一盤，夠付我一顆扣子嗎？'], hi: ['這才叫請客！菜單給我抄一份！', ''] },
    folk: { lo: ['這道我天天做，做得比我好！', ''], hi: ['大菜也做得出家裡的味道，難得！', '這一盤端上來，我都不敢坐下了。'] },
    monk: { lo: ['簡簡單單，這樣就很好。', '小小一口，怎麼這麼兇……'], hi: ['這麼大的菜，吃完身子還是輕的。', '這麼大一盤，貧僧得喝一桶水。'] },
    escort: { lo: ['小菜也夠味！帶上路正好！', '我是來吃飯的，不是來喝白水的。'], hi: ['有份量又有味道！今天沒白來！', '這麼大一盤，味道跑哪去了？'] },
    child: { lo: ['小小的也好好吃！再一個！', '小小一口，怎麼這麼痛！'], hi: ['好漂亮！我捨不得吃……吃掉了！', '好看的也會咬人！'] },
    doctor: { lo: ['便宜的料也能養身子，好。', '小小一道，火氣倒不小。'], hi: ['這一盤的藥性，配得比我還穩。', '這一盤大菜，配三帖涼藥剛好。'] },
    sailor: { lo: ['料簡單，鮮味一點都沒少！', '小菜也可以鮮一點啊。'], hi: ['好大的一個「鮮」字！', '用了這麼多料，偏偏少了鮮味。'] },
    tea: { lo: ['便宜的一壺，也倒得出好味道。', ''], hi: ['這一壺，連我的茶館都拿不出來。', ''] },
    homesick: { lo: ['我家巷口賣的，就是這個味！', ''], hi: ['我們那裡，過年才吃得到這一道！', ''] },
  },
  sideSay(q, s) { const T = Duel241.SIDE[s.id], t = T && T[Duel241.band(q.r)][(q.P[`〈${s.name}〉`] || 0) > 0 ? 0 : 1]; return t ? [t] : []; },
  // 觀眾看到家常菜、大菜各有各的話
  TOWN: {
    lo: { cook: ['這道我娘也會做！', '聞起來就像回到家。', '簡單的菜最難做好。', '我家今天晚上也吃這個。'], hi: ['這種家常菜，我天天吃都行！', '我現在就想回家吃飯！'], lo: ['這個連我都會做啊……', '我娘看到會搖頭的。'] },
    hi: { cook: ['這是什麼菜？我連名字都沒聽過！', '這一盤要多少銀子？', '我活到現在，頭一次看到這道菜。', '光是備料就要好幾天吧？'], hi: ['大菜就是不一樣！', '我一年的工錢夠吃這一盤嗎？'], lo: ['啊……那麼貴的料……', '我替那盤食材難過。'] },
  },
  town(S, k) { const T = Duel241.TOWN, L = S.eat ? [S.eat] : S.q || []; return [...new Set(L.map((q) => Duel241.band(q.r)))].flatMap((b) => T[b][k] || []); },
  // 掀開蓋子：家常菜熱氣直往上冒，還帶著幾顆小小的心，大菜是一圈金光
  lid(g, S, q, u) {
    const R = Duel239, k = R.sg(u, 0.3, 1.3); if (k <= 0 || k >= 1) return; const f = Math.sin(k * Math.PI);
    if (Duel241.band(q.r) === 'lo') { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = Math.max(0, Math.min(1, k * 1.5 - i * 0.14)); if (z > 0) R.cloudlet(g, 114 + s * (18 + Math.sin(z * 5 + i * 2) * 5 + i * 2), 88 - z * 58, 2 + z * 4, 0.85 * Math.sin(z * Math.PI), ['#ffffff', '#fff6e6', '#ecd8b8']); } for (const [x, t] of [[76, 0], [148, 0.16], [84, 0.34], [141, 0.46]]) { const z = (k - t) / 0.52; if (z > 0 && z < 1) { g.globalAlpha = Math.min(1, (1 - z) * 2.5); R.heart(g, x + Math.sin(z * 6 + x) * 2, 76 - z * 40); g.globalAlpha = 1; } } return; }
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + u * 1.5, d = 18 + R.eo(k) * 52; Duel241.gleam(g, 114 + Math.cos(a) * d * 1.3, 82 + Math.sin(a) * d * 0.72, 6 * f * (i % 2 ? 1 : 0.6), i % 3 ? '#fff0a0' : '#ffffff'); }
  },
  // ---------- 開場：每一道開始之前的那一段 ----------
  veil(g, u, b) { const R = Duel239, w = Math.round(116 * (1 - R.eo(R.sg(u, 0.05, b)))); if (w > 1) { const im = R.curtain(); g.drawImage(im, w - 116, 0); g.save(); try { g.translate(228, 0); g.scale(-1, 1); g.drawImage(im, w - 116, 0); } finally { g.restore(); } } },
  OPEN: {
    curtain: { draw: (g, S, u) => Duel239.open(g, S, u), say: (S) => (S.i ? U.pick(['灶火又燒了起來。', '兩邊都換了人掌勺，灶火燒得更旺了。'].slice(0, new Set(S.D.rounds.slice(S.i - 1, S.i + 1).map((r) => r.chef)).size)) : '大堂坐滿了人，二樓的欄杆邊也擠滿了。') },
    // 兩邊對看，看到冒火花
    glare: { say: () => '兩邊隔著評審桌對看，誰都不肯先眨眼。', ev: [[0.62, 's', 'in_spar', 0.7], [1.05, 's', 'st_spark', 0.8]],
      draw(g, S, u) {
        const R = Duel239, k = R.sg(u, 0.55, 0.95), f = Math.floor(u * 18), H = BG43.hash; R.stage(g, S, (q) => { R.idle(g, q); R.me(g, q, { x: 17 + R.eo(R.sg(u, 0.3, 0.6)) * 5 + (k >= 1 ? f % 2 * 0.5 : 0), l: [1, 11], r: [10, 11], m: 'act', eye: '', over: (cell) => { cell(2.5, 6.4, '#2c1a14', 1.4, 0.5); cell(3.9, 6.8, '#2c1a14', 0.8, 0.5); cell(8.1, 6.4, '#2c1a14', 1.4, 0.5); cell(7.3, 6.8, '#2c1a14', 0.8, 0.5); } }); }, (i) => ({ eye: 'side', flip: Math.floor(u * 3 + i) % 2 === 1 }));
        if (k > 0) { for (const s of [1, -1]) { const C = s > 0 ? ['#3c78d8', '#a8d8ff'] : ['#d83c28', '#ffb0a0'], x0 = s > 0 ? 42 : 186, n = 12, P = []; for (let i = 0; i <= n * k; i++) P.push([x0 + (114 - x0) * i / n, 93 + (i && i < n ? (H(i, f, s + 2) - 0.5) * 13 : 0)]); for (const [w, c] of [[3, C[0]], [1, C[1]]]) for (let i = 1; i < P.length; i++) BGX.line(g, ...P[i - 1].map(Math.round), ...P[i].map(Math.round), c, w); }
          if (k >= 1) { BGX.glow(g, 114, 93, 26, '#fff4c0', 0.7); Duel241.gleam(g, 114, 93, 9 + H(f, 1, 3) * 6, '#ffffff'); for (let i = 0; i < 12; i++) { const a = H(i, 2, 5) * 6.3, z = (u * 3 + H(i, 1, 5)) % 1; R.rr(g, 114 + Math.cos(a) * z * 24, 93 + Math.sin(a) * z * 18, 2, 2, i % 2 ? '#fff0a0' : '#ffb048'); } } }
        Duel241.veil(g, u, 0.42);
      } },
    // 菜刀在手上轉
    twirl: { say: () => '兩邊捲起袖子，菜刀在手上轉了三圈。', ev: [[0.4, 's', 'prop_cloth', 0.8], ...[0.75, 0.95, 1.15].map((t) => [t, 's', 'prop_blade', 0.7]), [1.4, 's', 'st_spark', 0.6]],
      draw(g, S, u) { const R = Duel239, D = Duel241, on = u > 0.68, z = R.sg(u, 0.68, 1.4); R.stage(g, S, (q) => { R.idle(g, q); R.me(g, q, on ? { l: [1, 11], r: [12, z < 1 ? 8 : 9], eye: z < 1 ? 'shut' : 'happy', m: z < 1 ? 'idle' : 'act' } : { l: [Math.floor(u * 9) % 2 ? 4 : 5, 11], r: [7, 12], eye: '' }); if (on) { D.knife(g, 43, 49 - (z < 1 ? 3 : 0), -0.5 + z * Math.PI * 6); if (z >= 1) D.gleam(g, 55, 42, 5 * R.hop(u, 1.4, 1.7)); } }, (i) => ({ eye: on ? 'wide' : '' })); D.veil(g, u, 0.42); } },
    // 燈一盞一盞亮起來
    lamps: { say: () => '大堂的燈全暗了下來，又一盞一盞亮了起來。', ev: [0.45, 0.62, 0.79, 0.96].map((t) => [t, 's', 'st_spark', 0.5]), L: [[114, 40], [85, 28], [143, 28], [38, 60], [190, 60], [12, 60], [216, 60]],
      draw(g, S, u) {
        const R = Duel239, n = R.sg(u, 0.42, 1.1) * 7, all = R.sg(u, 1.15, 1.6); R.stage(g, S, (q) => { R.idle(g, q); R.me(g, q, { l: [2, 12], r: [9, 12], eye: all > 0.4 ? '' : 'shut' }); }, () => ({ eye: all > 0.4 ? '' : 'shut' }));
        const q = R.dark(); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 228, 128); q.globalAlpha = 0.88 * (1 - all); q.fillStyle = '#08040a'; q.fillRect(0, 0, 228, 128); q.globalCompositeOperation = 'destination-out';
        Duel241.OPEN.lamps.L.forEach(([x, y], i) => { const k = R.eo(Math.max(0, Math.min(1, n - i))); if (k > 0) for (const [r, a] of [[34, 0.3], [25, 0.4], [16, 0.6]]) { q.globalAlpha = a; BGX.disc(q, x, y, Math.round(r * k), '#000000'); } }); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; g.drawImage(q.canvas, 0, 0); Duel241.OPEN.lamps.L.forEach(([x, y], i) => { const k = Math.max(0, Math.min(1, n - i)); if (k > 0) BGX.glow(g, x, y, 22, '#ffb860', 0.4 * k * (1 - all * 0.8)); }); Duel241.veil(g, u, 0.36);
      } },
  },
  // ---------- 上菜 ----------
  SERVE: {
    walk: { say: () => '兩邊同時起鍋，把菜端到評審面前。', ev: [[0.05, 's', 'st_run', 0.7]], draw: (g, S, u) => Duel239.serve(g, S, u) },
    toss: { say: () => '兩邊同時起鍋，把盤子一拋，穩穩落在評審面前。', ev: [[0.25, 's', 'fly_up', 0.8]],
      draw(g, S, u) { const R = Duel239, k = R.sg(u, 0.28, 0.95), put = k >= 1, up = u > 0.28; R.stage(g, S, (q) => { R.tk = q.t; R.stove(g, q); R.me(g, q, up ? { l: [1, 8], r: [12, 7], m: 'act', eye: put ? 'happy' : 'wide', y: 65 - R.hop(u, 0.26, 0.6) * 4 } : { l: [5, 13], r: [10, 13], m: 'wind', eye: 'shut', over: (cell, X, Y) => { R.dome(g, X + 22, Y + 26, 1); R.rr(g, X + 12, Y + 26, 20, 2, '#ffffff'); } }); }, () => ({ eye: 'wide' }), () => { if (put) for (const x of [98, 130]) R.dome(g, x, 82 - R.hop(u, 0.95, 1.12) * 4, 1); });
        if (up && !put) for (const [a, b] of [[32, 98], [196, 130]]) { for (let i = 3; i >= 0; i--) { const z = Math.max(0, k - i * 0.06), x = a + (b - a) * z, y = 90 - 8 * z - Math.sin(z * Math.PI) * 58; g.globalAlpha = i ? 0.26 - i * 0.06 : 1; R.dome(g, x, y, 1); R.rr(g, x - 10, y, 20, 2, '#ffffff'); g.globalAlpha = 1; } } if (put) for (const x of [98, 130]) Duel241.gleam(g, x + 7, 74, 6 * R.hop(u, 0.95, 1.35)); } },
    flip: { say: () => '兩個人端著盤子翻了一個跟頭，一滴湯汁都沒有灑出來。', ev: [[0.05, 's', 'st_run', 0.6], [0.38, 's', 'fly_up', 0.8], [0.82, 's', 'st_floorboom', 0.4]],
      draw(g, S, u) { const R = Duel239, k = R.sg(u, 0.05, 0.85), j = R.sg(u, 0.36, 0.82), h = Math.sin(j * Math.PI) * 26, put = u > 0.95, f = Math.floor(u * 10) % 2; R.stage(g, S, (q) => { R.tk = q.t; R.stove(g, q); const x = 17 + 36 * k, air = j > 0 && j < 1; if (put) R.me(g, q, { x: 53, l: [0, 8], r: [11, 8], eye: 'happy', mouth: '#7a2a24' }); else { R.me(g, q, { x, y: 65 - h - (air ? 0 : f), walk: air ? 0 : 1 + f, l: [5, 12], r: [10, 12], air: air ? 1 : 0, spin: air ? Math.floor(j * 4) * 90 : 0, eye: air ? 'shut' : '' }); const X = x + 22, Y = air ? 50 - h - Math.sin(j * Math.PI) * 8 : 54 - f; R.dome(g, X, Y, 1); R.rr(g, X - 10, Y, 20, 2, '#ffffff'); } }, () => ({ eye: 'wide' }), () => { if (put) for (const x of [98, 130]) R.dome(g, x, 82 - R.hop(u, 0.95, 1.1) * 3, 1); }); } },
    // 有四星以上的菜：蓋子縫裡透出光
    glow: { if: (S) => S.q.some((q) => Duel241.band(q.r) === 'hi'), say: () => '蓋子還沒掀開，縫裡已經透出光來。', ev: [[0.05, 's', 'st_run', 0.7], [1.05, 's', 'reveal', 0.6]],
      draw(g, S, u) { const R = Duel239, k = R.sg(u, 0.95, 1.3); Duel239.serve(g, S, u); if (k > 0) S.q.forEach((q, i) => { if (Duel241.band(q.r) !== 'hi') return; const x = i ? 130 : 98; R.rays(g, S.t, x, 82, 0.5 * k, 56, '#ffe890'); BGX.glow(g, x, 82, 20 * k, '#fff4b0', 0.6); R.dome(g, x, 82, 1); R.rr(g, x - 10, 81, 20, 1, '#fff8c0'); for (let j = 0; j < 4; j++) Duel241.gleam(g, x - 12 + j * 8, 78 - ((u * 30 + j * 9) % 24), 3 * k, '#fff8d0'); }); } },
    // 三星以下的菜：熱氣先鑽出來，前排伸長了脖子
    steam: { if: (S) => S.q.some((q) => Duel241.band(q.r) === 'lo'), say: () => '熱氣先從蓋子底下鑽出來，前排的人都伸長了脖子。', ev: [[0.05, 's', 'st_run', 0.7], [1.05, 's', 'st_sniff', 0.9], [1.3, 's', 'st_sniff', 0.7]],
      draw(g, S, u) { const R = Duel239, k = R.sg(u, 0.95, 1.3); S.lean = -Math.round(R.eo(k) * 9); try { Duel239.serve(g, S, u); } finally { S.lean = 0; } if (k > 0) { S.q.forEach((q, i) => { if (Duel241.band(q.r) !== 'lo') return; const x = i ? 130 : 98; for (let j = 0; j < 7; j++) { const z = (u * 0.9 + j / 7) % 1; R.cloudlet(g, x + (j % 2 ? 1 : -1) * (10 + z * 7), 80 - z * 26, 1.4 + z * 2.6, 0.85 * (1 - z) * k, ['#ffffff', '#fff8ec', '#e4d4bc']); } }); } } },
  },
  // 挑開場和上菜：這一場演過的不要，上一場演過的盡量不要
  cue(S, k, used) { const T = Duel241[k === 'open' ? 'OPEN' : 'SERVE'], L = Object.keys(T).filter((x) => !T[x].if || T[x].if(S)); return T[Duel241.fresh(L, used, k, 2) || U.pick(L)]; },
};
Object.assign(Duel239.REACT, Duel241.REACT); Object.assign(Duel239.PRE, Duel241.PRE); Object.assign(Duel239.DREAM, Duel241.DREAM);
if (typeof window !== 'undefined') Object.assign(window, { Duel241 });

// ===== [v242sky] 有圖、有寫天氣的劇情，當天的天氣跟著它走 =====
// 用途：作者 2026-12-31「特殊事件的天氣要跟 CG 背景或故事設定一致」（白墨施粥那天下著雨，圖上卻是晴天）
//  ・一段劇情開場以前先看它需要什麼天氣（need），跟當天不一樣就把當天的天氣換掉：狀態列、門口、後院、窗外、雨聲一起換，演完也不會變回去
//  ・看的順序：TEXT 台詞裡寫明的 → 有 CG 的照圖（CG 沒寫的都是晴天，圖上不是藍天就是月亮星星）→ 旁白說到月亮、太陽的，至少不能下雨下雪
//  ・節日那幾天一早就先定好（DAY）；「雪還要下兩天」這種會連著好幾天，記在 G.sky242
//  ・演到一半自己換天氣的場面（Fest197.set({ wx })，像天門合起來才下雪），演完當天也跟著換（after）
//  ・新的劇情寫到天氣：台詞特別的加進 TEXT，圖上不是晴天的加進 CG
const Sky242 = {
  DAY: { [SD(3, 3)]: 'sunny', [SD(5, 5)]: 'sunny', [SD(7, 7)]: 'sunny',   // v245：上巳、端午也是晴天
    [SD(8, 10)]: 'sunny', [SD(9, 9)]: 'sunny', [SD(12, 8)]: 'snow', [SD(12, 9)]: 'sunny', [SD(12, 10)]: 'snow' },
  // [台詞裡有這一句, 天氣, 後面還要連幾天]
  TEXT: [
    [/傍晚下起了雨|七夕下起了雨|這幾天一直下雨，上游的船|連著下了三天的冷雨|下了三天大雨，桃溪漲水|九月初四，天一黑就下起了/, 'rain'],
    [/九娘捧著木匣，坐在屋頂上/, 'sunny'],
    [/夜裡下了今年第一場大雪/, 'snow', 2],
    [/肩膀上都積了厚厚一層雪|雪片飄進熱氣裡/, 'snow'],
    [/昨晚下了一夜的春雨|一夜春雨過後/, 'cloudy'],
    [/山裡就起了大霧|溪上的霧漫到了門檻邊|一個起霧的早上|起霧的夜裡|外頭又起了霧/, 'cloudy'],
    [/(^|\n)雪停了|夜裡下過一場雪，天亮才停/, 'sunny'],
  ],
  CG: { meet_yujian: 'rain', meet_haire: 'cloudy', meet_miao: 'cloudy' },
  // 在地底下、書庫、雲海上面的圖：跟鎮上的天氣沒有關係
  IN: new Set(['sd_gate', 'shiguang', 'out_tie', 'out_qiushui', 'out_xueshou', 'out_mohui', 'out_yaoguang', 'out_zhongwan', 'out_guqu', 'yaoguang', 'zhongwan']),
  DRY: /月光|月亮|滿天的星|天上的星星|太陽|日頭|夕陽|晚霞|曬(東西|衣服|太陽)/,
  NOT: /像(月光|晚霞|星星)|晚霞的顏色|白得像月光|去年|那年|那一年|以前|小時候|月亮躲|看不見月亮|太陽一樣/,
  need(lines) {
    const X = lines.map(Cg233.text), all = X.join('\n');
    for (const [re, wx, n] of Sky242.TEXT) if (re.test(all)) return [wx, n || 0];
    const c = Cg233.all(lines).find((m) => !Sky242.IN.has(m.k)); if (c) return [Sky242.CG[c.k] || 'sunny', 0];
    return lines.some((l, i) => l[0] === 'narr' && Sky242.DRY.test(X[i]) && !Sky242.NOT.test(X[i])) ? ['dry', 0] : null;
  },
  // 現在能不能換：客人還在店裡的時候不換（人潮照開門那時候的天氣算），標題畫面和年底的結局有自己的天氣；祕境裡只管露天的地方
  ok() {
    if (typeof G === 'undefined' || !G || G.weather == null || /^(title|ending)$/.test(Game.phase || '') || (Sim.active && !Sim.finished)) return false;
    const f = Game.phase === 'explore' && Explore.run && Explore.floorDef(); return !f || (WORLD_OUTDOOR[f.id] || '').includes('r');
  },
  set(wx) { if (G.weather === wx) return; G.weather = wx; try { UI.renderTop(); } catch (e) { Dbg.err(e, 'v242sky'); } },
  // 一段劇情要開始了（ui-06 的 v140play 叫）
  open(lines) {
    if (!Array.isArray(lines) || !lines.length || !Sky242.ok()) return;
    if (!Fest197.on('floor')) delete Fest197.fx.wx;   // 上一段自己定的天氣已經記到當天了
    const n = Sky242.need(lines); if (!n) return;
    if (n[0] === 'dry') { if (/rain|snow/.test(G.weather)) Sky242.set('sunny'); return; }
    Sky242.set(n[0]); if (n[1]) G.sky242 = { wx: n[0], until: G.day + n[1] }; else if (G.sky242 && G.sky242.wx !== n[0]) delete G.sky242;
  },
  // v246：演到外面那種圖上一定有月亮、星星、太陽的地方（放水燈的溪邊、看銀河的小土坡……），本來下著雨雪的就放晴
  FAIR: new Set('knoll lamp_bank melon_shed stubble fisher_yard bridge_under alley_end osm_yard moon_bank autumn_peak peach_bank dragon_race race_boat qiqiao g3_creek g3_wade g2_hole creek_lamp moyu_snow qingya'.split(' ')),
  place(id) { if (typeof G !== 'undefined' && G && /rain|snow/.test(G.weather || '') && Sky242.FAIR.has(id) && Sky242.ok()) Sky242.set('sunny'); },
  // 演完了：這一場自己換過天氣的，當天就是那個天氣
  after() { const wx = !Fest197.on('floor') && Fest197.on('wx'); if (wx && WEATHERS[wx] && Sky242.ok()) Sky242.set(wx); },
  // 新的一天（State.dayStart）：w 是照季節抽到的
  dawn(w) { const s = G.sky242; if (s && s.until >= G.day) return s.wx; delete G.sky242; return Sky242.DAY[G.day] || w; },
};
if (typeof window !== 'undefined') window.Sky242 = Sky242;

// ===== [v245due] 夜晚頁最上面：過了這幾天就會錯過的事 =====
// 用途：作者 2027-01-01 轉來的試玩意見「會讓夥伴永久離開的期限提醒可以更顯眼」。現在只有「蘇嵐的去留」這一件（三月初五～初九的夜裡要去聊）
//  ・只寫看得到的樣子和日子，不寫該怎麼選；那天晚上已經跟他聊過別的，就不顯示（一晚只能聊一次）
const DUE245 = [
  { id: 'qing', on: () => Story.qingHesitate(), text: () => (G.day >= QING_DAY - 1 ? '明天就是三月初十，蘇嵐的花瓶錢要還清了。' : '蘇嵐這幾天晚上都一個人坐在後院，三月初十花瓶錢就還清了。'), btn: '去找蘇嵐' },
];
const Due245 = {
  list() { return DUE245.filter((d) => State.available(d.id) && !(G.chattedToday && G.chattedToday[d.id]) && d.on()); },
  html() {
    try { return Due245.list().map((d) => `<div class="due245"><img class="pt" src="${portraitURL(LOOKS[d.id], 3)}" alt=""><span>${U.esc(d.text())}</span><button class="btn sm" data-act="chat" data-id="${d.id}" ${UI.why(State.apOK() ? '' : State.apWhy())}>${d.btn}</button></div>`).join(''); }
    catch (e) { Dbg.err(e, 'v245due'); return ''; }
  },
};
if (typeof window !== 'undefined') window.Due245 = Due245;

// ===== [v246today] 電腦版早上左下角：今天可以做的事（Today246） =====
// 用途：作者 2027-01-02 選的。電腦版早上的左下角本來只寫時令口味和本月踢館，下面空著一大塊
//  ・一列一件事：圖、兩三個字、一句話。點一下就跳到做那件事的那一頁，那一格會亮一下。最多四列，沒有事的日子就只有一兩列
//  ・只列今天真的做得到的（地方開放了、等級差不多、材料齊了）。主線、支線的句子就是劇情頁「○」那一行，還沒有人提示過的不寫
//  ・手機和直拿的平板那一塊很小，不列（Today246.Q 要跟 extra.css 的 [v246today] 寫得一樣）
//  ・要多列一種事：在 Today246.KINDS（不急的放 IDLE）加一個函式，回傳一列或好幾列
//    { id 代號, w 先後（大的排前面）, pic 圖, k 兩三個字, t 一句話, go 點了做什麼, tip 滑鼠停上去看到的 }
const Today246 = {
  Q: '(min-width: 961px) and (min-height: 541px)',
  MAX: 4,
  rows: [], last: '', t: 0,
  h: 0,   // 左下角那一塊現在多高（最下面的 ResizeObserver 量的）：夠高的時候「時令口味」「本月踢館」各一行，跟下面的列對齊

  // 主線、支線走到哪一步要出門，去哪裡：「祕境:第幾層」從 0 數（-1 是最深的那一層），「gather:地點」是派人去採集。沒寫的步驟不列
  GO: {
    x1: { 3: 'tomb:1', 4: 'tomb:2' },
    x2: { 2: 'quarry:4', 4: 'quarry:1', 5: 'tomb:5', 6: 'fox:4', 7: 'sword:4', 8: 'star:4', 9: 'xia:3' },
    x3: { 3: 'river:0' },
    x4: { 1: 'quarry:3' },
    m2: { 1: 'tomb:0', 2: 'tomb:3', 3: 'tomb:2', 4: 'tomb:5', 5: 'tomb:4' },
    m3: { 3: 'fox:3', 4: 'fox:4' },
    s2: { 0: 'quarry:0', 1: 'quarry:2', 2: 'quarry:3', 4: 'quarry:3', 5: 'quarry:4', 6: 'quarry:4' },
    s4: { 1: 'quarry:0' },
    s6: { 1: 'quarry:2' },
    s7: { 1: 'tomb:0' },
    j1: { 1: 'market:0', 3: 'market:0' },
    j2: { 1: 'river:0', 3: 'market:0' },
    l_xiefu: { 1: 'quarry:3', 2: 'mech:3' },
    l_yan: { 1: 'gather:mist', 2: 'sword:4' },
    l_yaoguang: { 1: 'gather:snow', 2: 'star:4' },
    l_lubu: { 1: 'gather:north', 2: 'hulao:3' },
    h_yan: { 1: 'xia:1', 2: 'sword:4' },
    h_yao: { 2: 'xia:3' },
    s11: { 2: 'river:0' },
    s14: { 2: 'market:0' },
    s15: { 1: 'tomb:1' },
    s17: { 3: 'jing:3' },
    s18: { 1: 'gather:isle', 2: 'guixu:3' },
    c3_zw: { 1: 'yunque:-1' },
    c3_gq: { 0: 'xia:-1' },
  },
  // 隱藏祕境的專屬任務（story-12 的 hide245_○○）：找線索、找路、進去，季節過了就不列
  hide(id, j) {
    const a = HIDE245.A[id]; if (!Hide245.inSeason(id)) return null;
    if (j === 1) return a.gather ? 'gather:' + a.gather[0] : null;
    if (j === 2) return Hide245.need(id) ? null : a.host + ':' + Math.max(0, DUNGEONS[a.host].floors.findIndex((f) => f.id === a.hf));   // 名聲還不夠的不列
    return j === 3 ? id + ':0' : j === 5 ? id + ':-1' : null;
  },
  // 去得了嗎：開放了，而且隊伍（少掌櫃和等級最高的三位平均）跟那一層的建議等級差不到 5 級
  can(at) {
    const [a, n] = at.split(':');
    if (a === 'gather') { const l = LOCATIONS.find((x) => x.id === n); return !!l && Gather217.open(l) && !G.expeditions.some((e) => e.loc === n); }
    const A = DUNGEONS[a]; if (!A || !Explore.unlocked(a).ok) return false;
    const f = A.floors[+n < 0 ? A.floors.length + +n : +n] || A.floors[0];
    return !!A.town || !(f.lv > Hide245.base() + 4);
  },
  // 同一天裡順序不變，隔天換別件排前面
  rnd(k) { return ART26.hash(G.day + k) % 1000 / 1000; },
  face(id) { return Auto217.face(id, 3); },

  // 出門的事：夥伴的專屬任務、主線和支線、共同支線、沙漏之心
  trips() {
    if (!Story.unlocked('explore')) return [];
    const L = [], can = Today246.can, tx = (s) => Hint100.txt(Gender.tx(String(s), 'narr')).replace(/。$/, '');
    const put = (id, pic, k, t, tip, top) => L.push({ id, pic, k, t, tip: tip && (t.includes(tip) ? '' : `${tip}：${t}`), n: Today246.rnd(id) + (top ? 1 : 0), go: () => Today246.jump('story', `.quest[data-q42="${id}"]`) });
    for (const id in MQ27_TASKS) {
      if (!MQTask.live(id) || MQTask.done(id) || !State.available(id)) continue;
      const t = MQTask.cur(id), nm = State.name(id);
      if (t.type === 'visit') { if (!MQTask.visitOK(id) || !can(t.area + ':' + Math.max(0, DUNGEONS[t.area].floors.findIndex((f) => f.id === MQTask.floorOf(id, t))))) continue; }
      else if (t.type === 'area') { if (!can(t.area + ':0')) continue; }
      else if (t.type === 'work') { if (G.companions[id].job !== 'rest') continue; }
      else if (t.type !== 'hunt') continue;   // 要去問別人的（talk），那個人會列在「今晚」
      put('mq:' + id, Today246.face(id), nm, tx(Hint39.goal(id, t).replace(`帶著${nm}`, '想').replace(`讓${nm}`, '想').replace(/吧$/, '')), MATE_QUESTS[id].title);
    }
    const went = new Set();   // 主線、支線都叫人去同一層的時候只列一件（主線排在前面）
    for (const q of QUESTS) {
      if (!Veil.on(q) || Keep85.has(q.id)) continue;
      const j = Hint100.pending(q), at = j < 0 ? null : q.h245 ? Today246.hide(q.h245, j) : (Today246.GO[q.id] || {})[j];
      if (!at || went.has(at) || !can(at) || Veil.wait(q, q.steps[j])) continue;
      const s = Veil.text(q, q.steps[j]); if (s === Veil.NONE) continue;
      went.add(at);
      put('q:' + q.id, iconImg('tab:story', 24), q.kind === 'main' ? '主線' : '支線', q.h245 && j === 3 ? `${tx(q.name)}的路已經開了，進去看看吧` : tx(s), tx(q.name), !!q.h245);
    }
    for (const k in ENSEMBLES) {
      const e = ENSEMBLES[k], s = Ens.step(k), st = G.ens && G.ens[k];
      if (!s || !s.field || !Ens.all(k) || (st && (st.field || st.day >= G.day)) || (s.cond && !s.cond()) || !can(s.field.area + ':0') || !e.cast.every((id) => State.available(id))) continue;
      put('ens:' + k, Today246.face(e.cast[0]), '支線', tx((HINT39_ENS[k + '.' + Ens.n(k)] || Hint39.strip(s.hint)).replace(/[兩三四]個人/, Auto217.names(e.cast, 4))), e.name);
    }
    const F = G.final;
    if (Final.started() && !F.done && !F.broken && !F.spared) {
      const s = Final.steps().find((x) => x.vis && !x.d);
      if (s && /迴廊|砂衛|步千山|守護靈/.test(s.t)) put('final', iconImg('moon', 24), '主線', tx(s.t), FINAL_NAME, true);
    }
    return L.sort((a, b) => b.n - a.n).map((r, i) => Object.assign(r, { w: [80, 60][i] || 30 - i }));
  },

  KINDS: {
    // 再過幾天就錯過的（夜晚頁最上面也會提醒，見 Due245）
    due: () => Due245.list().map((d) => { const nm = State.name(d.id); return { id: 'due', w: 100, pic: Today246.face(d.id), k: nm, t: d.text().replace(/。$/, '').replace(new RegExp('^' + nm), '').replace(nm + '的', ''), go: () => Today246.jump('story', '.quest[data-q42="q:s1"]') }; }),
    inn() {
      const n = State.nextLevel();
      if (!n || !Story.unlocked('inn') || G.money < n.cost || G.stone < (n.stone || 0) || G.rep < n.rep || !Inn115.ok(G.innLevel + 1)) return null;
      return { id: 'inn', w: 90, pic: iconImg('tab:inn', 24), k: '客棧', t: `可以升級為「${n.name}」了`, go: () => Today246.jump('inn', '.upgrade') };
    },
    // 今晚有話要說的人，排在白天要做的事後面（夜晚頁還會再提醒）。只有日常的心事、只剩練功夫的排到最後面
    tonight() {
      const M = State.joined().filter((id) => id !== 'player').map((id) => [id, MateQuest.mark(id) || (Ens.readyFor(id) ? 'ens' : '')]).filter((x) => x[1]);
      const big = M.filter((x) => x[1] !== 'bond' && x[1] !== 'sk108').sort((a, b) => (b[1] === 'quest') - (a[1] === 'quest')), L = (big.length ? big : M).map((x) => x[0]);
      if (!L.length) return null;
      return { id: 'tonight', w: big.length ? 68 : 20, pic: iconImg('moon', 24), k: '今晚', t: `找${Auto217.names(L, 3)}聊聊`, go: () => {
        const c = big.length && Today246.jump('story', () => document.querySelector(`#tab-body .quest[data-q42="mq:${L[0]}"]`) || document.querySelector('#tab-body .quest .mq-go'));
        if (!c) Today246.jump('staff', () => Jump183.go(L[0]));
      } };
    },
    trips: () => Today246.trips(),
    farm() {
      if (!Story.unlocked('farm')) return null;
      const ripe = G.farm.filter((p) => p.crop && p.progress >= CROPS[p.crop].days).length, bare = G.farm.filter((p) => !p.crop).length;
      if (!ripe && !bare) return null;
      return { id: 'farm', w: ripe ? 75 : 50, pic: iconImg('tab:farm', 24), k: '田裡', t: ripe ? `有 ${ripe} 塊地可以收${bare ? `，${bare} 塊空著` : ''}` : `有 ${bare} 塊地空著`, go: () => Today246.jump('farm', '.plots') };
    },
    // 行商一個月只來兩三天，排在前面
    market: () => Story.unlocked('market') && G.market && G.market.merchant && { id: 'market', w: 82, pic: iconImg('tab:market', 24), k: '市集', t: '行商今天來擺攤', go: () => { Mk43.sub = 'trader'; Today246.jump('market', '.mk43'); } },
    tired() {
      const L = State.joined().filter((id) => State.available(id) && G.companions[id].job && G.companions[id].job !== 'rest' && (Tired115.due(id) || Ops.staPct(id) < 0.25));
      return L.length && { id: 'tired', w: 65, pic: iconImg('tab:staff', 24), k: '人手', t: `${Auto217.names(L, 3)}該休息了`, go: () => Today246.jump('staff', () => Jump183.go(L[0])) };
    },
    menu() {
      const n = State.level().menu - G.menu.length;
      return n > 0 && Object.keys(G.recipes).some((id) => !G.menu.includes(id)) && { id: 'menu', w: 55, pic: iconImg('tab:menu', 24), k: '菜單', t: `還可以再排 ${n} 道菜`, go: () => Today246.jump('menu', '.mslots') };
    },
  },
  // 不急的，每天換著列；上面已經有四列就不用算
  IDLE: {
    wear() {
      const n = Story.unlocked('staff') ? Wear217.plan(null, true).length : 0;
      return n && { id: 'wear', w: 40, pic: iconImg('tab:staff', 24), k: '裝備', t: `庫房裡有 ${n} 件可以換上`, go: () => Today246.jump('staff', '[data-act=team217]') };
    },
    gather() {
      if (!Story.unlocked('explore')) return null;
      const L = Gather217.ready(); if (!L.length) return null;
      const [id, l] = L[Math.floor(Today246.rnd('gather') * L.length)];
      return { id: 'gather', w: 40, pic: iconImg('tab:explore', 24), k: '採集', t: `${State.name(id)}可以再去${l.name}`, go: () => Today246.jump('explore', () => { const b = document.querySelector(`#tab-body [data-act=explore][data-loc="${l.id}"]`); return b && b.closest('.loc'); }) };
    },
    make() {
      if (!Story.unlocked('research')) return null;
      const C = G.rumors.filter((r) => RECIPE[r.rid] && !G.recipes[r.rid] && Rumor32.full(r) && Rumor32.ings(r.rid).every((k) => (G.stock[k] || 0) > 0));
      const B = Make111.open('brew') ? (G.brewRumors || []).filter((r) => !Brew.rumorLack(r.id).length) : [];
      const t = [C.length ? `${C.length} 道新菜` : '', B.length ? `${B.length} 帖新藥` : ''].filter(Boolean).join('、');
      return t && { id: 'make', w: 40, pic: iconImg('tab:research', 24), k: '製作', t: t + '的材料齊了', go: () => {
        if (C.length) { UI.make111 = 'cook'; UI.rumorSel = C[0].rid; } else { UI.make111 = 'brew'; UI.brewSel = B[0].id; }
        Today246.jump('research', '.rumor-li.on');
      } };
    },
    forge() {
      if (!Story.unlocked('research') || !Forge.on()) return null;
      // 打出來有人用得上的才列，品階高的先
      const R = Forge.recipes().filter((x) => Forge.known(x.id) && x.tier <= Forge.lv() && !Forge.owned(x) && !Forge.lacks(x).length).sort((a, b) => b.tier - a.tier)
        .find((x) => Wear217.who({ w: 'weapon', a: 'armor', t: 'trinket' }[x.k], x.item).some((o) => o.up)); if (!R) return null;
      return { id: 'forge', w: 40, pic: iconImg('tab:research', 24), k: '冶煉', t: `材料夠打「${Forge.d(R).name}」了`, go: () => { UI.make111 = 'forge'; Today246.jump('research', () => { const b = document.querySelector(`#tab-body [data-act=forge111][data-id="${R.id}"]`); return b && b.closest('.fg111'); }); } };
    },
    chest() {
      const n = Chest42.readyAll().length;
      return n && { id: 'chest', w: 40, pic: `<img class="pxicon" src="${Chest42.img('gold')}" alt="">`, k: '圖鑑', t: `有 ${n} 個寶箱可以開`, go: () => UI.act('bestiary', {}, null) };
    },
    rooms() {
      const L = G.lodgers.filter((l) => l.checkout).map((l) => l.name);
      return L.length && { id: 'rooms', w: 10, pic: iconImg('bed', 24), k: '客房', t: `${L.length > 3 ? L.slice(0, 3).join('、') + `等 ${L.length} 位` : L.join('、')}今天退房`, go: () => Today246.jump('inn', '.rooms') };
    },
  },

  list() {
    const L = [], add = (T) => { for (const k in T) { try { const r = T[k](); if (r) L.push(...[].concat(r)); } catch (e) { Dbg.err(e, 'v246today ' + k); } } };
    add(Today246.KINDS);
    if (L.filter((r) => r.w > 40).length < Today246.MAX) add(Today246.IDLE);
    const s = (r) => r.w + (r.w === 40 ? Today246.rnd(r.id) : 0);
    return L.sort((a, b) => s(b) - s(a)).slice(0, Today246.MAX);
  },
  wide() { return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(Today246.Q).matches; },
  html() {
    clearTimeout(Today246.t);
    Today246.rows = Today246.wide() ? Today246.list() : [];
    return (Today246.last = `<div class="td246">${Today246.rows.length ? '<div>' : ''}${Today246.rows.map((r) => `<button type="button" class="td246-r" data-act="today246" data-id="${r.id}"${r.tip ? ` title="${U.esc(r.tip)}"` : ''}><i aria-hidden="true">${r.pic}</i><b>${U.esc(r.k)}</b><span>${U.esc(r.t)}</span><em aria-hidden="true">▸</em></button>`).join('')}${Today246.rows.length ? '</div>' : ''}</div>`);
  },
  // 換了菜單、收了菜、派了人之後重列（ui.js 的 UI.renderTabBody 會叫；整頁重畫的時候 html 已經列過就不再列）
  refresh() {
    clearTimeout(Today246.t);
    if (typeof document === 'undefined' || !Today246.wide()) return;
    Today246.t = setTimeout(() => {
      const el = document.querySelector('#feed .td246'), was = Today246.last; if (!el || Game.phase !== 'prep') return;
      const on = el.contains(document.activeElement) ? document.activeElement.dataset.id : '', h = Today246.html();
      if (h !== was) { el.outerHTML = h; Today246.focus(on); }
    }, 0);
  },
  focus(id) { const b = id && document.querySelector(`#feed .td246 [data-id="${id}"]`); if (b) b.focus({ preventScroll: true }); },
  // 跳到那一頁，捲到那一格，亮一下（跟點畫面上的人一樣的 hl42）。找不到那一格就回傳 null
  jump(tab, pick) {
    UI.act('tab', { tab }, null);
    const el = typeof pick === 'function' ? pick() : document.querySelector('#tab-body ' + pick); if (!el) return null;
    const c = el.closest('.quest') || el, box = document.getElementById('tab-body');
    c.scrollIntoView({ block: box && c.offsetHeight > box.clientHeight * 0.7 ? 'start' : 'center' });
    c.classList.remove('hl42'); void c.offsetWidth; c.classList.add('hl42');
    setTimeout(() => c.classList.remove('hl42'), 1800);
    return c;
  },
};
if (typeof window !== 'undefined') window.Today246 = Today246;
UI.onAct('today246', function (a, ds) {
  const r = Today246.rows.find((x) => x.id === ds.id); if (!r) return;
  r.go();
  if (!document.querySelector('#modal.show')) Today246.focus(ds.id);
}, 'ui-08.js');
Boot.onLoad(function () {
  if (typeof window === 'undefined' || !window.matchMedia) return;
  const q = window.matchMedia(Today246.Q);   // 視窗拉大、轉方向以後才夠寬的，馬上列出來
  if (q.addEventListener) q.addEventListener('change', () => { if (G && Game.phase === 'prep') Today246.refresh(); });
  const f = document.getElementById('feed'); if (!f || typeof ResizeObserver === 'undefined') return;
  new ResizeObserver((L) => {
    Today246.h = L[L.length - 1].contentRect.height;
    const p = f.querySelector('.pi246'); if (p) p.classList.toggle('two', Today246.h >= 226);
  }).observe(f);
});

// ===== [v248bq] 包場委託的任務卡：上面一張節慶的圖，下面是包場的說明，最下面「接受」「不接受」 =====
// 用途：作者 2027-01-02「包場需求也做出一個任務卡」，六個節慶都有
//  ・委託的對話在 banquet.js：說明那一句寫 { bq: 包場代號 }，這裡有圖的就畫成卡片（ui.js 的 UI.renderDialog 叫），沒有圖的照舊用對話框
//  ・選項還是對話的選項：數字鍵、跳過劇情、對話紀錄都跟原本一樣；對話紀錄裡留的是 Banquet.terms 那一段字
//  ・圖是 img/cg/bq-代號.png（320×180），修整在 docs/CG-2026-12-27/工具/包場修整.js。讀不到圖就只有說明
//  ・加一個節慶：放圖，在 ART 加一行（day 掛牌上的節日，say 說明，寬的畫面一句一行）
const Bq248 = {
  ART: {
    shangsi: { day: '上巳', say: ['周家老小和親朋好友那天要到桃花溪踏青。', '中午和傍晚各有一批人來吃飯，整間店只招待他們。'] },
    duanwu: { day: '端午', say: ['端午划完龍舟，龍舟會的兄弟要來大吃一頓。', '個個都餓壞了，划完一批來一批，整間店只招待他們。'] },
    qixi: { day: '七夕', say: ['許老闆的女兒七夕出嫁，喜宴要擺在店裡。', '早上、下午和傍晚各有一批賓客，整間店只招待他們。'] },
    zhongqiu: { day: '中秋', say: ['縣太爺中秋要請城裡的士紳吃飯賞月。', '早上、下午和傍晚各有一批貴客，整間店只招待他們。'] },
    chongyang: { day: '重陽', say: ['王老太爺重陽滿九十歲，全鎮的長輩都要來祝壽。', '老人家牙口不好，脾胃也弱，菜要軟、要補。'] },
    laba: { day: '臘八', say: ['武林大會在桃溪鎮散會，盟主要請各路豪客吃飯。', '從早上到傍晚一共四批，整間店只招待他們。'] },
  },
  has: (id) => !!Bq248.ART[id],
  src: (id) => `img/cg/bq-${id}.png`,
  of(line) { const id = line && line.bq; return id && Bq248.ART[id] ? BANQUETS.find((b) => b.id === id) : null; },
  // 對話一開始就先載圖，輪到卡片的時候圖已經在了
  load(d) { const l = typeof Image !== 'undefined' && d.lines.find((x) => Bq248.of(x)); if (l) new Image().src = Bq248.src(l.bq); },
  html(b, choices) {
    const A = Bq248.ART[b.id], D = Banquet.dayOf(b), n = D - G.day, seats = INN_LEVELS[G.innLevel].tables.length;
    const row = (ic, k, v) => `<div class="bq248-r">${iconImg(ic, 24)}<b>${k}</b><span>${v}</span></div>`;
    const end = (cls, k, pay, rep) => `<div class="${cls}"><b>${k}</b><span>${U.n(Math.round(pay))} 文</span><span>${rep ? `名聲 ${rep > 0 ? '+' : ''}${rep}` : '名聲不變'}</span></div>`;
    return `<div class="dlg-box bq248" role="dialog" aria-modal="true" aria-label="${U.esc(b.name)}">
      <div class="bq248-a">
        <div class="bq248-pic"><img src="${Bq248.src(b.id)}" alt="" onerror="this.parentNode.remove()"><i>${A.day}</i></div>
        <div class="bq248-h"><small>包場委託</small><h2>${U.esc(b.name)}</h2><p>${A.say.map((t) => `<span>${t}</span>`).join('')}</p></div>
      </div>
      <div class="bq248-b">
        <div class="bq248-t">
          ${row(`fest:${b.m}-${b.d}`, '日子', `${State.dateStr(D)}（${n === 1 ? '明天' : `${n} 天後`}）`)}
          ${row('table166', '客人', `${b.waves} 輪，每輪坐滿 ${seats} 桌`)}
          ${row('tab:menu', '菜單', b.req.map((r) => `<em>${Banquet.reqText(r)}</em>`).join(''))}
          ${row('star', '目標', `${Math.round(b.served * 100)}% 的客人吃完，平均 ${b.stars} 星`)}
        </div>
        <div class="bq248-e">${end('good', '辦得好', b.pay, b.rep)}${end('', '只差一點', b.pay * 0.6, 0)}${end('bad', '辦砸了', b.pay * 0.3, b.fail)}</div>
        ${choices}
      </div>
    </div>`;
  },
};
if (typeof window !== 'undefined') window.Bq248 = Bq248;

// ===== [v250poor] 料理比賽：廚藝太低的人手忙腳亂的做菜動畫，加上更多做菜的花樣和評審的反應 =====
// 用途：作者 2027-01-02「踢館如果廚藝太低，也新增做菜很苦手的動畫。並再繼續新增更多反應動畫」
//  ・POOR 從頭到尾都在出糗的做菜（手藝不足的那一邊才會演，Duel241.show 挑）；SHOW 是大家都會演到的新花樣。格式跟 Duel241.SHOW 一樣
//  ・REACT 評審的新反應。c 是 'b' 的只給手藝不足、評審又不滿意的那一道（Duel239.react 挑）；PRE 是吃到最好吃的先愣住的那一下
//  ・座標跟 Duel239.COOK 一樣：人在 x 17、腳底 65，灶 45～82；b 是出糗過了幾秒（Duel239.BAD）
const Duel250 = {
  // ---------- 小東西 ----------
  // 食譜：封面朝著外面，a 是 π 就是拿反了
  book(g, x, y, a) { Duel241.turn(g, '食譜', x, y, a, 20, (u, v) => { if (Math.abs(u) > 16 || Math.abs(v) > 12) return null; if (v > 10) return v > 11 ? '#c8bca0' : '#fffaf0'; if (u < -13) return u < -15 ? '#122848' : '#4878bc'; if (u > 2 && u < 10 && v > -9 && v < 6) return (Math.abs(u - 6) < 0.7 && v > -7 && v < 4) || (Math.abs(u - 6) < 2.6 && [-6, -3, 0, 3].some((z) => Math.abs(v - z) < 0.6)) ? '#3a1c10' : '#fff4d8'; return v < -10.6 ? '#7cacdc' : (Math.floor(u) + Math.floor(v) * 2) % 9 === 0 ? '#245088' : '#3060a4'; }, '#0c1a30'); },
  // 一顆白菜
  cabbage(g, x, y, a) { Duel241.turn(g, '白菜', x, y, a, 18, (u, v) => { const d = Math.hypot(u, v); if (d > 15) return null; const an = Math.atan2(v, u), w = Math.sin(an * 3 + d * 0.34), e = Math.abs(Math.sin(an * 1.5 + 0.8)); if (d > 13) return '#4f9440'; if (e < 0.07 && d > 3) return '#fbfff0'; return w > 0.72 ? '#5fa84c' : w > 0.2 ? '#88cc64' : w > -0.5 ? '#b0e088' : '#d8f4b0'; }, '#24501c'); },
  // 一顆蛋；半顆殼
  egg(g, x, y) { const R = Duel239; R.disc(g, x, y, 3.4, '#a07c50'); R.disc(g, x, y, 2.9, '#f8e8cc'); R.disc(g, x - 0.8, y - 0.9, 1.1, '#ffffff'); },
  shell(g, x, y, s) { const R = Duel239; for (let i = 0; i < 4; i++) R.rr(g, x - 3 + (i % 2) * 0.5, y + i * 0.8, 6 - i, 1, i ? '#f8e8cc' : '#e0c8a0'); for (const i of [0, 2, 4]) R.rr(g, x - 3 + i, y - 1.5, 1, 1.5, '#f8e8cc'); if (s) R.rr(g, x - 1, y + 1, 2, 1, '#ffffff'); },
  yolk(g, x, y, k = 1) { const R = Duel239; R.disc(g, x, y, 3.2 * k, '#f0f4f0'); R.disc(g, x, y, 1.9 * k, '#f8b420'); R.disc(g, x - 0.5, y - 0.5, 0.7 * k, '#ffe890'); },
  splat(g, x, y, k = 1) { const R = Duel239; R.rr(g, x - 7 * k, y, 14 * k, 1.5, '#e8ecec'); R.rr(g, x - 5 * k, y - 0.5, 10 * k, 1, '#ffffff'); R.rr(g, x - 2.5, y - 1, 5, 1.5, '#f8b420'); R.rr(g, x - 1.5, y - 1, 2, 0.5, '#ffe890'); },
  // 拿在前面擋油的木鍋蓋
  shield(g, x, y) { const R = Duel239; R.disc(g, x, y, 11, '#3c2010'); R.disc(g, x, y, 10, '#a06c3c'); R.disc(g, x - 1, y - 1.5, 8, '#b88450'); for (const i of [-6, -2, 2, 6]) { const h = Math.sqrt(100 - i * i) - 1; R.rr(g, x + i, y - h, 0.5, h * 2, '#744828'); } R.rr(g, x - 7, y - 5, 14, 1.5, '#744828'); R.rr(g, x - 7, y - 5.5, 14, 0.5, '#d8a870'); R.rr(g, x - 7, y + 4, 14, 1.5, '#744828'); R.rr(g, x - 7, y + 3.5, 14, 0.5, '#d8a870'); R.disc(g, x, y, 2.4, '#3c2010'); R.disc(g, x - 0.4, y - 0.4, 1.7, '#e0b070'); },
  // 灶口的火熄了
  out(g) { const R = Duel239; for (let y = -7.5; y < 7; y += 0.5) { const w = Math.sqrt(Math.max(0, 1 - (Math.min(0, y) / 7.6) ** 2)) * 9; R.rr(g, 63 - w, 59 + y, w * 2, 0.5, y > 3 ? '#2c1a12' : '#140a08'); } for (const [x, y, w] of [[55, 62, 13], [58, 60.5, 11]]) { R.rr(g, x, y, w, 1.5, '#3c2c24'); R.rr(g, x, y, w, 0.5, '#6c5444'); } },
  flap: (t) => (Math.floor(t * 12) % 2 ? { l: [0, 8], r: [11, 11] } : { l: [1, 11], r: [12, 8] }),
  // ---------- 從頭到尾都在出糗 ----------
  POOR: {
    book: {
      say: '食譜看了半天才發現拿反了，書角還燒了起來。',
      ev: (q) => [[0.4, 's', 'prop_paper', 0.7], [1.2, 's', 'prop_paper', 0.7], [1.9, 's', 'prop_cloth', 0.7], [2.65, 's', 'ex_fire', 0.7], [3.05, 's', 'fly_up', 0.5], [3.4, 's', 'ex_fire', 1], [3.4, 'f', () => Forge217.spark(q, 20, 63, 36)]],
      draw(g, q, u, b) {
        const R = Duel239, D = Duel250, t = q.t, k = R.sg(u, 1.9, 2.25), thr = R.sg(u, 3.05, 3.4), lit = u > 2.65, big = thr === 1 ? 1 - R.sg(u, 3.8, 4.8) * 0.4 : 0;
        if (big) R.burn(g, 63, 46, 20, big * 40, t);
        R.stove(g, q); Duel241.pan(g, q, big ? Math.sin(t * 30) * 0.6 : 0); if (!big) R.mist(g, 63, 30, t, 2, 5);
        const bk = (x, y, a) => { D.book(g, x, y, a); if (lit) { const c = Math.cos(a), s = Math.sin(a); R.burn(g, x + 7 * c - 2 * s, y - 3 + 7 * s, 6, 9 + (u > 2.85 ? 5 : 0), t); } };
        if (thr > 0) { R.me(g, q, thr < 1 ? { m: 'act', l: [1, 9], r: [12, 7], eye: 'wide', mouth: '#7a2a24' } : Object.assign({ eye: 'x', mouth: '#7a2a24', y: 65 - Math.abs(Math.sin(u * 14)) * 2 }, D.flap(u))); if (thr < 1) bk(38 + 25 * thr, 40 - Math.sin(thr * Math.PI) * 18 - thr * 4, thr * 7); return; }
        const sway = lit ? (Math.floor(u * 18) % 2) : Math.round(Math.sin(u * 2.6)) * 0.5;
        R.me(g, q, { x: 17 + sway, l: k > 0 && k < 1 ? [3, 8] : [4, 10], r: k > 0 && k < 1 ? [10, 12] : [9, 10], eye: lit ? 'wide' : u > 2.35 ? 'cross' : u % 1.3 < 0.12 ? 'shut' : 'side', over: (cell, X, Y) => bk(X + 14, Y + 23 + sway, Math.PI * (1 - R.eo(k))) });
        if (u < 1.9) { if (u > 0.5) Cook228.mark(g, 20, 18, '?'); } else if (u > 2.3 && u < 2.65) Cook228.mark(g, 20, 18, '…'); else if (lit) Cook228.mark(g, 20, 18, '!');
      },
    },
    shake: {
      cats: '炒菜 飯麵 湯羹 蒸燉 燒烤 悶', say: '菜刀抖個不停，切了半天只切下薄薄一片。',
      ev: (q) => [...[0.5, 1.1, 1.7, 2.25].map((t) => [t, 's', 'st_woodfish', 0.3]), [2.45, 's', 'st_ting', 0.6], [2.8, 's', 'x_spin', 0.7], [3.35, 's', 'in_spar', 0.9], [3.35, 'f', () => Forge217.spark(q, 10, 52, 40)]],
      draw(g, q, u, b) {
        const R = Duel239, D = Duel241, f = Math.floor(u * 26) % 2, j = Math.sin(u * 53), tap = R.hop(u % 0.6, 0.38, 0.56), fly = R.sg(u, 2.8, 3.35), cut = b > 0.05 ? 0.1 : 0;
        R.stove(g, q); R.board(g); D.radish(g, 64, 40.5, 0, 0, cut);
        if (b > 0.05) { const z = R.sg(b, 0.05, 0.4); R.bit(g, 'radish', 51 - z * 5, 39 - Math.sin(z * Math.PI) * 6, 0); if (b > 0.35 && b < 0.8) D.gleam(g, 46, 36, 2.6 * R.hop(b, 0.35, 0.8)); }
        if (fly > 0) {
          R.me(g, q, fly < 1 ? { y: 65, l: [3, 7], r: [8, 7], eye: 'shut', m: 'wind' } : { x: 17 + f, l: [3, 7], r: [8, 7], eye: 'wide', m: 'wind' });
          if (fly < 1) D.knife(g, 43 + fly * 8, 38 - Math.sin(fly * Math.PI) * 27, -fly * 15); else D.knife(g, 52 + (u < 3.7 ? j * 0.5 : 0), 26, 1.45);
          R.sweat(g, 14, 36, q.t); R.sweat(g, 42, 34, q.t + 0.4); return;
        }
        R.me(g, q, { x: 17 + f * 0.5, l: [0, 11], r: [12, 9], m: 'wind', eye: tap > 0.2 ? 'shut' : 'wide', held: () => D.knife(g, 42 + j * 1.1, 35 + tap * 3 + Math.cos(u * 47) * 0.8, -0.34 + j * 0.12 + tap * 0.16) });
        for (const s of [0, 0.45]) R.sweat(g, s ? 13 : 42, 33 + s * 4, q.t * 1.2 + s);
        if (b < 0) for (let i = 0; i < 3; i++) { const z = (u * 2 + i / 3) % 1; g.globalAlpha = 1 - z; R.rr(g, 55 + i * 7, 29 - z * 5, 0.5, 3, '#c8d4e0'); } g.globalAlpha = 1;
      },
    },
    roll: {
      cats: '炒菜 飯麵 湯羹 蒸燉 燒烤 悶', say: '白菜從案板上滾了下來，追了半天也沒抓到。',
      ev: (q) => [[0.5, 's', 'st_woodfish', 0.6], [0.95, 's', 'x_rumble', 0.4], [1.5, 's', 'st_bonk3', 0.6], [1.8, 's', 'st_run', 0.6], [2.75, 's', 'st_flop', 1], [3.25, 's', 'st_bonk3', 0.9]],
      draw(g, q, u, b) {
        const R = Duel239, D = Duel250, off = R.sg(u, 0.9, 1.45), run = R.sg(u, 1.7, 2.55), dive = R.sg(u, 2.55, 2.75), home = R.sg(u, 2.75, 3.25), f = Math.floor(u * 9) % 2; R.stove(g, q); R.board(g);
        // 白菜：先從案板滾到腳邊，往右一路滾過灶前，碰到牆又彈回來，落在頭上
        let x = 62, y = 35, a = 0; if (off > 0) { x = 62 - off * 26; y = off < 0.7 ? 35 : 35 + Math.pow((off - 0.7) / 0.3, 2) * 22; a = -off * 7; }
        if (u > 1.45) { const z = R.sg(u, 1.45, 2.75); x = 36 + z * 66; y = 57 - Math.abs(Math.sin(z * 11)) * 7 * (1 - z); a = z * 13 - 7; } if (home > 0) { x = 102 - home * 34; y = 57 - Math.sin(home * Math.PI) * 34 - home * 16; a = 6 - home * 9; }
        if (u < 0.9) { const c = R.hop(u, 0.3, 0.55); R.me(g, q, { l: [2, 12], r: [12, 8 - c * 3], held: (cell, hx, hy, X, Y) => Duel241.knife(g, 42, 33 - c * 4 + (u > 0.5 ? 2 : 0), -0.3 - c * 0.3) }); }
        else if (u < 1.7) R.me(g, q, { l: u > 1.45 ? [0, 9] : [1, 11], r: u > 1.45 ? [12, 9] : [11, 11], eye: u > 1.45 ? 'x' : 'wide', y: 65 - R.hop(u, 1.45, 1.7) * 5 });
        else if (dive === 0) R.me(g, q, { x: 17 + run * 42, m: 'act', walk: 1 + f, l: [6, 11], r: [12, 11], eye: 'wide', mouth: '#7a2a24', y: 65 - f });
        else R.me(g, q, { x: 59 + dive * 4, y: 65 + dive * 7 + (home === 1 ? 0 : 0), spin: 90 * dive, l: [4, 7], r: [9, 7], eye: home === 1 ? 'x' : dive < 1 ? 'wide' : 'shut' });
        D.cabbage(g, x, y, a); if (run > 0 && run < 1) for (let i = 0; i < 3; i++) { const z = (u * 2.4 + i / 3) % 1; R.cloudlet(g, 14 + run * 42 - z * 9, 63 - z * 4, 1 + z * 2.4, 0.6 * (1 - z), ['#e8dcc8', '#c8b898', '#a09070']); }
        if (home === 1) R.stars(g, 76, 40, q.t);
      },
    },
    flour: {
      say: '麵粉袋才打開，一個噴嚏，連人帶灶都白了。',
      ev: (q) => [[0.35, 's', 'prop_cloth', 0.7], [1.0, 's', 'prop_cloth', 0.6], [1.75, 's', 'st_sniff', 1], [2.4, 's', 'in_huff', 1], [2.4, 's', 'st_boom', 0.5], [2.4, 'f', () => Forge217.smoke(q, 34, 48, 44, '#f4f0e8')], [3.3, 's', 'in_huff', 0.6]],
      draw(g, q, u, b) {
        const R = Duel239, itch = R.sg(u, 1.5, 2.3), pat = R.hop(u % 0.65, 0.3, 0.55); R.stove(g, q); Duel241.pan(g, q);
        const bag = (x, y, open) => { R.rr(g, x - 8, y - 7, 16, 15, '#5c4a34'); R.rr(g, x - 7.5, y - 6.5, 15, 14, '#d8c49c'); R.rr(g, x - 7.5, y - 6.5, 4, 14, '#ecdcb8'); R.rr(g, x + 4, y - 6.5, 3.5, 14, '#b8a078'); R.disc(g, x, y + 1, 4, '#b83c28'); R.disc(g, x, y + 1, 3, '#d8c49c'); R.rr(g, x - 2, y - 0.5, 4, 1, '#b83c28'); R.rr(g, x - 0.5, y - 1.5, 1, 5, '#b83c28'); R.rr(g, x - 9, y - 9, 18, 3, '#5c4a34'); R.rr(g, x - 8.5, y - 8.5, 17, 2, open ? '#ffffff' : '#ecdcb8'); };
        if (b < 0) {
          R.me(g, q, { l: itch > 0.3 ? [5, 9] : [5, 13], r: itch > 0.3 ? [9, 14] : [9, 12 + (pat > 0.4 ? 1 : 0)], m: itch > 0.5 ? 'wind' : 'idle', eye: itch > 0.25 ? 'shut' : '', mouth: itch > 0.6 ? '#7a2a24' : null, y: 65 - Math.round(itch * 3), over: (cell, X, Y) => bag(X + 15, Y + 30 + pat, 1) });
          for (let i = 0; i < 6; i++) { const z = (q.t * 0.9 + i / 6) % 1; if (u > 0.4) R.cloudlet(g, 32 + Math.sin(i * 2 + u * 3) * (3 + z * 7), 48 - z * 22, 0.8 + z * 2.6, 0.7 * (1 - z), ['#ffffff', '#f4f0e8', '#d8d0c0']); } return;
        }
        // 一層白粉蓋在灶上
        g.globalAlpha = 0.85 * R.sg(b, 0, 0.2); for (let i = 0; i < 110; i++) { const h = BG43.hash(i, 3, 5), v = BG43.hash(i, 7, 2); R.disc(g, 43 + h * 40, 35 + v * v * 29, i % 4 ? 0.5 : 1, v < 0.5 ? '#ffffff' : '#ece4d4'); } for (let i = 0; i < 11; i++) R.disc(g, 44 + i * 3.9, 47, 1.6 + (i * 7 % 3) * 0.5, '#ffffff'); g.globalAlpha = 1;
        const w = b < 0.3; R.me(g, q, { m: w ? 'act' : 'idle', y: 65 - (w ? 0 : 0), l: w ? [6, 12] : [1, 13], r: w ? [9, 12] : [10, 13], eye: w ? 'shut' : b % 0.9 < 0.14 ? 'shut' : 'wide', tint: ['#fbf7f0', 0.84], mouth: w ? '#7a2a24' : null });
        const z0 = R.sg(b, 0, 0.85); if (z0 < 1) for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, d = R.eo(z0) * (18 + (i * 7) % 16); R.cloudlet(g, 46 + Math.cos(a) * d * 1.5, 42 + Math.sin(a) * d * 0.7, 6 - z0 * 2 + (i % 3), 0.9 * (1 - z0), ['#ffffff', '#f6f2ea', '#d8d0c0']); }
        if (b > 0.9) { const z = R.sg(b, 0.95, 1.6); for (let i = 0; i < 4; i++) R.cloudlet(g, 32 + z * (14 + i * 5), 46 - z * 10 - i, 1.5 + z * 2, 0.8 * (1 - z), ['#ffffff', '#f4f0e8', '#d8d0c0']); }
        bag(30, 61, 1);
      },
    },
    onion: {
      cats: '炒菜 飯麵 湯羹 蒸燉 燒烤 悶', say: '蔥才切了兩刀，眼淚就停不下來，連灶火都澆熄了。',
      ev: (q) => [[0.5, 's', 'st_woodfish', 0.5], [1.0, 's', 'st_woodfish', 0.5], [1.5, 's', 'st_sniff', 1], [2.35, 's', 'st_sob', 0.9], [2.45, 's', 'x_splash', 0.6], [3.2, 's', 'st_fireout', 0.9], [3.2, 'f', () => Forge217.smoke(q, 16, 63, 56, '#c8c4c0')]],
      draw(g, q, u, b) {
        const R = Duel239, t = q.t, c = R.hop(u % 0.5, 0.2, 0.45), cry = R.sg(u, 1.3, 2.2), full = b > 0, off = b > 0.85; R.stove(g, q); if (off) Duel250.out(g); R.board(g);
        for (let i = 0; i < 9; i++) R.bit(g, 'scallion', 60 + i * 2.3, 40 - (i % 3) * 1.4, i); R.rr(g, 48, 37.5, 11, 2.5, '#2f7430'); R.rr(g, 48, 37.5, 11, 1, '#78c858'); R.rr(g, 46, 37, 3, 3.5, '#f4f8e4');
        R.me(g, q, full ? { l: [3, 9], r: [8, 9], eye: 'tear', mouth: '#7a2a24', x: 17 + Math.floor(u * 11) % 2 } : { l: cry > 0.4 ? [4, 9] : [2, 12], r: [12, 8 - (cry > 0.6 ? 0 : c * 2)], eye: cry > 0.3 ? 'tear' : '', held: () => Duel241.knife(g, 42, 34 - (cry > 0.6 ? 0 : c * 4), -0.3 - c * 0.3) });
        if (!full) return;
        // 眼淚像噴泉一樣往兩邊噴
        const k = R.sg(b, 0, 0.5); for (let i = 0; i < 40; i++) { const z = (t * 1.7 + i / 40) % 1, s = i % 2 ? 1 : -1, v = (s > 0 ? 24 + (i % 5) * 7 : 12 + (i % 5) * 2) * k, X = 29 + s * 4 + s * v * z, Y = 45 - 20 * k * z + 42 * z * z; if (Y < 66) { R.rr(g, X, Y, 1.5, 2, i % 3 ? '#9adcff' : '#e8f8ff'); } }
        const w = R.sg(b, 0.2, 1.3); g.globalAlpha = 0.8; R.rr(g, 30 - w * 24, 64, w * 64, 1.5, '#7cc4ec'); R.rr(g, 30 - w * 17, 64, w * 40, 0.5, '#e8f8ff'); g.globalAlpha = 1;
        if (off) R.mist(g, 63, 52, t, 4, 7, '#c8c4c0');
      },
    },
    flint: {
      say: '火石打了十幾下，灶沒點著，先點著了自己的袖子。',
      ev: (q) => [...[0.25, 0.55, 0.85, 1.15, 1.45, 1.75, 2.05].map((t) => [t, 's', 'st_stoneknock', 0.55]), [2.35, 's', 'st_flamein', 0.9], [2.7, 's', 'st_yelp', 0.7], [3.35, 's', 'st_fireout', 0.8], [3.35, 'f', () => Forge217.smoke(q, 12, 40, 44, '#6c6460')]],
      draw(g, q, u, b) {
        const R = Duel239, t = q.t, c = u % 0.3, hit = c > 0.24 || c < 0.05, done = b > 1.0; R.stove(g, q); Duel250.out(g); Duel241.pan(g, q, 0);
        const stone = (x, y, k) => { R.disc(g, x, y, 3, '#2c2a30'); R.disc(g, x, y, 2.4, k ? '#8c8890' : '#6c6870'); R.disc(g, x - 0.7, y - 0.8, 0.9, '#c8c4cc'); };
        if (b < 0) { R.me(g, q, { x: 24, l: hit ? [7, 12] : [6, 11], r: hit ? [10, 12] : [11, 10], eye: hit ? 'shut' : u > 1.3 ? 'side' : '', m: 'act', held: (cell, hx, hy, X, Y) => { stone(X + 17, Y + 25, 0); stone(X + (hit ? 21 : 24), Y + (hit ? 25 : 21), 1); } }); if (hit) for (let i = 0; i < 9; i++) { const a = i * 0.7 + Math.floor(u / 0.3); R.rr(g, 44 + Math.cos(a) * (3 + i % 4 * 2), 55 + Math.sin(a) * (3 + i % 3 * 2), 1, 1, i % 2 ? '#fff0a0' : '#ff9a38'); } if (u > 1.4) R.sweat(g, 27, 32, t); return; }
        const hopY = done ? 0 : Math.abs(Math.sin(b * 9)) * 7, X0 = done ? 17 : 20 + Math.sin(b * 5) * 5, F = Duel250.flap(b);
        R.me(g, q, Object.assign({ x: X0, y: 65 - hopY, eye: done ? 'shut' : b < 0.4 ? 'side' : 'x', mouth: done ? null : '#7a2a24', m: done ? 'wind' : 'idle' }, done ? { l: [2, 13], r: [11, 12] } : b < 0.4 ? { l: [2, 12], r: [11, 9] } : F));
        const r = done ? [11, 12] : b < 0.4 ? [11, 9] : F.r, hx = X0 + r[0] * 2, hy = 29 - hopY + r[1] * 2; if (!done) { R.burn(g, hx, hy + 2, 7, 13, t); } else { R.rr(g, hx - 1, hy - 3, 3, 4, '#2c2420'); R.mist(g, hx, hy - 4, t, 3, 3, '#8c8480'); }
        if (b > 0.1 && b < 0.7) Cook228.mark(g, 22, 15, '!');
      },
    },
    shield: {
      cats: '炒菜 飯麵 湯羹 悶 燒烤 蒸燉', say: '怕被油濺到，躲在鍋蓋後面，把料一塊一塊往鍋裡丟。',
      ev: (q) => [...[0.4, 1.1, 1.8].map((t) => [t, 's', 'prop_wood', 0.5]), ...[0.85, 1.55].map((t) => [t, 's', 'inn_fry', 0.5]), [2.35, 's', 'inn_fry', 1], [2.4, 's', 'st_crackers', 0.5], [2.4, 'f', () => Forge217.spark(q, 26, 60, 34)], [3.35, 's', 'inn_fry', 0.8], [3.35, 'f', () => Forge217.spark(q, 14, 60, 34)]],
      draw(g, q, u, b) {
        const R = Duel239, L = R.bitsOf(q.r), y1 = Duel241.rim(q), t = q.t, pop = R.hop(u, 2.35, 3.0) + R.hop(u, 3.35, 4.1), hide = (b > 0 && b < 0.72) || u > 3.35; R.stove(g, q); Duel241.pan(g, q, pop * 2, 8);
        for (let i = 0; i < 3; i++) { const z = R.sg(u, 0.4 + i * 0.7, 0.9 + i * 0.7), miss = i === 1; if (z <= 0) continue; const tx = miss ? 46 : 60 + i * 4, ty = miss ? 62 : y1, x = 36 + (tx - 36) * z, y = 40 - Math.sin(z * Math.PI) * 18 + (ty - 40) * z * z; if (z < 1 || miss) R.bit(g, L[i % L.length], x, y, Math.floor(z * 6)); }
        const c = (u - 0.4) % 0.7, arm = !hide && b < 0 && c > 0 && c < 0.2;
        R.me(g, q, { x: hide ? 12 : 14, y: 65, m: hide ? 'wind' : arm ? 'act' : 'idle', l: arm ? [3, 7] : [4, 12], r: [10, 11], eye: hide ? 'shut' : b > 0 ? 'side' : 'wide', over: (cell, X, Y) => Duel250.shield(g, X + 21 + (hide ? -2 : 0), Y + 23 + (hide ? -4 : 0) + Math.sin(t * 40) * (hide ? 0.5 : 0)) });
        if (pop > 0.02) for (let i = 0; i < 26; i++) { const z = (t * 2.1 + i / 26) % 1, s = i % 3 ? -1 : 1, X = 62 + s * z * (10 + (i * 7) % 26), Y = y1 - Math.sin(z * Math.PI) * (12 + (i * 5) % 18) + z * 8; if (X > 41 || i % 4 === 0) R.rr(g, Math.max(X, 42), Y, i % 4 ? 1 : 1.5, i % 4 ? 1 : 1.5, i % 2 ? '#ffe070' : '#ffb040'); }
        if (hide) R.sweat(g, 20, 31, t);
      },
    },
    eggs: {
      cats: '炒菜 飯麵 點心 甜品', say: '連打三顆蛋，沒有一顆進到碗裡。',
      ev: (q) => [[0.55, 's', 'st_pop3', 0.7], [0.6, 's', 'st_drop', 0.6], [1.45, 's', 'st_bonk3', 0.4], [1.9, 's', 'st_flop', 0.7], [2.45, 's', 'st_bonk3', 0.9], [2.5, 's', 'st_potcrack', 0.5]],
      draw(g, q, u, b) {
        const R = Duel239, D = Duel250; R.stove(g, q); R.board(g); R.cup(g, 62, 46, '#f4ecdc', 0.2); for (let i = 0; i < 3 - (u > 0.1) - (u > 1.0) - (u > 1.9); i++) D.egg(g, 76 + i * 4 - (i > 1 ? 6 : 0), 41 - (i > 1 ? 4 : 0));
        if (u > 1.9) D.splat(g, 46, 63); if (u > 0.6) { D.shell(g, 51, 41); D.yolk(g, 52, 44, R.sg(u, 0.6, 0.9) * 0.9); }
        if (u < 1.0) { const c = R.sg(u, 0.35, 0.55), hand = [12, 9 + Math.round(c * 1)]; R.me(g, q, { l: [2, 12], r: hand, eye: c === 1 ? 'wide' : '', over: (cell, X, Y) => { if (u > 0.1 && u < 0.55) D.egg(g, X + 27, Y + 19 + c * 2); else if (u >= 0.55) { D.shell(g, X + 25, Y + 19); for (let i = 0; i < 4; i++) { const z = (u * 2 + i / 4) % 1; R.rr(g, X + 24 + i * 1.5, Y + 22 + z * 9, 1, 2, i % 2 ? '#f8c840' : '#f0f4f0'); } } } }); return; }
        if (b < 0) { const z = R.sg(u, 1.4, 1.9), up = R.hop(u, 1.15, 1.4); R.me(g, q, { l: [2, 12], r: z > 0 ? [11, 11] : [12, 8 - up], eye: z > 0 ? 'wide' : '', over: (cell, X, Y) => { if (z === 0) D.egg(g, X + 27, Y + 17 - up * 2); } }); if (z > 0 && z < 1) D.egg(g, 44 + z * 3, 42 - Math.sin(z * Math.PI) * 6 + z * z * 20); return; }
        const s = R.sg(b, 0.1, 1.1); R.me(g, q, { l: b < 0.12 ? [2, 12] : [1, 13], r: b < 0.12 ? [8, 5] : [10, 13], eye: b < 0.12 ? 'shut' : b < 1.0 ? 'cross' : 'shut', over: (cell, X, Y) => { if (b < 0.1) { D.egg(g, X + 15, Y + 9); return; } R.rr(g, X + 8, Y + 7, 9, 2, '#f0f4f0'); for (const [a, l] of [[8, 5], [11, 9], [15, 7]]) R.rr(g, X + a, Y + 8, 1.5, l * s + 1, '#f0f4f0'); D.yolk(g, X + 12, Y + 8 + s * 9); D.shell(g, X + 12, Y - 0.5); } }); if (b < 0.9) R.stars(g, 29, 24, q.t);
      },
    },
    daze: {
      say: '忙著數調味罐，鍋裡燒成炭了還沒發現。',
      ev: (q) => [...[0.4, 0.9, 1.4, 1.9].map((t) => [t, 's', 'prop_wood', 0.4]), [2.2, 's', 'st_sniff', 0.9], [2.6, 's', 'ex_fire', 1], [2.9, 's', 'st_yelp', 0.5], [3.1, 's', 'in_fan', 0.6], [3.5, 's', 'in_fan', 0.6]],
      draw(g, q, u, b) {
        const R = Duel239, D = Duel241, t = q.t, k = R.sg(u, 0.4, 2.3), fire = b > 0.25 ? 1 : 0;
        if (fire) R.burn(g, 63, 44, 20, 34 + Math.sin(t * 9) * 4, t); R.stove(g, q); D.pan(g, q, fire ? Math.sin(t * 30) * 0.6 : 0);
        const y1 = D.rim(q); for (let i = 0; i < 9; i++) { const z = (t * 0.5 + i / 9) % 1, n = 0.9 * k; g.globalAlpha = 1; R.cloudlet(g, 63 + Math.sin(i * 2 + t * 2) * (4 + z * 9), y1 - z * 30, (1.4 + z * 4) * (0.4 + k * 0.6), n * (1 - z), ['#6c6460', '#443c38', '#241e1c']); }
        // 四個罐子在腳邊排成一排，一個一個點過去
        for (let i = 0; i < 4; i++) D.jar(g, 4 + i * 4.6, 60 - (i % 2) * 1.4, 0, i % 3, 0.62);
        if (b < 0.05) { const n = Math.floor(u / 0.5) % 4, sn = u > 2.1; R.me(g, q, { x: 24, flip: !sn, l: [2, 12], r: sn ? [9, 12] : [11, 12 - (u % 0.5 < 0.2 ? 1 : 0)], eye: sn ? 'side' : 'happy' }); if (!sn) Cook228.mark(g, 20 - n * 4, 18, 'n'); return; }
        R.me(g, q, Object.assign({ x: 17, m: b % 0.4 < 0.2 ? 'act' : 'idle', eye: 'wide', mouth: '#7a2a24', y: 65 - Math.abs(Math.sin(b * 12)) * 3, tint: b > 0.9 ? ['#4a4440', 0.4] : null }, Duel250.flap(b))); if (b < 0.7) Cook228.mark(g, 20, 12, '!'); R.sweat(g, 14, 36, t);
      },
    },
    stuck: {
      cats: '炒菜 飯麵 湯羹 悶 蒸燉', say: '鏟子黏在鍋底，用力一拔，整口鍋都跟著起來了。',
      ev: (q) => [[0.5, 's', 'ex_grit', 0.6], [1.2, 's', 'st_tug', 0.7], [1.9, 's', 'st_tug', 0.9], [2.35, 's', 'st_pop3', 1], [2.95, 's', 'st_floorboom', 0.8], [3.0, 's', 'inn_spill', 0.8], [3.0, 'f', () => Duel239.bits(q, 16, 26, 52, [q.fc, '#6ab04a'], 46)]],
      draw(g, q, u, b) {
        const R = Duel239, t = q.t, y1 = Duel241.rim(q), pull = b < 0 ? Math.abs(Math.sin(u * 4.2)) * R.sg(u, 0.2, 1.4) : 0, fl = R.sg(b, 0, 0.6), L = R.bitsOf(q.r); R.stove(g, q);
        const spat = (x0, y0, x1, y1) => { R.thin(g, x0, y0 + 0.8, x1, y1 + 0.8, '#4c2c14', 1.5); R.thin(g, x0, y0, x1, y1, '#c08c58', 1); };
        if (b < 0) { Duel241.pan(g, q, pull * 5); R.me(g, q, { x: 18 - pull * 3, m: 'wind', l: [10, 11], r: [12, 10], eye: pull > 0.5 ? 'shut' : 'side', blush: pull > 0.4, mouth: pull > 0.7 ? '#7a2a24' : null, held: (cell, hx, hy, X, Y) => spat(X + 24, Y + 21, 58, y1 + 3 - pull * 5) }); if (u > 0.8) R.sweat(g, 20, 31, t); return; }
        // 連鍋帶人往後倒：鍋子飛起來，翻過來扣在肚子上
        const px = 63 - 36 * fl, py = -Math.sin(fl * Math.PI) * 26 + fl * 16; g.save(); try { const cx = px, cy = 44 + py; g.translate(cx, cy); g.rotate(-Math.PI * 1.0 * fl); g.translate(-63, -44); if (fl < 1) Duel241.pan(g, q, 0, 12); } finally { g.restore(); }
        R.me(g, q, { x: 17 - fl * 6, y: 65 + fl * 7, spin: -90 * R.eo(fl), l: [1, 9], r: [11, 9], eye: fl < 1 ? 'wide' : 'x', mouth: fl < 1 ? '#7a2a24' : null });
        if (fl === 1) { g.save(); try { g.translate(33, 53); g.scale(0.74, -0.74); g.translate(-63, -44); if (q.way.c === '炒菜') R.wok(g, 0); else R.pot(g, q.fc); } finally { g.restore(); } for (let i = 0; i < 7; i++) R.bit(g, L[i % L.length], 8 + i * 8 + (i % 2) * 3, 63 - (i % 3), i); R.stars(g, 12, 48, t); R.mist(g, 33, 42, t, 3, 6); }
      },
    },
    fish: {
      cats: '炒菜 飯麵 湯羹 蒸燉 燒烤 悶', if: (q) => Duel239.bitsOf(q.r).includes('fish'), say: '魚還活蹦亂跳，抓了三次，臉上還挨了一尾巴。',
      ev: (q) => [...[0.3, 1.0, 1.7].map((t) => [t, 's', 'st_fishturn', 0.7]), [2.45, 's', 'st_clap2', 1], [2.45, 's', 'x_splash', 0.5], [3.0, 's', 'st_fishpail', 0.7], [3.5, 's', 'st_flop', 0.6]],
      draw(g, q, u, b) {
        const R = Duel239, t = q.t, j = (u % 0.7) / 0.7, n = Math.floor(u / 0.7) % 2, f = Math.floor(t * 12) % 2; R.stove(g, q); R.board(g);
        const fish = (x, y, a, s) => { g.save(); try { g.translate(x, y); g.rotate(a); Cook228.fish(g, -12, -6, s, 2, '#5c94c0'); } finally { g.restore(); } for (let i = 0; i < 3; i++) { const z = (t * 2 + i / 3) % 1; R.rr(g, x + (i - 1) * 7, y + 3 + z * 8, 1, 1.5, '#bfe8f8'); } };
        if (b < 0) { const x = n ? 58 + j * 12 : 70 - j * 12, y = 34 - Math.sin(j * Math.PI) * 20, grab = j > 0.35 && j < 0.75; R.me(g, q, { x: 19, m: grab ? 'act' : 'idle', l: grab ? [8, 8] : [2, 11], r: grab ? [12, 8] : [11, 10], eye: 'wide', y: 65 - (grab ? 2 : 0) }); fish(x, y, (n ? 1 : -1) * (j - 0.5) * 1.6 + Math.sin(t * 24) * 0.2, n ? 1 : -1); return; }
        const sl = R.sg(b, 0, 0.1), aw = R.sg(b, 0.65, 1.15), hit = b > 0.1 && b < 0.65;
        R.me(g, q, { x: 17 - (hit ? 2 : 0), m: hit ? 'wind' : 'idle', l: [1, 10], r: aw > 0 ? [12, 9] : [10, 9], eye: hit ? 'x' : aw > 0 ? 'wide' : 'shut', mouth: hit ? '#7a2a24' : null, over: (cell, X, Y) => { if (b > 0.12) { R.rr(g, X + 16, Y + 18, 3, 1, '#f0605c'); R.rr(g, X + 17, Y + 17, 1, 3, '#f0605c'); } } });
        if (aw < 1) fish(aw > 0 ? 50 - aw * 48 : 50 - sl * 6, aw > 0 ? 36 - Math.sin(aw * Math.PI) * 26 + aw * 26 : 36 - Math.sin(sl * Math.PI) * 4 + f, aw > 0 ? -aw * 5 : Math.PI / 2 + 0.3, aw > 0 ? -1 : 1); else { R.drop(g, 2, 62, -14, -30, b - 1.15, 2, '#bfe8f8'); R.drop(g, 4, 62, 12, -36, b - 1.15, 2, '#bfe8f8'); } if (hit && b < 0.5) for (let i = 0; i < 7; i++) R.rr(g, 40 + Math.cos(i) * (b * 30 + 3), 46 + Math.sin(i) * (b * 30 + 3), 1.5, 1.5, '#ffffff'); if (aw === 1) Cook228.mark(g, 20, 18, '…');
      },
    },
  },
  // ---------- 新的花樣 ----------
  SHOW: {
    tower: {
      star: 'lo', hi: 3.0, say: '碗一個一個往上拋，在頭上疊成一座塔，一個都沒有歪！', bad: '碗才疊到第五個，整座塔就倒了下來。',
      ev: (q) => [...Array.from({ length: q.bad ? 5 : 8 }, (_, i) => [0.5 + i * 0.38, 's', 'inn_plate', 0.5]), ...(q.bad ? [[2.5, 's', 'ex_platebreak', 1], [2.75, 's', 'clatter', 0.9]] : [[3.7, 's', 'st_ting', 0.9]])],
      draw(g, q, u, b) {
        const R = Duel239, D = Duel241, t = q.t; R.stove(g, q); D.pan(g, q); const C = ['#f4ecdc', '#8cb4dc', '#e8b0a0', '#a8d098'], bowl = (x, y, i) => { R.rr(g, x - 6, y, 12, 1.5, '#4c5468'); R.rr(g, x - 5.5, y, 11, 1, '#ffffff'); R.rr(g, x - 5, y + 1, 10, 1.5, C[i % 4]); R.rr(g, x - 4, y + 2.5, 8, 1, PX.shade(C[i % 4], -0.15)); R.rr(g, x - 2.5, y + 3.5, 5, 0.5, PX.shade(C[i % 4], -0.35)); R.rr(g, x - 4.5, y + 1, 1.5, 1.5, '#ffffff'); };
        const n = b >= 0 ? 5 : Math.min(8, Math.max(0, Math.floor((u - 0.5) / 0.38) + 1)), lean = b >= 0 ? R.sg(b, 0, 0.3) : Math.sin(u * 5) * 0.06 * n / 8, X = 46, Y = 30;
        if (b < 0.3) for (let i = 0; i < n; i++) bowl(29 + lean * i * i * (b >= 0 ? 1.2 : 0.3), 27.5 - i * 3.4, i); else for (let i = 0; i < 5; i++) { const z = R.sg(b, 0.3, 0.75), x = 29 + 4 + i * 8 * (i % 2 ? 1 : -0.7) * z, y = 27.5 - i * 3.4 + z * z * (34.5 + i * 3.4); if (z < 1) bowl(x, y, i); else for (let j = 0; j < 4; j++) R.rr(g, x - 6 + j * 3, 62 - (j % 2), 2.5, 1.5, j % 2 ? '#ffffff' : C[i % 4]); }
        const c = (u - 0.12) % 0.38 / 0.38, thr = b < 0 && u < 3.4 && u > 0.12; if (thr) { const z = c; bowl(43 - z * 14, 46 - Math.sin(z * Math.PI * 0.62) * (23 + n * 3.4) * 0.9, n); }
        const end = u > 3.6 && !q.bad; if (end) { D.gleam(g, 36, 27 - 7 * 3.4, 5 * (1 - R.sg(u, 3.7, 4.6)) + 1.5); }
        R.me(g, q, b >= 0 ? { l: [0, 8], r: [11, 8], eye: b < 0.35 ? 'wide' : 'x', mouth: '#7a2a24' } : { l: end ? [1, 9] : [3, 7], r: end ? [12, 9] : [12, 9 - (thr && c < 0.4 ? 2 : 0)], eye: end ? 'happy' : 'side', mouth: end ? '#7a2a24' : null });
      },
    },
    clones: {
      star: 'hi', hi: 2.9, say: '手腳快得分成了三個人，一個切、一個炒、一個調味！', bad: '想學人家分身，結果自己絆倒了自己。',
      ev: (q) => [[0.3, 's', 'x_spin', 0.6], ...(q.bad ? [[2.4, 's', 'st_flop', 1]] : [[1.0, 's', 'appear', 0.8], ...[1.4, 1.8, 2.2, 2.6, 3.0, 3.4].map((t) => [t, 's', t % 0.8 < 0.3 ? 'wok_toss' : 'st_woodfish', 0.4]), [4.1, 's', 'st_spark', 0.8]])],
      draw(g, q, u, b) {
        const R = Duel239, D = Duel241, L = R.bitsOf(q.r), sp = R.sg(u, 0.4, 1.1) * (1 - R.sg(u, 4.0, 4.3)), f = Math.floor(u * 16) % 2, ghost = (p, a) => { g.save(); try { g.globalAlpha = a; Duel239.who(g, q.id, q.look, Object.assign({ y: 65, t: q.t, air: 1 }, p)); } finally { g.restore(); } };
        R.stove(g, q); D.pan(g, q, b < 0 && sp > 0.8 ? Math.abs(Math.sin(u * 9)) * 6 : 0);
        if (b >= 0) { const d = R.sg(b, 0.05, 0.35); R.me(g, q, { x: 17 + d * 6, y: 65 + d * 7, spin: 90 * d, l: [1, 8], r: [11, 8], eye: d < 1 ? 'wide' : 'x' }); if (d === 1) R.stars(g, 46, 50, q.t); return; }
        if (q.bad) { ghost({ x: 17 + Math.sin(u * 20) * 4, l: [1, 11], r: [11, 11] }, 0.5); R.me(g, q, { x: 17 + Math.sin(u * 14) * 2, walk: 1 + f, l: f ? [0, 9] : [2, 11], r: f ? [11, 11] : [12, 9], eye: 'shut' }); return; }
        if (sp > 0) {
          if (sp < 1) for (let i = 1; i < 4; i++) { ghost({ x: 17 + 71 * sp * i / 4 }, 0.25); }
          // 右邊那一個面對著鍋子翻炒，上面那一個撒調味
          const rx = 17 + 71 * sp; R.who(g, q.id, q.look, { x: rx, y: 65, t: q.t, flip: 1, m: f ? 'act' : 'idle', l: [2, 11], r: [12, 9 - f], eye: 'happy' }); const ty = 65 - 34 * sp; g.globalAlpha = 1;
          R.who(g, q.id, q.look, { x: 17 + 34 * sp, y: ty - 4 + Math.sin(u * 5) * 1, t: q.t, air: 1, l: [1, 13], r: [10, 14], eye: 'shut' }); R.cloudlet(g, 63 - 34 * (1 - sp), ty - 3, 5 * sp, 0.85, ['#ffffff', '#e8f0f8', '#b8ccdc']);
          if (sp === 1) { for (let i = 0; i < 10; i++) { const z = (u * 1.5 + i / 10) % 1; R.rr(g, 58 + (i * 7) % 12, 34 + z * 6 - 2, 1, 1.5, '#ffffff'); } for (let i = 0; i < 6; i++) { const z = (u * 1.3 + i / 6) % 1; R.bit(g, L[i % L.length], 76 - z * 22, D.rim(q) - 2 - Math.sin(z * Math.PI) * 9, Math.floor(z * 6 + i)); } }
        }
        R.me(g, q, sp > 0 ? { l: [2, 12], r: [12, 9 - f * 2], eye: '', held: () => D.knife(g, 42, 40 - f * 4, -0.25 - f * 0.25) } : { x: 17, m: u > 4.3 ? 'act' : 'idle', l: u > 4.3 ? [1, 9] : [5, 10], r: u > 4.3 ? [12, 9] : [8, 10], eye: u > 4.3 ? 'happy' : 'shut', mouth: u > 4.3 ? '#7a2a24' : null });
      },
    },
    sword: {
      star: 'hi', cats: '炒菜 飯麵 湯羹 蒸燉 燒烤 悶', board: 1, hi: 2.7, say: '一道劍光繞著案板轉了三圈，蘿蔔自己分成了一片一片！', bad: '劍光轉了三圈，把自己頭上的頭髮削掉了一撮。',
      ev: (q) => [[0.5, 's', 'x_formation', 0.6], ...[1.3, 1.8, 2.3].map((t) => [t, 's', 'x_spin', 0.5]), ...(q.bad ? [[2.5, 's', 'st_slice', 0.9]] : [[2.8, 's', 'st_slice', 0.8], [3.0, 's', 'st_slice', 0.8], [3.2, 's', 'st_slice', 0.8], [3.7, 's', 'in_spar', 0.9]])],
      draw(g, q, u, b) {
        const R = Duel239, D = Duel241, t = q.t, up = R.eo(R.sg(u, 0.4, 1.1)), spin = R.sg(u, 1.1, 2.6), cut = q.bad ? 0 : R.sg(u, 2.7, 3.4), fan = q.bad ? 0 : R.eo(R.sg(u, 3.5, 3.9)); R.stove(g, q); R.board(g);
        const sw = (x, y, a) => D.turn(g, '飛劍', x, y, a, 26, (p, v) => { const w = Math.abs(v); if (p < -12) return p > -22 && w < 1.6 ? (Math.floor(p) % 3 ? '#8c5a34' : '#e8c068') : null; if (p < -9) return w < 5 ? (w < 1.5 ? '#fff0b0' : '#d09a30') : null; if (p > 24 || w > 2.6 - Math.max(0, p - 18) * 0.42) return null; return w < 0.6 ? '#ffffff' : v < 0 ? '#d8ecf8' : '#8cb4d0'; }, '#28405c');
        if (fan > 0 && b < 0) for (let i = 0; i < 9; i++) { const a = Math.PI * (1.12 - i / 8 * 1.24) , r = 15 * fan; R.disc(g, 63 + Math.cos(a) * r, 40 - Math.sin(a) * r * 0.8, 3.6, '#b8ac98'); R.disc(g, 63 + Math.cos(a) * r, 40 - Math.sin(a) * r * 0.8, 3.1, '#fdfaf2'); R.disc(g, 63 + Math.cos(a) * r, 40 - Math.sin(a) * r * 0.8, 1, '#e8e0d0'); }
        else { D.radish(g, 62, 40.5, 0, 0, 0); if (cut > 0) for (let i = 1; i < 8; i++) if (cut > i / 8) R.rr(g, 52 + i * 2.6, 35.5, 0.5, 9, '#8c8070'); }
        let x = 46, y = 40, a = -Math.PI / 2; if (spin > 0) { const n = spin * Math.PI * 6; x = 63 + Math.cos(n + Math.PI) * 24; y = 30 + Math.sin(n + Math.PI) * 12; a = n - Math.PI / 2; } else { x = 44; y = 42 - up * 16; }
        if (b >= 0) { const z = R.sg(b, 0, 0.25); x = 70 - z * 62; y = 31; a = Math.PI; if (z < 1) sw(x, y, a); R.me(g, q, { l: [1, 9], r: b > 0.5 ? [7, 6] : [11, 9], eye: b > 0.5 ? 'wide' : 'shut', over: (cell, X, Y) => { if (b > 0.15) { R.rr(g, X + 7, Y + 1, 10, 4, q.look.skin || '#f6d3b3'); R.rr(g, X + 8, Y + 1, 5, 1, '#ffffff'); } } }); for (let i = 0; i < 9; i++) { const k = R.sg(b, 0.12, 1.6); if (k > 0 && k < 1) R.rr(g, 24 + i * 2 + Math.sin(b * 5 + i) * 5, 27 + k * 36 + (i % 3) * 2 - R.hop(b, 0.12, 0.6) * 8, 1, 3, q.look.hair || '#2c2430'); } return; }
        if (cut > 0) { const z = cut * 6 % 1; x = 40 + (Math.floor(cut * 6) % 2 ? 1 - z : z) * 46; y = 36; a = Math.floor(cut * 6) % 2 ? Math.PI : 0; } if (fan > 0) { x = 40; y = 34 - fan * 12; a = -Math.PI / 2; }
        R.me(g, q, { m: cut > 0 && fan === 0 ? 'act' : 'idle', l: [4, 12], r: cut > 0 ? [12, 9] : [9, 9], eye: fan > 0 ? 'happy' : 'shut', over: (cell, X, Y) => { if (u < 3.5) { R.rr(g, X + (cut > 0 ? 25 : 19), Y + 15, 1, 3, q.look.skin || '#f6d3b3'); R.rr(g, X + (cut > 0 ? 26.5 : 20.5), Y + 15, 1, 3, q.look.skin || '#f6d3b3'); } } });
        for (let i = 3; i > 0 && spin > 0 && spin < 1; i--) { const n = (spin - i * 0.018) * Math.PI * 6; g.globalAlpha = 0.34 - i * 0.08; sw(63 + Math.cos(n + Math.PI) * 24, 30 + Math.sin(n + Math.PI) * 12, n - Math.PI / 2); g.globalAlpha = 1; }
        sw(x, y, a); if (cut > 0 && cut < 1) { g.globalAlpha = 0.8; R.rr(g, 42, 36, 42, 0.5, '#ffffff'); R.rr(g, 48, 35.5, 30, 0.5, '#bfe8ff'); g.globalAlpha = 1; } if (fan > 0) D.gleam(g, 40, 10 + 12 - fan * 6, 4 * (1 - R.sg(u, 3.8, 4.6)) + 1);
      },
    },
  },
  // ---------- 評審的反應 ----------
  // 魂魄：k 飄出來多少
  soul(g, look, x, y, k, t) { if (k <= 0) return; const R = Duel239; g.save(); try { g.globalAlpha = 0.72; R.who(g, null, look, { x: x - 12 + Math.sin(t * 2.4) * 2, y: y, k: 2, air: 1, t, eye: 'shut', tint: ['#dcecff', 0.72], l: [0, 9], r: [11, 9] }); g.globalAlpha = 0.6; for (let i = 0; i < 9; i++) R.rr(g, x - 6 + i * 0.5 + Math.sin(t * 5 + i) * 1.5, y - 2 + i * 1.6, 11 - i, 2, '#dcecff'); } finally { g.restore(); } },
  // 一盆花：k 垂下去多少
  flower(g, x, y, k) { const R = Duel239, r = (a, b, w, h, c) => R.rr(g, x + a, y + b, w, h, c); r(-9, -14, 18, 4, '#5c2818'); r(-8, -13, 16, 2, '#d07a50'); r(-7, -10, 14, 10, '#5c2818'); r(-6, -10, 12, 9, '#b05a38'); r(-6, -10, 3, 9, '#d08058'); r(3, -10, 3, 9, '#844028'); for (const [s, h] of [[0, 24], [-1, 17], [1, 18]]) { let X = s * 3, Y = -14, a = -Math.PI / 2 + s * 0.35; for (let i = 0; i < h; i++) { a += (s || 1) * k * 0.13 * (i > h * 0.4 ? 1 : 0.15); X += Math.cos(a); Y += Math.sin(a); r(X, Y, 1.5, 1.5, k > 0.5 ? '#7c8c40' : '#3c8c38'); } for (let i = 0; i < 6; i++) { const b = i / 6 * Math.PI * 2; R.disc(g, x + X + Math.cos(b) * 3, y + Y + Math.sin(b) * 3, 2, k > 0.5 ? '#b88c84' : i % 2 ? '#f0607c' : '#ff94a8'); } R.disc(g, x + X, y + Y, 1.6, k > 0.5 ? '#a08040' : '#ffe070'); } },
  REACT: {
    stamp: { c: 'r3', act: '{J}拿出一方大印，「砰」的一聲蓋在盤子旁邊。', say: '這一道，過！', snd: [[0.35, 'prop_cloth', 0.6], [0.95, 'in_slam', 1]], at: [[0.95, (S) => { S.shake = 4; }]],
      draw: (g, S, q, u) => { const R = Duel239, s = -Duel241.side(q), up = R.sg(u, 0.2, 0.7), dn = R.sg(u, 0.85, 0.95), off = R.eo(R.sg(u, 1.5, 1.9)), x = 114 + s * 42, y = 94 - up * 44 + dn * 44 - off * 30, h = dn === 1 ? R.hop(u, 0.95, 1.15) * 6 : 0; return { main: { r: [9, 13], l: off > 0 ? [0, 9] : dn === 1 ? [0, 13] : [0, 13 - Math.round(up * 5)], eye: off > 0 ? 'happy' : dn === 1 ? 'shut' : '', mouth: off > 0 ? '#7a2a24' : null }, dish: { n: 0.72, y: -h }, by: -h, chef: u > 1 ? { eye: 'happy', y: 97 - Math.abs(Math.sin(u * 9)) * 4 } : { eye: 'wide' }, side: () => ({ eye: u > 0.9 && u < 1.5 ? 'shut' : 'wide' }), front: (g) => { if (dn === 1) { const X = x - 10; R.rr(g, X, 92, 20, 9, '#d8402c'); R.rr(g, X + 1, 93, 18, 7, '#f4d8a8'); for (const [a, b, w, z] of [[3, 93, 5, 1], [3, 95, 5, 1], [3, 97, 5, 1], [3, 93, 1, 5], [7, 93, 1, 5], [5, 93, 1, 7], [12, 93, 1, 6], [12, 95, 3, 1], [10, 99, 6, 1]]) R.rr(g, X + a, b, w, z, '#d8402c'); } if (off < 1) { R.rr(g, x - 11, y - 10, 22, 11, '#4c1810'); R.rr(g, x - 10, y - 9, 20, 9, '#c05c40'); R.rr(g, x - 10, y - 9, 20, 2, '#f0a080'); R.rr(g, x - 10, y - 2, 20, 2, '#8c3424'); R.rr(g, x - 5, y - 20, 10, 11, '#4c1810'); R.rr(g, x - 4, y - 19, 8, 9, '#d8745a'); R.rr(g, x - 4, y - 19, 3, 9, '#f0a080'); } } }; } },
    hire: { c: 'r3', act: '{J}把袖子裡的銀兩全倒在桌上，要把廚子請回家。', say: '開個價吧，今天就跟我走。', snd: [[0.45, 'st_coins7', 1], [0.95, 'st_coins7', 0.8], [1.4, 'inn_coin', 0.8]],
      draw: (g, S, q, u) => { const R = Duel239, s = -Duel241.side(q), n = Math.min(9, Math.floor(R.sg(u, 0.4, 1.7) * 9 + 0.01)); return { main: { r: u < 1.7 ? [6, 12] : [9, 13], l: u < 1.7 ? [0, 11 + Math.floor(u * 8) % 2] : [-1, 10], eye: u > 1.7 ? 'happy' : 'star', mouth: u > 1.7 ? '#7a2a24' : null }, dish: { n: 0.6, x: -s * 14 }, chef: { eye: u > 1.2 ? 'star' : 'wide', l: [3, 8], r: [8, 8] }, side: () => ({ eye: 'wide' }), front: (g) => { for (let i = 0; i < n; i++) { const z = R.sg(u, 0.4 + i * 0.144, 0.62 + i * 0.144), k = i < 4 ? [i * 11, 0] : i < 7 ? [(i - 4) * 11 + 5.5, 6] : [(i - 7) * 11 + 11, 12], X = 114 + s * (24 + k[0]), Y = 98 - k[1]; R.ingot(g, X, Y - (1 - z) * 34, 1); } } }; } },
    smirk: { c: 'r2', act: '{J}板著一張臉，嘴角卻慢慢翹了起來。', say: '咳。……還可以。', snd: [[1.5, 'in_huff', 0.5]],
      draw: (g, S, q, u) => { const R = Duel239, k = R.sg(u, 0.5, 1.3), back = u > 1.55; return { main: { l: [3, 13], r: [8, 13], eye: back ? '' : k > 0.8 ? 'happy' : 'shut', blush: k > 0.5 ? 1 : 0, over: (cell, X, Y) => { const c = '#7a3a30'; if (!back && k > 0.3) { R.rr(g, X + 18, Y + 38, 12, 1, c); R.rr(g, X + 29, Y + 38 - Math.round(k * 3), 2, 2 + Math.round(k * 2), c); R.rr(g, X + 17, Y + 38 - Math.round(k * 2), 2, 2 + Math.round(k), c); } } }, dish: { n: 0.78 }, chef: { eye: back ? 'wide' : 'side' }, side: () => ({ eye: 'side', flip: !q.me }), front: (g) => { if (back && u < 2.5) R.sweat(g, 137, 40, S.t); } }; } },
    count: { c: 'r2', act: '{J}閉著眼睛，手指在桌上一樣一樣地數著調味。', say: '鹽，薑，還有……嗯，都放對了。', snd: [0.4, 0.8, 1.2, 1.6].map((t) => [t, 'prop_wood', 0.35]),
      draw: (g, S, q, u) => { const R = Duel239, s = -Duel241.side(q), n = Math.min(4, Math.floor((u) / 0.4)), C = ['#ffffff', '#f0c060', '#e05040', '#78b850']; return { main: { r: [9, 13], l: [1, u % 0.4 < 0.15 && u < 2 ? 13 : 12], eye: 'shut', dy: u % 0.4 < 0.15 && u < 2 ? 1 : 0, mouth: R.chewing(u) }, dish: { n: 0.78 }, chef: { eye: 'side' }, side: () => ({ eye: 'side' }), front: (g) => { for (let i = 0; i < n; i++) { const x = 114 + s * (30 + i * 11), y = 98 - R.hop(u, 0.4 + i * 0.4, 0.62 + i * 0.4) * 5; R.rr(g, x - 5, y, 10, 2, '#3c4660'); R.rr(g, x - 4, y, 8, 1, '#eef2f8'); for (const [w, h] of [[7, 1], [5, 2], [3, 3]]) R.rr(g, x - w / 2, y - h, w, 1, h > 2 ? PX.shade(C[i], 0.3) : h > 1 ? C[i] : PX.shade(C[i], -0.15)); } if (u > 1.9 && u < 2.8) Cook228.mark(g, 138, 24, 'v'); } }; } },
    dinner: { c: 'r1', if: (S, q) => !q.way.sip, act: '{J}一邊嚼，一邊想著晚飯要吃什麼。', say: '嗯？你問我味道？……忘了。', snd: [[0.6, 'x_whistle', 0.3]],
      draw: (g, S, q, u) => { const R = Duel239, k = R.eo(R.sg(u, 0.3, 0.7)), go = R.sg(u, 1.35, 1.5); return { main: { eye: go < 1 ? 'side' : 'wide', mouth: go < 1 ? R.chewing(u * 0.7) : null, l: [4, 11], r: [9, 13], dy: 2 }, dish: { n: 0.86, cold: 1 }, chef: { eye: 'side', m: u > 1.5 ? 'wind' : 'idle' }, side: () => ({ eye: 'side' }), front: (g) => { if (go >= 1) return; const X = 158, Y = 30, c = (x, y, r) => { R.disc(g, x, y, r + 1, '#6c5c50'); R.disc(g, x, y, r, '#fffdf6'); }; if (k > 0.2) c(139, 48, 1.6); if (k > 0.5) c(144, 42, 2.6); if (k > 0.8) { R.disc(g, X, Y, 17, '#6c5c50'); R.disc(g, X + 12, Y + 2, 12, '#6c5c50'); R.disc(g, X - 12, Y + 3, 11, '#6c5c50'); R.disc(g, X, Y, 16, '#fffdf6'); R.disc(g, X + 12, Y + 2, 11, '#fffdf6'); R.disc(g, X - 12, Y + 3, 10, '#fffdf6'); for (const [a, b] of [[-9, 9], [9, 9], [0, 1]]) { g.save(); try { g.translate(X + a, Y + b); g.scale(0.6, 0.6); Duel241.bun(g, 0, 0, 0); } finally { g.restore(); } } } } }; } },
    flip: { c: 'r1', if: (S, q) => !q.way.sip, act: '{J}把菜翻過來又翻過去，看了半天才夾起一小塊。', say: '吃得下去。就是明天想不起來。', snd: [[0.3, 'inn_plate', 0.5], [0.8, 'inn_plate', 0.5], [1.3, 'inn_plate', 0.5]],
      draw: (g, S, q, u) => { const R = Duel239, c = Math.floor(u / 0.5), on = u < 1.7, x = 114 + (c % 2 ? 9 : -5), lift = on ? Math.sin((u % 0.5) / 0.5 * Math.PI) * 12 : 0; return { main: { l: [2, 13], r: [9, 13], eye: on ? '' : 'side', mouth: on ? null : R.chewing(u) }, dish: { n: 0.9 }, chef: { eye: on ? 'wide' : 'shut' }, side: () => ({ eye: 'side' }), front: (g) => { if (on) for (let i = 0; i < 3; i++) R.morsel(g, q, x + (i - 1) * 7, 88 - lift - (i % 2) * 2, c + i); if (on) for (const o of [0, 4]) { R.thin(g, x, 89 - lift + o, x + 26, 80 - lift * 0.5 + o, '#4c2210', 1); R.thin(g, x, 88 - lift + o, x + 26, 79 - lift * 0.5 + o, '#b05a30', 1); } } }; } },
    pot: { c: 'r0', act: '{J}趁大家不注意，把盤子裡的菜倒進花盆，花馬上垂了下去。', say: '我吃完了。真的。', snd: [[0.4, 'inn_spill', 0.6], [1.35, 'st_sad', 0.5]],
      draw: (g, S, q, u) => { const R = Duel239, s = -Duel241.side(q), k = R.sg(u, 1.2, 2.0), pour = u > 0.35 && u < 1.0, L = R.bitsOf(q.r), X = 114 + s * 50; return { main: { r: u < 1.1 ? [pour ? 12 : 9, pour ? 11 : 13] : [9, 13], l: [2, 13], dx: pour ? s * 4 : 0, eye: u < 1.1 ? 'side' : u < 1.9 ? '' : 'happy', flip: u < 1.1 ? s < 0 : !q.me }, dish: { n: u > 0.9 ? 0 : 1 - R.sg(u, 0.4, 0.9), x: pour ? s * 22 : 0, y: pour ? -16 : 0, cold: 1 }, chef: { eye: u > 1.1 ? 'wide' : 'shut' }, side: () => ({ eye: 'wide' }), front: (g) => { Duel250.flower(g, X, 101, R.eo(k)); if (pour) for (let i = 0; i < 8; i++) { const z = R.sg(u, 0.38 + i * 0.05, 0.62 + i * 0.05); if (z > 0 && z < 1) { R.hi = 1; try { R.bit(g, L[i % L.length], X - s * (1 - z) * 20, 76 + z * z * 12, i); } finally { R.hi = 0; } } } if (u > 2.1) R.sweat(g, 137, 40, S.t); } }; } },
    soul: { c: 'r0', act: '{J}嘴裡飄出一縷白煙，越飄越像本人。', say: '等等……先別走……我還沒交代完……', snd: [[0.3, 'st_ghostfar', 0.6], [2.4, 'x_grab', 0.7]],
      draw: (g, S, q, u) => { const R = Duel239, k = R.sg(u, 0.3, 1.5), back = R.sg(u, 2.4, 3.0), h = k * 32 * (1 - back); return { dark: 0.22 * k * (1 - back), main: { eye: back > 0 ? 'wide' : 'shut', mouth: '#4a2030', l: back > 0 ? [3, 8] : [2, 13], r: back > 0 ? [8, 8] : [9, 13], dy: 3, skin: back === 1 ? null : '#dcd8d8' }, dish: { n: 0.92 }, chef: { eye: 'wide', l: [3, 8], r: [8, 8] }, side: () => ({ eye: 'wide' }), front: (g) => { if (back < 1) Duel250.soul(g, S.J.look, 118, 66 - h, k, S.t); } }; } },
    // ----- 手藝不足的那一道 -----
    shell: { c: 'b', if: (S, q) => !q.way.sip, act: '{J}從嘴裡拿出一片蛋殼，擺在盤子旁邊。', say: '這個……也是要吃的嗎？', snd: [[0.1, 'st_floorboom', 0.3], [0.9, 'prop_wood', 0.5], [1.9, 'prop_wood', 0.5]],
      draw: (g, S, q, u) => { const R = Duel239, s = Duel241.side(q), k = R.eo(R.sg(u, 0.45, 0.95)), two = R.eo(R.sg(u, 1.5, 1.95)), sh = (x, y) => { R.hi = 1; g.save(); try { g.translate(x, y); g.scale(2, 2); Duel250.shell(g, 0, 0, 1); } finally { g.restore(); R.hi = 0; } }, X = 114 - s * 34; return { main: { eye: u < 0.4 ? 'cross' : 'side', mouth: u < 0.5 || (u > 1.3 && u < 1.6) ? '#5a3040' : null, r: [9, 13], l: k < 1 || (u > 1.4 && two < 1) ? [3, 10] : [1, 13] }, dish: { n: 0.92 }, chef: { eye: 'wide', l: [3, 8], r: [8, 8] }, side: () => ({ eye: 'wide' }), front: (g) => { if (u > 0.4) sh(114 + (X - 114) * k, 68 + 26 * k - Math.sin(k * Math.PI) * 10); if (u > 1.45) sh(114 + (X - s * 15 - 114) * two, 68 + 27 * two - Math.sin(two * Math.PI) * 10); } }; } },
    bounce: { c: 'b', if: (S, q) => !q.way.sip, act: '{J}拿筷子往盤子裡一戳，筷子彈了回來，差點戳到自己。', say: '這是菜，還是鞋底？', snd: [[0.35, 'st_string', 0.9], [1.15, 'st_string', 0.9], [1.9, 'prop_wood', 0.8]], at: [[0.38, (S) => { S.shake = 2; }], [1.18, (S) => { S.shake = 2; }]],
      draw: (g, S, q, u) => { const R = Duel239, c = u < 1.7 ? u % 0.8 : 9, dn = R.sg(c, 0.1, 0.35), up = R.sg(c, 0.35, 0.45), y = 72 + dn * 16 - up * 34, end = u > 1.9; return { main: { l: [2, 13], r: up > 0 && !end ? [10, 8] : end ? [9, 13] : [9, 13 - Math.round((1 - dn) * 3)], eye: up > 0 && !end ? 'wide' : end ? 'shut' : '', dy: up > 0 && !end ? -2 : 0, held: end ? null : R.sticks(g, 4, 116, y) }, dish: { n: 0.95, y: dn > 0.9 && up < 0.6 && !end ? 1 : 0 }, chef: { eye: 'shut', m: 'wind', l: [2, 13], r: [9, 13] }, side: () => ({ eye: 'wide' }), front: (g) => { if (up > 0 && up < 1 && !end) for (let i = 0; i < 5; i++) { const a = -0.3 - i * 0.62; R.thin(g, 116 + Math.cos(a) * 8, 88 + Math.sin(a) * 6, 116 + Math.cos(a) * 15, 88 + Math.sin(a) * 12, '#fff0a0', 1); } if (end) R.pair(g, q.me ? 66 : 141, 98); } }; } },
    nose: { c: 'b', act: '{J}捏著鼻子，用一根手指頭把盤子推遠了三寸。', say: '先放那裡，讓它透透氣。', snd: [[0.2, 'st_sniff', 0.7], [1.0, 'inn_plate', 0.5], [1.5, 'inn_plate', 0.5], [2.0, 'inn_plate', 0.5]],
      draw: (g, S, q, u) => { const R = Duel239, s = Duel241.side(q), n = R.eo(R.sg(u, 1.0, 1.25)) + R.eo(R.sg(u, 1.5, 1.75)) + R.eo(R.sg(u, 2.0, 2.25)), x = -s * n * 9; return { main: { l: [5, 9], r: u > 0.9 ? [10, 13] : [9, 13], eye: 'shut', dx: s * 4, m: 'wind', skin: u > 0.6 ? '#dce0b8' : null, over: (cell) => cell(5, 8, S.J.look.skin || '#f6d3b3', 2, 1) }, dish: { n: 0.95, x, cold: 1 }, chef: { eye: 'side', m: 'wind' }, side: () => ({ eye: 'shut', l: [4, 9], r: [8, 12] }), front: (g) => { for (let i = 0; i < 5; i++) { const z = (u * 0.5 + i / 5) % 1; for (let j = 0; j < 7; j++) R.rr(g, 96 + x + i * 9 + Math.sin(z * 9 + j * 0.9) * 2, 84 - z * 26 - j * 1.6, 2, 2, i % 2 ? '#a8b060' : '#8c9450'); } } }; } },
    front: { c: 'b', act: '{J}把盤子轉了兩圈，還是看不出哪一邊是正面。', say: '你先告訴我，這是什麼？', snd: [[0.3, 'inn_plate', 0.5], [0.9, 'inn_plate', 0.5], [1.5, 'inn_plate', 0.5]],
      draw: (g, S, q, u) => { const a = Math.min(u, 1.8) * 4.2, w = Math.cos(a), R = Duel239; return { main: { l: [4, 13], r: [8, 13], eye: u < 1.8 ? (w > 0 ? '' : 'side') : 'wide', dx: u < 1.8 ? Math.round(Math.sin(a) * 4) : 0, dy: u > 1.8 ? 0 : 3 }, dish: { n: 0.95, x: u < 1.8 ? Math.sin(a) * 7 : 0, y: u < 1.8 ? Math.cos(a * 2) * 1.5 : 0 }, chef: { eye: 'side', l: [5, 9], r: [8, 9] }, side: () => ({ eye: 'side', dx: 0 }), front: (g) => { if (u > 1.0) Cook228.mark(g, 140, 20, '?'); if (u > 1.7) Cook228.mark(g, 82, 26, '?'); if (u < 1.8) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const b = a + s * 0.5 + i * 0.16 + (s > 0 ? Math.PI : 0); R.rr(g, 114 + Math.cos(b) * 36, 96 + Math.sin(b) * 8, 3, 1, '#ffffff'); } } }; } },
    twig: { c: 'b', if: (S, q) => q.way.sip, act: '{J}喝了一口，從嘴裡撈出一小截柴火。', say: '這是料，還是柴？', snd: [[0.1, 'bs_gulp', 0.6], [0.6, 'st_toothpull', 0.7], [1.5, 'prop_wood', 0.8]],
      draw: (g, S, q, u) => { const R = Duel239, s = Duel241.side(q), k = R.eo(R.sg(u, 0.5, 1.0)), d = R.eo(R.sg(u, 1.2, 1.5)), x = 114 - s * (k * 10 + d * 34), y = 66 - k * 6 + d * 36; return { main: { eye: u < 0.5 ? 'cross' : d === 1 ? 'shut' : 'wide', mouth: k < 1 ? '#5a3040' : null, r: [9, 13], l: d === 1 ? [2, 13] : [1, 10 + Math.round(d * 3)] }, dish: { n: 0.9 }, chef: { eye: 'shut', m: 'wind', l: [2, 13], r: [9, 13] }, side: () => ({ eye: 'wide' }), front: (g) => { if (u < 0.5) return; const c = 0.35 - d * 0.35, X = Math.cos(c) * 11, Y = Math.sin(c) * 11; R.thin(g, x - X, y - Y + 2, x + X, y + Y + 2, '#3c2010', 2); R.thin(g, x - X, y - Y, x + X, y + Y, '#8c5c34', 2); R.thin(g, x - X * 0.2, y - Y * 0.2, x + X * 0.2, y - 6, '#744828', 1); R.rr(g, x + X - 2, y + Y - 1, 3, 4, '#241814'); R.rr(g, x + X - 1, y + Y, 1, 1, '#ff8a3c'); if (d < 1) R.drop(g, x, y + 3, 0, 4, (u * 1.4) % 0.5, 2, q.fc); } }; } },
  },
  PRE: {
    still: { act: '{J}嚼到一半，整個人停住了，連眼睛都忘了眨。', snd: [[0.05, 'st_ting', 0.6]], draw: (g, S, q, u) => { const R = Duel239, k = R.sg(u, 0.02, 0.2); return { dark: 0.42 * k, main: { eye: 'wide', mouth: '#7a3a30', l: [2, 13], r: [9, 10], held: q.way.sip ? null : R.sticks(g, 4, 120, 60) }, dish: { n: 0.85, cold: 1 }, chef: { eye: 'wide', l: [3, 8], r: [8, 8] }, rival: { eye: 'side' }, side: () => ({ eye: 'wide' }), front: (g) => { for (let i = 0; i < 3; i++) { const z = R.sg(u, i * 0.12, 1.25 + i * 0.1), x = 70 + i * 44 + Math.sin(z * 5 + i) * 9, y = 18 + i * 9 + z * 30; R.leaf(g, x, y, ['.aa.', 'aaab', '.abb', '..b.'], ['#ffd0dc', '#f090a8']); } } }; } },
  },
  TOWN: { bad: ['這個人真的進過灶房嗎？', '我家三歲的孩子都比較會。', '快去提一桶水來！', '那一盤到底是要給誰吃啊？', '別急，慢慢來……算了，還是別做了。', '老天保佑評審。'] },
};
Object.assign(Duel241.SHOW, Duel250.SHOW, Object.fromEntries(Object.entries(Duel250.POOR).map(([k, v]) => ['p_' + k, Object.assign(v, { poor: 1, bad: v.say })])));
Object.assign(Duel239.REACT, Duel250.REACT); Object.assign(Duel239.PRE, Duel250.PRE); Duel239.TOWN.bad.push(...Duel250.TOWN.bad);
if (typeof window !== 'undefined') window.Duel250 = Duel250;

// ===== [v250cook] 研發和製藥：失敗、成功的反應再多一批 =====
// 用途：接在 ui-07.js 的 Cook228 後面（作者 2027-01-02「研發的成功跟失敗反應繼續新增」）。失敗多 31 段、成功多 18 段，以前沒有上場過的夥伴都有一段
//  ・寫法跟 Cook228.GAG、CHEER 一樣：u 是從橋段開始算的秒數，cond 是誰在店裡才會抽到，near 是只差一點點的那幾段
//  ・Cook250 前面是這一批共用的小東西（酒罈、琴、鏡子、沙漏……），後面併進 Cook228
const Cook250 = {
  here: (id) => () => Cook228.here(id),
  // 端著碗喝：id 誰、x 站哪裡、c 碗裡的顏色
  sip(g, S, id, x, c, o) { Cook228.who(g, S, id, Object.assign({ x, flip: id !== S.who, l: [6, 11], r: [9, 9], shut: 1, held: (cell, a, b, q, AX, AY) => Cook228.bowl(q, AX + 15, AY + 19, c, 0) }, o)); },
  // 斜斜的一根（從一頭到另一頭）
  rod(g, x0, y0, x1, y1, c, w = 2) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) Cook228.rr(g, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, w, c); },
  flame(g, x, y, h, t, c = '#4aa8f0') { for (const [k, q] of [[1, PX.shade(c, -0.3)], [0.7, c], [0.35, '#e0f8ff']]) for (let j = 0; j < h * k; j++) { const w = Math.max(1, (1 - j / (h * k)) * 3.4 * k); Cook228.rr(g, x - w + Math.sin(j * 0.8 + t * 9) * (j / h) * 2, y - j, w * 2, 1, q); } },
  // 一只木桶（桶口看得到水）
  tub(g, x, y) { const r = (a, b, w, h, c) => Cook228.rr(g, x + a, y + b, w, h, c); r(-11, 0, 23, 1, 'rgba(0,0,0,0.35)'); r(-10, -12, 20, 12, '#4e3420'); r(-9, -12, 18, 11, '#8a6038'); for (const a of [-9, -4, 2, 7]) r(a, -12, 1, 11, '#a87a4c'); r(-10, -9, 20, 1, '#5a5e68'); r(-10, -3, 20, 1, '#5a5e68'); r(-10, -14, 20, 3, '#4e3420'); r(-9, -14, 18, 2, '#3f86b0'); r(-9, -14, 18, 1, '#9ad4ec'); },
  // 橫抱的琴：cut 斷了幾根弦
  zither(g, x, y, cut, t) { const r = (a, b, w, h, c) => Cook228.rr(g, x + a, y + b, w, h, c); r(-16, -5, 32, 11, '#2c1810'); r(-15, -4, 30, 9, '#8a5230'); r(-15, -4, 30, 1, '#b8784a'); r(-15, 4, 30, 1, '#5c3420'); r(-12, -3, 2, 7, '#3c2416'); r(11, -3, 2, 7, '#3c2416'); for (let i = 0; i < 4; i++) { if (i < cut) { for (let q = 0; q < 6; q++) { r(-10 - q * 0.6 + Math.sin(q + t * 3 + i) * 1.4, -4 - q * 1.3 - i, 1, 1, '#f4ecd0'); r(11 + q * 0.6 + Math.sin(q + t * 3 + i * 2) * 1.4, -4 - q * 1.3 - i, 1, 1, '#f4ecd0'); } } else r(-10, -3 + i * 2, 21, 1, i % 2 ? '#c8a878' : '#d8bc8c'); } },
  // 圓鏡：in 畫鏡子裡面
  mirror(g, x, y, R, inn) { BGX.disc(g, x, y, R + 2, '#5c3a18'); BGX.disc(g, x, y, R + 1, '#d8a848'); BGX.disc(g, x, y, R, '#bfe0ec'); if (inn) { g.save(); try { g.beginPath(); g.arc(x, y, R, 0, 7); g.clip(); inn(g); } finally { g.restore(); } } Cook228.rr(g, x - R + 2, y - R + 3, 1, 4, '#ffffff'); Cook228.rr(g, x - R + 3, y - R + 2, 3, 1, '#ffffff'); },
  // 字串畫的小東西，放大幾倍不一定是整數也不會有縫
  art(g, x, y, rows, pal, k, flip) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = pal[row[flip ? row.length - 1 - i : i]], X = Math.round(x + i * k), Y = Math.round(y + j * k); if (c) Cook228.rr(g, X, Y, Math.round(x + (i + 1) * k) - X, Math.round(y + (j + 1) * k) - Y, c); } }); },
  fish(g, x, y, s, k, c) { Cook250.art(g, x, y, ['...bbbb....b', '.bbbbbbb..bb', 'bebbbbbbbbb.', 'bbbwwwwbbbb.', '.wwwwww..bbb', '...ww......b'], { b: c, w: '#f0f4f0', e: '#141820' }, k, s > 0); },
  // 沙漏：a 轉幾度
  glass(g, x, y, a, k) { g.save(); try { g.translate(Math.round(x), Math.round(y)); g.rotate(a * Math.PI / 180); const r = (p, q, w, h, c) => Cook228.rr(g, p, q, w, h, c); r(-6, -10, 12, 2, '#c8963c'); r(-6, 8, 12, 2, '#c8963c'); r(-6, -10, 12, 1, '#f0cc70'); for (let j = -8; j < 8; j++) { const w = Math.max(1, Math.round(Math.abs(j + 0.5) * 0.55 + 0.6)); r(-w, j, w * 2, 1, 'rgba(216,240,248,0.75)'); } const s = 1 - k; for (let j = 0; j < 7; j++) { const w = Math.round((7 - j) * 0.55); if (j < 6 * s + 0.5) r(-w, -7 + 6 - j, w * 2, 1, '#f0c050'); if (j < 6 * k) r(-Math.round(4 - j * 0.5), 7 - j, Math.round(4 - j * 0.5) * 2, 1, '#f0c050'); } } finally { g.restore(); } },
  // 酒罈
  wine(g, x, y) { const r = (a, b, w, h, c) => Cook228.rr(g, x + a, y + b, w, h, c); r(-8, -13, 16, 13, '#2c140c'); r(-7, -12, 14, 11, '#a04a2c'); r(-7, -12, 3, 11, '#c86a44'); r(5, -11, 2, 10, '#74301c'); r(-4, -16, 8, 4, '#2c140c'); r(-3, -16, 6, 3, '#c83828'); r(-3, -16, 6, 1, '#f06048'); r(-3, -9, 7, 6, '#f0d8a0'); r(-1, -8, 3, 1, '#6a3018'); r(0, -8, 1, 4, '#6a3018'); r(-2, -6, 5, 1, '#6a3018'); },
  // 往前伸的那隻手大概在畫面哪裡（面向左邊的人）
  hand: (x, hx, hy) => [x + 22 - hx * 2, 29 + hy * 2],
  lace(g, x, y, u, c, n = 26, a = 4) { for (let i = 0; i < n; i++) { const q = i / n; Cook228.rr(g, x - i * 1.5, y + Math.sin(i * 0.42 - u * 7) * a * (0.3 + q), 2, 3, i % 7 < 3 ? PX.shade(c, 0.25) : c); } },
  passer(g, S, i, t, x, y, z, flip) { const im = Cook228.passer(S, i, t), w = im.width * z; Cook228.rr(g, x + 2, y - 1, w - 4, 1, 'rgba(0,0,0,0.35)'); g.save(); try { if (flip) { g.translate(x * 2 + w, 0); g.scale(-1, 1); } g.drawImage(im, 0, 0, im.width, im.height, Math.round(x), Math.round(y - im.height * z), w, im.height * z); } finally { g.restore(); } },

  GAG: {
    dim: { d: 2.4, cond: () => Cook228.here('yaoguang'), line: () => '瑤光嚐了一口，身上的星光一下子全暗了。', snd: [[0.6, 'ex_eat', 0.7], [1.15, 'st_fireout', 0.6], [1.5, 'x_rumble', 0.4]],
      back(g, S, u) { const on = u < 1.15 ? 0.5 : u < 1.7 && Math.floor(u * 15) % 2 ? 0.3 : 0; if (on && u > 0.45) BGX.glow(g, 92, 42, 24, '#c8d8ff', on); },
      draw(g, S, u, C) {
        const off = u > 1.7; C.me(g, S, u < 1.3 ? {} : C.SHOCK); C.stove(g, S); C.plate(g, 63, 44, u > 0.8 ? 2 : 3);
        if (u < 0.45) C.who(g, S, 'yaoguang', C.come(u, 80)); else if (u < 1.1) C.munch(g, S, 'yaoguang', 80, u); else C.who(g, S, 'yaoguang', { x: 80, flip: true, l: [2, 13], r: [10, 13], tint: off ? ['#20243c', 0.5] : null, shut: off });
        for (let i = 0; i < 6; i++) { const k = C.sg(u, 1.5 + i * 0.07, 2.0 + i * 0.07), x = 79 + (i * 11) % 31, y = 26 + (i * 17) % 22; C.star(g, x, y + (67 - y) * k * k, k >= 1 ? '#6a6a7c' : Math.floor(u * 4 + i) % 3 ? '#fff0b0' : '#ffffff', k >= 1 || i % 2 ? 1 : 2); }
      } },
    halberd: { d: 2.2, cond: () => Cook228.here('lubu'), line: () => '呂布一戟把那盤菜挑出了窗外。', snd: [[0.7, 'st_skyrip', 0.8], [1.35, 'ex_platebreak', 0.5]], at: [[0.72, (S) => { S.shake = 3; }]],
      draw(g, S, u, C) {
        const K = Cook250, hit = u > 0.72 && u < 1.2, k = C.sg(u, 0.74, 1.3), x = u < 0.5 ? C.come(u, 84).x : 84; C.me(g, S, u < 0.74 ? {} : Object.assign({ y: u < 1 ? 63 : 65, flip: u > 1.35 }, C.SHOCK)); C.stove(g, S);
        if (k < 1) { g.save(); try { const z = 1 - k * 0.45; g.translate(63 - 47 * k, 42 - 26 * k - Math.sin(k * Math.PI) * 15); g.rotate(-k * 9); g.scale(z, z); C.plate(g, 0, 2); } finally { g.restore(); } } else if (u < 1.5) for (let i = 0; i < 4; i++) C.rr(g, 9 + i * 4, 13 + (i * 5) % 7, 2, 1, '#ffffff');
        const A = hit ? [x + 25, 57, 64, 35] : [x - 2, 66, x - 2, 10]; C.who(g, S, 'lubu', Object.assign(u < 0.5 ? C.come(u, 84) : { x, flip: true }, hit ? { m: 'act', r: [12, 9], l: [5, 12] } : { r: [12, 11], l: [2, 12], m: u > 0.55 && u < 0.72 ? 'wind' : 'idle' }));
        K.rod(g, ...A, '#7a2a20', 2); const dx = hit ? -1 : 0, dy = hit ? -0.55 : -1, hx = A[2], hy = A[3];
        for (let i = 0; i < 9; i++) C.rr(g, hx + dx * i, hy + dy * i, 2, 2, i > 6 ? '#ffffff' : '#d8dce4'); BGX.disc(g, hx + (hit ? 2 : 5), hy + (hit ? -5 : 2), 4, '#d8dce4'); BGX.disc(g, hx + (hit ? 4 : 2), hy + (hit ? -2 : 2), 3, '#8a909c'); C.rr(g, hx - 1, hy + 2, 4, 4, '#d83a2c');
      } },
    eight: { d: 2.4, cond: () => Cook228.here('yan'), line: () => '劍無歸出了四劍，菜切成整整齊齊的八塊，塊塊都難吃。', snd: [[0.7, 'st_slice', 0.8], [0.82, 'st_slice', 0.8], [0.94, 'st_slice', 0.9], [1.06, 'st_slice'], [1.7, 'ex_eat', 0.6]],
      draw(g, S, u, C) {
        C.me(g, S, u < 0.7 ? {} : u < 1.7 ? C.SHOCK : u < 2.1 ? { r: Math.floor(u * 7) % 2 ? [8, 9] : [11, 11], held: (cell, x, y) => cell(x, y - 1, C.BURN, 2, 1) } : C.SAD); C.stove(g, S); C.plate(g, 63, 44, u < 1.1 ? 3 : 0);
        if (u >= 1.1) for (let i = 0; i < 8; i++) { const x = 53 + (i % 4) * 5 + (i > 3 ? 1 : 0), y = i > 3 ? 36 : 40; C.rr(g, x, y, 4, 4, C.BURN); C.rr(g, x, y, 4, 1, '#6a5a50'); }
        const cut = u > 0.7 && u < 1.15, n = Math.floor((u - 0.7) / 0.12); C.who(g, S, 'yan', u < 0.5 ? C.come(u, 82) : cut ? { x: 80, flip: true, m: 'act', r: n % 2 ? [12, 8] : [12, 11], l: [2, 12] } : { x: 82, flip: true, l: [2, 12], r: u < 1.5 ? [11, 12] : [8, 10], shut: u > 1.2 });
        if (cut) for (let q = Math.max(0, n - 1); q <= n && q < 4; q++) { const a = [[48, 30, 78, 47], [78, 30, 48, 47], [55, 26, 58, 49], [70, 26, 67, 49]][q]; Cook250.rod(g, ...a, q === n ? '#ffffff' : '#a8d8f0', 1); }
        else if (u > 0.5 && u < 0.7) Cook250.rod(g, 82, 50, 90, 24, '#e8f0f8', 2);
      } },
    poison: { d: 2.5, cond: () => Cook228.here('moyu'), line: () => '墨羽聞了聞，一聲不吭把它收進毒藥箱。', snd: [[0.6, 'st_sniff', 0.8], [1.45, 'st_drop', 0.6], [1.85, 'prop_wood', 0.9]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.4 ? {} : u < 2 ? C.SHOCK : C.SAD); C.stove(g, S); C.plate(g, 63, 44, u < 0.95 ? 3 : 0); const shut = u > 1.85, k = C.sg(u, 1.3, 1.55);
        C.who(g, S, 'moyu', u < 0.5 ? C.come(u, 82) : u < 0.95 ? { x: 82, flip: true, r: [12, 10], l: [2, 12], shut: u > 0.65 } : u < 1.3 ? { x: 82, flip: true, r: [12, 12], l: [6, 13], held: C.carry((q, x, y) => { C.rr(q, x - 8, y - 5, 14, 6, C.BURN); C.rr(q, x - 6, y - 7, 9, 2, C.BURN); }) } : { x: 82, flip: true, r: [11, 13], l: [4, 13] });
        const bx = u < 0.5 ? C.come(u, 82).x - 82 : 0; g.save(); g.translate(bx, 0); C.rr(g, 72, 69, 24, 1, 'rgba(0,0,0,0.35)'); if (!shut) { C.rr(g, 73, 45, 22, 11, '#1c1224'); C.rr(g, 74, 46, 20, 9, '#4a3260'); }
        if (k > 0 && !shut) C.rr(g, 78, 44 + k * 13, 12, 6, C.BURN); C.rr(g, 72, 56, 24, 13, '#1c1224'); C.rr(g, 73, 57, 22, 11, '#5c3e78'); C.rr(g, 73, 57, 22, 1, '#8a66ac'); C.rr(g, 73, 62, 22, 1, '#3a2650'); if (shut) { C.rr(g, 71, 51, 26, 6, '#1c1224'); C.rr(g, 72, 52, 24, 4, '#6c4a8c'); C.rr(g, 72, 52, 24, 1, '#a07cc4'); }
        C.art(g, 80, 58, ['.xxxxx.', 'xxxxxxx', 'x..x..x', 'xxxxxxx', '.xxxxx.', '.x.x.x.'], { x: '#f0ecd8' }); g.restore(); if (!shut && u > 1.5) C.mark(g, 90, 12, '…');
      } },
    ghost: { d: 2.5, cond: () => Cook228.here('ruyan'), line: () => '柳如煙醒木一拍，說這盤菜夠講一整回鬼故事。', snd: [[0.9, 'in_slam', 0.8], [1.15, 'st_ghostfar', 0.7]], at: [[0.9, (S) => { S.shake = 3; }]], fume: 0,
      draw(g, S, u, C) {
        const on = C.sg(u, 0.95, 1.2), b = Math.floor(u * 16) % 2; C.me(g, S, u < 0.95 ? {} : Object.assign({ x: S.cx + b }, C.SHOCK)); C.stove(g, S);
        C.who(g, S, 'ruyan', u < 0.5 ? C.come(u, 82) : u < 0.88 ? { x: 82, flip: true, m: 'wind', r: [10, 5], l: [2, 12] } : { x: 82, flip: true, m: u < 1.1 ? 'act' : 'idle', r: u < 1.1 ? [12, 11] : [11, 8 + Math.floor(u * 2) % 2], l: [2, 11] }); if (u > 0.9) { C.rr(g, 76, 44, 7, 3, '#4a2412'); C.rr(g, 76, 44, 7, 1, '#9a5a34'); }
        g.globalAlpha = 0.5 * on; C.rr(g, -2, -2, 118, 76, '#0a1024'); g.globalAlpha = 1; C.plate(g, 63, 44);
        if (on) { Cook250.flame(g, 46, 34 + Math.sin(u * 4), 9 * on, u); Cook250.flame(g, 80, 30 + Math.sin(u * 4 + 2), 9 * on, u + 1); BGX.glow(g, 63, 30, 26, '#50a8f0', 0.4 * on); const y = 34 - on * 13 + Math.sin(u * 3) * 2; g.globalAlpha = 0.9 * on; Cook250.art(g, 56, y, ['...xxxx...', '..xxxxxx..', '.xxxxxxxx.', '.xoxxxoxx.', '.xoxxxoxx.', 'xxxxooxxxx', 'xxxxooxxxx', '.xxxxxxxx.', '..xxxxxxx.', '...xxxxxx.', '.....xxxx.', '.......xx.'], { x: '#e4f4ff', o: '#18223c' }, 1.4); g.globalAlpha = 1; }
      } },
    bait: { d: 2.5, cond: () => Cook228.here('hailao'), line: () => '海老大拿它當魚餌，桶裡的魚全跳出來逃了。', snd: [[1.0, 'st_drop', 0.8], [1.3, 'x_splash', 0.7], [1.45, 'st_flop', 0.8], [1.7, 'st_flop', 0.7], [1.95, 'st_flop', 0.6]], at: [[1.3, (S) => { S.shake = 2; Cook228.bits(S, 14, 72, 54, ['#9ad4ec', '#ffffff', '#3f86b0'], 90); }]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.3 ? {} : C.SHOCK); C.stove(g, S); C.plate(g, 63, 44, u < 0.75 ? 3 : 2);
        C.who(g, S, 'hailao', u < 0.5 ? C.come(u, 84) : u < 0.95 ? { x: 84, flip: true, r: u < 0.75 ? [12, 9] : [11, 10], l: [2, 12], held: u < 0.75 ? null : (cell, x, y) => cell(x, y, C.BURN, 2, 2) } : u < 1.3 ? { x: 84, flip: true, r: [10, 12], l: [2, 12] } : { x: 86, flip: true, l: [1, 8], r: [12, 8] });
        const k = C.sg(u, 0.95, 1.15); if (k > 0 && k < 1) C.rr(g, 76, 50 + k * 6, 4, 4, C.BURN); Cook250.tub(g, 72 + (u < 0.5 ? C.come(u, 84).x - 84 : 0), 69); if (u < 1.3 && u > 0.5) for (const [x, o] of [[65, 0], [76, 2]]) C.rr(g, x, 54 - (Math.floor(u * 4 + o) % 2), 4, 2, '#4a7a9a');
        for (let i = 0; i < 4; i++) { const q = C.sg(u, 1.3 + i * 0.16, 2.0 + i * 0.16); if (!q) continue; const x = 66 + q * (i % 2 ? 50 : -62), y = 50 - Math.sin(Math.min(1, q * 1.05) * Math.PI) * (26 + i * 3) + q * 14; if (q < 1) Cook250.fish(g, x, y, i % 2 ? 1 : -1, 1.5, ['#6aa0c8', '#e08a50', '#8ab46a', '#b88ac0'][i]); }
      } },
    fork: { d: 2.3, cond: () => Cook228.here('qiushui'), line: () => '秋水一叉下去，叉子上什麼都沒有，叉尖倒是彎了。', snd: [[0.8, 'in_spar'], [1.3, 'st_ting', 0.6]], at: [[0.8, (S) => { S.shake = 3; Forge217.spark(S, 14, 63, 40); }]],
      draw(g, S, u, C) {
        const K = Cook250, hit = u > 0.8 && u < 1.0, up = u >= 0.5 && u <= 0.8; C.me(g, S, u < 0.8 ? {} : u < 1.3 ? C.SHOCK : { r: [10, 9] }); C.stove(g, S); C.plate(g, 63, 44 - (hit ? 1 : 0));
        const x = u < 0.5 ? C.come(u, 84).x : 84; C.who(g, S, 'qiushui', u < 0.5 ? Object.assign(C.come(u, 84), { r: [12, 11] }) : up ? { x, flip: true, m: 'wind', r: [9, 6], l: [5, 8] } : hit ? { x, flip: true, m: 'act', r: [12, 10], l: [6, 10] } : { x, flip: true, r: [12, 11], l: [2, 12], shut: Math.floor(u * 3) % 5 === 0 });
        const A = up ? [104, 22, 74, 32] : hit ? [100, 30, 71, 41] : [x - 2, 66, x - 2, 20], bend = u > 1; K.rod(g, ...A, '#8a5c34', 2);
        for (const s of [-1, 0, 1]) { if (up || hit) { C.rr(g, A[2] - 2 - Math.abs(s), A[3] + s * 3 + 1, 3, 2, '#c8ccd4'); C.rr(g, A[2] - 7, A[3] + s * 3 + 2, 6, 1, '#eef2f8'); } else for (let j = 0; j < 9; j++) C.rr(g, A[2] + s * 3 + (bend ? [0, 0, 0, 1, 2, 3, 4, 4, 4][j] * (s || 1) : 0), 19 - (bend && j > 5 ? 10 - j : j), 1, 1, j > 6 ? '#ffffff' : '#c8ccd4'); } if (!up && !hit) C.rr(g, A[2] - 4, 19, 9, 2, '#8a909c'); if (u > 1.4) C.mark(g, S.cx + 9, 13, '…');
      } },
    wrap: { d: 2.4, cond: () => Cook228.here('hongxiao'), line: () => '紅綃聞到味道，拿彩帶把鼻子纏了三圈。', snd: [[0.55, 'st_sniff', 0.8], [0.95, 'prop_cloth', 0.8], [1.25, 'prop_cloth', 0.8], [1.55, 'prop_cloth', 0.9]],
      draw(g, S, u, C) {
        const n = u < 0.95 ? 0 : Math.min(3, 1 + Math.floor((u - 0.95) / 0.3)), x = 82, sp = u > 0.95 && u < 1.85; C.me(g, S, u < 1.3 ? {} : C.SAD); C.stove(g, S); C.plate(g, 63, 44);
        if (n && !sp) Cook250.lace(g, x + 24, 50, u, '#f0607c', -1);
        C.who(g, S, 'hongxiao', u < 0.5 ? C.come(u, x) : u < 0.95 ? { x, flip: true, m: u > 0.7 ? 'wind' : 'idle', r: [8, 9], l: [2, 12], shut: 1 } : { x, flip: sp ? Math.floor(u * 7) % 2 === 0 : true, r: sp ? [11, 9] : [9, 12], l: sp ? [1, 9] : [3, 12], shut: 0 });
        for (let i = 0; i < n; i++) { C.rr(g, x + 3, 50 - i * 2, 18, 2, i % 2 ? '#ff8ca4' : '#f0607c'); } if (n) for (let i = 0; i < 14; i++) C.rr(g, x + 20 + i, 50 + Math.sin(i * 0.6 - u * 6) * 2 + i * 0.35, 2, 2, i % 5 < 2 ? '#ff8ca4' : '#f0607c');
      } },
    wave: { d: 2.7, fume: 0, cond: () => Cook228.here('haire'), line: () => '海若提燈一晃，一道浪把整盤菜捲走了。', snd: [[0.65, 'ex_ting', 0.6], [0.95, 'x_splash'], [1.5, 'x_splash', 0.7], [2.2, 'st_flop', 0.5]], at: [[1.5, (S) => Cook228.bits(S, 16, 30, 40, ['#9ad4ec', '#ffffff', '#4a9cc8'], 80)]],
      draw(g, S, u, C) {
        const f = 122 - C.sg(u, 0.85, 2.05) * 200, gone = f < 62, wet = f < 30; C.me(g, S, !wet ? {} : { l: [1, 12], r: [10, 12], tint: ['#3a78a0', 0.3], shut: u > 2.1 }); C.stove(g, S); if (!gone) C.plate(g, 63, 44); else C.rr(g, 54, 46, 20, 1, '#9ad4ec');
        C.who(g, S, 'haire', u < 0.5 ? C.come(u, 86) : { x: 86, flip: true, r: u < 1.9 ? [12, 7] : [11, 11], l: [2, 12], shut: u < 0.9 && u > 0.6 });
        if (u > 0.85 && f > -74) for (let i = 0; i < 74; i += 2) { const x = f + i, h = (i < 12 ? 20 + i * 2 : 46 - (i - 12) * 0.62) + Math.sin(i * 0.5 + u * 12) * 2; if (x > 114 || x < -2) continue; g.globalAlpha = 0.86; C.rr(g, x, 70 - h, 2, h, i % 8 < 4 ? '#3a8cc0' : '#4a9ccc'); C.rr(g, x, 70 - h, 2, 3, '#f4fcff'); C.rr(g, x, 76 - h, 2, 2, '#9ad8f0'); g.globalAlpha = 1; }
        if (gone && f > -60) { g.save(); try { g.translate(f + 18, 26 + Math.sin(u * 9) * 2); g.rotate(Math.sin(u * 7) * 0.4); C.plate(g, 0, 0); } finally { g.restore(); } }
        if (u > 2.05) { Cook250.fish(g, S.cx + 4, 20 - Math.floor(u * 4) % 2, 1, 1.5, '#e08a50'); for (let i = 0; i < 5; i++) { const q = (u * 1.3 + i * 0.23) % 1; C.rr(g, S.cx + 2 + i * 5, 34 + q * 30, 1, 2, '#9ad8f0'); } }
      } },
    crack: { d: 2.3, cond: () => Cook228.here('mohui'), line: () => '莫回拿鏡子照了照那盤菜，鏡子自己裂了。', snd: [[0.7, 'ex_ting', 0.6], [1.25, 'st_potcrack'], [1.75, 'ex_platebreak', 0.7]], at: [[1.25, (S) => { S.shake = 2; }], [1.75, (S) => Cook228.bits(S, 14, 79, 34, ['#bfe0ec', '#ffffff', '#8ab8cc'], 60)]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.25 ? {} : u < 1.9 ? C.SHOCK : C.SAD); C.stove(g, S); C.plate(g, 63, 44); C.who(g, S, 'mohui', u < 0.5 ? C.come(u, 86) : { x: 86, flip: true, r: [12, 8], l: [2, 12], white: u > 1.3 && u < 1.8 });
        if (u > 0.5) { const x = 82, y = 34; Cook250.rod(g, x - 1, y + 9, x + 2, y + 16, '#8a5c34', 2); Cook250.mirror(g, x, y, 8, u < 1.75 ? (q) => { C.rr(q, x - 5, y + 2, 10, 3, '#ffffff'); C.rr(q, x - 4, y - 2, 8, 4, C.BURN); } : (q) => C.rr(q, x - 9, y - 9, 18, 18, '#3a2a1c')); if (u > 1.25 && u < 1.75) for (const a of [[0, 0, -7, -5], [0, 0, 6, -6], [0, 0, 7, 3], [0, 0, -3, 7], [0, 0, -7, 2]]) Cook250.rod(g, x + a[0], y + a[1], x + a[2], y + a[3], '#2a3a44', 1); }
      } },
    string: { d: 2.5, cond: () => Cook228.here('guqu'), line: () => '顧曲嚐了一口，手上的琴弦一根接一根斷了。', snd: [[0.6, 'ex_eat', 0.7], [1.15, 'st_string', 0.8], [1.4, 'st_string', 0.8], [1.65, 'st_string', 0.9], [1.9, 'st_string']],
      draw(g, S, u, C) {
        const cut = Math.max(0, Math.min(4, Math.floor((u - 1.15) / 0.25) + 1)); C.me(g, S, u < 1.15 ? {} : u < 2.1 ? { l: [1, 8], r: [11, 8], y: 65 - (u % 0.25 < 0.08 && u < 2 ? 2 : 0) } : C.SAD); C.stove(g, S); C.plate(g, 63, 44, u > 0.8 ? 2 : 3);
        const x = u < 0.5 ? C.come(u, 86).x : 86; if (u < 0.5) C.who(g, S, 'guqu', C.come(u, 86)); else if (u < 1.05) C.munch(g, S, 'guqu', 86, u); else C.who(g, S, 'guqu', { x, flip: true, l: [3, 12], r: [10, 12], white: u > 1.2 && u < 2.1, shut: u >= 2.1 }); Cook250.zither(g, x + 10, 57, u > 1.1 ? cut : 0, u);
      } },
    bare: { d: 2.5, cond: () => Cook228.here('laohuai'), line: () => '槐伯嚐了一口，頭頂的葉子掉了個精光。', snd: [[0.6, 'ex_eat', 0.7], [1.15, 'st_leaf', 0.8], [1.5, 'st_leaf', 0.7]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.2 ? {} : C.SHOCK); C.stove(g, S); C.plate(g, 63, 44, u > 0.8 ? 2 : 3); const x = u < 0.5 ? C.come(u, 82).x : 82;
        if (u < 0.5) C.who(g, S, 'laohuai', C.come(u, 82)); else if (u < 1.05) C.munch(g, S, 'laohuai', 82, u); else C.who(g, S, 'laohuai', { x, flip: true, l: [2, 12], r: u > 1.7 ? [8, 3] : [11, 12], white: u < 1.9 && u > 1.2 });
        for (const [b, h] of [[-7, 19], [0, 13], [7, 18], [-3, 15], [4, 15]]) Cook250.rod(g, x + 12 + b * 0.3, 29, x + 12 + b, h, '#6a4a2c', 1);
        for (let i = 0; i < 14; i++) { const q = C.sg(u, 1.15 + (i % 7) * 0.08, 2.1 + (i % 5) * 0.08), a = i * 2.4, R = 3 + (i % 4) * 2.2, px = x + 12 + Math.cos(a) * R + Math.sin(q * 9 + i) * 5 * q * (1 - q) * 3 + (i - 7) * q * 1.6, y0 = 19 + Math.sin(a) * R * 0.7; C.rr(g, px, y0 + (66 - y0) * q, 4, 2, C.mix(i % 3 ? '#6ab04a' : '#8ac860', ['#b0803a', q])); C.rr(g, px + 1, y0 - 1 + (66 - y0) * q, 2, 1, C.mix('#a8dc78', ['#c89a50', q])); }
      } },
    awake: { d: 2.5, cond: () => Cook228.here('zhongwan'), line: () => '鍾晚打著呵欠嚐了一口，眼睛就再也閉不上了。', snd: [[0.3, 'in_huff', 0.6], [0.8, 'ex_eat', 0.7], [1.35, 'st_ting', 0.9]], at: [[1.35, (S) => { S.shake = 2; }]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.35 ? {} : C.SHOCK); C.stove(g, S); C.plate(g, 63, 44, u > 1 ? 2 : 3); const b = Math.floor(u * 18) % 2;
        if (u < 0.6) C.who(g, S, 'zhongwan', Object.assign(C.come(u, 82, 0.55), { shut: 1, mouth: '#7a2a20' })); else if (u < 1.2) C.munch(g, S, 'zhongwan', 82, u, { shut: 1 }); else C.who(g, S, 'zhongwan', { x: 82 + (u > 1.35 ? b : 0), flip: true, l: [1, 12], r: [11, 12], white: u > 1.35, shut: u <= 1.35 });
        if (u > 0.5 && u < 1.2) C.mark(g, 97, 13 - Math.floor(u * 4) % 2, 'z'); if (u > 1.35) { for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.1 + i * 0.133), R = 17 + (Math.floor(u * 8) + i) % 2 * 2; Cook250.rod(g, 94 + Math.cos(a) * R, 38 + Math.sin(a) * R, 94 + Math.cos(a) * (R + 5), 38 + Math.sin(a) * (R + 5), '#ffe070', 1); } }
      } },
    sugar: { d: 2.6, fume: 0, cond: () => Cook228.here('tiangu'), line: () => '甜姑倒下一整罐糖，堆得像座小山，怪味還是鑽了出來。', snd: [[0.7, 'ex_sandfall'], [1.9, 'st_pop3', 0.7], [2.1, 'st_sniff', 0.7]],
      draw(g, S, u, C) {
        const pour = u > 0.65 && u < 1.6, k = C.sg(u, 0.75, 1.6), h = Math.round(k * 18), out = u > 1.9; C.me(g, S, u < 1.9 ? (u > 0.8 ? { l: [2, 12], r: [10, 9] } : {}) : { m: 'wind', l: [6, 9], r: [9, 9], shut: 1 }); C.stove(g, S); C.plate(g, 63, 44);
        for (let j = 0; j < h; j++) { const w = Math.round((1 - j / h) ** 0.8 * 13 + 1); C.rr(g, 63 - w, 43 - j, w * 2, 1, j % 3 ? '#ffffff' : '#f0e4e8'); } if (h > 4) for (let i = 0; i < 6; i++) C.rr(g, 55 + (i * 7) % 15, 42 - (i * 5) % Math.max(1, h * 0.5), 1, 1, '#e8b8c8');
        if (pour) for (let i = 0; i < 9; i++) { const q = (u * 3 + i / 9) % 1; C.rr(g, 65 + (i % 3), 21 + q * (22 - h), 1, 2, '#ffffff'); }
        C.who(g, S, 'tiangu', u < 0.5 ? C.come(u, 80) : pour ? { x: 78, flip: true, r: [12, 6], l: [6, 7] } : { x: 82, flip: true, r: out ? [9, 9] : [11, 12], l: out ? [6, 9] : [2, 12], shut: out });
        if (pour) { g.save(); try { g.translate(72, 20); g.rotate(-2.0); C.rr(g, -6, -7, 12, 14, '#3a2030'); C.rr(g, -5, -6, 10, 12, '#f0a8bc'); C.rr(g, -5, -6, 3, 12, '#ffd0dc'); C.rr(g, -4, -9, 8, 3, '#3a2030'); } finally { g.restore(); } }
        if (out) for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { const q = C.sg(u, 1.9 + j * 0.03, 2.1 + j * 0.03); if (q) C.rr(g, 57 + i * 4 + Math.sin(j * 0.9 + u * 4 + i) * 1.8, 27 + (i % 2) * 2 - j * 2, 2, 2, j > 5 ? '#b8d46a' : '#7a9a3a'); }
      } },
    cloth: { d: 2.5, cond: () => Cook228.here('xiaoqi'), line: () => '陸小七蓋上一塊布，說要把它變不見，掀開來變成了兩盤。', snd: [[0.75, 'prop_cloth'], [1.2, 'st_woodfish', 0.5], [1.7, 'prop_cloth'], [1.75, 'reveal', 0.6]],
      draw(g, S, u, C) {
        const on = u > 0.75 && u < 1.7, off = u >= 1.7, k = C.sg(u, 1.7, 1.95); C.me(g, S, u < 1.75 ? (on ? { r: [10, 9] } : {}) : u < 2.1 ? C.SHOCK : C.SAD); C.stove(g, S); if (!off) C.plate(g, 63, 44); else { C.plate(g, 53, 44); C.plate(g, 75, 44); }
        C.who(g, S, 'xiaoqi', u < 0.5 ? Object.assign(C.come(u, 84), { r: [12, 10] }) : u < 0.75 ? { x: 82, flip: true, r: [12, 8], l: [6, 8] } : on ? { x: 84, flip: true, r: [12, 9 + Math.floor(u * 6) % 2], l: [2, 11], shut: 1 } : { x: 84, flip: true, r: [12, 7], l: [1, 8], white: u > 1.95 && u < 2.3 });
        const red = ['#c8302c', '#e85848', '#8c1c1c']; if (on) { const wob = Math.sin(u * 12); for (let j = 0; j < 14; j++) { const w = 9 + j * 0.45 + (j > 11 ? wob : 0); C.rr(g, 63 - w, 33 + j, w * 2, 1, red[0]); } for (let i = 0; i < 4; i++) C.rr(g, 55 + i * 5, 36, 1, 10, red[i % 2 ? 2 : 1]); C.rr(g, 54, 33, 18, 1, red[1]); }
        if (off) { const q = C.sg(u, 1.7, 2.3), X = 64 + q * 40, Y = 34 - Math.sin(Math.min(1, q * 1.25) * Math.PI * 0.62) * 26 + q * q * 34; if (q < 1) for (let i = 0; i < 18; i++) C.rr(g, X - 9 + i, Y + Math.sin(i * 0.5 + u * 14) * 2.5, 1, 11 - Math.abs(i - 9) * 0.3, i % 5 < 2 ? red[1] : red[0]); else { C.rr(g, 98, 67, 14, 3, red[2]); C.rr(g, 99, 65, 11, 3, red[0]); C.rr(g, 102, 64, 5, 2, red[1]); } }
      } },
    rewind: { d: 2.9, fume: 0, cond: () => Cook228.here('shiguang'), line: () => '拾光把時辰倒回去重做一次，端出來的還是這一盤。', snd: [[0.7, 'x_formation', 0.6], [0.9, 'x_spin', 0.5], [1.5, 'wok_toss', 0.7], [1.95, 'in_cookfail', 0.7]], at: [[1.95, (S) => Forge217.smoke(S, 12, 63, 42, '#3e3a3a')]],
      draw(g, S, u, C) {
        const back = u > 0.75 && u < 1.4, again = u >= 1.4 && u < 1.95, b = Math.floor(u * 12) % 2, k = C.sg(u, 0.75, 1.4);
        C.me(g, S, back ? { m: b ? 'act' : 'wind', r: b ? [11, 9] : [8, 8], l: [2, 11] } : again ? { m: 'act', r: b ? [12, 8] : [11, 10], l: [2, 12] } : u < 0.75 ? {} : C.SAD); C.stove(g, S); if (back || again) C.wok(g, 0, null); else C.plate(g, 63, 44);
        const P = ['#c86a5a', '#e8d8a8', '#6aa84a', '#d89a4a', '#f0f0e0', '#a86a3a']; if (back) P.forEach((c, i) => C.rr(g, 55 + i * 3 + (i - 3) * k * 4, 38 - k * (16 + (i * 7) % 12), 3, 3, C.mix(C.BURN, [c, Math.min(1, k * 1.6)]))); if (again) { const q = C.sg(u, 1.4, 1.85); P.forEach((c, i) => C.rr(g, 55 + i * 3 + (i - 3) * (1 - q) * 4, 38 - (1 - q) * (16 + (i * 7) % 12), 3, 3, C.mix(c, [C.BURN, C.sg(u, 1.7, 1.95)]))); }
        if (back) { g.globalAlpha = 0.28; C.rr(g, -2, -2, 118, 76, '#4a6ac8'); g.globalAlpha = 1; for (let i = 0; i < 8; i++) C.rr(g, (i * 23 + u * 190) % 124 - 8, 8 + i * 8, 9, 1, '#c8d8ff'); }
        C.who(g, S, 'shiguang', u < 0.5 ? C.come(u, 88) : { x: 88, flip: true, r: u < 2 ? [12, 8] : [11, 12], l: [2, 12], shut: back }); if (u > 0.5) Cook250.glass(g, 84, u < 2 ? 34 : 46, back ? k * 180 : 0, back ? 1 - k : C.sg(u, 1.4, 2.4)); if (u > 2.1) C.mark(g, S.cx + 9, 13, '…');
      } },
    ceiling: { d: 2.6, line: () => '那塊肉滑得夾不住，一下子飛上去，黏在天花板下不來。', snd: [[0.2, 'st_rub', 0.5], [0.7, 'st_pop3', 0.9], [0.95, 'st_flop', 0.8], [2.2, 'st_drop', 0.7]], at: [[0.95, (S) => { S.shake = 2; }]],
      draw(g, S, u, C) {
        const k = C.sg(u, 0.7, 0.95), b = Math.floor(u * 9) % 2, d = C.sg(u, 1.9, 2.2), x0 = 48, X = x0 + (S.cx + 13 - x0) * k; C.stove(g, S); C.plate(g, 63, 44, 2); const stick = (cell, x, y) => { cell(x, y - 1, '#d8b070', 5, 0.5); cell(x, y + (b && u < 0.7 ? 0.5 : 1), '#d8b070', 5, 0.5); };
        C.me(g, S, u < 0.7 ? { x: S.cx + 4 + b, m: 'act', r: [12, 9], l: [2, 12], held: stick } : u < 2.2 ? { r: [11, 12], l: [2, 12], held: stick } : { m: 'wind', l: [4, 8], r: [9, 8], shut: 1 });
        const my = u < 0.7 ? 44 : 44 - 42 * k, sag = u > 0.95 ? Math.min(3, (u - 0.95) * 2) : 0; C.rr(g, X - 4, my, 9, 4 + sag, '#5c3420'); C.rr(g, X - 3, my, 7, 1, '#b87848'); if (u > 0.95) { C.rr(g, X - 6, 0, 13, 2, '#5c3420'); C.rr(g, X - 1, my + 4 + sag, 2, 1 + Math.floor(u * 2) % 2, '#8a5a30'); } if (d > 0 && d < 1) C.rr(g, X - 1, 8 + d * 24, 2, 3, '#8a5a30'); if (u > 2.2) { C.rr(g, S.cx + 9, 33, 7, 2, '#8a5a30'); C.rr(g, S.cx + 12, 35, 2, 4, '#8a5a30'); } if (u > 1 && u < 1.9) C.mark(g, S.cx + 30, 14, '?');
      } },
    taster: { d: 2.5, line: () => '路過的客人嚐了一口，跑得連鞋子都掉了。', snd: [[0.65, 'ex_eat', 0.7], [1.2, 'st_yelp', 0.6], [1.3, 'st_run', 0.9], [1.55, 'st_drop', 0.6]], at: [[1.3, (S) => Forge217.smoke(S, 8, 92, 66, '#a8a298')]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.25 ? { r: [11, 11] } : u < 1.9 ? C.SHOCK : C.SAD); C.stove(g, S); C.plate(g, 63, 44, u > 0.9 ? 2 : 3); const k = C.sg(u, 0, 0.5), run = C.sg(u, 1.3, 1.75), x = u < 0.5 ? 120 - 40 * k : u < 1.3 ? 80 + (u > 1.1 ? Math.floor(u * 20) % 2 : 0) : 80 + 44 * run;
        if (run < 1) { Cook250.passer(g, S, 0, 'farmer', x, 66 - ((u < 0.5 || run) && Math.floor(u * 12) % 2 ? 2 : 0), 2, u < 1.3); if (u > 0.6 && u < 1.1) C.rr(g, 78 - Math.floor(u * 8) % 2 * 2, 47, 4, 2, C.BURN); if (u > 1.05 && u < 1.3) C.mark(g, 88, 13, '!'); }
        if (u > 1.45) { const q = C.sg(u, 1.45, 1.65), y = 64 - Math.sin(q * Math.PI) * 14; C.rr(g, 90, y, 9, 4, '#2a1c14'); C.rr(g, 91, y, 7, 3, '#7a5432'); C.rr(g, 96, y - 2, 3, 3, '#7a5432'); C.rr(g, 91, y + 3, 8, 1, '#e8dcc0'); }
      } },
    fly: { d: 2.4, line: () => '一隻蒼蠅飛過來聞了聞，當場掉了下來。', snd: [[0.1, 'x_hum', 0.35], [1.35, 'st_ting', 0.5], [1.75, 'st_drop', 0.6]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.3 ? { r: [10, 11] } : u < 1.9 ? C.SHOCK : C.SAD); C.stove(g, S); C.plate(g, 63, 44); const k = C.sg(u, 0, 1.2), f = C.sg(u, 1.35, 1.7), b = Math.floor(u * 24) % 2; let x = 112 - k * 42 + Math.sin(u * 7) * 7 * (1 - k * 0.6), y = 16 + k * 12 + Math.cos(u * 9) * 6 * (1 - k * 0.6); if (u > 1.2) { x = 70 + f * 9; y = 28 + f * f * 17; }
        if (u < 1.35) { C.rr(g, x, y, 5, 3, '#1c2430'); C.rr(g, x - 1, y + 1, 1, 1, '#d83a2c'); C.rr(g, x + 1, y - (b ? 3 : 1), 3, b ? 3 : 1, '#d8f0f8'); } else { C.rr(g, x, y - 1, 5, 2, '#1c2430'); for (const a of [0, 2, 4]) C.rr(g, x + a, y - 3, 1, 2, '#1c2430'); C.rr(g, x - 1, y, 1, 1, '#d83a2c'); if (f === 1) { const q = u - 1.75, h = Math.min(12, q * 10); if (q > 0) { g.globalAlpha = 0.8; C.rr(g, x, y - 7 - h, 4, 3, '#f4fbff'); C.rr(g, x + 1, y - 9 - h, 2, 1, '#ffe070'); g.globalAlpha = 1; } } } if (u > 1.2 && u < 1.5) C.mark(g, 78, 14, '!');
      } },
    // 只差一點
    young: { near: 1, d: 2.2, fume: 0, cond: () => Cook228.here('sunpo'), line: () => '孫婆婆嚐了一口，說她頭一回做這道菜，也是這個味道。', snd: [[0.6, 'ex_eat', 0.7], [1.35, 'st_laugh', 0.4]],
      draw(g, S, u, C) { C.me(g, S, u < 1.3 ? {} : { l: [2, 12], r: [9, 5 + Math.floor(u * 3) % 2], shut: Math.floor(u * 2) % 4 === 0 }); C.stove(g, S); C.plate(g, 63, 44, C.eat(u, 0.5, 1.1, 2) + 1, '#a8703a'); C.guest(g, S, 'sunpo', u, 0.5, 1.1, { l: [2, 12], r: Math.floor(u * 4) % 2 ? [10, 9] : [11, 10], shut: 1 }); } },
    memo: { near: 1, d: 2.3, fume: 0, cond: () => Cook228.here('lian'), line: () => '阿蓮嚐了一口，掏出小本子記了一筆，說下次準成。', snd: [[0.6, 'ex_eat', 0.7], [1.2, 'st_write', 0.8], [2.0, 'prop_paper', 0.6]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.2 ? {} : { r: [10, 9] }); C.stove(g, S); C.plate(g, 63, 44, C.eat(u, 0.5, 1.05, 2) + 1, '#a8703a'); const b = Math.floor(u * 8) % 2;
        C.guest(g, S, 'lian', u, 0.5, 1.05, { l: [6, 11], r: u < 2 ? [10 - b, 10] : [11, 8], shut: u > 2, held: (cell, x, y, q, AX, AY) => { C.rr(q, AX + 11, AY + 20, 11, 9, '#3a5a8a'); C.rr(q, AX + 12, AY + 21, 9, 7, '#fff8e8'); for (let i = 0; i < 3; i++) C.rr(q, AX + 13, AY + 22 + i * 2, Math.max(0, Math.min(7, (u - 1.1) * 14 - i * 5)), 1, '#4a3a30'); cell(x + 0.5, y - 3, '#7a5432', 0.5, 3); } });
      } },
    jars: { near: 1, d: 2.3, fume: 0, line: () => '你把架上的罐子搬下來一罐一罐聞，總覺得就差那麼一樣。', snd: [[0.2, 'prop_cup', 0.7], [0.6, 'st_sniff', 0.7], [1.1, 'prop_cup', 0.7], [1.5, 'st_sniff', 0.7]],
      draw(g, S, u, C) {
        const n = Math.floor(u / 0.9) % 4, q = u % 0.9 > 0.3, J = ['#c85a4a', '#5a86a8', '#d8b04a', '#7aa05a']; C.stove(g, S); C.plate(g, 55, 44, 2, '#a8703a'); const jar = (x, y, c) => { C.rr(g, x, y - 7, 7, 7, '#2a1c14'); C.rr(g, x + 1, y - 6, 5, 5, c); C.rr(g, x + 1, y - 6, 1, 5, PX.shade(c, 0.35)); C.rr(g, x + 1, y - 8, 5, 2, '#e8dcc0'); };
        C.me(g, S, { x: S.cx + 8, m: 'idle', r: q ? [9, 9] : [12, 10], l: [5, 10], shut: q }); J.forEach((c, i) => jar(...(i === n ? (q ? [S.cx + 23, 48] : [S.cx + 34, 48]) : [[70, 47], [78, 47], [68, 66], [84, 68]][i]), c)); C.mark(g, S.cx + 18, 12 - Math.floor(u * 3) % 2, '?');
      } },
    // ---------- 製藥 ----------
    hole: { brew: 1, d: 2.6, line: () => '藥一倒進碗裡，碗底就燒穿了，地上也多了一個洞。', snd: [[0.3, 'st_pour', 0.8], [0.95, 'inn_burn', 0.8], [1.5, 'inn_burn', 0.8]], at: [[0.95, (S) => Forge217.smoke(S, 8, 44, 58, '#9ac05a')], [1.5, (S) => Forge217.smoke(S, 12, 44, 67, '#9ac05a')]],
      draw(g, S, u, C) {
        C.stove(g, S); C.pot(g, 63, 51, C.MESS, 0, false); C.me(g, S, { x: S.cx - 6, l: u < 1 ? [2, 12] : [0, 8], r: u < 1 ? [11, 11] : [12, 8], y: u > 1 && u < 1.15 ? 63 : 65 }); C.rr(g, 34, 60, 20, 2, '#a87a4c'); C.rr(g, 34, 60, 20, 1, '#c89a68'); C.rr(g, 36, 62, 2, 7, '#7a5432'); C.rr(g, 50, 62, 2, 7, '#7a5432');
        if (u < 0.95) { C.bowl(g, 44, 59, C.MESS, u > 0.45 ? 1 : 0); if (u > 0.2 && u < 0.75) C.rr(g, 43, 34, 3, 22, '#8aa84a'); if (u < 0.8) { C.rr(g, 40, 27, 9, 7, '#2c1a12'); C.rr(g, 41, 28, 7, 5, '#e0c89c'); } }
        else { C.bowl(g, 44, 59, '#1c120c', 1); C.rr(g, 42, 60, 5, 2, '#1c120c'); const k = C.sg(u, 0.95, 1.4); C.rr(g, 43, 61, 3, 9 * k, '#8ac83a'); if (u > 1.4) { const w = Math.min(7, (u - 1.4) * 12); C.rr(g, 44 - w, 69, w * 2 + 1, 2, '#0c0806'); C.rr(g, 44 - w + 1, 68, w * 2 - 1, 1, '#8ac83a'); } } if (u > 1.7) C.mark(g, S.cx + 4, 13, '!');
      } },
    bub: { brew: 1, d: 2.5, line: (S) => `${Cook228.nm(S)}喝了一口，一開口就冒泡泡，說的話全包在裡面。`, snd: [[0.15, 'ex_drink'], [0.9, 'st_pop3', 0.6], [1.3, 'st_pop3', 0.6], [1.7, 'st_pop3', 0.6], [2.1, 'st_pop3', 0.5]],
      draw(g, S, u, C) {
        C.stove(g, S); C.pot(g, 63, 51, C.MESS, 0, false); if (u < 0.7) return void Cook250.sip(g, S, S.who, S.cx, C.MESS); const b = Math.floor(u * 5) % 2; C.me(g, S, { l: [3, 10], r: [9, b ? 9 : 10], mouth: b ? '#7a2a20' : null });
        for (let i = 0; i < 5; i++) { const q = ((u - 0.8) * 0.4 + i * 0.2) % 1; if (u - 0.8 < i * 0.4 || q < 0) continue; const x = S.cx + 16 + q * 46 + Math.sin(q * 8 + i) * 3, y = 46 - q * 38, r = 2 + q * 5; g.globalAlpha = 0.35; BGX.disc(g, Math.round(x), Math.round(y), Math.round(r), ['#a8e8f8', '#f8c8e8', '#d8f8b8'][i % 3]); g.globalAlpha = 1; for (let a = 0; a < 16; a++) C.rr(g, x + Math.cos(a * 0.3927) * r, y + Math.sin(a * 0.3927) * r, 1, 1, '#ffffff'); if (r > 4) for (const o of [-2, 0, 2]) C.rr(g, x + o, y, 1, 1, '#3a4a6a'); } return undefined;
      } },
    shadow: { brew: 1, d: 2.7, line: (S) => `${Cook228.nm(S)}喝了一口，影子自己站了起來，還伸了個懶腰。`, snd: [[0.15, 'ex_drink'], [0.9, 'x_rumble', 0.5], [1.9, 'in_huff', 0.6]],
      draw(g, S, u, C) {
        C.stove(g, S); C.pot(g, 63, 51, C.MESS, 0, false); const k = C.sg(u, 0.9, 1.6), x = S.cx + 21, up = u > 1.9;
        if (k > 0 && k < 1) C.rr(g, S.cx + 6, 65, 30, 2, '#120c18'); if (k > 0) C.who(g, S, S.who, { x, sink: Math.round((1 - k) * 36), tint: ['#18121f', 0.94], white: 1, l: up ? [0, 5 + Math.floor(u * 2) % 2] : [2, 12], r: up ? [11, 5 + Math.floor(u * 2) % 2] : [10, 12], y: 66 }); if (up) { const q = Math.min(9, (u - 1.9) * 40) + Math.floor(u * 2) % 2; C.rr(g, x + 1, 47 - q - 6, 3, q + 8, '#18121f'); C.rr(g, x + 20, 47 - q - 6, 3, q + 8, '#18121f'); }
        if (u < 0.75) Cook250.sip(g, S, S.who, S.cx - 6, C.MESS); else C.me(g, S, Object.assign({ x: S.cx - 8 + (u > 1.5 && u < 2 ? Math.floor(u * 16) % 2 : 0) }, u < 1.2 ? {} : C.SHOCK));
      } },
    thunder: { brew: 1, d: 2.6, cond: () => Cook228.here('aniu'), line: () => '阿牛喝了一碗，肚子叫得比打雷還響。', snd: [[0.6, 'ex_drink'], [1.3, 'st_growlbelly'], [1.45, 'x_rumble', 0.8], [2.0, 'st_growlbelly', 0.9]], at: [[1.35, (S) => { S.shake = 5; S.flash = 0.08; }], [2.0, (S) => { S.shake = 4; S.flash = 0.06; }]],
      draw(g, S, u, C) {
        const on = (u > 1.3 && u < 1.7) || (u > 2 && u < 2.3); C.me(g, S, u < 1.3 ? {} : { l: [3, 7], r: [9, 7], shut: 1 }); C.stove(g, S); C.pot(g, 63, 51, C.MESS, 0, false); if (on) C.lid(g, 63, 36 - Math.floor(u * 20) % 2 * 2);
        if (u < 0.5) C.who(g, S, 'aniu', C.come(u, 82)); else if (u < 1.15) Cook250.sip(g, S, 'aniu', 82, C.MESS); else C.who(g, S, 'aniu', { x: 82 + (on ? Math.floor(u * 22) % 2 * 2 - 1 : 0), flip: true, l: [5, 12], r: [8, 12], white: on, mouth: on ? '#7a2a20' : null });
        if (on) for (const [x, y, s] of [[80, 44, -1], [108, 42, 1], [84, 62, -1]]) { let X = x, Y = y; for (let i = 0; i < 9; i++) { C.rr(g, X, Y, 2, 2, i % 2 ? '#fff8c0' : '#ffd840'); X += s * (i % 3 === 1 ? -1 : 2); Y += i % 3 === 1 ? 0 : 1.4; } }
      } },
    cub: { brew: 1, d: 2.6, cond: () => Cook228.here('jiu'), line: () => '胡九娘喝了一口，變回一隻小狐狸，半天變不回來。', snd: [[0.6, 'ex_drink'], [1.2, 'appear', 0.8], [1.9, 'st_sniff', 0.5]], at: [[1.2, (S) => Forge217.smoke(S, 30, 92, 50, '#f8e8f0')]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.25 ? {} : u < 2 ? C.SHOCK : { r: [10, 9] }); C.stove(g, S); C.pot(g, 63, 51, C.MESS, 0, false); if (u < 0.5) C.who(g, S, 'jiu', C.come(u, 82)); else if (u < 1.2) Cook250.sip(g, S, 'jiu', 82, C.MESS);
        else { const w = Math.floor(u * 5) % 2, hop = C.sg(u, 1.9, 2.15); C.rr(g, 80, 66, 30, 1, 'rgba(0,0,0,0.35)'); C.art(g, 80, 46 - Math.round(Math.sin(hop * Math.PI) * 5), w ? ['o...o........oo', 'oo.oo.......owo', 'ooooo......owwo', 'oeoeo.....owwo.', 'owwwoooooooooo.', '.nwooooooooo...', '..owwooooooo...', '..oowwwooooo...', '..oo.o..oo.o...', '..kk.k..kk.k...'] : ['o...o.....oo...', 'oo.oo....owwo..', 'ooooo....owwwo.', 'oeoeo.....owwo.', 'owwwoooooooooo.', '.nwooooooooo...', '..owwooooooo...', '..oowwwooooo...', '..oo.o..oo.o...', '..kk.k..kk.k...'], { o: '#f0e4f0', w: '#ffffff', e: '#b03048', n: '#5a3040', k: '#c8a8bc' }, 2); C.rr(g, w ? 106 : 102, w ? 46 : 46, 4, 3, '#f07898'); C.rr(g, 80, 46, 2, 2, '#f07898'); C.rr(g, 88, 46, 2, 2, '#f07898'); if (u > 1.9) C.mark(g, 84, 28, '…'); }
      } },
    joint: { brew: 1, d: 2.6, cond: () => Cook228.here('xiefu'), line: () => '謝夫往肩膀上倒了幾滴，那隻手臂轉得停不下來。', snd: [[0.6, 'st_drop', 0.7], [1.1, 'ex_mech'], [1.7, 'ex_mech'], [2.2, 'ex_mech', 0.8]], at: [[1.9, (S) => { S.shake = 2; Cook228.bits(S, 6, 84, 44, ['#c8a048', '#8a909c'], 90); }]],
      draw(g, S, u, C) {
        const on = u > 1.05, a = on ? (u - 1.05) * (8 + Math.min(1, u - 1.05) * 14) : 0; C.me(g, S, !on ? {} : { l: [0, 8], r: [9, 7], x: S.cx - (u > 1.6 ? 3 : 0) }); C.stove(g, S); C.pot(g, 63, 51, C.MESS, 0, false);
        if (u < 0.5) C.who(g, S, 'xiefu', C.come(u, 84)); else if (!on) C.who(g, S, 'xiefu', { x: 84, flip: true, l: [2, 12], r: [9, 8], held: (cell, x, y, q, AX, AY) => C.bowl(q, AX + 18, AY + 15, C.MESS, 0) }); else C.who(g, S, 'xiefu', { x: 84 + Math.round(Math.sin(a) * 1.5), flip: true, l: [2, 12], r: [Math.round(9 + Math.cos(a) * 3.4), Math.round(9 + Math.sin(a) * 4)], white: 1 });
        if (on) { g.globalAlpha = 0.5; for (let i = 0; i < 14; i++) { const q = a + i * 0.35; C.rr(g, 88 - Math.cos(q) * 10, 48 + Math.sin(q) * 11, 2, 2, '#ffffff'); } g.globalAlpha = 1; C.cog(g, 88, 48, 3, a, '#c8a048'); }
      } },
    hop: { brew: 1, d: 2.6, line: () => '藥罐自己跳下爐子，一蹦一蹦出門去了。', snd: [[0.3, 'in_rattle', 0.7], [0.85, 'in_slam', 0.5], [1.25, 'in_slam', 0.5], [1.65, 'in_slam', 0.45], [2.05, 'in_slam', 0.35]],
      draw(g, S, u, C) {
        const J = [0.55, 0.95, 1.35, 1.75, 2.15], n = J.filter((t) => u >= t).length, k = n ? C.sg(u, J[n - 1], J[n - 1] + 0.32) : 0, X = [63, 80, 94, 108, 122, 136], Y = [51, 68, 68, 68, 68, 68], x = n ? X[n - 1] + (X[n] - X[n - 1]) * k : 63 + (u > 0.25 ? Math.floor(u * 24) % 2 * 2 - 1 : 0), y = n ? Y[n - 1] + (Y[n] - Y[n - 1]) * k : 51, h = Math.sin(k * Math.PI);
        C.me(g, S, u < 0.5 ? {} : { x: S.cx + Math.min(14, (u - 0.5) * 12), m: 'act', r: [12, 9], l: [1, 9], mouth: '#7a2a20' }); C.stove(g, S); if (n < 6 && x < 130) C.pot(g, Math.round(x), Math.round(y - h * 14), C.MESS, Math.round(h * 5) + 1); if (u > 2.2) C.mark(g, S.cx + 24, 13, '!');
      } },
    sweet: { brew: 1, near: 1, d: 2.2, fume: 0, cond: () => Cook228.here('tiangu'), line: () => '甜姑加了三大匙糖，變得很好喝，就是還沒有藥效。', snd: [[0.6, 'ex_sandfall', 0.5], [1.2, 'ex_drink', 0.8]],
      draw(g, S, u, C) {
        C.stove(g, S); C.pot(g, 63, 51, '#a8803c', 0, false); const b = Math.floor(u * 7) % 2; if (u < 0.5) C.who(g, S, 'tiangu', C.come(u, 80)); else C.who(g, S, 'tiangu', u < 1.1 ? { x: 80, flip: true, r: b ? [12, 7] : [12, 9], l: [2, 12], held: (cell, x, y) => { cell(x, y, '#c8ccd4', 3, 0.5); cell(x + 3, y - 1, '#ffffff', 2, 1); } } : { x: 80, flip: true, l: [2, 11], r: [11, 9 + b % 2], shut: 1 }); if (u > 0.6 && u < 1.1) for (let i = 0; i < 4; i++) C.rr(g, 66 + i, 38 - ((u * 20 + i * 3) % 8) + 6, 1, 1, '#ffffff');
        if (u < 1.15) C.me(g, S, {}); else if (u < 1.75) Cook250.sip(g, S, S.who, S.cx, '#a8803c'); else { C.me(g, S, { l: [3, 11], r: [9, 10], shut: Math.floor(u * 2) % 3 === 0 }); C.mark(g, S.cx + 9, 13, '…'); }
      } },
    nuts: { brew: 1, near: 1, d: 2.3, fume: 0, cond: () => Cook228.here('hailao'), line: () => '海老大喝了一碗，說拿來配花生剛好，當藥還差了一點。', snd: [[0.6, 'bs_gulp', 0.4], [1.3, 'ex_shell', 0.7], [1.7, 'ex_shell', 0.6]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.4 ? {} : { r: [10, 9] }); C.stove(g, S); C.pot(g, 63, 51, '#a8803c', 0, false); const b = Math.floor(u * 6) % 2; if (u < 0.5) C.who(g, S, 'hailao', C.come(u, 82)); else if (u < 1.15) Cook250.sip(g, S, 'hailao', 82, '#a8803c'); else C.who(g, S, 'hailao', { x: 82, flip: true, l: [5, 13], r: b ? [8, 9] : [10, 12], mouth: b ? null : '#7a2a20', held: (cell, x, y) => cell(x, y, '#d8a860', 1, 1) });
        if (u > 1.15) { C.rr(g, 76, 47, 8, 3, '#e8e4da'); for (let i = 0; i < 4; i++) C.rr(g, 77 + i * 2, 45 - (i % 2), 2, 2, '#d8a860'); for (let i = 0; i < Math.min(5, Math.floor((u - 1.2) * 4)); i++) C.rr(g, 74 + i * 6, 67 + (i % 2) * 2, 2, 1, '#b8884c'); } if (u > 1.6) C.mark(g, S.cx + 9, 13, '…');
      } },
  },

  CHEER: {
    light: { d: 2.1, line: () => '你一掀蓋子，整間灶房都亮了起來。', snd: [[0.45, 'reveal', 0.8], [0.5, 'ex_ting', 0.8], [1.1, 'st_joy', 0.5]], at: [[0.5, (S) => { S.flash = 0.14; Forge217.spark(S, 16, 63, 34); }]],
      back(g, S, u) { if (u > 0.5) { const k = Math.min(1, (u - 0.5) * 4); for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.06 + i * 0.11) + Math.sin(u * 0.8) * 0.06; g.globalAlpha = (i % 2 ? 0.16 : 0.3) * k; g.fillStyle = '#ffe890'; g.beginPath(); g.moveTo(63, 42); g.lineTo(63 + Math.cos(a - 0.09) * 100, 42 + Math.sin(a - 0.09) * 100); g.lineTo(63 + Math.cos(a + 0.09) * 100, 42 + Math.sin(a + 0.09) * 100); g.fill(); } g.globalAlpha = 1; BGX.glow(g, 63, 34, 44, '#ffe070', 0.55 * k); } },
      draw(g, S, u, C) {
        const k = C.sg(u, 0.45, 0.65), dome = (x, y) => { for (let j = 0; j < 15; j++) { const w = Math.round(17 * Math.sqrt(1 - ((14 - j) / 15) ** 2)); C.rr(g, x - w, y - 15 + j, w * 2, 1, j > 12 ? '#8a909c' : '#c8ccd6'); C.rr(g, x - w + 3, y - 15 + j, 3, 1, '#f4f8fc'); } C.rr(g, x - 2, y - 18, 4, 3, '#d8a848'); };
        C.stove(g, S); C.dish(g, S); C.me(g, S, u < 0.45 ? { x: S.cx + 8, r: [12, 8], l: [2, 12] } : { x: S.cx + 2, r: [11, 5], l: u > 1.2 ? [1, 8 - Math.floor(u * 2) % 2] : [2, 12], shut: u > 0.55 && u < 1.1 }); if (k < 1) dome(63 - k * 22, 46 - k * 24); else { g.save(); try { g.translate(S.cx + 28, 27); g.rotate(-0.7); g.scale(0.7, 0.7); dome(0, 4); } finally { g.restore(); } } if (u > 0.7) for (let i = 0; i < 4; i++) if (Math.floor(u * 3 + i) % 3) C.star(g, [44, 85, 52, 78][i], [26, 22, 12, 40][i], '#ffffff', 2);
      } },
    ward: { d: 2.3, cond: () => Cook228.here('xuan'), line: () => '玄塵嚐了一口，馬上在盤子旁貼了一張符，防人偷吃。', snd: [[0.55, 'ex_eat', 0.7], [1.15, 'prop_paper'], [1.25, 'ex_ting', 0.6], [2.0, 'st_run', 0.5]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.2 ? {} : { r: [10, 9] }); C.stove(g, S); const k = C.sg(u, 1.1, 1.25); C.dish(g, S, { left: Math.max(0.75, C.guest(g, S, 'xuan', u, 0.55, 1.05, { r: u < 1.35 ? [12, 10] : [8, 11], l: [2, 12], shut: u > 1.5 })) });
        if (k > 0) { const y = 53 - k * 2 + Math.sin(u * 3) * 0.4; BGX.glow(g, 51, y + 4, 9, '#ffe070', 0.35 + 0.15 * Math.sin(u * 4)); C.rr(g, 47, y - 2, 9, 14, '#8a5a18'); C.rr(g, 48, y - 1, 7, 12, '#ffe488'); C.rr(g, 50, y, 3, 1, '#d83028'); C.rr(g, 51, y, 1, 9, '#d83028'); C.rr(g, 49, y + 3, 5, 1, '#d83028'); C.rr(g, 49, y + 6, 2, 1, '#d83028'); C.rr(g, 52, y + 8, 2, 1, '#d83028'); }
        const q = u - 1.55; if (q > 0 && q < 1.1) { const go = q > 0.5; C.rat(g, go ? 30 - (q - 0.5) * 70 : 6 + q * 48, 68, go ? -1 : 1, Math.floor(u * 12) % 2); if (q > 0.35 && q < 0.6) C.mark(g, 34, 46, '!'); }
      } },
    tear: { d: 2.3, cond: () => Cook228.here('baizhi'), line: () => '白芷嚐了一口，把手上的藥方撕了，說吃這個就好。', snd: [[0.55, 'ex_eat', 0.7], [1.25, 'prop_paper'], [1.4, 'prop_paper', 0.8]], at: [[1.35, (S) => { for (let i = 0; i < 12; i++) S.parts.push({ k: 'b', c: i % 3 ? '#fff8e8' : '#d8ccb0', x: 82 + (i % 4) * 3, y: 50, vx: (i - 6) * 5, vy: -40 - (i % 5) * 9, t: 0, d: 1.1, g: 80, s: 2 }); }]],
      draw(g, S, u, C) { C.me(g, S, u < 1.3 ? {} : C.JOY(u)); C.stove(g, S); C.dish(g, S, { left: Math.max(0.67, C.guest(g, S, 'baizhi', u, 0.55, 1.05, u < 1.35 ? { l: [6, 11], r: [9, 11], held: (cell, x, y, q, AX, AY) => { C.rr(q, AX + 12, AY + 18, 13, 10, '#8a7a58'); C.rr(q, AX + 13, AY + 19, 11, 8, '#fff8e8'); for (let i = 0; i < 3; i++) C.rr(q, AX + 14, AY + 20 + i * 2, 8, 1, '#4a3a30'); } } : { l: u < 1.6 ? [2, 9] : [2, 12], r: u < 1.6 ? [12, 9] : Math.floor(u * 3) % 2 ? [11, 9] : [11, 10], shut: u > 1.6 })) }); } },
    wine: { d: 2.3, cond: () => Cook228.here('hailao'), line: () => '海老大嚐了一口，搬來三罈酒，說這菜不配酒可惜了。', snd: [[0.55, 'ex_eat', 0.7], [1.15, 'prop_wood', 0.8], [1.4, 'prop_wood', 0.8], [1.65, 'prop_wood', 0.9]], at: [[1.15, (S) => { S.shake = 2; }], [1.4, (S) => { S.shake = 2; }], [1.65, (S) => { S.shake = 3; }]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.7 ? {} : C.JOY(u)); C.stove(g, S); C.dish(g, S, { left: Math.max(0.67, C.guest(g, S, 'hailao', u, 0.55, 1.0, { x: 86, r: u < 1.7 ? [12, 7 + Math.floor(u * 8) % 2 * 3] : [10, 9], l: [2, 12], mouth: u > 1.7 && Math.floor(u * 4) % 2 ? '#7a2a20' : null })) });
        [[72, 69, 1.0], [88, 69, 1.25], [80, 55, 1.5]].forEach(([x, y, t]) => { const k = C.sg(u, t, t + 0.15); if (k) Cook250.wine(g, x, y - (1 - k * k) * 30); });
      } },
    haul: { d: 2.3, cond: () => Cook228.here('qiushui'), line: () => '秋水嚐了一口，把今天的魚全倒在灶邊，要你再做一盤。', snd: [[0.55, 'ex_eat', 0.7], [1.2, 'st_fishpail'], [1.5, 'st_flop', 0.8], [1.9, 'st_flop', 0.6]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.3 ? {} : { l: [0, 8], r: [11, 8], y: u < 1.45 ? 63 : 65 }); C.stove(g, S); C.dish(g, S, { left: Math.max(0.67, C.guest(g, S, 'qiushui', u, 0.55, 1.0, u < 1.55 ? { x: 86, r: [12, 8], l: [6, 8] } : { x: 86, l: [2, 12], r: [11, 9 + Math.floor(u * 3) % 2], shut: Math.floor(u * 2) % 4 === 0 })) });
        if (u > 1.0 && u < 1.55) { g.save(); try { g.translate(82, 38); g.rotate(-0.5 - C.sg(u, 1.05, 1.25) * 1.5); g.scale(0.8, 0.8); Cook250.tub(g, 0, 8); } finally { g.restore(); } }
        [[60, 63], [72, 64], [84, 63], [66, 59], [78, 59], [73, 54]].forEach(([x, y], i) => { const k = C.sg(u, 1.2 + i * 0.05, 1.4 + i * 0.05); if (k) Cook250.fish(g, x, y - (1 - k) * 22 - (Math.floor(u * 7 + i * 2) % 5 === 0 ? 2 : 0), i % 2 ? 1 : -1, 1.5, ['#6aa0c8', '#e08a50', '#8ab46a', '#b88ac0', '#5a90b8', '#e0b050'][i]); });
      } },
    dance: { d: 2.3, cond: () => Cook228.here('hongxiao'), line: () => '紅綃嚐了一口，揮著彩帶繞著灶台跳起舞來。', snd: [[0.55, 'ex_eat', 0.7], [1.1, 'prop_cloth', 0.9], [1.5, 'st_clap2', 0.5], [1.9, 'prop_cloth', 0.8]],
      draw(g, S, u, C) {
        const on = u > 1.05, a = (u - 1.05) * 2.6, x = 82 + Math.round(Math.sin(a) * 5); C.me(g, S, !on ? {} : { l: Math.floor(u * 5) % 2 ? [4, 9] : [2, 9], r: Math.floor(u * 5) % 2 ? [7, 9] : [9, 9] }); C.stove(g, S); let left = 0.67; if (!on) left = Math.max(0.67, C.guest(g, S, 'hongxiao', u, 0.55, 1.05, {})); C.dish(g, S, { left });
        if (on) { const f = Math.cos(a * 2) > 0; C.who(g, S, 'hongxiao', { x, y: 65 - Math.round(Math.abs(Math.sin(a * 2)) * 4), flip: f, l: f ? [0, 6] : [1, 9], r: f ? [11, 9] : [12, 6], shut: 1 }); for (let i = 0; i < 64; i++) { const q = i / 64, t = a * 2 - q * 5, px = 76 + Math.cos(t) * (34 - q * 6) + 4, py = 26 + Math.sin(t * 2) * 8 + q * 12; C.rr(g, px, py, 2, 3, i % 9 < 3 ? '#ffa0b4' : '#f0506c'); } C.note(g, 40 + Math.sin(u * 2) * 2, 8 + Math.sin(u * 3) * 2); }
      } },
    sea: { d: 2.5, cond: () => Cook228.here('haire'), line: () => '海若嚐了一口，過了好久才說，上次吃到這麼好的，是三百年前。', snd: [[0.55, 'ex_eat', 0.7], [1.2, 'x_hum', 0.5], [1.7, 'st_drop', 0.6]],
      back(g, S, u) { const k = Cook228.sg(u, 1.1, 1.6); if (!k) return; g.globalAlpha = 0.42 * k; Cook228.rr(g, -2, -2, 118, 56, '#1c5a8a'); g.globalAlpha = 0.16 * k; for (let i = 0; i < 5; i++) { g.fillStyle = '#c8f4ff'; g.beginPath(); const x = 8 + i * 25 + Math.sin(u + i) * 4; g.moveTo(x, -2); g.lineTo(x + 9, -2); g.lineTo(x - 4, 54); g.lineTo(x - 16, 54); g.fill(); } g.globalAlpha = k; for (let i = 0; i < 3; i++) { const q = (u * 0.16 + i * 0.37) % 1; Cook228.fish(g, 126 - q * 150, 8 + i * 12 + Math.sin(u * 2 + i) * 2, -1, 1, ['#f0b060', '#8ad0e8', '#f08aa0'][i]); } g.globalAlpha = 1; },
      draw(g, S, u, C) { C.me(g, S, u < 1.3 ? {} : { l: [1, 10], r: [10, 9] }); C.stove(g, S); C.dish(g, S, { left: Math.max(0.67, C.guest(g, S, 'haire', u, 0.55, 1.05, { l: [5, 10], r: [8, 10], shut: 1 })) }); if (u > 1.3) { const q = (u * 0.6) % 1; C.rr(g, 89, 47 + q * 16, 1, 2, '#c8f4ff'); for (let i = 0; i < 6; i++) { const w = (u * 0.3 + i / 6) % 1; g.globalAlpha = 0.7 * (1 - w); BGX.disc(g, 40 + i * 13, Math.round(60 - w * 58), 1 + i % 2, '#d8f8ff'); g.globalAlpha = 1; } } } },
    twin: { d: 2.3, cond: () => Cook228.here('mohui'), line: () => '莫回把鏡子對著盤子，說裡面那一個也想吃。', snd: [[0.6, 'ex_ting', 0.6], [1.0, 'ex_eat', 0.6], [1.6, 'ex_eat', 0.6]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.3 ? {} : { r: [10, 9] }); C.stove(g, S); C.dish(g, S); C.who(g, S, 'mohui', u < 0.45 ? C.come(u, 90) : { x: 90, flip: true, r: [11, 9], l: [5, 10], shut: u > 1.2 && Math.floor(u * 2) % 3 === 0 });
        if (u > 0.45 && S.icon) { const x = 84, y = 36, b = Math.floor(u * 6) % 2, left = Math.max(0.15, 1 - Math.max(0, u - 0.9) * 0.35), [t, e] = S.box, h = e - t, cut = Math.round((1 - left) * h * 0.6); Cook250.rod(g, x + 1, y + 11, x + 6, y + 16, '#8a5c34', 2); Cook250.mirror(g, x, y, 10, (q) => { C.rr(q, x - 11, y - 11, 22, 22, '#8ac4d8'); const im = getCharSprite(LOOKS.mohui).idle; q.drawImage(im, 0, 3, 12, 9, x - 3, y - 8, 12, 9); q.drawImage(S.icon, 0, t + cut, 16, h - cut, x - 10, y + 9 - (h - cut) * 0.7, 11, (h - cut) * 0.7); if (u > 0.9) C.rr(q, x - 1 + b, y - (b ? 0 : 2), 2, 1, S.fc); }); }
      } },
    wrong: { d: 2.4, cond: () => Cook228.here('guqu'), line: () => '顧曲邊吃邊彈，一連彈錯了三個音。', snd: [[0.55, 'ex_eat', 0.7], [1.05, 'st_string', 0.5], [1.35, 'st_string', 0.5], [1.65, 'st_string', 0.6]],
      draw(g, S, u, C) { C.me(g, S, u < 1.2 ? {} : Math.floor(u * 3) % 2 ? { r: [10, 9] } : { r: [10, 10] }); C.stove(g, S); C.dish(g, S, { left: Math.max(0.5, C.guest(g, S, 'guqu', u, 0.55, 1.05, { x: 86, l: [3, 12], r: Math.floor(u * 6) % 2 ? [9, 12] : [7, 12], shut: 1, mouth: Math.floor(u * 4) % 2 ? '#7a2a20' : null }, 4)) }); if (u > 0.5) Cook250.zither(g, 96, 58, 0, u); if (u > 1.05) for (let i = 0; i < 3; i++) { const q = ((u - 1.05 - i * 0.3) * 0.5) % 1; if (q < 0) continue; g.globalAlpha = 1 - q; g.save(); try { g.translate(80 + i * 11, 34 - q * 22); g.rotate((i - 1) * 0.5 + Math.sin(u * 4 + i) * 0.3); C.art(g, 0, 0, C.MARK.n, { x: i % 2 ? '#ff7a6a' : '#ffe070' }, 2); } finally { g.restore(); } g.globalAlpha = 1; } } },
    bloom: { d: 2.3, cond: () => Cook228.here('laohuai'), line: () => '槐伯嚐了一口，鬍子上開出一串一串的小白花。', snd: [[0.55, 'ex_eat', 0.7], [1.15, 'st_leaf', 0.8], [1.5, 'st_pop3', 0.5], [1.8, 'st_pop3', 0.5]],
      draw(g, S, u, C) { C.me(g, S, u < 1.2 ? {} : C.JOY(u)); C.stove(g, S); C.dish(g, S, { left: Math.max(0.67, C.guest(g, S, 'laohuai', u, 0.55, 1.05, { x: 82, l: [2, 12], r: [8, 12], shut: 1 })) }); for (let i = 0; i < 13; i++) { const k = C.sg(u, 1.1 + i * 0.07, 1.25 + i * 0.07); if (!k) continue; const x = 86 + (i % 5) * 3.4, y = 49 + Math.floor(i / 5) * 4 + (i % 2) * 1.5; C.rr(g, x - 1, y, 4, 2, '#ffffff'); C.rr(g, x, y - 1, 2, 4, '#ffffff'); C.rr(g, x, y, 1, 1, '#ffe070'); if (i % 3 === 0) C.rr(g, x + 2, y + 2, 2, 1, '#7ab84a'); } if (u > 1.5) for (let i = 0; i < 4; i++) { const q = (u * 0.35 + i * 0.25) % 1; C.rr(g, 78 + i * 8 + Math.sin(q * 7 + i) * 4, 20 + q * 46, 2, 2, '#ffffff'); } } },
    nap: { d: 2.3, cond: () => Cook228.here('zhongwan'), line: () => '鍾晚吃飽了，靠著灶台就睡著了。', snd: [[0.55, 'ex_eat', 0.7], [1.2, 'in_huff', 0.6], [1.9, 'in_huff', 0.4]],
      draw(g, S, u, C) { const s = Math.min(6, Math.round(C.sg(u, 1.2, 1.6) * 6)), b = Math.floor(u * 1.2) % 2; C.me(g, S, u < 1.5 ? {} : { r: [8, 9], l: [2, 12] }); C.stove(g, S); C.dish(g, S, { left: Math.max(0.34, C.guest(g, S, 'zhongwan', u, 0.5, 1.15, { x: 80 - Math.round(s / 3), sink: s + (u > 1.6 ? b : 0), l: [5, 12], r: [10, 11], shut: 1, mouth: u < 1.5 ? '#7a2a20' : null })) }); if (u > 1.6) for (let i = 0; i < 2; i++) { const q = (u * 0.4 + i * 0.5) % 1; g.globalAlpha = 1 - q * 0.8; C.art(g, 100 + q * 7, 30 - q * 20, C.MARK.z, { x: '#e8f0ff' }, 1 + Math.round(q)); g.globalAlpha = 1; } } },
    stop: { d: 2.6, cond: () => Cook228.here('shiguang'), line: () => '拾光把時辰停住，先吃了三口，才讓大家繼續動。', snd: [[0.55, 'x_formation', 0.6], [0.95, 'ex_eat', 0.6], [1.3, 'ex_eat', 0.6], [1.9, 'ex_ting', 0.6]],
      draw(g, S, u, C) {
        const on = u > 0.55 && u < 1.9, fr = Math.min(u, 0.55), J = C.JOY(on || u < 0.55 ? 0.5 : u); C.stove(g, S); const left = u < 0.9 ? 1 : Math.max(0.4, 1 - Math.floor((u - 0.9) / 0.33 + 1) * 0.2); C.dish(g, S, { left });
        C.me(g, S, u > 1.95 ? { l: [2, 12], r: [10, 9] } : Object.assign({ y: 65 - Math.round(Math.sin(Math.min(1, fr / 0.55) * Math.PI * 0.5) * 7), air: 1 }, J)); if (on) { g.globalAlpha = 0.45; C.rr(g, -2, -2, 118, 76, '#8a92a8'); g.globalAlpha = 1; for (let i = 0; i < 7; i++) C.rr(g, 34 + i * 9, 10 + (i * 13) % 22, 2, 2, '#ffe9a8'); }
        if (on && u > 0.85) C.munch(g, S, 'shiguang', 82, u, {}); else C.who(g, S, 'shiguang', u < 0.45 ? C.come(u, 82) : { x: 82, flip: true, r: [12, 7], l: [2, 12], shut: u > 1.9 }); if (u > 0.4 && (u < 0.85 || u > 1.8)) Cook250.glass(g, 79, 32, 0, 0.5); else if (on) Cook250.glass(g, 108, 60, 90, 0.5); if (u > 2.0) C.mark(g, S.cx + 9, 13, '?');
      } },
    line: { d: 2.3, line: () => '巷子裡的小孩聞到香味，端著碗排成了一排。', snd: [[0.1, 'st_run', 0.6], [1.0, 'prop_cup', 0.6], [1.25, 'prop_cup', 0.6], [1.5, 'prop_cup', 0.6]],
      draw(g, S, u, C) { C.me(g, S, u < 0.9 ? {} : { l: [2, 12], r: Math.floor(u * 3) % 2 ? [12, 8] : [12, 9] }); C.stove(g, S); C.dish(g, S); for (let i = 2; i >= 0; i--) { const k = C.sg(u, i * 0.18, 0.55 + i * 0.18), x = 82 + i * 11 + (1 - k) * 50, hop = k < 1 ? Math.floor(u * 12 + i) % 2 * 2 : Math.floor(u * 3 + i) % 3 === 0 ? 2 : 0; if (k <= 0) continue; Cook250.passer(g, S, i, 'kid', x, 67 - hop, 1.5, true); C.bowl(g, x + 1, 57 - hop - (k >= 1 && Math.floor(u * 3 + i) % 3 === 0 ? 3 : 0), '#ffffff', 0); } } },
    // ---------- 製藥 ----------
    moon: { brew: 1, d: 2.3, line: () => '藥倒進碗裡，碗底浮出一個小小的月亮。', snd: [[0.2, 'st_pour', 0.6], [0.9, 'ex_ting', 0.6], [1.4, 'x_hum', 0.35]],
      draw(g, S, u, C) { const k = C.sg(u, 0.85, 1.6), y = 48 - k * 20 + Math.sin(u * 2) * 1.2; C.stove(g, S); if (k) BGX.glow(g, 63, y, 18 + Math.sin(u * 2) * 2, '#e8f0ff', 0.6 * k); C.me(g, S, u < 0.8 ? { r: [12, 9], l: [2, 12] } : { r: [9, 9], l: [3, 9] }); C.rr(g, 51, 44, 24, 2, '#b8d8f0'); C.rr(g, 50, 45, 26, 3, '#f4f0e4'); C.rr(g, 52, 48, 22, 2, '#d8d4c8'); C.rr(g, 56, 50, 14, 1, '#a8a498'); C.rr(g, 54, 47, 2, 1, '#5a86c8'); C.rr(g, 62, 47, 2, 1, '#5a86c8'); C.rr(g, 70, 47, 2, 1, '#5a86c8'); if (k) { BGX.disc(g, 63, Math.round(y), 2 + Math.round(k * 4), '#fffbe0'); BGX.disc(g, 61, Math.round(y) - 1, 1, '#e8dcb0'); C.rr(g, 65, y + 1, 2, 1, '#e8dcb0'); } if (u > 1.6) for (let i = 0; i < 4; i++) if (Math.floor(u * 2.5 + i) % 3) C.star(g, [46, 82, 52, 78][i], [24, 18, 12, 36][i], '#d8e8ff', 1); } },
    puff: { brew: 1, d: 2.3, cond: () => Cook228.here('jiu'), line: () => '胡九娘只舔了一小口，九條尾巴蓬了一倍。', snd: [[0.6, 'ex_drink', 0.6], [1.15, 'appear', 0.7], [1.4, 'prop_cloth', 0.6]],
      draw(g, S, u, C) { C.me(g, S, u < 1.15 ? {} : Object.assign({ x: S.cx - 3 }, C.JOY(u))); if (u > 1.1) C.tails(g, 92, 50, u, false, 0.18, 7, 16 + Math.min(18, (u - 1.1) * 45)); C.stove(g, S); C.dish(g, S); if (u < 0.45) C.who(g, S, 'jiu', C.come(u, 82)); else if (u < 1.05) Cook250.sip(g, S, 'jiu', 82, '#c89a5a'); else C.who(g, S, 'jiu', { x: 82, flip: true, l: [3, 10], r: [8, 9], y: u < 1.2 ? 63 : 65, shut: u > 1.5 }); if (u > 1.5) C.hearts(g, 76, 26, u, 2); } },
    bend: { brew: 1, d: 2.3, cond: () => Cook228.here('shan'), line: () => '鐵山喝了一碗，隨手就把一根鐵條折彎了。', snd: [[0.6, 'bs_gulp', 0.4], [1.2, 'x_rumble', 0.5], [1.55, 'in_spar', 0.8]], at: [[1.55, (S) => { S.shake = 3; Forge217.spark(S, 10, 94, 46); }]],
      draw(g, S, u, C) { C.me(g, S, u < 1.5 ? {} : { l: [0, 8], r: [11, 8] }); C.stove(g, S); C.dish(g, S); const k = C.sg(u, 1.2, 1.6), b = u > 1.2 && u < 1.6 ? Math.floor(u * 20) % 2 : 0; if (u < 0.45) C.who(g, S, 'shan', C.come(u, 82)); else if (u < 1.05) Cook250.sip(g, S, 'shan', 82, '#c89a5a'); else { C.who(g, S, 'shan', { x: 82 + b, flip: true, l: [1, 9], r: [11, 9], shut: u > 1.2 && u < 1.6 }); for (let i = -15; i <= 15; i++) { const q = Math.abs(i) / 15; C.rr(g, 94 + i * (1 - k * 0.35) + b, 50 - q * q * k * 15, 2, 3, i % 6 ? '#8a909c' : '#a8aeb8'); C.rr(g, 94 + i * (1 - k * 0.35) + b, 50 - q * q * k * 15, 2, 1, '#d8dce4'); } } } },
    drip: { brew: 1, d: 2.3, cond: () => Cook228.here('yaoguang'), line: () => '瑤光滴了一點星光進去，整份藥都在發亮。', snd: [[0.75, 'st_drop', 0.6], [1.05, 'ex_ting', 0.8], [1.5, 'x_hum', 0.4]], at: [[1.05, (S) => Forge217.spark(S, 12, 63, 36)]],
      draw(g, S, u, C) { const k = C.sg(u, 0.75, 1.05), on = u > 1.05; C.stove(g, S); if (on) BGX.glow(g, 63, 34, 24 + Math.sin(u * 3) * 3, '#c8d8ff', 0.7); C.me(g, S, !on ? {} : C.JOY(u)); C.dish(g, S); C.who(g, S, 'yaoguang', u < 0.45 ? C.come(u, 80) : { x: 80, flip: true, r: u < 1.2 ? [12, 5] : [11, 9], l: [2, 11], shut: u > 1.2, y: 65 - (on ? 2 + Math.round(Math.sin(u * 2)) : 0), air: on }); if (u > 0.5 && k < 1) C.star(g, 70 - k * 7, 32 + k * 6 - (u < 0.75 ? 3 : 0), '#ffffff', 2); if (on) for (let i = 0; i < 7; i++) { const a = u * 1.3 + i * 0.9; C.star(g, 63 + Math.cos(a) * 22, 32 + Math.sin(a) * 9, i % 2 ? '#fff0b0' : '#d8e8ff', i % 3 ? 1 : 2); } } },
    cane: { brew: 1, d: 2.3, cond: () => Cook228.here('sunpo'), line: () => '孫婆婆喝了一碗，拐杖一扔，原地跳了三下。', snd: [[0.6, 'ex_drink'], [1.15, 'clatter', 0.6], [1.35, 'in_stool', 0.45], [1.7, 'in_stool', 0.45], [2.05, 'in_stool', 0.45]],
      draw(g, S, u, C) { const q = (u - 1.3) / 0.35, h = u > 1.3 ? Math.abs(Math.sin((q % 1) * Math.PI)) * 9 : 0, k = C.sg(u, 1.1, 1.45); C.me(g, S, u < 1.2 ? {} : C.JOY(u)); C.stove(g, S); C.dish(g, S); if (u < 0.45) C.who(g, S, 'sunpo', C.come(u, 82)); else if (u < 1.05) Cook250.sip(g, S, 'sunpo', 82, '#c89a5a'); else C.who(g, S, 'sunpo', { x: 82, y: 65 - Math.round(h), air: h > 3, flip: true, l: [1, 7], r: [11, 7], shut: 1 }); if (u < 1.1) Cook250.rod(g, (u < 0.45 ? C.come(u, 82).x : 82) + 24, 44, (u < 0.45 ? C.come(u, 82).x : 82) + 24, 66, '#c09058', 2); else { const a = k * 4.7; Cook250.rod(g, 108 + Math.cos(a) * 10 - k * 4, 56 + k * 11 - Math.sin(k * Math.PI) * 26 - Math.sin(a) * 10 * (1 - k), 108 - Math.cos(a) * 10 - k * 4, 56 + k * 11 - Math.sin(k * Math.PI) * 26 + Math.sin(a) * 10 * (1 - k), '#c09058', 2); } } },
  },
};
Object.assign(Cook228.GAG, Cook250.GAG); Object.assign(Cook228.CHEER, Cook250.CHEER);
if (typeof window !== 'undefined') window.Cook250 = Cook250;
