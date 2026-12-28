// ===== 這一包：介面（第七包）=====
// ui-06 超過 600 KB 以後開的。現在放的是劇情的走位：後話、提示、七夕夜。寫法跟 ui-06 的 PLAY140、PLAY197、PLAY198 一樣

// ===== [v198afterstage] 後話和提示的走位 =====
// 用途：2026-12-24 全劇情精查，接在 ui-06 的 [v198stage] 後面：夥伴後話（story-10、story-11 的 AFTER171）在客棧裡演的那幾場，和兩段提示小場景
(function () {
  const { cast, iff, go, near, from, fx, mark, snd, scene, porter, E } = Play140.H;
  Play140.S.unshift(
    // ---------- 後話（前半） ----------
    // 後話前半（阿蓮、蘇嵐、鐵兒、白墨、青苗、槐伯、鐵山、阿牛、孫婆婆、九娘、玄塵、金鈴、沈硯、墨羽）在客棧裡演的那幾場
    //   桌子、粥鍋、驢車、白狼這些東西畫在 art-08 的 v198bg；本人一定在場，所以用不檢查在不在的 put5／go5（出門那幾場演的時候人已經算不在客棧）
    ...(() => {
      const put5 = (...L) => L.flatMap(([id, x, y, d, pose]) => [['put', id, { x, y }], ...(d ? [['face', id, d]] : []), ...(pose ? [[pose, id]] : [])]);
      const go5 = (id, x, y, face, o) => ['go', id, { x, y }, Object.assign({ face }, o || {})];
      const to5 = (id, who, dx, dy, face, o) => ['go', id, ['near', who, dx, dy], Object.assign({ face }, o || {})];
      const come5 = (id, x0, y0, x, y, face, o) => ['seq', ['show', id, { x: x0, y: y0 }], go5(id, x, y, face, o)];   // 從畫面裡的某個地方走出來
      const door5 = (id, x, y, face, o) => ['in', id, { x, y }, Object.assign({ face }, o || {})];   // 從店門（場景的入口）走進來
      const em = (id, k, s) => ['emote', id, k, s || 1.8], it = (id, k, s) => ['item', id, k, s || 2.6], low = (id, s) => ['droop', id, s || 2];
      const seq = (...a) => ['seq', ...a], w = (s) => ['wait', s];
      const crew = (P, ...no) => State.joined().filter((k) => k !== 'player' && !no.includes(k) && Fest196.av(k)).slice(0, P.length).map((k, i) => [k, ...P[i]]);
      const X5 = (e, extras, more) => Object.assign(e, extras ? { extras } : {}, more || {});
      // 灶房裡的戲要清場：別的夥伴移到大堂
      const out5 = (...stay) => State.joined().filter((k) => k !== 'player' && !stay.includes(k) && Stage140.S.ents.some((e) => e.id === k && !e.gone && (e.x > 246 || (e.x > 208 && e.y > 138)))).map((k, i) => ['put', k, { x: 128 + (i % 4) * 20, y: 132 - Math.floor(i / 4) * 24 }]);
      return [
        // ---------- 阿蓮：許婆的壽宴 ----------
        E(/一輛驢車停在了門口/, 'front', undefined, {}, () => put5(['p:g5cart', 84, 170], ['o:趕車人', 134, 160, 'R'], ['player', 164, 150, 'L']), [
          [/以前替許婆送過包袱/, [['bow', 'o:趕車人']], 'with'],
          [/許婆？她身子還好嗎/, [['in', 'lian', { x: 180, y: 156 }, { from: 'door', face: 'L' }]]],
          [/看什麼都是一團霧/, [['headshake', 'o:趕車人']]],
          [/想再看一回小姐掌勺/, [em('lian', '!')]],
          [/半空中，忘了放下/, [low('lian', 2.4)], 'with'],
          [/我在鎮上待兩天才回南邊/, [go5('o:趕車人', 146, 160, 'R')]],
          [/謝謝大叔/, [['bow', 'lian']]]]),
        E(/阿蓮在灶房裡擦刀/, 'f1', undefined, {}, () => put5(['lian', 276, 126, 'R'], ['player', 238, 172, 'R']), [
          [/翻過來擦另一面/, [it('lian', 'blade', 3), seq(w(0.9), go5('player', 258, 134, 'R'), ['face', 'lian', 'L'])], 'with'],
          [/在林家的灶房燒了一輩子的火/, [low('lian', 1.8)]],
          [/看阿蓮做一桌菜/, [seq(['face', 'lian', 'R'], w(0.6), ['face', 'lian', 'L'])]],
          [/船錢要五百文/, [low('lian', 2)]],
          [/船錢我出/, [['nod', 'player']]],
          [/你把五百文交給阿蓮/, [['give', 'player', 'lian', 'coin']], 'with'],
          [/船要走好幾天/, [['face', 'lian', 'R']]],
          [/阿蓮想去碼頭接她/, [['face', 'lian', 'L']]]]),
        E(/許婆坐在灶房門口的小板凳上/, 'f1', undefined, {}, () => put5(['o:許婆', 254, 168, 'R', 'sitOwn'], ['lian', 290, 158, 'R'], ['player', 214, 166, 'R']), [
          [/小姐切菜的聲音/, [['nod', 'o:許婆']]],
          [/妳這次要多住幾天喔/, [go5('lian', 274, 162, 'L')]],
          [/那得給許婆做個壽/, [em('player', '!'), go5('player', 234, 168, 'R')]],
          [/做什麼壽/, [['headshake', 'o:許婆']]],
          [/等許婆回房以後/, [low('lian', 2), seq(['stand', 'o:許婆'], go5('o:許婆', 206, 152, 'L'), ['fade', 'o:許婆'])], 'with'],
          [/連壽桃都不敢捏/, [go5('lian', 254, 164, 'L'), low('lian', 2.4)]],
          [/阿蓮想替她做一桌/, [['nod', 'lian']]],
          [/壽桃要用真的蟠桃/, [em('lian', '!')]]]),
        E(/大堂正中間擺了一張圓桌/, 'f1', undefined, {}, () => put5(['p:g5round', 136, 146], ['o:許婆', 136, 122, 'R'], ['player', 98, 140, 'R'], ['lian', 262, 128, 'L']).concat(cast(crew([[176, 140, 'L'], [110, 126, 'R'], [164, 124, 'L'], [188, 130, 'L']], 'lian'))), [
          [/壽星先動筷子/, [['nod', 'player']]],
          [/阿蓮端出最後一道菜/, [it('lian', 'bowl', 4), seq(go5('lian', 158, 154, 'L'), fx({ g5feast: 1 }))], 'with'],
          [/……千絲豆腐/, [em('o:許婆', '!')]],
          [/撈起一根，?對著燈看/, [['bow', 'o:許婆'], it('o:許婆', 'bowl', 2.8)], 'with'],
          [/這孩子切得比我小時候還好/, [['face', 'o:許婆', 'lian']]],
          [/爹說過這種話/, [em('lian', '!')]],
          [/說了她就不練了/, [['headshake', 'o:許婆']]],
          [/把面前的筷子擺齊/, [low('lian', 3)], 'with'],
          [/阿蓮還是會一直練的啊/, [em('lian', '淚', 3)]],
          [/案子翻過來了/, [['nod', 'o:許婆']]],
          [/這碗湯，?比老婆子/, [it('o:許婆', 'bowl', 2.4)]],
          [/留下來吃了壽桃/, [it('o:許婆', 'fruit', 3), it('player', 'fruit', 3), seq(w(0.6), ['jump', 'lian'])], 'with'],
          [/寫在一張小字條上/, [it('lian', 'paper', 3), seq(['fade', 'o:許婆'])], 'with']]),
        // ---------- 蘇嵐：蘇家村的兩文錢 ----------
        E(/挑著擔子的貨郎進門吃早飯/, 'f1', undefined, {}, () => put5(['o:鄰桌的客人', 214, 118, 'L'], ['qing', 238, 172, 'L']), [
          [/挑著擔子的貨郎進門吃早飯/, [seq(door5('o:貨郎', 190, 134, 'R'), ['put', 'p:g5pack', { x: 158, y: 146 }])], 'with'],
          [/蘇嵐替他端麵/, [['give', 'qing', 'o:貨郎', 'bowl']], 'with'],
          [/冬天施粥，施了快二十年了/, [em('qing', '!')]],
          [/這粥是施不了幾年了/, [['headshake', 'o:貨郎']]],
          [/蘇嵐還站在桌邊/, [em('qing', '…', 3), seq(['hide', 'p:g5pack'], ['out', 'o:貨郎'])], 'with']]),
        E(/蘇嵐坐在後院的石階上/, 'rest', undefined, {}, () => put5(['qing', 50, 96, 'R', 'sitLow'], ['player', 128, 112, 'L']), [
          [/蘇嵐坐在後院的石階上/, [it('qing', 'token', 2.8), go5('player', 74, 100, 'L')], 'with'],
          [/你也聽到了吧/, [['nod', 'player']]],
          [/連一聲謝謝都沒說過/, [low('qing', 2.4)]],
          [/我想去蘇家村一趟/, [['stand', 'qing']]],
          [/鬃毛一年到頭都在燒/, [em('qing', '!')]],
          [/帶我一起去好不好/, [['jump', 'qing']]]]),
        E(/蘇嵐頂著兩個黑眼圈下樓/, 'f1', undefined, {}, () => put5(['player', 132, 152, 'L']), [
          [/蘇嵐頂著兩個黑眼圈下樓/, [seq(come5('qing', 26, 74, 112, 150, 'R'), it('qing', 'bundle', 2.4))], 'with'],
          [/有一點醜啦/, [em('qing', '汗', 2)]],
          [/護腰一邊鬆、一邊緊/, [['give', 'qing', 'player', 'bundle']], 'with'],
          [/路上小心/, [['give', 'player', 'qing', 'bundle']]],
          [/揮了揮手，?出了門/, [seq(['jump', 'qing'], ['out', 'qing'])], 'with']]),
        E(/蘇嵐回來了/, 'f1', undefined, {}, () => [['hide', 'qing'], ...put5(['player', 136, 158, 'L'])], [
          [/蘇嵐回來了/, [door5('qing', 114, 162, 'R')], 'with'],
          [/護腰大娘收下了/, [['jump', 'qing']]],
          [/裡面是兩枚磨得發亮/, [it('qing', 'coin', 3.4)], 'with'],
          [/坐在灶邊削一把小木劍/, [it('qing', 'blade', 2.4)]],
          [/桌上多了兩文錢/, [it('qing', 'coin', 2.4)]],
          [/就把這兩文錢交給我了/, [low('qing', 1.8)]],
          [/^……嗯。$/, [low('qing', 2), em('qing', '淚', 2.4)]],
          [/兩文錢，收了十九年/, [it('qing', 'coin', 2.4)]],
          [/大娘又不知道我會不會回來/, [em('qing', '淚', 2.4)]],
          [/這次換我煮粥給她喝/, [['jump', 'qing']]],
          [/明年冬天大概就不施粥了/, [['headshake', 'qing']]],
          [/也擺一鍋粥好不好/, [['jump', 'qing']]],
          [/挑個日子，?就擺在門口/, [['nod', 'player']]]]),
        E(/客棧門口架起了一口大鍋/, 'front', 480, {}, () => put5(['p:g5pot', 196, 162], ['qing', 164, 160, 'R'], ['player', 144, 156, 'R']), [
          [/粥我來端/, [['jump', 'qing']]],
          [/挽起袖子守在鍋邊/, [['call', () => {   // 掌鍋的是選到的那一位
            const d = typeof UI !== 'undefined' && UI.dlg, l = d && d.lines[d.i], t = String((l && l[1]) || ''), id = State.joined().find((k) => k !== 'player' && t.startsWith(State.name(k))) || 'player';
            return [seq(go5(id, 206, 146, 'L', { run: true }), ['nod', id], ['nod', id])];
          }]], 'with'],
          [/來喝粥的人比想的還多/, [['in', 'o:等著喝粥的挑夫', { x: 234, y: 166 }, { from: 'R', face: 'L' }], ['in', 'o:抱著孩子的婦人', { x: 254, y: 160 }, { from: 'R', face: 'L', d: 0.4 }], ['in', 'o:小乞兒', { x: 272, y: 168 }, { from: 'R', face: 'L', d: 0.8 }], ['in', 'o:排隊的老伯', { x: 290, y: 162 }, { from: 'R', face: 'L', d: 1.2 }]], 'with'],
          [/蘇嵐一碗一碗地端/, [seq(go5('qing', 222, 172, 'R'), ['give', 'qing', 'o:等著喝粥的挑夫', 'bowl'], ['give', 'qing', 'o:小乞兒', 'bowl'], ['jump', 'o:小乞兒'])], 'with'],
          [/收攤的時候/, [['out', 'o:等著喝粥的挑夫', { to: 'R' }], ['out', 'o:抱著孩子的婦人', { to: 'R' }], ['out', 'o:小乞兒', { to: 'R', run: true }], ['out', 'o:排隊的老伯', { to: 'R' }], seq(go5('qing', 164, 164, 'L'), it('qing', 'coin', 2.6))], 'with'],
          [/我都有個吃過飯的地方/, [['nod', 'qing']]],
          [/我們再擺一鍋好不好/, [['jump', 'qing']]]]),
        // ---------- 鐵兒：沒有劍的劍鞘 ----------
        X5(E(/靠窗那桌坐著一位女客/, 'f1', undefined, {}, () => put5(['o:女客', 192, 88, 'L'], ['player', 112, 134, 'R']), [
          [/她就停下筷子/, [em('o:女客', '…', 3)], 'with'],
          [/這件事得讓鐵兒知道/, [['face', 'player', 'o:女客']]],
          [/你跑到後院，鐵兒正在爐邊/, [seq(['out', 'player', { to: 'kitchen', run: true }], ['hide', 'o:女客'], w(0.3), ['call', () => [['in', 'tie', { x: 192, y: 92 }, { from: 'kitchen', run: true, face: 'L' }], ['in', 'player', { x: 174, y: 104 }, { from: 'kitchen', run: true, face: 'R', d: 0.5 }]]])], 'with'],
          [/一個客人端著湯從旁邊擠過來/, [go5('player', 150, 116, 'R'), seq(['show', 'o:端著湯的客人', { x: 206, y: 140 }], it('o:端著湯的客人', 'bowl', 3), go5('o:端著湯的客人', 126, 140, 'L')), seq(w(1.2), go5('player', 144, 104, 'L'))], 'with'],
          [/靠窗那張桌子已經空了/, [['fade', 'o:女客'], em('tie', '!'), em('player', '!')], 'with'],
          [/你趕緊去後院叫鐵兒/, [['fade', 'o:端著湯的客人'], seq(['out', 'player', { to: 'kitchen', run: true }], ['call', () => [['in', 'tie', { x: 192, y: 92 }, { from: 'kitchen', run: true, face: 'L' }], ['in', 'player', { x: 174, y: 104 }, { from: 'kitchen', run: true, face: 'R', d: 0.5 }]]])], 'with'],
          [/碗底壓著麵錢/, [it('player', 'coin', 2)], 'with'],
          [/這是我爹的鑿紋/, [it('tie', 'blade', 2.6)]],
          [/鐵兒捧起劍鞘/, [low('tie', 2.8), it('tie', 'blade', 3)], 'with'],
          [/爹就先把鞘做好了/, [['face', 'tie', 'player']]],
          [/怎麼會在她身上/, [em('tie', '?')]],
          [/劍鞘就擱在爐邊，她打一下鐵/, [scene('rest', [['tie', 166, 84, 'R'], ['player', 118, 104, 'R']], [['practice', 'tie', 'forge', 4]])], 'with']]), { 'o:女客': { skin: '#e8c8a8', hair: '#a8a4a8', style: ['long', 'pin'], acc: '#7a8aa0', cloth: '#5a6880', clothS: '#3e4a5e', accent: '#c8d0dc', pants: '#363c48' } }),
        E(/後院的爐子沒有生火。鐵兒坐在爐邊/, 'rest', undefined, {}, () => put5(['tie', 164, 70, 'L', 'sitOwn'], ['player', 72, 100, 'R']), [
          [/後院的爐子沒有生火/, [it('tie', 'blade', 3), seq(go5('player', 150, 98, 'R'))], 'with'],
          [/我想了一整晚/, [em('tie', '淚', 2.4)]],
          [/一定有她的理由/, [low('tie', 2)]],
          [/她往哪裡去了/, [['stand', 'tie']]],
          [/陪我去碼頭問問好不好/, [['bow', 'tie']]]]),
        E(/鐵兒踩著梯子，把橫樑上/, 'f1', undefined, {}, () => put5(['p:g5ladder2', 150, 55], ['tie', 150, 56, 'R'], ['player', 126, 92, 'R']), [
          [/鐵兒踩著梯子/, [seq(it('tie', 'blade', 1.6), go5('tie', 150, 96, 'L'))], 'with'],
          [/她把劍往鞘裡推/, [it('tie', 'blade', 3), ['flash', '#eaf4ff', 0.35, { d: 1.2 }]], 'with'],
          [/長短寬窄一次都沒動過/, [low('tie', 2)]],
          [/把收進鞘裡的劍掛回橫樑/, [seq(go5('tie', 150, 56, 'R'), it('tie', 'blade', 1), go5('tie', 150, 104, 'L'))], 'with'],
          [/一起做完的吧/, [em('tie', '淚', 2.6)]],
          [/^算。$/, [['nod', 'player']]],
          [/有個常來的客人抬頭看了一眼/, [['hide', 'p:g5ladder2'], ['out', 'tie', { to: 'kitchen' }], seq(door5('o:常來的客人', 118, 126, 'R'), em('o:常來的客人', '?', 2))], 'with']]),
        // ---------- 白墨：青石村來的考生 ----------
        E(/背著書箱的少年站在櫃檯前/, 'f1', undefined, {}, () => put5(['mo', 79, 154, 'R'], ['player', 130, 158, 'L']), [
          [/背著書箱的少年站在櫃檯前/, [seq(door5('o:少年', 110, 168, 'L'), it('o:少年', 'coin', 2.4))], 'with'],
          [/那我再去別處問問/, [low('o:少年', 1.8)]],
          [/少年轉身要走，眼睛卻停在/, [seq(go5('o:少年', 52, 172, 'L'), ['face', 'o:少年', 'R'], em('o:少年', '!'))], 'with'],
          [/那本……是「青石村賑糧」嗎/, [go5('o:少年', 110, 168, 'L')]],
          [/認得這本帳/, [em('mo', '!')]],
          [/第十七個名字是我爺爺/, [low('o:少年', 2)]],
          [/在下的父親記的/, [it('mo', 'book', 2.6)]],
          [/盤纏一路省著用/, [em('o:少年', '汗', 2)], 'with'],
          [/讓他住下吧/, [['nod', 'player']]],
          [/深深作了一個揖/, [['face', 'o:少年', 'R'], seq(['bow', 'o:少年'], ['face', 'o:少年', 'L'], ['bow', 'o:少年'])], 'with'],
          [/三更都敲過了，帳房的燈還亮著/, [it('mo', 'book', 3), ['nod', 'o:少年']], 'with']]),
        X5(E(/少年上路的前一晚，打烊以後，白墨拿著一篇文章/, 'f1', undefined, {}, () => put5(['player', 144, 152, 'L']), [
          [/少年上路的前一晚/, [seq(come5('mo', 26, 74, 122, 150, 'R'), it('mo', 'paper', 2))], 'with'],
          [/這是他這幾天練的策論/, [['give', 'mo', 'player', 'paper']]],
          [/文章寫的是九年前的大旱/, [it('player', 'paper', 3)], 'with'],
          [/村裡的糧倉還是空的/, [low('player', 2.4)], 'with'],
          [/在下落榜三次/, [low('mo', 2)]],
          [/該不該叫他也這樣寫/, [['headshake', 'mo']]],
          [/家父要是還在/, [low('mo', 2)]],
          [/白墨親自端上桌/, [['cut', ...put5(['p:g5tea1', 142, 156], ['o:少年', 142, 138, 'R'], ['mo', 112, 146, 'R'], ['player', 178, 150, 'L']), fx({ g5tea: 2 })], seq(w(0.5), it('mo', 'bowl', 2.4))], 'with'],
          [/我一定不給青石村丟臉/, [['nod', 'o:少年']]],
          [/不要想青石村，也不要想在下/, [['headshake', 'mo']]],
          [/少年吃得一粒米都不剩/, [seq(['bow', 'o:少年'], go5('o:少年', 60, 116, 'L'), ['fade', 'o:少年'])], 'with']]), { get 'o:少年'() { return AFTER171_NPC.boy.look; } }),
        E(/驛站送來一封信，信封上寫著「雲來客棧　白先生收」/, 'f1', undefined, {}, () => put5(['mo', 79, 154, 'R'], ['player', 132, 158, 'L']), [
          [/驛站送來一封信/, [seq(door5('o:驛站的人', 110, 168, 'L'), ['give', 'o:驛站的人', 'mo', 'paper'])], 'with'],
          [/是他寄來的/, [it('mo', 'paper', 2.4), ['out', 'o:驛站的人']]],
          [/白墨拆開信，?從頭看到尾/, [seq(low('mo', 1.6), ['give', 'mo', 'player', 'paper'])], 'with'],
          [/白墨拆開信，看到第二行/, [it('mo', 'paper', 2.4), seq(w(1), em('mo', '♪'))], 'with'],
          [/^信上說，?他照著自己看到的寫了/, [it('player', 'paper', 2.8)], 'with'],
          [/^信上說，?他考上了/, [it('mo', 'paper', 2.8)], 'with'],
          [/他要回來了……/, [em('mo', '!')]],
          [/從筆筒裡拿出那支用了很多年的筆/, [it('mo', 'pole', 2.8)], 'with'],
          [/寫不了幾年就壞/, [['headshake', 'mo']]],
          [/陪在下去一趟摘星台吧/, [['bow', 'mo']]]]),
        E(/少年背著書箱出現在客棧門口/, 'front', undefined, {}, () => put5(['mo', 168, 152, 'L'], ['player', 190, 158, 'L']), [
          [/少年背著書箱出現在客棧門口/, [['in', 'o:少年', { x: 136, y: 156 }, { from: 'L', face: 'R' }]], 'with'],
          [/把一支新筆交到少年手上/, [['give', 'mo', 'o:少年', 'pole']], 'with'],
          [/屋頂塌了一半/, [em('o:少年', '!')]],
          [/那是家父常說的話/, [low('mo', 2.2)]],
          [/我手上一定還有一本/, [it('o:少年', 'book', 2.4)]],
          [/在下等著看/, [['nod', 'mo']]],
          [/背起書箱走了/, [seq(['bow', 'o:少年'], ['out', 'o:少年', { to: 'R' }])], 'with'],
          [/在下也算教過一個學生了/, [['face', 'mo', 'player']]],
          [/把少年的信夾進了那本舊帳/, [scene('f1', [['mo', 79, 154, 'R'], ['player', 112, 160, 'L']], [it('mo', 'paper', 1.4), it('mo', 'book', 3)])], 'with']]),
        // ---------- 青苗：替走路的人響 ----------
        E(/門板都上好了，外頭才有人拍門/, 'f1', undefined, {}, () => put5(['player', 86, 142, 'L'], ['miao', 150, 148, 'L']), [
          [/外頭才有人拍門/, [snd('knock'), go5('player', 54, 160, 'L')], 'with'],
          [/門外是個挑擔子的貨郎/, [door5('o:貨郎', 34, 170, 'R')], 'with'],
          [/先進來烤火/, [go5('player', 106, 154, 'R'), go5('o:貨郎', 126, 162, 'R', { d: 0.3 }), seq(w(1.8), ['put', 'p:g5pack', { x: 134, y: 178 }])]],
          [/又摸黑走回來半里路/, [['headshake', 'o:貨郎']]],
          [/比屋頂還高，老遠就看得到/, [['jump', 'miao']]],
          [/我連屋頂都沒瞧見/, [['headshake', 'o:貨郎']]],
          [/青苗張著嘴，?忘了合上/, [em('miao', '…', 2), ['hide', 'p:g5pack'], ['out', 'o:貨郎', { to: 'stairs' }], seq(w(1.4), ['out', 'miao', { to: 'kitchen', run: true }])], 'with'],
          [/她一個人跑到官道上去了/, [scene('front', [['miao', 120, 160, 'R']], [seq(go5('miao', 74, 168, 'L'), ['face', 'miao', 'R'], em('miao', '…', 3))], 1380)], 'with']]),
        E(/青苗蹲在老桃樹下，仰著頭看最低的那根樹枝/, 'rest', undefined, {}, () => put5(['p:g5bell', 262, 72], ['miao', 262, 106, 'R', 'kneel'], ['player', 170, 116, 'R']), [
          [/青苗蹲在老桃樹下/, [go5('player', 238, 110, 'R')], 'with'],
          [/青苗那天晚上在官道上站了好久喔/, [['face', 'miao', 'L']]],
          [/真的看不到/, [['headshake', 'miao']]],
          [/只響得到門口/, [low('miao', 2)]],
          [/在樹旁邊掛一盞燈呢/, [it('player', 'lamp', 2.2)]],
          [/樹旁邊不能點火/, [seq(['stand', 'miao'], ['jump', 'miao'], ['headshake', 'miao'])]],
          [/吶吶，青苗想到了/, [em('miao', '!')]],
          [/青苗去跟他要那把劍/, [['jump', 'miao']]]]),
        E(/青苗捧著一串鈴片跑到後院/, 'rest', 1260, {}, () => put5(['p:g5bell', 262, 72], ['player', 214, 114, 'L']).concat(cast([['tie', 184, 118, 'R']])), [
          [/青苗捧著一串鈴片跑到後院/, [seq(come5('miao', 46, 72, 240, 108, 'L', { run: true }), it('miao', 'bundle', 1.4))], 'with'],
          [/得一下一下練/, [['nod', 'tie']]],
          [/你搬來梯子扶著/, [['put', 'p:g5ladder2', { x: 266, y: 85 }], go5('player', 250, 114, 'R'), seq(go5('miao', 266, 112, 'R'), go5('miao', 266, 88, 'R'), fx({ g5chime: 1 }), snd('bell'))], 'with'],
          [/替走路的人響/, [['face', 'miao', 'L']]],
          [/盯著那枚生了綠鏽的小銅鈴看/, [em('miao', '…', 2.4)], 'with'],
          [/桃兒的鈴鐺會不會不喜歡呀/, [['face', 'miao', 'player']]],
          [/大的替小的喊遠一點/, [['nod', 'miao']]],
          [/劍鈴會聽到的/, [em('miao', '汗', 2)]],
          [/一陣風從官道那邊吹過來/, [mark('g5ring'), snd('bell'), w(1)], 'with'],
          [/青苗跳下梯子就往外跑/, [seq(go5('miao', 244, 112, 'L', { run: true }), go5('miao', 150, 104, 'L', { run: true }), scene('front', [['miao', 146, 160, 'L']], [seq(go5('miao', 50, 170, 'R', { run: true }), ['jump', 'miao'])], 1260))], 'with'],
          [/在這裡也聽得到/, [snd('bell'), ['jump', 'miao']]]]),
        E(/昨天半夜來拍的門/, 'f1', undefined, {}, () => put5(['p:g5pack', 206, 72], ['o:貨郎', 144, 92, 'L'], ['player', 118, 110, 'R'], ['miao', 254, 160, 'L']), [
          [/這次沒走過頭/, [go5('player', 122, 100, 'R')]],
          [/順著聲音就轉進來了/, [snd('bell'), ['nod', 'o:貨郎']]],
          [/就知道有地方睡了/, [it('o:貨郎', 'bowl', 2.4)]],
          [/兩隻手捂著嘴/, [em('miao', '♪', 3), ['jump', 'miao']], 'with'],
          [/晚上也有人來吃飯了/, [low('miao', 2)]]]),
        // ---------- 槐伯：下游的老根 ----------
        E(/腳邊放著兩筐青菜/, 'rest', undefined, {}, () => put5(['o:田嬸', 254, 108, 'R'], ['p:g5veg', 222, 124], ['player', 60, 98, 'R']), [
          [/桃樹底下站著一位老婦人/, [go5('player', 172, 100, 'R')], 'with'],
          [/這接口綁得真好/, [['face', 'o:田嬸', 'L']]],
          [/槐伯正好從田裡回來/, [seq(come5('laohuai', 116, 160, 192, 120, 'R'), em(['laohuai', 'o:田嬸'], '…', 2))], 'with'],
          [/真的是.*隔壁種菜的田家/, [['jump', 'o:田嬸']]],
          [/田家妹子……/, [em('laohuai', '!')]],
          [/根沒死。前年冒了芽/, [em('laohuai', '!')]],
          [/嘴唇動了幾下，沒有聲音/, [['tremble', 'laohuai', 2]], 'with'],
          [/老頭子知道了/, [low('laohuai', 2)]],
          [/他留田嬸吃了一碗麵/, [['fade', 'o:田嬸'], ['hide', 'p:g5veg'], seq(go5('laohuai', 262, 110, 'R'), it('laohuai', 'jar', 1.2), w(1), it('laohuai', 'jar', 1.6))], 'with']]),
        E(/槐伯坐在後院的田埂上/, 'farm', undefined, {}, () => put5(['laohuai', 172, 158, 'L', 'sitLow'], ['player', 70, 158, 'R']), [
          [/槐伯坐在後院的田埂上/, [go5('player', 148, 160, 'R')], 'with'],
          [/樂完了就開始發愁/, [low('laohuai', 2)]],
          [/又小又苦/, [['headshake', 'laohuai']]],
          [/就是後院這一棵/, [['face', 'player', 'R']]],
          [/算是回家/, [['nod', 'laohuai']]],
          [/難辦的是那塊地/, [['headshake', 'laohuai']]],
          [/繩子就先鬆，白接/, [low('laohuai', 2)]],
          [/得老頭子自己去拿/, [['stand', 'laohuai']]]]),
        E(/一股一股搓在一起/, 'rest', undefined, {}, () => put5(['laohuai', 214, 112, 'L', 'sitOwn'], ['player', 70, 98, 'R']), [
          [/一股一股搓在一起/, [it('laohuai', 'bundle', 3), go5('player', 188, 112, 'R')], 'with'],
          [/挑了一根朝南的枝/, [seq(['stand', 'laohuai'], go5('laohuai', 262, 110, 'R'), it('laohuai', 'blade', 1.4), w(0.9), it('laohuai', 'herb', 2))], 'with'],
          [/老頭子也不知道/, [low('laohuai', 2)]],
          [/老頭子坐早船去下游/, [go5('laohuai', 206, 112, 'L')]],
          [/不能比一棵樹還沒出息/, [['nod', 'laohuai']]],
          [/槐伯把枝條揣進懷裡，出了門/, [it('laohuai', 'herb', 1.6), seq(w(0.6), ['out', 'laohuai'])], 'with']]),
        E(/打烊以後，槐伯回來了。褲管上的泥/, 'f1', undefined, {}, () => [['hide', 'laohuai'], ...put5(['player', 136, 158, 'L'])], [
          [/槐伯回來了。褲管上的泥/, [door5('laohuai', 114, 162, 'R')], 'with'],
          [/^接上了。$/, [['nod', 'laohuai']]],
          [/喝了半碗熱茶/, [['cut', ...put5(['p:g5tea1', 142, 160], ['laohuai', 122, 152, 'R'], ['player', 166, 154, 'L']), fx({ g5tea: 1 })], seq(w(0.5), it('laohuai', 'cup', 2.4))], 'with'],
          [/老頭子摸樹皮的時候手抖得不像話/, [['tremble', 'laohuai', 1.4]]],
          [/老頭子說，在不在/, [['headshake', 'laohuai']]],
          [/多了一股細細的金色/, [['glow', 'laohuai', '#f0c850', 2.4]], 'with'],
          [/還好去看了/, [low('laohuai', 2)]],
          [/讓她也認認這棵樹/, [['nod', 'laohuai'], iff('miao', ['jump', 'miao'])]],
          [/你替老頭子摸摸看/, [['nod', 'laohuai']]],
          [/不成，不成/, [['headshake', 'laohuai']]],
          [/槐伯先去了一趟後院/, [scene('rest', [['laohuai', 262, 110, 'R']], [it('laohuai', 'jar', 3)])], 'with']]),
        // ---------- 鐵山：第二趟鏢 ----------
        E(/夜深了，有人拍門/, 'f1', undefined, {}, () => put5(['player', 136, 156, 'L'], ['shan', 90, 142, 'L']), [
          [/拍三下就停住/, [seq(snd('knock'), w(0.8), snd('knock'))], 'with'],
          [/鐵山去開的門/, [seq(go5('shan', 52, 158, 'L'), door5('o:周家少年', 32, 170, 'R'))], 'with'],
          [/的手怎麼了/, [em('shan', '!')]],
          [/我爹的刀丟了/, [low('o:周家少年', 2.2)]],
          [/就一個人抄了荒山的夜路/, [em('shan', '怒', 2)], 'with'],
          [/好像我後面站著誰/, [['tremble', 'o:周家少年', 1]]],
          [/一個人走夜路！還挑荒山走/, [['jump', 'shan'], em('shan', '怒', 2.4), ['quake', 0.3, 1]]],
          [/嗓門把樓上的燈都吵亮了/, [low('o:周家少年', 3)]],
          [/把走鏢的規矩從頭到尾罵了一遍/, [em('shan', '怒', 3), low('o:周家少年', 3)], 'with'],
          [/俺去熱湯/, [go5('shan', 276, 112, 'R'), go5('o:周家少年', 114, 164, 'R')], 'with'],
          [/鐵山的話卡在喉嚨裡/, [em('shan', '…', 1.4), seq(w(1), go5('shan', 160, 164, 'R'))], 'with'],
          [/坐下！湯馬上好/, [go5('shan', 276, 112, 'R'), go5('o:周家少年', 114, 164, 'R')], 'with'],
          [/少年喝了兩碗湯/, [seq(it('shan', 'bowl', 1), go5('shan', 160, 164, 'L')), seq(w(1.4), it('o:周家少年', 'bowl', 2.2)), seq(w(4.2), ['out', 'o:周家少年', { to: 'stairs' }])], 'with'],
          [/鐵山搬了張板凳坐在房門外/, [['call', () => [['scene', 'f2', { shan: { x: SCENE.F2 + 284, y: 122 } }]]], seq(w(0.8), ['sitOwn', 'shan'])], 'with']]),
        E(/鐵山在後院磨一把柴刀/, 'rest', undefined, {}, () => put5(['shan', 176, 74, 'L', 'kneel'], ['player', 72, 100, 'R']), [
          [/鐵山在後院磨一把柴刀/, [it('shan', 'blade', 4), go5('player', 150, 82, 'R')], 'with'],
          [/其實俺罵的是俺自己/, [low('shan', 2.2)]],
          [/俺那時候也當走得通/, [low('shan', 2)]],
          [/所以更氣/, [em('shan', '怒', 2)]],
          [/少了一把，?還叫什麼平安/, [['headshake', 'shan']]],
          [/那是送肉上門/, [['headshake', 'shan']]],
          [/老周的刀，?俺去拿回來/, [['stand', 'shan']]]]),
        E(/鐵山自己進了灶房/, 'f1', undefined, {}, () => put5(['p:g5knives', 144, 154], ['o:周家少年', 176, 146, 'L'], ['player', 112, 150, 'R'], ['shan', 236, 172, 'L']), [
          [/醉雞端上桌/, [it('shan', 'bowl', 3), seq(go5('shan', 144, 132, 'R'), fx({ g5table: 1 }))], 'with'],
          [/鐵山把那把單刀橫著擱在他面前/, [it('shan', 'blade', 1.4), seq(w(1), fx({ g5table: 2 }))], 'with'],
          [/^鐵山叔……$/, [low('o:周家少年', 2)]],
          [/俺還能再罵半個時辰|那天俺罵得兇/, [em('shan', '汗', 2)]],
          [/你到灶房把那把剁排骨的玄鐵刀/, [seq(go5('player', 238, 168, 'R', { run: true }), it('player', 'blade', 1.6), go5('player', 112, 150, 'R', { run: true }), fx({ g5table: 3 }))], 'with'],
          [/頭一次看到它們擺在一起/, [em('o:周家少年', '!')]],
          [/俺也十一年沒見過了/, [low('shan', 1.8)]],
          [/他每次都搶雞腿/, [['nod', 'shan']]],
          [/少年吃著吃著笑了出來/, [seq(['jump', 'o:周家少年'], low('o:周家少年', 2))], 'with']]),
        E(/少年揹著刀站在客棧門口，要回縣城了/, 'front', undefined, {}, () => put5(['o:周家少年', 142, 158, 'R'], ['shan', 168, 154, 'L'], ['player', 192, 158, 'L']), [
          [/塞到鐵山手裡/, [['give', 'o:周家少年', 'shan', 'bundle']], 'with'],
          [/每一趟都走大路/, [['nod', 'shan']]],
          [/過年我娘要/, [['nod', 'o:周家少年']]],
          [/少年走遠了/, [['out', 'o:周家少年', { to: 'L' }], it('shan', 'bundle', 2.6), seq(w(2.4), ['out', 'shan', { to: 'door' }])], 'with']]),
        // ---------- 阿牛：碼頭的跳板 ----------
        E(/一個肩膀比門板還寬的漢子擠進大堂/, 'f1', undefined, {}, () => put5(['player', 156, 146, 'L'], ['aniu', 262, 150, 'L']), [
          [/肩膀比門板還寬的漢子擠進大堂/, [door5('o:大個子挑夫', 114, 156, 'R')], 'with'],
          [/陽春麵，?兩碗/, [['face', 'o:大個子挑夫', 'R']]],
          [/^大個子！/, [go5('aniu', 134, 160, 'L', { run: true })]],
          [/我溜出來墊肚子的/, [em('o:大個子挑夫', '汗', 2)]],
          [/^俺去！/, [seq(['jump', 'aniu'], ['face', 'aniu', 'R'])]],
          [/夜裡出門，?我跟你一起去/, [['nod', 'player']]],
          [/把兩碗麵吃得連湯都不剩/, [seq(['give', 'aniu', 'o:大個子挑夫', 'bowl'], w(0.6), ['jump', 'o:大個子挑夫'], ['out', 'o:大個子挑夫'])], 'with']]),
        E(/阿牛坐在門檻上，腳邊那碗麵/, 'f1', undefined, {}, () => put5(['aniu', 252, 168, 'L', 'sitLow'], ['p:bowl', 238, 178], ['player', 160, 158, 'R']), [
          [/阿牛坐在門檻上/, [go5('player', 220, 166, 'R')], 'with'],
          [/到今天切蔥還在抖/, [['tremble', 'aniu', 1.6]]],
          [/^……嗯。$/, [low('aniu', 2)]],
          [/俺娘也會這樣說/, [['nod', 'aniu']]],
          [/在岸上等爹收工/, [low('aniu', 2.4)]],
          [/跑過去也沒有用/, [em('aniu', '淚', 3)]],
          [/碼頭又不能天天都有俺/, [['headshake', 'aniu']]],
          [/俺想起偃師地宮那個水車/, [['stand', 'aniu'], em('aniu', '!')]],
          [/一年就鏽死了/, [['headshake', 'aniu']]],
          [/可以扛很多回來/, [['jump', 'aniu']]]]),
        E(/大個子扛著一袋米站在客棧門口/, 'front', undefined, {}, () => put5(['o:大個子挑夫', 138, 158, 'R'], ['p:g5sacks', 110, 166], ['aniu', 166, 154, 'L'], ['player', 190, 158, 'L']), [
          [/絞盤搭好了！/, [['jump', 'o:大個子挑夫']]],
          [/^來！$/, [['jump', 'aniu']]],
          [/在門口站了一盞茶的工夫/, [em('aniu', '!')]],
          [/沒罵俺多管閒事吧/, [em('aniu', '汗', 2)]],
          [/那個架子結不結實/, [low('aniu', 2)]]]),
        E(/寫著「雲來客棧　阿牛收」/, 'f1', undefined, {}, () => put5(['player', 132, 156, 'R'], ['aniu', 176, 152, 'L']), [
          [/驛站送來一個小布包/, [seq(door5('o:驛站的人', 112, 166, 'R'), ['give', 'o:驛站的人', 'player', 'bundle'], ['out', 'o:驛站的人'])], 'with'],
          [/是二弟的字/, [go5('aniu', 150, 154, 'L', { run: true }), ['jump', 'aniu']]],
          [/你照著唸給他聽/, [it('player', 'paper', 3)], 'with'],
          [/是.*爹在碼頭墊肩膀用的/, [it('player', 'paper', 3), em('aniu', '!')]],
          [/就縫在娘給/, [low('aniu', 2.6)]],
          [/布包裡是一塊洗得發白的粗布/, [['give', 'player', 'aniu', 'bundle']], 'with'],
          [/這個味道俺記得/, [em('aniu', '淚', 3)]],
          [/阿牛把那塊布捂在臉上/, [low('aniu', 3), em('aniu', '淚', 3)], 'with'],
          [/針腳照/, [iff('lian', seq(['go', 'lian', { x: 174, y: 154 }, { face: 'L' }], ['give', 'aniu', 'lian', 'bundle']))]],
          [/去後院扛了兩袋米/, [scene('rest', [['p:g5sacks', 196, 118], ['aniu', 168, 116, 'R'], ['player', 130, 118, 'R'], ['lian', 108, 112, 'R']], [seq(['jump', 'aniu'], w(0.3), ['jump', 'aniu'])])], 'with']]),
        // ---------- 孫婆婆：礦坑口的一文錢 ----------
        E(/有個拄拐杖的老人，在靠窗的位子從下午坐到打烊/, 'f1', undefined, {}, () => put5(['o:老陳', 192, 90, 'L'], ['sunpo', 128, 72, 'R'], ['player', 118, 112, 'R']), [
          [/他才招手/, [['nod', 'o:老陳']], 'with'],
          [/杯子差點掉下去/, [it('sunpo', 'cup', 2), ['tremble', 'sunpo', 0.8], em('sunpo', '!')], 'with'],
          [/還是這個喝法。老陳/, [go5('sunpo', 208, 98, 'L')]],
          [/我自己都快忘了/, [['nod', 'o:老陳']]],
          [/婆婆親手沖了茶/, [seq(['give', 'sunpo', 'o:老陳', 'cup'], w(0.4), ['nod', 'o:老陳'])], 'with'],
          [/那哪是因為出了汗/, [['headshake', 'o:老陳']]],
          [/拿抹布把同一塊桌/, [em('sunpo', '…', 2.6)], 'with'],
          [/當是自己的茶好呢/, [low('sunpo', 2.2)]],
          [/我們也是真的渴/, [['nod', 'o:老陳']]],
          [/就在那塊板子上看過自己的名字/, [low('o:老陳', 2.2)]]]),
        E(/孫婆婆坐在大堂靠窗的角落/, 'f1', undefined, {}, () => put5(['sunpo', 192, 90, 'L'], ['player', 118, 118, 'R']), [
          [/孫婆婆坐在大堂靠窗的角落/, [it('sunpo', 'bundle', 3), go5('player', 168, 114, 'R')], 'with'],
          [/連一聲謝都沒說過/, [low('sunpo', 2)]],
          [/只想得起一半/, [['headshake', 'sunpo']]],
          [/描得跟雞爪子一樣/, [em('sunpo', '♪', 2)]],
          [/婆婆的字，婆婆自己認得/, [['nod', 'sunpo']]],
          [/^那可不行喲/, [['headshake', 'sunpo']]],
          [/還是你懂婆婆/, [['nod', 'sunpo']]],
          [/她把紅紙重新包好|她照原來的摺痕把紅紙包回去/, [it('sunpo', 'bundle', 3), low('sunpo', 2)], 'with']]),
        E(/大堂靠窗的角落擺了四張小桌/, 'f1', undefined, {}, () => put5(['p:g5board', 208, 50], ['p:g5tea1', 112, 156], ['p:g5tea2', 142, 156], ['p:g5tea3', 172, 156], ['p:g5tea4', 202, 156], ['sunpo', 158, 118, 'L'], ['player', 88, 146, 'R']), [
          [/老陳帶著人來了/, [['in', 'o:老陳', { x: 196, y: 68 }, { face: 'R' }], ['in', 'o:老礦工', { x: 211, y: 72 }, { face: 'L', d: 0.4 }], ['in', 'o:拄拐杖的老礦工', { x: 181, y: 65 }, { face: 'R', d: 0.8 }], ['in', 'o:揹著爺爺來的少年', { x: 226, y: 68 }, { face: 'L', d: 1.2 }], ['in', 'o:白鬍子老礦工', { x: 166, y: 62 }, { face: 'R', d: 1.6 }]], 'with'],
          [/這個是我！/, [['jump', 'o:老礦工']]],
          [/掰了一小塊，跟今年的新茶一起沖開/, [['cut', ...put5(['o:老陳', 142, 140, 'R'], ['o:老礦工', 172, 140, 'L'], ['o:拄拐杖的老礦工', 112, 140, 'R'], ['o:白鬍子老礦工', 202, 142, 'L'], ['o:揹著爺爺來的少年', 188, 176, 'L'], ['sunpo', 158, 126, 'L'], ['player', 88, 146, 'R']), fx({ g5tea: 1 })], seq(w(0.5), it('sunpo', 'cup', 2.4))], 'with'],
          [/我那碗加一撮鹽/, [['nod', 'o:老陳']]],
          [/摸出一枚銅板擺在桌上|把銅板按進了她的掌心/, [['give', 'o:老陳', 'sunpo', 'coin']], 'with'],
          [/當年沒賒過，今天也不賒/, [['headshake', 'o:老陳']]],
          [/點的還是當年那種茶|跟當年一個樣/, [['nod', 'o:老陳']]],
          [/婆婆站到帳板前面，一個一個唸出來/, [seq(go5('sunpo', 208, 70, 'L', { run: true }), w(0.4), ['face', 'sunpo', 'o:老陳'])], 'with'],
          [/去年冬天走的/, [low('o:老陳', 2.6)]],
          [/老婆子把茶送過去/, [['nod', 'sunpo']]],
          [/老人們喝到茶湯都沒了顏色才散/, [['out', 'o:拄拐杖的老礦工'], ['out', 'o:老礦工', { d: 0.5 }], ['out', 'o:老陳', { d: 1 }], ['fade', 'o:白鬍子老礦工'], ['fade', 'o:揹著爺爺來的少年'], it('sunpo', 'bundle', 3)], 'with']]),
        // ---------- 胡九娘：神木上的紅繩 ----------
        X5(E(/你下樓卸門板，胡九娘正好從外面回來/, 'f1', undefined, {}, () => [['hide', 'jiu'], ...put5(['player', 54, 138, 'L'])], [
          [/胡九娘正好從外面回來/, [door5('jiu', 38, 160, 'R')], 'with'],
          [/一盞都沒少/, [['headshake', 'jiu']]],
          [/她打了個呵欠/, [em('jiu', 'zz', 2), seq(w(0.6), ['bow', 'jiu'])], 'with']]), null, { end: [['out', 'jiu', { to: 'stairs' }]] }),
        E(/胡九娘的房門沒關。她靠在窗邊/, 'f2', undefined, {}, () => put5(['p:g5wine', SCENE.F2 + 270, 72], ['jiu', SCENE.F2 + 246, 60, 'L'], ['player', SCENE.F2 + 150, 74, 'R']), [
          [/她靠在窗邊/, [go5('player', SCENE.F2 + 218, 66, 'R')], 'with'],
          [/她拿刀指著奴家/, [['slash', 'jiu', 1]]],
          [/怪不得她/, [['headshake', 'jiu']]],
          [/她就是想走，?也走不了/, [low('jiu', 2)]],
          [/你倒是聽得懂/, [['face', 'jiu', 'player']]],
          [/這一架算奴家欠你的/, [['nod', 'jiu']]]]),
        E(/門口站著一個銀頭髮的女子/, 'front', undefined, {}, () => put5(['o:白狐衛長', 150, 158, 'R'], ['player', 206, 154, 'L']), [
          [/客人從她旁邊進出/, [seq(['show', 'o:吃完飯的客人', { x: 162, y: 140 }], go5('o:白狐衛長', 130, 160, 'R'), go5('o:吃完飯的客人', 200, 170, 'R'), ['fade', 'o:吃完飯的客人'], go5('o:白狐衛長', 150, 158, 'R'))], 'with'],
          [/^呵，來了/, [['in', 'jiu', { x: 176, y: 150 }, { from: 'door', face: 'L' }]]],
          [/胡九娘放下手上的酒壺，走到門口/, [go5('jiu', 172, 156, 'L')], 'with'],
          [/不知道往哪裡走/, [low('o:白狐衛長', 2.2)]],
          [/我不吃人間的東西/, [['headshake', 'o:白狐衛長']]],
          [/在大堂最角落的位子坐下/, [scene('f1', [['o:白狐衛長', 217, 96, 'L', 'sit'], ['jiu', 184, 148, 'R'], ['player', 156, 150, 'R']])], 'with'],
          [/奴家要下碗麵/, [['face', 'jiu', 'player']]]]),
        E(/最角落那個位子上/, 'f1', undefined, {}, () => put5(['o:白狐衛長', 217, 96, 'L'], ['jiu', 200, 160, 'R'], ['player', 156, 148, 'R']), [
          [/胡九娘挽起袖子，?進了灶房/, [go5('jiu', 262, 146, 'R')], 'with'],
          [/湯裡打了一顆蛋/, [seq(['practice', 'jiu', 'wok', 1.6], go5('jiu', 194, 146, 'R'))], 'with'],
          [/^吃吧|這一塊烤得最好/, [['give', 'jiu', 'o:白狐衛長', 'bowl']]],
          [/我說過，我不吃/, [['headshake', 'o:白狐衛長']]],
          [/吃飽了，就不疼了/, [low('jiu', 1.8)]],
          [/她不會用，夾了三次/, [em('o:白狐衛長', '…', 2.4)], 'with'],
          [/她的筷子停了/, [low('o:白狐衛長', 2.4)], 'with'],
          [/守的是什麼/, [em('o:白狐衛長', '淚', 3)]],
          [/等了二十年，等到的/, [low('jiu', 2.2)]],
          [/大人不會想再回去/, [['headshake', 'o:白狐衛長']]],
          [/哪一塊石頭鬆了/, [['nod', 'o:白狐衛長']]],
          [/大人不喜歡吵/, [['nod', 'o:白狐衛長']]],
          [/把剩下的半碗麵吃完/, [it('o:白狐衛長', 'bowl', 3), low('o:白狐衛長', 2.4)], 'with'],
          [/把冢立起來/, [['face', 'jiu', 'player']]]]),
        E(/胡九娘回來了/, 'f1', undefined, {}, () => [['hide', 'jiu'], ...put5(['player', 136, 158, 'L'])], [
          [/胡九娘回來了/, [door5('jiu', 114, 162, 'R')], 'with'],
          [/指甲斷了兩片/, [low('jiu', 1.8)]],
          [/以後不拿刀了，拿掃帚/, [['nod', 'jiu']]],
          [/拿出那條褪了色的紅繩/, [it('jiu', 'bundle', 3)], 'with'],
          [/說出來就不靈了|不可以說出來喔/, [['headshake', 'jiu']]],
          [/牠笑了奴家好幾年/, [low('jiu', 2.4)]],
          [/胡九娘把紅繩繫上那縷雪白的狐毛/, [it('jiu', 'token', 3)], 'with'],
          [/早飯有沒有麵/, [em('jiu', '♪', 2)]]]),
        // ---------- 玄塵：師父下山 ----------
        X5(E(/一位白鬍子老道士/, 'front', undefined, {}, () => put5(['o:老道士', 182, 156, 'L']), [
          [/一位白鬍子老道士/, [['in', 'player', { x: 150, y: 152 }, { from: 'door', face: 'R' }]], 'with'],
          [/正的那張……/, [['nod', 'o:老道士']]],
          [/貧道跟你打聽一個人/, [['face', 'o:老道士', 'player'], ['bow', 'o:老道士']]],
          [/的一聲，有人從床|中間踩空了一階/, [scene('f1', [['o:師父', 114, 156, 'L'], ['player', 138, 160, 'L']], [['quake', 0.3, 1], seq(w(0.5), ['in', 'xuan', { x: 40, y: 104 }, { from: 'stairs', run: true, face: 'R' }])])], 'with'],
          [/^師、師父！$/, [['jump', 'xuan'], em('xuan', '汗', 2.4)]],
          [/你有沒有照貧道交代的說|貧道不是拜託你說沒見過嗎/, [['jump', 'xuan']]],
          [/玄塵縮著脖子站在樓梯口/, [['face', 'o:師父', 'L'], ['tremble', 'xuan', 1.8]], 'with'],
          [/^手伸出來。$/, [go5('o:師父', 66, 120, 'L')]],
          [/玄塵閉緊眼睛，把手伸了出去/, [['tremble', 'xuan', 1.6]], 'with'],
          [/嗯，有在畫/, [['nod', 'o:師父']]],
          [/走那麼遠的山路/, [em('xuan', '?')]],
          [/順便看看/, [em('o:師父', '汗', 2)]],
          [/老道士在客棧住了下來/, [seq(go5('o:師父', 116, 158, 'R'), ['give', 'o:師父', 'player', 'coin'])], 'with']]), { get 'o:師父'() { return AFTER171_NPC.g2_master.look; } }),
        E(/老道士坐在大堂喝粥。玄塵在旁邊掃地/, 'f1', undefined, {}, () => put5(['o:師父', 144, 134, 'R'], ['p:bowl', 158, 136], ['xuan', 96, 150, 'R'], ['player', 188, 150, 'L']), [
          [/掃到師父腳邊/, [seq(go5('xuan', 122, 150, 'R'), go5('xuan', 144, 162, 'R'), go5('xuan', 166, 152, 'L'))], 'with'],
          [/現、現在就可以/, [['jump', 'xuan']]],
          [/在這裡畫的不算/, [['headshake', 'o:師父']]],
          [/^……亂葬崗。$/, [low('xuan', 2.2)]],
          [/玄塵握著掃帚柄/, [em('xuan', '…', 2.4)], 'with'],
          [/工錢買了燒餅/, [['face', 'xuan', 'player'], em('xuan', '汗', 2.4)]],
          [/為師什麼都沒聽見/, [['face', 'o:師父', 'L']]]]),
        E(/你把買硃砂和黃紙的錢交給玄塵，師徒兩個就上山了/, 'f1', undefined, {}, () => [['hide', 'xuan'], ...put5(['player', 168, 156, 'L'])], [
          [/兩個人才一前一後走進大堂/, [door5('o:師父', 116, 154, 'R'), door5('xuan', 140, 160, 'R', { d: 0.6 })], 'with'],
          [/^畫成了！/, [['jump', 'xuan']]],
          [/從袖子裡拿出一張符，攤在桌上/, [it('o:師父', 'talisman', 3.4)], 'with'],
          [/師父又哄貧道/, [['headshake', 'xuan'], ['face', 'xuan', 'L']]],
          [/為師學不來/, [['headshake', 'o:師父']]],
          [/那只舊鈴，在手裡掂了掂/, [it('o:師父', 'token', 3), snd('bell')], 'with'],
          [/只好一邊搖鈴一邊找/, [snd('bell')]],
          [/為師一停手/, [snd('bell'), em('xuan', '!')]],
          [/師父以前說過，鈴聲是告訴人/, [low('xuan', 2)]],
          [/玄塵把鈴抱在懷裡/, [low('xuan', 3.4), em('xuan', '淚', 3), seq(w(1), to5('o:師父', 'xuan', -14, -2, 'R'), ['nod', 'o:師父'])], 'with']]),
        E(/舉起那只舊鈴/, 'front', undefined, {}, () => put5(['o:師父', 182, 154, 'L'], ['xuan', 156, 156, 'R'], ['player', 130, 160, 'R']), [
          [/對著日頭往裡瞧/, [it('o:師父', 'token', 3), snd('bell')], 'with'],
          [/才磨成這樣的|搖了三天三夜磨的/, [low('xuan', 2)]],
          [/斷了，誰知道有人在/, [['headshake', 'o:師父']]],
          [/師父要去打老鼠/, [em('xuan', '!')]],
          [/鑽不動礦坑嘍/, [['headshake', 'o:師父']]],
          [/絕對不亂跑/, [seq(['face', 'xuan', 'player'], ['bow', 'xuan'])]]]),
        E(/老道士已經背好了布包，?站在門口/, 'front', undefined, {}, () => put5(['o:師父', 128, 158, 'R'], ['xuan', 152, 156, 'L'], ['player', 178, 160, 'L']), [
          [/掌著掌著就睡著了/, [em('xuan', 'zz', 2)]],
          [/老道士把那只舊鈴遞給玄塵/, [['give', 'o:師父', 'xuan', 'token']], 'with'],
          [/玄塵搖了一下/, [snd('bell'), ['glow', 'xuan', '#f0d060', 2], seq(['show', 'o:賣豆漿的', { x: 262, y: 152 }], ['face', 'o:賣豆漿的', 'L'], em('o:賣豆漿的', '!'))], 'with'],
          [/^……有人在。/, [low('xuan', 2)]],
          [/也細不了/, [['nod', 'o:師父']]],
          [/塞進玄塵懷裡/, [['give', 'o:師父', 'xuan', 'bundle']], 'with'],
          [/師父怎麼知道貧道的袖子/, [em('xuan', '!')]],
          [/往後麻煩你了/, [['bow', 'o:師父']]],
          [/^二、二十遍！$/, [['jump', 'xuan'], em('xuan', '汗', 2)]],
          [/老道士已經走出去好幾步/, [['out', 'o:師父', { to: 'L' }]], 'with'],
          [/下次換徒兒回山上看您/, [seq(go5('xuan', 124, 160, 'L'), ['jump', 'xuan'])]],
          [/玄塵站在門口搖鈴/, [seq(snd('bell'), ['nod', 'xuan'], w(0.6), snd('bell'), ['nod', 'xuan'])], 'with']]),
        // ---------- 金鈴：沒染色的鯉魚 ----------
        E(/櫃檯那邊算盤打得劈哩啪啦/, 'f1', undefined, {}, () => put5(['o:老帳房', 114, 166, 'L'], ['player', 176, 148, 'L']), [
          [/櫃檯那邊算盤打得劈哩啪啦/, [it('o:老帳房', 'token', 3), go5('player', 136, 160, 'L')], 'with'],
          [/失禮，老毛病/, [['face', 'o:老帳房', 'player'], ['bow', 'o:老帳房']]],
          [/金鈴從灶房探出頭來/, [['put', 'jinling', { x: 258, y: 160 }], go5('jinling', 242, 168, 'L')], 'with'],
          [/聘書拿走，我不看/, [go5('jinling', 160, 158, 'L')]],
          [/不是聘書/, [['headshake', 'o:老帳房'], go5('player', 134, 142, 'L')]],
          [/勺子停在半空/, [em('jinling', '…', 2.4)], 'with'],
          [/還在比輸贏/, [['jump', 'jinling'], em('jinling', '怒', 2.4)]],
          [/他就是這樣/, [['face', 'jinling', 'R']]],
          [/房錢照付/, [['bow', 'o:老帳房']]],
          [/轉身進了灶房/, [go5('jinling', 268, 122, 'R', { run: true })], 'with']]),
        E(/金鈴站在一盆清水前面/, 'f1', undefined, {}, () => put5(['jinling', 272, 122, 'R'], ['p:g5basin', 292, 130], ['player', 238, 172, 'R']).concat(out5('jinling')), [
          [/金鈴站在一盆清水前面/, [go5('player', 256, 140, 'R')], 'with'],
          [/你知道是怎麼做的嗎/, [['face', 'jinling', 'L']]],
          [/客人看的是顏色/, [['headshake', 'jinling']]],
          [/手指頭怎麼洗都是黃的/, [low('jinling', 2.2)]],
          [/我哪知道！/, [em('jinling', '怒', 2)]],
          [/東西擺到眼前才算數/, [['headshake', 'jinling']]],
          [/要做就做真的/, [['nod', 'jinling']]],
          [/魚我自己挑/, [['face', 'jinling', 'player']]]]),
        E(/只准你站在門口看/, 'f1', undefined, {}, () => put5(['jinling', 280, 88, 'R'], ['player', 230, 164, 'R'], ['o:老帳房', 252, 174, 'R', 'sitOwn']).concat(out5('jinling')), [
          [/拎著尾巴下油鍋/, [['practice', 'jinling', 'wok', 3], ['glow', 'jinling', '#ffb050', 3]], 'with'],
          [/糖醋汁淋上去/, [snd('splash', 0.5), seq(w(0.6), go5('jinling', 272, 146, 'L'), it('jinling', 'plate', 4))], 'with'],
          [/顏色淡了/, [['stand', 'o:老帳房']]],
          [/不准說它淡/, [em('jinling', '怒', 2.2)]],
          [/老朽頭一次見/, [['nod', 'o:老帳房']]],
          [/都沒蓋下去/, [it('jinling', 'bundle', 3)], 'with'],
          [/我可沒原諒他/, [['headshake', 'jinling']]],
          [/魚得染了色才有人吃/, [low('jinling', 2.4)]],
          [/他又要擺東家的臉/, [['headshake', 'jinling']]],
          [/食盒老朽抱著，不會晃/, [['give', 'jinling', 'o:老帳房', 'bundle']]],
          [/連夜雇了車/, [['out', 'o:老帳房', { run: true }], go5('jinling', 48, 162, 'L', { run: true })], 'with'],
          [/我去了要跟他說什麼/, [['jump', 'jinling'], em('jinling', '!')]],
          [/放下就走。多一句/, [['face', 'jinling', 'R']]],
          [/自己提起食盒，跟老帳房一起上了車/, [it('jinling', 'bundle', 3), ['out', 'o:老帳房', { run: true }], seq(w(0.4), ['out', 'jinling', { run: true }])], 'with']]),
        E(/金鈴已經站在灶前了。圍裙繫得整整齊齊|食盒還抱在懷裡/, 'f1', undefined, {}, () => {
          const self = After171.st('jinling').ch[2] === 'self';
          return self ? put5(['jinling', 270, 92, 'R'], ['player', 252, 140, 'R']).concat(out5('jinling')) : put5(['jinling', 258, 150, 'L'], ['player', 134, 156, 'L']);
        }, [
          [/金鈴已經站在灶前了/, [go5('player', 256, 112, 'R')], 'with'],
          [/食盒還抱在懷裡/, [door5('o:老帳房', 114, 166, 'R'), go5('jinling', 188, 152, 'L', { d: 0.6 })], 'with'],
          [/^送到了。/, [['face', 'jinling', 'L']]],
          [/連魚鰓旁邊那塊肉都挑乾淨了/, [['nod', 'jinling']]],
          [/就兩個字，「鹹了」/, [em('jinling', '…', 2)]],
          [/嫌鹹就多喝水/, [em('jinling', '怒', 2)]],
          [/他把食盒放在櫃檯上打開/, [seq(['face', 'o:老帳房', 'L'], it('o:老帳房', 'plate', 3.4))], 'with'],
          [/^就這樣？$/, [go5('jinling', 158, 158, 'L')]],
          [/夾著算盤走了/, [it('o:老帳房', 'cup', 1.4), seq(w(1.2), ['out', 'o:老帳房'])], 'with'],
          [/^鹹了。哼。/, [['face', 'jinling', 'R']]],
          [/^這是第一次。$/, [low('jinling', 2.6)]],
          [/寫下「第十四道　鯉躍龍門」/, [it('jinling', 'book', 3.4)], 'with'],
          [/又添了一行小字/, [it('jinling', 'book', 3)], 'with'],
          [/我寫的又不是好話/, [['jump', 'jinling'], em('jinling', '怒', 2)]],
          [/轉身去刷那口炸魚的鍋/, [seq(go5('jinling', 270, 92, 'R', { run: true }), ['practice', 'jinling', 'wok', 1.8])], 'with']]),
        // ---------- 沈硯：墓園裡的點名 ----------
        E(/一位駝背的老人站在客棧門口，手裡提著一盞沒點的燈籠/, 'f1', undefined, {}, () => put5(['player', 124, 142, 'L'], ['shenyan', 156, 150, 'L', 'kneel']), [
          [/把鞋底的泥蹭乾淨才走進來/, [seq(['show', 'o:守墓老人', { x: 32, y: 176 }], ['tremble', 'o:守墓老人', 0.7], go5('o:守墓老人', 110, 166, 'R'))], 'with'],
          [/^我是。老伯/, [em('shenyan', '!')]],
          [/老人瞄了瞄沈硯，嗓子壓低了/, [go5('o:守墓老人', 126, 166, 'R')], 'with'],
          [/擺正，站了起來/, [it('shenyan', 'cup', 1.4), seq(w(0.8), ['stand', 'shenyan'])], 'with'],
          [/^我去。$/, [go5('shenyan', 150, 162, 'L')]],
          [/就非要人家拔出來不可|就要人家拔劍/, [em('o:守墓老人', '汗', 2)]],
          [/^我沒有劍。$/, [['headshake', 'shenyan']]],
          [/在掃。記/, [['bow', 'shenyan']]],
          [/順手掃的，記什麼/, [['headshake', 'o:守墓老人']]],
          [/提著燈籠回山上去了/, [it('o:守墓老人', 'lamp', 2.4), seq(w(0.5), ['out', 'o:守墓老人'])], 'with'],
          [/那一排碑裡，?有我爹的/, [['face', 'shenyan', 'player']]]]),
        E(/沈硯坐在櫃檯邊，把竹簡一根一根攤開在燈下/, 'f1', undefined, {}, () => put5(['shenyan', 77, 154, 'R'], ['p:g5slips', 92, 186], ['player', 146, 156, 'L']), [
          [/抄了半頁，墨還沒乾/, [it('shenyan', 'book', 2.6)], 'with'],
          [/你湊過去看/, [go5('player', 110, 162, 'L')], 'with'],
          [/點了多少年，我算不出來/, [low('shenyan', 2)]],
          [/那三十七個人不會回來了/, [low('shenyan', 2.4)]],
          [/把抄好的那半頁推到你面前/, [['give', 'shenyan', 'player', 'paper']], 'with'],
          [/這是他們的案子，可以結/, [['nod', 'shenyan']]],
          [/這筆客棧出/, [['give', 'player', 'shenyan', 'coin']]],
          [/^(?:……)?記你一筆。$/, [it('shenyan', 'book', 2)]],
          [/分不出來了/, [['headshake', 'shenyan']]],
          [/^……好。照順序/, [['nod', 'shenyan']]],
          [/誰要進去，先過名冊/, [['nod', 'shenyan']]],
          [/沈硯把竹簡捲好/, [['hide', 'p:g5slips'], it('shenyan', 'bundle', 3)], 'with']]),
        E(/沈硯回來了。.*衣服上都是石粉|一身石粉/, 'f1', undefined, {}, () => [['hide', 'shenyan'], ...put5(['player', 136, 158, 'L'])], [
          [/走一步掉一點/, [door5('shenyan', 114, 162, 'R')], 'with'],
          [/一個沒漏/, [['nod', 'shenyan']]],
          [/他嫌我的字太小/, [em('shenyan', '汗', 2)]],
          [/掌心的水泡，?破了一排/, [em('player', '!')], 'with'],
          [/沒有腳步聲|墓園夜裡只剩下蟲叫/, [['headshake', 'shenyan']]],
          [/我也放了一勺辣椒/, [low('shenyan', 2.6)]],
          [/從懷裡拿出一段舊皮繩/, [it('shenyan', 'bundle', 3)], 'with'],
          [/把皮繩穿了上去/, [it('shenyan', 'token', 3)], 'with'],
          [/那要穿暖一點/, [low('shenyan', 2.4)]],
          [/到後院打水洗手去了/, [seq(['out', 'shenyan', { to: 'kitchen' }])], 'with']]),
        // ---------- 墨羽：白狼下山 ----------
        E(/墨羽從後門進來，靴子上都是雪/, 'f1', undefined, {}, () => put5(['player', 178, 160, 'R'], ['moyu', 262, 156, 'L']), [
          [/墨羽從後門進來/, [seq(come5('moyu', 262, 156, 204, 168, 'L'), ['tremble', 'moyu', 0.8])], 'with'],
          [/有牠的腳印/, [em('moyu', '…', 1.6)]],
          [/^白狼？$/, [em('player', '!')]],
          [/去灶房舀了一碗熱湯/, [seq(go5('moyu', 258, 150, 'R'), it('moyu', 'bowl', 2.4))], 'with'],
          [/灶房的豬肉，替我留兩塊/, [['face', 'moyu', 'L']]]]),
        E(/墨羽坐在後院的柴堆旁邊，把兩塊豬肉切成長條/, 'rest', undefined, {}, () => put5(['moyu', 208, 72, 'L', 'floor'], ['player', 72, 100, 'R']), [
          [/把兩塊豬肉切成長條/, [it('moyu', 'blade', 3), go5('player', 180, 82, 'R')], 'with'],
          [/只能往下走/, [low('moyu', 2)]],
          [/我射了一箭，牠就跑了|我射了一箭，牠跑了/, [it('moyu', 'arrow', 2.4)]],
          [/他把綁好的肉條一/, [it('moyu', 'bundle', 3)], 'with'],
          [/這次不會只射一箭/, [it('moyu', 'arrow', 2.4)]],
          [/^我跟你去。$/, [['nod', 'player']]],
          [/這件事，?我自己來/, [['stand', 'moyu']]]]),
        E(/有人敲客棧的門，敲得又急又亂/, 'f1', undefined, { wx: 'snow' }, () => put5(['player', 110, 156, 'L'], ['moyu', 160, 150, 'L']), [
          [/敲得又急又亂/, [seq(snd('knock'), w(0.4), snd('knock')), go5('player', 54, 156, 'L')], 'with'],
          [/是安生。他懷裡抱著一雙新棉鞋/, [seq(door5('o:安生', 34, 168, 'R', { run: true }), it('o:安生', 'bundle', 3), ['tremble', 'o:安生', 1.4])], 'with'],
          [/後門外面，趴著一頭狼/, [em('o:安生', '!'), em('moyu', '!')]],
          [/墨羽已經往後門走了/, [scene('rest', [['o:g5wolf', 116, 118, 'L'], ['moyu', 76, 104, 'R'], ['player', 56, 126, 'R'], ['o:安生', 40, 74, 'R']])], 'with'],
          [/不咬人。牠認得我/, [['nod', 'moyu']]],
          [/白狼掀起眼皮看了看墨羽/, [seq(fx({ g5wolfup: 1 }), w(2), fx({ g5wolfup: 0 }))], 'with'],
          [/有十里路/, [['tremble', 'o:安生', 1]]],
          [/棉鞋抱在胸前/, [it('o:安生', 'bundle', 3)], 'with'],
          [/就是出去把狼引開才/, [low('o:安生', 2.4)]],
          [/狼群害死我爹/, [low('moyu', 2.2)]],
          [/上回叼了一支參來/, [it('moyu', 'herb', 2.2)]],
          [/我花了八年才敢敲門/, [low('o:安生', 2.4)]],
          [/他蹲在門檻上，跟白狼隔著三步遠/, [['kneel', 'moyu'], fx({ g5wolfup: 1 })], 'with'],
          [/雪還要下兩天/, [['face', 'moyu', 'player']]],
          [/墨羽抱了一捆乾草鋪在後院的牆角/, [['put', 'p:g5straw', { x: 206, y: 78 }], seq(go5('moyu', 178, 84, 'R', { run: true }), it('moyu', 'bowl', 1.6)), seq(w(1.6), go5('o:g5wolf', 206, 80, 'L'), fx({ g5wolfup: 0 }))], 'with'],
          [/在門檻旁邊放了一碗肉湯/, [['put', 'p:bowl', { x: 90, y: 110 }], seq(w(0.6), go5('o:g5wolf', 114, 109, 'L'))], 'with'],
          [/墨羽搬了一張板凳，在門口坐了下來/, [seq(go5('moyu', 66, 98, 'R'), ['sitOwn', 'moyu'])], 'with'],
          [/安生把棉鞋放在墨羽腳邊/, [seq(to5('o:安生', 'moyu', -16, 2, 'R'), ['give', 'o:安生', 'moyu', 'bundle'], ['nod', 'moyu'], ['out', 'o:安生'])], 'with']]),
        E(/雪停了。一早你走到後院，墨羽已經站在後門口/, 'rest', undefined, {}, () => put5(['p:g5tracks', 160, 58], ['moyu', 66, 92, 'R'], ['player', 36, 62, 'R']).concat(After171.st('moyu').ch[2] === 'straw' ? [['put', 'p:g5straw', { x: 206, y: 78 }]] : [['put', 'p:bowl', { x: 90, y: 110 }]]), [
          [/墨羽已經站在後門口，看著外面/, [go5('player', 44, 90, 'R')], 'with'],
          [/早上我來看，草還是暖的/, [seq(go5('moyu', 182, 84, 'R', { run: true }), low('moyu', 1.4))]],
          [/這樣就可以了|也沒走遠|這樣就行啦/, [['nod', 'moyu']]],
          [/雪地上一串腳印/, [go5('moyu', 84, 96, 'R', { run: true })], 'with'],
          [/^不追。$/, [['headshake', 'moyu']]],
          [/解下頭髮上的鷹羽髮飾/, [it('moyu', 'token', 3)], 'with'],
          [/用皮繩把白毛綁在三根鷹羽中間/, [it('moyu', 'token', 3), low('moyu', 2.4)], 'with'],
          [/碗我洗好了/, [['hide', 'p:bowl'], ['face', 'moyu', 'player']]],
          [/照平常的時間上山去了/, [seq(go5('moyu', 236, 146, 'R', { run: true }), ['fade', 'moyu'])], 'with']]),
      ];
    })(),
    // ---------- 後話（後半） ----------
    // 後話後半（story-11 的 AFTER171：柳如煙～血手廚魔）。白天、打烊後的場用標籤找，夜裡聊天的用開頭那句找
    //   去祕境、去桃溪村內的那幾步是在外出畫面上演的（story-10 的 After171），不走這裡
    //   桌子、書、赤兔、七子疊塔這些東西是 art-08 的 v198bg（'p:g6…'），放在地上當成人排前後
    ...(() => {
      const T = (id, i, part, prep, cue, o) => Object.assign({ tag: 'af171_' + id + '_' + i + '_' + part, scene: 'f1', auto: false, gx: true, prep, cue }, o || {});
      const Q = (when, scene, prep, cue, o) => Object.assign({ when, first: true, scene, auto: false, gx: true, prep, cue }, o || {});
      const n = (x) => 'o:' + x;
      const TB = { x: 150, y: 167 };   // 大堂中間靠前的小桌
      const swap = (a, b, at) => [['hide', 'p:' + a], ['put', 'p:' + b, at || TB]];
      // 不在這一場的人站到旁邊去，不擋住說話的人（x0～x1、y0～y1 是要空出來的地方）
      const SIDE = [[227, 112], [54, 140], [44, 122], [136, 64], [154, 64], [118, 64], [172, 64], [100, 64], [190, 64], [58, 104]];
      const room = (ids, x0 = 98, x1 = 236, y0 = 96, y1 = 178) => ['call', () => {
        const E = Stage140.S.ents.filter((e) => e.id && !e.gone && !/^p:/.test(e.id) && !ids.includes(e.id)), mv = E.filter((e) => e.x >= x0 && e.x <= x1 && e.y >= y0 && e.y <= y1);
        const free = SIDE.filter(([x, y]) => !E.some((e) => !mv.includes(e) && Math.abs(e.x - x) < 16 && Math.abs(e.y - y) < 14));
        return mv.map((e, i) => (free[i] ? ['put', e.id, { x: free[i][0], y: free[i][1] }] : ['hide', e.id]));
      }];
      const set = (L, ...more) => () => [room(L.map((q) => q[0])), ...cast(L), ...more];
      const kit = (L, ...more) => () => [room(L.map((q) => q[0]), 200, 316, 60, 178), ...cast(L), ...more];   // 灶房
      const spin = (id) => ['seq', ['face', id, 'L'], ['wait', 0.16], ['face', id, 'R'], ['wait', 0.16], ['face', id, 'L'], ['wait', 0.16], ['face', id, 'R'], ['wait', 0.14]];
      const seq = (...a) => ['seq', ...a], w = (s) => ['wait', s];
      const all = (re, fn) => ['call', () => Stage140.S.ents.filter((e) => e.id && !e.gone && re.test(e.id)).flatMap((e, i) => fn(e.id, i))];

      // ---------- 柳如煙 ----------
      const WS = n('白髮鏢師'), QS = n('老琴師'), POST = n('信差');
      const EXTRA = [n('跑龍套的大叔'), n('跑龍套的阿嬸'), n('跑龍套的老伯')];
      const ppl = (skin, hair, style, cloth, clothS, acc) => ({ skin, hair, style, acc, cloth, clothS, accent: '#d8c090', pants: '#3a3430' });
      const QING = { [EXTRA[0]]: ppl('#d8a27a', '#2a201c', ['topknot', 'mustache'], '#8a4a3a', '#64342a', '#c8a040'), [EXTRA[1]]: ppl('#eec8a4', '#4a3a32', ['bun'], '#a8707a', '#80505a', '#c05a4a'), [EXTRA[2]]: ppl('#d0a07c', '#a8a49c', ['cap', 'beard'], '#6a6048', '#4c4434', '#3a342c') };
      const SICK = { [n('看診的老伯')]: ppl('#d8ac88', '#b8b4ac', ['cap', 'beard'], '#6a7a6a', '#4c5a4c', '#4a4438'), [n('咳嗽的大嬸')]: ppl('#ecc4a0', '#3a2c26', ['bun'], '#a07a4a', '#785a34', '#8a4a3a'), [n('抱孩子的婦人')]: ppl('#f0ccac', '#2a201c', ['long'], '#7a6a9a', '#584a74', '#d0a0b0') };
      // ---------- 艾山 ----------
      const TF = n('老駝夫');
      // ---------- 其他客人 ----------
      const CN = n('老船娘'), YT = n('小丫頭'), DS = n('豆花大嫂'), XS = n('磨坊大嫂'), CK = n('修鐘師傅'), TL = n('說書先生');
      const DM = n('豆苗'), MA = n('鐵錨'), BRO = n('大師兄'), RAFT = n('撐筏少年'), DAD = n('秋水的爹');
      const GR = n('漁家老太太'), CH = n('阿潮'), SK = n('船家'), WH = n('溫荷'), DAO = n('雲遊老道'), YL = n('一粒'), S2 = n('小二'), MOM = n('小二的娘');
      const sea = (skin, style, cloth, clothS, acc) => ({ skin, hair: '#241c18', style, acc, cloth, clothS, accent: '#d0d0c0', pants: '#2a3440' });
      const CREW = { [n('水手一')]: sea('#c08a60', ['bandana', 'beard'], '#4a6a8a', '#34506a', '#b03a2c'), [n('水手二')]: sea('#d0986c', ['headband'], '#d0c8b0', '#a49c84', '#3a6aa0'), [n('水手三')]: sea('#b07a50', ['bandana'], '#6a7a6a', '#4c5a4c', '#3a5a8a'), [n('水手四')]: sea('#c89068', ['short', 'beard'], '#7a5a4a', '#5a4034', '#3a3a3a'), [n('水手五')]: sea('#c88a5c', ['headband', 'mustache'], '#3e5a72', '#2c4256', '#d8b050') };
      const TR = (skin, style, hair) => ({ skin, hair, style, acc: '#c8a040', cloth: '#7a2a2a', clothS: '#561c1c', accent: '#e0c070', pants: '#2a2220' });
      const TROUPE = { [n('班子的人一')]: TR('#d8a880', ['headband'], '#1a1410'), [n('班子的人二')]: TR('#c89068', ['topknot'], '#2a1a14'), [n('班子的人三')]: TR('#e8c0a0', ['twinbuns'], '#1a1410'), [n('班子的人四')]: TR('#d0a078', ['short', 'headband'], '#3a2a20') };
      const DECK = [[104, 148], [108, 170], [212, 150], [226, 168], [196, 170]];
      // 騎馬：馬和人同一條路、同一個速度；人墊高一點、排在馬後面，腿被馬身擋住
      const up = (y) => ['call', () => { const e = Play140.ent('lubu'); if (e) e.dy = y; }];
      const ride = (x0, x1, o) => seq(['put', 'p:g6chituF', { x: x0, y: 165 }], ['put', 'lubu', { x: x0 - 1, y: 164 }], up(-10), ['call', () => [['go', 'p:g6chituF', { x: x1, y: 165 }, Object.assign({ run: true }, o || {})], ['go', 'lubu', { x: x1 - 1, y: 164 }, Object.assign({ run: true }, o || {})]]]);

      return [
        // ===== 柳如煙：慶雲班的團圓夜 =====
        T('ruyan', 0, 'pre', set([['p:g6tb', 128, 171], [WS, 104, 167, 'R'], ['ruyan', 150, 144, 'L'], ['player', 178, 160, 'L']], ['item', WS, 'cup', 3]), [
          [/今晚的書說完啦/, [go('ruyan', 136, 155, 'L')]],
          [/摺扇合到一半，停住了/, [['emote', 'ruyan', '!', 2], w(0.8)], 'with'],
          [/妳的板還是打快了半拍/, [['go', WS, { x: 112, y: 156 }]]],
          [/頭髮怎麼全白了/, [['jump', 'ruyan']]],
          [/你們串通好的吧/, [['emote', 'ruyan', '怒', 1.6]]],
          [/我是來傳話的/, [['droop', WS, 2]]],
          [/從懷裡掏出一個油紙包/, [['item', WS, 'bundle', 3]], 'with'],
          [/班旗就剩這麼一點/, [['give', WS, 'ruyan', 'paper']]],
          [/我還當那晚燒得一點不剩/, [['droop', 'ruyan', 2.4]]],
          [/這趟鏢要押到府城/, [['bow', WS]]]], { end: [['out', WS]] }),
        Q(/大堂只剩柳如煙那一桌還點著燈/, 'f1', set([['p:g6write', TB.x, TB.y], ['ruyan', 178, 168, 'L'], ['player', 104, 160, 'R']]), [
          [/大堂只剩柳如煙那一桌還點著燈/, [go('player', 122, 168, 'R')], 'with'],
          [/算盤珠子都快讓我撥禿了/, [['droop', 'ruyan', 1.6]]],
          [/先記在客棧帳上的那一筆/, [['emote', 'ruyan', '汗', 1.8]]],
          [/這次不用記帳，我出/, [['nod', 'player']]],
          [/你把三百文放在桌上/, [['item', 'player', 'coin', 2.4], seq(w(0.9), ['item', 'ruyan', 'book', 2])], 'with'],
          [/師姊那一封也得寫/, [['item', 'ruyan', 'paper', 2.4]]],
          [/虎牢關的書，我說過/, [go('ruyan', 152, 154, 'L'), ['face', 'player', 'R']]],
          [/跟他討那面旗的旗面/, [['nod', 'ruyan']]]]),
        T('ruyan', 2, 'pre', set([['ruyan', 136, 158, 'L'], ['player', 156, 156, 'L']]), [
          [/信差送來一封信/, [seq(['in', POST, { x: 114, y: 160 }, { run: true, face: 'R' }], ['give', POST, 'ruyan', 'paper'], ['out', POST, { run: true }])], 'with'],
          [/是琴師的字/, [['item', 'ruyan', 'paper', 3], ['droop', 'ruyan', 2]]],
          [/旗面我自己在繡/, [['face', 'ruyan', 'player']]],
          [/班旗得班裡的人自己繡/, [['headshake', 'ruyan']]],
          [/陪我去碼頭等他/, [['nod', 'ruyan']]]]),
        T('ruyan', 3, 'main', set([['p:g6banner', 153, 136], ['p:g6stand', 153, 157], ['ruyan', 134, 164, 'R'], ['player', 116, 166, 'R'], [QS, 186, 162, 'L'], [EXTRA[0], 208, 152, 'L'], [EXTRA[1], 224, 162, 'L'], [EXTRA[2], 206, 170, 'L']]), [
          [/來了五個人/, [seq(['in', WS, { x: 106, y: 154 }, { run: true, face: 'R' }], ['give', WS, 'ruyan', 'bundle'], ['hide', 'p:g6stand'], ['put', 'p:g6desk', { x: 153, y: 157 }])], 'with'],
          [/字，?我揣了十二年/, [['give', WS, 'ruyan', 'paper']]],
          [/這時候信差敲了門/, [seq(['in', POST, { x: 92, y: 176 }, { run: true, face: 'R' }], ['go', POST, { x: 118, y: 178 }, { run: true, face: 'R' }], ['give', POST, 'ruyan', 'paper'], ['out', POST, { run: true }])], 'with'],
          [/柳如煙走上書台，醒木一拍/, [seq(go('ruyan', 153, 145, 'L', { run: true }), ['loop', 'ruyan', 'gavel'], w(0.8), ['emote', QS, '♪', 3])], 'with'],
          [/那一晚，?誰都沒有先走/, [['loop', 'ruyan', 'gavel'], ['emote', QS, '♪', 3], ['nod', EXTRA[0]], ['jump', EXTRA[1]], seq(w(0.6), ['lie', WS], w(1.4), ['stand', WS], ['emote', WS, '♪', 2])], 'with'],
          [/你說，這面旗以後/, [['loop', 'ruyan', null], go('ruyan', 134, 164, 'L', { run: true }), ['face', 'player', 'R']]],
          [/我也(是)?這麼想|師姊眼睛看不見，手可靈了/, [['nod', 'ruyan']]],
          [/天快亮了/, [['time', 330], ['droop', QS, 3], seq(go('ruyan', 153, 145, 'L'), ['item', 'ruyan', 'token', 2.4])], 'with']], { extras: QING }),
        // ===== 艾山：阿娜的名字 =====
        T('aishan', 0, 'pre', () => cast([[TF, 176, 152, 'L'], ['c157camel1', 108, 156, 'R'], ['c157camel2', 72, 150, 'R'], ['c157a', 132, 162, 'R'], ['c157b', 88, 166, 'R']]).concat([['hide', 'player']]), [
          [/老人進門，菜牌看都不看/, [scene('f1', [[TF, 40, 162, 'R'], ['player', 206, 164, 'R'], ['aishan', 284, 152, 'R']], [room([TF, 'player', 'aishan'], 100, 316, 96, 178), ['item', 'aishan', 'bun', 3], ['go', TF, { x: 232, y: 166 }, { run: true }]])], 'with'],
          [/這樣炒孜然的/, [['go', TF, { x: 258, y: 158 }, { run: true, face: 'R' }], ['face', 'aishan', 'L']]],
          [/^……老駝夫？/, [['emote', 'aishan', '!', 1.8]]],
          [/就這樣抱了上去/, [near('aishan', TF, 13, 0, 'L', { run: true }), seq(w(0.5), ['jump', TF]), go('player', 252, 172, 'R')], 'with'],
          [/我來帶個話/, [go('aishan', 278, 156, 'L')]],
          [/一個不剩/, [['droop', TF, 2]]],
          [/從指縫間一條一條擠了出來/, [['item', 'aishan', 'bun', 3], ['tremble', 'aishan', 1.2], ['droop', 'aishan', 3]], 'with'],
          [/到時候交給我/, [['nod', TF]]]], { scene: 'front', extras: CARAVAN157, end: [['out', TF, { run: true }]] }),
        Q(/腳邊放著一截手臂粗的桃木/, 'rest', () => cast([['p:g6log', 196, 136], ['aishan', 178, 130, 'L', 'sitOwn'], ['player', 136, 130, 'R']]), [
          [/腳邊放著一截手臂粗的桃木/, [go('player', 152, 130, 'R')], 'with'],
          [/我要刻一塊新的墓牌/, [['stand', 'aishan'], ['nod', 'aishan']]],
          [/「葉」要怎麼寫/, [['droop', 'aishan', 1.8]]],
          [/你拿炭條在地上寫了一遍/, [['kneel', 'player'], seq(w(0.7), ['put', 'p:g6char', { x: 165, y: 142 }], ['kneel', 'aishan'], w(0.4), ['emote', 'aishan', '!', 1.8])], 'with'],
          [/這麼多筆？比「蓁」還難/, [['stand', 'aishan'], ['jump', 'aishan']]],
          [/^慢慢來。每天收工練幾遍|每天收工練幾遍/, [['stand', 'player']]],
          [/艾山照著描了一遍/, [['kneel', 'aishan'], seq(w(0.6), ['put', 'p:g6char2', { x: 183, y: 148 }], w(0.8), ['put', 'p:g6char2', { x: 201, y: 150 }])], 'with']]),
        T('aishan', 1, 'pre', set([['p:g6tb', TB.x, TB.y], ['aishan', 192, 162, 'L'], ['player', 122, 168, 'R']]), [
          [/把一塊桃木牌放在桌上/, [seq(go('aishan', 178, 168, 'L'), ...swap('g6tb', 'g6plaque'))], 'with'],
          [/我在地上練了一百多遍/, [['nod', 'aishan']]],
          [/木頭埋進沙裡/, [['droop', 'aishan', 2]]],
          [/抬頭看星星認方向/, [go('aishan', 176, 156, 'L')]],
          [/翅膀一搧就灑砂子/, [['emote', 'aishan', '!', 1.6]]],
          [/下次去摘星台，帶我一起去/, [['jump', 'aishan']]]]),
        T('aishan', 2, 'main', set([['p:g6plaque', TB.x, TB.y], ['aishan', 214, 158, 'R'], ['player', 116, 162, 'R']]), [
          [/把大堂的燈一盞一盞吹熄了/, [seq(go('aishan', 226, 146, 'R'), go('aishan', 182, 152, 'L'), go('aishan', 178, 168, 'L'))], 'with'],
          [/桌上的桃木牌亮了/, [['flash', '#c8ecff', 0.6], ...swap('g6plaque', 'g6plaqueG'), go('player', 122, 168, 'R')], 'with'],
          [/^亮了！/, [['jump', 'aishan'], ['emote', 'player', '!', 1.4]]],
          [/我說過要帶一包桃溪的土回去/, [['droop', 'aishan', 1.8]]],
          [/讓她再聞一次家裡的味道|一聞，?就知道了/, [['nod', 'aishan']]],
          [/艾山把土包好/, [['item', 'aishan', 'bundle', 2], seq(w(1.4), ['floor', 'aishan'], ['emote', 'aishan', '♪', 4])], 'with'],
          [/三段唱完，他沒有停/, [['emote', 'aishan', '♪', 4]], 'with'],
          [/灶房的火，從來不熄/, [['stand', 'aishan'], ['emote', 'aishan', '♪', 2]]]]),
        // ===== 顧曲：牆外的那首曲子 =====
        T('guqu', 0, 'pre', set([['guqu', 150, 144, 'R'], ['player', 192, 162, 'L']], ['guests', 4], ['loop', 'guqu', 'pipa']), [
          [/門口站著一位老船娘/, [seq(['in', CN, { x: 42, y: 164 }, { slow: true, face: 'R' }], ['emote', CN, '♪', 3])], 'with'],
          [/顧曲的手沒有停，頭卻回了一下/, [seq(['face', 'guqu', 'L'], w(0.5), ['face', 'guqu', 'R'], w(0.6), ['face', 'guqu', 'L'], w(0.5), ['face', 'guqu', 'R'], w(0.6), ['loop', 'guqu', null], ['face', 'guqu', 'L'])], 'with'],
          [/我回頭了三次/, [go('guqu', 140, 160, 'L')]],
          [/是我吵到先生彈琴了/, [['go', CN, { x: 114, y: 162 }, { run: true, face: 'R' }]]],
          [/外面應該沒有人會的/, [['emote', 'guqu', '?', 1.6]]],
          [/怎麼會沒人會/, [['headshake', CN]]],
          [/顧曲的手還按在弦上/, [['emote', 'guqu', '…', 2.4], w(0.8)], 'with'],
          [/晚上到船上來，我唱給/, [['nod', CN]]]], { end: [['out', CN]] }),
        Q(/琵琶橫在膝上，?沒有彈/, 'f1', set([['guqu', 152, 154, 'L'], ['player', 108, 162, 'R']]), [
          [/琵琶橫在膝上，?沒有彈/, [go('player', 128, 160, 'R')], 'with'],
          [/樂師只能在西角樓練琴/, [['droop', 'guqu', 2]]],
          [/我一次都沒有低頭看過/, [['headshake', 'guqu']]],
          [/他們聽的，?是我彈的/, [['emote', 'guqu', '…', 2]]],
          [/比我想的少很多/, [seq(['loop', 'guqu', 'pipa'], w(1.4), ['loop', 'guqu', null])]],
          [/我想去聽她唱完/, [go('guqu', 146, 162, 'L')]]]),
        T('guqu', 2, 'pre', () => [room(['guqu', 'player'], 90, 160, 34, 56), ...cast([['guqu', 112, 46, 'R'], ['player', 72, 46, 'R']])], [
          [/顧曲沒有調弦，坐在窗邊看天/, [go('player', 94, 46, 'R')], 'with'],
          [/船娘說濕氣要用火來剋/, [['face', 'guqu', 'L']]],
          [/蹲在那裡看牠/, [['nod', 'guqu']]],
          [/牠的尾巴斷了會再長/, [['droop', 'guqu', 1.6]]],
          [/下次去流霞仙島的瓊花苑/, [['nod', 'guqu']]]]),
        T('guqu', 3, 'main', set([['guqu', 138, 160, 'L'], ['player', 162, 158, 'L']]), [
          [/^一早，船娘來了/, [['in', CN, { x: 112, y: 162 }, { run: true, face: 'R' }]], 'with'],
          [/顧曲把月琴交給她/, [['give', 'guqu', CN, 'bundle']], 'with'],
          [/這根弦是暖的/, [['emote', CN, '!', 1.8]]],
          [/^不收錢/, [['headshake', 'guqu']]],
          [/那就合一段再走/, [go('guqu', 150, 146, 'L'), go('player', 182, 162, 'L')]],
          [/琵琶彈的是宮裡的譜/, [['loop', 'guqu', 'pipa'], ['loop', CN, 'pipa'], ['emote', 'guqu', '♪', 3], ['emote', CN, '♪', 3], w(1.6)], 'with'],
          [/船娘收在那個規規矩矩的短音上/, [seq(w(0.8), ['loop', 'guqu', null], ['loop', CN, null], ['nod', CN])], 'with'],
          [/船娘把音拖得很長/, [seq(['loop', 'guqu', null], ['emote', CN, '♪', 2.4], w(1.8), ['loop', CN, null])], 'with'],
          [/明年夏天水漲了/, [['jump', CN]]],
          [/船開走以後，顧曲坐在台上/, [['out', CN, { run: true }], go('guqu', 150, 146, 'R'), seq(w(1), ['item', 'guqu', 'paper', 3])], 'with'],
          [/那張譜他摺好/, [['item', 'guqu', 'paper', 2], ['droop', 'guqu', 2.4]], 'with']]),
        // ===== 紅綃：小丫頭的第一條彩帶 =====
        T('hongxiao', 0, 'pre', set([['hongxiao', 150, 144, 'L'], [YT, 48, 162, 'R'], ['player', 178, 162, 'L']], ['loop', 'hongxiao', 'stretch']), [
          [/左腳絆右腳，整個/, [seq(spin(YT), ['lie', YT], w(0.9), ['stand', YT], ['jump', YT], spin(YT))], 'with'],
          [/^……又是妳|昨天摔了三次/, [['loop', 'hongxiao', null], go('hongxiao', 134, 160, 'L')]],
          [/^今天只摔一次/, [['go', YT, { x: 110, y: 164 }, { run: true, face: 'R' }], ['jump', YT]]],
          [/一把拎住小丫頭的後領/, [seq(['in', DS, { x: 62, y: 178 }, { run: true, face: 'R' }], ['go', DS, { x: 95, y: 175 }, { run: true, face: 'R' }], ['tremble', YT, 0.8])], 'with'],
          [/回家洗碗去/, [['emote', DS, '怒', 1.8], ['droop', YT, 1.8]]],
          [/頭還扭著往台上看/, [['out', DS, { slow: true }], seq(w(0.3), ['out', YT, { slow: true }])], 'with'],
          [/班主當年也這樣說|班主當年也是這麼說的/, [['droop', 'hongxiao', 2]]]]),
        Q(/手裡繞著一條洗得發白的舊彩帶/, 'f1', set([['hongxiao', 152, 154, 'L'], ['player', 108, 162, 'R']]), [
          [/手裡繞著一條洗得發白的舊彩帶/, [go('player', 126, 160, 'R')], 'with'],
          [/姑奶奶十年沒見過一個/, [['nod', 'hongxiao']]],
          [/我的第一條是我娘拿舊裙子裁的/, [seq(['loop', 'hongxiao', 'ribbon'], w(1.6), ['loop', 'hongxiao', null])]],
          [/鮫綃。鮫人織的紗/, [['emote', 'hongxiao', '♪', 1.6]]],
          [/到死都穿不起/, [['droop', 'hongxiao', 2.6]]],
          [/下次去歸墟海眼，帶上我/, [go('hongxiao', 146, 162, 'L')]],
          [/看什麼看/, [['face', 'hongxiao', 'R'], ['emote', 'hongxiao', '怒', 1.6]]]]),
        T('hongxiao', 3, 'main', () => cast([[YT, 60, 86, 'R', 'kneel'], ['hongxiao', 168, 130, 'L'], ['player', 206, 130, 'L']]), [
          [/蹲在後院門口等/, [seq(w(0.6), ['stand', YT], ['go', YT, { x: 144, y: 131 }, { run: true, face: 'R' }])], 'with'],
          [/把一條紅彩帶放在她手上/, [['give', 'hongxiao', YT, 'bundle']], 'with'],
          [/它有沒有重量啊/, [['jump', YT]]],
          [/站好，腳尖朝外/, [['go', YT, { x: 128, y: 134 }, { face: 'R' }]]],
          [/轉了一早上，摔了十幾次/, [seq(['loop', YT, 'ribbon'], w(1.2), ['loop', YT, null], spin(YT), ['lie', YT], w(0.6), ['time', 700], ['stand', YT], spin(YT), ['kneel', YT], ['emote', YT, '淚', 2.4])], 'with'],
          [/腳伸過來，我替妳挑/, [near('hongxiao', YT, 15, 0, 'L')]],
          [/一個一個挑破，再上藥/, [['kneel', 'hongxiao'], ['tremble', YT, 1], seq(w(0.8), ['item', 'hongxiao', 'jar', 2])], 'with'],
          [/師父，明天還轉嗎/, [['stand', YT]]],
          [/^轉。後天也轉/, [['stand', 'hongxiao'], ['nod', 'hongxiao']]],
          [/換上了這一截/, [['time', 1080], ['out', YT, { run: true }], seq(go('hongxiao', 178, 130, 'R'), ['floor', 'hongxiao'], ['item', 'hongxiao', 'bundle', 2.4])], 'with']], { scene: 'rest' }),
        // ===== 白芷：藥櫃上的那一格 =====
        T('baizhi', 0, 'pre', set([['p:g6book', TB.x, TB.y], ['baizhi', 178, 168, 'L'], [n('看診的老伯'), 122, 166, 'R'], [XS, 98, 146, 'R'], ['player', 206, 160, 'L']], ['put', n('咳嗽的大嬸'), ['seat', 0]], ['put', n('抱孩子的婦人'), ['seatR', 0]]), [
          [/叫了下一位/, [['bow', n('看診的老伯')], seq(w(1), ['out', n('看診的老伯')])], 'with'],
          [/下一位是個揹著包袱的大嫂/, [['go', XS, { x: 122, y: 168 }, { face: 'R' }], seq(w(1), ['item', XS, 'book', 3])], 'with'],
          [/我不是來看病的/, [['headshake', XS]]],
          [/^……磨坊的嫂子|磨坊的嫂子/, [['emote', 'baizhi', '!', 1.8]]],
          [/村裡有人從路上帶回這本/, [['item', XS, 'book', 2.4]]],
          [/是陳老拐的字/, [['droop', XS, 1.8]]],
          [/從包袱裡拿出一格舊抽屜/, [seq(['item', XS, 'token', 1.6], w(0.8), ...swap('g6book', 'g6drawer'), ['droop', 'baizhi', 2.4])], 'with']], { extras: SICK, end: [['out', XS]] }),
        Q(/那格抽屜擺在燈下，還是關著的/, 'f1', set([['p:g6drawer', TB.x, TB.y], ['baizhi', 178, 168, 'L'], ['player', 104, 160, 'R']]), [
          [/那格抽屜擺在燈下，還是關著的/, [go('player', 122, 168, 'R')], 'with'],
          [/我一個人不太敢開/, [['droop', 'baizhi', 1.8]]],
          [/她拉開抽屜/, [seq(w(0.5), ['item', 'baizhi', 'paper', 3])], 'with'],
          [/^「這一根，是撿到妳那天/, [['item', 'baizhi', 'paper', 3]]],
          [/^……又是出師|又是出師/, [['droop', 'baizhi', 2]]],
          [/她打開油紙包/, [['item', 'baizhi', 'herb', 2.4], seq(w(1.2), ['emote', 'player', '!', 1.6])], 'with'],
          [/撿到我的那天，籃子旁邊長著白芷/, [['emote', 'baizhi', '…', 2]]],
          [/我想在後院種一叢活的/, [['nod', 'baizhi']]],
          [/下次去古林，帶我一起去/, [go('baizhi', 176, 156, 'L')]]]),
        T('baizhi', 2, 'main', set([['p:g6book', TB.x, TB.y], ['baizhi', 178, 168, 'L'], ['player', 104, 160, 'R']]), [
          [/翻到空白的一頁/, [seq(w(0.6), ['item', 'baizhi', 'pole', 2.4])], 'with'],
          [/葉子今天站起來了/, [go('player', 122, 168, 'R')]],
          [/寫自己的名字，怪彆扭的/, [['emote', 'baizhi', '汗', 1.6]]],
          [/我想了兩天/, [['droop', 'baizhi', 1.8]]],
          [/他沒說過，我猜的/, [['face', 'baizhi', 'player']]],
          [/你又沒見過他|他真做得出來|他做得出這種事/, [['nod', 'baizhi']]],
          [/白芷低頭把那一頁寫完/, [['droop', 'baizhi', 3], ['item', 'baizhi', 'pole', 3]], 'with'],
          [/出師那天的話，?他還是欠著/, [['item', 'baizhi', 'book', 2]]]]),
        T('baizhi', 3, 'main', set([['p:g6tb', TB.x, TB.y], [XS, 104, 164, 'R'], ['baizhi', 180, 160, 'L'], ['player', 206, 162, 'L']]), [
          [/磨坊的大嫂從府城回來了/, [['go', XS, { x: 122, y: 168 }, { face: 'R' }], seq(w(0.5), go('baizhi', 232, 166, 'R', { run: true }))], 'with'],
          [/有句話我憋了一路/, [['droop', XS, 1.6]]],
          [/白芷端著一個陶罐出來/, [seq(go('baizhi', 178, 168, 'L', { run: true }), ...swap('g6tb', 'g6jar'))], 'with'],
          [/^我不回去了|我在這裡有病人/, [['headshake', 'baizhi']]],
          [/把一本新抄的《灶邊方》放在陶罐旁邊/, [seq(['item', 'baizhi', 'book', 1.4], ...swap('g6jar', 'g6jarB'))], 'with'],
          [/看不懂的字，請識字的人唸/, [['nod', XS]]],
          [/我回去就跟大家說，芷丫頭出師了/, [seq(...swap('g6jarB', 'g6tb'), ['item', XS, 'jar', 2.4], ['bow', XS])]],
          [/^這個不算/, [['headshake', 'baizhi']]],
          [/大嫂走了以後/, [['out', XS], seq(w(1), ['item', 'baizhi', 'token', 2.6], w(0.4), ['droop', 'baizhi', 2])], 'with']]),
        // ===== 謝夫：她喜歡這個 =====
        T('xiefu', 0, 'pre', set([['p:g6porridge', 130, 171], ['p:g6clocks', 98, 178], [CK, 106, 164, 'R'], ['xiefu', 178, 158, 'R'], ['player', 200, 160, 'L']]), [
          [/^你順著它說的方向看過去/, [['face', 'xiefu', 'L'], ['emote', CK, '…', 2]], 'with'],
          [/粥的溫度正在下降。建議這位客人/, [go('xiefu', 158, 166, 'L')]],
          [/^失禮了。我是修鐘的|我是修鐘的/, [['emote', CK, '汗', 1.6]]],
          [/榫頭是倒著咬的/, [['item', 'xiefu', 'plate', 2.4]]],
          [/一窩銅蜂替人顧著/, [['nod', CK]]],
          [/我當是鬧鬼/, [['tremble', CK, 0.8]]],
          [/^稟報：那是謝夫/, [['nod', 'xiefu']]],
          [/這幾年花園讓一株鐵/, [['emote', CK, '!', 1.4]]],
          [/胸口的心核忽明忽暗/, [seq(['glow', 'xiefu', '#7af0e8', 0.8], w(0.5), ['glow', 'xiefu', '#7af0e8', 0.8], w(0.5), ['glow', 'xiefu', '#7af0e8', 1.6])], 'with'],
          [/修鐘師傅喝完粥就走了/, [['hide', 'p:g6clocks'], ...swap('g6porridge', 'g6tb', { x: 130, y: 171 }), ['out', CK], seq(w(0.8), go('xiefu', 232, 166, 'R'))], 'with']]),
        Q(/它站在後院，面朝偃師地宮的方向/, 'rest', () => cast([['xiefu', 196, 128, 'R'], ['player', 130, 130, 'R']]), [
          [/它站在後院，面朝偃師地宮的方向/, [go('player', 168, 130, 'R')], 'with'],
          [/謝夫正在讀取舊記錄/, [['face', 'xiefu', 'L'], ['glow', 'xiefu', '#7af0e8', 1.6]]],
          [/主人每天早上下樓一次/, [['nod', 'xiefu']]],
          [/^不知道。謝夫只知道/, [['headshake', 'xiefu']]],
          [/一次都沒有做對/, [['droop', 'xiefu', 2.4]]],
          [/^……「想」。是的/, [['glow', 'xiefu', '#7af0e8', 2.6]]],
          [/那株鐵藤，謝夫要自己動手拔/, [go('xiefu', 186, 130, 'L')]]]),
        T('xiefu', 2, 'pre', kit([['xiefu', 280, 118, 'R'], ['player', 256, 158, 'R']]), [
          [/在灶台最裡面，封蠟沒動/, [seq(['item', 'xiefu', 'jar', 1.6], w(0.6), go('xiefu', 278, 156, 'L'))], 'with'],
          [/銅蜂現在的狀況/, [['droop', 'xiefu', 1.6]]],
          [/但是今天切菜的時候/, [['glow', 'xiefu', '#7af0e8', 1.8]]],
          [/夜裡外出的時候，帶謝夫去夜市/, [['nod', 'xiefu']]]]),
        T('xiefu', 3, 'main', set([['p:g6tb', TB.x, TB.y], ['player', 122, 168, 'R'], ['lian', 132, 154, 'R'], ['qing', 108, 156, 'R'], ['shan', 206, 158, 'L'], ['xiefu', 250, 166, 'L']]), [
          [/灶房飄出一陣甜味/, [['face', ['player', 'lian', 'qing'], 'R']], 'with'],
          [/端著一籠蒸糕走進大堂/, [seq(['item', 'xiefu', 'plate', 4], go('xiefu', 180, 168, 'L'))], 'with'],
          [/它把蒸籠放在桌子正中間/, [seq(...swap('g6tb', 'g6steam'), ['emote', 'xiefu', '…', 1.8])], 'with'],
          [/^她喜歡這個。$/, [['glow', 'xiefu', '#7af0e8', 2.6]]],
          [/謝夫，這次沒有焦耶/, [['jump', 'lian']]],
          [/^你咬了一口/, [['item', 'player', 'bun', 2.4], ['item', 'lian', 'bun', 2.4], ['item', 'qing', 'bun', 2.4]], 'with'],
          [/^記錄吻合/, [['nod', 'xiefu']]],
          [/謝夫，沒有見過她/, [['droop', 'xiefu', 2]]],
          [/你從櫃子裡多拿了一副碗筷/, [seq(['item', 'player', 'bowl', 1], ...swap('g6steam', 'g6steamB'))], 'with'],
          [/謝夫夾了一塊蒸糕放進那只碗裡/, [seq(go('xiefu', 172, 158, 'L'), ['bow', 'xiefu'])], 'with'],
          [/每天晚上擺兩副碗筷/, [['glow', 'xiefu', '#7af0e8', 2]]],
          [/謝夫彎下膝蓋，關節響了兩聲/, [seq(['bow', 'xiefu'], ['kneel', 'xiefu'], ['quake', 0.2, 1])], 'with'],
          [/謝夫，站了三百年/, [['glow', 'xiefu', '#7af0e8', 2.4]]],
          [/在背面寫了一行字/, [['stand', 'xiefu'], ['item', 'xiefu', 'book', 3], ...swap('g6steam', 'g6tb'), ['hide', 'p:g6steamB']], 'with'],
          [/^「她喜歡這個。我們也喜歡。」/, [['item', 'xiefu', 'book', 3], ['glow', 'xiefu', '#7af0e8', 3]], 'with']]),
        // ===== 呂布：第五面旗 =====
        T('lubu', 0, 'pre', set([['p:g6stand', 153, 157], [TL, 153, 145, 'L'], ['player', 112, 162, 'R'], ['ruyan', 130, 168, 'R'], ['lubu', 232, 166, 'L']], ['guests', 7], ['loop', TL, 'gavel']), [
          [/一個人擋住三員大將/, [['jump', TL]]],
          [/就在這桃溪鎮上/, [['loop', TL, null], ['nod', TL]]],
          [/一滴也沒灑/, [['guests', 'cheer'], seq(['item', 'lubu', 'bowl', 5], go('lubu', 176, 174, 'L'), go('lubu', 108, 176, 'L'))], 'with'],
          [/打烊以後，說書先生收拾醒木和摺扇/, [seq(['cut', ['guests', 0], ['put', TL, { x: 160, y: 164 }], ['hide', 'p:g6stand'], iff('ruyan', ['put', 'ruyan', { x: 208, y: 158 }], ['face', 'ruyan', 'L']), ['put', 'lubu', { x: 184, y: 166 }], ['face', 'lubu', 'L'], ['put', 'player', { x: 132, y: 162 }], ['face', 'player', 'R']], ['give', 'lubu', TL, 'cup'])], 'with'],
          [/^多謝這位小哥|多謝小哥/, [['bow', TL]]],
          [/燒出了兩根黑角/, [['face', TL, 'R']]],
          [/手停在那裡/, [['item', 'lubu', 'jar', 3], ['emote', 'lubu', '…', 2.2], seq(w(1.4), ['jump', TL], ['emote', 'lubu', '!', 1.4])], 'with'],
          [/老朽還要在鎮上說幾天書/, [['face', TL, 'player']]],
          [/^不嫌。先生儘管說/, [['nod', 'player']]]], { end: [['out', TL]] }),
        Q(/呂布在後院替赤兔刷毛/, 'rest', () => cast([['p:g6chitu', 226, 134, 'R'], ['lubu', 204, 136, 'R'], ['player', 130, 132, 'R']]), [
          [/呂布在後院替赤兔刷毛/, [go('player', 172, 134, 'R'), seq(['bow', 'lubu'], ['face', 'p:g6chitu', 'L'], w(0.7), ['face', 'p:g6chitu', 'R'], ['bow', 'lubu'], ['face', 'p:g6chitu', 'L'])], 'with'],
          [/說書先生講的那把火，吾認得/, [['face', 'lubu', 'L']]],
          [/它還在燒。……仗打完了/, [['droop', 'lubu', 2]]],
          [/呂布在此，呂布在此/, [['face', 'lubu', 'R']]],
          [/^吾去跟它說一聲/, [['nod', 'lubu']]],
          [/這把火，?該由吾來熄/, [['face', 'lubu', 'L'], ['face', 'p:g6chitu', 'R']]]]),
        T('lubu', 2, 'main', set([['p:g6rod', TB.x, TB.y], ['lubu', 152, 155, 'L'], ['player', 106, 164, 'R']]), [
          [/光有桿子沒有旗/, [['face', 'lubu', 'player']]],
          [/你把一塊紅布和針線籃放在桌上/, [seq(['item', 'player', 'bundle', 1.4], ...swap('g6rod', 'g6sew'))], 'with'],
          [/這一面，吾自己縫/, [['nod', 'lubu']]],
          [/第一針下去，斷了/, [['droop', 'lubu', 1.6], seq(w(1), ['emote', 'lubu', '!', 1.4])], 'with'],
          [/第三根扎進他自己的拇指/, [seq(['jump', 'lubu'], ['emote', 'lubu', '汗', 1.6], w(0.8), ['droop', 'lubu', 3])], 'with'],
          [/縫到半夜/, [['time', 1410], ['item', 'lubu', 'bundle', 2.4]], 'with'],
          [/汝說，旗上寫什麼/, [['face', 'lubu', 'player']]],
          [/他拿筆沾了墨/, [['item', 'lubu', 'pole', 2.4], ['droop', 'lubu', 2.4]], 'with'],
          [/拿起那面空白的小旗/, [['item', 'lubu', 'bundle', 2.4]], 'with'],
          [/呂布把小旗綁上那根黑旗桿/, [seq(...swap('g6sew', 'g6tb'), ['put', 'p:g6pole', { x: 182, y: 170 }], ['face', 'lubu', 'R'])], 'with'],
          [/^這一面，不換了/, [['nod', 'lubu']]],
          [/吾讓赤兔也看看/, [['face', 'lubu', 'player']]]]),
        T('lubu', 3, 'main', () => cast([['p:g6chitu', 226, 134, 'R'], ['lubu', 202, 136, 'R'], ['player', 166, 132, 'R']]), [
          [/把旗桿插進鞍後的皮套/, [seq(w(0.5), ...swap('g6chitu', 'g6chituF', { x: 226, y: 134 }), go('lubu', 194, 136, 'R'), w(0.3), go('lubu', 202, 136, 'R'))], 'with'],
          [/赤兔回頭聞了聞那根黑桿子/, [['face', 'p:g6chituF', 'L']], 'with'],
          [/往後沒有別的了/, [['face', 'p:g6chituF', 'R'], ['nod', 'lubu']]],
          [/呂布翻身上馬/, [seq(scene('front', [['player', 176, 150, 'L'], ['miao', 40, 150, 'R']]), w(0.8), ride(-20, 340), ride(-20, 110))], 'with'],
          [/旗子掃到青苗的豆苗啦/, [['jump', 'miao'], ['emote', 'miao', '怒', 1.8]]],
          [/^吾賠！/, [['face', 'lubu', 'L'], ['face', 'p:g6chituF', 'L']]],
          [/第三圈跑完，呂布在門口勒住了馬/, [['put', TL, { x: 232, y: 156 }], ['face', TL, 'L'], ['put', 'p:g6sack', { x: 246, y: 160 }], ['call', () => [ride(Math.round((Play140.ent('p:g6chituF') || { x: 110 }).x), 340)]], seq(w(2.6), ride(-20, 118), up(0), ['put', 'lubu', { x: 142, y: 160 }], ['face', 'lubu', 'R'])], 'with'],
          [/今天才頭一回瞧見他騎馬/, [['go', TL, { x: 216, y: 162 }, { face: 'L' }]]],
          [/^改成什麼/, [go('lubu', 158, 160, 'R'), go('player', 180, 148, 'L')]],
          [/旗子插在馬鞍後頭，再也沒換過/, [['nod', TL]]],
          [/^哈哈哈！說得好/, [['jump', 'lubu']]],
          [/時候也站到了門邊/, [iff('ruyan', ['in', 'ruyan', { x: 200, y: 146 }, { from: 'door', face: 'R' }])], 'with'],
          [/先生要是忘了改，我替/, [iff('ruyan', ['face', 'ruyan', TL], ['nod', 'ruyan']), ['face', TL, 'L']]],
          [/說書先生拱了拱手，走了/, [seq(['bow', TL], ['hide', 'p:g6sack'], ['out', TL, { to: 'R' }]), seq(w(1.4), ['call', () => [['go', 'p:g6chituF', { x: 78, y: 165 }], ['go', 'lubu', { x: 104, y: 164 }]]])], 'with']], { scene: 'rest' }),
        // ===== 甜姑：鍋底那行字 =====
        T('tiangu', 0, 'pre', kit([['p:g6pot', 268, 166], ['tiangu', 284, 160, 'L', 'kneel'], ['player', 206, 164, 'R']]), [
          [/灶房飄出一股焦味/, [['emote', 'player', '!', 1.6]], 'with'],
          [/甜姑抱著銅鍋蹲在灶邊/, [go('player', 254, 156, 'R', { run: true }), ['droop', 'tiangu', 3]], 'with'],
          [/^{P}……鍋破了|……鍋破了。/, [['emote', 'tiangu', '淚', 2.2]]],
          [/她把鍋翻過來/, [...swap('g6pot', 'g6potD', { x: 268, y: 166 }), ['kneel', 'player']], 'with'],
          [/它越刷越薄，我知道啊/, [['droop', 'tiangu', 2]]],
          [/先別急，找鍋匠瞧瞧/, [['stand', 'player']]],
          [/我等一下就抱去鎮上問/, [['stand', 'tiangu'], ['nod', 'tiangu']]],
          [/一句人都沒罵/, [['hide', 'p:g6potD'], go('player', 232, 166, 'R'), seq(go('tiangu', 282, 120, 'R'), ['loop', 'tiangu', 'stir'])], 'with']]),
        Q(/銅鍋倒扣在膝蓋上/, 'f1', kit([['p:g6potD', 268, 166], ['tiangu', 284, 160, 'L', 'sitOwn'], ['player', 228, 166, 'R']]), [
          [/銅鍋倒扣在膝蓋上/, [go('player', 254, 156, 'R'), ['droop', 'tiangu', 3]], 'with'],
          [/一貼上去，?這行字就看不到了/, [['headshake', 'tiangu']]],
          [/這是我娘的名字耶/, [['emote', 'tiangu', '淚', 2]]],
          [/只有他師父補得了/, [['stand', 'tiangu']]],
          [/鍋我自己抱，不用你拿/, [['hide', 'p:g6potD'], ['item', 'tiangu', 'bowl', 0.6], ['nod', 'tiangu']]]]),
        T('tiangu', 3, 'pre', set([['player', 156, 160, 'L']]), [
          [/甜姑從外面跑回來/, [['in', 'tiangu', { x: 128, y: 162 }, { run: true, face: 'R' }], seq(w(0.4), ['item', 'tiangu', 'bundle', 3])], 'with'],
          [/鍋、鍋補好了/, [['jump', 'tiangu']]],
          [/她把布掀開/, [['put', 'p:g6potD', { x: 142, y: 176 }], ['droop', 'tiangu', 2], seq(w(1.6), ...swap('g6potD', 'g6pot', { x: 142, y: 176 }))], 'with'],
          [/他還叫我自己刻/, [['emote', 'tiangu', '汗', 1.6]]],
          [/我要用它熬第一鍋/, [['nod', 'tiangu']]]], { end: [['hide', 'p:g6pot'], ['out', 'tiangu', { to: 'kitchen', run: true }]] }),
        T('tiangu', 3, 'main', kit([['p:g6pot', 301, 112], ['tiangu', 281, 118, 'R'], ['player', 262, 128, 'R']]), [
          [/她捏著一根鐵釘/, [['item', 'tiangu', 'pole', 2.6], ['emote', 'tiangu', '汗', 2]], 'with'],
          [/我的字很醜喔/, [['face', 'tiangu', 'L']]],
          [/她咬著嘴唇，一筆一筆刻下去|她把鐵釘收回抽屜|鐵釘吱吱地響/, [['face', 'tiangu', 'R'], ['droop', 'tiangu', 3]], 'with'],
          [/刻在裡面，?只有鍋知道|歪的才是我的/, [['face', 'tiangu', 'L'], ['jump', 'tiangu']]],
          [/握著長勺一圈一圈地攪/, [['loop', 'tiangu', 'stir'], go('player', 268, 142, 'R'), seq(w(0.8), ['kneel', 'player'])], 'with'],
          [/豆子起沙了/, [['loop', 'tiangu', null], ['stand', 'player'], seq(['item', 'tiangu', 'bowl', 2.4], ['droop', 'tiangu', 2.4])], 'with'],
          [/第一碗讓給我娘|第一碗是我娘的，第二碗給你/, [['give', 'tiangu', 'player', 'bowl']]],
          [/^你喝了一口/, [['item', 'player', 'bowl', 2.4]], 'with'],
          [/看你吃不吃得出來/, [['emote', 'tiangu', '汗', 1.6]]],
          [/嘴巴好壞/, [['emote', 'tiangu', '怒', 1.4]]],
          [/她背過身去攪鍋/, [seq(['loop', 'tiangu', 'stir'], w(1.6), ['loop', 'tiangu', null], ['give', 'tiangu', 'player', 'bowl'])], 'with']]),
        // ===== 海老大：打八折的那一頓 =====
        T('hailao', 0, 'pre', set([['player', 156, 160, 'L']]), [
          [/年輕水手跑進客棧/, [['in', DM, { x: 110, y: 162 }, { run: true, face: 'R' }]], 'with'],
          [/^老大！老大在不在/, [['jump', DM], ['emote', 'player', '!', 1.4]]],
          [/海老大提著水桶從後院走出來/, [['in', 'hailao', { x: 132, y: 164 }, { from: 'kitchen', run: true, face: 'L' }]], 'with'],
          [/要來吃老大說的那一頓/, [['bow', DM]]],
          [/老子說話算話/, [['jump', 'hailao'], ['face', 'hailao', 'R']]],
          [/抓了抓頭，嗓門忽然小了/, [['face', 'hailao', 'L'], ['droop', DM, 2.4]], 'with'],
          [/想聽老大親口說一句/, [['bow', DM]]],
          [/把抹布丟回桶裡/, [['emote', 'hailao', '…', 2.2], w(0.8)], 'with']], { end: [['out', DM]] }),
        Q(/面前立著破浪號那個舊舵輪/, 'rest', () => cast([['p:g6wheel', 218, 138], ['hailao', 194, 132, 'R', 'floor'], ['player', 126, 132, 'R']]), [
          [/面前立著破浪號那個舊舵輪/, [go('player', 168, 134, 'R')], 'with'],
          [/還是答不出來/, [['face', 'hailao', 'L']]],
          [/^怕。十二年前/, [['droop', 'hailao', 2.4]]],
          [/老船長立過一個規矩/, [['stand', 'hailao']]],
          [/我沒等換新的，就下令闖/, [['droop', 'hailao', 2]]],
          [/他伸手撥了一下舵輪/, [seq(['face', 'hailao', 'R'], go('hailao', 200, 134, 'R'), ['bow', 'hailao'])], 'with'],
          [/歸墟海眼裡有一條魚王/, [['face', 'hailao', 'L']]],
          [/老子得先把燈還給他們/, [['nod', 'hailao']]]]),
        T('hailao', 2, 'main', set([['p:g6tb', TB.x, TB.y], ['player', 116, 156, 'R'], ['hailao', 180, 160, 'L']]), [
          [/二十幾個水手就擠了進來/, [seq(['in', DM, { x: 124, y: 170 }, { run: true, face: 'R' }]), ...Object.keys(CREW).map((id, i) => ['in', id, { x: DECK[i][0], y: DECK[i][1] }, { run: true, d: 0.2 + i * 0.25, face: DECK[i][0] < 150 ? 'R' : 'L' }])], 'with'],
          [/走在最後面的是個光頭大個子/, [seq(['in', MA, { x: 134, y: 156 }, { run: true, face: 'L' }], w(0.3), ['face', MA, 'R'])], 'with'],
          [/^少囉嗦，坐下/, [['jump', 'hailao']]],
          [/海老大端出一大鍋辣魚湯/, [seq(['item', 'hailao', 'bowl', 4], go('hailao', 164, 116, 'L', { run: true }), ['put', 'p:g6seven', { x: 140, y: 118 }], ['droop', 'hailao', 1.6], w(0.8), go('hailao', 180, 160, 'L', { run: true }))], 'with'],
          [/鐵錨放下碗，?站了起來/, [['go', MA, { x: 142, y: 156 }, { face: 'R' }]], 'with'],
          [/我們闖不闖|下個月又要過礁門/, [['face', [DM, ...Object.keys(CREW)], 'hailao']]],
          [/把半張桌子都照亮了/, [seq(['item', 'hailao', 'bundle', 1.2], ...swap('g6tb', 'g6scale'), ['emote', DM, '!', 1.6])], 'with'],
          [/^拿去，釘在船頭/, [seq(['give', 'hailao', MA, 'token'], ...swap('g6scale', 'g6tb'))]],
          [/看不清楚就給老子繞/, [['jump', 'hailao']]],
          [/一個都不准少，聽到沒有/, [['jump', 'hailao'], ['emote', 'hailao', '怒', 1.6]]],
          [/二十幾個人一起吼/, [all(/水手|豆苗|鐵錨/, (id) => [['jump', id]]), ['quake', 0.6, 2], seq(w(0.8), ['emote', DM, '淚', 2.4])], 'with'],
          [/這句話我替/, [['nod', MA]]],
          [/鐵錨搖搖晃晃走到櫃檯前/, [go('player', 79, 154, 'R', { run: true }), seq(['tremble', MA, 0.6], ['go', MA, { x: 102, y: 176 }, { face: 'L' }], ['item', MA, 'bundle', 2])], 'with'],
          [/^等等！一口氣來了二十幾個人/, [go('hailao', 118, 160, 'L', { run: true })]],
          [/^(……)?八折就八折/, [['droop', 'hailao', 1.6]]],
          [/海老大把鐵錨的錢袋推了回去/, [seq(['give', 'hailao', MA, 'bundle'], ['item', 'hailao', 'coin', 2.4])], 'with'],
          [/聽掌櫃的！……|這筆帳老子記著/, [go('hailao', 118, 160, 'L', { run: true })]],
          [/朝你抱了抱拳/, [['bow', MA]], 'with'],
          [/弟兄們勾著肩膀回船上去了/, [all(/水手|豆苗|鐵錨/, (id, i) => [['out', id, { run: true, d: i * 0.12 }]]), seq(go('hailao', 164, 116, 'L'), ['hide', 'p:g6seven'], ['item', 'hailao', 'bowl', 3], ['droop', 'hailao', 2.4])], 'with']], { extras: CREW }),
        // ===== 陸小七：搶台子的大師兄 =====
        T('xiaoqi', 0, 'main', set([['p:g6coins', 180, 150], [BRO, 192, 158, 'L'], ['xiaoqi', 106, 150, 'R'], ['player', 124, 168, 'R']]), [
          [/捏起了最上面那一枚/, [['bow', BRO], seq(w(0.8), ['item', BRO, 'coin', 3])], 'with'],
          [/^喂！那個不能碰/, [go('xiaoqi', 146, 158, 'R', { run: true })]],
          [/小七衝到一半，?煞住了/, [['emote', 'xiaoqi', '!', 2], w(0.8)], 'with'],
          [/^……大師兄？/, [['droop', 'xiaoqi', 1.2]]],
          [/我走的時候/, [['face', BRO, 'L']]],
          [/這座台子掛「陸家班」，誰准的/, [['emote', BRO, '怒', 1.6]]],
          [/你走上前，?站到了他前面/, [go('player', 164, 164, 'R', { run: true }), ['droop', 'xiaoqi', 2.4]], 'with'],
          [/他把那枚銅板翻過來看/, [['item', BRO, 'coin', 2.4], seq(w(1.6), ['bow', BRO])], 'with'],
          [/掌心裡一排指甲印/, [['out', BRO, { slow: true }], ['tremble', 'xiaoqi', 1.4]], 'with'],
          [/哪知道真的有人來/, [['face', 'xiaoqi', 'player'], ['face', 'player', 'L']]]]),
        Q(/把七枚銅板拆了又疊/, 'f1', set([['p:g6coins', 168, 158], ['xiaoqi', 152, 154, 'R'], ['player', 104, 162, 'R']]), [
          [/把七枚銅板拆了又疊/, [go('player', 126, 160, 'R'), ['droop', 'xiaoqi', 2.4]], 'with'],
          [/一個人哪算一個班/, [['face', 'xiaoqi', 'L']]],
          [/丟飛刀，他全都會/, [seq(['loop', 'xiaoqi', 'juggle'], w(1.6), ['loop', 'xiaoqi', null])]],
          [/站最上面的就是我/, [['jump', 'xiaoqi']]],
          [/少一個都不叫塔/, [['droop', 'xiaoqi', 2]]],
          [/加上我自己，剛好七個/, [['jump', 'xiaoqi'], ['emote', 'xiaoqi', '!', 1.6]]],
          [/拇指還在銅板上搓/, [['droop', 'xiaoqi', 3]], 'with'],
          [/我有點怕那個地方/, [['tremble', 'xiaoqi', 0.8]]],
          [/你走前面，我跟在後面/, [go('xiaoqi', 146, 162, 'L')]]]),
        T('xiaoqi', 3, 'main', set([['p:g6coins', 186, 150], ['xiaoqi', 150, 146, 'L'], ['player', 208, 156, 'L']]), [
          [/大師兄來了，身後跟著七八個/, [['in', BRO, { x: 116, y: 164 }, { run: true, face: 'R' }], ...Object.keys(TROUPE).map((id, i) => ['in', id, { x: [100, 132, 92, 148][i], y: [174, 176, 152, 178][i] }, { run: true, face: 'R', d: 0.3 + i * 0.25 }])], 'with'],
          [/演吧，演完換我們上/, [['nod', BRO]]],
          [/把六片碎鏡由低到高綁上去/, [seq(['bow', 'xiaoqi'], ['cut', ['put', 'p:g6tower', { x: 146, y: 152 }], ['put', 'xiaoqi', { x: 146, y: 116 }], ['face', 'xiaoqi', 'L'], ['put', 'player', { x: 214, y: 156 }]])], 'with'],
          [/六片碎鏡裡各站著一個小七/, [['flash', '#fff6d8', 0.8], ['loop', 'xiaoqi', 'juggle'], all(/班子的人/, (id) => [['emote', id, '!', 1.8]]), w(1.6)], 'with'],
          [/我那時候在最底下/, [['go', BRO, { x: 116, y: 158 }, { face: 'R' }]]],
          [/叮、叮，一枚都沒掉/, [['loop', 'xiaoqi', null], all(/班子的人/, (id) => [['face', id, BRO]]), seq(w(0.6), ['headshake', BRO])], 'with'],
          [/跪下去，?磕了三個頭/, [seq(['call', () => [['go', BRO, { x: 170, y: 166 }, { run: true, face: 'R' }]]], ['kneel', BRO], ['droop', BRO, 0.5], w(0.8), ['droop', BRO, 0.5], w(0.8), ['droop', BRO, 0.5], w(0.6))], 'with'],
          [/小七從桌椅上爬下來/, [['stand', BRO], seq(['go', 'xiaoqi', { x: 124, y: 152 }, { run: true }], ['go', 'xiaoqi', { x: 148, y: 166 }, { run: true, face: 'R' }], ['give', 'xiaoqi', BRO, 'paper'])], 'with'],
          [/把那一行來回讀了幾遍/, [['item', BRO, 'paper', 2], seq(w(1.6), ['give', BRO, 'xiaoqi', 'paper'])], 'with'],
          [/^……這個老酒鬼/, [['droop', BRO, 1.8]]],
          [/我留的那張字條/, [['headshake', BRO]]],
          [/他是喝醉了，自己掉進河裡的/, [['face', BRO, 'xiaoqi']]],
          [/小七把手裡的銅板翻過來/, [['item', 'xiaoqi', 'coin', 2.6], ['droop', 'xiaoqi', 3]], 'with'],
          [/是我的飛刀掉進河裡/, [['droop', 'xiaoqi', 2.4]]],
          [/他從袖子裡掏出一把紙錢/, [seq(['emote', BRO, '…', 2], w(1.2), ['give', BRO, 'xiaoqi', 'paper'])], 'with'],
          [/你把最底下那一枚抽出來/, [seq(go('player', 190, 162, 'L'), ['give', 'player', BRO, 'coin'])], 'with'],
          [/指尖都碰到了，又收了回去/, [['face', BRO, 'R'], ['droop', BRO, 1.8]], 'with'],
          [/跟灶房借了一根釘子/, [['face', BRO, 'R'], ['item', BRO, 'hammer', 2.4]], 'with'],
          [/自己跟小七去了一趟河邊/, [seq(all(/班子的人/, (id, i) => [['out', id, { run: true, d: i * 0.1 }]]), ['cut', ['hide', BRO], ['hide', 'p:g6tower'], ['put', 'xiaoqi', { x: 104, y: 164 }], ['put', 'player', { x: 150, y: 162 }], ['face', 'player', 'R'], ['time', 1410]], go('xiaoqi', 170, 158, 'R', { run: true }), ['kneel', 'xiaoqi'])], 'with'],
          [/^哎呀，點敲歪了/, [['item', 'xiaoqi', 'coin', 2]]],
          [/前面六個，回來一個了/, [['stand', 'xiaoqi'], ['jump', 'xiaoqi']]]], { extras: TROUPE }),
        // ===== 秋水：燈要掛到霧上面 =====
        T('qiushui', 0, 'pre', set([['player', 164, 160, 'R']]), [
          [/後門就被推開了/, [['in', RAFT, { x: 190, y: 163 }, { from: 'kitchen', run: true, face: 'L' }], ['in', 'qiushui', { x: 212, y: 161 }, { from: 'kitchen', run: true, d: 0.5, face: 'L' }], seq(w(1.6), ['tremble', RAFT, 1.6]), ['emote', 'player', '!', 1.6]], 'with'],
          [/^……薑湯。兩碗/, [['tremble', RAFT, 1]]],
          [/喝到第二碗才說得出話/, [['give', 'player', RAFT, 'bowl']], 'with'],
          [/霧一下子就蓋上來了/, [['tremble', RAFT, 1]]],
          [/我才看到船頭有兩盞燈/, [['face', RAFT, 'qiushui']]],
          [/夜裡看到兩盞燈的船就不用怕/, [['bow', RAFT]]],
          [/秋水擰著袖子上的水/, [['droop', 'qiushui', 2], seq(w(1.6), ['out', RAFT, { to: 'kitchen' }]), seq(w(2), ['out', 'qiushui', { to: 'kitchen' }])], 'with']]),
        Q(/船頭那兩盞燈她卸了下來/, 'rest', () => cast([['p:g6lamps', 200, 138], ['qiushui', 180, 132, 'R', 'floor'], ['player', 116, 132, 'R']]), [
          [/船頭那兩盞燈她卸了下來/, [go('player', 154, 133, 'R')], 'with'],
          [/筏子翻在下游那個彎/, [['face', 'qiushui', 'L']]],
          [/他才看見我的燈/, [['droop', 'qiushui', 1.8]]],
          [/我要是晚點經過/, [['droop', 'qiushui', 2.4]]],
          [/我哥喜歡小的/, [['stand', 'qiushui'], ['headshake', 'qiushui']]],
          [/^……要不會滅|要不會滅的/, [['face', 'qiushui', 'R']]],
          [/我想要牠的油/, [['face', 'qiushui', 'L'], ['nod', 'qiushui']]]]),
        T('qiushui', 2, 'main', () => cast([['p:g6bamboo', 190, 160], [DAD, 184, 158, 'L'], ['player', 128, 160, 'R']]), [
          [/門口站著一個拄拐杖的老人/, [['emote', 'player', '!', 1.6]], 'with'],
          [/^……爹？/, [['in', 'qiushui', { x: 156, y: 148 }, { from: 'door', face: 'R' }]]],
          [/秋水丟下手上的東西跑了出去/, [go('qiushui', 164, 156, 'R', { run: true }), seq(['put', 'p:g6bamboo', { x: 178, y: 142 }], w(0.6), ['sitOwn', DAD])], 'with'],
          [/他爹娘昨天提了一籃蛋/, [['face', DAD, 'L']]],
          [/^那孩子是下游的/, [['droop', DAD, 2]]],
          [/秋水站著沒動/, [['emote', 'qiushui', '…', 2.4], w(0.8)], 'with'],
          [/^說了。$/, [['nod', DAD]]],
          [/要掛到霧上面|得掛到霧上頭去/, [['stand', DAD]]],
          [/竹竿我削了兩天/, [['go', DAD, { x: 184, y: 150 }, { face: 'L' }]]],
          [/後天晚上會起霧|後天晚上，會起霧/, [['nod', 'qiushui']]],
          [/我六年沒碰過了|上了船只會礙事/, [['droop', DAD, 2.2]]],
          [/^好。我掛|^……好。$/, [['nod', DAD]]],
          [/^不礙事/, [['headshake', 'qiushui']]],
          [/老人沒留下來吃飯/, [seq(['go', DAD, { x: 226, y: 160 }, { slow: true }], w(0.3), ['face', DAD, 'L']), go('qiushui', 196, 158, 'R', { slow: true })], 'with'],
          [/後天晚上，你也來碼頭/, [['face', DAD, 'L']]]], { scene: 'front', min: 1200, end: [['out', DAD, { to: 'R', slow: true }]] }),
        // ===== 海若：跟娘回家的船 =====
        T('haire', 0, 'main', set([['haire', 140, 160, 'L'], ['player', 162, 158, 'L']]), [
          [/一位漁家打扮的老太太走進客棧/, [['in', GR, { x: 116, y: 162 }, { run: true, face: 'R' }], ['in', CH, { x: 96, y: 150 }, { run: true, d: 0.5, face: 'R' }]], 'with'],
          [/海若認得她/, [['emote', 'haire', '!', 1.8]], 'with'],
          [/這一頁還給妳/, [['give', GR, 'haire', 'paper']]],
          [/我兒子，?我自己找回來了/, [['face', GR, CH]]],
          [/朝海若點了點頭/, [['face', GR, 'R'], ['nod', CH]], 'with'],
          [/我一聽，?腿就軟了/, [['tremble', GR, 1]]],
          [/跟一個跑船的大哥學的/, [['go', CH, { x: 116, y: 150 }, { face: 'R' }], ['go', GR, { x: 112, y: 166 }, { face: 'R' }]]],
          [/那首歌，?是我娘教我的/, [['droop', 'haire', 1.8]]],
          [/後頭的我自己就接下去了/, [['emote', CH, '♪', 2]]],
          [/老太太在他手背上拍了兩下/, [seq(['face', GR, CH], ['nod', GR], w(0.6), ['out', GR, { to: 'stairs' }]), seq(w(1.6), ['out', CH, { to: 'stairs' }])], 'with'],
          [/這一頁我先不黏回去/, [['face', 'haire', 'R'], ['item', 'haire', 'paper', 2.4]]]]),
        T('haire', 1, 'pre', set([['haire', 150, 146, 'R'], [CH, 232, 166, 'L'], [GR, 178, 164, 'R'], ['player', 128, 162, 'R']]), [
          [/阿潮把最後一擔水倒進缸裡/, [seq(['go', CH, { x: 202, y: 164 }, { face: 'L' }], ['sitOwn', CH])], 'with'],
          [/再過幾天就開船，夜裡走/, [['face', GR, 'L']]],
          [/聽見水聲就冒汗/, [['emote', CH, '汗', 1.8]]],
          [/到時候眼睛一閉，就上去了/, [['stand', CH]]],
          [/手卻抓著板凳的邊/, [['sitOwn', CH], ['tremble', CH, 1.6]], 'with'],
          [/我們村裡有個老規矩/, [['nod', GR]]],
          [/岸上哪裡買得到/, [['headshake', GR]]],
          [/海若在表演台邊收拾東西/, [['droop', 'haire', 3], ['emote', 'haire', '…', 2.4]], 'with']]),
        Q(/海若站在二樓的窗邊/, 'f1', () => [room(['haire', 'player'], 60, 150, 34, 56), ...cast([['haire', 112, 46, 'R'], ['player', 40, 46, 'R']])], [
          [/海若站在二樓的窗邊/, [go('player', 92, 46, 'R')], 'with'],
          [/阿潮是夜裡被救上來的/, [['face', 'haire', 'L']]],
          [/可是那片海有多黑/, [['face', 'haire', 'R']]],
          [/老太太說的珠子，我知道哪裡有/, [['face', 'haire', 'L']]],
          [/每一次，?都是有船沒回來/, [['droop', 'haire', 2.4]]],
          [/我想替阿潮拿一顆/, [['nod', 'haire']]],
          [/引上岸的燈，是我點的/, [['face', 'haire', 'R']]],
          [/我自己決定。……你說呢/, [['face', 'haire', 'L']]],
          [/^……好。開船那天|開船那天，?我跟他說/, [['nod', 'haire']]],
          [/^……我本來想說的/, [['droop', 'haire', 2]]],
          [/不差他一個/, [['face', 'haire', 'R']]]]),
        T('haire', 3, 'post', set([['player', 79, 154, 'R'], ['haire', 130, 162, 'L']]), [
          [/往櫃檯上擱了一包東西/, [['in', SK, { x: 79, y: 175 }, { run: true, face: 'R' }], seq(w(1), ['give', SK, 'player', 'bundle'])], 'with'],
          [/要給雲來客棧唱歌的姑娘/, [['emote', 'haire', '!', 1.6], go('haire', 112, 166, 'L')]],
          [/嫌家裡的船太小/, [['jump', SK]]],
          [/拿出名冊，把撕下來的那一頁/, [seq(['item', 'haire', 'book', 1.8], w(1.2), ['item', 'haire', 'paper', 2.4])], 'with'],
          [/她在阿潮的名字底下添了一行/, [['item', 'haire', 'book', 2.6], ['droop', 'haire', 2.6]], 'with'],
          [/這次我不會把燈油倒進去了/, [['face', 'haire', 'player'], ['emote', 'haire', '汗', 1.6]]]], { end: [['out', SK]] }),
        // ===== 莫回：第一次就說 =====
        T('mohui', 0, 'main', () => [room(['mohui', 'player'], 70, 180, 34, 56), ...cast([['mohui', 40, 46, 'R'], [WH, 108, 46, 'R']])], [
          [/撞見一位住店的姑娘對著鏡子掉眼淚/, [seq(go('mohui', 84, 46, 'R'), ['emote', 'mohui', '!', 1.4]), ['emote', WH, '淚', 3], ['droop', WH, 3], seq(w(2.2), go('mohui', 48, 46, 'L'))], 'with'],
          [/今天一早，那位姑娘下了樓/, [scene('f1', [['mohui', 142, 160, 'L'], ['player', 166, 158, 'L']], [room(['mohui', 'player', WH]), seq(['in', WH, { x: 118, y: 162 }, { from: 'stairs', run: true, face: 'R' }], ['give', WH, 'mohui', 'paper'])])], 'with'],
          [/匣子讓雲來客棧的人贖走了/, [['face', 'player', 'mohui']]],
          [/眼袋的事，我跟他道過歉了/, [['emote', 'mohui', '汗', 1.6]]],
          [/就是(他|她)吧？/, [['emote', WH, '!', 1.6]]],
          [/我倒不回去/, [['headshake', 'mohui']]],
          [/說我再也不回來/, [['droop', WH, 2]]],
          [/我就想把那句話收回來/, [['emote', WH, '淚', 2]]],
          [/^溫姑娘，我真的做不到|溫姑娘，我做不到/, [['droop', 'mohui', 2]]],
          [/我住下來等/, [['headshake', WH]]],
          [/她收起當票，回樓上去了/, [['item', WH, 'paper', 1.4], seq(w(0.6), ['out', WH, { to: 'stairs' }]), seq(w(1.2), ['loop', 'mohui', 'k_wipe'])], 'with']], { min: 1080 }),
        T('mohui', 1, 'pre', set([['p:g6tb', 134, 171], [WH, 110, 167, 'R'], ['player', 168, 157, 'L']]), [
          [/每天早上莫回拿著抹布下樓/, [['item', WH, 'cup', 3], ['in', 'mohui', { x: 142, y: 155 }, { from: 'stairs', run: true, face: 'L' }]], 'with'],
          [/^今天可以了嗎/, [['face', WH, 'mohui']]],
          [/^今天也只照得出今天/, [['headshake', 'mohui']]],
          [/^那我明天再問/, [['droop', WH, 1.6]]],
          [/一壺茶喝到涼透/, [seq(['item', WH, 'cup', 1.4], w(0.8), ['out', WH, { to: 'stairs' }]), seq(w(2), ['droop', 'mohui', 2])], 'with']]),
        T('mohui', 3, 'main', set([['p:g6glass', TB.x, TB.y], [WH, 104, 160, 'R'], ['mohui', 178, 168, 'L'], ['player', 206, 158, 'L']]), [
          [/莫回請溫荷到大堂坐下/, [['go', WH, { x: 122, y: 168 }, { face: 'R' }]], 'with'],
          [/一位老人家扶著門簾/, [['droop', WH, 3], w(1)], 'with'],
          [/^……是我們家的門/, [['emote', WH, '!', 1.8]]],
          [/奶奶是氣我，?才不叫我的/, [['droop', WH, 2]]],
          [/溫荷把碎鏡捧在手裡/, [['tremble', WH, 2], ['emote', WH, '淚', 2.8]], 'with'],
          [/莫回進了灶房，再出來/, [seq(go('mohui', 236, 166, 'R', { run: true }), w(0.4), ['item', 'mohui', 'bowl', 2], go('mohui', 178, 168, 'L', { run: true }), ...swap('g6glass', 'g6noodle'))], 'with'],
          [/^……對面那一碗呢|對面那一碗呢/, [['face', WH, 'R']]],
          [/趁麵還熱，?跟她說/, [['nod', 'mohui']]],
          [/說到麵上的熱氣都散了/, [['droop', WH, 3], go('mohui', 200, 152, 'R'), go('player', 220, 156, 'L'), seq(w(0.8), ['emote', WH, '淚', 2.6])], 'with']]),
        T('mohui', 3, 'post', set([['mohui', 142, 160, 'L'], ['player', 166, 158, 'L']]), [
          [/溫荷背著包袱下樓/, [seq(['in', WH, { x: 118, y: 162 }, { from: 'stairs', run: true, face: 'R' }], ['give', 'mohui', WH, 'token'])], 'with'],
          [/鏡子上怎麼連個記號都沒有/, [['nod', WH]]],
          [/在鏡背一刀一刀刻了兩個字/, [['item', WH, 'blade', 3], ['droop', WH, 3], w(1)], 'with'],
          [/別人撿到，?也知道是誰的/, [['give', WH, 'mohui', 'token']]],
          [/不會讓別人撿到的/, [['droop', 'mohui', 2]]],
          [/門板一塊一塊卸下來，重新開門/, [['jump', WH]]],
          [/做法抄給我好不好/, [['bow', WH]]],
          [/妳最好改一改/, [['give', 'mohui', WH, 'paper']]],
          [/溫荷噗哧一聲笑了/, [['jump', WH], seq(w(0.8), ['item', WH, 'paper', 1.6], w(0.8), ['out', WH])], 'with'],
          [/拇指在那兩個字上蹭了蹭/, [seq(['item', 'mohui', 'token', 2], ['droop', 'mohui', 1.6], w(1.2), ['out', 'mohui', { to: 'stairs' }])], 'with']]),
        // ===== 鍾晚：山上聽更的人 =====
        T('zhongwan', 0, 'main', () => [room(['zhongwan'], 40, 230, 34, 56), ...cast([['zhongwan', 60, 46, 'R']])], [
          [/前一天夜裡三更/, [seq(go('zhongwan', 108, 46, 'R', { slow: true }), ['loop', 'zhongwan', 'bell'], w(1.8), ['loop', 'zhongwan', null])], 'with'],
          [/門裡有個老人應了一句/, [seq(go('zhongwan', 172, 46, 'R', { slow: true }), ['emote', 'zhongwan', '!', 1.6], w(1), go('zhongwan', 204, 46, 'R', { slow: true }))], 'with'],
          [/眼睛盯著樓梯/, [scene('f1', [[DAO, 72, 106, 'L'], ['player', 116, 110, 'L'], ['xuan', 136, 114, 'L']], [room([DAO, 'player', 'xuan'], 40, 146, 96, 118), ['put', 'p:g6sack', { x: 58, y: 113 }]])], 'with'],
          [/嚇貧道一跳/, [['jump', 'xuan']]],
          [/鍾晚打著呵欠下樓/, [seq(['in', 'zhongwan', { x: 46, y: 106 }, { from: 'stairs', face: 'R' }], ['jump', DAO])], 'with'],
          [/先一短，再兩長。$/, [['nod', DAO]]],
          [/昨天晚上回我「知道了」的/, [['emote', 'zhongwan', '!', 1.8]]],
          [/這拍子老道在山上聽了三十年/, [['bow', DAO]]],
          [/老道年年上去，?就為聽那個/, [['nod', DAO]]],
          [/老道坐到天亮，一聲都沒等到/, [['droop', DAO, 2]]],
          [/我搬到山下來住了/, [['headshake', 'zhongwan']]],
          [/把三更聽夠了再走/, [['jump', DAO]]],
          [/老道士坐回去喝粥了/, [['go', DAO, { x: 76, y: 106 }, { face: 'R' }], seq(w(0.4), ['item', DAO, 'bowl', 2.4]), go('zhongwan', 42, 96, 'R')], 'with'],
          [/^怎麼了？/, [go('player', 62, 116, 'L'), ['go', DAO, { x: 92, y: 106 }, { face: 'R' }]]],
          [/還是有人聽見了/, [['droop', 'zhongwan', 2.4]]]], { min: 1400, end: [['out', DAO, { to: 'stairs' }]] }),
        T('zhongwan', 1, 'main', set([['p:g6book', TB.x, TB.y], [DAO, 122, 168, 'R'], ['zhongwan', 178, 168, 'L'], ['player', 206, 158, 'L']]), [
          [/摸出一本巴掌大的小冊子/, [['item', DAO, 'book', 2.4]], 'with'],
          [/冊子上沒寫別的/, [['droop', 'zhongwan', 2.4]], 'with'],
          [/那姑娘比老道勤快多了/, [['jump', DAO]]],
          [/把那六個字從頭數到尾/, [seq(['nod', 'zhongwan'], w(0.3), ['nod', 'zhongwan'])], 'with'],
          [/是有人在聽的/, [['droop', 'zhongwan', 2]]],
          [/最底下那一盞，亮著/, [['emote', 'zhongwan', '!', 1.8]]],
          [/桌上的手指縮了一下/, [['tremble', 'zhongwan', 0.8]], 'with'],
          [/她轉過頭來看你/, [['face', 'zhongwan', 'player'], ['emote', 'zhongwan', '…', 2]], 'with'],
          [/下來的時候，?想留一盞|我也是前陣子才知道/, [['face', 'zhongwan', DAO]]],
          [/^空的？/, [['emote', DAO, '?', 1.8]]],
          [/老道士眨了眨眼，笑了/, [seq(w(0.8), ['jump', DAO], ['jump', DAO])], 'with'],
          [/鍾晚沒有點頭/, [['droop', 'zhongwan', 2]], 'with'],
          [/老道士回房以後/, [['out', DAO, { to: 'stairs', run: true }], ['droop', 'zhongwan', 2.4]], 'with'],
          [/燈油燒完了要回去添/, [['face', 'zhongwan', 'player']]],
          [/火我想自己去拿/, [['nod', 'zhongwan']]]]),
        T('zhongwan', 3, 'main', set([[DAO, 114, 162, 'R'], ['p:g6sack', 100, 168], ['player', 166, 160, 'L'], ['zhongwan', 232, 166, 'L']]), [
          [/老道士把竹簍揹上了肩/, [['hide', 'p:g6sack'], ['bow', DAO]], 'with'],
          [/鍾晚從灶房抱出一小罈米酒/, [seq(go('zhongwan', 140, 162, 'L', { run: true }), ['item', 'zhongwan', 'wine', 2.4])], 'with'],
          [/冷了就喝一口/, [['give', 'zhongwan', DAO, 'wine']]],
          [/總算有東西配了/, [['jump', DAO]]],
          [/她拉起腰間那段鐘繩/, [['item', 'zhongwan', 'token', 2.4]], 'with'],
          [/城空了不要緊|就知道報更的姑娘在山下好好的/, [['nod', DAO]]],
          [/鍾晚追了兩步/, [seq(['go', DAO, { x: 48, y: 162 }, { face: 'L' }]), seq(w(1.2), go('zhongwan', 104, 164, 'L', { run: true }))], 'with'],
          [/這一次，我先說/, [['face', DAO, 'R'], ['bow', 'zhongwan']]],
          [/你晚上再用|晚上再用。$/, [['emote', 'zhongwan', '汗', 1.8]]],
          [/老道士笑得竹簍都在抖/, [seq(['tremble', DAO, 1], ['out', DAO], ['cut', ['time', 1400], ['put', 'zhongwan', { x: 112, y: 46 }], ['face', 'zhongwan', 'R']], w(0.8), go('zhongwan', 150, 46, 'R', { slow: true }))], 'with']]),
        // ===== 慧明禪師：缽裡最後一粒米 =====
        T('huiming', 0, 'main', set([[YL, 48, 162, 'R'], ['huiming', 146, 160, 'L'], ['player', 170, 158, 'L']]), [
          [/門口站著一個小沙彌/, [['item', YL, 'paper', 4]], 'with'],
          [/小僧一粒，六月來過的/, [['bow', YL]]],
          [/怎麼又下山了/, [['emote', 'huiming', '!', 1.6]]],
          [/叫小僧來吵師父/, [['go', YL, { x: 122, y: 162 }, { run: true, face: 'R' }]]],
          [/慧明禪師拆開信/, [seq(['give', YL, 'huiming', 'paper'], ['droop', 'huiming', 2])], 'with'],
          [/把燙手的山芋丟給貧僧了/, [['headshake', 'huiming']]],
          [/柴房旁邊那個小間還空著/, [['face', 'huiming', 'player']]],
          [/^不用扣。多一雙筷子/, [['nod', 'player']]],
          [/小僧會洗碗、會掃地/, [['jump', YL]]],
          [/他抱起桌上的髒碗就往灶房跑了/, [['put', 'p:g6sack', { x: 122, y: 166 }], seq(['item', YL, 'plate', 4], ['go', YL, { x: 178, y: 172 }, { run: true }], ['out', YL, { to: 'kitchen', run: true }])], 'with'],
          [/被禪師拎著後領帶回去睡覺/, [seq(['cut', ['time', 1380], ['put', YL, { x: 206, y: 164 }], ['face', YL, 'L'], ['put', 'huiming', { x: 232, y: 166 }], ['loop', YL, 'c_sweep']], w(1.4), go('huiming', 222, 162, 'L'), ['loop', YL, null], ['droop', YL, 1.4], w(0.4), ['call', () => [['out', 'huiming', { to: 'kitchen' }], ['out', YL, { to: 'kitchen' }]]])], 'with']]),
        Q(/慧明禪師坐在後院的菜畦邊/, 'rest', () => cast([['huiming', 188, 132, 'L', 'floor'], ['player', 122, 132, 'R']]), [
          [/慧明禪師坐在後院的菜畦邊/, [go('player', 164, 133, 'R'), ['item', 'huiming', 'bowl', 3]], 'with'],
          [/一朵一朵，全進了貧僧碗裡/, [['droop', 'huiming', 1.8]]],
          [/他說他在念經/, [['headshake', 'huiming']]],
          [/禪師把舊缽在手上轉了半圈/, [['item', 'huiming', 'bowl', 3]], 'with'],
          [/缽裡只剩一粒米/, [['droop', 'huiming', 2]]],
          [/就叫一粒吧/, [['nod', 'huiming']]],
          [/有人給，接著就是了/, [['stand', 'huiming']]],
          [/^善哉。貧僧聽到這句話/, [['bow', 'huiming']]],
          [/^施主這一說，貧僧倒有點失望/, [['droop', 'huiming', 1.8]]],
          [/貧僧倒要看他怎麼讓/, [['jump', 'huiming']]],
          [/總得有人幫忙扛回來/, [['bow', 'huiming']]]]),
        T('huiming', 3, 'main', set([['p:g6tb', TB.x, TB.y], [YL, 122, 168, 'R'], ['huiming', 232, 166, 'L'], ['player', 206, 156, 'L']]), [
          [/慧明禪師端出一盤「留一塊」/, [seq(['item', 'huiming', 'plate', 4], go('huiming', 178, 168, 'L', { run: true }), ...swap('g6tb', 'g6mush'))], 'with'],
          [/香菇味飄過去/, [['jump', YL], seq(w(0.8), ['bow', YL])], 'with'],
          [/師父，大的給師父/, [['bow', YL]]],
          [/伸出一根手指，把盤子按住了/, [['bow', 'huiming'], seq(w(1.4), ['item', 'huiming', 'bowl', 1.2], ['item', YL, 'bowl', 2.4])], 'with'],
          [/^大的給/, [['nod', 'huiming']]],
          [/^可是小僧……/, [['droop', YL, 1.6]]],
          [/眼淚掉進了碗裡/, [['item', YL, 'bowl', 3], seq(w(1.2), ['emote', YL, '淚', 2.6], ['tremble', YL, 1.2])], 'with'],
          [/家裡最後一塊肉/, [['droop', 'huiming', 2]]],
          [/為什麼是大的給小僧/, [['emote', YL, '?', 1.6]]],
          [/你不欠貧僧的/, [['headshake', 'huiming']]],
          [/分師父一半，行不行/, [['jump', YL]]],
          [/分的可以，讓的不行/, [['nod', 'huiming']]],
          [/他搶著去洗缽/, [...swap('g6mush', 'g6tb'), seq(['item', YL, 'bowl', 3], ['go', YL, { x: 178, y: 178 }, { run: true }], ['go', YL, { x: 256, y: 160 }, { run: true }], ['quake', 0.2, 1], ['jump', YL])], 'with'],
          [/他臉都白了/, [['tremble', YL, 1.4], seq(go('huiming', 234, 164, 'R', { run: true }), ['item', 'huiming', 'bowl', 2.6], ['droop', 'huiming', 1.6])], 'with'],
          [/過了幾天，一粒揹著小包袱/, [seq(['cut', ['time', 480], ['hide', 'p:g6tb'], ['put', YL, { x: 116, y: 162 }], ['face', YL, 'R'], ['put', 'huiming', { x: 140, y: 162 }], ['face', 'huiming', 'L'], ['put', 'player', { x: 164, y: 160 }], ['face', 'player', 'L']], ['give', 'huiming', YL, 'bun'], ['bow', YL], ['out', YL])], 'with']]),
        // ===== 血手廚魔：小二的出師刀 =====
        T('xueshou', 0, 'main', set([['player', 150, 160, 'L']]), [
          [/一位大娘就闖了進來/, [['in', MOM, { x: 116, y: 162 }, { run: true, face: 'R' }], seq(w(1.2), ['item', MOM, 'paper', 3])], 'with'],
          [/把他交出來/, [['jump', MOM], ['emote', MOM, '怒', 1.8]]],
          [/你們這是開客棧還是開黑店/, [['item', MOM, 'paper', 2.4]]],
          [/灶房的門簾掀開了/, [seq(['put', 'xueshou', { x: 250, y: 166 }], ['item', 'xueshou', 'blade', 4], go('xueshou', 202, 162, 'L'))], 'with'],
          [/誰在外面吵/, [['face', 'player', 'R']]],
          [/大娘腿一軟/, [['kneel', MOM], ['tremble', MOM, 1.4], ['in', S2, { x: 178, y: 168 }, { from: 'kitchen', run: true, face: 'L' }]], 'with'],
          [/娘！妳怎麼來了/, [['go', S2, { x: 134, y: 170 }, { run: true, face: 'L' }], ['stand', MOM]]],
          [/娘這就帶/, [['emote', MOM, '怒', 1.6]]],
          [/^人，本座不放/, [['go', 'xueshou', { x: 186, y: 162 }, { face: 'L' }], ['tremble', MOM, 1]]],
          [/他手上那是甜菜根的汁/, [['face', 'player', 'L']]],
          [/你自己跟大娘說/, [['face', 'player', 'R']]],
          [/^……本座的意思是|本座的意思是，本座還在想|本座的意思是，本座重|本座的意思是，十/, [['droop', 'xueshou', 1.8]]],
          [/偏偏就是那雙手/, [['tremble', MOM, 1]], 'with'],
          [/^娘，我不回去/, [['headshake', S2]]],
          [/娘也不走/, [['face', 'player', 'L']]],
          [/大娘住進了二樓的客房/, [['out', MOM, { to: 'stairs' }], seq(w(0.8), ['out', S2, { to: 'kitchen' }])], 'with'],
          [/^……罷了|在下把爬樓梯的心/, [['droop', 'xueshou', 2.4]]]]),
        Q(/灶上還擱著一碗雞粥/, 'f1', kit([['p:bowl', 292, 160], ['xueshou', 276, 152, 'R'], ['player', 230, 166, 'R']]), [
          [/灶上還擱著一碗雞粥/, [go('player', 256, 162, 'R'), ['droop', 'xueshou', 3]], 'with'],
          [/還是沒碰/, [['face', 'xueshou', 'L']]],
          [/本座借來看了三遍/, [['item', 'xueshou', 'paper', 2.4]]],
          [/^不煮了。這雙手/, [['headshake', 'xueshou']]],
          [/就讓他片一條魚/, [['nod', 'xueshou']]],
          [/本座這把跟了三十年/, [['item', 'xueshou', 'blade', 2.6]]],
          [/那層鐵，?本座要剝下來/, [['nod', 'xueshou']]],
          [/沒有要押著誰/, [['emote', 'xueshou', '汗', 1.8]]]]),
        T('xueshou', 3, 'main', set([['p:g6cut', TB.x, TB.y], [MOM, 104, 156, 'R'], [S2, 132, 166, 'R'], ['xueshou', 206, 160, 'L'], ['player', 226, 152, 'L']]), [
          [/挑了離灶房最遠的位子坐/, [['droop', MOM, 1.8], ['go', S2, { x: 178, y: 168 }, { face: 'L' }]], 'with'],
          [/血手廚魔把一把新刀擱在砧板上/, [seq(['face', S2, 'R'], ['item', 'xueshou', 'blade', 2.8])], 'with'],
          [/這把刀沒有嚇過人/, [['give', 'xueshou', S2, 'blade']]],
          [/^是，師父！/, [['bow', S2]]],
          [/小二把鮮魚按在砧板上，手抖了一下/, [['face', S2, 'L'], ['tremble', S2, 1.2], go('xueshou', 214, 162, 'L')], 'with'],
          [/魚是市場買的，早就不動了/, [['droop', S2, 1.2]]],
          [/^刀下去了/, [seq(['item', S2, 'blade', 2.2], ['bow', S2], ['bow', S2], ...swap('g6cut', 'g6fish'))], 'with'],
          [/夾起一片放進嘴裡/, [['go', MOM, { x: 122, y: 168 }, { face: 'R' }], w(1.6)], 'with'],
          [/^……好吃。|看什麼，我平常吃/, [['emote', MOM, '!', 1.6], seq(w(0.4), ['jump', S2])]],
          [/廚子等一輩子，就等這兩個字/, [['nod', 'xueshou']]],
          [/看著那雙紅手/, [['emote', MOM, '…', 2]], 'with'],
          [/三十年，洗不掉。……不是血/, [['droop', 'xueshou', 1.8]]],
          [/我兒子的手，以後也會變成這樣/, [['face', MOM, 'R'], ['emote', MOM, '?', 1.6]]],
          [/他做的菜不用紅/, [['headshake', 'xueshou']]],
          [/隔天一早，大娘揹著包袱回村了/, [seq(['cut', ['time', 480], ['hide', 'p:g6fish'], ['put', MOM, { x: 114, y: 164 }], ['face', MOM, 'R'], ['put', S2, { x: 138, y: 164 }], ['face', S2, 'L'], ['put', 'xueshou', { x: 184, y: 160 }]], ['item', MOM, 'bowl', 1.6], ['bow', MOM], ['out', MOM])], 'with'],
          [/寫了一張「好吃」/, [seq(['item', S2, 'paper', 1.8], ['go', S2, { x: 160, y: 166 }, { face: 'R' }], ['give', S2, 'xueshou', 'paper'], ['droop', 'xueshou', 2.4])], 'with']]),
      ];
    })(),
    // ---------- 提示小場景 ----------
    // v100hint.js 的 s2:2：姜鐵兒坐在桌邊吃粥，聽到少掌櫃來才抬頭說話；自動規則讓她站到帳台旁邊
    { when: /大堂裡的姜鐵兒已經喝到第三碗粥/, start: [['put', 'tie', ['seat', 1]], ['put', 'player', 'deskF']], cue: [[/大堂裡的姜鐵兒已經喝到第三碗粥/, [['seq', ['item', 'tie', 'bowl', 2.4], ['go', 'player', ['near', 'tie', 22, 6]], ['face', 'player', 'tie'], ['face', 'tie', 'player']]], 'with'], ['@tie', [['face', 'tie', 'player']], 'pre']] },
    //   v202：第二輪起她是自己循著灶火味找來的，一早蹲在爐子前面修爐門（story-11 的 v202story）
    { when: /姜鐵兒蹲在爐子前面，正把爐門的鐵片/, scene: 'f1', start: [['put', 'tie', 'stove'], ['face', 'tie', 'R'], ['kneel', 'tie'], ['put', 'player', { x: 200, y: 152 }], ['face', 'player', 'R']], cue: [
      [/姜鐵兒蹲在爐子前面，正把爐門的鐵片/, [['item', 'tie', 'hammer', 4], ['go', 'player', ['near', 'tie', -20, 8], { face: 'R' }]], 'with'],
      [/^少掌櫃早！/, [['stand', 'tie'], ['face', 'tie', 'player'], ['jump', 'tie']], 'with'],
      [/^天外隕鐵，就是從天上掉下來的鐵|天上掉下來的鐵啊/, [['face', 'tie', 'player']]],
      [/他想要一塊/, [['droop', 'tie', 1.6]]],
      [/帶上我好不好/, [['jump', 'tie']]],
      [/下回我們一起去/, [['nod', 'player']]]] },
    // story-11.js 的 laba9_202：臘月初九早上，前一天做了抉擇以後大家的反應（五種）
    E(/回來的時候滿袖子石粉/, 'f1', 480, {}, () => cast([['lian', 152, 150, 'L'], ['miao', 178, 160, 'L'], ['qing', 204, 150, 'L'], ['shan', 228, 160, 'L']]), [
      [/天剛亮你就出了一趟門/, [['in', 'player', { x: 126, y: 156 }, { from: 'door', face: 'R' }], ['item', 'player', 'blade', 4]], 'with'],
      [/你一大早拿著菜刀去哪裡呀/, [['emote', 'lian', '?', 1.6]]],
      [/醜得很，先別去看/, [['emote', 'player', '汗', 1.8]]],
      [/三袋麵粉都吃光了/, [['item', 'lian', 'bundle', 2.4]]],
      [/它頭一回睡得這麼沉/, [iff('miao', ['nod', 'miao'])]],
      [/吃麵的時候撞了一下肩膀/, [iff('qing', ['jump', 'qing'])]],
      [/今天照常開門/, [['nod', 'player']]]]),
    E(/你就下到地窖看了一次井。走上樓梯/, 'f1', 440, {}, () => [...cast([['lian', 168, 150, 'R'], ['miao', 142, 158, 'R'], ['shan', 116, 150, 'R']]), ['put', 'player', { x: 236, y: 166 }], ['face', 'player', 'L']], [
      [/你就下到地窖看了一次井。走上樓梯/, [['seq', ['go', 'player', { x: 194, y: 156 }, { slow: true, face: 'L' }], ['droop', 'player', 2]]], 'with'],
      [/你的臉好白/, [['item', 'lian', 'bowl', 3], ['emote', 'lian', '汗', 1.8]]],
      [/它現在是跟著你喘氣的/, [iff('miao', ['nod', 'miao'])]],
      [/^往後要出鎮子辦事/, [near('shan', 'player', -22, 10, 'R')]],
      [/到底能走多遠/, [['face', 'player', 'L']]]]),
    E(/聲，整間客棧靜得聽得見樑木在響|了，整間客棧靜得聽得見樑木在響/, 'f1', 480, {}, () => cast([['player', 126, 156, 'R'], ['lian', 152, 150, 'L'], ['miao', 178, 160, 'L']]), [
      [/怎麼淡了一點呀/, [['item', 'lian', 'bowl', 3]]],
      [/^……地底下好安靜|現在要把耳朵貼在地上|現在聽不見了/, [iff('miao', ['droop', 'miao', 2.4])]],
      [/^是我請他們封的/, [['droop', 'player', 2]]],
      [/大家昨天晚上都睡得很好/, [iff('miao', ['headshake', 'miao'])]],
      [/早上打更的老何說/, [iff('shan', ['in', 'shan', { x: 102, y: 160 }, { from: 'door', face: 'R' }], ['item', 'shan', 'bundle', 2.4])], 'with'],
      [/菜還是一樣要炒/, [['nod', 'player']]]]),
    E(/地窖裡的水聲隆隆響了一整個晚上/, 'f1', 480, {}, () => cast([['player', 126, 156, 'R'], ['lian', 152, 148, 'L']]), [
      [/地窖裡的水聲隆隆/, [['quake', 0.3, 1.6]], 'with'],
      [/後院的冬菜一個晚上就長高了一截/, [iff('miao', ['in', 'miao', { x: 178, y: 158 }, { from: 'kitchen', run: true, face: 'L' }], ['item', 'miao', 'leaf', 3])], 'with'],
      [/山裡頭也叫了一整夜/, [['emote', 'lian', '汗', 1.8]]],
      [/把後門的門閂換成粗的了/, [iff('shan', ['in', 'shan', { x: 206, y: 152 }, { from: 'kitchen', face: 'L' }], ['item', 'shan', 'hammer', 2.4])], 'with'],
      [/^井是我讓他們開的/, [['droop', 'player', 2]]]]),
    E(/你就坐在大堂裡了/, 'f1', 440, {}, () => [...cast([['lian', 176, 112, 'L']]), ['put', 'player', ['seat', 0]], ['item', 'player', 'cup', 3], ['droop', 'player', 3]], [
      [/你昨晚沒睡好/, [near('lian', 'player', 22, 8, 'L')], 'with'],
      [/昨天我到底該說什麼/, [['droop', 'player', 2.6]]],
      [/俺就守在門口，誰也別想進來/, [iff('shan', ['in', 'shan', ['near', 'player', -24, 14], { from: 'door', face: 'R' }])], 'with'],
      [/阿蓮先去煮粥/, [iff('lian', ['nod', 'lian'])]],
      [/今天還有客人要來/, [['stand', 'player'], iff('lian', ['out', 'lian', { to: 'kitchen' }])], 'with']]),
    // story-11.js 的 m2_case202：沈硯從荒山回來，坐下來吃麵，說找到失蹤的樵夫了；最後走到門口等粥
    E(/一早，沈硯從荒山回來，鞋底全是泥/, 'f1', 480, {}, () => [...cast([['player', 150, 154, 'L'], ['lian', 210, 150, 'L']]), ['hide', 'shenyan']], [
      [/一早，沈硯從荒山回來/, [['seq', ['in', 'shenyan', ['seat', 1], { from: 'door' }], ['face', 'shenyan', 'R'], ['wait', 0.6], iff('lian', ['go', 'lian', ['near', 'shenyan', 24, 10], { face: 'L' }], ['give', 'lian', 'shenyan', 'bowl'], ['go', 'lian', { x: 180, y: 150 }, { face: 'L' }])]], 'with'],
      [/今天沒加辣油/, [near('player', 'shenyan', 24, 10, 'L')], 'with'],
      [/都不在了？/, [['droop', 'player', 2.4]]],
      [/鎮口那張尋人的告示/, [['item', 'shenyan', 'paper', 3]]],
      [/阿蓮再煮一鍋粥/, [near('lian', 'player', 22, -4, 'L')], 'with'],
      [/好，米多放一點/, [['face', 'player', 'lian'], iff('lian', ['nod', 'lian'], ['out', 'lian', { to: 'kitchen' }])]],
      [/把那碗麵吃完，走到門口/, [['seq', ['item', 'shenyan', 'bowl', 1.6], ['stand', 'shenyan'], ['go', 'shenyan', { x: 44, y: 162 }, { face: 'R' }]]], 'with']]),
    // story-11.js 的 m2_ask213：打倒殭屍王的時候沒帶沈硯，沈硯來拜託少掌櫃帶路去將軍陵墓
    E(/一早，沈硯坐在靠門那一桌，桌上攤著一張紙/, 'f1', 480, {}, () => [...cast([['player', 206, 154, 'L']]), ['put', 'shenyan', ['seat', 1]], ['face', 'shenyan', 'R'], ['item', 'shenyan', 'paper', 5]], [
      [/殭屍王倒了，那五個樵夫/, [near('player', 'shenyan', 24, 10, 'L')], 'with'],
      [/我們打倒牠就下山了/, [['droop', 'player', 2]]],
      [/下次去荒山古墓/, [['nod', 'player']]],
      [/照著摺痕折好/, [['item', 'shenyan', 'paper', 1.6]], 'with']]),
    // story-11.js 的 er_miao_late202：六月過完了，青苗沒有開成花，坐在田埂上；最後跑到老桃樹旁邊道謝
    E(/六月過完了。天剛亮，青苗坐在田埂上/, 'farm', 440, {}, () => cast([['miao', 172, 158, 'L', 'sitLow'], ['player', 70, 158, 'R']]), [
      [/六月過完了。天剛亮/, [['droop', 'miao', 6], go('player', 146, 160, 'R')], 'with'],
      [/有沒有哪裡不舒服/, [['kneel', 'player']], 'with'],
      [/老桃樹把它的靈氣分給我/, [['glow', 'miao', '#a8f090', 2.4]], 'with'],
      [/^是我不好。說好|我該早點帶妳去喝的/, [['droop', 'player', 2]], 'with'],
      [/明年我要開兩朵/, [['stand', 'miao'], ['stand', 'player'], ['jump', 'miao']], 'with'],
      [/跑到老桃樹旁邊/, [scene('rest', [['miao', 196, 112, 'R'], ['player', 128, 114, 'R']], [['seq', go('miao', 258, 108, 'R', { run: true }), ['glow', 'miao', '#a8f090', 2]]], 445)], 'with']]),
    // story-11.js 的 er_an_late202：重陽過了，牛大娘沒能來，阿牛坐在門檻上
    E(/阿牛沒去洗澡，一個人坐在門檻上/, 'f1', undefined, {}, () => cast([['aniu', 44, 162, 'L', 'sitLow'], ['player', 156, 156, 'L']]), [
      [/一個人坐在門檻上/, [go('player', 112, 156, 'L')], 'with'],
      [/俺沒叫娘來/, [['face', 'aniu', 'R'], ['droop', 'aniu', 3]], 'with'],
      [/又小又擠|話到嘴邊，又吞回去了|話到嘴邊又吞回去/, [['emote', 'aniu', '汗', 1.8]], 'with'],
      [/最好的那間|街上最好的茶館/, [['nod', 'player']]],
      [/請娘明年中秋來看月亮/, [['stand', 'aniu'], ['jump', 'aniu']], 'with'],
      [/一口氣扛進了灶房/, [['seq', ['item', 'aniu', 'bundle', 3.4], go('aniu', 200, 160, 'R'), ['out', 'aniu', { to: 'kitchen' }]]], 'with']]),
    // story-03.js 的 mq:huiming:3：全鎮的粥在客棧門口分（以前接不上的步驟，2026-12-24 接回來）
    E(/八斤米，外加四斤紅豆/, 'front', 330, {}, () => cast([['p:g4vat', 160, 156], ['huiming', 186, 154, 'L'], ['player', 136, 154, 'R']]), [
      [/肥水不流外人田/, [['emote', 'huiming', '汗', 1.8]], 'with'],
      [/那鍋粥從清晨分到黃昏/, [['time', 420],
        ['show', 'o:挑夫', { x: 238, y: 164 }], ['face', 'o:挑夫', 'L'], ['item', 'o:挑夫', 'bowl', 6],
        ['seq', ['wait', 0.6], ['in', 'o:小乞丐', { x: 112, y: 160 }, { from: 'L', run: true, face: 'R' }], ['give', 'player', 'o:小乞丐', 'bowl'], ['jump', 'o:小乞丐'], ['out', 'o:小乞丐', { to: 'L' }]],
        ['seq', ['wait', 0.3], ['in', 'o:老婦人', { x: 210, y: 160 }, { from: 'R', face: 'L' }], ['give', 'huiming', 'o:老婦人', 'bowl'], ['item', 'o:老婦人', 'bowl', 1.6]]], 'with'],
      [/多舀的那半勺/, [['time', 1080], ['face', 'huiming', 'player']], 'with'],
      [/也要往別人碗裡多添一點/, [['droop', 'huiming', 2.4]], 'with']]),
    // story-03.js 的 mq:xueshou:3：食盒送出去，第七天空碗回來
    E(/六百文、四隻雞。本座會還/, 'f1', undefined, {}, () => cast([['xueshou', 162, 154, 'L'], ['player', 136, 156, 'R']]), [
      [/你別退後啊/, [['seq', go('player', 118, 158, 'R'), ['wait', 0.6], ['emote', 'xueshou', '汗', 1.8]]], 'with'],
      [/食盒送出去的第七天/, [scene('front', [['xueshou', 168, 152, 'L'], ['player', 196, 154, 'L']], [
        ['show', 'cHy1', { x: 142, y: 156 }], ['face', 'cHy1', 'R'],
        ['seq', ['wait', 0.5], ['give', 'cHy1', 'xueshou', 'bowl'], ['bow', 'cHy1'], ['out', 'cHy1', { to: 'L' }]]], 540)], 'with'],
      [/^……「(還是)?好吃。」/, [['item', 'xueshou', 'paper', 3], ['droop', 'xueshou', 2.6]], 'with']]),
    // v100hint.js 的 mq:guqu:2：顧曲低頭看琴盒的夾層，看了一會兒才開口
    { when: /顧曲打開琴盒的夾層/, cue: [[/顧曲打開琴盒的夾層/, [['go', 'player', ['near', 'guqu', -22, 4]], ['droop', 'guqu', 2.6]], 'with']] },
  );
})();

// ===== [v198qixistage] 七夕夜的走位：二十一位戀人，一共七十六場 =====
// 用途：第一種（story-04 的 QIXI）和 story-11 的 QIXI198 誰站在哪裡、做什麼。都是照開頭的台詞找（first: true）
//   夜景和攤子（p: 開頭的道具）畫在 art-08 的 v198qixibg；half 是把滿月改成初七的半月
(function () {
  const { near, fx, mark, snd, scene, E } = Play140.H, go = (id, x, y, face, o) => ['go', id, { x, y }, Object.assign({ face }, o || {})];
  // 開頭站位：戀人今天一定在場，不用再看在不在客棧；第一句才走進來的人先不擺出來；大堂只留這兩個人（客人很多的那幾場不用）
  const put = (L) => L.flatMap(([id, x, y, d, pose]) => [['put', id, { x, y }], ...(d ? [['face', id, d]] : []), ...(pose ? [[pose, id]] : [])]);
  const alone = (keep) => ['call', () => { for (const e of Stage140.S.ents) if (e.id && e.home && !keep.includes(e.id)) e.gone = true; }];
  const ins = (acts, out) => { for (const a of acts || []) { if (!Array.isArray(a)) continue; if (a[0] === 'in') out.push(...[].concat(a[1])); else if (a[0] === 'seq') ins(a.slice(1), out); } return out; };
  const Q = (when, sc, set, list, cue, more, min) => E(when, sc, min || 1230, Object.assign({ half: 1 }, set), () => {
    const late = ins(cue[0] && cue[0][1], []).filter((x) => x === 'player' || COMPANIONS[x]), here = list.map((q) => q[0]);
    return [...late.map((x) => ['hide', x]), ...(sc === 'f1' && !(more || []).some((q) => q[0] === 'guests') ? [alone(here)] : []), ...put(list), ...(more || [])];
  }, cue);
  const sfx = (n) => ['call', () => { try { Synth.sfx(n); } catch (e) { Dbg.err(e, 'v198qixi'); } }];
  const seq = (...a) => ['seq', ...a], wait = (n) => ['wait', n], kn = (...w) => ['kneel', w], up = (...w) => ['stand', w];
  // v214：st 坐到旁邊的椅子上、so 坐自己帶的小凳子、lo 坐在台階這種矮的東西上、ed 坐在屋脊上、fl 坐在地上
  const st = (...w) => ['sit', w], so = (...w) => ['sitOwn', w], lo = (...w) => ['sitLow', w], ed = (...w) => ['sitEdge', w], fl = (...w) => ['floor', w];
  const up0 = (dx) => { const r = Stage140.SPOT.front.roof(); return { x: r.x + dx, y: r.y }; };
  const roof = (list) => ['call', () => list.flatMap(([id, dx, d, pose]) => { const p = up0(dx); return [['put', id, p], ['face', id, d], ...(pose ? [[pose, id]] : [])]; })];
  const roofGo = (id, dx, face) => ['call', () => [['go', id, up0(dx), { face, slow: true }]]];
  // 後院的石桌：左邊、右邊的石凳，桌上放東西
  const T = { l: [266, 118], r: [304, 118], top: [285, 106] };
  const QX = [
    // ============ 阿蓮 ============
    Q(/阿蓮就把你拉進灶房。案板上/, 'f1', {}, [['lian', 266, 156, 'R'], ['player', 248, 160, 'R'], ['p:tray', 282, 168]], [
      [/你捏了又拆/, [go('player', 258, 164, 'R'), ['item', 'player', 'bun', 2.6]], 'with'], [/這是……蛤蟆/, [['emote', 'lian', '?', 1.8]]], [/是喜鵲/, [['item', 'player', 'bun', 2]]], [/下鍋前我幫它補/, [['emote', 'lian', '汗', 1.8]]],
      [/巧果起鍋/, [seq(['go', 'lian', 'stove', {}], ['practice', 'lian', 'wok', 1.6], go('lian', 270, 154, 'L'), ['item', 'lian', 'bowl', 2.4])], 'with'], [/這句是跟織女說的/, [['face', 'lian', 'R']]]]),
    Q(/阿蓮提著一盞小燈籠，拉著你鑽進田邊的瓜棚/, 'melon_shed', {}, [['player', 60, 164, 'R'], ['lian', 80, 160, 'R']], [
      [/拉著你鑽進田邊的瓜棚/, [go('lian', 168, 160, 'L'), go('player', 146, 162, 'R'), ['item', 'lian', 'lamp', 2.4]], 'with'], [/妳信嗎/, []], [/天上的人晚飯都吃些什麼/, [['nod', 'lian']]],
      [/你們蹲了一刻鐘/, [kn('player', 'lian'), snd('cricket')], 'with'], [/你肚子在叫/, [['face', 'lian', 'L'], ['emote', 'player', '汗', 1.8]]], [/聽到了！我聽到了/, [mark('kids'), snd('rustle'), seq(['show', 'o:光腳的男孩', { x: 232, y: 162 }], ['jump', 'o:光腳的男孩']), up('player', 'lian'), ['emote', ['player', 'lian'], '!', 1.6]]],
      [/又鑽出兩個孩子|鑽出兩個孩子/, [seq(['show', 'o:紮辮子的女孩', { x: 252, y: 168 }], wait(0.3), go('o:紮辮子的女孩', 330, 162, 'R', { run: true })), seq(wait(0.6), go('o:光腳的男孩', 340, 152, 'R', { run: true }))], 'with'],
      [/明天全鎮都知道了/, [['droop', 'lian', 1.6]]], [/走吧，牛郎/, [seq(near('lian', 'player', 16, -4, 'L'), ['call', () => [go('lian', 70, 160, 'L'), go('player', 50, 164, 'L')]])]]], [['crowd', 0]]),
    Q(/阿蓮拿一條布巾蒙住你的眼睛/, 'f1', {}, [['player', 158, 158, 'L'], ['lian', 178, 156, 'L'], ['p:bowls5', 128, 160]], [
      [/阿蓮拿一條布巾蒙住你的眼睛/, [so('player')], 'with'], [/少掌櫃自己煮就好/, [['nod', 'lian']]], [/你一碗一碗喝過去/, [seq(['item', 'player', 'bowl', 1.6], ['headshake', 'player'], ['item', 'player', 'bowl', 1.4], ['jump', 'player'], ['item', 'player', 'bowl', 2])], 'with'],
      [/是這碗/, [['nod', 'player']]], [/阿蓮怕你聞出來/, [['jump', 'lian'], ['emote', 'lian', '!', 1.6]]], [/先幫我吹涼了/, []], [/你把布巾拉下來/, [up('player'), ['face', 'player', 'R'], ['item', 'lian', 'leaf', 2.4], ['emote', 'lian', '汗', 2]], 'with'],
      [/阿蓮再去吹一碗/, [seq(go('lian', 200, 152, 'R'), ['go', 'lian', 'stove', {}])]]]),
    Q(/阿蓮趴在案板上睡著了/, 'f1', {}, [['lian', 266, 156, 'R', 'droop'], ['player', 226, 164, 'R'], ['p:stool', 266, 160], ['p:lampp', 286, 150]], [
      [/阿蓮趴在案板上睡著了/, [st('lian'), ['emote', 'lian', 'zz', 3], go('player', 250, 162, 'R', { slow: true })], 'with'], [/你把擀麵棍從她手裡抽走/, [seq(['item', 'player', 'pole', 1.4], ['go', 'player', 'stove', {}], ['practice', 'player', 'wok', 2.2])], 'with'],
      [/誰在看鍋/, [up('lian'), ['jump', 'lian'], ['emote', 'lian', '!', 1.6]]], [/妳坐著就好/, []], [/阿蓮坐得筆直/, [seq(st('lian'), ['give', 'player', 'lian', 'bowl'])], 'with'], [/會越等越餓/, [['face', 'lian', 'player']]], [/客官，請用/, [['bow', 'player']]],
      [/她吃了一口，筷子停了停/, [['item', 'lian', 'bowl', 2.6]], 'with'], [/你鹽放了兩次/, []], [/那倒掉，我重煮/, [near('player', 'lian', -12, 0, 'R')]], [/不准倒/, [up('lian'), ['jump', 'lian']]], [/她抱著碗轉過身去/, [['face', 'lian', 'R'], ['item', 'lian', 'bowl', 3], ['emote', 'player', '汗', 2]], 'with']]),
    // ============ 蘇嵐 ============
    Q(/蘇嵐拿著一根針、一捲紅線/, 'rest', {}, [['player', 140, 128, 'R'], ['qing', 166, 126, 'L']], [
      [/蘇嵐拿著一根針、一捲紅線/, [['item', 'qing', 'needle', 2.6]], 'with'], [/穿個針而已/, [['emote', 'qing', '♪', 1.6]]], [/穿了九次/, [seq(['item', 'qing', 'needle', 1], ['tremble', 'qing', 0.6], ['item', 'qing', 'needle', 1], ['droop', 'qing', 1.2])], 'with'], [/這根針一定有問題/, [['jump', 'qing'], ['emote', 'qing', '怒', 1.6]]],
      [/你接過來，一次就穿好了/, [seq(['give', 'qing', 'player', 'needle'], ['nod', 'player'])], 'with'], [/巧手給你/, [['face', 'qing', 'R']]], [/我負責擋在你前面/, [near('qing', 'player', 18, 0, 'L')]], [/別在劍鞘上/, [['item', 'qing', 'blade', 2.4]], 'with']]),
    Q(/蘇嵐蹲在客棧的屋頂上，對你拚命招手/, 'roof', { birdL: 1 }, [], [
      [/蘇嵐蹲在客棧的屋頂上/, [['jump', 'qing']], 'with'], [/全都要去天上搭橋/, [['face', 'qing', 'R']]], [/肚子圓滾滾的/, [['emote', 'player', '?', 1.6]], 'with'], [/我在山上偷懶就是/, [['emote', 'qing', '怒', 1.6]]], [/說不定牠今天告假/, []], [/橋就缺一個洞/, [up('qing')]],
      [/壓低身子靠過去/, [seq(roofGo('qing', 14, 'R'), kn('qing'))], 'with'], [/牠不理我/, [['droop', 'qing', 1.8]]], [/從袖子裡摸出一塊巧果/, [['item', 'qing', 'bun', 1.8], fx({ crumbs: 1 })], 'with'], [/搭橋很累的/, []],
      [/一隻喜鵲坐在屋脊上/, [seq(roofGo('player', -4, 'R'), ed('player')), ['item', 'qing', 'bun', 2.4]], 'with']], [roof([['qing', -6, 'R', 'sitEdge'], ['player', -30, 'R'], ['p:magpie', 34, 'L']])]),
    Q(/燈街上有個套圈的攤子/, 'market', {}, [['o:套圈攤的老闆', 222, 154, 'L'], ['player', 118, 162, 'R'], ['qing', 142, 158, 'R'], ['p:ring', 196, 168]], [
      [/一眼看中最後一排/, [['emote', 'qing', '!', 1.6]], 'with'], [/我套下來送你/, [go('qing', 150, 162, 'R')]], [/第一個竹圈飛過了木簪/, [seq(['jump', 'qing'], sfx('clatter'))], 'with'], [/手滑/, [['emote', 'qing', '汗', 1.6]]],
      [/一只花瓶應聲倒下/, [seq(['jump', 'qing'], mark('smash'), sfx('clatter'), ['droop', ['qing', 'o:套圈攤的老闆'], 2])], 'with'], [/我跟花瓶是有仇嗎/, [['emote', 'qing', '怒', 1.6]]], [/花瓶多少錢/, [near('player', 'qing', -14, 6, 'R')]], [/要不要丟完再走/, [['give', 'o:套圈攤的老闆', 'player', 'token']]],
      [/你接過最後一個竹圈/, [seq(['jump', 'player'], wait(0.5), mark('win'), sfx('chime'))], 'with'], [/那樣也算/, [['jump', 'qing'], ['emote', 'qing', '!', 1.6]]], [/你把木簪插在/, [seq(near('player', 'qing', -13, 0, 'R'), ['face', 'qing', 'L'], ['emote', 'qing', '♥', 2.4])], 'with']], [['crowd', 3]]),
    Q(/蘇嵐一把拉著你躲到門後面/, 'f1', {}, [['player', 120, 158, 'L'], ['qing', 104, 154, 'L']], [
      [/蘇嵐一把拉著你躲到門後面/, [go('qing', 60, 150, 'L', { run: true }), go('player', 74, 154, 'L', { run: true })], 'with'], [/你待著，我去/, [['item', 'qing', 'blade', 1.4]]],
      [/一個箭步衝出去/, [seq(scene('front', [['o:抱著花的年輕人', 212, 154, 'L'], ['qing', 160, 142, 'R'], ['player', 154, 138, 'R']], []), go('qing', 200, 154, 'R', { run: true }), ['tremble', 'o:抱著花的年輕人', 1.4], ['item', 'o:抱著花的年輕人', 'flower', 2])], 'with'],
      [/大俠饒命/, [['jump', 'o:抱著花的年輕人'], ['emote', 'o:抱著花的年輕人', '汗', 2]]], [/送花？送給誰/, [['emote', 'qing', '?', 1.6]]], [/念到第二句就忘了/, [['droop', 'o:抱著花的年輕人', 2]]], [/把人放開，彎腰/, [seq(['face', 'qing', 'player'], ['face', 'qing', 'R'], ['kneel', 'qing'], wait(0.7), ['stand', 'qing'], ['give', 'qing', 'o:抱著花的年輕人', 'flower']), go('player', 176, 152, 'R')], 'with'],
      [/你是來看她的/, [['nod', 'o:抱著花的年輕人']]], [/年輕人對著樓上喊了/, [seq(go('o:抱著花的年輕人', 226, 148, 'L'), ['jump', 'o:抱著花的年輕人'], wait(0.6), ['item', 'o:抱著花的年輕人', 'paper', 2.4])], 'with'], [/我就說吧/, [['jump', 'qing'], ['face', 'qing', 'player']]], [/妳自己當初憋了多久/, []], [/關門了關門了/, [['emote', 'qing', '汗', 1.6], go('qing', 162, 142, 'L', { run: true })]]]),
    // ============ 白墨 ============
    Q(/白墨在院子裡擺了一張小桌/, 'rest', {}, [['mo', 180, 124, 'L'], ['player', 122, 130, 'R'], ['p:altar', 152, 132]], [
      [/沒有一年靈過/, [['droop', 'mo', 1.6]]], [/把魁星像翻過來/, [fx({ flip: 1 }), sfx('tick')], 'with'], [/祂還欠在下三張榜/, [['nod', 'mo']]], [/白墨點上蠟燭/, [fx({ lit: 1 }), sfx('st_spark'), ['bow', 'mo'], near('player', 'mo', -46, 6, 'R')], 'with'],
      [/掌櫃！偷聽/, [['jump', 'mo'], ['emote', 'mo', '!', 1.6]]], [/在下另外再念一遍/, [seq(['face', 'mo', 'R'], ['bow', 'mo'])]]]),
    Q(/白墨在街角支起一張小桌/, 'market', {}, [['mo', 226, 153, 'L'], ['p:letter', 206, 162], ['player', 266, 166, 'L'], ['o:不識字的挑夫', 164, 162, 'R']], [
      [/能賺回一刀好紙/, [['item', 'mo', 'brush', 2]]], [/先生，我不會說話/, [go('o:不識字的挑夫', 180, 161, 'R'), ['droop', 'o:不識字的挑夫', 1.2]]], [/照著他的話寫/, [seq(['item', 'mo', 'brush', 1.4], ['give', 'mo', 'o:不識字的挑夫', 'paper'], ['jump', 'o:不識字的挑夫'], go('mo', 226, 153, 'L')), seq(wait(4), ['out', 'o:不識字的挑夫', { to: 'L' }])], 'with'],
      [/都像是抄來的/, [['droop', 'mo', 1.6]]], [/你在小桌前面坐下來/, [seq(['call', () => [go('player', 182, 161, 'R')]], ['item', 'player', 'coin', 1.8], so('player')), ['crowd', 0]], 'with'], [/掌、掌櫃請說/, [['item', 'mo', 'brush', 2], ['tremble', 'mo', 0.5]]], [/眼睛要壞的/, []],
      [/白墨的筆停在半空/, [['item', 'mo', 'brush', 2.8], ['emote', 'mo', '♥', 2.4]], 'with'], [/在下重寫一張/, [['item', 'mo', 'paper', 2.4]]]], [['crowd', 3]]),
    Q(/三個孩子拿著竹竿，把橋頭攔住了/, 'arch_bridge', {}, [['o:橋頭的孩子', 172, 124, 'L'], ['o:拿竹竿的小孩', 186, 125, 'L'], ['o:流鼻涕的小孩', 199, 124, 'L']], [
      [/把橋頭攔住了/, [['in', 'mo', { x: 140, y: 124 }, { from: 'L', face: 'R' }], ['in', 'player', { x: 122, y: 125 }, { from: 'L', face: 'R', d: 0.4 }], ['item', 'o:橋頭的孩子', 'pole', 3]], 'with'], [/先對出我的對子/, [['jump', 'o:橋頭的孩子']]], [/小兄弟，請出題/, [['bow', 'mo']]], [/大狗追小狗/, [['jump', 'o:橋頭的孩子']]],
      [/在橋頭來回踱了三趟/, [seq(go('mo', 96, 124, 'L'), go('mo', 146, 124, 'R'), go('mo', 104, 124, 'L'), go('mo', 142, 124, 'R'))], 'with'], [/其實難得很/, [['droop', 'mo', 1.6]]], [/小雞叫母雞/, []], [/你可以過/, [['jump', ['o:橋頭的孩子', 'o:拿竹竿的小孩'], { gap: 0.2 }]]],
      [/你走到橋的另一邊等著/, [seq(go('player', 234, 124, 'L')), ['item', 'o:橋頭的孩子', 'pole', 3], ['tremble', 'mo', 1.2]], 'with'], [/在下對「掌櫃等在下」/, [['jump', 'mo'], ['emote', 'mo', '!', 1.6]]], [/這哪裡是對子啊/, [['jump', ['o:橋頭的孩子', 'o:流鼻涕的小孩', 'o:拿竹竿的小孩'], { gap: 0.15 }]]],
      [/還是把竹竿抬了起來/, [seq(['face', 'o:橋頭的孩子', 'R'], go('mo', 218, 124, 'R', { run: true }), ['tremble', 'mo', 0.6])], 'with']]),
    Q(/白墨抱著帳本坐在櫃檯後面/, 'f1', {}, [['mo', 158, 152, 'L'], ['player', 118, 156, 'R']], [
      [/白墨抱著帳本坐在櫃檯後面/, [['item', 'mo', 'book', 3]], 'with'], [/還是少三文/, [['emote', 'mo', '汗', 1.8]]], [/明天就敢少三十文/, [['jump', 'mo']]], [/你從背後拿出一支糖葫蘆/, [seq(near('player', 'mo', -20, 2, 'R'), ['give', 'player', 'mo', 'candy'])], 'with'], [/收在懷裡忘了拿|忘了給妳/, [['droop', 'player', 1.4]]],
      [/把筆拿起來/, [seq(['item', 'mo', 'candy', 1.4], ['item', 'mo', 'brush', 2])], 'with'], [/剩下的舉到你面前/, [['give', 'mo', 'player', 'candy']], 'with'], [/以後誰翻帳本都看得見/, [['emote', 'mo', '♥', 2]]], [/還是一筆一劃寫了上去/, [['item', 'mo', 'brush', 2.6]], 'with']], [], 1260),
    // ============ 胡九娘 ============
    Q(/胡九娘挽著你逛鎮上的七夕燈街/, 'market', {}, [['player', 96, 160, 'R'], ['jiu', 112, 157, 'R'], ['o:賣紅線的大娘', 230, 158, 'L']], [
      [/胡九娘挽著你逛/, [go('player', 148, 160, 'R', { slow: true }), go('jiu', 164, 157, 'R', { slow: true })], 'with'], [/往他們頭上丟瓜子殼/, [['emote', 'jiu', '♪', 1.8]]], [/還在罵烏鴉/, []], [/一個賣紅線的大娘擠過來/, [go('o:賣紅線的大娘', 184, 158, 'L', { run: true }), ['face', 'jiu', 'R']], 'with'],
      [/她把你往前一推/, [seq(go('player', 172, 164, 'R'), ['tremble', 'player', 0.4])], 'with'], [/什麼叫/, [['emote', 'player', '…', 1.6]]], [/奴家眼光更高/, []], [/還是買了一條紅線/, [seq(near('jiu', 'player', -15, 0, 'R'), ['item', 'jiu', 'needle', 2.6]), ['face', 'player', 'L']], 'with'], [/你手不要亂動/, []]], [['crowd', 4]]),
    Q(/客棧門口有一對小夫妻在吵架/, 'roof', {}, [], [
      [/客棧門口有一對小夫妻在吵架/, [['emote', 'o:生氣的妻子', '怒', 2.4], ['item', 'jiu', 'bowl', 2]], 'with'], [/你自己說/, [['jump', 'o:生氣的妻子']]], [/今天不是初七嗎/, [['droop', 'o:粗心的丈夫', 1.4]]], [/看奴家的/, []],
      [/正中丈夫的後腦勺/, [seq(['jump', 'jiu'], sfx('tick'), ['emote', 'o:粗心的丈夫', '!', 1.4], ['face', 'o:粗心的丈夫', 'R'])], 'with'], [/妳等我一下/, [go('o:粗心的丈夫', 246, 146, 'R', { run: true })]], [/他蹲下去，摘了一朵花/, [seq(['kneel', 'o:粗心的丈夫'], wait(0.6), ['stand', 'o:粗心的丈夫'], ['give', 'o:粗心的丈夫', 'o:生氣的妻子', 'flower'])], 'with'],
      [/那是我種的花/, [['emote', 'player', '…', 1.8]]], [/記在奴家帳上/, []], [/手倒伸過去讓他牽住了/, [go('o:生氣的妻子', -20, 160, 'L', { slow: true }), go('o:粗心的丈夫', -4, 160, 'L', { slow: true })], 'with'], [/沒想到妳還挺好心/, []], [/這回換你丟/, [['item', 'jiu', 'fruit', 1.4]]]],
      [roof([['jiu', 8, 'L', 'sitEdge'], ['player', -14, 'R', 'sitEdge']]), ['put', 'o:生氣的妻子', { x: 128, y: 158 }], ['put', 'o:粗心的丈夫', { x: 154, y: 156 }], ['face', 'o:生氣的妻子', 'R'], ['face', 'o:粗心的丈夫', 'L']]),
    Q(/身後的尾巴全露了出來/, 'rest', {}, [['p:tails', T.l[0] - 3, T.l[1] - 1], ['jiu', T.l[0], T.l[1], 'R', 'sit']], [
      [/你到後院收衣服/, [['in', 'player', { x: 214, y: 122 }, { face: 'R' }], ['item', 'jiu', 'comb', 3]], 'with'], [/看什麼看/, [['face', 'jiu', 'L'], ['emote', 'jiu', '怒', 1.6]]], [/梳子脫了手，掉在地上/, [['tremble', 'jiu', 0.8], sfx('clatter')], 'with'], [/後面的我來吧/, [near('player', 'jiu', -18, 0, 'R')]], [/你會梳/, []], [/我幫客人的馬刷過毛/, []],
      [/你再說一次試試看/, [up('jiu'), ['emote', 'jiu', '怒', 1.8]]], [/還是把梳子遞給了你/, [seq(['give', 'jiu', 'player', 'comb'], st('jiu'), ['face', 'jiu', 'R'], ['item', 'player', 'comb', 2.4], ['emote', 'player', '!', 1.6])], 'with'], [/是尾巴自己動的/, []], [/我的手麻了/, []], [/你再坐一會兒吧/, [so('player')]]]),
    Q(/夜市裡有個算姻緣的先生/, 'market', {}, [['o:算命先生', 236, 156, 'L'], ['p:seer', 210, 162], ['player', 130, 164, 'R'], ['jiu', 148, 160, 'R']], [
      [/胡九娘拉著你坐了下來/, [seq(go('jiu', 184, 158, 'R'), so('jiu')), seq(go('player', 172, 166, 'R'), so('player'))], 'with'], [/大概是五百年前吧/, []], [/兩位八字不合/, [['jump', 'o:算命先生'], ['item', 'o:算命先生', 'token', 2]]], [/自己晃了一下/, [['glow', 'jiu', '#ff9ac0', 1.8], mark('luck'), sfx('tick')], 'with'],
      [/這……上上籤/, [['emote', 'o:算命先生', '?', 1.6]]], [/接著又掉出一支/, [['tremble', 'o:算命先生', 1.6], sfx('tick')], 'with'], [/到底合，?還是不合/, []], [/天作之合/, [['bow', 'o:算命先生'], ['emote', 'o:算命先生', '汗', 2]]], [/走出去十幾步/, [up('jiu', 'player'), go('jiu', 96, 160, 'L'), go('player', 78, 164, 'R'), ['item', 'jiu', 'token', 2.6]], 'with']], [['crowd', 3]]),
    // ============ 姜鐵兒 ============
    Q(/姜鐵兒把你拉過去，從水槽裡夾出一樣東西/, 'rest', {}, [['tie', 190, 122, 'L'], ['player', 150, 128, 'R'], ['p:pot', 212, 124]], [
      [/從水槽裡夾出一樣東西/, [near('player', 'tie', -22, 2, 'R'), ['item', 'tie', 'needle', 2.6], snd('buzz')], 'with'], [/可是我會打針/, [['jump', 'tie']]], [/那是一根針，比筷子還粗/, [['item', 'tie', 'pole', 2.6], ['emote', 'player', '!', 1.6]], 'with'], [/要縫什麼/, []], [/縫、縫鍋蓋/, [['emote', 'tie', '?', 1.6]]],
      [/她自己先笑了/, [seq(['jump', 'tie'], ['item', 'tie', 'token', 2.4])], 'with'], [/不准嫌醜/, [['give', 'tie', 'player', 'token']]]]),
    Q(/姜鐵兒把你帶到田邊的空地上/, 'stubble', {}, [['p:pot', 208, 164], ['player', 60, 160, 'R'], ['tie', 84, 160, 'R']], [
      [/姜鐵兒把你帶到田邊的空地上/, [go('tie', 186, 160, 'L'), go('player', 150, 162, 'R')], 'with'], [/你站遠一點|等一下踢到你/, [['jump', 'tie'], go('player', 92, 160, 'R')]], [/鐵匠自己會做/, []], [/她扣上一頂破草帽/, [fx({ hat: 1 }), seq(['face', 'tie', 'R'], ['item', 'tie', 'pole', 1], ['jump', 'tie'], mark('iron1'), sfx('hit'))], 'with'],
      [/鐵水在半空中炸開/, [snd('st_ironflower'), wait(1.8)], 'with'], [/好看嗎/, [['face', 'tie', 'L']]], [/妳的帽子著火了/, [mark('burn'), ['jump', 'player'], ['emote', 'player', '!', 1.6]]], [/咦？啊/, [['jump', 'tie'], ['tremble', 'tie', 1]]],
      [/你提起旁邊的水桶/, [seq(go('player', 168, 160, 'R', { run: true }), mark('wet'), snd('splash'), wait(0.6), kn('tie'))], 'with'], [/這一勺換你打/, [seq(up('tie'), go('player', 160, 160, 'R'), ['give', 'tie', 'player', 'pole'], ['jump', 'player'], mark('iron2'), sfx('hit'), wait(1.4))]]]),
    Q(/還有人來敲後門/, 'rest', {}, [['tie', T.l[0], T.l[1], 'R', 'sit'], ['p:lampp', T.top[0] + 10, T.top[1]], ['o:駝背的老爺爺', 150, 122, 'R'], ['player', 126, 128, 'R']], [
      [/還有人來敲後門/, [sfx('knock'), go('o:駝背的老爺爺', 226, 122, 'R', { slow: true }), go('player', 204, 128, 'R')], 'with'], [/還接得起來嗎/, [['item', 'o:駝背的老爺爺', 'bundle', 2.4], ['droop', 'o:駝背的老爺爺', 1.6]]], [/爺爺你坐，很快就好/, [up('tie'), ['face', 'tie', 'L'], ['give', 'o:駝背的老爺爺', 'tie', 'needle']]],
      [/姜鐵兒拿出她最小的那把鎚子/, [seq(st('tie'), ['face', 'tie', 'R'], ['item', 'tie', 'hammer', 2.8], snd('anvil'), wait(0.7), snd('anvil'))], 'with'], [/會比原來粗一點點/, [up('tie'), ['give', 'tie', 'o:駝背的老爺爺', 'needle']]], [/這樣一摸就摸得到/, [['nod', 'o:駝背的老爺爺']]], [/老爺爺把簪子包了三層/, [seq(['bow', 'o:駝背的老爺爺'], ['out', 'o:駝背的老爺爺', {}]), st('tie')], 'with'],
      [/你手上那枚戒指拿來/, [near('player', 'tie', -18, 2, 'R'), ['face', 'tie', 'L']]], [/她把戒指對著爐火轉了一圈/, [seq(['give', 'player', 'tie', 'coin'], wait(0.4), ['give', 'tie', 'player', 'coin'])], 'with'], [/不可以跟我說不要緊/, []]]),
    Q(/立著一根木柱，頂上掛了一面銅鑼/, 'market', {}, [['p:gong', 214, 166], ['o:敲鑼攤的老闆', 246, 160, 'L'], ['tie', 176, 162, 'R'], ['player', 152, 164, 'R'], ['p:wonton', 82, 168]], [
      [/是一對泥娃娃/, [['jump', 'tie']]], [/妳拿得動嗎/, []], [/^二十斤？/, [['emote', 'tie', '?', 1.6]]], [/她一隻手就把鎚子拎了起來/, [go('tie', 196, 162, 'R'), ['item', 'tie', 'hammer', 3], ['emote', 'o:敲鑼攤的老闆', '!', 1.6]], 'with'], [/你這個鎚頭裝歪了/, []], [/她蹲下去把鎚頭敲正/, [seq(kn('tie'), snd('clink'), wait(0.6), up('tie'), ['item', 'tie', 'hammer', 1.4])], 'with'],
      [/銅鑼響了|砸得銅鑼響/, [mark('gonghit'), snd('gong'), ['jump', ['player', 'o:敲鑼攤的老闆'], { gap: 0.1 }], seq(wait(1.5), snd('splash'))], 'with'], [/我的鑼/, [['emote', 'o:敲鑼攤的老闆', '淚', 2.4]]], [/我賠！我明天打一面新的/, [seq(['bow', 'tie'], ['bow', 'tie'])]], [/你們在餛飩攤坐下來/, [scene('market', [['p:wonton', 160, 168], ['tie', 184, 162, 'L', 'sitOwn'], ['player', 134, 162, 'R', 'sitOwn']], [])], 'with'], [/還滿好吃的/, [['item', 'tie', 'bowl', 2.6]]]], [['crowd', 3]]),
    // ============ 金鈴 ============
    Q(/金鈴把你按在灶房的小桌前/, 'f1', {}, [['player', 254, 160, 'R', 'sitOwn'], ['jinling', 276, 150, 'L'], ['p:supper', 266, 172]], [
      [/端上一個蓋著紗罩的盤子/, [['item', 'jinling', 'plate', 2.6]], 'with'], [/紗罩一掀/, [['glow', 'p:supper', '#ffe8a0', 2], ['emote', 'player', '!', 1.6]], 'with'], [/沒有一個捨得吃/, [['face', 'jinling', 'R']]], [/你掰下一隻喜鵲/, [['item', 'player', 'sugar', 2], sfx('tick')], 'with'], [/那隻我雕了一個時辰/, [['jump', 'jinling'], ['emote', 'jinling', '怒', 1.8]]], [/當然好吃/, [['face', 'jinling', 'R']]], [/只准你一個人拆/, [['give', 'jinling', 'player', 'sugar']]]]),
    Q(/先說好，今天不准談做菜/, 'market', {}, [['player', 60, 162, 'R'], ['jinling', 80, 158, 'R'], ['p:sugar', 246, 166], ['o:賣糖畫的大叔', 268, 160, 'L'], ['o:排隊的小孩', 206, 162, 'R'], ['o:紮辮子的女孩', 190, 164, 'R'], ['o:光腳的男孩', 175, 162, 'R']], [
      [/金鈴拉著你走進燈街/, [go('jinling', 104, 156, 'L'), go('player', 86, 162, 'R')], 'with'], [/我只是說說/, [['emote', 'jinling', '汗', 1.6]]], [/到了第二個攤子/, [seq(go('jinling', 134, 156, 'R'), ['tremble', 'jinling', 0.6]), go('player', 116, 162, 'R')], 'with'], [/走到賣糖畫的攤子/, [go('jinling', 156, 154, 'R'), go('player', 146, 166, 'R'), ['droop', ['o:排隊的小孩', 'o:光腳的男孩'], 2]], 'with'], [/今天早上燙到了手/, [['droop', 'o:賣糖畫的大叔', 1.6]]],
      [/就一刻鐘/, [['face', 'jinling', 'player']]], [/我幫妳看著他們排隊/, [go('player', 160, 166, 'R')]], [/金鈴捲起袖子/, [seq(go('jinling', 240, 154, 'L', { run: true }), ['practice', 'jinling', 'wok', 1.4], mark('phoenix'), sfx('chime')), ['jump', ['o:排隊的小孩', 'o:紮辮子的女孩', 'o:光腳的男孩'], { gap: 0.2 }]], 'with'],
      [/一刻鐘變成了一個時辰/, [['fade', 'o:排隊的小孩'], ['fade', 'o:紮辮子的女孩'], ['fade', 'o:光腳的男孩'], ['crowd', 0], seq(go('player', 208, 160, 'R'), ['give', 'jinling', 'player', 'sugar'])], 'with'], [/我才隨便畫的/, [['face', 'jinling', 'R'], ['emote', 'jinling', '汗', 1.6]]]], [['crowd', 2]]),
    Q(/幾個孩子把柳葉放在嘴邊/, 'arch_bridge', {}, [['o:吹葉子的孩子', 190, 124, 'L'], ['o:拿竹竿的小孩', 206, 125, 'L'], ['o:紮辮子的女孩', 220, 124, 'L']], [
      [/金鈴停下來看/, [['in', 'jinling', { x: 160, y: 124 }, { from: 'L', face: 'R' }], ['in', 'player', { x: 140, y: 125 }, { from: 'L', face: 'R', d: 0.4 }], ['item', 'o:吹葉子的孩子', 'leaf', 2.6], ['emote', 'o:吹葉子的孩子', '♪', 2.4]], 'with'], [/鼓起臉頰用力一吹/, [['item', 'jinling', 'leaf', 2], seq(wait(0.6), kn('o:拿竹竿的小孩', 'o:紮辮子的女孩')), ['emote', 'jinling', '汗', 2]], 'with'], [/^……再來！/, [['jump', 'jinling']]],
      [/腳邊掉了一地的葉子/, [seq(['item', 'jinling', 'leaf', 0.8], ['item', 'jinling', 'leaf', 0.8], ['item', 'jinling', 'leaf', 1])], 'with'], [/妳好笨喔/, [up('o:拿竹竿的小孩', 'o:紮辮子的女孩'), ['jump', 'o:吹葉子的孩子']]], [/你說誰/, [['emote', 'jinling', '怒', 1.6]]], [/跟他一樣高/, [seq(near('jinling', 'o:吹葉子的孩子', -16, 0, 'R'), kn('jinling'))], 'with'], [/你教我/, []],
      [/孩子幫她把葉子捏好/, [seq(['give', 'o:吹葉子的孩子', 'jinling', 'leaf'], ['emote', 'jinling', '♪', 1.8])], 'with'], [/^響了/, [up('jinling'), ['jump', 'jinling'], ['face', 'jinling', 'player']]], [/像老鼠被踩到尾巴/, []], [/金鈴追著你打/, [seq(go('player', 292, 124, 'R', { run: true }), go('player', 40, 124, 'L', { run: true })), seq(wait(0.3), go('jinling', 276, 124, 'R', { run: true }), go('jinling', 62, 124, 'L', { run: true })), ['jump', ['o:吹葉子的孩子', 'o:紮辮子的女孩'], { gap: 0.2 }]], 'with']]),
    Q(/金鈴的燈是用西瓜皮雕的/, 'lamp_bank', {}, [['jinling', 172, 158, 'L'], ['player', 146, 160, 'R'], ['o:放水燈的大嬸', 226, 164, 'L'], ['o:放水燈的小孩', 242, 168, 'L']], [
      [/金鈴的燈是用西瓜皮雕的/, [['item', 'jinling', 'lamp', 2.6]], 'with'], [/你那個是什麼/, []], [/一個進風，一個出煙/, [['item', 'player', 'lamp', 2]]], [/看誰的漂得遠/, [go('jinling', 168, 153, 'L')]], [/兩盞燈一起放進水裡/, [go('player', 150, 153, 'R'), kn('jinling', 'player'), mark('melons'), snd('splash'), seq(wait(2.4), mark('sink'), snd('bubbles'))], 'with'], [/^我的龍！/, [up('jinling'), ['jump', 'jinling'], ['emote', 'jinling', '!', 1.6]]], [/龍回龍宮了/, [up('player')]], [/不准笑/, [['emote', 'jinling', '怒', 1.8]]],
      [/沿著岸邊一路跟著它跑/, [seq(go('jinling', 146, 166, 'L', { run: true }), go('jinling', 84, 162, 'L', { run: true }))], 'with'], [/它要撞到了/, [['jump', 'jinling'], go('player', 104, 164, 'L', { run: true })]]], [['crowd', 0]]),
    // ============ 沈硯 ============
    Q(/戌時一刻，燈街。戌時三刻，三孔橋/, 'f1', {}, [['shenyan', 160, 152, 'L'], ['player', 136, 154, 'R']], [
      [/沈硯遞給你一張紙/, [['give', 'shenyan', 'player', 'paper']], 'with'], [/帶你去，是順路/, [['face', 'shenyan', 'R']]], [/揪出一個瘦小子/, [seq(scene('market', [['player', 110, 162, 'R'], ['shenyan', 128, 160, 'R'], ['o:瘦小子', 206, 160, 'R']], [['crowd', 4]]), go('shenyan', 192, 160, 'R', { run: true }), ['jump', 'o:瘦小子'], ['tremble', 'o:瘦小子', 1.2], ['item', 'shenyan', 'bundle', 1.8])], 'with'], [/這個不在單子上/, []],
      [/把人交給趕過來的更夫/, [seq(['in', 'o:更夫', { x: 224, y: 160 }, { from: 'R', face: 'L', run: true }], ['out', ['o:更夫', 'o:瘦小子'], { to: 'R', gap: 0.1 }]), seq(wait(1), near('shenyan', 'player', 15, 0, 'L'))], 'with'], [/我只盯著荷包/, []], [/多寫了一個人/, [['item', 'shenyan', 'paper', 2.4]]]], [], 1140),
    Q(/沈硯在你對面坐下，攤開一張紙/, 'f1', {}, [['player', 134, 157, 'R'], ['shenyan', 176, 156, 'L'], ['p:desk', 155, 164]], [
      [/沈硯在你對面坐下/, [so('player', 'shenyan'), ['item', 'shenyan', 'brush', 2.6]], 'with'], [/照實回答/, []], [/我犯了什麼事/, [['emote', 'player', '汗', 1.8]]], [/碟辣油，沒留名字/, []], [/怎麼知道是我/, []], [/中間隔了一炷香/, []], [/那麼久，(在)?做什麼？/, [up('shenyan'), near('shenyan', 'player', 20, -2, 'L')]], [/沈硯的筆停了下來/, [['item', 'shenyan', 'brush', 2]], 'with'], [/難怪。我隔天早上/, [['emote', 'shenyan', '…', 1.6]]],
      [/把那張紙折好/, [['item', 'shenyan', 'paper', 2.6]], 'with'], [/本案證據確鑿/, [['nod', 'shenyan']]]], [], 1290),
    Q(/帶著你趴在田埂後面/, 'stubble', { mouth: 'shoe' }, [['shenyan', 150, 156, 'R', 'kneel'], ['player', 128, 158, 'R', 'kneel']], [
      [/每次都只丟一隻/, [snd('cricket')], 'with'], [/頭低一點/, [['droop', ['player', 'shenyan'], 2]]], [/草叢裡蚊子多/, [['headshake', 'player'], ['jump', 'shenyan']], 'with'], [/今天是七夕耶/, [['face', 'player', 'R']]], [/所以帶了這個/, [['face', 'shenyan', 'L']]], [/從懷裡摸出一個油紙包/, [['item', 'shenyan', 'bundle', 2.6]], 'with'], [/剛才趴下去的時候/, [['droop', 'shenyan', 1.8]]],
      [/一隻大黃狗叼著一隻繡花鞋/, [['in', 'p:dog', { x: 216, y: 146 }, { from: 'R', face: 'L' }], up('player', 'shenyan'), ['face', 'shenyan', 'R']], 'with'], [/^站住/, [['jump', 'p:dog']]], [/大黃狗真的站住了/, [seq(near('shenyan', 'p:dog', -20, 4, 'R'), kn('shenyan')), near('player', 'p:dog', -44, 8, 'R')], 'with'], [/另外六隻呢/, [fx({ mouth: 0 }), ['give', 'p:dog', 'shenyan', 'shoe']]], [/那隻狗帶你們找到了六隻鞋/, [up('shenyan'), seq(['item', 'shenyan', 'bun', 1.4], ['jump', 'p:dog'], ['out', 'p:dog', { to: 'R' }])], 'with']]),
    Q(/今晚把鐵尺交給你保管/, 'market', {}, [['player', 92, 162, 'R'], ['shenyan', 112, 158, 'L'], ['p:wmelon', 262, 166], ['o:賣瓜的大哥', 244, 160, 'R'], ['o:賣瓜的老伯', 282, 160, 'L']], [
      [/今晚把鐵尺交給你保管/, [['give', 'shenyan', 'player', 'blade']], 'with'], [/^好。/, [['nod', 'shenyan']]], [/我的錢袋呢/, [go('shenyan', 150, 158, 'R'), go('player', 132, 162, 'R'), ['show', 'o:找錢袋的路人', { x: 196, y: 156 }], seq(wait(0.6), ['jump', 'o:找錢袋的路人'], ['emote', 'o:找錢袋的路人', '汗', 2])], 'with'], [/掛在他自己的脖子上/, []], [/我看到了/, [['fade', 'o:找錢袋的路人']]],
      [/兩個賣瓜的為了搶位子吵了起來/, [go('shenyan', 196, 158, 'R'), go('player', 178, 162, 'R'), ['emote', ['o:賣瓜的大哥', 'o:賣瓜的老伯'], '怒', 2.4], ['jump', ['o:賣瓜的大哥', 'o:賣瓜的老伯'], { gap: 0.3 }]], 'with'], [/去吧，沒關係/, [['face', 'shenyan', 'L']]], [/就是一個時辰/, []], [/就站在原地咳了一聲/, [seq(['face', 'shenyan', 'R'], ['droop', 'shenyan', 0.8], ['face', 'o:賣瓜的大哥', 'L'], ['emote', ['o:賣瓜的大哥', 'o:賣瓜的老伯'], '!', 1.4])], 'with'], [/吃瓜，吃瓜/, [['give', 'o:賣瓜的大哥', 'shenyan', 'melon']]], [/我只是咳嗽/, []], [/你們站在路邊吃瓜/, [['item', ['shenyan'], 'melon', 2.6], ['item', 'player', 'melon', 2.6]], 'with']], [['crowd', 3]]),
    // ============ 柳如煙 ============
    Q(/柳如煙說的是《牛郎織女》/, 'f1', {}, [['ruyan', 160, 146, 'L'], ['player', 110, 158, 'R']], [
      [/滿堂的姑娘都在找帕子/, [['item', 'ruyan', 'token', 2.4], ['emote', 'o:diner', '淚', 1]], 'with'], [/散場以後，她把你拉到後院/, [scene('rest', [['ruyan', 176, 126, 'L'], ['player', 150, 130, 'R']], [['item', 'ruyan', 'token', 2]])], 'with'], [/有一句話從來不敢在台上講/, []], [/那位沈捕快/, [['jump', 'ruyan']]], [/妳還說得那麼好聽/, []], [/自己划船就過去了/, [['jump', 'ruyan']]], [/往你額頭上敲了一下/, [seq(near('ruyan', 'player', 14, 0, 'L'), ['jump', 'player'])], 'with'], [/在布莊門口排隊/, [['emote', 'ruyan', '♪', 2]]]], [['guests', 6]]),
    Q(/柳如煙張開嘴/, 'f1', {}, [['ruyan', 160, 146, 'L'], ['player', 136, 150, 'R']], [
      [/柳如煙張開嘴/, [['droop', 'ruyan', 2]], 'with'], [/她在紙上寫字給你看/, [['item', 'ruyan', 'paper', 2.6]], 'with'], [/我不會說書啊/, [['jump', 'player']]], [/她又寫了一張/, [['item', 'ruyan', 'paper', 2.6]], 'with'], [/話說有一位姑娘/, [seq(go('player', 148, 142, 'L'), ['item', 'player', 'book', 2.6]), go('ruyan', 172, 142, 'L')]], [/她拿袖子一遮/, [['emote', 'ruyan', '怒', 1.2], ['item', 'player', 'book', 3], seq(wait(1.2), ['droop', 'ruyan', 1.4], ['guests', '!'])], 'with'],
      [/她的摺扇啪地敲在你頭上/, [seq(near('ruyan', 'player', 14, 0, 'L'), ['jump', 'player'], ['guests', 'cheer'])], 'with'], [/再念錯一次/, [['show', 'o:熱心的茶客', { x: 112, y: 162 }], ['jump', 'o:熱心的茶客']]], [/客人都散了以後|客人都散了，她把/, [['guests', 0], ['out', 'o:熱心的茶客', {}], ['give', 'ruyan', 'player', 'paper']], 'with'], [/紙條上寫著|最後一個的紙條上/, [['item', 'player', 'paper', 3], ['face', 'player', 'L']], 'with']], [['guests', 8]]),
    Q(/客棧門口拉起了一塊白布/, 'front', { shadow: 'wait' }, [['p:screen', 160, 158], ['ruyan', 178, 148, 'L'], ['player', 144, 148, 'R'], ['o:紮辮子的女孩', 146, 172, 'R', 'floor'], ['o:光腳的男孩', 166, 174, 'L', 'floor'], ['o:帶頭的孩子', 186, 172, 'L', 'floor'], ['o:最小的孩子', 126, 174, 'R', 'floor']], [
      [/被貓咬掉了頭/, [['emote', 'ruyan', '汗', 1.8], ['jump', 'ruyan']]], [/孩子都坐好了/, []], [/這就是牛/, [near('ruyan', 'player', 18, 0, 'L')]], [/白布上出現一頭耳朵很長的牛/, [fx({ shadow: 'bunny' }), ['jump', ['o:光腳的男孩', 'o:紮辮子的女孩', 'o:帶頭的孩子'], { gap: 0.2 }]], 'with'], [/等來了一隻兔子/, []], [/走到一半還摔了一跤/, [fx({ shadow: 'fall' }), ['jump', ['o:光腳的男孩', 'o:最小的孩子'], { gap: 0.2 }]], 'with'],
      [/在兔子的額頭上碰了一下/, [fx({ shadow: 'kiss' }), near('ruyan', 'player', 11, 0, 'L')], 'with'], [/後來呢？後來呢/, [['stand', 'o:紮辮子的女孩'], ['jump', 'o:紮辮子的女孩']]], [/小孩子回家睡覺/, [mark('down'), snd('flag'), ['jump', 'ruyan'], ['emote', 'ruyan', '♥', 2]]], [/她把布一把扯了下來/, [up('o:光腳的男孩', 'o:帶頭的孩子', 'o:最小的孩子'), ['out', ['o:光腳的男孩', 'o:帶頭的孩子', 'o:最小的孩子', 'o:紮辮子的女孩'], { to: 'L', gap: 0.2, run: true }], seq(go('ruyan', 200, 146, 'R'), ['droop', 'ruyan', 1.6])], 'with']]),
    Q(/柳如煙翻到一本話本/, 'market', {}, [['p:books', 226, 164], ['o:書攤老闆', 252, 158, 'L'], ['ruyan', 188, 160, 'R'], ['player', 164, 162, 'R']], [
      [/她把書倒過來抖了抖/, [seq(['item', 'ruyan', 'book', 2], ['jump', 'ruyan'])], 'with'], [/這姑娘到底追上那條船沒有/, [['emote', 'ruyan', '!', 1.6]]], [/賣了不退/, []], [/當然追上了/, []], [/我看是船沉了/, [['in', 'o:挑燈籠的大嬸', { x: 142, y: 158 }, { from: 'L', face: 'R', run: true }]]], [/書攤前面圍了十幾個人/, [['in', 'o:賣糖的老伯', { x: 122, y: 164 }, { from: 'L', face: 'R', run: true }], ['in', 'o:趕集的書生', { x: 206, y: 172 }, { from: 'R', face: 'L', run: true, d: 0.3 }], ['in', 'o:逛街的姑娘', { x: 178, y: 174 }, { from: 'L', face: 'R', run: true, d: 0.5 }], ['in', 'o:賣魚的大叔', { x: 148, y: 174 }, { from: 'L', face: 'R', run: true, d: 0.8 }], ['emote', 'o:挑燈籠的大嬸', '怒', 2]], 'with'],
      [/會不會水/, [['jump', 'ruyan']]], [/抄得筆桿直晃/, [['item', 'ruyan', 'brush', 1.8], seq(wait(1.6), scene('market', [['ruyan', 150, 158, 'L'], ['player', 130, 162, 'R']], [['give', 'ruyan', 'player', 'book']]))], 'with'], [/第一句話要說什麼/, []], [/討打/, [['jump', 'ruyan']]], [/還是把那一句抄進了本子裡/, [['jump', 'player'], ['item', 'ruyan', 'brush', 2.4]], 'with'], [/把前面那十一種結局都劃掉了/, [['item', 'ruyan', 'brush', 2.8]], 'with']], [['crowd', 3]]),
    // ============ 艾山 ============
    Q(/艾山扛著一張毯子、提著一壺奶茶/, 'knoll', {}, [], [
      [/帶你爬上鎮外的小土坡/, [['in', 'aishan', { x: 200, y: 146 }, { from: 'L', face: 'L' }], ['in', 'player', { x: 172, y: 146 }, { from: 'L', face: 'R', d: 0.4 }]], 'with'], [/天上的駝道/, [['face', 'aishan', 'R']]], [/就隔著它唱歌/, []], [/騎上駱駝就衝了過去/, [['jump', 'aishan']]], [/駱駝就迷路了/, [['jump', 'aishan']]], [/光著兩隻腳站在人家門口/, [['item', 'aishan', 'shoe', 2.2]]], [/奶茶倒了兩碗/, [seq(fl('aishan', 'player'), ['give', 'aishan', 'player', 'bowl'])], 'with'], [/你就喝兩碗/, []]]),
    Q(/艾山把烤架搬到了客棧門口/, 'front', {}, [['aishan', 194, 152, 'L'], ['p:grillq', 172, 162], ['player', 218, 156, 'L'], ['o:賣魚的大嬸', 70, 160, 'R'], ['o:賣魚的大叔', 86, 156, 'R'], ['o:紮辮子的女孩', 56, 166, 'R']], [
      [/你們這裡的人太害羞/, [['jump', 'aishan']]], [/賣魚的大叔站了出來/, [seq(go('o:賣魚的大叔', 134, 156, 'L'), ['jump', 'o:賣魚的大叔'], ['emote', 'o:賣魚的大叔', '♪', 2.4], snd('crow'))], 'with'], [/丟死人了/, [['jump', 'o:賣魚的大嬸'], ['emote', 'o:賣魚的大嬸', '怒', 1.8]]], [/肩膀抖個不停/, [['droop', 'o:賣魚的大嬸', 2.4], ['give', 'aishan', 'o:賣魚的大叔', 'pole'], ['in', 'o:唱山歌的大哥', { x: 106, y: 162 }, { from: 'L', face: 'R', d: 0.6 }]], 'with'],
      [/有個孩子把學堂教/, [seq(go('o:紮辮子的女孩', 126, 171, 'R', { run: true }), ['emote', 'o:紮辮子的女孩', '♪', 1.8], go('aishan', 150, 160, 'L'), ['give', 'aishan', 'o:紮辮子的女孩', 'pole'], go('aishan', 194, 152, 'L'))], 'with'], [/艾山把它舉得高高的/, [['item', 'aishan', 'pole', 3], ['face', 'aishan', 'R']], 'with'], [/少掌櫃還沒唱/, []], [/我唱歌走音/, [['emote', 'player', '汗', 1.6]]], [/我們還不是跟著牠走/, [['jump', 'aishan']]],
      [/你硬著頭皮唱了一句/, [seq(go('player', 176, 168, 'L'), ['emote', 'player', '♪', 2], wait(0.8), ['jump', ['o:賣魚的大叔', 'o:賣魚的大嬸', 'o:唱山歌的大哥', 'o:紮辮子的女孩'], { gap: 0.15 }])], 'with'], [/最大塊的/, [['give', 'aishan', 'player', 'pole']]]], [], 1200),
    Q(/艾山把你帶到收割完的田裡/, 'stubble', {}, [['player', 150, 160, 'R'], ['aishan', 168, 156, 'L']], [
      [/扶著你的肩膀轉了三圈/, [near('aishan', 'player', 12, -2, 'L'), seq(['face', 'player', 'L'], wait(0.25), ['face', 'player', 'R'], wait(0.25), ['face', 'player', 'L'], wait(0.25), ['face', 'player', 'R'])], 'with'], [/跟著聲音走回去/, []], [/來找我/, [go('aishan', 242, 160, 'L', { run: true })]], [/一腳踩進水溝裡/, [['emote', 'aishan', '♪', 2.4], seq(go('player', 66, 170, 'L', { slow: true }), snd('splash'), ['jump', 'player'], ['emote', 'player', '!', 1.4])], 'with'], [/右邊！再右邊一點/, [['jump', 'aishan']]],
      [/你伸著兩隻手/, [seq(go('player', 178, 164, 'R', { slow: true }))], 'with'], [/^艾山？/, [['emote', 'player', '?', 1.6]]], [/手碰到了一個人的肩膀/, [snd('cricket'), go('aishan', 214, 162, 'L', { slow: true }), go('player', 202, 164, 'R', { slow: true })], 'with'], [/我沒唱，?你也走到了/, []], [/順手拿來擦你臉上的泥巴/, [seq(['item', 'aishan', 'bundle', 1.8], ['jump', 'aishan'])], 'with']]),
    Q(/懷裡抱著一個木桶/, 'rest', { quilt: 1 }, [['player', 250, 124, 'L']], [
      [/艾山從後門一路衝進來/, [['in', 'aishan', { x: 226, y: 122 }, { face: 'R', run: true }], ['item', 'aishan', 'bundle', 2]], 'with'], [/它在化了/, [['jump', 'aishan'], ['put', 'p:ice', { x: T.top[0], y: T.top[1] + 2 }]]], [/棉被掀開/, [fx({ quilt: 0 }), snd('shimmer'), go('player', T.l[0], T.l[1], 'R'), go('aishan', T.r[0], T.r[1], 'L')], 'with'], [/我攪了一個下午/, []], [/這麼一大桶/, []], [/這個留不到明天/, [['jump', 'aishan']]], [/你們一人一支木勺/, [seq(st('player', 'aishan'), ['item', 'player', 'cup', 1.4]), ['item', 'aishan', 'cup', 1.8]], 'with'],
      [/有人在敲釘子/, [['tremble', 'aishan', 1.2], ['emote', 'aishan', '汗', 1.8]]], [/^我也是/, [['tremble', 'player', 1]]], [/兩個人抱著頭/, [['droop', ['player', 'aishan'], 1.8], ['item', 'aishan', 'cup', 2.4]], 'with'], [/最後這一口，給你/, [['item', 'player', 'cup', 2.4]]]]),
    // ============ 白芷 ============
    Q(/白芷搬了兩張板凳到院子裡/, 'rest', {}, [['baizhi', 176, 126, 'L', 'sitOwn'], ['player', 150, 128, 'R', 'sitOwn'], ['p:stool', 163, 132]], [
      [/手伸出來/, [['item', 'baizhi', 'bowl', 2]]], [/花就只能染指甲/, []], [/染什麼指甲|要染好看一點/, []], [/她把花泥敷在你指甲上/, [['go', 'baizhi', { x: 170, y: 127 }, { face: 'L' }], ['item', 'baizhi', 'leaf', 2.8]], 'with'], [/明天早上才能拆/, [so('baizhi')]], [/總得找個理由/, [['face', 'baizhi', 'R']]]]),
    Q(/白芷在桌上擺開五個小酒杯/, 'f1', {}, [['p:supper', 156, 168], ['p:cups', 154, 158], ['baizhi', 176, 154, 'L'], ['player', 132, 156, 'R']], [
      [/我說什麼，?你寫什麼/, [so('player', 'baizhi'), ['item', 'player', 'brush', 2]]], [/^第一杯|頭一杯你喝茶/, [['item', 'baizhi', 'cup', 1.8]]], [/^第三杯/, [['item', 'baizhi', 'cup', 1.8], ['emote', 'baizhi', '♪', 1.8]]], [/已經寫了|寫了十二道了/, [['item', 'player', 'paper', 1.8]]], [/她拉過一隻手來把脈/, [up('baizhi'), near('baizhi', 'player', 15, 0, 'L')], 'with'], [/心跳這麼快/, [['emote', 'baizhi', '…', 1.6]]], [/那是妳自己的手/, []], [/那就是我病了/, [['droop', 'baizhi', 1.6]]],
      [/靠在你的肩膀上睡著了/, [seq(near('baizhi', 'player', 10, 0, 'L'), so('baizhi'), ['emote', 'baizhi', 'zz', 3])], 'with'], [/紙上最後一行/, [['item', 'player', 'paper', 3], ['emote', 'baizhi', 'zz', 3]], 'with']], [], 1260),
    Q(/白芷提著兩個空罈子/, 'lamp_bank', {}, [['p:jars', 186, 164], ['baizhi', 160, 158, 'L'], ['player', 138, 162, 'R']], [
      [/叫你陪她去溪邊打水/, [['item', 'player', 'lamp', 2.4]], 'with'], [/^真的/, []], [/水放久了都長蟲/, [['headshake', 'baizhi']]], [/那我們大半夜來打什麼/, []], [/她就整碗喝完/, []], [/忽然往你臉上潑了過來/, [seq(go('baizhi', 164, 152, 'L'), kn('baizhi'), snd('splash'), wait(0.8), up('baizhi'), snd('splash'), ['jump', 'player'], ['emote', 'player', '!', 1.6])], 'with'], [/妳做什麼/, []], [/我試試靈不靈/, []], [/從你的額頭照到下巴/, [seq(near('baizhi', 'player', 13, -2, 'L'), ['item', 'baizhi', 'lamp', 2.6])], 'with'], [/本來就是這個樣子了/, [['headshake', 'baizhi']]],
      [/她提著罈子先走了/, [['hide', 'p:jars'], ['item', 'baizhi', 'jar', 2.4], go('baizhi', 40, 168, 'L'), seq(wait(1.2), go('player', 80, 166, 'L', { slow: true }))], 'with']], [], 1380),
    Q(/後院的牆邊有一盆曇花/, 'rest', {}, [['p:epi', 200, 120], ['baizhi', 182, 122, 'R', 'floor'], ['player', 146, 128, 'R']], [
      [/後院的牆邊有一盆曇花/, [['item', 'baizhi', 'blade', 2.4], go('player', 162, 124, 'R')], 'with'], [/早了晚了都不行/, []], [/花瓣動了一下/, [mark('bloom'), snd('shimmer'), wait(1.6)], 'with'], [/好香/, [fl('player')]], [/清肺止咳/, [['nod', 'baizhi']]], [/白芷舉起剪刀/, [['item', 'baizhi', 'blade', 3]], 'with'], [/沒有合上/, [wait(1.2)], 'with'], [/妳不是說晚了/, []], [/枇杷葉也能治/, [['face', 'baizhi', 'R']]], [/看到它一瓣一瓣合起來/, [seq(['go', 'baizhi', { x: 176, y: 123 }, { face: 'R', slow: true }], fl('baizhi')), seq(wait(2), mark('close'), wait(1.6))], 'with']], [], 1320),
    // ============ 墨羽 ============
    Q(/墨羽什麼也沒說，把一盞燈籠塞進你手裡/, 'f1', {}, [['moyu', 146, 154, 'L'], ['player', 122, 156, 'R']], [
      [/帶你上了後山/, [seq(['give', 'moyu', 'player', 'lamp'], ['out', ['moyu', 'player'], { to: 'door', gap: 0.3 }], scene('glade', [['moyu', 126, 160, 'R'], ['player', 102, 162, 'R']], []), ['call', () => [go('moyu', 172, 160, 'L'), go('player', 150, 162, 'R')]])], 'with'], [/四下一暗/, [sfx('vanish')], 'with'], [/只有我知道/, []], [/你們並肩坐著/, [fl('moyu', 'player')], 'with'], [/公鹿會叫/, [['face', 'moyu', 'R']]], [/叫的是什麼/, []], [/我不會叫/, [['droop', 'moyu', 1.8]]], [/把你的手握住了/, [seq(near('moyu', 'player', 13, 0, 'L'), fl('moyu'))], 'with']], [], 1260),
    Q(/墨羽說要回山腳的舊屋拿東西/, 'moyu_hut', {}, [['p:marks', 206, 150]], [
      [/站在門邊看著你/, [['in', 'moyu', { x: 222, y: 152 }, { from: 'L', face: 'L' }], ['in', 'player', { x: 176, y: 156 }, { from: 'L', face: 'R', d: 0.4 }], ['put', 'p:lampp', { x: 240, y: 154 }]], 'with'], [/^……這裡。/, [go('moyu', 218, 151, 'L')]], [/門框上有一排刀刻的印子/, [near('player', 'p:marks', -14, 4, 'R')], 'with'], [/一年一道/, []], [/到這裡就沒有了/, []], [/自己刻不到頭頂/, [['droop', 'moyu', 2]]],
      [/叫他靠著門框站好/, [seq(go('moyu', 206, 152, 'L'), ['give', 'moyu', 'player', 'blade'], wait(0.5), fx({ cut1: 1 }), snd('chop'))], 'with'], [/^你也站/, [go('moyu', 226, 152, 'L')]], [/也替你刻了一道/, [seq(go('player', 206, 153, 'R'), ['item', 'moyu', 'blade', 1.8], fx({ cut2: 1 }), snd('chop'), go('player', 186, 156, 'R'))], 'with'], [/看你有沒有長高/, []], [/我早就不長了/, []], [/還是要來/, []]]),
    Q(/墨羽從柴房裡抱出一個竹籠/, 'rest', { caged: 1 }, [['p:cage', T.top[0], T.top[1] + 1], ['moyu', 246, 122, 'R'], ['player', 214, 126, 'R']], [
      [/翅膀上綁著布條/, [go('moyu', T.l[0], T.l[1], 'R'), go('player', 242, 124, 'R')], 'with'], [/現在好了/, []], [/月，怎麼都沒跟我說/, []], [/就捨不得放/, [['droop', 'moyu', 1.6]]], [/落在他的肩膀上/, [fx({ caged: 0 }), ['put', 'p:magpie', { x: T.l[0] + 5, y: T.l[1] - 18 }], ['item', 'moyu', 'bundle', 1], snd('songbird')], 'with'], [/^去。/, []], [/喜鵲啄他的耳朵/, [['jump', 'moyu']], 'with'], [/去吧，小黑/, []], [/你自己不是也取了/, [['emote', 'player', '!', 1.6]]], [/墨羽把臉轉到另一邊去/, [['face', 'moyu', 'R'], mark('fly'), snd('songbird')], 'with'], [/放在樹下/, []]]),
    Q(/墨羽把一個布包放在你腳邊/, 'rest', {}, [['player', 160, 128, 'R'], ['moyu', 184, 126, 'L']], [
      [/墨羽把一個布包放在你腳邊/, [seq(['give', 'moyu', 'player', 'bundle'], go('moyu', 224, 126, 'R'))], 'with'], [/等等，這什麼/, []], [/鹿皮的/, [['face', 'moyu', 'L']]], [/你穿上去走了兩步/, [seq(['item', 'player', 'shoe', 1.2], go('player', 178, 130, 'R'), go('player', 162, 130, 'R'))], 'with'], [/什麼時候量過我的腳/, []], [/地上有腳印/, []], [/都用左肩/, []], [/他蹲下來替你綁好鞋帶/, [seq(near('moyu', 'player', 15, 2, 'L'), kn('moyu'))], 'with'], [/不會摔/, []], [/那你的呢/, [['droop', 'player', 1.4]]], [/他抬起自己的腳給你看/, [up('moyu'), ['item', 'moyu', 'shoe', 2.4]], 'with'], [/再做我的/, [['face', 'moyu', 'R']]]]),
    // ============ 紅綃 ============
    Q(/鎮上的七夕戲台搭好了，班子來請紅綃/, 'f1', {}, [['hongxiao', 150, 152, 'L'], ['player', 118, 156, 'R'], ['o:戲班的人', 92, 150, 'R']], [
      [/她推了/, [['headshake', 'hongxiao'], seq(wait(0.8), ['droop', 'o:戲班的人', 1], ['out', 'o:戲班的人', {}])], 'with'], [/我在台上跳給他們看/, []], [/走，去河邊/, [near('hongxiao', 'player', 16, 0, 'L')]], [/河邊沒有人，只有月亮/, [seq(scene('lamp_bank', [['hongxiao', 168, 164, 'L'], ['player', 146, 166, 'R']], []), near('hongxiao', 'player', 11, 0, 'L'))], 'with'], [/你踩到我了/, [seq(go('player', 138, 166, 'R'), go('hongxiao', 149, 166, 'L')), ['jump', 'hongxiao']]], [/又踩到了/, [['jump', 'hongxiao'], ['emote', 'player', '汗', 1.6]]], [/我真的不會/, []], [/都在看我的臉/, []],
      [/你踩到她的舞鞋十一次/, [seq(go('hongxiao', 176, 166, 'L', { slow: true }), go('hongxiao', 156, 166, 'L', { slow: true })), seq(go('player', 165, 166, 'R', { slow: true }), go('player', 145, 166, 'R', { slow: true }))], 'with']]),
    Q(/紅綃把你按在椅子上/, 'f1', {}, [['player', 146, 156, 'R', 'sitOwn'], ['hongxiao', 164, 154, 'L'], ['p:lampp', 182, 160]], [
      [/她手裡拿著一支細筆/, [['item', 'hongxiao', 'brush', 2.6]], 'with'], [/你也得有/, []], [/臉上畫什麼花|妳會畫嗎/, [['jump', 'player']]], [/坐好。/, [near('hongxiao', 'player', 13, 0, 'L')]], [/她一隻手托著你的下巴/, [near('hongxiao', 'player', 10, 0, 'L'), ['item', 'hongxiao', 'brush', 3]], 'with'], [/我可要畫歪了/, []], [/她把銅鏡舉到你面前/, [near('hongxiao', 'player', 18, 0, 'L'), ['item', 'hongxiao', 'mirror', 3]], 'with'], [/不是說要畫花嗎/, []], [/我上哪找你/, [up('player')]], [/就找著了/, [['emote', 'hongxiao', '♪', 2]]]]),
    Q(/從燈街走回來的路上，紅綃的鞋帶斷了/, 'arch_bridge', {}, [['hongxiao', 132, 124, 'R'], ['player', 156, 125, 'L']], [
      [/不肯走了/, [['item', 'hongxiao', 'shoe', 2.6]], 'with'], [/腳比臉金貴/, []], [/^那怎麼辦/, []], [/你說呢/, [['emote', 'hongxiao', '…', 1.6]]], [/蹲下來脫了自己的鞋子/, [seq(kn('player'), ['give', 'player', 'hongxiao', 'shoe'], up('player'))], 'with'], [/不是該背我嗎/, [['jump', 'hongxiao'], ['emote', 'hongxiao', '怒', 1.8]]], [/^啊。/, [['emote', 'player', '!', 1.4]]], [/走一步掉一步/, [seq(go('hongxiao', 168, 124, 'R', { slow: true }), ['jump', 'hongxiao'], go('hongxiao', 186, 124, 'R', { slow: true })), go('player', 206, 125, 'L', { slow: true })], 'with'],
      [/你這是鞋還是船/, []], [/打出了一段拍子/, [seq(go('hongxiao', 226, 124, 'L'), snd('clapper'), ['jump', 'hongxiao'], ['jump', 'hongxiao'], snd('clapper'), ['jump', 'hongxiao'])], 'with'], [/鞋子我沒收了/, []], [/那我怎麼回去/, [['droop', 'player', 1.4]]], [/換我背你/, [near('hongxiao', 'player', 12, 0, 'R'), ['emote', 'player', '!', 1.6]]]]),
    Q(/七夕下起了雨，街上的燈/, 'front', { wx: 'rain', half: 0 }, [['hongxiao', 176, 146, 'L'], ['player', 144, 146, 'R'], ['p:coins', 160, 178]], [
      [/全泡湯了/, [['droop', 'hongxiao', 1.8]]], [/明天再跳嘛/, []], [/把門口的燈籠全點起來/, [go('player', 118, 146, 'R')]], [/燈籠亮了，雨絲照/, [seq(go('hongxiao', 164, 164, 'L'), ['glow', 'hongxiao', '#ffd080', 2])], 'with'], [/她踩著水跳/, [seq(go('hongxiao', 200, 168, 'R', { run: true }), ['jump', 'hongxiao'], snd('splash'), go('hongxiao', 134, 166, 'L', { run: true }), ['jump', 'hongxiao'], snd('splash'), go('hongxiao', 166, 168, 'R', { run: true }), ['jump', 'hongxiao'])], 'with'],
      [/對面的窗子推開了一扇/, [seq(['jump', 'hongxiao'], ['face', 'hongxiao', 'L'], ['jump', 'hongxiao'])], 'with'], [/要看就給錢/, [['emote', 'hongxiao', '♪', 1.8]]], [/銅錢從四面八方丟了下來/, [mark('coins'), sfx('coin'), seq(wait(1.2), sfx('coin')), seq(wait(1.6), go('hongxiao', 168, 146, 'L', { run: true }))], 'with'], [/快去撿啊/, [seq(go('player', 144, 166, 'R', { run: true }), kn('player')), ['jump', 'hongxiao']]]],
      [['call', () => { for (const e of Stage140.S.ents) if (e.id === 'hongxiao') e.um = false; }]]),
    // ============ 秋水 ============
    Q(/秋水把船撐到溪中央/, 'creek_boat', {}, [['qiushui', 150, 152, 'R'], ['player', 182, 152, 'L']], [
      [/秋水把船撐到溪中央/, [['item', 'qiushui', 'pole', 2]], 'with'], [/水裡也看得到銀河/, []], [/拉上來一隻破草鞋/, [seq(['face', 'player', 'R'], ['item', 'player', 'pole', 1.6], wait(0.6), ['item', 'player', 'shoe', 2.4])], 'with'], [/多半是沉底的破爛/, []], [/還是隻草鞋/, []], [/她把草鞋丟回水裡/, [seq(near('qiushui', 'player', -16, 0, 'R'), ['give', 'player', 'qiushui', 'shoe'], snd('splash'))], 'with'], [/一年一次/, [['face', 'qiushui', 'L']]], [/天天都可以撐船去接你/, [['face', 'qiushui', 'R']]]], [], 1290),
    Q(/把卡在石頭邊的燈/, 'creek_boat', { left: 9 }, [['qiushui', 152, 152, 'L'], ['player', 190, 152, 'L']], [
      [/一盞一盞撈起來/, [['item', 'qiushui', 'pole', 2.4], mark('scoop')], 'with'], [/纏上漁網，難解/, []], [/船漂開了都沒管/, [['item', 'qiushui', 'paper', 3]], 'with'], [/上面寫什麼/, [near('player', 'qiushui', 18, 0, 'L')]], [/小孩子的字/, [['face', 'qiushui', 'R']]], [/妳知道是誰寫的/, []], [/躺了一個月/, []], [/重新放回水裡/, [seq(['item', 'qiushui', 'lamp', 1.4], mark('back'), snd('splash'), ['give', 'qiushui', 'player', 'pole'])], 'with'], [/往東邊划/, []], [/我帶他去/, []]], [], 1400),
    Q(/碼頭邊有個大娘在教人打同心結/, 'mk_dock', {}, [['o:教人打結的大娘', 196, 158, 'L'], ['o:學打結的姑娘', 216, 164, 'L'], ['o:逛街的姑娘', 178, 170, 'R'], ['o:穿綠衣的姑娘', 212, 172, 'L'], ['qiushui', 132, 158, 'R'], ['player', 112, 162, 'R']], [
      [/從懷裡掏出一條麻繩/, [['item', 'qiushui', 'bundle', 2]], 'with'], [/天天打/, []], [/大娘探過頭來/, [go('o:教人打結的大娘', 152, 158, 'L'), ['tremble', 'o:教人打結的大娘', 1.2]], 'with'], [/拉都拉不鬆/, [['emote', 'o:教人打結的大娘', '!', 1.6]]], [/鬆了，?魚就跑了/, []], [/把你推到了前面/, [go('o:學打結的姑娘', 172, 166, 'L', { run: true }), go('o:逛街的姑娘', 158, 172, 'L', { run: true }), go('o:穿綠衣的姑娘', 186, 172, 'L', { run: true }), seq(go('qiushui', 112, 156, 'R'), go('player', 134, 164, 'R'))], 'with'], [/^你教/, []], [/我光看妳打過/, [['jump', 'player']]], [/會了。/, [['nod', 'qiushui']]],
      [/綁在了她自己的手腕上/, [seq(['item', 'player', 'bundle', 1.8], ['face', 'player', 'L'], near('qiushui', 'player', -14, -2, 'R'), ['emote', 'player', '!', 1.6])], 'with'], [/這是示範/, [['face', 'qiushui', 'L'], ['emote', 'qiushui', '♥', 2]]], [/我可沒本事教人解/, [['jump', ['o:教人打結的大娘', 'o:學打結的姑娘', 'o:逛街的姑娘'], { gap: 0.2 }]]]]),
    Q(/秋水說，?她爹想見見你/, 'fisher_yard', {}, [['p:chair', 178, 158], ['o:秋水的爹', 178, 159, 'L', 'sit'], ['p:supper', 146, 168]], [
      [/拿眼睛把你從頭量到腳/, [['in', 'qiushui', { x: 118, y: 154 }, { from: 'L', face: 'R' }], ['in', 'player', { x: 104, y: 164 }, { from: 'L', face: 'R', d: 0.4 }]], 'with'], [/會游水嗎/, []], [/會補網嗎/, []], [/^……不會/, [['droop', 'player', 1.2]]], [/也不會。/, [['droop', 'player', 1.6]]], [/勺子在鍋裡撈了又撈/, [['face', 'qiushui', 'L'], ['item', 'qiushui', 'bowl', 2.4]], 'with'], [/那你會什麼/, []], [/我煮多少/, []], [/老人家沒接話/, [seq(go('player', 122, 166, 'R'), so('player')), ['item', 'o:秋水的爹', 'plate', 2.4]], 'with'], [/吃完教你補網/, [['nod', 'o:秋水的爹']]], [/他明天還要開店|她明天還要開店/, [near('qiushui', 'player', 10, -12, 'R')]], [/那就學快點/, []]], [], 1140),
    // ============ 海若 ============
    Q(/海若提著燈，帶你爬上客棧的屋頂/, 'roof', {}, [], [
      [/她先點了一盤艾草/, [['item', 'haire', 'lamp', 2], seq(wait(1), ed('haire', 'player'))], 'with'], [/你被蚊子叮了十七個包/, []], [/這種事妳也記得/, [['emote', 'player', '汗', 1.6]]], [/這是我的毛病|什麼都照得清楚/, []], [/伸手把燈芯捻熄了|圈，伸手把燈芯捻熄/, [['headshake', 'haire'], seq(wait(0.8), sfx('vanish'), fx({ dark: 1 }))], 'with'], [/關掉就好了/, []], [/旁邊忽然啪的一聲/, [seq(wait(1), sfx('tick'), ['jump', 'player'])], 'with'], [/今晚也要數嗎/, [['face', 'haire', 'L']]]], [roof([['haire', 12, 'L'], ['player', -12, 'R']])]),
    Q(/海若從袖子裡拿出一枚海螺/, 'mk_dock', {}, [['haire', 166, 160, 'L'], ['player', 146, 162, 'R']], [
      [/貼到你的耳朵邊/, [near('haire', 'player', 13, -2, 'L'), ['item', 'haire', 'shell', 2.6]], 'with'], [/聽得到嗎？海的聲音/, []], [/沒有聲音/, [['headshake', 'player']]], [/^咦？/, [['emote', 'haire', '?', 1.6]]], [/掉出一隻很小的寄居蟹/, [seq(['item', 'haire', 'shell', 1.2], ['jump', 'haire'], sfx('tick'), ['put', 'p:crab', { x: 180, y: 166 }], go('p:crab', 232, 168, 'R', { slow: true }))], 'with'], [/原來裡面有人住/, []], [/她追了過去/, [seq(go('haire', 212, 164, 'R', { run: true }), kn('haire'), ['item', 'haire', 'shell', 1.6], fx({ home: 1 }), sfx('tick')), go('player', 188, 166, 'R')], 'with'], [/不知道你在家/, [['bow', 'haire']]], [/那海的聲音呢/, [near('player', 'haire', -18, 2, 'R')]], [/我唱給你聽/, [up('haire'), ['face', 'haire', 'L']]],
      [/哼起一支又低又長的調子/, [seq(near('haire', 'player', 12, 0, 'L'), fl('haire', 'player'), ['emote', 'haire', '♪', 3], snd('wave'))], 'with']]),
    Q(/你一個轉身，?海若就不見了/, 'market', {}, [['p:box', 236, 164], ['o:賣糖人的老伯', 270, 160, 'L'], ['p:sugar', 290, 166], ['player', 110, 162, 'R'], ['haire', 132, 158, 'R']], [
      [/海若就不見了/, [seq(['face', 'player', 'L'], ['fade', 'haire'], ['face', 'player', 'R'], ['emote', 'player', '!', 1.4], ['face', 'player', 'L'], wait(0.4), ['face', 'player', 'R'])], 'with'], [/海若站在木箱上/, [['crowd', 0], seq(go('player', 30, 164, 'L', { run: true }), ['put', 'haire', { x: 236, y: 156 }], ['face', 'haire', 'L'], ['put', 'o:拿糖人的小女孩', { x: 250, y: 162 }], go('player', 168, 164, 'R', { run: true }), ['item', 'haire', 'lamp', 3])], 'with'], [/^海若！/, [['jump', 'player']]], [/找到你了/, [['item', 'haire', 'lamp', 2.4]]], [/是我找到妳吧/, [go('player', 204, 164, 'R')]], [/這樣你看得見/, []], [/都讓他們的娘領回去啦/, []], [/她娘還沒來/, []],
      [/木箱後面躲著一個小女孩/, [seq(go('o:拿糖人的小女孩', 256, 168, 'L'), ['item', 'o:拿糖人的小女孩', 'sugar', 2.4])], 'with'], [/再等一下好不好/, [go('haire', 238, 168, 'L')]], [/站到散市/, [seq(['in', 'o:小女孩的娘', { x: 280, y: 170 }, { from: 'R', face: 'L', run: true }], ['jump', 'o:拿糖人的小女孩'], ['give', 'o:小女孩的娘', 'player', 'sugar'])], 'with']], [['crowd', 5]]),
    // ============ 莫回 ============
    Q(/莫回捧著一只小木盒來找你/, 'f1', {}, [['mohui', 200, 150, 'L'], ['player', 134, 154, 'R'], ['p:lampp', 116, 160]], [
      [/盒蓋上鑽了幾個小孔/, [['item', 'mohui', 'token', 2.4]], 'with'], [/腳步停了一下才走過來/, [seq(go('mohui', 178, 150, 'L'), wait(0.7), go('mohui', 158, 152, 'L'))], 'with'], [/現在會多照出一個我/, [['face', 'mohui', 'R']]], [/網結得越密/, [['face', 'mohui', 'L']]], [/(你|妳)要乞巧/, []], [/明天，照不出來/, []], [/(他|她)把盒子擺在窗台上/, [seq(go('mohui', 134, 140, 'L'), ['item', 'mohui', 'token', 1.6], so('mohui')), go('player', 160, 148, 'L')], 'with'], [/牠也不會結得比較快/, []], [/要是牠什麼都沒結呢/, []], [/這兩個字我說得出口了/, [up('mohui'), ['face', 'mohui', 'R']]]]),
    Q(/七夕夜裡走過三孔橋/, 'arch_bridge', {}, [], [
      [/一路不回頭/, [['in', 'mohui', { x: 76, y: 124 }, { from: 'L', face: 'R' }], ['in', 'player', { x: 46, y: 125 }, { from: 'L', face: 'R', d: 0.5 }]], 'with'], [/這規矩適合我/, []], [/到了橋中間，(他|她)停了下來/, [go('mohui', 150, 124, 'R', { slow: true }), go('player', 116, 125, 'R', { slow: true })], 'with'], [/還在後面嗎/, []], [/(他|她)又往前走了五步/, [go('mohui', 182, 124, 'R'), go('player', 140, 125, 'R')], 'with'], [/還在嗎/, []], [/(你|妳)別回頭啊/, []], [/問問而已/, []], [/把手往後面伸過來/, [go('mohui', 202, 124, 'R'), go('player', 172, 125, 'R')], 'with'], [/你把手放上去/, [seq(go('player', 190, 124, 'R'), ['call', () => [go('mohui', 268, 124, 'R', { slow: true }), go('player', 256, 125, 'R', { slow: true })]])], 'with'], [/現在可以回頭了嗎/, []], [/^可以了/, []], [/(他|她)馬上轉過身來/, [['face', 'mohui', 'L'], ['emote', 'mohui', '♥', 2.2]], 'with']]),
    Q(/夜市的銅鏡攤前面，莫回停了下來/, 'market', {}, [['p:mirrors', 226, 164], ['o:賣銅鏡的老闆', 256, 158, 'L'], ['mohui', 184, 160, 'R'], ['player', 162, 164, 'R']], [
      [/看一面，?點一下頭/, [seq(['nod', 'mohui'], wait(0.4), ['nod', 'mohui'])], 'with'], [/以前的主人愛漂亮/, []], [/那面算您便宜點/, []], [/從桌腳底下抽出一面又舊又髒的鏡子/, [seq(go('mohui', 196, 166, 'R'), kn('mohui'), ['item', 'mohui', 'mirror', 2], up('mohui')), sfx('clatter'), ['jump', 'o:賣銅鏡的老闆']], 'with'], [/墊桌腳的/, []], [/是太久沒人看它了/, []], [/舉到你面前/, [seq(['face', 'mohui', 'L'], near('mohui', 'player', 12, 0, 'L'), ['item', 'mohui', 'mirror', 3])], 'with'], [/笑一下。給它看看/, []], [/你對著鏡子笑了/, [['emote', 'player', '♪', 1.8], go('o:賣銅鏡的老闆', 200, 154, 'L')], 'with'], [/桌腳我另外找塊磚墊/, []]], [['crowd', 3]]),
    // ============ 鍾晚 ============
    Q(/鍾晚在門口等你，手裡提著一盞兔子燈/, 'front', {}, [['zhongwan', 176, 150, 'L'], ['player', 160, 136, 'R']], [
      [/手裡提著一盞兔子燈/, [go('player', 150, 152, 'R'), ['item', 'zhongwan', 'lamp', 3]], 'with'], [/他們一年，?只見一次/, []], [/等明年/, []], [/都要說一次「再見」/, [['droop', 'zhongwan', 1.8]]], [/她站在門口/, [['item', 'zhongwan', 'lamp', 2.6], wait(1)], 'with'], [/也沒有人跟我說過/, []], [/明年就真的會再見到|一個人在這裡，彈/, []], [/兔子燈裡的蠟燭晃了兩下/, [seq(['item', 'zhongwan', 'lamp', 1.4], sfx('vanish')), near('zhongwan', 'player', 16, 0, 'L')], 'with'], [/這個是壞了嗎/, [['emote', 'zhongwan', '?', 1.8]]], [/櫃檯底下還有/, []],
      [/她跟著你走到櫃檯/, [seq(scene('f1', [['player', 112, 158, 'L'], ['zhongwan', 132, 156, 'L']], [alone(['player', 'zhongwan'])]), ['glow', 'zhongwan', '#ffd080', 1.8], ['item', 'zhongwan', 'lamp', 2.6])], 'with']]),
    Q(/鍾晚自告奮勇，替他打一夜的更/, 'mk_gate', {}, [['o:樹下的姑娘', 72, 164, 'L'], ['o:樹下的小哥', 56, 164, 'R'], ['o:茶棚邊的小哥', 254, 160, 'R'], ['o:茶棚邊的姑娘', 270, 160, 'L']], [
      [/你提著燈籠，跟在她旁邊/, [['in', 'zhongwan', { x: 118, y: 160 }, { from: 'L', face: 'R' }], ['in', 'player', { x: 100, y: 166 }, { from: 'L', face: 'R', d: 0.4 }], ['item', 'player', 'lamp', 3]], 'with'], [/^（很小聲）/, []], [/不然沒人聽得見/, []], [/會吵到他們/, [['face', 'zhongwan', 'L']]], [/鍾晚踮著腳尖/, [seq(go('zhongwan', 170, 156, 'R', { slow: true }), snd('chime')), go('player', 146, 162, 'R', { slow: true })], 'with'], [/請大家慢慢來/, []], [/樹底下有人笑/, [['jump', ['o:樹下的姑娘', 'o:樹下的小哥'], { gap: 0.2 }], ['emote', 'zhongwan', '!', 1.6]], 'with'], [/那三更的時候，我說什麼/, [['face', 'zhongwan', 'player']]],
      [/到了三更，她照著說了|到了三更，她站在街口/, [['out', ['o:茶棚邊的姑娘', 'o:茶棚邊的小哥'], { to: 'R', gap: 0.2 }], go('zhongwan', 200, 156, 'R'), snd('chime')], 'with'], [/四更天，更夫家傳出了/, [scene('alley_end', [['zhongwan', 138, 160, 'R'], ['player', 118, 164, 'R']], [], 200)], 'with'], [/四更了！恭喜/, [snd('bell'), ['jump', 'zhongwan']]]]),
    Q(/鍾晚拿著一張紙來找你/, 'f1', {}, [['zhongwan', 164, 152, 'L'], ['player', 136, 154, 'R']], [
      [/鍾晚拿著一張紙來找你/, [['item', 'zhongwan', 'paper', 2.6]], 'with'], [/第一件，牽手/, []], [/她牽好你的手/, [seq(near('zhongwan', 'player', 13, 0, 'L'), ['nod', 'zhongwan'], ['item', 'zhongwan', 'brush', 1.6])], 'with'], [/吃同一支糖葫蘆/, [scene('market', [['zhongwan', 146, 158, 'L'], ['player', 128, 162, 'R']], [['crowd', 3], ['item', 'zhongwan', 'candy', 2.4]])]], [/^吵架？/, []], [/我們要吵什麼/, []], [/妳吃掉了/, []], [/^對不起/, [['bow', 'zhongwan']]], [/這樣吵不起來/, []], [/深深吸了一口氣|吸足了一口氣/, [['droop', 'zhongwan', 1.4]], 'with'], [/我每次都要用跑的/, [['jump', 'zhongwan'], ['emote', 'zhongwan', '怒', 1.4]]], [/拿那張紙遮住了半張臉/, [['item', 'zhongwan', 'paper', 3]], 'with'], [/你可以走慢一點嗎/, []], [/你們從街頭走到街尾/, [go('player', 226, 162, 'R', { slow: true }), go('zhongwan', 244, 158, 'R', { slow: true })], 'with']]),
    // ============ 顧曲 ============
    Q(/顧曲帶你到鎮口的三孔橋上/, 'arch_bridge', {}, [], [
      [/抱著琵琶在橋欄邊坐下/, [seq(['in', ['guqu', 'player'], [{ x: 170, y: 124 }, { x: 146, y: 124 }], { from: 'L', gap: 0.4 }], lo('guqu'), ['face', 'guqu', 'L'])], 'with'], [/我練了三天/, []], [/他撥了第一個音/, [['emote', 'guqu', '♪', 2.6]], 'with'], [/橋下跑過幾個孩子/, [['in', 'o:拍手的小孩', { x: 214, y: 124 }, { from: 'R', face: 'L', run: true }], ['in', 'o:紮辮子的女孩', { x: 230, y: 125 }, { from: 'R', face: 'L', run: true, d: 0.3 }]], 'with'], [/說我彈錯/, [['emote', 'guqu', '!', 1.6]]], [/孩子們拍著手跑遠了/, [['face', 'guqu', 'R'], ['emote', 'guqu', '♪', 2.4], ['jump', ['o:拍手的小孩', 'o:紮辮子的女孩'], { gap: 0.15 }], seq(wait(1.2), ['out', ['o:拍手的小孩', 'o:紮辮子的女孩'], { to: 'R', run: true, gap: 0.2 }])], 'with'], [/從來不能彈完/, [['face', 'guqu', 'L']]], [/今晚是天黑了才開始彈的/, [['time', 1150]], 'pre']], [], 1080),
    Q(/顧曲的琵琶今天送去換弦了/, 'f1', {}, [['p:supper', 156, 166], ['p:bowls5', 156, 156], ['guqu', 184, 154, 'L'], ['player', 126, 156, 'R']], [
      [/一下一下地點/, [['droop', 'guqu', 1.4]], 'with'], [/你喝掉兩口/, [go('player', 132, 158, 'R'), ['item', 'player', 'jar', 2]]], [/他拿起一根筷子/, [so('guqu'), mark('ding'), snd('chime'), seq(wait(0.8), snd('chime'), wait(0.8), snd('chime'))], 'with'], [/彈的是什麼曲子|真好聽。什麼曲子/, []], [/你再喝一口/, []], [/你又喝了一口，他還是搖頭/, [mark('drink'), seq(['item', 'player', 'bowl', 1.4], ['headshake', 'guqu'], ['item', 'player', 'bowl', 1.4], ['headshake', 'guqu'])], 'with'], [/^再一口/, []], [/你把一碗水喝得見了底/, [['item', 'player', 'bowl', 2], seq(wait(1), ['tremble', 'guqu', 1.8])], 'with'], [/^你在笑/, [['emote', 'player', '!', 1.6]]], [/你會喝到什麼時候/, [up('guqu')]]], [], 1290),
    Q(/街角有一位拉胡琴的老先生/, 'market', {}, [['p:stool', 246, 160], ['o:拉琴的老先生', 246, 160, 'L', 'sit'], ['p:bowl', 226, 170], ['guqu', 190, 160, 'R'], ['player', 168, 164, 'R']], [
      [/面前的破碗裡只有三文錢/, [['emote', 'o:拉琴的老先生', '♪', 2.6]], 'with'], [/都會先往上提一點/, []], [/顧曲在他旁邊坐下來/, [seq(go('guqu', 268, 160, 'L'), so('guqu'), ['emote', 'guqu', '♪', 1.8])], 'with'], [/哪一位/, [['face', 'o:拉琴的老先生', 'R']]], [/您拉，我跟/, []], [/胡琴又響了起來/, [['face', 'o:拉琴的老先生', 'L'], ['emote', ['o:拉琴的老先生', 'guqu'], '♪', 2.6]], 'with'], [/破碗滿了/, [['in', 'o:買菜的大嬸', { x: 196, y: 158 }, { from: 'L', face: 'R' }], ['in', 'o:紮辮子的女孩', { x: 212, y: 172 }, { from: 'L', face: 'R', d: 0.4 }], seq(wait(1.8), sfx('coin'), ['item', 'o:紮辮子的女孩', 'candy', 1.6])], 'with'], [/故意讓我的吧/, [['face', 'o:拉琴的老先生', 'R']]], [/被您聽出來了/, [['droop', 'guqu', 1.4]]],
      [/拍了拍那半張板凳/, [['jump', 'o:拉琴的老先生'], ['face', 'guqu', 'L']], 'with'], [/下一首讓我們點/, [seq(go('player', 286, 166, 'L'), so('player'))]]], [['crowd', 3]]),
    // ============ 瑤光 ============
    Q(/瑤光在客棧屋頂擺了一張小桌/, 'roof', {}, [], [
      [/桂花糕、巧果、糖葫蘆/, [['item', 'yaoguang', 'candy', 2.4]], 'with'], [/她們從天上就看得見/, []], [/有幾顆星眨得特別厲害/, [['emote', 'player', '!', 1.6]], 'with'], [/她們在偷看/, [['face', 'yaoguang', 'R']]], [/她又拿回來咬了一顆/, [['item', 'yaoguang', 'candy', 2.8]], 'with'], [/她看不出來的/, [['face', 'yaoguang', 'L']]], [/那是牛郎和織女/, [up('yaoguang'), ['face', 'yaoguang', 'R']]], [/她伸出一根手指/, [['jump', 'yaoguang']], 'with'], [/只有一根手指那麼寬/, []], [/分了一半給你/, [['give', 'yaoguang', 'player', 'candy']], 'with']], [roof([['yaoguang', 14, 'L', 'sitEdge'], ['player', -12, 'R', 'sitEdge'], ['p:tray', 1, 'R']])]),
    Q(/好多人在放天燈，燈上寫滿了願望/, 'knoll', {}, [['yaoguang', 172, 150, 'L'], ['player', 150, 154, 'R'], ['o:放天燈的老伯', 214, 156, 'L'], ['o:放天燈的小孩', 236, 162, 'L'], ['o:放天燈的大嬸', 100, 162, 'R']], [
      [/好多人在放天燈/, [mark('wish'), ['emote', 'yaoguang', '汗', 2]], 'with'], [/字太小了/, [['jump', 'yaoguang']]], [/天上真有人看/, []], [/擱著擱著就忘了/, []], [/滿滿寫了一面呢/, [['item', 'o:放天燈的老伯', 'paper', 2]]], [/拿起筆，在背面/, [seq(near('yaoguang', 'o:放天燈的老伯', -16, 0, 'R'), ['item', 'yaoguang', 'brush', 2])], 'with'], [/她一眼就看得懂/, []], [/她一盞一盞幫大家重寫/, [seq(go('yaoguang', 222, 160, 'R', { run: true }), wait(0.4), go('yaoguang', 114, 160, 'L', { run: true }), wait(0.4), go('yaoguang', 166, 152, 'L')), ['item', 'player', 'paper', 1]], 'with'], [/我們要寫什麼/, [['item', 'yaoguang', 'brush', 2]]], [/她刷刷幾筆寫好了/, [['item', 'yaoguang', 'paper', 2.4]], 'with'],
      [/天燈越飄越高/, [mark('mywish'), snd('shimmer'), ['jump', ['o:放天燈的小孩', 'o:放天燈的大嬸'], { gap: 0.3 }], seq(wait(1.6), mark('blink'), sfx('chime'), wait(1.4))], 'with']]),
    Q(/學鎮上的姑娘穿針乞巧，一次就穿過去了/, 'rest', {}, [['yaoguang', T.l[0], T.l[1], 'R', 'sit'], ['player', 240, 124, 'R'], ['p:lampp', T.top[0], T.top[1]]], [
      [/嘴角往下撇/, [['item', 'yaoguang', 'needle', 2.6]], 'with'], [/要叫我幫她穿/, []], [/妳認識織女/, []], [/拆了又梳/, [['face', 'yaoguang', 'L']]], [/那牛郎呢/, [so('player')]], [/他才知道往哪走/, []], [/對著天上用力揮手/, [up('yaoguang'), go('yaoguang', 250, 128, 'L'), seq(wait(0.8), ['jump', 'yaoguang'], ['jump', 'yaoguang'])], 'with'], [/妳今天的頭髮很好看/, []], [/她聽得見/, [up('player')]], [/也梳了三次/, [near('yaoguang', 'player', 15, 2, 'L')]]]),
    // ============ 劍無歸 ============
    Q(/你在後院找到了劍無歸/, 'rest', {}, [['yan', T.r[0], T.r[1], 'L', 'sit'], ['p:tray', T.top[0], T.top[1]]], [
      [/你在後院找到了劍無歸/, [['in', 'player', { x: 238, y: 122 }, { face: 'R' }]], 'with'], [/你也過七夕/, []], [/隔壁的姑娘送的/, []], [/沒拔劍|早就不拔了/, []], [/他把巧果推到你面前/, [seq(go('player', T.l[0], T.l[1], 'R'), st('player'), ['give', 'yan', 'player', 'cup'])], 'with'], [/懶得記/, [['item', 'yan', 'cup', 2]]], [/一年能見上一次/, []], [/茶要趁熱喝/, []]]),
    Q(/你們在夜市的茶攤坐下，要了兩杯茶/, 'market', {}, [['p:teat', 166, 166], ['yan', 188, 160, 'L', 'sitOwn'], ['player', 144, 162, 'R', 'sitOwn'], ['o:茶攤的老闆', 166, 154, 'R']], [
      [/摸出一枚銅錢/, [['item', 'yan', 'coin', 2.4]], 'with'], [/我一個都不認得/, [['emote', 'o:茶攤的老闆', '?', 1.8]]], [/能用。/, []], [/您別拿我尋開心/, [['headshake', 'o:茶攤的老闆']]], [/我出五十兩/, [['in', 'o:收古玩的客人', { x: 214, y: 160 }, { from: 'R', face: 'L', run: true }], ['jump', 'o:收古玩的客人']]], [/^不賣/, [['face', 'yan', 'R']]], [/他把那枚銅錢收了回去/, [['face', 'yan', 'L']], 'with'], [/你有沒有帶錢/, []], [/^有。四文/, []], [/你付了茶錢/, [['give', 'player', 'o:茶攤的老闆', 'coin'], up('yan', 'player'), ['out', 'o:收古玩的客人', { to: 'R' }], seq(wait(1.4), go('yan', 92, 158, 'R')), seq(wait(1.2), go('player', 112, 162, 'L'), ['give', 'yan', 'player', 'coin'])], 'with'], [/^還你的/, []], [/這一枚值五十兩/, [['jump', 'player']]], [/不急/, [['face', 'yan', 'L']]]], [['crowd', 3]]),
    Q(/你的袖子被門上的釘子勾破了/, 'f1', {}, [['yan', 172, 152, 'L'], ['player', 140, 154, 'R'], ['p:lampp', 156, 162]], [
      [/劍無歸看見了，手伸了過來/, [near('yan', 'player', 20, 0, 'L')], 'with'], [/脫下來。我縫/, []], [/你會縫衣服/, [['emote', 'player', '!', 1.6]]], [/劍冢裡沒有裁縫/, [['give', 'player', 'yan', 'bundle']]], [/兩指捏著一根繡花針/, [seq(go('yan', 174, 156, 'L'), so('yan'), ['item', 'yan', 'needle', 3])], 'with'], [/這也是劍法/, [so('player')]], [/會被人笑一整天/, []], [/誰敢笑你/, []], [/我師弟/, [['emote', 'yan', '…', 1.8]]], [/又把最後三針拆掉/, [['item', 'yan', 'needle', 3]], 'with'], [/好了。穿上/, [up('yan', 'player'), ['give', 'yan', 'player', 'bundle']]], [/綠線繡的，是茶葉/, [['item', 'player', 'leaf', 2.6]], 'with'], [/線有剩/, [['face', 'yan', 'R']]]]),
    // ============ 血手廚魔 ============
    Q(/血手廚魔端來一盤巧果。每一塊都是紅的/, 'f1', { red: 1 }, [['xueshou', 176, 152, 'L'], ['player', 138, 154, 'R'], ['p:tray', 158, 164]], [
      [/紅得發亮/, [['item', 'xueshou', 'plate', 2.6]], 'with'], [/巧果也該染一染/, []], [/隔壁的孩子探頭看了一眼/, [seq(['in', 'o:光腳的男孩', { x: 78, y: 156 }, { face: 'R' }], ['jump', 'o:光腳的男孩'], ['out', 'o:光腳的男孩', { run: true }])], 'with'], [/一個字都還沒說/, [['emote', 'xueshou', '…', 1.8]]], [/巧果是無辜的/, []], [/他拿起一塊塞進你嘴裡/, [near('xueshou', 'player', 16, 0, 'L'), ['item', 'player', 'bun', 2.4]], 'with'], [/沒有一個人記得那天是七夕/, [['face', 'xueshou', 'R']]], [/這是字面上的意思/, [['face', 'xueshou', 'L']]]]),
    Q(/客棧門口來了幾個孩子/, 'front', { red: 1 }, [['o:帶頭的孩子', 92, 156, 'R'], ['o:光腳的男孩', 76, 160, 'R'], ['o:紮辮子的女孩', 60, 156, 'R'], ['o:最小的孩子', 116, 169, 'R'], ['xueshou', 176, 142, 'L'], ['player', 194, 144, 'L']], [
      [/沒一個敢走前面/, [['jump', ['o:光腳的男孩', 'o:紮辮子的女孩'], { gap: 0.3 }]], 'with'], [/誰就是老大/, []], [/一個字都沒漏掉/, [['face', 'xueshou', 'R']], 'with'], [/該怎麼做/, []], [/舉起兩隻紅通通的手|把牙都露了出來/, [seq(go('xueshou', 160, 154, 'L'), ['jump', 'xueshou']), seq(wait(1), ['call', () => [go('o:帶頭的孩子', 24, 158, 'R', { run: true }), go('o:光腳的男孩', 10, 162, 'R', { run: true }), go('o:紮辮子的女孩', 18, 152, 'R', { run: true })]], ['call', () => [go('o:帶頭的孩子', 100, 156, 'R', { run: true }), go('o:光腳的男孩', 82, 162, 'R', { run: true }), go('o:紮辮子的女孩', 66, 156, 'R', { run: true })]])], 'with'], [/他們還是跑了/, [['droop', 'xueshou', 1.8]]], [/可以再嚇一次嗎/, [['jump', 'o:帶頭的孩子']]], [/^再嚇一次？/, [['emote', 'xueshou', '?', 1.6]]],
      [/他把孩子嚇跑了七次/, [['jump', 'xueshou'], seq(wait(0.4), ['call', () => [go('o:帶頭的孩子', 30, 158, 'R', { run: true }), go('o:光腳的男孩', 14, 162, 'R', { run: true }), go('o:紮辮子的女孩', 22, 152, 'R', { run: true })]], ['call', () => [go('o:帶頭的孩子', 134, 154, 'R', { run: true }), go('o:光腳的男孩', 98, 160, 'R', { run: true }), go('o:紮辮子的女孩', 80, 155, 'R', { run: true })]], ['give', 'xueshou', 'o:帶頭的孩子', 'plate'])], 'with'], [/只有最小的那個孩子/, [seq(near('o:最小的孩子', 'xueshou', -14, 6, 'R'), ['give', 'o:最小的孩子', 'xueshou', 'candy'])], 'with'], [/本座多做一籠/, [['nod', 'xueshou']]]], [], 1200),
    Q(/櫃檯上壓著一張紙條/, 'f1', {}, [['player', 112, 158, 'L']], [
      [/一個人來。不准告訴別人/, [['item', 'player', 'paper', 1.8]], 'with'], [/你到了後院。血手廚魔背對著你/, [seq(scene('rest', [['xueshou', 262, 120, 'R']], [['put', 'p:wmelon', { x: T.top[0], y: T.top[1] + 2 }], ['put', 'player', { x: 120, y: 124 }]], 1410), go('player', 196, 124, 'R', { slow: true })), ['item', 'xueshou', 'blade', 4]], 'with'], [/你要跟我說什麼/, [['tremble', 'player', 0.8], ['emote', 'player', '汗', 1.8]]], [/來了。坐/, [['face', 'xueshou', 'L']]], [/他讓開一步/, [go('xueshou', T.r[0], T.r[1], 'L'), go('player', T.l[0], T.l[1], 'R')], 'with'], [/叫你一個人來/, []], [/寫得跟下戰帖一樣/, []], [/本座寫得清清楚楚/, []], [/自己低頭去啃旁邊的皮/, [seq(st('xueshou', 'player'), ['give', 'xueshou', 'player', 'melon'], ['item', 'xueshou', 'melon', 2.4])], 'with'], [/前面三張，更像/, [['face', 'xueshou', 'R']]]]),
    // ============ 拾光 ============
    Q(/拾光坐在門口的台階上，身邊擺著兩碗巧果/, 'front', { mouth: 'bun' }, [['shiguang', 172, 146, 'L', 'sitLow'], ['p:tray', 157, 150], ['player', 160, 137, 'R']], [
      [/一碗留給你/, [seq(go('player', 142, 147, 'R'), lo('player'))], 'with'], [/一路追到橋頭/, []], [/一隻小黃狗叼著巧果/, [['call', () => { return [['seq', ['show', 'p:dog', { x: 24, y: 164 }], ['go', 'p:dog', { x: 330, y: 164 }, { run: true, face: 'R' }], ['hide', 'p:dog']], ['seq', ['wait', 1.4], ['show', 'o:王大娘', { x: 14, y: 166 }], ['item', 'o:王大娘', 'pole', 3], ['go', 'o:王大娘', { x: 332, y: 166 }, { run: true, face: 'R' }], ['hide', 'o:王大娘']]]; }]], 'with'], [/連這個都記得|連這個(你|妳)都記得/, []], [/看不出來/, []], [/拾光拿起一塊巧果，?咬了一口/, [['item', 'shiguang', 'bun', 2.6]], 'with'], [/有芝麻/, [['nod', 'shiguang']]], [/橋頭那邊傳來一陣叫好/, [['emote', ['player', 'shiguang'], '!', 1.8], ['face', 'shiguang', 'R']], 'with'], [/她從來沒有追到過/, []], [/拾光翻開冊子/, [['item', 'shiguang', 'book', 3]], 'with']]),
    Q(/燈街上有個婆婆在賣籤，一文錢抽一支/, 'market', {}, [['p:lots', 206, 162], ['o:賣籤的婆婆', 230, 156, 'L'], ['shiguang', 178, 160, 'R'], ['player', 156, 164, 'R'], ['p:hay', 56, 172]], [
      [/不肯走了/, [['emote', 'player', '…', 1.6]], 'with'], [/誰都不知道會抽到什麼/, []], [/拾光抽了一支/, [['item', 'shiguang', 'token', 2.6], sfx('tick')], 'with'], [/學一聲驢子叫/, []], [/不用真的叫也沒關/, []], [/拾光已經叫了/, [['jump', 'shiguang'], ['emote', 'o:賣籤的婆婆', '!', 1.6]], 'with'], [/叫得真像/, [['jump', 'o:賣籤的婆婆']]], [/單腳跳到橋頭/, [seq(['item', 'player', 'token', 1.2], ['call', () => [['seq', go('player', 124, 164, 'L'), ['jump', 'player'], go('player', 100, 164, 'L'), ['jump', 'player'], go('player', 66, 162, 'L'), ['lie', 'player']], ['seq', go('shiguang', 140, 162, 'L'), ['jump', 'shiguang'], go('shiguang', 116, 162, 'L'), ['jump', 'shiguang'], go('shiguang', 44, 163, 'R'), ['lie', 'shiguang']]]], snd('rustle'))], 'with'], [/摔痛了沒有/, [up('player'), kn('player')]], [/有一點痛/, []], [/拿出冊子/, [['item', 'shiguang', 'book', 3]], 'with'], [/再抽一支好不好/, [up('shiguang'), kn('shiguang')]]], [['crowd', 3]]),
    Q(/拾光捧著一盞燈蹲在石階上/, 'lamp_bank', {}, [['shiguang', 168, 155, 'L', 'kneel'], ['player', 146, 158, 'R'], ['o:放水燈的大嬸', 236, 164, 'L'], ['o:放水燈的小孩', 252, 168, 'L']], [
      [/手還沒有鬆開/, [['item', 'shiguang', 'lamp', 3]], 'with'], [/願望，?怎麼許/, []], [/說出來就不靈了。|不可以說出來喔/, [kn('player')]], [/拾光閉上了眼睛/, [['droop', 'shiguang', 2.2], seq(wait(2), mark('mine'), snd('splash'))], 'with'], [/偷偷告訴你嗎/, []], [/說出來就不靈了啊/, []], [/那我用寫的/, []], [/拾光在冊子上寫了一行字/, [seq(['item', 'shiguang', 'brush', 1.4], ['give', 'shiguang', 'player', 'paper'])], 'with'], [/你再打開/, []], [/你把紙條收進懷裡/, [up('shiguang')], 'with'], [/你才掀開一個角/, [['item', 'player', 'paper', 1.2], near('shiguang', 'player', 11, -1, 'L')], 'with'], [/我就知道你會看/, []], [/會牽絲的糖/, [up('player', 'shiguang'), seq(wait(0.3), go('shiguang', 208, 168, 'R'))]]]),
  ];
  Play140.S.unshift(...QX);
})();

// ===== [v143skip] 跳過劇情：對話框右上角的鈕，一路跳到下一個要選的地方，沒有要選的就跳回經營、夜晚畫面 =====
// 用途：2026-12-18 使用者要求。不想看劇情的人按一下，劇情照樣一句一句跑完（道具、名聲、支線提示都照拿），停在下一個要選的地方；選完照常播，要再按一次才會再跳
//   - 按鈕：ui.js 的 UI.renderDialog（沒有選項的那一句才有）、上面的 Play140.hideBox（等演出動作的時候）
//   - 跳的時候不演（Play140.off），正在演的那一段馬上收掉（Stage140.reset）；連播中間的轉場也不播
//   - 後面接著開的對話（早上一段接一段、晚上好幾位上門、提示劇情、等畫面空下來才播的）一起跳
//   - 解鎖提示（ui.js 的 UI.unlockPopup）不跳視窗，收進跳完的通知
//   - 停下來的時候：對話出現選項、跳出有兩個以上按鈕的視窗（晚上住客的抉擇）、全畫面的演出（結局），或畫面上沒有對話、視窗 0.7 秒
//   - 只有一個按鈕的視窗（拿到東西、清晨的通知）：先把收集到的東西跳出來，等玩家按掉；後面還有對話就繼續跳
//   - 跳完的通知：【主線】【支線】這類的句子、（獲得……）、旁白最後括號裡的收穫、踢館和比武的結果、某某加入了、哪條任務有新的提示、解鎖提示，加上名聲、銀兩、石材、魄、藥的增減
const Skip143 = {
  on: false, auto: false, timer: 0, idle: 0, prevOff: false, base: null, rows: [],
  // 不算收穫的【】：戰鬥紀錄、回想、教學
  SKIP_TAG: /^【(記憶閃現|經營|殺招|變身|頭目戰|鏡壁)】/,
  // auto：前幾輪演過的劇情自己跳過（下面的 Seen197 叫的）。一樣跑完每一句，只是對話框藏起來；遇到沒看過的對話就停
  start(auto) {
    if (Skip143.on || (!auto && !UI.dlg)) return;
    Skip143.on = true; Skip143.auto = !!auto; Skip143.idle = 0; Skip143.rows = []; Skip143.base = Skip143.snap();
    Skip143.prevOff = !!Play140.off; Play140.off = true;
    // 正在演的那一段收掉，畫面回到客棧
    try {
      const P = Play140.P;
      if (P && P.cur) { P.cur.dead = true; P.cur.wait = false; P.cur = null; }
      Play140.block(false); Play140.showBox();
      if (Stage140.S.on) Stage140.reset();
      const tr = document.getElementById('tr140'); if (tr) tr.classList.remove('show', 'out', 'ready');
    } catch (e) { if (typeof console !== 'undefined') console.warn('v143skip', e); }
    if (auto) {   // 開始播的人還沒收尾（UI.dialog 才剛被叫到），下一刻再跑
      document.body.classList.add('skip197');
      Skip143.timer = setInterval(Skip143.tick, 100);
      setTimeout(Skip143.tick, 0);
      return;
    }
    try { if (UI.dlg && !document.querySelector('#dialog .dlg-box')) UI.renderDialog(); } catch (e) { Dbg.err(e); }   // 對話框正收起來等動作：先畫回來
    Skip143.tick();
    if (Skip143.on) Skip143.timer = setInterval(Skip143.tick, 100);
  },
  tick() {
    if (!Skip143.on) return;
    try {
      for (let k = 0; k < 4000 && UI.dlg; k++) {
        if (!Skip143.on) return;
        const d = UI.dlg, l = d.lines[d.i];
        if (Skip143.auto && !d.old197) return Skip143.stop();
        Skip143.note(l);
        if (Array.isArray(l) && Array.isArray(l[2]) && l[2].length) return Skip143.stop();   // 要選的地方：停在這一句
        Skip143.idle = 0;
        UI.dialogNext();
      }
    } catch (e) { if (typeof console !== 'undefined') console.error('v143skip', e); return Skip143.stop(); }
    if (UI.dlg || !Skip143.on) return;
    const m = document.querySelector('#modal.show');
    if (m && Skip143.auto) return Skip143.stop();
    if (m) {
      const n = (UI.modalButtons || []).filter((b) => b && !b.disabled).length + m.querySelectorAll('.modal-body button[data-act]:not([disabled])').length;
      if (n >= 2) return Skip143.stop();   // 要選的視窗
      Skip143.idle = 0; Skip143.flush(); return;   // 通知：先把收集到的跳出來，等玩家按掉
    }
    if (document.querySelector('#overlay.show')) return Skip143.stop();
    if ((Skip143.idle += 100) >= (Skip143.auto ? 300 : 700)) Skip143.stop();
  },
  stop() {
    if (!Skip143.on) return;
    const auto = Skip143.auto;
    Skip143.on = false; Skip143.auto = false; clearInterval(Skip143.timer); Skip143.timer = 0;
    Play140.off = Skip143.prevOff;
    document.body.classList.remove('skip197');
    StoryBgm.line(UI.dlg);   // v221：停在要選的地方，那一場有劇情曲就從這裡開始放
    Skip143.flush(auto);
    try { UI.renderTop(); } catch (e) { Dbg.err(e); }
  },
  // 跳過的那一句是收穫、解鎖、加入嗎
  note(l) {
    if (!Array.isArray(l) || typeof l[1] !== 'string') return;
    let t = l[1];
    try { if (typeof Gender !== 'undefined' && Gender.tx) t = Gender.tx(t, typeof l[0] === 'string' ? l[0] : 'npc'); } catch (e) { Dbg.err(e); }
    t = t.replace(/<[^>]+>/g, '').replace(/\{P\}/g, G ? G.playerName : '').trim();
    if ((/^【[^】]+】./.test(t) && !Skip143.SKIP_TAG.test(t)) || /^（(獲得|得到|名聲|好感|經驗|銀兩|魄)/.test(t) || /加入了[！!]?$/.test(t)) return Skip143.add(t);
    if (l[0] !== 'narr') return;
    if (/^(獲得|得到)/.test(t)) return Skip143.add(t);
    // v144：學會新菜（住客交談：「學會了新菜「夫妻肺片」（烈陽・涼菜）！」）、記下來的情報（「（祕境傳聞已記在「外出」頁）」「（打聽到料理踢館的情報，記在準備畫面上了）」）
    if (/^學會了/.test(t) || /^（[^）]*記在[^）]*(頁|畫面|手札|圖鑑|紀錄)/.test(t)) return Skip143.add(t.replace(/^（|）$/g, ''));
    // 旁白最後括號裡的收穫：「……（瑤光好感 +10、名聲 +150）」只列括號裡那一段
    const tail = t.match(/（([^（）]*(名聲|好感|獲得|得到|全能力|經驗|銀兩|×\s?\d|[+＋]\s?\d)[^（）]*)）[。！]?$/);
    if (tail) return Skip143.add(tail[1]);
    // 踢館、比武的結果：「守館勝利！（總分……）獲得：……。名聲 +30」「比武落敗……名聲 -12。」「出戰的人經驗 +120」
    if (/獲得[：:]|名聲 ?[+-]\d|經驗 \+\d/.test(t)) Skip143.add(t);
  },
  add(t) { t = String(t).trim(); if (t.length > 100) t = t.slice(0, 98) + '……'; if (t && !Skip143.rows.includes(t)) Skip143.rows.push(t); },
  unlock(list) { for (const u of list || []) Skip143.add(String((u && u.text) || '').replace(/<[^>]+>/g, '')); },
  snap() {
    if (typeof G === 'undefined' || !G) return null;
    let hint = [];
    try { hint = Object.keys(Story.st().hint100 || {}); } catch (e) { Dbg.err(e); }
    return { money: G.money ?? 0, stone: G.stone ?? 0, po: G.po ?? 0, rep: G.rep ?? 0, pot: Object.assign({}, G.potions || {}), comp: Object.keys(G.companions || {}), hint };
  },
  // 跳過的期間，名聲、銀兩、石材、魄、藥、夥伴、支線提示有什麼變化
  diff(a, b) {
    if (!a || !b) return [];
    const out = [], num = (n) => (n > 0 ? '+' : '-') + Math.abs(Math.round(n)).toLocaleString();
    if (b.rep !== a.rep) out.push(`名聲 ${num(b.rep - a.rep)}`);
    if (b.money !== a.money) out.push(`銀兩 ${num(b.money - a.money)} 文`);
    if (b.stone !== a.stone) out.push(`石材 ${num(b.stone - a.stone)}`);
    if (b.po !== a.po) out.push(`魄 ${num(b.po - a.po)}`);
    for (const id of Object.keys(b.pot)) { const n = (b.pot[id] ?? 0) - (a.pot[id] ?? 0); if (n > 0 && typeof POTIONS !== 'undefined' && POTIONS[id]) out.push(`${POTIONS[id].name} ×${n}`); }
    for (const id of b.comp) {
      if (a.comp.includes(id)) continue;
      let nm = id; try { nm = State.name(id); } catch (e) { Dbg.err(e); }
      if (!Skip143.rows.some((r) => r.includes(nm + '加入了'))) out.push(`${nm}加入了`);
    }
    const Q = typeof QUESTS !== 'undefined' ? QUESTS : [];
    for (const k of b.hint) {
      if (a.hint.includes(k) || /:0$/.test(k)) continue;   // 第一步是劇情本身交代的，不算提示
      const q = Q.find((x) => x.id === k.slice(0, k.lastIndexOf(':')));
      if (q) out.push(`「${typeof Hint100 !== 'undefined' ? Hint100.txt(q.name) : q.name}」有新的提示`);
    }
    return out;
  },
  flush(auto) {
    const now = Skip143.snap();
    // 台詞裡已經寫了一樣的數字（例如「名聲 +60」），就不再列一次
    const more = Skip143.diff(Skip143.base, now).filter((d) => !Skip143.rows.some((r) => r.includes(d)));
    const rows = Skip143.rows.concat(more);
    Skip143.rows = []; Skip143.base = now;
    if (rows.length || auto) Skip143.later(rows, auto);
  },
  // 2026-12-26（作者）：跳過的內容、夥伴加入的卡、清晨的通知以前會疊在一起，改成一張一張出。
  //   清晨的通知先出，加入的卡等它關掉（下面的 Fanfare.waits），跳過的內容最後。停在要選的那一句時照舊馬上出
  pend: null, pendT: 0,
  later(rows, auto) {
    const p = Skip143.pend;
    Skip143.pend = p ? { rows: p.rows.concat(rows.filter((r) => !p.rows.includes(r))), auto: p.auto && auto } : { rows, auto };
    if (!Skip143.pendT) Skip143.pendT = setInterval(Skip143.pump, 150);
    Skip143.pump();
  },
  pump() {
    const p = Skip143.pend;
    if (p && (Skip143.on || document.querySelector('#modal.show') || Fanfare.cur || (Fanfare.q.length && !UI.dlg))) return;
    clearInterval(Skip143.pendT); Skip143.pendT = 0; Skip143.pend = null;
    if (p) Skip143.notice(p.rows, p.auto);
  },
  // 跳完的通知：疊在提示的位置，點一下就收掉
  notice(rows, auto) {
    const box = document.getElementById('toasts'); if (!box) return;
    const max = 8, list = rows.slice(0, max);
    let html = `<b>${auto ? '演過的劇情跳過了' : '跳過的劇情'}</b>${rows.length ? `<ul>${list.map((r) => `<li>${U.esc(r)}</li>`).join('')}${rows.length > max ? `<li>……還有 ${rows.length - max} 項</li>` : ''}</ul>` : ''}`;
    try { if (typeof Mask !== 'undefined' && Mask.t) html = Mask.t(html); } catch (e) { Dbg.err(e); }
    const el = document.createElement('div');
    el.className = 'toast skip143'; el.innerHTML = html;
    let gone = false;
    const bye = () => { if (gone) return; gone = true; el.classList.add('out'); setTimeout(() => el.remove(), 600); };
    el.addEventListener('click', bye);
    box.appendChild(el);
    setTimeout(bye, 4000 + 600 * list.length);
  },
};
if (typeof window !== 'undefined') window.Skip143 = Skip143;
Fanfare.waits.push((soft) => soft && !!document.querySelector('#modal.show .mr161-modal, #modal.show.mr161-modal'));   // 清晨的通知關掉以後才跳卡片
UI.onAct('dlgSkip', function () { Skip143.start(); }, 'v143skip');

// ===== [v152mktpick] 採買頁「選菜譜看用料」：挑幾道菜，那些菜用得到的食材在菜市場的表上亮起來 =====
// 用途：2026-12-19 使用者要求。採買頁「只看今日菜單用料」旁邊多一顆「選菜譜看用料」，點了打開選菜單（學會的菜，今日菜單排前面），
//   挑好以後那幾道菜用得到的食材排到表的最前面、換成金色底（ui.js tabMarket 的 pick152），名字底下寫是哪幾道菜要用；
//  ・菜市場沒賣的食材（自家田裡、行商、祕境才有的）列在按鈕旁邊，附上庫存
//  ・開著「只看今日菜單用料」時，挑的菜用得到的食材也照樣列出來
//  ・v206（作者 2026-12-24）：已經打聽到是哪個頭目愛吃的菜，菜名旁邊寫出那個頭目的名字（Mk152.boss），選單裡排前面；採買表上的菜名也一樣
//  ・挑的菜只記在這一次開著的遊戲裡（Mk152.pick），不進存檔；讀檔或換一輪以後還沒學會的菜自動拿掉
const Mk152 = {
  pick: [],
  list() { Mk152.pick = Mk152.pick.filter((r) => RECIPE[r] && G && G.recipes && G.recipes[r]); return Mk152.pick; },
  // 挑的菜裡，哪幾道用得到這樣食材
  uses(id) { return Mk152.list().filter((r) => RECIPE[r].ing && RECIPE[r].ing[id]); },
  // 打聽到愛吃這道菜的頭目：名字的小牌子（還沒打聽到就是空的）
  boss(r) { return (Dish39.favMap()[r] || []).map((id) => `<em class="boss206">${ENEMIES[id].name}</em>`).join(''); },
  chips() {
    const P = Mk152.list();
    let h = `<button class="fchip ${P.length ? 'on' : ''}" data-act="mkt152">選菜譜看用料${P.length ? `<small>${P.length} 道</small>` : ''}</button>`;
    if (!P.length) return h;
    h += '<button class="fchip" data-act="mkt152clear">清除</button>';
    const sold = (G.market && G.market.prices) || {};
    const miss = [...new Set(P.flatMap((r) => Object.keys(RECIPE[r].ing || {})))].filter((k) => sold[k] == null && INGREDIENTS[k]);
    if (miss.length) h += `<small class="pk152-miss">菜市場沒賣：${miss.map((k) => `${INGREDIENTS[k].name}（庫存 ${G.stock[k] || 0}）`).join('、')}</small>`;
    return h;
  },
  card(r) {
    const R = RECIPE[r], ing = Object.keys(R.ing || {}).map((k) => (INGREDIENTS[k] ? INGREDIENTS[k].name : k)).join('、');
    return `<button class="mk152-r ${Mk152.pick.includes(r) ? 'on' : ''}" data-act="mkt152r" data-id="${r}">${iconImg(r, 24)}<span><b>${R.name}${Mk152.boss(r)}</b><small>${ing}</small></span></button>`;
  },
  open() {
    Mk152.list();
    const fav = Dish39.favMap(), all = Object.keys(RECIPE).filter((r) => G.recipes[r]).sort((a, b) => (fav[b] ? 1 : 0) - (fav[a] ? 1 : 0));
    const menu = all.filter((r) => G.menu.includes(r)), rest = all.filter((r) => !G.menu.includes(r));
    const sec = (t, L) => (L.length ? `<h3>${t}</h3><div class="mk152-grid">${L.map(Mk152.card).join('')}</div>` : '');
    UI.modal(`<h2>選菜譜看用料</h2><p class="hint">點選想做的菜，再按「完成」。採買表上會亮出這些菜用得到的食材。</p>${sec('今日菜單', menu)}${sec('其他學會的菜', rest)}`, [
      { text: '全部取消', keep: true, fn: () => { Mk152.pick = []; document.querySelectorAll('.mk152-r.on').forEach((b) => b.classList.remove('on')); } },
      { text: '完成', cls: 'primary' },
    ], { wide: true, cls: 'mk152-modal', onClose: () => { if (Game.phase === 'prep') UI.renderTabBody(); } });
  },
};
if (typeof window !== 'undefined') window.Mk152 = Mk152;
UI.onAct(['mkt152', 'mkt152r', 'mkt152clear'], function (a, ds, el) {
  if (a === 'mkt152') return Mk152.open();
  if (a === 'mkt152clear') { Mk152.pick = []; return UI.renderTabBody(); }
  const r = ds.id, i = Mk152.pick.indexOf(r);
  if (i >= 0) Mk152.pick.splice(i, 1); else if (RECIPE[r]) Mk152.pick.push(r);
  if (el) el.classList.toggle('on', i < 0);
}, 'v152mktpick');

// ===== [v159evtalk] 夜探、外出的事件改用對話框一句一句演：旁白和每個人說的話分開，說話的人站到畫面上 =====
// 用途：作者 2026-12-20「事件視窗塞一整段字的表達方式很難懂，改用劇情演出」。Explore.showEvent（explore.js）一般事件改叫 Talk159.play
//  ・Talk159.split(text, head)：把事件文字拆成對話框的句子。旁白照句號分頁；「」裡的話照前一句的主詞找是誰說的
//    夥伴、劇情人物照名字；做動作的是「你」就是少掌櫃；他／她接前面提到的人；少年、老婆婆這類路人照 NPC159 給一個樣子（同一段裡同一個人長相不變）
//    找不到是誰說的，那句話照舊留在旁白裡
//  ・旁白那幾頁的名牌寫事件名稱（✦ 空地上的雜耍）
//  ・Talk159.play(ev, done)：先演開頭，最後一句帶選項（不能選的照樣列出、寫原因），選完再演結果，演完才 done(結果)；選項裡又開了對話，就等那段播完再演結果
//  ・夜裡住客的抉擇（UI.choiceEvent）也一樣演；頭目事件（要放頭目提示）、無頭測試、營業中的突發事件照舊用視窗
//  ・這幾段對話不另外記進劇情紀錄（v42talk 的 evWrap 已經整段記了）
//  ・畫面上的人：art-08.js 的 Act159
const NPC159 = [
  // [比對的字, 客人類型, 挑哪一種樣子]。look 是指定的樣子；類型寫 'none' 的不是看得到臉的人，他們的話留在旁白裡
  [/聲音|倒影|碎片|白狐|亡兵|亡魂|[它牠](?!們)/, 'none', {}],
  // 作者 2026-12-27（「醉道士講話的頭像好像跟雲生一樣」）：原本挑到黑髮髻、灰藍道袍的年輕道士，跟少掌櫃太像；老道士固定白髮白鬚、褐色道袍
  [/老道士|老道長|老道/, 'taoist', { look: { skin: '#e8c8a4', hair: '#dcd8cc', style: ['bun', 'beard'], cloth: '#8a6a42', acc: '#4a3018', accent: '#c8a050', pants: '#4a3a2a', g: 'm' } }],
  [/算命先生|算命的|相士|白髮石匠|老石匠|老何/, 'elder', { g: 'm', n: null }],
  [/船老大|船家/, 'farmer', { g: 'm' }],
  [/茶仙/, 'kid', { g: 'f', as: '小姑娘' }],   // as：同一段前面叫這個稱呼的，就是同一個人
  [/老婆婆|婆婆|老婦人|老婦|老太太|阿婆|老奶奶/, 'elder', { g: 'f' }],
  [/老漁翁|老船夫|老艄公|漁翁/, 'elder', { n: '老漁翁' }],
  [/老掌櫃|老店家/, 'elder', { g: 'm', n: null }],
  [/老人家|老人|老伯|老漢|老者|老頭兒|老頭|老丈|老翁|老先生|老爺爺|老更夫/, 'elder', { g: 'm', n: null }],
  [/小姑娘|女孩|少女|丫頭|小妹/, 'kid', { g: 'f' }],
  [/少年|男孩|小孩|孩子|娃兒|小鬼|小童|小夥計|小乞兒/, 'kid', { g: 'm', n: null }],
  [/書生|秀才|讀書人/, 'scholar', { g: 'm', n: null }],
  [/道姑/, 'taoist', { g: 'f' }],
  [/道士|道人|道長/, 'taoist', { g: 'm', n: null }],
  [/老闆娘/, 'merchant', { n: '老闆娘' }],
  [/掌櫃|老闆|攤主|攤販|小販|貨郎|挑擔子的人|商人|胖子|管事|行商/, 'merchant', { g: 'm', n: null }],
  [/婦人|大嫂|大姐|村婦|農婦|大娘/, 'farmer', { n: '農婦' }],
  [/挑夫|腳夫|苦力/, 'traveler', { n: '挑夫' }],
  [/獵戶|樵夫|農夫|漢子|壯漢|船夫|漁夫|漁民|艄公|村民|大叔/, 'farmer', { g: 'm' }],
  [/捕快|官差|衙役|差爺/, 'official', { n: '捕快' }],
  [/士兵|軍士|守衛|兵丁|老兵/, 'soldier', {}],
  [/鏢師|趟子手/, 'escort', {}],
  [/郎中|大夫|藥農|採藥人/, 'doctor', {}],
  [/俠客|劍客|刀客|江湖客|女俠/, 'wanderer', {}],
  [/說書人|說書的|唱曲的|賣藝的|藝人/, 'artist', {}],
  [/姑娘|女子|小姐/, 'lady', { g: 'f' }],
  [/公子/, 'lady', { n: '公子' }],
  [/旅人|行人|路人|客人|食客/, 'traveler', {}],
];
const Talk159 = {
  cache: {},
  // 名字 → 說話的人（夥伴、劇情人物），長的名字先比
  names() {
    if (Talk159._nm) return Talk159._nm;
    const L = [];
    // v170：少掌櫃（COMPANIONS.player.name 是「你」）不放進名單，hits 另外找；不然「看見你們，老人……：「……」」會被當成少掌櫃說的
    for (const id in COMPANIONS) if (COMPANIONS[id].name && id !== 'player') L.push([COMPANIONS[id].name, id]);
    for (const k in NPCS) if (NPCS[k] && NPCS[k].name) L.push([NPCS[k].name, k]);
    L.push(['雲伯', 'uncle']);
    L.push(['天璇', { name: TIANXUAN.name, look: TIANXUAN.look, noact: true }]);   // 瑤光的姊姊：在倒影裡說話，不站到畫面上
    return (Talk159._nm = L.sort((a, b) => b[0].length - a[0].length));
  },
  // 路人的樣子：同一段事件裡同一個稱呼用同一張臉
  npc(label, type, want) {
    if (Talk159.cache[label]) return Talk159.cache[label];
    let look = null;
    try {
      const T = GUEST_TYPES[type];
      if (want.look) look = want.look;
      else if (want.as && Talk159.cache[want.as]) look = Talk159.cache[want.as].look;
      else if (T) {
        const all = T.looks && T.looks.length ? T.looks : [T.look];
        let pool = all.filter(v => (!want.g || v.g === want.g) && (want.n === undefined || (want.n === null ? !v.n : v.n === want.n)));
        if (!pool.length) pool = all.filter(v => !want.g || v.g === want.g);
        if (!pool.length) pool = all;
        look = Sim.makeGuestLook({ looks: pool, look: T.look });
      }
    } catch (e) { Dbg.err(e, 'Talk159.npc'); }
    return (Talk159.cache[label] = { name: label, look });
  },
  // 一句話裡提到的人：[位置, 種類, 值]。種類 'id'（夥伴、劇情人物、少掌櫃）、'pro'（他、她）、'npc'（路人的稱呼）、'none'（聲音、倒影這類看不到臉的）
  hits(s) {
    const H = [];
    for (const [nm, id] of Talk159.names()) { const i = s.indexOf(nm); if (i >= 0) H.push([i, 'id', id, nm.length]); }
    if (G && G.playerName) { const i = s.indexOf(G.playerName); if (i >= 0) H.push([i, 'id', 'player', G.playerName.length]); }
    const sp = Talk159.sp; if (sp && sp.name) { const i = s.indexOf(sp.name); if (i >= 0) H.push([i, 'id', sp, sp.name.length]); }   // 夜裡來談事情的那位住客
    const y = s.search(/你(?!們)/); if (y >= 0) H.push([y, 'id', 'player', 1]);
    const pr = s.search(/(?<!其)(他|她|對方|那人)(?!們)/); if (pr >= 0) H.push([pr, 'pro', null, 1]);
    for (const [re, type, want] of NPC159) { const m = s.match(re); if (m) H.push([m.index, type === 'none' ? 'none' : 'npc', [m[0], type, want], m[0].length]); }
    // 同一個位置：長的先（「老婆婆」先於「婆婆」，「孫婆婆」這種名字先於路人）
    return H.sort((x, z) => x[0] - z[0] || z[3] - x[3] || (x[1] === 'id' ? -1 : 1));
  },
  val(h) { return h[1] !== 'npc' ? h[2] : Talk159.sp || Talk159.npc(h[2][0], h[2][1], h[2][2]); },   // 住客談事情的那一場只有他一個外人，「書生」「商人」都是他
  // ---- 誰在說話（作者 2026-12-27 改）----
  //  以前認句子裡最先提到的人，「你搖了他十來下，老道士才睜開眼：「……」」就算成少掌櫃說的，頭像也跟著錯。
  //  現在照逗號一段一段從最後面往前找「做動作的人」；「遞給你」「按住你的手」「瑤光的姊姊」這種不算
  // 這一段裡做動作的人
  subj(seg) {
    let see = null;
    for (const h of Talk159.hits(seg)) {
      if (h[0] > 16) break;
      const pre = seg.slice(0, h[0]).replace(/\{(?:[^|}]*\|)?$/, ''), rest = seg.slice(h[0] + h[3]).replace(/^(?:\|[^}]*)?\}/, '');
      if (pre && (h[1] === 'pro' || h[2] === 'player' || /[它牠]/.test(h[2] && h[2][0])) && /^的/.test(rest)) continue;   // 「敲了敲它的膝蓋」
      if (/^的(姊姊|妹妹|哥哥|弟弟|爹|娘|父親|母親|師父|師姊|師兄|師弟|師妹|徒弟|手下|弟兄|叔父|爺爺|奶奶|孫子|兒子|女兒|朋友|大副|倒影|影子)/.test(rest)) continue;
      const qt = pre.match(/(一|兩|三|幾|那|這)?(個|位|名|隻|群)[^，]{0,4}$/), b = qt ? pre.slice(0, qt.index) : pre;
      if (/(見|發現|遇到|碰上)(了)?$/.test(b)) { if (rest.length > 1 && h[2] !== 'player') return h; continue; }
      // 稱呼前面可能還有一個姓（「當著駱管事的面」），多看前一個字
      const obj = (t) => /[把給對向朝讓被往替幫跟和與像]$/.test(t) || (!qt && /[到在等說問叫喊看著住了過起出離瞪盯瞧望指拉推拍抱扶求謝誇罵笑催拖攔]$/.test(t));
      if (/[把給對向朝讓被往替幫跟和與像]$/.test(pre) || obj(b) || (h[1] === 'npc' && !qt && /著.$/.test(b))) continue;
      if (h[2] === 'player') { if (!see) see = h; continue; }   // 「你看見一個老人蹲在路邊」：後面還有人就算後面的
      if (see) return see;
      return h;
    }
    return see;
  },
  // 一段文字裡最後做動作的人（不算少掌櫃和「他」）
  lastSubj(t) {
    const S = String(t || '').replace(/「[^」]*」/g, '').split(/[，、；：:,。！？…]+/).filter(Boolean);
    for (let i = S.length - 1; i >= 0; i--) { const h = Talk159.subj(S[i]); if (h && h[1] !== 'pro' && h[1] !== 'none' && h[2] !== 'player') return Talk159.val(h); }
    return null;
  },
  // 前面的旁白裡最後提到的人，不管他在做什麼
  lastIn(t) {
    const H = Talk159.hits(String(t || '').replace(/「[^」]*」/g, '')).filter(h => (h[1] === 'id' || h[1] === 'npc') && h[2] !== 'player');
    if (!H.length) return null;
    let best = H[0]; for (const h of H) { const e = h[0] + h[3], eb = best[0] + best[3]; if (e > eb || (e === eb && h[3] > best[3])) best = h; }
    return Talk159.val(best);
  },
  sexOf(w) { return typeof w === 'string' ? Sex33.of(w) : (w && w.look && w.look.g) || ''; },
  // 「他」「她」是誰：同一句前面的人 → 前面旁白裡的人 → 上一個說話的人 → 開頭那段說話的人。男女對不上的跳過；不會是少掌櫃
  them(h, seg, head, before, prev) {
    if (Talk159.sp) return Talk159.sp;
    const c = seg[h[0]], sex = /[{|]/.test(seg[h[0] - 1] || '') ? '' : c === '她' ? 'f' : c === '他' ? 'm' : '';
    for (const w of [Talk159.lastSubj(head), Talk159.lastIn(head), Talk159.lastSubj(before), prev, Talk159.lastIn(before), Talk159.last]) {
      if (!w || w === 'player') continue;
      const s = Talk159.sexOf(w); if (!sex || !s || s === sex) return w;
    }
    return null;
  },
  // 引號前面那一句話是誰說的：'player'、夥伴 id、劇情人物的鍵、路人物件；找不到是 null；是「聲音」「倒影」說的就是 false（留在旁白）
  //   prev 上一個說話的人（不算少掌櫃）
  whoOf(lead, before, prev) {
    const S = String(lead || '').split(/[，、；：:,]+/).filter(x => x.trim());
    if (/^(念完|數完|說完|看完|想了想|頓了頓|停了停|停了一下)/.test(S[0] || '') && !S.some(x => Talk159.subj(x))) return prev || Talk159.lastSubj(before);   // 接著上一句的人，沒有再寫一次名字
    for (let i = S.length - 1; i >= 0; i--) {
      const h = Talk159.subj(S[i]); if (!h) continue;
      if (h[1] === 'none') {
        // 「刀客看了看窗外，才壓低聲音：」「老人抬起頭，聲音沙啞：」：前面有人，就是那個人的聲音
        const w = h[2][0] === '聲音' && !/[個道句]$/.test(S[i].slice(0, h[0])) ? Talk159.whoOf(S.slice(0, i).join('，'), before, prev) : false;
        return w && w !== 'player' ? w : false;
      }
      return h[1] === 'pro' ? Talk159.them(h, S[i], S.slice(0, i).join('，'), before, prev) : Talk159.val(h);
    }
    return null;
  },
  // 引號後面那一句是誰：「……」少年說／「……」姜鐵兒雙眼發亮。say 是有沒有寫「說」「喊」
  after(nx, before, prev) {
    const seg = String(nx || '').replace(/^[\s，、]+/, '').split(/[，。！？：:；]/)[0], h = seg && Talk159.subj(seg);
    if (!h || h[0] > 3 || /(不說話|沒說話|沒有說話|不作聲|沒作聲|沒接話|愣)/.test(seg)) return null;   // 聽的人
    const say = /(說|道|問|喊|答|嘆|叫|嚷)/.test(seg.slice(h[0] + h[3], h[0] + h[3] + 8));
    if (h[1] === 'none') return { who: false, say };
    if ((h[1] === 'pro' || h[2] === 'player') && !say) return null;
    return { who: h[1] === 'pro' ? Talk159.them(h, seg, '', before, prev) : Talk159.val(h), say };
  },
  // 句子：照句號、問號、驚嘆號切開（後面跟著的括號、引號一起留在那一句）
  sents(t) { return String(t || '').match(/[^。！？]*[。！？…]+[」』）)]*|[^。！？]+$/g) || []; },
  // 旁白太長就分頁
  pages(t) {
    const out = []; let buf = '';
    for (const s0 of Talk159.sents(t)) {
      const s = s0.trim(); if (!s) continue;
      if (buf && (buf + s).length > 58) { out.push(buf); buf = ''; }
      buf += s;
    }
    if (buf.trim()) out.push(buf.trim());
    return out;
  },
  // 「阿蓮說：」這種只剩說話動作的引子拿掉；「白墨推了推眼鏡，說：」留下前半句
  trimLead(t) {
    let s = String(t || '');
    const tail = s.match(/([^。！？）]*)$/), seg = tail ? tail[1] : '';
    if (!/[：:，,]\s*$/.test(seg) && !/(說|道|問|喊|答)\s*$/.test(seg)) return s;
    const head = s.slice(0, s.length - seg.length);
    let rest = seg.replace(/[：:]\s*$/, '');
    if (/^[^，,]{0,8}(說|道|問|喊|答|嘆道|笑道|罵|叫|嚷)$/.test(rest.trim())) rest = '';
    else rest = rest.replace(/[，,]\s*(笑著|小聲|低聲|大聲|輕聲|又|才|就|接著|慢慢地|淡淡地)?(說|道|問|喊|答)(道)?\s*$/, '').replace(/[，,]\s*$/, '');
    return head + (rest.trim() ? rest.trim() + '。' : '');
  },
  // 文字 → 對話框的句子
  split(text, head) {
    let t = String(text || '').replace(/<br\s*\/?>/gi, '').replace(/<[^>]+>/g, '').replace(/\s*\n\s*/g, '').trim();
    if (!t) return [];
    const out = [], parts = [];
    let k = 0;
    const re = /「[^」]*」/g; let m;
    while ((m = re.exec(t))) { if (m.index > k) parts.push({ n: t.slice(k, m.index) }); parts.push({ q: m[0].slice(1, -1), raw: m[0] }); k = m.index + m[0].length; }
    if (k < t.length) parts.push({ n: t.slice(k) });
    let nar = '', prev = null, np = null;   // prev 上一個說話的人，np 上一個說話的人（不算少掌櫃）
    const flush = () => { for (const p of Talk159.pages(nar)) out.push([head, p]); nar = ''; };
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (p.n != null) { nar += p.n; continue; }
      // 這句話前面那一句（同一段旁白的最後一句）
      const body = nar.replace(/\s+$/, ''), cut = Math.max(body.replace(/[。！？]+$/, '').lastIndexOf('。'), body.replace(/[。！？]+$/, '').lastIndexOf('！'), body.replace(/[。！？]+$/, '').lastIndexOf('？'));
      const lead = nar.trim() ? body.slice(cut + 1) : '';
      // 引號前面要是句子的斷點（句號、逗號、冒號）或說話的動作，才當成有人在說話；「百花豆腐」這種名稱照舊留在旁白
      const talk = !nar.trim() || /[。！？：:，,…）)」]\s*$/.test(nar) || /(說|道|問|喊|答|嘆|笑|叫|嚷)\s*$/.test(lead);
      const nx = (parts[i + 1] && parts[i + 1].n) || '';
      // 刻的字、寫的字、「嘿」一聲這種，不是在說話
      const mark = /^(一聲|[兩三幾]聲|[兩二三四五幾]個?[大小]?字|的|地)/.test(nx) || (/((寫|刻|題|繡)(著|了|的|有)[^，。]*|印(著|了|有)[^，。]*|字)[：:]?\s*$/.test(lead) && !/(說|道|問|喊|答|吐|擠)[^，。]*$/.test(lead));
      if (!talk || mark) { nar += p.raw; continue; }
      const before = body.slice(0, cut + 1);
      let who = lead ? Talk159.whoOf(lead, before, np) : prev;
      // 引號前面不是「……說：」這種引子，就看後面有沒有寫是誰：「……」姜鐵兒雙眼發亮／「……」少年說
      if (!/[：:，,]\s*$/.test(nar) && !/(說|道|問|喊|答|嘆|笑|叫|嚷)\s*$/.test(lead)) {
        const a = Talk159.after(nx, before + lead, np);
        if (a && (a.say || !who || who === 'player')) who = a.who;
      }
      if (!who) { nar += p.raw; continue; }
      nar = Talk159.trimLead(nar);
      flush();
      for (const q of Talk159.pages(p.q)) out.push([who, q]);
      prev = who; if (who !== 'player') np = who;
    }
    flush();
    if (np) Talk159.last = np;
    return out;
  },
  quiet(lines) { try { if (Talk42.skip) Talk42.skip.add(lines); } catch (e) { Dbg.err(e, 'Talk159.quiet'); } return lines; },
  // o.sp：夜裡住客的事件，「他」找不到人時就是這位住客
  play(ev, done, o) {
    Talk159.cache = {}; Talk159.sp = (o && o.sp) || null; Talk159.last = null;
    // v233：寫了 acts 的事件（瑤池星影）整段在走位舞台上演，演完才執行第一個選項
    if (ev.acts) {
      Stage140.reset(); Stage140.out = true;
      return UI.dialog(ev.acts(), () => { const res = ev.choices[0].fn(); UI.renderTop(); if (Explore.run) Explore.render(); done(res); });
    }
    const head = { name: '✦ ' + Gender.tx(String(ev.title || ''), 'narr'), look: null, narr: true };
    const intro = Talk159.split(ev.text, head);
    if (!intro.length) intro.push([head, '……']);
    let picked = null;
    const choices = (ev.choices || []).map(c => {
      const ok = !c.req || c.req();
      return { text: c.text, off: ok ? '' : (c.reqText || '條件不夠'), fn: () => { picked = c; return []; } };
    });
    if (choices.length && !choices.some(c => !c.off)) choices.push({ text: '繼續往前走', off: '', fn: () => { picked = { fn: () => '' }; return []; } });
    if (choices.length) { const L = intro[intro.length - 1]; intro[intro.length - 1] = [L[0], L[1], choices]; }
    UI.dialog(Talk159.quiet(intro), () => {
      if (!picked) return done(null);
      let res = '';
      try { res = picked.fn(); } catch (e) { Dbg.err(e, 'Talk159.pick'); }
      UI.renderTop(); if (Explore.run) Explore.render();
      const out = Talk159.split(typeof res === 'string' ? res : '', head);
      out.song221 = StoryBgm.find(intro);   // v221：開場換了劇情曲的，選完以後那一段接著放
      const fin = () => { if (!out.length) return done(res); UI.dialog(Talk159.quiet(out), () => done(res)); };
      // 選項自己又開了一段對話：等它播完
      if (UI.dlg) { const d = UI.dlg, od = d.onDone; d.onDone = function () { try { if (od) od.apply(this, arguments); } finally { fin(); } }; }
      else fin();
    });
  },
};

// ===== [v159stagefl] 裝潢頁「表演台放在一樓／二樓」按鈕 =====
// 用途：作者 2026-12-20「只有一個表演台時可以選放一樓或二樓；表演的人排在二樓，表演台自動搬到二樓」
//  ・按一樓或二樓：記在 G.stageFloor，排在「表演」的人一起搬到那一層（夥計頁換表演的人樓層時，ui.js 的 setFloor 也會改 G.stageFloor）
//  ・v166：多一個「兩層都擺」（G.stageFloor = 3），兩層各一座，表演的人留在原本那一層
UI.onAct('stageFloor', function (a, ds) {
  if (+ds.f === 3 && State.has2F()) { G.stageFloor = 3; UI.renderTabBody(); Game.refreshIdle(); return; }
  const f = +ds.f === 2 && State.has2F() ? 2 : 1;
  G.stageFloor = f;
  for (const id of State.joined()) { const c = G.companions[id]; if (c && c.job === 'perform') c.floor = f; }
  Stage.fixNote();   // v160：台子 1 級站不下兩個人，第二個人留在另一層（兩層各一座）
  UI.renderTabBody(); Game.refreshIdle();
}, 'ui-06.js');

// ===== [v161report] 清晨日報分段；採集帶回的祕境線索先給玩家看 =====
// 用途：作者 2026-12-20「日報把收成、採集、提醒、冒險隊、傳聞分開，不要擠在一起」「祕境如果帶回了祕境線索，先顯示，再顯示劇情提示」
//  ・Morning161.html(notes, extra)：清晨那張單子照種類分段（今天、田園、外出採集、住客、夥計、帳房、傳聞、其他），每段一個小標題；
//    句子裡提到的食材、藥材、古玩、道具、祕境線索前面帶圖示（ui.js 的 UI.iconText）。main.js 的 Game.beginDay 用
//  ・Morning161.early(notes)：採集的人帶回祕境線索（或祕境的傳聞）的那幾句。Game.beginDay 先跳一張只有這幾句的單子，
//    按「知道了」才演早上的劇情和下一步的提示；後面那張日報不再重複這幾句。無頭工具把 UI.modal 換成空的時候照常往下
const Morning161 = {
  SEC: [
    ['today', '今天', (t) => /^(今天是|行商今天|門口來了|🏮)/.test(t)],
    ['auto', '自動準備', () => false],   // v217：Daily217.morning 做了什麼
    ['farm', '田園', (t) => /^田園/.test(t)],
    ['gather', '外出採集', (t) => /從.+回來了！/.test(t)],
    ['lodge', '住客', (t) => /退房/.test(t)],
    ['mate', '夥計', (t) => /才睡|疲倦|疲勞|體力|受了點傷|好感/.test(t)],
    ['money', '帳房', (t) => /月俸/.test(t)],
    ['rumor', '傳聞', (t) => /傳聞|聽說/.test(t)],
  ],
  // 採集帶回祕境線索、祕境傳聞的那幾句（照原本的順序）
  early(notes) { return (notes || []).filter(t => typeof t === 'string' && /從.+回來了！/.test(t) && /祕境線索「|傳聞「/.test(t)); },
  // notes：純文字的句子（會跳脫、加圖示）；extra：已經是 HTML 的句子（節日、行商），放在「今天」
  html(notes, extra, auto) {
    const out = {};
    // v203：一模一樣的句子只寫一次（兩塊田的青菜同一天成熟，寫「2 塊田」）
    const put = (k, h) => { const L = out[k] = out[k] || [], o = L.find(x => x.h === h); if (o) o.n++; else L.push({ h, n: 1 }); };
    for (const h of extra || []) put('today', h);
    for (const [n, t] of auto || []) put('auto', `<i>${n}</i><span>${UI.iconText(t)}</span>`);
    // v217：早上已經自動收好、已經排去休息的，就不再提醒一次
    const did = (auto || []).length && ((s) => (/成熟了，可以收成/.test(s) && !G.farm.some((p) => p.crop && p.progress >= CROPS[p.crop].days)) || (/今天該休息一天了/.test(s) && !State.joined().some((id) => Tired115.due(id) && State.available(id) && G.companions[id].job !== 'rest')));
    for (const t of notes || []) {
      if (did && did(String(t))) continue;
      const s = String(t), sec = Morning161.SEC.find(x => x[2](s));
      put(sec ? sec[0] : 'etc', UI.iconText(sec && sec[0] === 'farm' ? s.replace(/^田園：/, '') : s));   // 小標題已經寫了田園
    }
    const order = [...Morning161.SEC.map(x => [x[0], x[1]]), ['etc', '其他']];
    const body = order.filter(([k]) => out[k]).map(([k, n]) => `<div class="mr161 s-${k}"><h4>${n}</h4><ul class="notes">${out[k].map(x => `<li>${x.h}${x.n > 1 ? (k === 'farm' ? `（${x.n} 塊田）` : `（${x.n} 次）`) : ''}</li>`).join('')}</ul></div>`).join('');
    return body ? `<div class="mr161s">${body}</div>` : '';
  },
};

;
// ===== [v162rumor] 外出頁的祕境傳聞：照地方分組，每則只顯示一句要點，點開才看整段 =====
// 用途：2026-12-20 作者「祕境傳聞太亂了，給一個整理方式，然後傳聞可以只顯示要約，詳細的對話可以點開看」。
//   ・ui.js 的 UI.tabExplore 呼叫 Rumor162.html()：照祕境分組（DUNGEONS 的順序，雲海天闕、只能採集的地方放最後），組名後面是聽過幾則／這一組有幾則
//   ・每則只顯示 RUMOR162.BRIEF 的一句要點，點開才是整段傳聞；三天內才聽到的標「新」
//   ・哪一組收起來、哪一則點開，重畫分頁時照舊（Rumor162.open／shut）
//   ・新的傳聞要在 BRIEF 加一句要點（沒寫的話取整段的第一句），不在祕境裡的在 PLACE 寫它屬於哪裡
// 作者 2026-12-27（「已經遇過的事件可以有一些另外的標記？」）：這一輪走到過（或派人去過）的地方，那一則後面標「去過」
const RUMOR162 = {
  // 傳聞講的是哪一層；沒寫的，去過那座祕境就算（採集的地方看 LOC）
  SPOT: {
    r109_q1: 'q2', r109_q2: 'q2', r109_q3: 'q3', r109_g1: 'g1', r109_g2: 'g5', r109_g3: 'g4', r109_f1: 'f1', r109_f2: 'f2', r109_f3: 'f4',
    r109_y1: 'y1', r109_y2: 'y2', r109_y3: 'y2b', r109_j1: 'j1', r109_j2: 'j2', r109_j3: 'j2b', r109_x1: 'x2', r109_x2: 'x2b', r109_x3: 'x3',
    r109_h1: 'h2', r109_h2: 'h2b', r109_h3: 'h1', r109_w1: 'w1', r109_w2: 'w2', r109_w3: 'w3', r109_gx1: 'gx1', r109_gx2: 'gx2', r109_gx3: 'gx3',
    r109_jy1: 'jy1', r109_jy2: 'jy2', r109_jy3: 'jy2b', r109_yq1: 'yq1', r109_yq2: 'yq2', r109_yq3: 'yq2b',
    r109_dq: 'q6b', r109_dg: 'g7b', r109_df: 'f6b', r109_dy: 'y4b', r109_dj: 'j4b', r109_dx: 'x4b', r109_dh: 'h4b', r109_dw: 'w4b', r109_dgx: 'gx4b', r109_djy: 'jy4b',
  },
  LOC: { r_cave: 'cave', r_isle: 'isle', r_tide: 'tide', r_ladder: 'ladder', r_mine: 'mine' },
  // 不在 RUMOR109（有 area）裡的傳聞屬於哪一組；gather 是只能派人採集的地方
  PLACE: { r_fox: 'fox', r_mech: 'mech', r_sword: 'sword', r_lubu: 'hulao', r_star: 'star', r_xia: 'xia', r_guixu: 'guixu', r_jing: 'jing', r_yunque: 'yunque',
    r_cave: 'gather', r_isle: 'gather', r_tide: 'gather', r_ladder: 'gather', r_mine: 'gather' },   // v170：西嶺礦場（inn-06 的 Mine170）
  NAME: { yunque: '雲海天闕', gather: '採集的地方' },
  BRIEF: {
    r_fox: '小狐狸點燈，五月通往青丘祭壇', r_cave: '雲霧嶺背面的仙人洞府', r_isle: '霧裡的蓬萊外島，要有舊海圖',
    r_mech: '後山底下有座偃師地宮', r_sword: '孤峰劍冢與白髮劍仙', r_lubu: '赤紅野馬，古關裡夜夜練戟', r_star: '流星落下，露出了摘星台',
    get r_xia() { return XiaRoute.told() ? '東海外面的流霞仙島' : '東海外面的流霞仙島，要有流霞海圖'; }, r_guixu: '海水往下流的歸墟海眼', r_jing: '白衣客說的鏡淵', r_yunque: '雲海之上的天闕',
    r_tide: '東海邊的望潮灣', r_ladder: '斷雲天梯通往雲海', r_mine: '姜鐵兒說的西嶺礦場',
    r109_q1: '坑道裡的燈一盞一盞自己熄掉', r109_q2: '礦車自己滾進地底', r109_q3: '暗河邊會發藍光的蘑菇',
    r109_g1: '起霧的晚上，墓園傳來哭聲', r109_g2: '鎮北將軍沒寄出去的信', r109_g3: '亂葬崗的紅月亮',
    r109_f1: '會自己亮起來的石燈籠', r109_f2: '繞不出去的迷霧竹林', r109_f3: '狐狸圍著小墳守靈',
    r109_y1: '一踩就陷下去的石板迴廊', r109_y2: '排成兩排等開飯的銅人', r109_y3: '地宮底下的大水車',
    r109_j1: '劍斷了就送上孤峰', r109_j2: '萬劍坑裡的劍鳴', r109_j3: '半山腰的洗劍池',
    r109_x1: '星墜湖裡的星星比天上多', r109_x2: '貼著崖壁的白玉棧道', r109_x3: '從來沒停過的渾天儀',
    r109_h1: '一千年沒熄的烽火', r109_h2: '甕城裡沒射出去的弩', r109_h3: '風一吹就響的斷戰旗',
    r109_w1: '半夜也不散的晚霞', r109_w2: '長在雲上的蟠桃林', r109_w3: '島頂會發光的瑤池',
    r109_gx1: '海眼外疊成堆的沉船', r109_gx2: '倒掛在海裡的宮殿', r109_gx3: '沒有人添油的燈塔',
    r109_jy1: '越走越多的鏡中人', r109_jy2: '倒過來的小鎮和客棧', r109_jy3: '演同一齣戲的戲台',
    r109_yq1: '白玉階梯旁沒點的燈', r109_yq2: '雷閣裡沒下完的棋', r109_yq3: '還在滴水的漏壺',
    r109_dq: '地心熔爐旁的紅晶石', r109_dg: '黃泉渡口開不謝的白蓮', r109_df: '千狐雪境的冰湖',
    r109_dy: '還在釀蜜的銅蜂', r109_dj: '斷劍天淵的竹林', r109_dx: '天河斷岸的銀魚',
    r109_dh: '寫著「凱旋再開」的酒罈', r109_dw: '九霄瑤闕的瓊花', r109_dgx: '海眼之底的海溝', r109_djy: '無鏡之境的白樹林',
  },
};
const Rumor162 = {
  open: new Set(),   // 點開的那幾則
  shut: new Set(),   // 收起來的組
  place(k) { return RUMOR162.PLACE[k] || (typeof RUMOR109 !== 'undefined' && RUMOR109[k] && RUMOR109[k].area) || 'gather'; },
  placeName(p) { return RUMOR162.NAME[p] || (typeof DUNGEONS !== 'undefined' && DUNGEONS[p] && DUNGEONS[p].name) || p; },
  brief(k) { const b = RUMOR162.BRIEF[k]; if (b) return b; const t = String((MAP_RUMORS[k] && MAP_RUMORS[k].text) || ''); return t.split(/[。！]/)[0].slice(0, 20); },
  // 這一輪派人採集回來過的地方 { 採集地: 哪一天 }（state.js 的 resolveExpedition 記）。舊存檔沒有這一欄，從日誌「○○從△△回來了」補
  gone() {
    if (G.gone162) return G.gone162;
    const out = {}, D = (G.journal && G.journal.days) || {};
    for (const d in D) for (const r of D[d] || []) {
      const m = r && typeof r.t === 'string' && r.t.match(/從([^，。！]{2,8})回來了！/), l = m && LOCATIONS.find((x) => x.name === m[1]);
      if (l) out[l.id] = +d;
    }
    return (G.gone162 = out);
  },
  // 這一輪去過傳聞講的那個地方沒有
  been(k) {
    const loc = RUMOR162.LOC[k], p = Rumor162.place(k), spot = RUMOR162.SPOT[k];
    if (loc) return Rumor162.gone()[loc] != null;
    if (!spot) return After171.went(p);
    const i = ((DUNGEONS[p] && DUNGEONS[p].floors) || []).findIndex((f) => f && f.id === spot);
    return i >= 0 && ((G.dungeon.reach && G.dungeon.reach[p]) || 0) > i;
  },
  // 這一輪看得到的傳聞（三周目以前的不算 c3 的）
  all() { const c3 = typeof Heaven !== 'undefined' && Heaven.n() >= 3; return Object.keys(MAP_RUMORS).filter((k) => !(MAP_RUMORS[k].c3 && !c3)); },
  html() {
    const all = Rumor162.all(), heard = all.filter((k) => Secrets.heard(k));
    if (!heard.length) return '';
    const order = [...(typeof DUNGEONS !== 'undefined' ? Object.keys(DUNGEONS) : []), 'yunque', 'gather'];
    const groups = {};
    for (const k of all) { const p = Rumor162.place(k); (groups[p] = groups[p] || { all: 0, heard: [] }).all++; if (Secrets.heard(k)) groups[p].heard.push(k); }
    const ps = Object.keys(groups).filter((p) => groups[p].heard.length).sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
    const isNew = (k) => { const d = G.mapRumors && G.mapRumors[k]; return Number.isFinite(d) && d > 1 && G.day - d <= 2; };
    const body = ps.map((p) => {
      const g = groups[p];
      const rows = g.heard.map((k) => `<details class="rm162-r" data-rk="${k}"${Rumor162.open.has(k) ? ' open' : ''}><summary>${U.esc(Rumor162.brief(k))}${isNew(k) ? '<i class="rm162-new">新</i>' : ''}${Rumor162.been(k) ? '<i class="rm162-new been">去過</i>' : ''}</summary><p>${U.esc(MAP_RUMORS[k].text)}</p></details>`).join('');
      return `<details class="rm162-g" data-rg="${p}"${Rumor162.shut.has(p) ? '' : ' open'}><summary><b>${U.esc(Rumor162.placeName(p))}</b><small>${g.heard.length}/${g.all}</small></summary>${rows}</details>`;
    }).join('');
    return `<h3>祕境傳聞 <small>${heard.length}/${all.length}</small></h3><p class="hint rm162-tip">點一則傳聞可以看整段。這一輪到過的地方標著「去過」。</p><div class="rm162">${body}</div>`;
  },
};
if (typeof window !== 'undefined') window.Rumor162 = Rumor162;
if (typeof document !== 'undefined') document.addEventListener('toggle', (e) => {
  const el = e.target;
  if (!el || !el.classList) return;
  if (el.classList.contains('rm162-r')) { if (el.open) Rumor162.open.add(el.dataset.rk); else Rumor162.open.delete(el.dataset.rk); }
  else if (el.classList.contains('rm162-g')) { if (el.open) Rumor162.shut.delete(el.dataset.rg); else Rumor162.shut.add(el.dataset.rg); }
}, true);

// ===== [v163choice] 事件選項：一個選項一行、前面編號、花費放右邊；數字鍵 1～9 直接選 =====
// 用途：2026-12-20 作者「各種事件選項的呈現方式，請用更整齊、美觀的做法」（原本三個選項會擠成兩個一排、一個掉到下一排，還靠右）
//  ・營業突發（ui.js showBusinessEvent）、v52 的開門／打烊／住客事件（inn-04 V52Ev.show）、祕境裡帶圖的事件（explore.js）都用 UI.modal 的 opts.choices；
//    對話框裡的選項（ui.js renderDialog）也用同一種排法
//  ・選項最後的「（-10 文）」「（體力 -6）」拆出來放右邊當小標籤：花錢、花體力是紅字，其他（多住兩晚、迎戰）是一般顏色
//  ・不能選的原因（<small>）寫在選項下面一行
//  ・按數字鍵 1～9 等於按那個選項（輸入框裡打字不算）
const Choice163 = {
  html(text, i, reason) {
    let t = String(text == null ? '' : text), why = reason || '';
    const sm = /\s*<small>([\s\S]*?)<\/small>\s*$/.exec(t);
    if (sm) { why = why || sm[1].replace(/^（|）$/g, ''); t = t.slice(0, sm.index); }
    let tag = '', kind = '';
    const m = /^([\s\S]*?\S)\s*（([^（）<>]{1,16})）\s*$/.exec(t);
    if (m) { t = m[1]; tag = m[2]; kind = /[-−]\s*\d|\d+\s*文/.test(tag) ? 'cost' : /[+＋]\s*\d/.test(tag) ? 'gain' : 'note'; }
    return `<span class="ch163-n">${i + 1}</span><span class="ch163-t">${t}${why ? `<small>${why}</small>` : ''}</span>${tag ? `<span class="ch163-tag ${kind}">${tag}</span>` : ''}`;
  },
  // 數字鍵：先看事件彈窗，再看對話框的選項
  key(e) {
    // 有選項的對話開著時，鍵盤的焦點還在開始這段對話的那顆按鈕上：空白鍵、Enter 不要再按到它
    if ((e.code === 'Space' || e.code === 'Enter') && UI.dlg && UI.dlg.choices && e.target && e.target.closest && !e.target.closest('#dialog, #modal')) { e.preventDefault(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || !/^[1-9]$/.test(e.key)) return;
    const tg = e.target, tn = tg && tg.tagName;
    if (tn === 'INPUT' || tn === 'TEXTAREA' || (tg && tg.isContentEditable)) return;
    const n = +e.key - 1;
    const modal = document.getElementById('modal');
    let list = modal && modal.classList.contains('show') ? modal.querySelectorAll('.ch163-list .btn.ch163') : null;
    if (!list || !list.length) {
      const dlg = document.getElementById('dialog');
      list = dlg && dlg.classList.contains('show') && !(modal && modal.classList.contains('show')) ? dlg.querySelectorAll('.dlg-choices .btn.ch163') : null;
    }
    const b = list && list[n];
    if (!b || b.disabled) return;
    e.preventDefault();
    b.click();
  },
};
if (typeof window !== 'undefined') {
  window.Choice163 = Choice163;
  Boot.onLoad(() => document.addEventListener('keydown', (e) => { try { Choice163.key(e); } catch (err) { Dbg.err(err, 'v163choice'); } }));
}

;
// ===== [v164menu] 菜單分析：今日菜單缺什麼（時令口味、客人吃得起嗎、茶酒、住客家鄉菜、材料、拿手菜、大菜和灶台），缺的地方列出可以換上的菜 =====
// 用途：作者 2026-12-20「新增一個按鈕『菜單分析』，開啟一個介面分析目前菜品項目不足的地方」。按鈕在菜單頁「今日菜單」標題右邊（ui.js 的 tabMenu）。
//  ・看的東西都照營業時客人點菜的方式（sim.js 的 placeOrders）：時令口味、客人的荷包、家鄉菜、茶酒另外點、材料夠不夠
//  ・每一項只寫缺了什麼，不寫怎麼算；有缺的項目下面列幾道已經會的菜，點一下換上（菜單滿了就先選要換掉哪一道）
//  ・吃不起的判斷跟點菜一樣：最便宜的一道菜比客人帶的錢貴太多就不點
//  ・v175：版面重排（印章加總評、今日菜單的菜牌、一列一項），見 Menu164.html 上面的說明
//  ・v217：最下面的「自動排菜」在這支檔案最後面的 [v217auto]（Menu217）
const Menu164 = {
  swap: null,   // 正在換上的菜（菜單滿了，等玩家選要換掉哪一道）
  SLOW: 28,     // 跟 v44rebal 的提示一樣：做一道要這麼久以上的算大菜
  likes() { return [...new Set([...SEASON_LIKES[State.season()], ...(State.festival() ? State.festival().likes : [])])]; },
  menu() { return (G.menu || []).filter((id) => RECIPE[id] && G.recipes[id]); },
  price(id) { return typeof Sim !== 'undefined' && Sim.price ? Sim.price(id) : RECIPE[id].price; },
  // 會來的客人（不算評菜的貴客），權重跟 Sim.pickType 一樣
  guests() {
    const out = [], dec = State.decorBonus ? State.decorBonus() : { rich: 0 };
    for (const k in GUEST_TYPES) {
      const T = GUEST_TYPES[k];
      if (!T || T.critic || G.rep < (T.minRep || 0)) continue;
      let w = T.weight || 0;
      if (T.rich) w *= 1 + (dec.rich || 0);
      if (typeof Guest104 !== 'undefined' && Guest104.richW) w *= Guest104.richW(T);
      if (w > 0) out.push({ k, T, w });
    }
    return out;
  },
  // 還沒上菜單、已經會的菜裡挑幾道（能做的排前面）
  pick(test, n, sortBy) {
    const on = new Set(Menu164.menu());
    const L = Object.keys(G.recipes || {}).filter((id) => RECIPE[id] && !on.has(id) && test(RECIPE[id], id));
    L.sort((a, b) => (State.servings(b) > 0) - (State.servings(a) > 0) || (sortBy ? sortBy(a, b) : RECIPE[b].tier - RECIPE[a].tier || Menu164.price(b) - Menu164.price(a)));
    return L.slice(0, n || 3);
  },
  // 一項一項看：回傳 [{ ok, title, lines: [html], sug: [id] }]
  check() {
    const M = Menu164.menu(), out = [];
    const name = (id) => U.esc(RECIPE[id].name);
    const can = (id) => State.canMake(id) || Menu217.can(id, 1).n > 0;   // v217：缺材料、可是今天買得到的也算，「材料」那一列自己會說
    const mains = M.filter((id) => RECIPE[id].cat !== '茶酒' && can(id));
    const drinks = M.filter((id) => RECIPE[id].cat === '茶酒' && can(id));
    // 1. 時令口味
    {
      const likes = Menu164.likes(), miss = [], lines = [];
      for (const t of likes) {
        const has = M.filter((id) => RECIPE[id].tags.includes(t));
        if (has.length) lines.push(`${UI.tagChip(t)} ${has.map(name).join('、')}`);
        else { miss.push(t); lines.push(`${UI.tagChip(t)} <span class="red">菜單上沒有</span>`); }
      }
      out.push({ key: 'season', say: '當季客人愛吃的口味，菜單上還缺。', ok: !miss.length, title: '時令口味', lines, sug: miss.length ? Menu164.pick((r) => r.tags.some((t) => miss.includes(t))) : [] });
    }
    // 2. 客人吃得起嗎（照 placeOrders：預算的 1.25 倍內點得下手，1.7 倍內會嫌貴，再貴就不點）
    {
      const cheap = mains.length ? Math.min(...mains.map(Menu164.price)) : Infinity;
      const cheapD = drinks.length ? Math.min(...drinks.map(Menu164.price)) : Infinity;
      const none = [], onlyD = [], pricey = [], some = [];
      for (const g of Menu164.guests()) {
        const [lo, hi] = g.T.budget, nm = U.esc(g.T.name);
        if (cheap <= lo * 1.25) continue;
        if (cheap <= hi * 1.25) some.push(nm);
        else if (cheap <= hi * 1.7) pricey.push(nm);
        else if (cheapD <= hi * 1.7) onlyD.push(nm);
        else none.push(nm);
      }
      const lines = [];
      if (none.length) lines.push(`<span class="red">吃不起菜單上任何一道菜：</span>${none.join('、')}`);
      if (onlyD.length) lines.push(`<span class="red">只點得起茶酒：</span>${onlyD.join('、')}`);
      if (pricey.length) lines.push(`<span class="red">每一道都嫌貴：</span>${pricey.join('、')}`);
      if (some.length) lines.push(`有時候會嫌貴：${some.join('、')}`);
      if (!lines.length) lines.push('每一種客人都點得起。');
      if (Number.isFinite(cheap)) lines.push(`最便宜的一道：${name(mains.find((id) => Menu164.price(id) === cheap))} ${U.n(cheap)} 文`);
      const bad = none.length + onlyD.length + pricey.length;
      // 建議：比現在最便宜的那道還便宜的菜
      const sug = bad || some.length ? Menu164.pick((r, id) => r.cat !== '茶酒' && Menu164.price(id) < cheap, 3, (a, b) => Menu164.price(a) - Menu164.price(b)) : [];
      out.push({ key: 'price', say: bad ? '有些客人看了價錢就不點了。' : '有幾種客人偶爾會嫌貴。', ok: !bad, warn: !bad && some.length > 0, title: '客人吃得起嗎', lines, sug });
    }
    // 3. 茶酒（客人吃飯時會另外點一壺）
    {
      const hasD = M.some((id) => RECIPE[id].cat === '茶酒'), allD = M.length > 0 && M.every((id) => RECIPE[id].cat === '茶酒');
      const lines = [allD ? '<span class="red">菜單上只有茶酒，沒有吃的。</span>' : hasD ? M.filter((id) => RECIPE[id].cat === '茶酒').map(name).join('、') : '<span class="red">菜單上沒有茶酒。</span>'];
      out.push({ key: 'drink', say: allD ? '菜單上只有茶酒，沒有吃的。' : '菜單上沒有茶酒，客人想喝一壺也沒得點。', ok: hasD && !allD, title: '茶酒', lines, sug: hasD ? (allD ? Menu164.pick((r) => r.cat !== '茶酒') : []) : Menu164.pick((r) => r.cat === '茶酒') });
    }
    // 4. 住客的家鄉菜
    {
      const cus = new Set(M.map((id) => RECIPE[id].cuisine)), miss = {};
      for (const l of G.lodgers || []) if (l && l.home && !cus.has(l.home)) (miss[l.home] = miss[l.home] || []).push(U.esc(l.name));
      const ks = Object.keys(miss);
      const lines = !(G.lodgers || []).length ? ['今天沒有住客。'] : ks.length ? ks.map((k) => `${UI.cuChip(k)} 還沒上菜單（${miss[k].join('、')}）`) : ['住客的家鄉菜都有。'];
      out.push({ key: 'home', say: '住客想吃家鄉菜，菜單上還沒有。', ok: !ks.length, title: '住客的家鄉菜', lines, sug: ks.length ? Menu164.pick((r) => ks.includes(r.cuisine)) : [] });
    }
    // 5. 材料
    {
      const est = State.estimateParties ? State.estimateParties() : 0;
      const want = Math.max(3, Math.ceil(est * 2 / Math.max(1, M.length)));
      const zero = M.filter((id) => State.servings(id) === 0), few = M.filter((id) => { const n = State.servings(id); return n > 0 && n < want; });
      const lines = [];
      if (zero.length) lines.push(`<span class="red">沒有材料：</span>${zero.map(name).join('、')}`);
      if (few.length) lines.push(`可能不夠賣：${few.map((id) => `${name(id)} 只能做 ${State.servings(id)} 份`).join('、')}`);
      if (!lines.length) lines.push(M.length ? '每道菜的材料都夠。' : '菜單上還沒有菜。');
      out.push({ key: 'stock', say: zero.length ? '有的菜沒有材料，今天做不出來。' : '有的菜材料不多，怕是賣到一半就沒了。', ok: !zero.length, warn: !zero.length && few.length > 0, title: '材料', lines, sug: [], buy: zero.length + few.length > 0 });
    }
    // 6. 掌勺拿手
    {
      const cooks = State.joined().filter((id) => State.available(id) && G.companions[id].job === 'cook');
      const has = M.filter((id) => State.bestSpecCook(id));
      const lines = !cooks.length ? ['<span class="red">目前沒有人掌勺。</span>'] : has.length ? [`拿手的菜：${has.map(name).join('、')}`] : ['菜單上沒有掌勺拿手的菜。'];
      out.push({ key: 'cook', say: cooks.length ? '菜單上沒有掌勺拿手的菜。' : '目前沒有人掌勺。', ok: cooks.length > 0, warn: cooks.length > 0 && !has.length, title: '掌勺拿手', lines, sug: cooks.length && !has.length ? Menu164.pick((r, id) => !!State.bestSpecCook(id)) : [] });
    }
    // 7. 大菜和灶台
    {
      const stoves = State.level().stoves || 1, slow = M.filter((id) => (RECIPE[id].time || 15) >= Menu164.SLOW);
      const over = slow.length > stoves;
      const lines = [slow.length ? `很花時間的大菜 ${slow.length} 道（${slow.map(name).join('、')}），灶台 ${stoves} 座。` : '沒有很花時間的大菜。'];
      if (over) lines.push('<span class="red">大菜比灶台多，客人容易等太久。</span>');
      out.push({ key: 'stove', say: '大菜比灶台多，客人容易等太久。', ok: !over, title: '大菜和灶台', lines, sug: over ? Menu164.pick((r) => (r.time || 15) < Menu164.SLOW) : [] });
    }
    // 8. 熟練度、種類（只列出來，不算缺）
    {
      const low = M.filter((id) => (G.recipes[id].mastery || 0) < 20);
      const cnt = DISH_CATS.map((c) => [c, M.filter((id) => RECIPE[id].cat === c).length]).filter((x) => x[1]);
      const lines = [cnt.length ? cnt.map(([c, n]) => `${UI.catChip(c)} ${n}`).join('　') : '菜單上還沒有菜。'];
      if (low.length) lines.push(`還不熟的菜：${low.map(name).join('、')}`);
      out.push({ key: 'kind', ok: true, info: true, title: '種類和熟練度', lines, sug: [] });
    }
    return out;
  },
  sugHTML(ids) {
    if (!ids || !ids.length) return '';
    return `<div class="mz164-sug"><small>可以換上</small><div class="mz181-g">${ids.map((id) => {
      const n = State.servings(id);
      return `<button class="btn sm mz164-s" data-act="menu164add" data-id="${id}" title="${U.esc(RECIPE[id].name)}・${U.n(Menu164.price(id))} 文・可做 ${n} 份">${typeof iconImg === 'function' ? iconImg(id, 20) : ''}<b>${U.esc(RECIPE[id].name)}</b>${n === 0 ? '<i class="red">缺材料</i>' : ''}<i class="mz181-p">${U.n(Menu164.price(id))} 文</i></button>`;
    }).join('')}</div></div>`;
  },
  // v175（作者 2026-12-21「菜單分析請排得更整齊、更有趣」）：
  //  ・最上面一顆印章（周全／尚可／有缺）加一句總評，旁邊八個小格對應下面八項
  //  ・今日菜單排成一列菜牌（空位也畫出來），缺材料、掌勺拿手的標在牌子上
  //  ・八項改成一列一項：左邊是印（妥／可／缺）、圖示和項目名，右邊是內容；有缺的排最前面
  ICO: { season: '🍂', price: '💰', drink: '🍵', home: '🏠', stock: '🧺', cook: '🔪', stove: '🔥', kind: '📋' },
  st(x) { return x.info ? 'info' : x.ok ? (x.warn ? 'warn' : 'ok') : 'bad'; },
  tileHTML(id) {
    const n = State.servings(id), likes = Menu164.likes();
    return `<div class="mz175-d${n === 0 ? ' out' : ''}" title="${U.esc(RECIPE[id].name)}・可做 ${n} 份">${State.bestSpecCook(id) ? '<i class="mz175-star" title="掌勺拿手">★</i>' : ''}${iconImg(id, 32)}<b>${U.esc(RECIPE[id].name)}</b><small>${U.n(Menu164.price(id))} 文</small><span class="mz175-tg">${RECIPE[id].tags.filter((t) => likes.includes(t)).map((t) => UI.tagChip(t)).join('')}</span>${n === 0 ? '<i class="mz175-out">缺材料</i>' : ''}</div>`;
  },
  html() {
    const L = Menu164.check(), M = Menu164.menu(), lv = State.level();
    const bad = L.filter((x) => !x.ok), warn = L.filter((x) => x.ok && x.warn), top = bad[0] || warn[0];
    const seal = !M.length ? ['bad', '空白'] : bad.length ? ['bad', '有缺'] : warn.length ? ['warn', '尚可'] : ['ok', '周全'];
    const rest = bad.length + warn.length - 1;
    const say = !M.length ? '菜單上還沒有菜。' : top ? top.say + (rest > 0 ? `另外還有 ${rest} 個地方要看。` : '') : '今天的菜單很周全，可以開門了。';
    const pips = L.filter((x) => !x.info).map((x) => `<i class="${Menu164.st(x)}" title="${x.title}">${Menu164.ICO[x.key]}</i>`).join('');
    const headHTML = `<div class="mz175-top"><div class="mz175-seal ${seal[0]}">${seal[1]}</div><div class="mz175-say"><b>${say}</b><div class="mz175-pips">${pips}</div></div><div class="mz175-like"><small>時令口味</small><div>${Menu164.likes().map((t) => UI.tagChip(t)).join('')}</div></div></div>`;
    const empty = Math.max(0, (lv.menu || 0) - M.length);
    const menuHTML = `<div class="mz175-menu"><small>今日菜單 ${M.length}/${lv.menu} 道</small><div>${M.map(Menu164.tileHTML).join('')}${'<div class="mz175-d none">空位</div>'.repeat(empty)}</div></div>`;
    let swap = '';
    if (Menu164.swap && RECIPE[Menu164.swap]) {
      swap = `<div class="mz164-swap"><b>用「${U.esc(RECIPE[Menu164.swap].name)}」換掉哪一道？</b><div>${M.map((id, i) => `<button class="btn sm" data-act="menu164swap" data-i="${i}">${typeof iconImg === 'function' ? iconImg(id, 18) : ''}${U.esc(RECIPE[id].name)}</button>`).join('')}<button class="btn sm" data-act="menu164swap" data-i="-1">不換了</button></div></div>`;
    }
    const rank = { bad: 0, warn: 1, ok: 2, info: 3 }, MARK = { bad: '缺', warn: '可', ok: '妥', info: '記' };
    const rows = L.map((x, i) => [x, i]).sort((p, q) => rank[Menu164.st(p[0])] - rank[Menu164.st(q[0])] || p[1] - q[1]).map(([x]) => {
      const st = Menu164.st(x);
      return `<div class="mz175-row ${st}"><div class="mz175-h"><i class="mz175-mk">${MARK[st]}</i><span>${Menu164.ICO[x.key]}</span><b>${x.title}</b></div>
      <div class="mz175-b"><div class="mz164-l">${x.lines.map((t) => `<div>${t}</div>`).join('')}</div>${Menu164.sugHTML(x.sug)}${x.buy && typeof MenuBuy128 !== 'undefined' ? '<div class="mz164-sug"><button class="btn sm" data-act="menuBuy128">購買不足的材料</button></div>' : ''}</div></div>`;
    }).join('');
    return `<h2>菜單分析</h2>${Menu217.noteHTML()}${headHTML}${menuHTML}${swap}${Menu217.setHTML()}<div class="mz175-rows">${rows}</div>`;
  },
  open() { UI.modal(Menu164.html(), [{ text: '關閉', fn: () => { Menu164.swap = null; } }, { text: '自動排菜', cls: 'primary', keep: true, fn: () => Menu217.go() }], { wide: true, cls: 'mz164-mod', onClose: () => { Menu164.swap = null; } }); },
  refresh() { if (UI.tab === 'menu' && UI.renderTabBody) UI.renderTabBody(); if (UI.renderFeedPrep && typeof Game !== 'undefined' && Game.phase === 'prep') UI.renderFeedPrep(); Menu164.open(); },
  add(id) {
    if (!RECIPE[id] || !G.recipes[id] || G.menu.includes(id)) return;
    if (G.menu.length >= State.level().menu) { Menu164.swap = id; Menu164.open(); return; }
    G.menu.push(id); Menu164.swap = null;
    UI.toast(`「${RECIPE[id].name}」上了菜單`, 'good');
    Menu164.refresh();
  },
  swapAt(i) {
    const id = Menu164.swap; Menu164.swap = null;
    if (i >= 0 && id && RECIPE[id] && G.menu[i] && !G.menu.includes(id)) {
      const old = G.menu[i]; G.menu[i] = id;
      UI.toast(`「${RECIPE[id].name}」換下了「${RECIPE[old].name}」`, 'good');
    }
    Menu164.refresh();
  },
};
UI.onAct(['menu164', 'menu164add', 'menu164swap'], function (a, ds, el, next) {
  if (a === 'menu164') { Menu164.swap = null; return Menu164.open(); }
  if (a === 'menu164add') return Menu164.add(ds.id);
  if (a === 'menu164swap') return Menu164.swapAt(+ds.i);
  return next();
}, 'ui-06.js');
if (typeof window !== 'undefined') window.Menu164 = Menu164;

// ===== [v166rest] 白天挑人的視窗（採集、冒險隊）加「只看休息的」篩選 =====
// 用途：作者 2026-12-20「指派隊伍／採集／冒險隊時，可以篩選只看休息的」。
//  ・v217（作者 2026-12-27）：晚上沒有人在排工作，夜探挑人的視窗拿掉這顆，換成「幫我挑」（mate217）
//  ・休息＝夥計頁排在「休息」（job 'rest'）的人。已經選進隊伍的人一律留著，不會被篩掉
//  ・兩個視窗共用一個開關（Rest166.on），按一下重畫目前這個視窗（Rest166.redo）
const Rest166 = {
  on: false, redo: null,
  isRest(id) { const c = G.companions[id]; return !!c && (!c.job || c.job === 'rest'); },
  // keep：已經選進去的人；redo：按下開關後怎麼重畫這個視窗
  ids(ids, keep, redo) {
    Rest166.redo = redo || null;
    return Rest166.on ? ids.filter((id) => Rest166.isRest(id) || (keep || []).includes(id)) : ids;
  },
  chip(all, more) {   // more：接在後面的按鈕（冒險隊的「幫我挑」）
    const n = all.filter(Rest166.isRest).length;
    return `<div class="rest166">${more || ''}<button class="fchip ${Rest166.on ? 'on' : ''}" data-act="rest166">只看休息的 <small>${n}</small></button></div>`;
  },
};
UI.onAct('rest166', function () {
  Rest166.on = !Rest166.on;
  if (Rest166.redo) Rest166.redo();
}, 'ui-06.js');
if (typeof window !== 'undefined') window.Rest166 = Rest166;

// ===== [v172keys] 不是按鈕、但可以點的區塊，鍵盤也選得到 =====
// 用途：2026-12-21 品質審查。菜譜卡、傳聞、今日菜單的格子、藥品格這類是 <div data-act>／<li data-act>，
//   原本 Tab 鍵跳不到、也不能用 Enter 按。這裡幫它們補上 tabindex 和 role，並讓 Enter／空白鍵等於點一下。
// - 對話框本身（.dlg-box）和等待提示不補，它們原本就用空白鍵往下走
const Keys172 = {
  SEL: 'div[data-act]:not([tabindex]):not(.dlg-box):not(.st140-wait), li[data-act]:not([tabindex])',
  mark(root) {
    for (const el of (root || document).querySelectorAll(Keys172.SEL)) { el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); }
  },
  key(e) {
    if (e.code !== 'Enter' && e.code !== 'Space') return;
    const el = document.activeElement;
    if (!el || !el.matches || !el.matches('div[data-act][role="button"], li[data-act][role="button"]')) return;
    if (UI.dlg && !UI.dlg.choices) return;   // 對話進行中，空白鍵留給對話
    e.preventDefault(); el.click();
  },
};
if (typeof window !== 'undefined') window.Keys172 = Keys172;
Boot.onLoad(function () {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
  Keys172.mark();
  let wait = 0;
  new MutationObserver(function () { if (wait) return; wait = setTimeout(function () { wait = 0; Keys172.mark(); }, 120); }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('keydown', Keys172.key);
});

// ===== [v183ui] 夥計頭像列：點誰就捲到誰的卡片（Jump183） =====
// 用途：2026-12-22 介面檢視。夥計一多，手機上「夥計詳細」和夜晚的夥計卡要捲十幾個畫面才找得到人。
// - 頭像列放在夥計頁「夥計詳細」的下面、夜晚頁「夜間探索」的下面；不到四個人不顯示
// - 夜裡順便標出來：✦ 有話要說、✓ 今晚聊過了；睡著和不在的人變淡
// - 捲過去以後卡片閃一下（跟點畫面上的人 Inn42.jump 用同一個效果 hl42）
const Jump183 = {
  html(night) {
    const ids = State.joined(); if (ids.length < 4) return '';
    return `<div class="jump183" role="group" aria-label="夥計">${ids.map((id) => {
      const nm = U.esc(State.name(id)); let cls = '', mk = '', tip = nm;
      if (night && id !== 'player') {
        if (!State.available(id)) { cls = 'dim'; tip = `${nm}（不在客棧）`; }
        else if (G.chattedToday && G.chattedToday[id]) { mk = '<i class="ok">✓</i>'; tip = `${nm}（聊過了）`; }
        else if (typeof Life !== 'undefined' && Life.asleep(id)) { cls = 'dim'; tip = `${nm}（睡了）`; }
        else if (Inn42.mark(id)) { mk = `<i>${Mark42.star('lite')}</i>`; tip = `${nm}（有話想說）`; }
      }
      return `<button type="button" class="${cls}" data-act="jump183" data-id="${id}" title="${tip}" aria-label="${tip}"><img class="pt" src="${portraitURL(LOOKS[id], 3)}" alt="">${mk}</button>`;
    }).join('')}</div>`;
  },
  go(id) {
    const b = document.querySelector(`#panel .clist .ccard [data-id="${id}"]`), card = b && b.closest('.ccard'); if (!card) return;
    card.scrollIntoView({ block: 'start' });
    card.classList.remove('hl42'); void card.offsetWidth; card.classList.add('hl42');
    clearTimeout(Jump183.t); Jump183.t = setTimeout(() => card.classList.remove('hl42'), 1800);
  },
};
UI.onAct('jump183', function (a, ds) { Jump183.go(ds.id); }, 'ui-06.js');
if (typeof window !== 'undefined') window.Jump183 = Jump183;

// ===== [v190fit] 劇情的大畫面和平常的兩欄之間，平順地切換 =====
// 用途：2026-12-22 作者：「從劇情大小切換到經營大小時，會有點閃的感覺，希望切換可以更自然順暢」
//  ・面板空著（開場、早上演劇情）就在 #main 掛 story190，版面寫在 extra.css 的 [v187story]
//  ・換版面的時候，遊戲畫面從原本的位置和大小慢慢移到新的（只動 transform，畫布不重畫），面板和下面的紀錄淡入
//  ・同一段程式裡清空又馬上畫回來的不算換（MutationObserver 等那段程式跑完才看），所以沒有劇情的早上不會忽大忽小
//  ・系統開了「減少動態效果」就直接換，不演
//  ・2026-12-23 作者：「早上的劇情變大視窗，然後只有一個解完支線的提示就縮小了」：真的有劇情要演（Fit190.scene）才清面板、放大；
//    只有通知的早上由 main.js 的 Game.beginDay 先把準備頁畫好。從標題畫面進遊戲時直接換（sync(true)），不演縮放
const Fit190 = {
  ms: 420,        // 畫面移動、縮放的時間
  fade: 300,      // 面板淡入的時間
  wait: 140,      // 面板晚一點才淡入，等畫面讓出位置
  L: [],          // 正在演的
  // 這一段算不算劇情：有人開口（旁白、少掌櫃不算），或扣掉通知以後還有兩句以上。
  //   通知是【支線・……】……✓、（少掌櫃心裡想的下一步）、獲得……、學會了……這種句子
  NOTE: /^(【|（|獲得|得到|學會了)/,
  scene(L) {
    if (!Array.isArray(L)) return false;
    if (L.some((l) => l && l[0] !== 'narr' && l[0] !== 'player')) return true;
    return L.filter((l) => l && !Fit190.NOTE.test(String(l[1]))).length >= 2;
  },
  // v217（2026-12-27 介面評測）：打烊後、夜探回來才演的劇情，右邊還停在營業的速度鈕、探索的按鈕，畫面又小；
  //   演之前先把舊面板清掉，跟早上的劇情一樣放大。演完由 Game.toNight 畫夜晚的面板，就縮回來。key 是 Seen197 的編號：等一下會自動跳過的不清
  eve(lines, key) { if (Fit190.scene(lines) && !(key && Seen197.skip(lines, key))) document.getElementById('panel').innerHTML = ''; },
  // now：不演縮放，直接換
  sync(now) {
    const main = document.getElementById('main'), p = document.getElementById('panel'), sw = document.getElementById('stage-wrap');
    if (!main || !p || !sw) return;
    const on = !p.firstChild;
    if (main.classList.contains('story190') === on) return;
    if (!on) p.style.display = 'none';       // 面板剛有東西，會把大畫面往左擠：先藏起來，量到的才是剛剛看到的位置
    const a = sw.getBoundingClientRect();   // 現在看到的位置（上一次還沒演完，就從演到一半的地方接下去）
    p.style.display = '';
    Fit190.stop();
    main.classList.toggle('story190', on);
    if (now === true || !sw.animate || !a.width || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const b = sw.getBoundingClientRect();
    if (b.width && (Math.abs(a.width - b.width) > 2 || Math.abs(a.left - b.left) > 2)) {
      sw.classList.add('mv190');
      const an = sw.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width})` }, { transform: 'none' }], { duration: Fit190.ms, easing: 'cubic-bezier(.4, 0, .2, 1)' });
      an.onfinish = () => sw.classList.remove('mv190');
      Fit190.L.push(an);
    }
    if (!on) for (const id of ['panel', 'feed', 'rooms-strip']) {
      const e = document.getElementById(id); if (!e || sw.contains(e)) continue;   // 手機上紀錄疊在遊戲畫面裡，跟著畫面走
      Fit190.L.push(e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: Fit190.fade, delay: Fit190.wait, easing: 'ease-out', fill: 'backwards' }));
    }
  },
  stop() {
    for (const an of Fit190.L) an.cancel();
    Fit190.L = [];
    document.getElementById('stage-wrap').classList.remove('mv190');
  },
};
if (typeof window !== 'undefined') window.Fit190 = Fit190;
if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') {
  const p = document.getElementById('panel');
  if (p) { Fit190.sync(); new MutationObserver(Fit190.sync).observe(p, { childList: true }); }
}

// ===== [v199shipstage] 謝夫主人的船（story-11 的 v199ship）兩場的走位 =====
Play140.S.push(
  { tag: 'ship199', scene: 'f1', min: 1290, auto: false, gx: true,
    start: [['put', 'player', { x: 78, y: 154 }], ['face', 'player', 'L'], ['put', 'p:g1lamp', { x: 22, y: 166 }], ['put', 'haire', { x: 36, y: 162 }], ['face', 'haire', 'L'], ['item', 'haire', 'jar', 3], ['put', 'xiefu', { x: 150, y: 152 }]],
    cue: [
      [/它走到門口，在海若的燈旁邊站定/, [['go', 'xiefu', { x: 56, y: 150 }, { face: 'L' }]], 'with'],
      [/有沒有見過一艘船/, [['bow', 'xiefu']]],
      [/你說哪一艘/, [['face', 'haire', 'R'], ['emote', 'haire', '?', 1.4]]],
      [/船頭，刻了一個齒輪/, [['item', 'xiefu', 'token', 2.4]]],
      [/坐的就是那一艘/, [['droop', 'xiefu', 1.8]]],
      [/把添油的壺放下來/, [['item', 'haire', 'jar', 1.2], ['emote', 'haire', '…', 2.4]], 'with'],
      [/沒有刻齒輪的/, [['headshake', 'haire']]],
      [/沒有留下東西/, [['droop', 'xiefu', 2]]],
      [/卡進珊瑚裡/, [['headshake', 'haire']]],
      [/我還沒去看過/, [['face', 'haire', 'L']]],
      [/我回去找找看/, [['face', 'haire', 'R'], ['nod', 'haire']]],
      [/妳一個人去行嗎/, [['emote', 'player', '汗', 1.6]]],
      [/那裡我很熟/, [['nod', 'haire']]],
      [/謝夫需要準備什麼/, [['bow', 'xiefu']]],
      [/海底很冷/, [['droop', 'haire', 1.4]]],
      [/每天晚上都會有粥/, [['nod', 'xiefu'], ['glow', 'xiefu', '#ffa850', 1.6]]],
    ] },
  { tag: 'ship199b', scene: 'f1', min: 1320, auto: false, gx: true,
    start: [['put', 'player', { x: 78, y: 154 }], ['face', 'player', 'R'], ['hide', 'haire'], ['put', 'xiefu', { x: 284, y: 150 }], ['face', 'xiefu', 'R']],
    cue: [
      [/海若推開門走了進來/, [['seq', ['in', 'haire', { x: 118, y: 150 }], ['item', 'haire', 'bundle', 4]], ['face', 'player', 'L']], 'with'],
      [/那片珊瑚找到了/, [['face', 'player', 'R'], ['go', 'xiefu', { x: 146, y: 150 }, { face: 'L' }]]],
      [/這個卡在珊瑚中間/, [['item', 'haire', 'bundle', 3]]],
      [/布包裡是一只粗陶碗/, [['item', 'haire', 'bowl', 4]]],
      [/分析中/, [['glow', 'xiefu', '#ffa850', 1.6]]],
      [/這是主人的碗/, [['give', 'haire', 'xiefu', 'bowl']]],
      [/主人說，還能裝飯/, [['item', 'xiefu', 'bowl', 3]]],
      [/名冊我也從頭翻了一遍/, [['item', 'haire', 'book', 2.4]]],
      [/^……對不起/, [['droop', 'haire', 2.4]]],
      [/不需要道歉/, [['headshake', 'xiefu']]],
      [/謝夫在門口站了三天|謝夫在門口，站了三天/, [['droop', 'xiefu', 2]]],
      [/現在，可以寫完了/, [['glow', 'xiefu', '#ffa850', 2]]],
      [/把那只碗洗了三遍/, [['seq', ['go', 'xiefu', { x: 284, y: 150 }, { face: 'R' }], ['item', 'xiefu', 'bowl', 1.8], ['wait', 1.4], ['go', 'xiefu', { x: 146, y: 150 }, { face: 'L' }]]], 'with'],
      [/不另外收著/, [['emote', 'player', '?', 1.4]]],
      [/誰就用這一只/, [['nod', 'xiefu']]],
      [/最晚回來的是誰/, [['emote', 'haire', '?', 1.6]]],
      [/一起轉過頭/, [['face', 'player', 'R'], ['face', 'xiefu', 'L'], ['emote', 'haire', '…', 2]], 'with'],
      [/粥，還是熱的/, [['give', 'xiefu', 'haire', 'bowl']]],
    ] },
);

// ===== [v203ui] 使用上的修正：營業可以暫停、只用鍵盤也走得完、就寢前先問、結局畫廊分頁 =====
// 用途：2026-12-24 介面精查。直接改在原本那段程式裡的，做法有變的標了 v203（只換字、換按鈕順序的沒有標）；這裡放新的部分
//  ・營業（Hold203）：設定、存檔、夥計在忙什麼……這些視窗開著的時候時間停住，免得事件跳出來把正在看的視窗蓋掉；速度那一列多一顆「暫停」
//  ・鍵盤（Keys203）：習得招式、學會新菜那種大卡片可以用 Enter、空白鍵、Esc 關；只有一顆按鈕的通知視窗，Enter 就是按那一顆；
//    用鍵盤按完、面板重畫以後，焦點還給同一顆按鈕，不會每次都從頭 Tab 起
//  ・就寢（Sleep203）：今晚什麼都還沒做就按「就寢」，先問一次；昨晚也是直接睡的就不再問
//  ・開門前（Open203）：剩下的食材連一桌一份都不夠，先說一聲；沒辦法好好開門的時候，紅色放在「補食材」「自動安排夥計」「今日公休」上（ui-03 的 v43ui）
//  ・滑鼠按到一半，按鈕剛好被重畫換掉（營業、戰鬥的畫面一直在更新），原本這一下會不見，現在會補按
//  ・按了沒有反應的灰色按鈕（夜晚的閒聊、請吃飯、交談、出門……）改用 UI.why，按下去會說原因
//  ・視窗（Keep203）：在裡面換裝備、升技能、加進菜單，視窗會整個重畫，留在原本捲到的位置，不要跳回最上面
//  ・手機：換分頁、進祕境、遇到敵人時，最上面的內容不會被固定住的遊戲畫面蓋住（ui-02 的 Mob42.tabTop、panelTop）
const Hold203 = {
  paused: false,   // 按了「暫停」；換一個階段就還原（main.js 的 loop）
  on() {
    if (Hold203.paused || Fanfare.cur) return true;
    const m = document.getElementById('modal');
    return !!(m && m.classList.contains('show'));
  },
};
UI.onAct('hold203', function () { Hold203.paused = !Hold203.paused; UI.renderBusiness(); }, 'v203ui');
// 換速度就不暫停了；選過的速度跟著存檔走（sim.js 的 init），「快轉」只管當天，不記（設定裡可以改成每天自動，Set43.fast）
UI.onAct('speed', function (a, ds, el, next) { Hold203.paused = false; if (+ds.v <= 4) G.spd203 = +ds.v; return next(); }, 'v203ui');

const Keys203 = {
  kbd: false,      // 最後一次是用鍵盤按的
  last: ['', ''],  // 最後用鍵盤按的是哪一顆（視窗裡的不算）
  // 一顆按鈕的記號：動作名稱加上它帶的資料。loose：不看動作名稱（「放進鍋子」按完會變成「拿出來」），多看是哪一種按鈕
  sig(el, loose) {
    const b = el && el.closest ? el.closest('[data-act]') : null; if (!b) return '';
    const d = Object.keys(b.dataset).filter((k) => k !== 'tip' && k !== 'why' && !(loose && k === 'act')).sort().map((k) => k + '=' + b.dataset[k]).join('&');
    return loose ? `${b.tagName}.${b.classList[0] || ''}&${d}` : d;
  },
  // 記號一樣、又是同一種按鈕的最先（選好的夥伴會同時出現在隊伍格子和名單裡，焦點要留在名單上）
  find(sig, loose, root) {
    const L = [...(root || document).querySelectorAll('[data-act]')].filter((x) => x.getClientRects().length && !x.disabled);
    const a = sig ? L.filter((x) => Keys203.sig(x) === sig) : [], b = loose ? L.filter((x) => Keys203.sig(x, true) === loose) : [];
    return a.find((x) => b.includes(x)) || a[0] || b[0] || null;
  },
  focus(sig, loose, root) {
    const b = Keys203.find(sig, loose, root);
    if (b) b.focus({ preventScroll: true });
    return !!b;
  },
  // 用鍵盤按完：焦點掉了（面板、視窗重畫過），就還給同一顆；那一顆不見了就停在這一頁的開頭
  back(sig, loose, inModal) {
    const ae = document.activeElement, m = document.getElementById('modal'), open = m.classList.contains('show');
    if (UI.dlg || (ae && ae !== document.body && ae.isConnected && !(open && inModal && ae.classList.contains('modal-box')))) return;
    if (Keys203.focus(sig, loose, open ? m : document) || open) return;
    const c = document.getElementById('tab-body') || document.querySelector('#panel .night-panel');
    if (c) { c.tabIndex = -1; c.focus({ preventScroll: true }); }
  },
  // 只有一顆按鈕的通知視窗：Enter、空白鍵就是按那一顆（視窗裡還有別的東西可以按的不算，免得按錯）
  one(e) {
    const m = document.getElementById('modal'), ae = document.activeElement;
    if (!m || !m.classList.contains('show') || UI.dlg) return false;
    if (ae && ae !== document.body && !ae.classList.contains('modal-box')) return false;
    const L = [...m.querySelectorAll('.modal-btns button')].filter((b) => !b.disabled);
    if (L.length !== 1 || m.querySelector('.modal-body :is(button, [data-act], input, select, textarea, summary)')) return false;
    e.preventDefault();
    if (!e.repeat && Date.now() - (UI.modalAt || 0) > 450) L[0].click();   // 剛跳出來的那一下不算，免得一路按 Enter 看劇情時順手按掉
    return true;
  },
};
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('pointerdown', () => { Keys203.kbd = false; }, true);
  let held = false, end = 0;   // held：這一次按住 Enter 是在看對話的時候按下去的；end：對話什麼時候結束的
  window.addEventListener('keyup', () => { held = false; }, true);
  window.addEventListener('keydown', (e) => {
    if (UI.dlg) setTimeout(() => {   // 用鍵盤看完一段對話，焦點回到剛才按的那一顆（閒聊、交談、留在此地探索……）
      if (UI.dlg || !Keys203.kbd) return;
      end = Date.now(); try { Keys203.back(Keys203.last[0], Keys203.last[1], false); } catch (err) { Dbg.err(err, 'v203ui 對話後的焦點'); }
    }, 60);
    if (!/^(Enter|NumpadEnter|Space|Escape)$/.test(e.code)) return;
    Keys203.kbd = true;
    if (UI.dlg) held = true;
    else if (e.code !== 'Escape' && ((held && e.repeat) || Date.now() - end < 450)) { e.preventDefault(); e.stopImmediatePropagation(); return; }   // 一路按 Enter 看劇情，最後多按的那一下不要按到按鈕
    if (!Fanfare.cur || !document.querySelector('#fanfare.show')) return;
    e.preventDefault(); e.stopImmediatePropagation();   // 大卡片開著，後面的按鈕不要跟著被按到
    if (!e.repeat) Fanfare.close();
  }, true);
  // 滑鼠按下去到放開之間，按鈕剛好被重畫換掉（營業中的頂端列、戰鬥中的面板每隔一下就重畫）：瀏覽器不會送出點擊，這裡補按
  const DOWN = { el: null, sig: '', got: false };
  const btn = (t) => (t && t.closest ? t.closest('[data-act], button') : null);
  window.addEventListener('mousedown', (e) => { DOWN.el = e.button ? null : btn(e.target); DOWN.sig = Keys203.sig(DOWN.el); }, true);
  window.addEventListener('mouseup', (e) => {
    const b = DOWN.el, s = DOWN.sig; DOWN.el = null; DOWN.got = UI.tapCut = false;
    const n = b && !e.button ? btn(document.elementFromPoint(e.clientX, e.clientY)) : null;
    if (!n || !(n === b || (s && Keys203.sig(n) === s))) return;
    setTimeout(() => { if (!DOWN.got && !UI.tapCut && n.isConnected && !n.disabled) n.click(); }, 0);   // UI.tapCut：連按兩下的第二下被擋掉了（ui.js 的 UI.tap），不是畫面吃掉的，不要補按
  }, true);
  window.addEventListener('click', (e) => { if (btn(e.target)) DOWN.got = true; }, true);
  window.addEventListener('click', (e) => {
    const b = Keys203.kbd && e.target && e.target.closest ? e.target.closest('[data-act]') : null; if (!b) return;
    const a = Keys203.sig(b), l = Keys203.sig(b, true), inModal = !!b.closest('#modal');
    if (!inModal) Keys203.last = [a, l];
    setTimeout(() => { try { Keys203.back(a, l, inModal); } catch (err) { Dbg.err(err, 'v203ui 焦點'); } }, 0);
  }, true);
}

// 視窗重畫以後放回原本捲到的位置（ui.js 的 modal、closeModal 呼叫）
const Keep203 = {
  at: {},      // 這一串視窗各自捲到哪裡；按到視窗外面就清掉
  hit: null,   // 最後一次按的是哪個視窗、按的是不是分頁或下面那排按鈕
  // 視窗的記號：標題的字。數字不算（「4/5 格」按完會變），符號也不算（畫好以後會換成圖示）
  name(m) {
    const h = m.querySelector('h2, h3');
    return h ? String(h.textContent).replace(/[^\p{L}]/gu, '') : '';
  },
  save(m) {
    const b = m.querySelector('.modal-body'), k = b && Keep203.name(m);
    if (k) Keep203.at[k] = b.scrollTop;
  },
  // 在這個視窗裡面按的，或是從它開出去的視窗回來，才放回去；換分頁、按下面的「下一步」都從頭看
  put(m) {
    const h = Keep203.hit; if (!h || Date.now() - h.t > 1000) return;
    const b = m.querySelector('.modal-body'), k = b && Keep203.name(m), y = k && Keep203.at[k];
    if (y && !(h.top && h.k === k)) b.scrollTop = y;
  },
};
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('click', (e) => {
  const m = document.getElementById('modal');
  if (!m || !m.contains(e.target)) { Keep203.at = {}; Keep203.hit = null; return; }
  const b = e.target.closest('[data-act]');
  Keep203.hit = { t: Date.now(), k: Keep203.name(m), top: !b || !b.closest('.modal-body') || /tab|gal203/i.test(b.dataset.act) };
}, true);

const Sleep203 = {
  // 今晚什麼都還沒做：行動點一個都沒用、沒出門
  idle() { return !G.outedTonight && !(G.nightMin > 0) && G.nightAP >= (State.apMax ? State.apMax() : NIGHT_AP); },
  ask() {
    if (!Sleep203.idle()) { G.lazy203 = false; return Game.sleep(); }
    if (G.lazy203) return Game.sleep();
    UI.confirm('今晚還沒找人說話，也還沒出門。真要直接睡到明天早上嗎？', () => { G.lazy203 = true; Game.sleep(); }, '就寢');
  },
};

// 開門前的檢查：材料夠不夠、有沒有人能顧店（main.js 的 openBusiness 寫提醒，ui-03 的 v43ui 附上補救的按鈕）
const Open203 = {
  // 整張菜單一共還出得了幾份：共用的材料只算一次，數到 cap 就停
  left(cap) {
    const s = {};
    for (const k in G.stock) s[k] = State.free(k);   // v228：留給晚上的不算
    let n = 0, more = true;
    while (more && n < cap) {
      more = false;
      for (const id of G.menu) {
        const ing = RECIPE[id].ing;
        if (n >= cap || !Object.keys(ing).every(k => (s[k] || 0) >= ing[k])) continue;
        for (const k in ing) s[k] -= ing[k];
        n++; more = true;
      }
    }
    return n;
  },
  // 自動安排派得動幾個人（太累的不算）
  staff() { return Ops.autoPool(State.joined().filter(id => State.available(id))).length; },
  // 連一桌一份都不夠才提醒：[還剩幾份, 今天大概幾桌]。全部沒材料有另一句；按過「補食材」以後不再提
  short() {
    if (this.day === G.day) return null;
    const t = State.estimateParties(), n = this.left(t);
    return n && n < t ? [n, t] : null;
  },
};

UI.onAct('gal203', function (a, ds) { Endings.tab203 = ds.v === 'ac' ? 'ac' : 'end'; Endings.open(); }, 'v203ui');
UI.onAct('s43howto', function () { UI.showHowTo(() => Set43.open()); }, 'v203ui');
// 外出頁、夥計頁的「取消」：今天剛派去採集的人，開門以前可以叫回來（state.js 的 recallExpedition）
UI.onAct('recallExp', function (a, ds) {
  const ok = State.recallExpedition(ds.who);
  if (ok) Gather217.note(ds.who, null);   // v217：叫回來就不再記著要派這個人去
  UI.toast(ok ? `${State.name(ds.who)}不去了，留在店裡` : `${State.name(ds.who)}已經走遠了，叫不回來`, ok ? 'good' : 'bad');
  UI.renderTabBody(); Game.refreshIdle(); UI.renderFeedPrep(); Ops.refresh();
}, 'v203ui');
if (typeof window !== 'undefined') Object.assign(window, { Hold203, Keys203, Keep203, Sleep203, Open203 });

// ===== [v212lose] 同一位首領輸超過五次：提醒弱點，請玩家看看技能要不要調整（Lose212） =====
// 用途：2026-12-26 作者決定（decisions.md 第 169 條）。原本輸再多次，畫面上也不會多說什麼，玩家只能一直用同一套去撞
//   ・這一輪輸給同一位首領第六次的時候跳一次，之後每多輸五次再跳一次（11、16……）。小怪、異種、比武不算
//   ・內容：怕什麼屬性、什麼屬性打不太動（照這一輪真正的抗性，EL56.res）；一句戰法的方向（WAY）；出戰的人現在帶的技能和等級
//   ・不點名夥伴，不寫數字。WAY 的方向用全戰鬥模擬器四種戰法各打一次比出來的，首領重調以後要再對一次
//     （docs/全戰鬥模擬器-2026-12-17/敵人倍率-2026-12-26/ 的 tacrun.js 和 waychk.js；2026-12-26 倍率寫進去以後對過，「堅守」加強以後又對一次）
//   ・按「回客棧調整技能」：照平常的戰敗流程回去，夜裡沒有別的事在演的時候，打開出戰的人的技能（可以直接升級）
//   ・次數記在 G.lose212（{ 首領: 次數 }，新的一輪從零開始）。重新挑戰會把 G 換回開打前，所以 Retry134 的那份複本也一起記
const LOSE212 = 5;
const Lose212 = {
  // 陣列：第一輪、第二輪……各一句，後面沒寫的照最後一句。輪數照 State.tier()（司歲倒下以前都算第三輪），跟首領的強度一致
  WAY: {
    lavagolem: [
      '牠的甲殼很硬，不先打碎，怎麼打都不太痛。可以考慮「破招」。',
      '火漿會濺到打牠的人，打得太急，自己也傷得重。可以考慮「堅守」。',
      '牠身上的熱氣一直在燒人，拖得越久越吃虧。可以考慮「猛攻」。',
    ],
    zombieking: [
      '牠會一直把傷養回來，打得太慢就白打了。可以考慮「猛攻」。',
      '屍毒會越積越多，拖得越久越撐不住。可以考慮「猛攻」。',
      '牠的銅皮很硬，傷又好得快，慢慢磨是磨不倒的。可以考慮「猛攻」。',
    ],
    blackfox: [
      '牠蓄力之後那一下會迷住人，別讓牠順順地打出來。可以考慮「破招」。',
      '牠蓄力之後那一下會迷住人，別讓牠順順地打出來。可以考慮「破招」。',
      '牠現在下手比以前狠，拖得越久越吃虧。可以考慮「猛攻」。',
      '牠蓄力之後那一下會迷住人，別讓牠順順地打出來。可以考慮「破招」。',
    ],
    skywolf: '牠出手很快，只顧著打，人很快就倒了。可以考慮「堅守」。',
    swordsoul: [
      '它的劍意會把傷害震回來，打得太急，自己先倒下。可以考慮「堅守」。',
      '打它的時候自己也會受傷，拖得越久傷得越重。可以考慮「猛攻」。',
      '它的劍意會把傷害震回來，打得太急，自己先倒下。可以考慮「堅守」。',
      '它的劍意會把傷害震回來，打得太急，自己先倒下。可以考慮「破招」。',
    ],
    xiadragon: [
      '牠護身的方式一直在變，急著打只是白費力氣。可以考慮「堅守」。',
      '牠護身的方式一直在變，要找準牠露出破綻的時候。可以考慮「破招」。',
      '牠護身的方式一直在變，拖得越久越難對付。可以考慮「猛攻」。',
      '牠護身的方式一直在變，要找準牠露出破綻的時候。可以考慮「破招」。',
    ],
    yandemon: '它的招式又快又重，只顧著打，很快就撐不住了。可以考慮「堅守」。',
    colossus: '它的銅甲很厚，修好了還會再裝回去，要先想辦法打破。可以考慮「破招」。',
    guiao: '漩渦會越轉越急，牠拖得越久力氣越大。可以考慮「猛攻」。',
    halberdsoul: '它越打越兇，拖得越久越難收拾。可以考慮「猛攻」。',
    qianhui: [
      '它會讓時間倒流，傷也跟著不見了，慢慢磨是磨不完的。可以考慮「猛攻」。',
      '它會讓時間倒流，傷也跟著不見了，慢慢磨是磨不完的。可以考慮「猛攻」。',
      '它會讓時間倒流，傷也跟著不見了，慢慢磨是磨不完的。可以考慮「猛攻」。',
      '它蓄力之後那一下很重，只顧著打會撐不到最後。可以考慮「均衡」。',
    ],
    emberwyrm: [
      '牠身上的熔甲很硬，不先打碎，怎麼打都不太痛。可以考慮「破招」。',
      '牠身上的熔甲很硬，不先打碎，怎麼打都不太痛。可以考慮「破招」。',
      '牠身上的熔甲很硬，不先打碎，怎麼打都不太痛。可以考慮「破招」。',
      '牠蓄力之後那一下很重，只顧著打會撐不到最後。可以考慮「堅守」。',
    ],
    ferrylord: '亡魂會一直被吸過去養傷，打得太慢就白打了。可以考慮「猛攻」。',
    frostfox: [
      '冰樹碎了還會再長，慢慢砍是砍不完的。可以考慮「猛攻」。',
      '冰樹碎了還會再長，慢慢砍是砍不完的。可以考慮「猛攻」。',
      '冰樹碎了還會再長，慢慢砍是砍不完的。可以考慮「猛攻」。',
      '冰樹老是擋在前面，要趁露出破綻的時候動手。可以考慮「破招」。',
    ],
    tianshu: '它身上的齒輪越多越厲害，要先把齒輪打下來。可以考慮「破招」。',
    meteorhound: [
      '流星雨會打到每一個人，拖得越久，大家傷得越重。可以考慮「猛攻」。',
      '流星雨會打到每一個人，拖得越久，大家傷得越重。可以考慮「猛攻」。',
      '流星雨會打到每一個人，拖得越久，大家傷得越重。可以考慮「猛攻」。',
      '流星雨會打到每一個人，只顧著打牠，大家會先撐不住。可以考慮「堅守」。',
    ],
    skyblade: [
      '它會把傷害震回來，拖得越久，自己傷得越重。可以考慮「猛攻」。',
      '它會把傷害震回來，拖得越久，自己傷得越重。可以考慮「猛攻」。',
      '它會把傷害震回來，拖得越久，自己傷得越重。可以考慮「猛攻」。',
      '它會把傷害震回來，打得太急，自己先倒下。可以考慮「堅守」。',
    ],
    luanbird: '牠快倒下的時候還會再站起來一次，力氣要一口氣用上去。可以考慮「猛攻」。',
    wargeneral: '戰鼓會越敲越響，它拖得越久越強。可以考慮「猛攻」。',
    deepwhale: '潮壓會越來越重，拖得越久，大家越撐不住。可以考慮「猛攻」。',
    wuxiang: '它會把打得最重的那一下還回來，打得太急，自己先倒下。可以考慮「均衡」。',
    bellsoul: '牠的鼓會越敲越響，出手也越來越重。可以考慮「猛攻」。',
    shazuo: '它會把你們打的傷害記下來，再一次還給大家，打得太急會吃大虧。可以考慮「均衡」。',
    shaci: '刀劍常常停在半空中，打不到它，要找準時間鬆開的時候。可以考慮「破招」。',
    shalai: '它身上的砂會越積越厚，拖得越久越打不動。可以考慮「猛攻」。',
    sisui: '沙漏每翻一次，那邊的力氣就更大一些，拖不得。可以考慮「猛攻」。',
    shisuilong: '牠會一直吞日子，出手也越來越重，拖不得。可以考慮「猛攻」。',
  },
  add(r, b) {
    if (!r || !b || !b.boss || r.arena || r.rp66 || !G) return 0;
    const m = G.lose212 = G.lose212 || {};
    m[b.id] = (m[b.id] ?? 0) + 1;
    const s = Retry134.snap;
    if (s && s.r === r) { const g = JSON.parse(s.g); g.lose212 = m; s.g = JSON.stringify(g); }
    return m[b.id];
  },
  due(n) { return n > LOSE212 && (n - LOSE212 - 1) % 5 === 0; },
  way(id) {
    const w = Lose212.WAY[id];
    return Array.isArray(w) ? w[Math.min(w.length, State.tier()) - 1] : w || '';
  },
  row(k, v) { return v ? `<div class="p33-row"><span class="p33-k">${k}</span><span class="p33-v">${v}</span></div>` : ''; },
  // 一個人帶的技能：圖示、名字、等級，會傷人的招式加上屬性
  skills(id) {
    return Skills.list(id).filter(Boolean).map((s) => {
      const el = EL56.skillEl(s), ok = Skills.ok(id, s);
      return `<span style="display:inline-flex;align-items:center;gap:4px;margin:0 10px 2px 0">${SKI47.img(s, id, 18)} ${U.esc(s.name)} ${el && el !== 'wu' ? EL56UI.chip(el) : ''}${ok ? Soul.badge(id, s) : '<small>還沒學會</small>'}</span>`;
    }).join('');
  },
  html(r, b) {
    const R = EL56.res(b.id), L = { up: [], dn: [], zero: [] };
    for (const k of EL56.KEYS) { const t = EL56UI.kind(b.id, k, R); if (t) L[t].push(EL56UI.chip(k)); }
    const T = TACTICS[G.tactic] || TACTICS.balanced;
    return `<h2>又輸給${U.esc(b.name)}了</h2>
      <p>已經輸了 ${G.lose212[b.id]} 次。再去之前，先想想對手的弱點，也看看大家的技能要不要重新調整。</p>
      <div class="p33-rows">
        ${Lose212.row('比較怕', L.up.join('') || '沒有特別怕的屬性')}
        ${Lose212.row('打不太動', L.dn.concat(L.zero).join(''))}
        ${Lose212.row('打法', U.esc(Lose212.way(b.id)))}
        ${Lose212.row('用的戰法', T.name)}
      </div>
      <h3>出戰的人帶的技能</h3>
      <div class="p33-rows">${r.party.map((id) => Lose212.row(`${U.esc(State.name(id))}<small>Lv ${State.lv(id)}</small>`, Lose212.skills(id))).join('')}</div>`;
  },
  show(r, b, next) {
    const ids = r.party.slice();
    UI.modal(Lose212.html(r, b), [
      { text: '先看戰鬥結果', fn: next },
      { text: '回客棧調整技能', cls: 'primary', fn: () => { Lose212.wait(ids); Fall42.finish(); } },
    ], { noClose: true, wide: true, cls: 'lose212-box' });
  },
  // 回到客棧的夜裡，等劇情、通知都結束再打開技能
  timer: 0,
  wait(ids) {
    clearInterval(Lose212.timer);
    const day = G.day, t0 = Date.now();
    Lose212.timer = setInterval(() => {
      if (!G || G.day !== day || Date.now() - t0 > 900000) return clearInterval(Lose212.timer);
      if (Game.phase !== 'night' || Explore.run || UI.telling() || UI.dlg || Skip143.on || Fanfare.cur || Fanfare.q.length || document.querySelector('#modal.show, #overlay.show')) return;
      clearInterval(Lose212.timer);
      Lose212.team(ids);
    }, 300);
  },
  team(ids) {
    Lose212.ids = ids;
    UI.modal(`<h2>大家的技能</h2><p>魄 ${Soul.n()} 個，銀兩 ${G.money.toLocaleString()} 文。</p>
      ${ids.filter((id) => G.companions[id]).map((id) => `<h3>${U.esc(State.name(id))} <small>Lv ${State.lv(id)}</small></h3>${Skills.html(id)}`).join('')}`,
    [{ text: '關閉', cls: 'primary' }], { wide: true, cls: 'lose212-team' });
  },
};
// soul.js 的 skUp 也是載入完成後才登記、不往下傳，所以這裡要比它晚登記
if (typeof window !== 'undefined') Boot.onLoad(() => UI.onAct(['skUp', 'pskills'], function (a, ds, el, next) {
  if (!el || !el.closest || !el.closest('.lose212-team')) return next();
  if (a === 'pskills') {
    UI._pskBack = Object.assign(() => Lose212.team(Lose212.ids), { label: '回到大家的技能' });
    return UI.playerSkills();
  }
  const out = next();
  Lose212.team(Lose212.ids);
  return out;
}, 'v212lose'));
if (typeof window !== 'undefined') window.Lose212 = Lose212;

// ===== [v213dexgift] 夥伴、道具、裝備、菜餚四種圖鑑的蒐集獎勵：進度寶箱和「這一類收齊」寶箱（DexGift） =====
// 用途：作者 2026-12-26「每一種圖鑑都加上蒐集獎勵（像怪物圖鑑那樣），獎品依照遊玩測試的結果，給予平衡」
//  ・跟怪物圖鑑的寶箱用同一套畫面和規則（battle-07 的 Chest42）：自己點開才有，每一輪重新算（圖鑑會繼承，所以新的一輪一開始就有得開）
//  ・進度寶箱（MILES）：n 是要收集到幾種，'all' 是全部收齊；類別寶箱（CAT、catGifts）：道具照分類、裝備照種類、菜餚照菜系，全部收齊才開，
//    不到三種東西的類別沒有寶箱
//  ・獎品：夥伴給體力藥和悟道丹、道具給符和藥、裝備給石材和礦石、菜餚給少見的食材；錢和名聲給得少，免得新的一輪一開始就能一直擴建
//    段落照電腦玩家 12 份六輪的收集進度排（一周目大約拿得到夥伴 5 個、道具 5 個、裝備 3～4 個、菜餚 5～6 個）
//  ・key：'d:圖鑑:m:數量'、'd:圖鑑:c:類別'；打開過的記在 G.dexChest { key: 日期 }，不帶到下一輪
//  ・通知：收集到剛好可以開的時候跳一句，等戰鬥、對話、視窗都結束（Dex128.busy）
const DEXGIFT213 = {
  UNIT: { mate: '位', item: '種', gear: '件', dish: '道' },
  HOW: { mate: '加入過', item: '拿到過', gear: '拿到過', dish: '學會' },
  MILES: {
    mate: [
      { n: 4, tier: 'wood', gifts: [['potion', 'xingjun', 2], ['money', 100]] },
      { n: 8, tier: 'wood', gifts: [['potion', 'jianbu', 1], ['curio', false]] },
      { n: 12, tier: 'wood', gifts: [['potion', 'wudao', 1], ['money', 300]] },
      { n: 16, tier: 'silver', gifts: [['potion', 'shenxing', 1], ['po', 10]] },
      { n: 20, tier: 'silver', gifts: [['potion', 'wudao', 2], ['curio', true]] },
      { n: 24, tier: 'silver', gifts: [['money', 1000], ['po', 20]] },
      { n: 28, tier: 'gold', gifts: [['relic', 'pill', 1], ['potion', 'wudao', 3]] },
      { n: 'all', tier: 'gold', gifts: [['relic', 'glass', 1], ['money', 3000], ['po', 80]] },
    ],
    item: [
      { n: 30, tier: 'wood', gifts: [['warp', 1], ['potion', 'salve', 2]] },
      { n: 60, tier: 'wood', gifts: [['potion', 'ganlin', 2], ['money', 200]] },
      { n: 90, tier: 'wood', gifts: [['warp', 1], ['po', 10]] },
      { n: 120, tier: 'silver', gifts: [['potion', 'yulu', 1], ['curio', false]] },
      { n: 150, tier: 'silver', gifts: [['potion', 'pill', 2], ['money', 800]] },
      { n: 175, tier: 'silver', gifts: [['warp', 2], ['po', 25]] },
      { n: 200, tier: 'gold', gifts: [['potion', 'elixir', 1], ['curio', true]] },
      { n: 225, tier: 'gold', gifts: [['relic', 'pill', 1], ['po', 50]] },
      { n: 'all', tier: 'gold', gifts: [['relic', 'mirror', 1], ['money', 5000], ['po', 120]] },
    ],
    gear: [
      { n: 5, tier: 'wood', gifts: [['stone', 10], ['ore', 'tong', 6]] },
      { n: 15, tier: 'wood', gifts: [['stone', 15], ['ore', 'tie', 9]] },
      { n: 30, tier: 'wood', gifts: [['ore', 'wujin', 6], ['money', 300]] },
      { n: 45, tier: 'silver', gifts: [['stone', 30], ['ore', 'lingjing', 6], ['ore', 'huowen', 1]] },
      { n: 65, tier: 'silver', gifts: [['ore', 'hantie', 6], ['po', 15]] },
      { n: 90, tier: 'silver', gifts: [['stone', 60], ['ore', 'yuehua', 6], ['ore', 'rongxin', 1]] },
      { n: 120, tier: 'gold', gifts: [['ore', 'xuanjin', 6], ['money', 2000]] },
      { n: 160, tier: 'gold', gifts: [['ore', 'xingyin', 6], ['ore', 'tiangong', 1], ['po', 40]] },
      { n: 'all', tier: 'gold', gifts: [['stone', 200], ['ore', 'hongmeng', 1], ['money', 5000], ['po', 120]] },
    ],
    dish: [
      { n: 15, tier: 'wood', gifts: [['item', 'honey', 3], ['money', 100]] },
      { n: 30, tier: 'wood', gifts: [['item', 'spring', 2], ['money', 150]] },
      { n: 50, tier: 'wood', gifts: [['item', 'osmanthus', 3], ['rep', 15]] },
      { n: 70, tier: 'silver', gifts: [['item', 'firepepper', 3], ['money', 400]] },
      { n: 90, tier: 'silver', gifts: [['item', 'lingzhi', 2], ['item', 'lotus', 2], ['rep', 30]] },
      { n: 110, tier: 'silver', gifts: [['item', 'goldcarp', 3], ['money', 800]] },
      { n: 130, tier: 'gold', gifts: [['item', 'xiapeach', 2], ['item', 'cloudtea', 2], ['rep', 60]] },
      { n: 145, tier: 'gold', gifts: [['item', 'jadeshroom', 2], ['item', 'dragonkelp', 2], ['po', 30]] },
      { n: 'all', tier: 'gold', gifts: [['relic', 'glass', 1], ['money', 3000], ['rep', 100]] },
    ],
  },
  // 道具的每一類；裝備、菜餚照數量算（DexGift.catGifts）
  CAT: {
    ing: [['item', 'qionghua', 2], ['item', 'baiguo', 2], ['money', 2000]],
    herb: [['potion', 'baicao', 1], ['item', 'qixing', 2]],
    pot: [['potion', 'taiyi', 1], ['potion', 'elixir', 1], ['po', 50]],
    cur: [['curio', true], ['curio', true], ['money', 3000]],
    tool: [['money', 2000], ['po', 40]],
    fab: [['warp', 2], ['po', 20]],
    rel: [['warp', 2], ['potion', 'yulu', 1]],
    ore: [['ore', 'hongmeng', 1], ['stone', 60]],
    sig: [['relic', 'pill', 1], ['po', 100]],
  },
  MIN: 3,   // 至少幾種東西的類別才有寶箱
};
const DexGift = {
  known: null, _g: null, _c: {}, _t: 0,
  // 收集到幾種、每一類幾種：同一次畫面會問幾百次，算過的先留著，這一次點擊（重畫）做完、或 Dex128.scan 重新掃過就重算。
  //   v215：原本只留 0.05 秒，手機算一種就超過 0.05 秒，等於每問一次都重算，圖鑑才會開很久。無頭模擬照舊看時間
  stat(kind) {
    const now = Date.now();
    if (DexGift._c.G !== G || (Explore.headless && now - DexGift._t > 50)) {
      const C = DexGift._c = { G }; DexGift._t = now;
      Promise.resolve().then(() => { if (DexGift._c === C) DexGift._c = {}; });
    }
    return DexGift._c[kind] || (DexGift._c[kind] = Object.assign(Dex128.count(kind), { cats: DexGift.catsOf(kind) }));
  },
  // 'd:item:m:30' → { kind, t: 'm'／'c', id }
  parse(key) { const [, kind, t, id] = /^d:([^:]+):([mc]):(.*)$/.exec(key) || []; return { kind, t, id }; },
  miles(kind) {
    const all = DexGift.stat(kind).total;
    return (DEXGIFT213.MILES[kind] || []).filter((m) => m.n === 'all' || m.n < all).map((m) => ({ key: `d:${kind}:m:${m.n}`, n: m.n === 'all' ? all : m.n, tier: m.tier, gifts: m.gifts }));
  },
  mile(key) { const p = DexGift.parse(key); return DexGift.miles(p.kind).find((m) => m.key === key) || null; },
  need(key) { const m = DexGift.mile(key); return m ? m.n : 0; },
  // 每一類有幾種、收到幾種：[{ id, name, have, total }]，照圖鑑上的順序
  cats(kind) { return DexGift.stat(kind).cats; },
  catsOf(kind) {
    const L = Dex128.list(kind), by = {}, out = [];
    const put = (id, name, x) => { const c = by[id] || (out.push(by[id] = { id, name, have: 0, total: 0 }), by[id]); c.total++; if (x.got) c.have++; };
    for (const x of L) {
      if (kind === 'item') put(x.c, Dex128.ICATS.find((c) => c.k === x.c).name, x);
      else if (kind === 'gear') {
        const C = Dex128.GCATS.find((c) => c.k === x.c), k = x.c === 't' ? '' : C.T()[x.id].kind;
        if (x.c === 't') put('t', C.name, x); else if (k) put(`${x.c}/${k}`, `${C.name}・${k}`, x);
      } else if (kind === 'dish') put(RECIPE[x.id].cuisine, `${RECIPE[x.id].cuisine}菜系`, x);
    }
    return out.filter((c) => c.total >= DEXGIFT213.MIN);
  },
  cat(key) { const p = DexGift.parse(key); return DexGift.cats(p.kind).find((c) => c.id === p.id) || null; },
  // 圖鑑上某一段標題旁邊的寶箱（沒有就回傳空字串）
  boxOf(kind, id) { return DexGift.cats(kind).some((c) => c.id === id) ? `d:${kind}:c:${id}` : ''; },
  keys(kind) { return [...DexGift.miles(kind).map((m) => m.key), ...DexGift.cats(kind).map((c) => `d:${kind}:c:${c.id}`)]; },
  done(key) {
    const p = DexGift.parse(key);
    if (p.t === 'm') { const n = DexGift.need(key); return n > 0 && DexGift.stat(p.kind).have >= n; }
    const c = DexGift.cat(key); return !!c && c.have >= c.total;
  },
  tier(key) { const m = DexGift.parse(key).t === 'm' && DexGift.mile(key); return m ? m.tier : 'jade'; },
  title(key) {
    const p = DexGift.parse(key), nm = (DEX128.TABS.find((t) => t[0] === p.kind) || [])[1];
    if (p.t === 'm') return p.id === 'all' ? `${nm}圖鑑全部收齊` : `${nm} ${p.id} ${DEXGIFT213.UNIT[p.kind]}`;
    const c = DexGift.cat(key); return c ? `${c.name}全部${p.kind === 'dish' ? '學會' : '收齊'}` : '';
  },
  state(key) {
    const p = DexGift.parse(key), u = DEXGIFT213.UNIT[p.kind], how = DEXGIFT213.HOW[p.kind];
    if (p.t === 'm') return `${how} ${DexGift.need(key)} ${u}就能打開。現在 ${DexGift.stat(p.kind).have} ${u}。`;
    const c = DexGift.cat(key); return `這一類全部${how}就能打開。現在 ${c.have}/${c.total}。`;
  },
  gifts(key) {
    const p = DexGift.parse(key);
    if (p.t === 'm') return (DexGift.mile(key) || {}).gifts || [];
    return DexGift.catGifts(p.kind, DexGift.cat(key));
  },
  catGifts(kind, c) {
    if (!c) return [];
    if (kind === 'item') return DEXGIFT213.CAT[c.id] || [];
    if (kind === 'gear') return c.id === 't' ? [['ore', 'hongmeng', 1], ['money', 5000], ['po', 60]] : [['ore', c.total >= 6 ? 'tiangong' : 'rongxin', 1], ['stone', c.total * 5], ['money', c.total * 100]];
    // 菜系：那個菜系用到最貴的兩種食材
    const ing = new Set(RECIPES.filter((r) => r.cuisine === c.id).flatMap((r) => Object.keys(r.ing)));
    return [...[...ing].sort((a, b) => (INGREDIENTS[b].price || 0) - (INGREDIENTS[a].price || 0)).slice(0, 2).map((k) => ['item', k, 2]), ['money', c.total * 40]];
  },
  ready() { return DEX128.TABS.filter(([k]) => k !== 'mon').flatMap(([k]) => Chest42.readyKeys(k)); },
  // 剛好可以開的時候說一聲（Dex128.scan 掃完手上的東西以後呼叫）。讀檔、新的一輪原本就能開的不跳，圖鑑按鈕上有數字
  check() {
    DexGift._c = {};
    if (typeof G === 'undefined' || !G || (typeof Explore !== 'undefined' && Explore.headless)) return;
    const now = DexGift.ready();
    if (DexGift._g !== G || !DexGift.known) { DexGift._g = G; DexGift.known = new Set(now); return; }
    if (Dex128.busy()) return;
    const add = now.filter((k) => !DexGift.known.has(k));
    if (!add.length) return;
    add.forEach((k) => DexGift.known.add(k));
    const names = [...new Set(add.map((k) => DEX128.TABS.find((t) => t[0] === DexGift.parse(k).kind)[1]))];
    UI.toast(`📖 ${names.join('、')}圖鑑裡有寶箱可以打開了`, 'good');
    Chest42.badge();
  },
  // 無頭測試：每天早上把可以開的都領掉
  daily() {
    if (typeof Explore === 'undefined' || !Explore.headless) return;
    Dex128.scan(true);   // 掃完會呼叫 check，順便清掉留著的數字
    for (const k of DexGift.ready()) Chest42.grant(k);
  },
};
if (typeof window !== 'undefined') window.DexGift = DexGift;

// ===== [v217ui] 2026-12-27 介面評測後的修正：視窗裡的 Tab 鍵（Trap217）、劇情頁跳到各類的小按鈕（StoryGo217） =====
// 用途：視窗開著的時候，Tab 鍵只在視窗裡面繞。原本會跑到後面的存檔、分頁、開門營業，按 Enter 就按到看不見的按鈕
//   （同一批的其他修正直接改在原本的地方，搜尋 v217；樣式在 extra.css 的 [v217ui]）
const Trap217 = {
  SEL: 'button, a[href], input, select, textarea, summary, [tabindex]:not([tabindex="-1"])',
  key(e) {
    if (e.key !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey) return;
    const box = document.querySelector('#modal.show .modal-box'); if (!box) return;
    const L = [...box.querySelectorAll(Trap217.SEL)].filter((x) => !x.disabled && x.getClientRects().length); if (!L.length) return;
    const el = document.activeElement, i = L.indexOf(el), last = L.length - 1;
    if (el && el !== box && box.contains(el) && i < 0) return;   // 在視窗裡、但不在清單上的（例如剛點過的字），照瀏覽器自己的順序
    if (e.shiftKey ? i <= 0 : i === last || (i < 0 && el !== box)) { e.preventDefault(); L[e.shiftKey ? last : 0].focus(); }
  },
};
if (typeof window !== 'undefined') window.Trap217 = Trap217;
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('keydown', Trap217.key);

// —— 劇情頁最上面的一排：點了捲到那一類 ——
// 段數少的時候不放（頭一個月整頁只有一兩個畫面長）；第一百天有四十幾段、十一個畫面長
const StoryGo217 = {
  MIN: 8,
  h3(root, t) { return [...root.querySelectorAll('h3')].find((h) => h.textContent.trim().startsWith(t)); },
  // [名字, 捲到哪裡]
  list(root) {
    const side = [...root.querySelectorAll('.quest.side')], done = side.filter((q) => q.matches('.done, .fail')), live = side.filter((q) => !done.includes(q));
    const mate = live.filter((q) => q.classList.contains('mq'));
    return [['主線', StoryGo217.h3(root, '主線')], ['支線', live.length > mate.length ? StoryGo217.h3(root, '支線') : null], ['夥伴支線', mate[0]],
      ['走完的', root.querySelector('.q-done183') || done[0]], ['感情線', StoryGo217.h3(root, '感情線')]].filter((x) => x[1]);
  },
  put(root) {
    if (!root || root.querySelector('.sj217') || root.querySelectorAll('.quest').length < StoryGo217.MIN) return;
    const at = StoryGo217.h3(root, '主線'); if (!at) return;
    const bar = document.createElement('div'); bar.className = 'sj217'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', '跳到');
    bar.innerHTML = StoryGo217.list(root).map(([n], i) => `<button type="button" class="fchip" data-act="sj217" data-k="${i}">${n}</button>`).join('');
    at.before(bar);
  },
  go(k, el) { const t = StoryGo217.list(el.closest('.sj217').parentNode)[k]; if (t) t[1].scrollIntoView({ block: 'start' }); },
};
UI.onAct('sj217', function (a, ds, el) { StoryGo217.go(+ds.k, el); }, 'ui-07.js');
if (typeof window !== 'undefined') window.StoryGo217 = StoryGo217;

// ===== [v217auto] 自動功能：自動排菜、點頭像就裝備、自動配裝、先選要休息的人再排班、每天早上的自動準備、幫我挑人 =====
// 用途：作者 2026-12-27「新增一些自動功能，例如菜單分析中可自動排菜、買了裝備以後選擇夥伴圖像後可自動裝備等等（你幫我想怎樣最好）」
//   「顧店的自動安排可以先選當天一定要休息的人，然後其他依照合適的位置跟體力自動擺，體力太低會自動排成休息」
//  ・自動排菜（Menu217）：菜單分析最下面的按鈕。熟練度滿的菜拿掉，再照 Menu164.check 看的那幾項補菜；原本的菜能留就留。馬上換上，不喜歡按「改回來」
//  ・裝備（Wear217）：買到、打造好、換到一件裝備就跳一排頭像，點誰就給誰。「自動配裝」只拿庫房裡沒人用的，不動別人身上的；玩家自己配的信物、先後手飾品不換
//  ・排班（Rest217）：按「自動安排」先選今天一定要休息的人，其他人由 UI.autoJobs（ui.js）照崗位能力和體力排。體力不到四分之一的一定休息
//  ・自動準備（Daily217）：開門營業左邊的按鈕。田地、採集、排班、菜單、材料可以現在一次做完，也可以打開「每天」讓它早上自己做（main.js 的 beginDay 在日報前呼叫 morning）
//  ・幫我挑（Mates217）：夜裡帶誰出門、白天的冒險隊。只看能力、體力和有沒有人會療傷，不看要去打誰，也不提示誰剋誰
//  ・記在 G.auto217 { on: { farm, gather, staff, menu }, full: 1＝熟練度滿的菜留著, loc: { 採集地點: 上次派的人 }, d: 今天早上做過了 }、G.rest217 { d, ids }。
//    on 和 full 跟著周目帶到下一輪；舊存檔沒有這些欄位就當成全部關著。無頭工具不會走到這裡
const Auto217 = {
  st() {
    const a = G.auto217 && typeof G.auto217 === 'object' ? G.auto217 : (G.auto217 = {});
    if (!a.on || typeof a.on !== 'object') a.on = {};
    if (!a.loc || typeof a.loc !== 'object') { a.loc = {}; for (const e of G.expeditions || []) a.loc[e.loc] = e.who; }   // 舊存檔：先記住現在在外面採集的人
    return a;
  },
  face(id, n) { return `<img class="pt" src="${portraitURL(LOOKS[id], n || 4)}" alt="">`; },
  name(id) { return U.esc(State.name(id)); },
  names(L, max) { const n = L.map((id) => State.name(id)); return n.length > (max || 4) ? `${n.slice(0, max || 4).join('、')}等 ${n.length} 人` : n.join('、'); },
  // 兩個選一個的小開關
  seg(act, cur, L, k) {
    return `<span class="s43-seg">${L.map(([v, t]) => `<button class="btn sm ${v === cur ? 'on' : ''}" data-act="${act}"${k ? ` data-k="${k}"` : ''} data-v="${v}" aria-pressed="${v === cur}">${t}</button>`).join('')}</span>`;
  },
  // 重畫現在這一頁：早上的準備頁或晚上的夥伴頁
  redraw() {
    UI.renderTop();
    if (Game.phase === 'night') UI.renderNight();
    else if (Game.phase === 'prep') { UI.renderTabs(); UI.renderTabBody(); UI.renderFeedPrep(); Game.refreshIdle(); }
  },
  // 做事的時候不要一直跳小提示（結果寫在視窗或日報裡）
  quiet(fn) { const t0 = UI.toast; UI.toast = () => {}; try { return fn(); } finally { UI.toast = t0; } },
};

// ---------- 自動排菜 ----------
const Menu217 = {
  // 錢、口味、手藝、家鄉菜的輕重。2026-12-27 拿八天的存檔各跑幾次營業比過：比原本的菜單多賺半成左右，名聲差不多
  K: { val: 60, match: 22, q: 1, home: 8 },
  last: null,   // 剛剛排的那一次 { d, old, now, out, inn, why, kept }：給「改回來」和視窗上那一塊用
  // 今天賣得出來嗎：材料手上有、市集或行商買得到。回傳 { n: 做得出幾份（最多算到 want）, cost: 補到 want 份要花多少, odd: 有市集買不到的材料 }
  can(id, want) {
    const r = RECIPE[id], m = G.market || {};
    let n = want, cost = 0, odd = false;
    for (const k in r.ing) {
      const q = r.ing[k], have = State.free(k), lack = Math.max(0, q * want - have);
      if (m.prices && m.prices[k] != null) { cost += lack * m.prices[k]; continue; }
      const x = m.rare && m.rare[k] && m.rare[k].qty > 0 ? m.rare[k] : null;
      odd = true; n = Math.min(n, Math.floor((have + (x ? x.qty : 0)) / q));
      if (x) cost += Math.min(x.qty, lack) * x.price;
    }
    return { n, cost, odd };
  },
  // 做一份要用掉多少錢的材料
  mat(id) { const r = RECIPE[id], P = (G.market && G.market.prices) || {}; return Object.keys(r.ing).reduce((s, k) => s + r.ing[k] * (P[k] != null ? P[k] : (INGREDIENTS[k] && INGREDIENTS[k].price) || 0), 0); },
  // 先把每道會做的菜、每種客人要用的數字算好（後面要比很多次）
  prep(keepFull) {
    const lv = State.level(), N = lv.menu || 0, likes = Menu164.likes(), bq = Banquet.today();
    const guests = bq ? [{ T: GUEST_TYPES['bq_' + bq.id], w: 1 }] : Menu164.guests(), tot = guests.reduce((s, g) => s + g.w, 0) || 1;
    const want = Math.max(3, Math.ceil(State.estimateParties() * 2 / Math.max(1, N)));
    const dish = Object.keys(G.recipes || {}).filter((id) => RECIPE[id] && !FEAST100.ids.includes(id)).map((id) => {
      const r = RECIPE[id], c = Menu217.can(id, want), sp = State.bestSpecCook(id), m = sp ? sp.m : 0, p = Menu164.price(id);
      return { id, r, p, net: Math.max(p * 0.15, p - Menu217.mat(id)), can: c.n / want, cost: c.cost, odd: c.odd, sp: m, full: Ms49.full(id), drink: r.cat === '茶酒',
        tags: r.tags.filter((t) => likes.includes(t)), slow: (r.time || 15) >= Menu164.SLOW, q: (G.recipes[id].mastery || 0) * 0.09 + r.tier * 1.5 + m * 4 };
    });
    const rows = [];
    for (const g of guests) {
      const [lo, hi] = g.T.budget, L = new Set([...(g.T.likes || []), ...likes]);
      const m = dish.map((x) => x.r.tags.filter((t) => L.has(t)).length), w = dish.map((x, i) => 1 + m[i] * 2.5 + x.r.tier * 0.3);   // 跟 Sim.placeOrders 挑菜的輕重一樣
      for (const b of [lo, (lo + hi) / 2, hi]) rows.push({ share: g.w / tot / 3, b, m, w });
    }
    return { N, likes, bq, guests, tot, dish, rows, keepFull: !!keepFull || !!bq, stoves: lv.stoves || 1, money: Math.max(1, G.money || 0), old: new Set(),
      homes: [...new Set((G.lodgers || []).filter((l) => l && l.home).map((l) => l.home))] };
  },
  // 這一份菜單有多好（只拿來互相比較）。M：dish 的編號
  score(C, M) {
    const D = C.dish, live = M.filter((i) => D[i].can > 0), mains = live.filter((i) => !D[i].drink), drinks = live.filter((i) => D[i].drink), sold = {};
    let s = 0;
    // 每種客人會點什麼：有沒有吃得起的、合不合口味、賣得到多少錢
    for (const R of C.rows) {
      let sw = 0, sp = 0, sm = 0, sq = 0, lim = R.b * 1.25, dear = 0;
      const sum = (L) => { sw = sp = sm = sq = 0; for (const i of L) if (D[i].p <= lim) { const w = R.w[i]; sw += w; sp += w * D[i].net; sq += w * D[i].q; if (R.m[i]) sm += w; } };
      sum(mains);
      if (!sw) { lim = R.b * 1.7; dear = 12; sum(mains); }
      if (!sw) { lim = R.b * 1.25; dear = 40; sum(drinks); }
      if (!sw) { s -= R.share * 160; continue; }
      s += R.share * (Menu217.K.val * Math.log(sp / sw) + Menu217.K.match * sm / sw + Menu217.K.q * sq / sw - dear);
      if (dear < 40) for (const i of mains) if (D[i].p <= lim) sold[i] = (sold[i] || 0) + R.share * R.w[i] / sw;
    }
    // 菜單分析會標「缺」的那幾項：扣得比「換掉一道練滿的菜」多，非留不可的才會留著
    const cheap = mains.reduce((a, i) => Math.min(a, D[i].p), Infinity);
    let bad = 0, some = 0;
    for (const g of C.guests) { if (cheap > g.T.budget[1] * 1.25) bad++; else if (cheap > g.T.budget[0] * 1.25) some++; }
    if (bad) s -= 35 + bad * 3;
    if (some) s -= 8 + some;
    for (const t of C.likes) if (!live.some((i) => D[i].tags.includes(t))) s -= 34;
    if (!drinks.length) s -= 45;
    else {
      s -= 5 * Math.max(0, drinks.length - (C.N >= 10 ? 2 : 1));
      s += 10 * Math.max(...drinks.map((i) => Math.log(D[i].p) * C.guests.reduce((t, g) => t + (D[i].p <= g.T.budget[1] * 1.25 ? g.w : 0), 0) / C.tot));
      if (!mains.length) s -= 200;
    }
    for (const h of C.homes) if (!live.some((i) => D[i].r.cuisine === h)) s -= Menu217.K.home;
    const sp = live.filter((i) => D[i].sp).length;
    s += sp ? Math.min(4, sp) * 1.5 : -8;
    s -= 20 * Math.max(0, live.filter((i) => D[i].slow).length - C.stoves);
    s += 1.2 * new Set(live.map((i) => D[i].r.cat)).size;
    s -= 10 * Math.min(4, M.reduce((t, i) => t + D[i].cost, 0) / C.money);
    if (C.bq) for (const q of C.bq.req) s -= 300 * Math.max(0, q.n - live.filter((i) => { const r = D[i].r; return q.cat ? r.cat === q.cat : q.tag ? r.tags.includes(q.tag) : r.tier >= q.tier; }).length);
    for (const i of M) {
      const x = D[i];
      s += 40 - (x.can <= 0 ? 90 : (1 - x.can) * 14) - (x.odd ? 5 : 0) - (x.full && !C.keepFull ? 30 : 0) + (C.old.has(i) ? 3 : 0);
      if (!x.drink && x.can > 0 && (sold[i] || 0) < 0.02) s -= 25;   // 沒有人會點的菜不要佔位子
    }
    return s;
  },
  // 從現在的菜單開始，一道一道換成比較好的，換到沒有更好的為止。回傳 { now: [菜], C }
  plan(keepFull) {
    const C = Menu217.prep(keepFull), at = new Map(C.dish.map((x, i) => [x.id, i]));
    let M = (G.menu || []).map((id) => at.get(id)).filter((i) => i != null).slice(0, C.N);
    C.old = new Set(M);
    let best = Menu217.score(C, M), moved = true;
    const go = (L) => { const v = Menu217.score(C, L); if (v <= best + 0.01) return; best = v; M = L; moved = true; };
    for (let step = 0; step < 12 && moved; step++) {
      moved = false;
      for (let j = 0; j < C.N; j++) {   // 一格一格來：這一格放哪一道最好（空著的格子就是加一道）
        const L = [...M]; if (j > L.length) break;
        for (let i = 0; i < C.dish.length; i++) if (!M.includes(i) && C.dish[i].can > 0) { const x = [...L]; x[j] = i; go(x); }
      }
      for (let j = M.length - 1; j >= 0; j--) go(M.filter((_, k) => k !== j));
    }
    return { now: M.map((i) => C.dish[i].id), C };
  },
  // 這道菜為什麼換上來（只說一個最要緊的）
  whyOf(id, now, C) {
    const L = now.map((x) => C.dish.find((d) => d.id === x)), me = L.find((x) => x.id === id), other = L.filter((x) => x !== me), mains = other.filter((x) => !x.drink);
    if (me.drink) return '茶酒';
    if (me.tags.some((t) => !other.some((x) => x.tags.includes(t)))) return '時令';
    if (mains.length && me.p < Math.min(...mains.map((x) => x.p)) * 0.85) return '便宜';
    if (C.homes.includes(me.r.cuisine) && !other.some((x) => x.r.cuisine === me.r.cuisine)) return '家鄉菜';
    return me.tags.length ? '時令' : me.sp ? '拿手' : '';
  },
  // 排好直接換上；沒有要換的回傳 null
  run() {
    const old = [...(G.menu || [])], { now, C } = Menu217.plan(!!Auto217.st().full);
    const out = old.filter((id) => !now.includes(id)), inn = now.filter((id) => !old.includes(id)), why = {};
    if (!out.length && !inn.length) return null;
    for (const id of inn) why[id] = Menu217.whyOf(id, now, C);
    G.menu = [...now];
    return Menu217.last = { d: G.day, old, now, out, inn, why, kept: C.keepFull ? [] : now.filter((id) => Ms49.full(id)) };
  },
  text(L) { const n = (a) => a.map((id) => RECIPE[id].name).join('、'); return !L ? '' : [L.inn.length ? `換上${n(L.inn)}` : '', L.out.length ? `拿掉 ${L.out.length} 道` : ''].filter(Boolean).join('，'); },
  fresh() { const L = Menu217.last; return L && L.d === G.day && String(L.now) === String(G.menu) ? L : null; },
  noteHTML() {
    const L = Menu217.fresh(); if (!L) return '';
    const lack = G.menu.filter((id) => !State.canMake(id)).length;
    const row = (t, ids, tag) => (ids.length ? `<div class="a217-nr"><i>${t}</i><div>${ids.map((id) => { const s = tag(id); return `<span class="a217-d">${iconImg(id, 20)}<b>${U.esc(RECIPE[id].name)}</b>${s ? `<small>${s}</small>` : ''}</span>`; }).join('')}</div></div>` : '');
    return `<div class="a217-note"><div class="a217-nh"><b>菜單排好了</b><button class="btn sm" data-act="menu217undo">改回來</button></div>${row('換上', L.inn, (id) => L.why[id])}${row('拿掉', L.out, (id) => (Ms49.full(id) ? '練滿了' : ''))}${L.kept.length ? row('先留著', L.kept, () => '練滿了') : ''}
      ${lack ? `<div class="a217-nr"><i>還缺</i><div><span>${lack} 道菜的材料</span><button class="btn sm" data-act="menuBuy128">購買不足的材料</button></div></div>` : ''}</div>`;
  },
  setHTML() {
    const a = Auto217.st();
    const full = Object.keys(G.recipes || {}).some((id) => Ms49.full(id));   // 還沒有練滿的菜就不用問
    return `<div class="a217-set">${full ? `<div class="a217-row"><b>自動排菜時，練滿的菜</b>${Auto217.seg('menu217full', a.full ? 1 : 0, [[0, '拿掉'], [1, '留著']])}</div>` : ''}
      <div class="a217-row"><b>每天早上自動排菜</b>${Auto217.seg('auto217on', a.on.menu ? 1 : 0, [[0, '關'], [1, '開']], 'menu')}</div></div>`;
  },
  go() {
    Menu164.swap = null;
    if (!Menu217.run()) return UI.toast('現在這份菜單就很好，不用換');
    Act180.done('prop_wood');   // 換菜牌
    Menu164.refresh();
    const b = document.querySelector('#modal .modal-body'); if (b) b.scrollTop = 0;   // 換了什麼寫在最上面
  },
  undo() {
    const L = Menu217.fresh(); if (!L) return;
    G.menu = L.old.filter((id) => RECIPE[id] && G.recipes[id]); Menu217.last = null;
    UI.toast('菜單改回剛才的樣子'); Menu164.refresh();
  },
};

// ---------- 點頭像就裝備、自動配裝 ----------
const Wear217 = {
  VERB: { weapon: '拿起了', armor: '穿上了', trinket: '戴上了' }, SND: { weapon: 'prop_blade', armor: 'in_armor', trinket: 'in_jade' },
  USE: ['walk', 'coin', 'food', 'path', 'xp', 'rest'],   // 探索時才有用的飾品：是玩家特地給人戴的，自動配裝不換掉
  cur: null,         // 「給誰用」正在問的那一件 { slot, k }
  off: new Set(),    // 「自動配裝」視窗裡按了「不換」的（人:哪一格）
  last: null,        // 剛剛全部換上的那一次 { d, L, old }：給「改回來」用
  S(slot) { return Gear.SLOTS[slot]; },
  def(slot, k) { return (k && Gear.SLOTS[slot].defs()[k]) || null; },
  now(id, slot) { return Wear217.def(slot, G.companions[id][Gear.SLOTS[slot].key]); },
  // 比能力用的數字：專屬信物的能力寫在 SIGNATURE，飾品表裡只有名字和品階，要從那邊讀
  num(slot, k) { const d = Wear217.def(slot, k) || {}; return d.sig && SIGNATURE[d.sig] ? { ...d, ...SIGNATURE[d.sig] } : d; },
  set(id, slot, k) { return slot === 'weapon' ? Armory.equip(id, k) : slot === 'armor' ? Armor.equip(id, k) : Gear.equip(id, k); },
  // 主要看哪一項能力：會療傷、靈力又比武力高的人看靈力
  main(id) { const m = Martial.mainStat(id), a = State.cb(id); return m !== 'ling' && a.ling > a.wu && Delve.isHealer(id) ? 'ling' : m; },
  // 這件對這個人有多好用（只拿來互相比較，不寫給玩家看）
  val(id, slot, k) {
    const d = Wear217.num(slot, k), m = Wear217.main(id), n = (x) => d[x] || 0;
    return n(m) * (slot === 'weapon' ? Martial.mastery(id) : 1) + n(m === 'wu' ? 'ling' : 'wu') * 0.1 + (n('def') + n('agi') + n('spd') + n('per') + n('qi')) * 0.5
      + n('qiRegen') * 4 + n('hp') * 3 + n('guard') * 1500 + d.tier * 8 + Object.keys(d.fx105 || {}).length * d.tier * 4 + (d.only || d.sig ? 40 : 0);
  },
  // 比身上那件好多少；武器加的不是這個人用的能力就不算，主要的能力變低要扣兩倍
  gain(id, slot, k) {
    const m = Wear217.main(id), d = Wear217.num(slot, k); if (slot === 'weapon' && !(d[m] > 0)) return -1;
    if (!Wear217.now(id, slot)) return Wear217.val(id, slot, k);
    const o = Wear217.num(slot, G.companions[id][Gear.SLOTS[slot].key]);
    return Wear217.val(id, slot, k) - Wear217.val(id, slot, G.companions[id][Gear.SLOTS[slot].key]) * 1.03 - 1 + Math.min(0, (d[m] || 0) - (o[m] || 0));
  },
  // 玩家特地配的：信物、專屬、決定出手先後的、探索用的飾品
  keep(slot, k) { const d = slot === 'trinket' && Wear217.def(slot, k); return !!d && !!(d.order || d.only || d.sig || Object.keys(d.fx105 || {}).some((x) => Wear217.USE.includes(x))); },
  fits(id, slot, k) { const d = Wear217.def(slot, k); return !!d && Gear.SLOTS[slot].fits(id, k) && !(d.sig && d.sig !== id); },
  // 庫房裡沒人用的還有幾件
  spare(slot, k) { const S = Gear.SLOTS[slot]; return S.list().filter((x) => x === k).length - State.joined().filter((id) => G.companions[id][S.key] === k).length; },
  // 跟身上那件差最多的兩項
  diffHTML(id, slot, k) {
    const a = Wear217.num(slot, k), b = Wear217.num(slot, G.companions[id][Gear.SLOTS[slot].key]), m = slot === 'armor' ? 'def' : Wear217.main(id), N = { ...CB, qi: '真氣', hp: '生命' };
    const L = Object.keys(N).map((x) => [x, (a[x] || 0) - (b[x] || 0)]).filter((x) => x[1]).sort((p, q) => (q[0] === m) - (p[0] === m) || Math.abs(q[1]) - Math.abs(p[1])).slice(0, 2);
    return L.map(([x, v]) => `<small class="df217 ${v > 0 ? 'up' : 'down'}">${N[x]} ${v > 0 ? '+' : '－'}${Math.abs(v)}</small>`).join('') || '<small class="df217">差不多</small>';
  },
  // ---- 買到、打好、換到一件：給誰用？ ----
  who(slot, k) {
    return State.joined().filter((id) => G.companions[id] && Wear217.fits(id, slot, k) && G.companions[id][Gear.SLOTS[slot].key] !== k)
      .map((id) => ({ id, up: Wear217.gain(id, slot, k) > 0 && !Wear217.keep(slot, G.companions[id][Gear.SLOTS[slot].key]) }))
      .sort((a, b) => b.up - a.up || State.lv(b.id) - State.lv(a.id));
  },
  card(id, slot, k) {
    const o = Wear217.now(id, slot);
    return `<button class="a217-p" data-act="wear217" data-id="${id}">${Auto217.face(id)}<span><b>${Auto217.name(id)}<small>Lv ${State.lv(id)}</small></b><small class="a217-o">${o ? o.name : `沒有${Gear.SLOTS[slot].name}`}</small><span class="a217-df">${Wear217.diffHTML(id, slot, k)}</span></span></button>`;
  },
  // how：怎麼來的（買到、打好、換到）；next：選好或收起來以後要接著做的事。沒有人能用就不問，回傳 false
  ask(slot, k, how, next) {
    const d = Wear217.def(slot, k), L = d && Wear217.spare(slot, k) > 0 ? Wear217.who(slot, k) : [], S = Gear.SLOTS[slot];
    let did = false; const end = () => { if (did) return; did = true; Wear217.cur = null; if (next) next(); };
    if (!L.length) { end(); return false; }
    Wear217.cur = { slot, k };
    const up = L.filter((x) => x.up), no = L.filter((x) => !x.up), g = (A) => `<div class="a217-g">${A.map((x) => Wear217.card(x.id, slot, k)).join('')}</div>`;
    UI.modal(`<h2>${how || ''}給誰用？</h2>${Shop39.card(slot, d, { own: S.owned(k), btn: '' })}
      ${up.length ? `<h4 class="a217-t">換上會變強</h4>${g(up)}` : '<p class="hint">大家身上的都比這件好。</p>'}
      ${no.length ? (up.length ? `<details class="a217-more"><summary>其他能用的人<small>${no.length} 人</small></summary>${g(no)}</details>` : g(no)) : ''}`,
      [{ text: '先收著', fn: end }], { cls: 'a217-mod', onClose: end });
    return true;
  },
  // 買到一件：有人能用就直接問給誰用，不再跳「買下了」蓋住頭像
  bought(slot, k, text) { UI.renderTop(); UI.renderTabBody(); if (!Wear217.ask(slot, k, '買到了，')) UI.toast(text, 'good'); },
  put(id) {
    const C = Wear217.cur; if (!C) return;
    const o = Wear217.now(id, C.slot), d = Wear217.def(C.slot, C.k);
    if (!Wear217.set(id, C.slot, C.k)) return UI.toast(`這件${Gear.SLOTS[C.slot].name}沒有空的了`, 'bad');
    Act180.done(Wear217.SND[C.slot]);
    UI.toast(`${State.name(id)}${Wear217.VERB[C.slot]}「${d.name}」${o ? `，「${o.name}」收回庫房` : ''}`, 'good');
    Auto217.redraw(); UI.closeModal();
  },
  // ---- 自動配裝 ----
  // 先挑的人：少掌櫃、上次一起出門的人，再照等級
  ids() { const f = ['player', ...(G.mates203 || [])]; return State.joined().filter((id) => G.companions[id]).sort((a, b) => f.includes(b) - f.includes(a) || State.lv(b) - State.lv(a)); },
  // 庫房裡沒人用的，誰換上比較好：[{ id, slot, k, o: 換下來的 }]。前面的人換下來的，後面的人可以接著用
  plan(ids, all) {
    const out = [];
    for (const slot in Gear.SLOTS) {
      const S = Gear.SLOTS[slot], free = {};
      for (const k of S.list()) if (Wear217.def(slot, k)) free[k] = (free[k] || 0) + 1;
      for (const id of State.joined()) { const k = G.companions[id][S.key]; if (free[k]) free[k]--; }
      for (const id of ids || Wear217.ids()) {
        const o = G.companions[id][S.key];
        if (Wear217.keep(slot, o) || (!all && Wear217.off.has(id + ':' + slot))) continue;
        let top = 6, k = null;   // 差一點點的就不換
        for (const x in free) if (free[x] > 0 && !Wear217.def(slot, x).order && Wear217.fits(id, slot, x)) { const v = Wear217.gain(id, slot, x); if (v > top) { top = v; k = x; } }
        if (!k) continue;
        free[k]--; if (Wear217.def(slot, o)) free[o] = (free[o] || 0) + 1;
        out.push({ id, slot, k, o: o || null });
      }
    }
    return out;
  },
  // 夥計頁、夜裡挑人、裝備視窗的按鈕；n：有幾件可以換得更好
  btnHTML(cls) {
    if (!Object.keys(Gear.SLOTS).some((s) => Gear.SLOTS[s].list().length)) return '';
    const n = Wear217.plan(null, true).length;
    return `<button class="${cls || 'btn sm'}" data-act="team217">自動配裝${n ? `<small class="a217-n">${n}</small>` : ''}</button>`;
  },
  rowHTML(x, btn) {
    const d = Wear217.def(x.slot, x.k), o = Wear217.def(x.slot, x.o), S = Gear.SLOTS[x.slot];
    return `<div class="a217-c">${Auto217.face(x.id)}<div><b>${Auto217.name(x.id)}</b><span class="a217-ch">${o ? `<s>${o.name}</s>` : `<s class="none">沒有${S.name}</s>`}<i>→</i>${S.icon(d)}<b${Armory.tip(d)}>${d.name}</b></span>${x.df ? `<span class="a217-df">${x.df}</span>` : ''}</div>${btn || ''}</div>`;
  },
  team(back) {
    if (back !== undefined) { Wear217.back = back || null; Wear217.off.clear(); }
    const L = Wear217.plan(), skip = Wear217.off.size ? Wear217.plan(null, true).filter((x) => Wear217.off.has(x.id + ':' + x.slot)) : [];
    if (!L.length && !skip.length) return UI.toast('大家身上的就是最好的了');
    const b = (x, v, t) => `<button class="btn sm" data-act="team217off" data-k="${x.id}:${x.slot}" data-v="${v}">${t}</button>`;
    for (const x of [...L, ...skip]) x.df = Wear217.diffHTML(x.id, x.slot, x.k);
    UI.modal(`<h2>自動配裝</h2><p class="hint">從庫房裡沒人用的挑，不會拿走別人身上的。</p>
      <div class="a217-l">${L.map((x) => Wear217.rowHTML(x, b(x, 1, '不換'))).join('')}</div>
      ${skip.length ? `<h4 class="a217-t">這次不換</h4><div class="a217-l off">${skip.map((x) => Wear217.rowHTML(x, b(x, 0, '要換'))).join('')}</div>` : ''}`,
      [{ text: '返回', fn: () => Wear217.back && Wear217.back() }, { text: L.length ? `全部換上（${L.length} 件）` : '全部換上', cls: 'primary', keep: true, disabled: !L.length, fn: () => Wear217.all(L) }], { cls: 'a217-mod' });
  },
  all(L) {
    const old = {}; for (const x of L) { const c = G.companions[x.id]; old[x.id] = old[x.id] || { weapon: c.weapon, arm: c.arm, acc: c.acc }; }
    const done = L.filter((x) => Wear217.set(x.id, x.slot, x.k));
    Wear217.last = { L: done, old };
    Act180.done('in_armor'); Auto217.redraw();
    UI.modal(`<h2>換好了</h2><div class="a217-l">${done.map((x) => Wear217.rowHTML(x)).join('')}</div>`,
      [{ text: '改回來', fn: () => { Wear217.undo(); if (Wear217.back) Wear217.back(); } }, { text: '好', cls: 'primary', fn: () => Wear217.back && Wear217.back() }], { cls: 'a217-mod' });
  },
  undo() {
    const T = Wear217.last; if (!T) return; Wear217.last = null;
    for (const id in T.old) { const c = G.companions[id]; if (c) for (const k in T.old[id]) { if (T.old[id][k]) c[k] = T.old[id][k]; else delete c[k]; } }
    UI.toast('裝備換回剛才的樣子'); Auto217.redraw();
  },
  // 一個人的裝備視窗：「換上最好的」
  one(id) {
    const L = Wear217.plan([id], true).filter((x) => Wear217.set(x.id, x.slot, x.k));
    if (!L.length) return UI.toast(`${State.name(id)}身上的就是最好的了`);
    Act180.done(Wear217.SND[L[0].slot]);
    UI.toast(`${State.name(id)}換上了${L.map((x) => `「${Wear217.def(x.slot, x.k).name}」`).join('、')}`, 'good');
    Auto217.redraw(); Gear.modal(id, Gear.tab);
  },
};

// ---------- 自動安排之前，先選今天一定要休息的人 ----------
const Rest217 = {
  sel: null, L: [], back: null,
  JOB: { cook: ['cook', 1.2], waiter: ['speed', 1], desk: ['charm', 1], cleaner: ['str', 0.6] },   // 每個崗位看哪項能力、有多要緊
  st() { const r = G.rest217; return r && r.d === G.day && Array.isArray(r.ids) ? r.ids : null; },
  tired(id) { return Ops.staPct(id) < 0.25; },
  // 今天不能排班的人：太累的一定休息；玩家選過就照玩家選的，還沒選過就讓做滿五天的人休息
  no(id) { const r = Rest217.st(); return Rest217.tired(id) || (r ? r.includes(id) : Tired115.due(id)); },
  here() { return State.joined().filter((id) => State.available(id)); },
  // back：排好或按返回以後回到哪裡
  open(back) {
    const ids = Rest217.here(), ok = Ops.autoPool(ids), r = Rest217.st();
    if (!ids.length) return;
    Rest217.back = back || null; Rest217.left = false;
    Rest217.sel = new Set(ids.filter((id) => (r ? r.includes(id) : !ok.includes(id)) || Rest217.tired(id)));
    Rest217.L = ids.sort((a, b) => Rest217.sel.has(b) - Rest217.sel.has(a) || Ops.staPct(a) - Ops.staPct(b));   // 打開的時候排一次，之後點誰都不動位置
    Rest217.draw();
  },
  card(id) {
    const t = Rest217.tired(id), on = Rest217.sel.has(id);
    return `<button class="a217-p rest ${on ? 'on' : ''}" data-act="rest217" data-id="${id}" aria-pressed="${on}" ${t ? UI.why(`${State.name(id)}太累了，今天要休息`) : ''}>${Auto217.face(id)}<span><b>${Auto217.name(id)}</b>${Ops.staHTML(id)}${t ? '<small class="red">太累了</small>' : Tired115.tag(id, true)}</span>${on ? '<i class="a217-z">休息</i>' : ''}</button>`;
  },
  leave() { if (Rest217.left) return; Rest217.left = true; if (Rest217.back) Rest217.back(); },   // 返回、×、排好了：回到原本那個視窗，只回一次
  draw() {
    const n = Rest217.L.filter((id) => !Rest217.sel.has(id)).length, need = State.staffNeed();
    UI.modal(`<h2>今天誰一定要休息？</h2><p class="hint">點頭像選人，其他人照能力和體力排到適合的位置。</p>${n < need ? `<p class="a217-sum">人手不夠，開店至少要 ${need} 人</p>` : ''}
      <div class="a217-g">${Rest217.L.map(Rest217.card).join('')}</div>`,
      [{ text: '返回', fn: Rest217.leave }, { text: `照這樣排（${n} 人上工）`, cls: 'primary', keep: true, disabled: !n, fn: () => Rest217.go() }], { cls: 'a217-mod', wide: true, onClose: Rest217.leave });
  },
  tap(id) { const s = Rest217.sel; if (!s || Rest217.tired(id)) return; if (s.has(id)) s.delete(id); else s.add(id); Rest217.draw(); },
  go() {
    G.rest217 = { d: G.day, ids: [...Rest217.sel].filter((id) => !Rest217.tired(id)) };
    UI.autoJobs(); Ops.refresh();
    UI.closeModal();
  },
  // 拿手的菜在今天的菜單上，掌勺多算一點
  spec(id) { const M = G.menu || []; return M.length ? M.reduce((s, r) => s + (RECIPE[r] ? State.specMatch(id, r) : 0), 0) / M.length * 18 : 0; },
  val(id, job) { const J = Rest217.JOB[job]; return J ? (Ops.autoScore(id, J[0]) + (job === 'cook' ? Rest217.spec(id) : 0)) * J[1] : 0; },
  // UI.autoJobs 一個崗位一個崗位挑完以後，兩兩對調看看，換了整體比較好就換。left：可以上工、還沒排到的人
  tune(left) {
    const C = G.companions, L = [...State.joined().filter((id) => State.available(id) && Rest217.JOB[C[id].job]), ...left];
    for (let n = 0; n < 40; n++) {
      let top = 1, P = null;
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        const a = L[i], b = L[j], p = C[a].job, q = C[b].job; if (p === q) continue;
        const g = Rest217.val(a, q) + Rest217.val(b, p) - Rest217.val(a, p) - Rest217.val(b, q);
        if (g > top) { top = g; P = [a, b]; }
      }
      if (!P) return;
      const t = C[P[0]].job; C[P[0]].job = C[P[1]].job; C[P[1]].job = t; P.forEach((id) => Ops.stamp(id));
    }
  },
};

// ---------- 採集再去一次 ----------
const Gather217 = {
  // 派誰去過哪裡（sendExp 記的），一個人只記最後一次
  note(who, loc) { const L = Auto217.st().loc; for (const k in L) if (L[k] === who) delete L[k]; if (loc) L[loc] = who; },
  open(l) { return l.secret ? Secrets.check('loc', l.id).ok : !(State.month() < l.month || (l.repReq && G.rep < l.repReq)); },
  who(loc) { const id = Auto217.st().loc[loc]; return id && id !== 'player' && G.companions[id] && State.available(id) && !Rest217.tired(id) ? id : null; },
  btnHTML(loc) { const id = Gather217.who(loc); return id ? `<button class="btn sm a217-again" data-act="sendExp" data-who="${id}" data-loc="${loc}">${Auto217.name(id)}再去</button>` : ''; },
  // 早上自動派：上次去過、現在閒著、體力還夠的人
  ready() {
    return LOCATIONS.filter((l) => Gather217.open(l) && !G.expeditions.some((e) => e.loc === l.id)).map((l) => [Gather217.who(l.id), l])
      .filter(([id]) => id && (G.companions[id].job || 'rest') === 'rest' && Ops.staPct(id) >= 0.4 && !Rest217.no(id));
  },
};

// ---------- 自動準備：早上要做的雜事，現在一次做完，或打開「每天」讓它早上自己做 ----------
const Daily217 = {
  out: null,   // 今天做了什麼 { d, farm: '…', … }：寫在視窗那一列下面
  JOB: [['farm', '田地', 'farm'], ['gather', '採集', 'explore'], ['staff', '排班', 'staff'], ['menu', '菜單', 'menu'], ['buy', '材料', 'market']],   // 編號、名字、在哪一頁（那一頁開了才列）
  list() { return Daily217.JOB.filter((j) => Story.unlocked(j[2]) && (j[0] !== 'staff' || State.joined().length > 1)); },
  // 準備頁的按鈕：第一輪前三天先不出現，等熟悉了再說；還沒打開過就標「新」
  btnHTML() { return (G.cycle || 1) > 1 || G.day > 3 ? `<button class="btn a217-btn" data-act="daily217">自動準備${Auto217.st().seen ? '' : '<i class="badge">新</i>'}</button>` : ''; },
  on(k) { return k === 'buy' ? MenuBuy128.auto().on : !!Auto217.st().on[k]; },
  say(k) {
    if (k === 'farm') { const ripe = G.farm.filter((p) => p.crop && p.progress >= CROPS[p.crop].days).length, no = G.farm.filter((p) => !p.crop).length; return [ripe ? `${ripe} 塊可以收` : '', no ? `${no} 塊空著` : ''].filter(Boolean).join('，') || '都種著，還沒熟'; }
    if (k === 'gather') { const L = Gather217.ready(); return L.length ? L.map(([id, l]) => `${State.name(id)}可以再去${l.name}`).join('，') : G.expeditions.length ? `${G.expeditions.length} 個人在外面` : Object.keys(Auto217.st().loc).length ? '上次去的人還沒休息好' : '先在外出頁派一次，以後就照樣派'; }
    if (k === 'staff') return `顧店 ${State.staffNow()}/${State.staffNeed()} 人，休息 ${Rest217.here().filter((id) => (G.companions[id].job || 'rest') === 'rest').length} 人`;
    if (k === 'menu') { const f = G.menu.filter((id) => Ms49.full(id)).length; return `${G.menu.length}/${State.level().menu} 道${f ? `，${f} 道練滿了` : ''}`; }
    const A = MenuBuy128.auto(), p = MenuBuy128.autoPlan(A.n); return `每道補到 ${A.n} 份，${p.cost ? `要 ${U.n(p.cost)} 文` : p.miss.length ? '今天買不到' : p.poor ? '銀兩不夠' : '都夠了'}`;
  },
  // 做一件；回傳做了什麼（沒有事情做就是空的）
  run(k) {
    if (k === 'farm') {
      const got = {}, odd = [], old = {}, name = (o, L) => Object.keys(L).map((x) => `${x}×${L[x]}`).join('、');
      G.farm.forEach((p, i) => { const r = State.harvest(i); if (!r) return; const [a, b] = String(r).split('　✦ 奇遇：'), m = a.match(/^(.+?)×(\d+)$/); if (m) got[m[1]] = (got[m[1]] || 0) + +m[2]; if (b) odd.push(b); });
      for (const [i, c] of Farm136.plan()) if (State.plant(i, c)) old[CROPS[c].name] = (old[CROPS[c].name] || 0) + 1;
      return [Object.keys(got).length ? `收了${name(0, got)}` : '', Object.keys(old).length ? `種下${name(0, old)}` : '', ...odd].filter(Boolean).join('，');
    }
    if (k === 'gather') return Gather217.ready().filter(([id, l]) => State.sendExpedition(id, l.id)).map(([id, l]) => `${State.name(id)}去了${l.name}`).join('，');
    if (k === 'staff') {
      const C = G.companions, sig = () => Rest217.here().map((id) => id + C[id].job).join(), a = sig(); Auto217.quiet(() => UI.autoJobs());
      const rest = Rest217.here().filter((id) => C[id].job === 'rest');
      return a === sig() ? '' : `排好了${rest.length ? `，休息的有${Auto217.names(rest)}` : ''}`;
    }
    if (k === 'menu') { const t = Menu217.text(Menu217.run()), n = MenuBuy128.auto().on ? 0 : G.menu.filter((id) => !State.canMake(id)).length; return t && n ? `${t}，還缺 ${n} 道菜的材料` : t; }
    const r = MenuBuy128.fill(MenuBuy128.auto().n); return r.paid ? `花了 ${U.n(r.paid)} 文` : r.p.poor ? '銀兩不夠' : '';
  },
  did(k) { const t = Daily217.run(k) || '不用動'; if (!Daily217.out || Daily217.out.d !== G.day) Daily217.out = { d: G.day }; Daily217.out[k] = t; return t; },
  open() {
    const st = Auto217.st(); if (!st.seen) { st.seen = 1; const b = document.querySelector('.a217-btn .badge'); if (b) b.remove(); }
    const o = Daily217.out && Daily217.out.d === G.day ? Daily217.out : {}, L = Daily217.list();
    UI.modal(`<h2>自動準備</h2><p class="hint">打開「每天」，早上起來就會先幫你做好。</p><div class="a217-l">${L.map(([k, n, t]) => `<div class="a217-j">${iconImg('tab:' + t, 24)}<b>${n}</b><span class="a217-e"><small>${k === 'buy' ? '每天開門前' : '每天'}</small>${Auto217.seg('auto217on', Daily217.on(k) ? 1 : 0, [[0, '關'], [1, '開']], k)}</span>
      <span class="a217-s">${Daily217.say(k).split('，').map((x) => `<span class="nb183">${U.esc(x)}</span>`).join('，<wbr>')}${o[k] ? `<small>✓ ${U.esc(o[k])}</small>` : ''}</span><button class="btn sm" data-act="daily217do" data-k="${k}">${k === 'staff' ? '選人再排' : '現在做'}</button></div>`).join('')}</div>`,
      [{ text: '關閉' }, { text: '全部現在做', cls: 'primary', keep: true, fn: () => { for (const [k] of L) Daily217.did(k); Act180.done('act_harvest'); Auto217.redraw(); Daily217.open(); } }], { cls: 'a217-mod' });
  },
  one(k) {
    if (k === 'staff') return Rest217.open(() => Daily217.open());
    const t = Daily217.did(k);
    if (t !== '不用動') Act180.done({ farm: 'act_harvest', gather: 'in_pack', menu: 'prop_wood', buy: 'in_goods' }[k]);
    Auto217.redraw(); Daily217.open();
  },
  // 早上（main.js 的 beginDay，日報跳出來以前）：回傳日報「自動準備」那一段的 [哪一件, 做了什麼]。買材料照舊等開門的時候
  morning() {
    const a = Auto217.st(); if (a.d === G.day) return [];
    const out = [];
    for (const [k, n] of Daily217.list()) if (k !== 'buy' && a.on[k]) { a.d = G.day; try { const t = Daily217.run(k); if (t) out.push([n, t]); } catch (e) { Dbg.err(e, 'Daily217.morning'); } }
    return out;
  },
};

// ---------- 幫我挑：夜裡帶誰出門、白天的冒險隊 ----------
const Mates217 = {
  // 等級高、體力夠的先挑；有事要到那裡辦的人排最前面
  score(id, area) { return State.lv(id) * (0.4 + Math.min(0.6, Ops.staPct(id))) + (P33.quest(id, area) ? 1000 : 0); },
  night() {
    const S = Explore.sel; if (!S) return;
    const max = Explore.maxMates(), L = State.joined().filter((id) => id !== 'player' && State.available(id) && P33.ok(id)).sort((a, b) => Mates217.score(b, S.area) - Mates217.score(a, S.area));
    const out = S.ids.length < max ? S.ids.filter((id) => L.includes(id)) : [];   // 還有空位就補滿；已經帶滿了就重挑
    for (const id of L) {
      if (out.length >= max) break;
      if (out.includes(id)) continue;
      const last = max > 1 && out.length === max - 1 && !['player', ...out].some(Delve.isHealer);   // 最後一個位子：還沒有人會療傷，就先找會療傷的
      const h = last && L.find((x) => !out.includes(x) && Delve.isHealer(x) && State.lv(x) >= State.lv(id) * 0.6);
      out.push(h || id);
    }
    if (String(out) === String(S.ids)) return UI.toast('就這幾位最合適');
    S.ids = out; Explore.openMates(S.area);
  },
  // 冒險隊：只從休息的人裡挑，挑到最有把握的那幾個
  delve() {
    const D = Delve.draft; if (!D) return;
    const t = D.slot != null ? Delve.today()[D.slot] : null, need = Math.max(DELVE.minSta, 50);
    const L = State.joined().filter((id) => id !== 'player' && G.companions[id].stamina >= need && ((t && t.ids.includes(id)) || (State.available(id) && !Delve.inTeam(id) && Rest166.isRest(id)))).sort((a, b) => State.lv(b) - State.lv(a));
    if (L.length < 2) return UI.toast('休息又有體力的人不到兩個', 'bad');
    let out = L.slice(0, 2), p = Delve.odds(D.area, D.fi, out);
    for (let n = 0; n < 12; n++) {   // 多帶一個、或換掉一個，哪樣比較有把握就照哪樣
      let top = p + 0.001, T = null;
      const go = (A) => { const v = Delve.odds(D.area, D.fi, A); if (v > top) { top = v; T = A; } };
      for (const id of L) { if (out.includes(id)) continue; if (out.length < Delve.maxSize()) go([...out, id]); out.forEach((_, j) => go(out.map((x, i) => (i === j ? id : x)))); }
      if (!T) break;
      out = T; p = top;
    }
    D.ids = out; Delve.modal();
  },
};

UI.onAct(['menu217undo', 'menu217full', 'auto217on', 'wear217', 'team217', 'team217off', 'rest217', 'daily217', 'daily217do', 'mate217', 'dv217'], function (a, ds, el, next) {
  if (a === 'menu217undo') return Menu217.undo();
  if (a === 'menu217full') { Auto217.st().full = +ds.v; return Menu164.open(); }
  if (a === 'auto217on') {
    if (ds.k === 'buy') MenuBuy128.auto().on = !!+ds.v; else Auto217.st().on[ds.k] = +ds.v;
    if (el.closest('.mz164-mod')) Menu164.open(); else { if (ds.k === 'buy') UI.renderTabBody(); Daily217.open(); }
    return;
  }
  if (a === 'wear217') return Wear217.put(ds.id);
  if (a === 'team217') return Wear217.team(document.querySelector('#modal.show .p33') ? () => Explore.openMates(Explore.sel.area) : null);
  if (a === 'team217off') { if (+ds.v) Wear217.off.add(ds.k); else Wear217.off.delete(ds.k); return Wear217.team(); }
  if (a === 'rest217') return Rest217.tap(ds.id);
  if (a === 'daily217') return Daily217.open();
  if (a === 'daily217do') return Daily217.one(ds.k);
  if (a === 'mate217') return Mates217.night();
  if (a === 'dv217') return Mates217.delve();
  return next();
}, 'ui-07.js');
// 開關帶到下一輪；採集派過誰、今天選誰休息只在這一輪有用
Cycle.onRecord(function (r) { const a = G && G.auto217; if (r && r.carry && a && typeof a === 'object') r.carry.auto217 = { on: Object.assign({}, a.on), full: a.full ? 1 : 0 }; }, 'ui-07.js');
Cycle.onApply(function (g, rec) { const a = rec && rec.carry && rec.carry.auto217; if (g && a && typeof a === 'object') g.auto217 = { on: Object.assign({}, a.on), full: a.full ? 1 : 0, loc: {} }; }, 'ui-07.js');
if (typeof window !== 'undefined') Object.assign(window, { Auto217, Menu217, Wear217, Rest217, Gather217, Daily217, Mates217 });

// ===== [v217forge] 打造成功、打造失敗的通知和動畫 =====
// 用途：作者 2026-12-27「打造成功/打造失敗要有特殊通知跟動畫」。按下「打造」「重鍛」（inn-06 的 Forge.go、Forge.reGo）以後跳這個畫面
//  ・冶煉師用遊戲裡的兩頭身小人（跟戰鬥畫面一樣，Pose39 的身體和手臂放大兩倍），站在鐵砧旁邊掄錘三下，第三下跳起來敲（作者 2026-12-27：不要真人比例）
//    三鎚的時間 Forge217.T.hit 對著 in_forge、in_forgefail 的聲音。成功：淬水冒白煙，裝備升上來，後面是那一階顏色的光；
//    失敗：第三鎚敲裂，斷成兩截，冒黑煙。重鍛失敗裝備不會壞，只是冷掉
//  ・動畫播的時候點一下就直接看結果。成功以後按「選人裝備」接著點頭像（Wear217.ask）；失敗可以「再打一次」（同一位冶煉師、同一種副材料）
//  ・結果早就算好了（Forge.make／reforge），這裡只演出來；畫面 114×72 點，放大三、四倍
//  ・v229：裝備升起來以後的慶祝、敲裂以後的反應，每位冶煉師各有自己的一段（SMITH229，在這支檔案的最後面）
const Forge217 = {
  T: { hit: [0.5, 0.84, 1.16], cool: 1.5, rise: 1.95, end: 2.35, gag: 2.1 },   // 秒：三鎚落下、淬水（失敗是裂開）、升起來、結束、失敗的橋段開始
  HEAT: ['#fff4c8', '#ffd460', '#ff9a34', '#e0521c', '#94301a', '#4c2c26'],   // 燒紅的顏色：白熱到快冷掉
  cur: null, raf: 0,
  rr(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); },
  // o：{ re: 重鍛, ok, who, k: w/a/t, d: 那件裝備, img: 圖示的 <img…>, tier, used, back, more, what, vid, again: 再打一次, home: 回打造視窗 }
  async show(o) {
    const S = Forge217.cur = Object.assign({ t: 0, t0: 0, last: 0, parts: [], hits: 0, shake: 0, done: false }, o);
    if (S.hand) { S.t = S.t0 = Forge217.T.hit[2] - 0.2; S.hits = 2; }   // v234：一錘一錘打完的，只演最後一鎚和淬水
    UI.modal(Forge217.html(S), Forge217.btns(S), { noClose: true, cls: `fg217-mod play ${S.ok ? 'ok' : 'bad'}` });
    const cv = document.querySelector('#modal .fg217-cv'); if (!cv) return;
    S.g = cv.getContext('2d'); S.g.imageSmoothingEnabled = false;
    const pic = (html) => { const m = String(html).match(/src="([^"]+)"/), im = new Image(); if (m) im.src = m[1]; return im.decode ? im.decode().then(() => im, () => null) : Promise.resolve(im); };
    S.icon = await pic(S.img);
    if (Forge217.cur !== S) return;
    S.hot = Forge217.HEAT.map((c) => Forge217.tint(S.icon, c)); S.cold = Forge217.tint(S.icon, null); S.dull = Forge217.tint(S.icon, '#857a72'); S.dark = Forge217.tint(S.icon, '#140c0a');
    cancelAnimationFrame(Forge217.raf); S.last = performance.now();
    const loop = (now) => {
      if (Forge217.cur !== S || !cv.isConnected) return;
      const dt = Math.min(0.05, Math.max(0, (now - S.last) / 1000)); S.last = now;
      Forge217.step(S, dt); Forge217.draw(S);
      Forge217.raf = requestAnimationFrame(loop);
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) Forge217.skip();   // 系統設成減少動態的人直接看結果
    Forge217.draw(S); Forge217.raf = requestAnimationFrame(loop);
  },
  // 圖示照原本的大小（16×16）畫一張；c：整張塗成這個顏色（燒紅的樣子）
  tint(im, c) {
    const v = document.createElement('canvas'); v.width = v.height = 16; const g = v.getContext('2d'); g.imageSmoothingEnabled = false;
    if (im) g.drawImage(im, 0, 0, 16, 16);
    if (c) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = c; g.fillRect(0, 0, 16, 16); g.globalAlpha = 0.3; g.fillStyle = '#fff8e0'; g.fillRect(0, 0, 16, 5); }
    return v;
  },
  playing() { const S = Forge217.cur; return !!S && !S.done && !!document.querySelector('#modal .fg217-mod'); },
  // 動畫播完（或點一下跳過）：字和按鈕出來
  finish(S) {
    if (S.done) return; S.done = true; S.t = Math.max(S.t, Forge217.end(S));
    const box = document.querySelector('#modal .fg217-mod'); if (!box) return;
    box.classList.remove('play');
    if (S.ok) Synth.sfx('fanfare');
  },
  // 這位冶煉師自己的那一段（[v229forge]）；end 是整段演完的時間
  own(S) { const Q = SMITH229[S.who] || SMITH229.player; return S.ok ? Q.ok : Q.bad; },
  end(S) { return S.ok ? Forge217.T.end : Forge217.T.gag + Forge217.own(S).d; },
  skip() { const S = Forge217.cur; if (!S || S.done) return; S.parts = []; S.hits = 3; S.shake = 0; S.t = Forge217.end(S); Forge217.finish(S); },
  tap(e) { e.preventDefault(); e.stopPropagation(); if (Forge217.cur.t - Forge217.cur.t0 > 0.25) Forge217.skip(); },   // 剛跳出來的那一下是按「打造」連點到的，不算
  spark(S, n, x, y) {
    for (let i = 0; i < n; i++) { const a = -Math.PI * (0.08 + Math.random() * 0.84), v = 26 + Math.random() * 58; S.parts.push({ k: 's', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, d: 0.28 + Math.random() * 0.34 }); }
  },
  smoke(S, n, x, y, c) { for (let i = 0; i < n; i++) S.parts.push({ k: 'c', c, x: x + (Math.random() - 0.5) * 16, y: y - Math.random() * 3, vx: (Math.random() - 0.5) * 9, vy: -11 - Math.random() * 14, t: -Math.random() * 0.3, d: 0.6 + Math.random() * 0.6, r: 1.5 + Math.random() * 2 }); },
  step(S, dt) {
    const T = Forge217.T, t0 = S.t; S.t += dt; S.shake = Math.max(0, S.shake - dt * 14);
    while (S.hits < 3 && S.t >= T.hit[S.hits]) {
      S.hits++; S.shake = S.hits; S.flash = 0.09;
      if (S.hits === 1) Act180.done(S.ok ? 'in_forge' : 'in_forgefail', 1, 0, !S.ok);   // 三鎚是同一個聲音，對著 T.hit
      else if (S.hits === 3 && S.hand) Act180.done(S.ok ? 'in_quench' : 'in_quenchbad', 1, 0, !S.ok);
      if (S.ok || S.hits < 3) Forge217.spark(S, 10 + S.hits * 7 + (S.ok && S.hits === 3 ? S.tier * 3 : 0), 62, 52);
      else Forge217.spark(S, 5, 62, 52);
    }
    S.flash = Math.max(0, (S.flash || 0) - dt);
    if (t0 < T.cool && S.t >= T.cool) Forge217.smoke(S, S.ok ? 20 : 14, 62, 52, S.ok ? '#eef4f4' : '#4a4644');
    const Q = Forge217.own(S), q0 = S.ok ? T.rise : T.gag, u0 = t0 - q0, u = S.t - q0;
    for (const [q, n, v] of Q.snd || []) if (u0 < q && u >= q) Act180.say(n, v || 1);
    for (const [q, f] of Q.at || []) if (u0 < q && u >= q) f(S);
    if (S.done && !S.ok && !Q.clean && Math.random() < dt * 5) Forge217.smoke(S, 1, 62, 50, '#6a6664');
    for (const p of S.parts) { p.t += dt; if (p.t < 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 's' || p.g) p.vy += (p.g || 150) * dt; else p.r += dt * 2; }
    S.parts = S.parts.filter((p) => p.t < p.d);
    if (!S.done && S.t >= Forge217.end(S)) Forge217.finish(S);
  },
  // ---------- 畫 ----------
  BRICK: null,
  // 後面的鐵匠房：磚牆、爐子、工具架、水桶（不會動的先畫好一張）。整張左右翻過來畫：爐子在右邊，左邊留給人站
  room() {
    if (Forge217.BRICK) return Forge217.BRICK;
    const v = document.createElement('canvas'); v.width = 114; v.height = 72; const g = v.getContext('2d'), r = (x, y, w, h, c) => Forge217.rr(g, x, y, w, h, c);
    g.translate(114, 0); g.scale(-1, 1);
    r(0, 0, 114, 54, '#33241f');
    for (let y = 0; y < 54; y += 6) for (let x = (y / 6) % 2 ? -7 : 0; x < 114; x += 14) { r(x, y, 13, 5, (x * 7 + y * 5) % 4 ? '#3d2b25' : '#46322a'); r(x, y, 13, 1, '#4d382f'); }
    r(0, 52, 114, 20, '#2a1d18'); r(0, 52, 114, 1, '#1a110e'); for (let x = -4; x < 114; x += 19) r(x, 55 + (x % 3), 16, 1, '#382821'); for (let x = 5; x < 114; x += 23) r(x, 63, 14, 1, '#382821');
    // 爐子
    r(3, 0, 26, 24, '#4a3832'); r(3, 0, 2, 24, '#5e4840'); r(27, 0, 2, 24, '#33241f'); for (let y = 4; y < 24; y += 5) r(3, y, 26, 1, '#382821');
    for (let y = 24; y < 58; y++) { const w = y < 27 ? 16 : 18; r(16 - w + 1, y, w * 2 - 2, 1, (y - 24) % 6 === 5 ? '#3a2a24' : '#5c463c'); r(16 - w + 1, y, 2, 1, '#7a5e50'); r(16 + w - 3, y, 2, 1, '#40302a'); }
    r(0, 23, 33, 2, '#7a5e50'); r(0, 57, 34, 2, '#1a110e');
    for (let y = 33; y < 55; y++) { const w = y < 37 ? 5 + (y - 33) * 1.5 : 10.5; r(16 - w - 1, y, w * 2 + 2, 1, '#2a1a16'); r(16 - w, y + 1, w * 2, 1, '#160b08'); }
    // 工具架：鉗子、小錘、鋸條
    r(84, 9, 27, 2, '#6a4a30'); r(84, 9, 27, 1, '#8a6444'); r(84, 11, 27, 1, '#1e1411');
    r(88, 11, 1, 13, '#5a5a62'); r(91, 11, 1, 13, '#5a5a62'); r(88, 16, 4, 1, '#7c7c86'); r(87, 23, 2, 3, '#7c7c86'); r(91, 23, 2, 3, '#7c7c86');
    r(98, 11, 1, 12, '#7a5432'); r(96, 21, 5, 4, '#6a6a74'); r(96, 21, 5, 1, '#8c8c98'); r(105, 11, 4, 13, '#7c7c86'); r(105, 11, 1, 13, '#a0a0ac'); for (let y = 12; y < 24; y += 2) r(108, y, 1, 1, '#33241f');
    // 淬水的桶子
    r(90, 45, 18, 17, '#7a5432'); for (const x of [90, 96, 102]) r(x, 45, 1, 17, '#96693f'); r(107, 45, 1, 17, '#4e3420'); r(90, 49, 18, 1, '#4a4a52'); r(90, 57, 18, 1, '#4a4a52'); r(91, 44, 16, 2, '#4a86a8'); r(93, 44, 6, 1, '#8cc4dc'); r(88, 62, 22, 1, '#1a110e');
    return Forge217.BRICK = v;
  },
  // ---------- 冶煉師：兩頭身小人。單位是「格」，一格 2 點，左上角 (0,0) 是頭頂那一排，腳在第 17 排 ----------
  // m 身體（idle 站、wind 往後蓄力、act 往前跨）；h 拿錘的手、a 錘子的角度（0 往右、-90 往上）；l 另一隻手；x、y 整個人挪幾格；shut 閉眼；bk 錘子在頭後面
  POSE: {
    ready: { m: 'idle', h: [11, 11], a: -45, l: [2, 13] },
    up: { m: 'wind', h: [11, 8], a: -100, l: [1, 10], bk: 1 },
    swing: { m: 'idle', h: [11, 8], a: -45, l: [1, 12], arc: 1 },
    hit: { m: 'act', h: [11, 10], a: 0, l: [1, 12], y: 1, shut: 1 },
    back: { m: 'act', h: [11, 9], a: -22, l: [1, 12] },
    lift: { m: 'idle', h: [10, 7], a: -90, l: [2, 12] },
    look: { m: 'idle', h: [11, 13], a: -45, l: [2, 13] },
    sad: { m: 'wind', h: [12, 10], a: 90, l: [2, 13], shut: 1 },   // 拄著錘子低頭
  },
  pose(S) {
    if (S.pose) return S.pose(S);   // v234：一錘一錘打的時候自己決定姿勢（Hand234.pose）
    const T = Forge217.T, H = T.hit, t = S.t, P = Forge217.POSE; let p = t < 0.14 ? P.ready : P.up, x = 0, y = 0;
    for (const h of H) if (t >= h - 0.07) p = t < h ? P.swing : t < h + 0.09 ? P.hit : t < h + 0.14 ? P.back : t < h + 0.19 ? P.lift : P.up;
    if (t >= H[2] - 0.17 && t < H[2]) y = -Math.round(4 * Math.sin((t - H[2] + 0.17) / 0.17 * Math.PI));   // 第三鎚跳起來敲
    if (t >= H[2] + 0.12) p = P.back;
    if (S.ok) {
      if (t >= T.cool) p = P.look;
    } else if (t >= T.cool + 0.06) { p = P.sad; x = -Math.min(3, Math.floor((t - T.cool) * 12)); }
    return Object.assign({ x: 0, y: 0 }, p, { x: x, y: y + (p.y || 0) });
  },
  // 錘子，一格一格的：u 是握把往錘頭的方向，v 是錘頭的長邊
  HAMMER: ['......kkk.', '.....kwwmk', '.....kwmmk', 'cbbbbbwmmk', '.....kmmmk', '.....kmmdk', '......kkk.'],
  hammer(g, hx, hy, deg, cell) {
    const C = { b: '#a8743f', c: '#d8b078', k: '#22242c', w: '#a8b0bc', m: '#6c737e', d: '#4c525c' }, M = Forge217.HAMMER, cs = Math.cos(deg * Math.PI / 180), sn = Math.sin(deg * Math.PI / 180);
    for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) {
      const c = C[(M[Math.round(-x * sn + y * cs) + 3] || '')[Math.round(x * cs + y * sn) + 1]];
      if (c) cell(hx + x, hy + y, c);
    }
  },
  // 畫人。front 有給的話，先畫身體，再呼叫 front（鐵砧和裝備），最後才畫錘子和掄錘的手
  man(g, S, front) {
    const look = LOOKS[S.who] || LOOKS.player, p = Forge217.cp = Forge217.pose(S), k = 2, X = 26 + p.x * k, Y = 29 + p.y * k;
    const sx = p.m === 'wind' ? -1 : p.m === 'act' ? 1 : 0, sy = p.m === 'wind' ? 1 : 0, AX = X + sx * k, AY = Y + sy * k;   // 身體往前往後的時候，手臂跟著
    const img = Pose39.body(look, p.m, S.who), big = img._wide || img, off = img._wide ? 2 : 0, ops = Pose39.ops(S.who, look, { m: 'forge217', ph: 'act', k: 0 });
    const cell = (x, y, c) => Forge217.rr(g, AX + x * k, AY + y * k, k, k, c), [hx, hy] = Forge217.hand;
    g.globalAlpha = 0.45; Forge217.rr(g, 28 + p.x * k + (p.y < 0 ? 2 : 0), 64, p.y < 0 ? 18 : 22, 2, '#0c0705'); g.globalAlpha = 1;
    if (p.bk) Forge217.hammer(g, hx, hy, p.a, cell);
    g.drawImage(big, 0, 0, big.width, 18, X - off * k, Y, big.width * k, 18 * k);
    if (p.shut) {   // 閉眼：眼睛那幾格塗成皮膚，最下面留一條線（跟 Life32.spr 一樣）
      const R = big._rows || [], eye = []; for (let y = 6; y < 11; y++) for (let x = 0; x < (R[y] || '').length; x++) if ('eEy'.includes(R[y][x])) eye.push([x, y]);
      const xs = [...new Set(eye.map((e) => e[0]))], low = Math.max(...eye.map((e) => e[1])), skin = look.skin || '#f6d3b3';
      if (xs.length === 2) for (const [x, y] of eye) Forge217.rr(g, X + (x - off) * k, Y + y * k, k, k, y === low ? PX.shade(skin, -0.5) : skin);
    }
    Pose39.paint(g, ops, 'f', AX, AY, k);
    if (front) front();
    if (p.arc) for (let a = -112; a <= -52; a += 5) { g.globalAlpha = 0.12 + (a + 112) * 0.007; cell(Math.round(8 + Math.cos(a * Math.PI / 180) * 11), Math.round(10 + Math.sin(a * Math.PI / 180) * 10), '#fff8e0'); }   // 揮下來的殘影
    g.globalAlpha = 1;
    if (!p.bk) Forge217.hammer(g, hx, hy, p.a, cell);
    Pose39.paint(g, ops, 'b', AX, AY, k);
  },
  // 光芒：十二道，顏色是那一階的；轉的時候一格一格轉
  rays(g, S, cx, cy, a, R = 52) {
    const c = (TIERS[S.tier] || TIERS[1]).color, off = Math.floor(S.t * 6) * 0.052;
    g.fillStyle = PX.shade(c, 0.25);
    for (let y = 0; y < 72; y++) for (let x = 0; x < 114; x++) {
      const dx = x - cx, dy = (y - cy) * 1.05, r = Math.hypot(dx, dy); if (r < 9 || r > R) continue;
      const k = (((Math.atan2(dy, dx) + off) / (Math.PI * 2) * 12) % 1 + 1) % 1; if (k > 0.42) continue;
      if (r > R - 18 && (x + y) % 2) continue;   // 外圈用網點淡掉
      g.globalAlpha = a * (r < 22 ? 0.75 : 0.5); g.fillRect(x, y, 1, 1);
    }
    g.globalAlpha = 1;
  },
  // 鐵砧和上面的東西：鐵條敲成那件裝備的樣子
  anvil(g, S, sg, dead) {
    const T = Forge217.T, t = S.t, n = S.hits, r = (x, y, w, h, c) => Forge217.rr(g, x, y, w, h, c);
    r(53, 65, 18, 5, '#5a3c26'); r(53, 65, 18, 1, '#7c5636'); r(57, 66, 1, 4, '#452c1b'); r(65, 66, 1, 4, '#452c1b'); r(50, 70, 24, 1, '#160e0b');
    r(46, 57, 32, 3, '#70707c'); r(46, 57, 32, 1, '#b4b4c2'); r(76, 58, 5, 1, '#70707c'); r(76, 57, 5, 1, '#b4b4c2'); r(51, 60, 22, 1, '#50505c'); r(56, 61, 12, 2, '#464650'); r(52, 63, 20, 2, '#5c5c68'); r(52, 63, 20, 1, '#7a7a88');
    if ((S.ok && t >= T.rise) || S.hide) return;
    const lie = (im, h) => { if (im) g.drawImage(im, 0, 0, 16, 16, 53, 57 - h, 18, h); };
    if (dead) {
      const cool = sg(T.cool, T.cool + 0.6), im = S.hot[Math.min(5, 3 + Math.floor(cool * 3))];
      if (S.re) { lie(im, 9); g.globalAlpha = cool; lie(S.cold, 9); g.globalAlpha = 1; }
      else {
        const half = (sx, x, y) => { for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(S.dark, sx, 0, 8, 16, x + a, y + b, 9, 9); g.drawImage(cool < 1 ? im : S.dull, sx, 0, 8, 16, x, y, 9, 9); };
        const a = sg(T.cool, T.cool + 0.12), u = sg(T.cool, T.cool + 0.4), b = sg(T.cool + 0.4, T.cool + 0.6);
        half(0, Math.round(53 - a * 3), 48);
        S.off = [Math.round(62 + u * 20 + b * 4), Math.round(48 + 14 * u * u - 18 * u * (1 - u) - 8 * b * (1 - b)), half];   // 先記著，畫完鐵砧前面的東西再畫
      }
    } else if (S.ok && t >= T.cool) { const c = sg(T.cool, T.rise); lie(S.hot[Math.min(5, 1 + Math.floor(c * 5))], 9); g.globalAlpha = c; lie(S.cold, 9); g.globalAlpha = 1; }
    else if (S.re || n >= 2) lie(S.hot[n >= 3 ? 0 : S.re ? 3 - n : 2], n >= 3 ? 9 : 10);
    else { const w = 15 + n * 4, h = 5 - n; r(62 - w / 2, 57 - h, w, h, Forge217.HEAT[2]); r(62 - w / 2, 57 - h, w, 1, Forge217.HEAT[1]); r(62 - w / 2, 56, w, 1, Forge217.HEAT[3]); }
    if (!S.ok && n >= 3 && !S.re && t < T.cool + 0.12) for (const [x, y, w] of [[62, 48, 1], [61, 50, 2], [62, 52, 1], [63, 53, 1], [61, 54, 2], [62, 56, 1]]) r(x, y, w, 2, '#1a0c08');   // 裂痕
    if (!dead) BGX.glow(g, 62, 53, 17 + (S.flash ? 8 : 0), '#ff9a34', t >= T.cool ? 0.3 * (1 - sg(T.cool, T.rise)) : 0.38);
  },
  draw(S) {
    const g = S.g, T = Forge217.T, t = S.t, r = (x, y, w, h, c) => Forge217.rr(g, x, y, w, h, c); if (!g) return;
    const sg = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), dead = !S.ok && t >= T.cool, up = S.ok ? sg(T.rise, T.end - 0.05) : 0;
    const Q = Forge217.own(S), u = t - (S.ok ? T.rise : T.gag), act = u >= 0, C = Cook228;   // act：輪到這位冶煉師自己的那一段
    S.hide = act && !!Q.hide && Q.hide(u); S.off = null;
    g.save(); g.globalAlpha = 1; g.clearRect(0, 0, 114, 72);
    try {
      if (S.shake > 0.3) g.translate(0, Math.round(S.shake) % 2 ? 1 : 0);
      if (act && Q.tilt) { g.drawImage(Forge217.room(), 0, 0); g.translate(57, 60); g.rotate(Q.tilt(u)); g.translate(-57, -60); }
      g.drawImage(Forge217.room(), 0, 0);
      // 爐火
      const f = Math.floor(t * 9), hi = (dead ? 0.45 : 1) * (act && Q.fire ? Q.fire(u) : 1);
      r(87, 46, 21, 9, '#a8300e'); for (let i = 0; i < 7; i++) { const h = (3 + ((f * 5 + i * 7) % 6)) * hi; r(87 + i * 3, 52 - h, 3, h + 2, '#f06a1c'); r(88 + i * 3, 53 - h * 0.6, 1, h * 0.6 + 1, '#ffd060'); }
      if (hi) BGX.glow(g, 97, 46, dead ? 20 : 30, '#ff7a28', dead ? 0.16 : 0.34 + 0.05 * Math.sin(t * 9));
      const anv = () => Forge217.anvil(g, S, sg, dead);
      if (!act) Forge217.man(g, S, anv);
      else if (S.ok) { if (!Q.anvil) anv(); }
      else { g.globalAlpha = 0.3; r(-6, -6, 126, 84, '#0c1018'); g.globalAlpha = 1; if (Q.back) Q.back(g, S, u, C); if (Q.p) C.who(g, S, S.who, Object.assign({ x: 20 }, Q.p(u, S))); if (Q.anvil) Q.anvil(g, S, u, anv); else anv(); }
      if (S.flash) { r(54, 51, 17, 1, '#fff6d0'); r(62, 44, 1, 14, '#fff6d0'); r(59, 49, 7, 5, '#fffbe8'); for (const [x, y] of [[57, 46], [67, 46], [58, 55], [68, 55]]) r(x, y, 1, 1, '#ffd060'); }
      if (dead) {
        if (!act) { g.globalAlpha = 0.3 * sg(T.cool, T.cool + 0.4); r(0, -1, 114, 74, '#0c1018'); g.globalAlpha = 1; }   // 火光弱了，房間暗下來（演自己那一段的時候只有後面的房間暗）
        if (t > T.cool + 0.45 && !act) { const y = 33 + Math.min(3, Math.floor((t - T.cool - 0.45) * 5)) * 2; r(42, y, 4, 4, '#8cc4dc'); r(42, y - 2, 2, 2, '#c8e8f4'); }   // 一滴汗
      }
      if (dead && S.off) S.off[2](8, S.off[0], S.off[1] + (act && Q.half ? Q.half(u) : 0));
      if (dead && act && Q.front) Q.front(g, S, u, C);
      // 升起來：房間暗下去，後面是光，冶煉師在旁邊舉手
      if (up) {
        g.globalAlpha = 0.62 * up; r(0, -1, 114, 74, '#140a06'); g.globalAlpha = 1;
        const cx = 62 + up * 16, cy = 53 - up * 28, big = up < 0.35 ? 1 : 2, z = 16 * big + (up > 0.35 && up < 0.7 ? 3 : 0);
        Forge217.rays(g, S, 78, 25, up);
        if (Q.back) Q.back(g, S, u, C);
        C.who(g, S, S.who, Object.assign({ x: 26 - Math.round(up * 8), y: 65 - Math.round(3 * Math.sin(up * Math.PI)) }, Q.p(u, S)));
        if (Q.anvil) Q.anvil(g, S, u, anv);
        BGX.glow(g, cx, cy, 20 + up * 6, PX.shade((TIERS[S.tier] || TIERS[1]).color, 0.45), 0.6 * up);
        g.drawImage(S.cold, 0, 0, 16, 16, Math.round(cx - z / 2), Math.round(cy - z / 2 + (S.done ? Math.sin(t * 2.4) : 0)), z, z);
        const N = 3 + S.tier; for (let i = 0; i < N; i++) { const k = (t * 0.9 + i * 0.618) % 1, a = i * 2.4 + Math.floor(t * 0.9 + i * 0.618) * 1.7, x = 78 + Math.cos(a) * (21 + (i % 3) * 5), y = 25 + Math.sin(a) * (14 + (i % 2) * 5); if (k > 0.5) continue; r(x, y, 1, 1, '#ffffff'); if (k > 0.12 && k < 0.38) { r(x - 1, y, 3, 1, '#fff4c8'); r(x, y - 1, 1, 3, '#fff4c8'); r(x, y, 1, 1, '#ffffff'); } }
        if (Q.front) Q.front(g, S, u, C);
      }
      for (const p of S.parts) {
        if (p.t < 0) continue; const k = p.t / p.d;
        if (p.k === 's') r(p.x, p.y, 1, 1, k < 0.3 ? '#fff6c8' : k < 0.6 ? '#ffc040' : k < 0.85 ? '#ff7a28' : '#94301a');
        else if (p.k === 'b') r(p.x, p.y, p.s, p.s, p.c);
        else { g.globalAlpha = 0.55 * (1 - k); BGX.disc(g, Math.round(p.x), Math.round(p.y), Math.max(1, Math.round(p.r)), p.c); g.globalAlpha = 1; }
      }
    } catch (e) { Dbg.err(e, 'v217forge'); } finally { g.restore(); }
  },
  // ---------- 字和按鈕 ----------
  slot(k) { return { w: 'weapon', a: 'armor', t: 'trinket' }[k]; },
  html(S) {
    const wn = Auto217.name(S.who), nm = U.esc(S.d.name), w = S.re ? '重鍛' : '打造', say = U.esc(Gender.tx(Forge217.own(S).line, 'narr'));
    const res = S.ok ? `<p class="fg217-by">${say}</p><div class="fg217-n"><b>${nm}</b>${Tier.badge(S.tier)}</div>
        ${Shop39.rows(Forge217.slot(S.k), S.d, '')}${S.more.map((x) => `<p class="fg217-m">${U.esc(x)}</p>`).join('')}`
      : `<p class="fg217-by">${say}</p><div class="fg217-n"><b>${nm}</b></div>
        <div class="fg217-u"><i>用掉了</i>${S.used.map(([k, n]) => `<span>${k === 'money' ? '' : Forge.icon(k)}${k === 'money' ? `${U.n(n)} 文` : `${Forge.name(k)} ${n}`}</span>`).join('')}</div>
        ${S.back ? '<p class="fg217-m">還好礦石一塊都沒少</p>' : ''}${S.re ? '<p class="fg217-m">裝備沒有壞</p>' : ''}${S.up ? `<p class="fg217-m">${U.esc(S.up)}</p>` : ''}<p class="fg217-h">${S.p > S.p0 ? '下次會更有把握，成功率' : '這次運氣不好，成功率還是'} <b>${S.p}%</b></p>`;
    return `<div class="fg217-scene"><canvas class="fg217-cv" width="114" height="72" aria-hidden="true"></canvas><div class="fg217-rib"><b>${w}${S.ok ? '成功' : '失敗'}</b></div></div><div class="fg217-low"><div class="fg217-res" aria-live="polite">${res}</div><p class="fg217-wait">${wn}正在${S.re ? '重鍛' : '打'}「${U.esc(S.base || S.d.name)}」<small>點一下直接看結果</small></p></div>`;
  },
  close(fn) { return () => { Forge217.cur = null; cancelAnimationFrame(Forge217.raf); UI.closeModal(); if (fn) fn(); }; },
  btns(S) {
    if (!S.ok) return [{ text: '返回', keep: true, fn: Forge217.close(S.home) }, { text: S.lack ? '材料不夠' : '再打一次', cls: 'primary', keep: true, disabled: !!S.lack, fn: Forge217.close(S.again) }];
    const slot = Forge217.slot(S.k), who = Wear217.who(slot, S.vid);
    return who.length && Wear217.spare(slot, S.vid) > 0 ? [{ text: '先收著', keep: true, fn: Forge217.close() }, { text: '選人裝備', cls: 'primary', keep: true, fn: Forge217.close(() => Wear217.ask(slot, S.vid, '')) }] : [{ text: S.re ? '好' : '收進庫房', cls: 'primary', keep: true, fn: Forge217.close() }];
  },
};
// 冶煉師的兩隻手（Pose39.ops 會叫這一段）：掄錘的那隻記在後層，等鐵砧、裝備、錘子都畫好再疊上去
POSE39_MOTIONS.forge217 = (d) => {
  const p = Forge217.cp; d.armTo('L', p.l[0], p.l[1]);
  d.back(() => { const h = d.armTo('R', p.h[0], p.h[1]); Forge217.hand = [h.x, h.y]; });
};
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', (e) => { if (Forge217.playing()) Forge217.tap(e); }, true);
  document.addEventListener('keydown', (e) => { if (['Enter', ' ', 'Escape'].includes(e.key) && Forge217.playing()) Forge217.tap(e); }, true);
}
if (typeof window !== 'undefined') Object.assign(window, { Forge217 });

// ===== [v228keep] 留給晚上的食材：設好每樣（或每道菜）要留幾份，白天營業不會賣掉 =====
// 用途：菜單頁右上和採買頁的「留食材」；存在 G.keep228 = { ing, dish }，扣份數的地方在 state.js 的 State.keepMap／State.free
// - 可以照菜留（那道菜的材料一次留好幾份）也可以照食材留，兩邊加在一起算。設一次就一直有效，帶到下一輪。
// - 開門前和營業中：菜單的「可做幾份」、客人點菜、貓叼肉、自動排菜都不會算到留起來的。打烊以後就能用。
// - 「購買不足的材料」和「每天自動買」會把留的份數一起補足（自動買只買菜市場的，行商的不買）。
const Keep228 = {
  MAX: 99, tab: 'dish', order: null,
  // 要改的時候才建，沒設過的存檔不多這個欄位
  st() { const K = G.keep228 && typeof G.keep228 === 'object' ? G.keep228 : (G.keep228 = {}); if (!K.ing) K.ing = {}; if (!K.dish) K.dish = {}; return K; },
  get(kind, id) { const K = G.keep228; return (K && K[kind] && K[kind][id]) || 0; },
  set(kind, id, n) {
    const K = Keep228.st(); n = Math.max(0, Math.min(Keep228.MAX, Math.floor(+n) || 0));
    if (n) K[kind][id] = n; else delete K[kind][id];
  },
  count() { return Object.keys(State.keepMap()).length; },
  btn() { const n = Keep228.count(); return `<button class="btn sm${n ? ' on' : ''}" data-act="keep228">留食材${n ? ` ${n}` : ''}</button>`; },
  chip() { const n = Keep228.count(); return `<button class="fchip ${n ? 'on' : ''}" data-act="keep228">留食材${n ? `<small>${n} 樣</small>` : ''}</button>`; },
  // 這一頁要列的：設過的排最前面，其他照現在做得出來的、有庫存的。打開或換頁的時候才排，按加減的時候位置不動
  list(kind) {
    const has = (id) => (Keep228.get(kind, id) ? 1 : 0);
    if (kind === 'dish') {
      const fav = Dish39.favMap(), can = {};
      const L = Object.keys(G.recipes).filter((r) => RECIPE[r]);
      for (const r of L) can[r] = State.canMake(r, 1, true) ? 1 : 0;
      return L.sort((a, b) => has(b) - has(a) || can[b] - can[a] || (fav[b] ? 1 : 0) - (fav[a] ? 1 : 0) || RECIPE[b].tier - RECIPE[a].tier);
    }
    const P = (G.market && G.market.prices) || {};
    return Object.keys(INGREDIENTS).filter((k) => (G.stock[k] || 0) > 0 || has(k) || P[k] != null).sort((a, b) => has(b) - has(a) || ((G.stock[b] || 0) > 0) - ((G.stock[a] || 0) > 0));
  },
  // 名字下面那一行：菜寫用料，食材寫庫存；不夠留的標紅
  sub(kind, id, keeps) {
    if (kind === 'ing') { const have = G.stock[id] || 0, all = keeps[id] || 0; return `<small class="${all > have ? 'red' : ''}">庫存 ${have}${all && all !== Keep228.get('ing', id) ? `・連同菜共留 ${all}` : ''}</small>`; }
    return `<small>${Object.keys(RECIPE[id].ing).map((k) => { const have = G.stock[k] || 0; return `<i class="${(keeps[k] || 0) > have || have < RECIPE[id].ing[k] ? 'red' : ''}">${INGREDIENTS[k].name} ${have}</i>`; }).join('、')}</small>`;
  },
  row(kind, id, keeps) {
    const n = Keep228.get(kind, id), D = kind === 'dish' ? RECIPE[id] : INGREDIENTS[id];
    const b = (d, t, w) => `<button class="btn b49-pm" data-act="keep228n" data-k="${kind}" data-id="${id}" data-d="${d}" ${(d < 0 ? n <= 0 : n >= Keep228.MAX) ? 'disabled' : ''} aria-label="${D.name}${w}">${t}</button>`;
    return `<div class="kp228-r${n ? ' on' : ''}" data-k="${kind}" data-id="${id}">${iconImg(id, 24)}<span class="kp228-n"><b>${D.name}${kind === 'dish' ? Mk152.boss(id) : ''}</b>${Keep228.sub(kind, id, keeps)}</span>${b(-1, '－', '少留一份')}<b class="b49-n">${n}</b>${b(1, '＋', '多留一份')}</div>`;
  },
  // 視窗上面那一行：一共留了什麼、哪幾樣還缺。固定一行高，太多就左右拉，免得加了一樣下面的格子就往下跳
  headHTML(lack) {
    const keeps = State.keepMap(), ks = Object.keys(keeps), miss = {};
    if (!ks.length) return '<span>設好的份數，白天營業不會賣掉。</span>';
    for (const x of lack) miss[x.k] = x.can < x.lack ? '買不到' : `缺 ${x.lack}`;
    return ks.map((k) => `<span>${iconImg(k, 18)}${INGREDIENTS[k].name} ${keeps[k]}${miss[k] ? `<i class="red">${miss[k]}</i>` : ''}</span>`).join('');
  },
  bodyHTML() {
    const kind = Keep228.tab, keeps = State.keepMap(), L = Keep228.order || (Keep228.order = Keep228.list(kind));
    const lack = MenuBuy128.plan(0), cost = MenuBuy128.cost(lack);
    const seg = [['dish', '照菜留'], ['ing', '照食材留']].map(([k, t]) => `<button class="btn sm ${k === kind ? 'on' : ''}" data-act="keep228tab" data-k="${k}" aria-pressed="${k === kind}">${t}</button>`).join('');
    const buy = cost ? `<button class="btn sm kp228-buy" data-act="keep228buy" ${UI.why(MenuBuy128.money() < cost ? '銀兩不足' : '')}>把缺的買齊（${cost.toLocaleString()} 文）</button>` : '';
    return `<div class="kp228-top"><div class="kp228-h">${Keep228.headHTML(lack)}</div><div class="kp228-seg"><span class="s43-seg">${seg}</span>${buy}</div></div><div class="kp228-g">${L.map((id) => Keep228.row(kind, id, keeps)).join('')}</div>`;
  },
  open(kind) {
    if (kind) Keep228.tab = kind;
    Keep228.order = null;
    UI.modal(`<h2>留給晚上的食材</h2><div class="kp228">${Keep228.bodyHTML()}</div>`, [
      { text: '全部不留', keep: true, fn: () => { delete G.keep228; Keep228.draw(); } },
      { text: '完成', cls: 'primary' },
    ], { wide: true, cls: 'kp228-modal', onClose: () => { if (Game.phase === 'prep') { UI.renderTabBody(); UI.renderFeedPrep(); } } });
  },
  // 重畫視窗：捲到哪裡、選到哪個按鈕都留著
  draw() {
    const el = document.querySelector('#modal .kp228'); if (!el) return;
    const h0 = el.querySelector('.kp228-h'), x = h0 ? h0.scrollLeft : 0, f = document.activeElement, sel = f && el.contains(f) && f.dataset.act === 'keep228n' ? `[data-act=keep228n][data-id="${f.dataset.id}"][data-d="${f.dataset.d}"]` : null;
    el.innerHTML = Keep228.bodyHTML();
    el.querySelector('.kp228-h').scrollLeft = x;
    const b = sel && el.querySelector(sel); if (b) b.focus({ preventScroll: true });
  },
};
if (typeof window !== 'undefined') window.Keep228 = Keep228;
UI.onAct(['keep228', 'keep228n', 'keep228tab', 'keep228buy'], function (a, ds) {
  if (a === 'keep228') return Keep228.open();
  if (a === 'keep228tab') { Keep228.tab = ds.k === 'ing' ? 'ing' : 'dish'; Keep228.order = null; Keep228.draw(); document.querySelector('#modal .modal-body').scrollTop = 0; return undefined; }
  if (a === 'keep228buy') {
    const r = MenuBuy128.buy(0);
    if (r) { Act180.done('in_goods'); UI.toast(`買好了，花了 ${U.n(r.cost)} 文。`, 'good'); UI.renderTop(); }
    return Keep228.draw();
  }
  if (ds.k !== 'dish' && ds.k !== 'ing') return undefined;
  Keep228.set(ds.k, ds.id, Keep228.get(ds.k, ds.id) + (+ds.d || 0));
  return Keep228.draw();
}, 'v228keep');
Cycle.onRecord(function (r) { if (r && r.carry && G && G.keep228) r.carry.keep228 = JSON.parse(JSON.stringify(G.keep228)); }, 'v228keep');
Cycle.onApply(function (g, rec) { const a = rec && rec.carry && rec.carry.keep228; if (a && typeof a === 'object') g.keep228 = JSON.parse(JSON.stringify(a)); }, 'v228keep');

// ===== [v228cook] 研發新菜、製藥的動畫：做成了菜（藥）從鍋裡升起來，失敗了演一小段好笑的 =====
// 用途：作者 2026-12-28「製藥跟菜研發也都加上跟冶煉類似的動畫，研發失敗會有好笑的動畫例如阿蓮倒掉、白墨來吃掉等等，製藥失敗也會有類似」
//  ・研發頁按「試做」（ui.js 的 UI.doResearch）、製藥頁的試配和「配藥」（ui-04 的 Brew49.done）都走這裡；沒用掉材料的（材料不夠、配法放錯頁）不演
//  ・小人、手臂、發光、火星、冒煙沿用打造動畫（[v217forge] 的 Forge217、Pose39 放大兩倍），畫面一樣 114×72 點；點一下直接看結果
//  ・失敗的橋段在 GAG：cond 是演得了的條件（那個人在店裡、材料裡有辣的），line 是結果頁上那句話。剛演過的兩段先不演。
//    v229（同一天「再加上更多失敗動畫」）：研發 26 段、製藥 18 段；動物、齒輪、蘑菇這些小東西也給打造的橋段（[v229forge]）用
//    還少一味、太雜這類提示照樣寫在結果頁；純笑話的那幾句換成橋段自己的話，手札和製作頁記的也是同一句
//  ・成功的橋段在 CHEER（v231，作者 2026-12-28「製藥跟研發成功也加成功動畫」）：研發 27 段、製藥 17 段。菜（藥）升起來以後放在灶上，演 d 秒才出結果；
//    平常照方配藥不多等，結果頁先出來，橋段在上面繼續演。做出早就會的菜不演
const Cook228 = {
  T: { res: 1.75, rise: 1.8, end: 2.3, gag: 2.05 },   // 秒：揭曉、升起來、成功的結束、失敗的橋段開始
  cur: null, raf: 0, last: [], lastOk: [], cp: null, hand: null,
  rr(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); },
  here(id) { return State.joined().includes(id) && State.available(id); },
  // ---------- 開始 ----------
  // 研發和試配：res 是 State.research 的結果，ids 是放下去的材料。回傳要給畫面的那一包；純笑話的失敗訊息在這裡換成橋段的話
  plan(res, ids, brew) {
    const who = brew && Cook228.here('baizhi') ? 'baizhi' : 'player', m = res.msg || '';
    const S = { brew: !!brew, ok: !!res.ok, known: !!res.known, who, ids: [...new Set(ids)].filter((k) => INGREDIENTS[k] || HERBS[k]), n: 1 };
    if (S.ok || S.known) {
      S.id = res.rid || res.id || Cook228.match(ids, brew);
      // 學會新菜、新藥方的卡片跟這裡寫的一樣，只留這一個
      const nm = brew ? POTIONS[S.id] && POTIONS[S.id].name : null;
      Fanfare.q = Fanfare.q.filter((x) => !(x.o.kind === 'dish' && x.o.rid === S.id) && !(brew && x.o.kind === 'brew' && x.o.name === nm));
      return S.ok || S.brew ? Cook228.glad(S) : S;
    }
    S.near = /少了一味|藥性不足|名菜/.test(m); S.hint = S.near || /太雜|相沖/.test(m) ? m : '';
    S.gag = Cook228.pick(S);
    S.line = Gender.tx(Cook228.GAG[S.gag].line(S), 'narr');
    if (!S.hint) res.msg = S.line;
    return S;
  },
  match(ids, brew) { const set = [...new Set(ids)].sort().join(','), x = (brew ? BREWS : RECIPES).find((r) => Object.keys(r.ing).sort().join(',') === set); return x ? x.id : null; },
  // 挑一段：剛演過的先不演（失敗記兩段、成功記三段）
  pick(S, B = Cook228.GAG, key = 'last', n = 2) {
    const all = Object.keys(B).filter((k) => { const q = B[k]; return !!q.brew === S.brew && !!q.near === !!S.near && (!q.cond || q.cond(S)); });
    const L = all.filter((k) => !Cook228[key].includes(k)), k = U.pick(L.length ? L : all);
    Cook228[key] = [k, ...Cook228[key]].slice(0, n);
    return k;
  },
  glad(S) { S.cheer = Cook228.pick(S, Cook228.CHEER, 'lastOk', 3); S.line = Gender.tx(Cook228.CHEER[S.cheer].line(S), 'narr'); return S; },
  // 已經會的藥方：配好 n 份
  brewed(id, n, note) { Cook228.show(Cook228.glad({ brew: true, ok: true, made: true, id, n, note, who: Cook228.here('baizhi') ? 'baizhi' : 'player', ids: Object.keys(Brew.def(id).ing) })); },
  async show(o) {
    const S = Cook228.cur = Object.assign({ t: 0, parts: [], hits: 0, shake: 0, done: false, at: 0 }, o);
    S.good = S.ok || S.known; S.tier = S.id ? (S.brew ? Brew.tier(S.id) : RECIPE[S.id].tier) : 1; S.sp = S.made ? 1.5 : 1;   // 平常配藥放快一點
    UI.modal(Cook228.html(S), [{ text: '好', cls: 'primary', keep: true, fn: Cook228.close }], { noClose: true, cls: `fg217-mod ck228 play ${S.good ? 'ok' : 'bad'}${S.cheer ? ' cheer' : ''}` });
    const cv = document.querySelector('#modal .fg217-cv'); if (!cv) return;
    S.g = cv.getContext('2d'); S.g.imageSmoothingEnabled = false;
    await Cook228.icons(S);
    if (Cook228.cur !== S) return;
    cancelAnimationFrame(Cook228.raf); let last = performance.now();
    const loop = (now) => {
      if (Cook228.cur !== S || !cv.isConnected) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
      Cook228.step(S, dt); Cook228.draw(S);
      Cook228.raf = requestAnimationFrame(loop);
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { S.still = 1; Cook228.skip(); }
    Cook228.draw(S); Cook228.raf = requestAnimationFrame(loop);
  },
  async icons(S) {
    const pic = (html) => { const m = String(html).match(/src="([^"]+)"/); if (!m) return null; const im = new Image(); im.src = m[1]; return im.decode().then(() => Forge217.tint(im, null), () => null); };
    S.pics = await Promise.all(S.ids.slice(0, 4).map((k) => pic(iconImg(k, 16))));
    S.icon = S.id ? await pic(S.brew ? UI.potionIcon(S.id) : iconImg(S.id, 16)) : null;
    // 圖示上下的空白（擺在灶上才不會浮著）、菜的顏色（筷子夾起來的那一口）
    S.box = [0, 16]; S.fc = '#d89a4a'; if (!S.icon) return;
    const d = S.icon.getContext('2d').getImageData(0, 0, 16, 16).data, sum = [0, 0, 0, 0]; let a = 16, b = 0;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const i = (y * 16 + x) * 4; if (d[i + 3] < 60) continue; a = Math.min(a, y); b = y + 1; const w = y > 2 && y < 11 ? Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) : 0; for (let k = 0; k < 3; k++) sum[k] += d[i + k] * w; sum[3] += w; }
    if (b > a) S.box = [a, b]; if (sum[3]) S.fc = '#' + [0, 1, 2].map((k) => Math.round(sum[k] / sum[3]).toString(16).padStart(2, '0')).join('');
  },
  close() { Cook228.cur = null; cancelAnimationFrame(Cook228.raf); UI.closeModal(); },
  end(S) { return S.good ? Cook228.T.end + (S.cheer && !S.made ? Cook228.CHEER[S.cheer].d : 0) : Cook228.T.gag + Cook228.GAG[S.gag].d; },
  playing() { const S = Cook228.cur; return !!S && !S.done && !!document.querySelector('#modal .ck228'); },
  finish(S) {
    if (S.done) return; S.done = true; S.t = Math.max(S.t, Cook228.end(S));
    const box = document.querySelector('#modal .ck228'); if (!box) return;
    box.classList.remove('play');
    Cook228.ring(S);
  },
  // 學會新菜、新藥方的那一聲：升起來的時候響，跳過的話出結果時響
  ring(S) { if (S.ok && !S.made && !S.rang) { S.rang = 1; Synth.sfx('dish_learn'); } },
  skip() { const S = Cook228.cur; if (!S || S.done) return; S.parts = []; S.shake = 0; S.at = 99; S.t = Cook228.end(S) + (S.still && S.made && S.cheer ? Cook228.CHEER[S.cheer].d : 0); Cook228.finish(S); },
  tap(e) { e.preventDefault(); e.stopPropagation(); if (Cook228.cur.t > 0.25) Cook228.skip(); },
  // ---------- 時間 ----------
  step(S, dt) {
    const T = Cook228.T, t0 = S.t; S.t += S.done ? dt : dt * S.sp; S.shake = Math.max(0, S.shake - dt * 14);
    const from = S.good ? T.end : T.gag, hit = (t) => t0 < t && S.t >= t, u0 = t0 - from, u = S.t - from, G0 = S.good ? null : Cook228.GAG[S.gag], H0 = S.cheer ? Cook228.CHEER[S.cheer] : null;
    if (!S.done) {
      if (hit(0.1)) Act180.done(S.brew ? (S.good ? 'in_brew' : 'inn_soup') : S.id && RECIPE[S.id].cat === '湯羹' ? 'inn_soup' : 'inn_fry', 1, 0, !S.good);
      if (!S.brew && (hit(0.95) || hit(1.35))) Act180.say('wok_toss', 0.8);
      if (hit(T.res) && S.near) Act180.say(S.brew ? 'prop_cup' : 'inn_plate');
      else if (hit(T.res) && !S.good) { Act180.say('in_cookfail', 0.9); Forge217.smoke(S, 18, 63, 44, S.brew ? '#6a7a58' : '#3e3a3a'); S.shake = 2; }
      if (hit(T.res) && S.good) Forge217.smoke(S, 14, 63, 44, '#f4f0e4');
      if (hit(T.rise)) Cook228.ring(S);
    }
    if (H0 && (!S.done || S.made)) {
      for (const [q, n, v] of H0.snd || []) if (u0 < q && u >= q) Act180.say(n, v || 1);
      for (const [q, f] of H0.at || []) if (u0 < q && u >= q) f(S);
    }
    if (G0) {
      for (const [q, n, v] of G0.snd || []) if (!S.done && u0 < q && u >= q) Act180.say(n, v || 1);
      for (const [q, f] of G0.at || []) if (!S.done && u0 < q && u >= q) f(S);
      if (S.t > T.res && G0.fume !== 0 && Math.random() < dt * 4) Forge217.smoke(S, 1, 63, 42, S.brew ? '#7a8a64' : '#5a5454');
    } else if (S.t < T.res && Math.random() < dt * 9) Forge217.smoke(S, 1, 63, 40, '#e8e4dc');
    if (S.flash) S.flash = Math.max(0, S.flash - dt);
    for (const p of S.parts) { p.t += dt; if (p.t < 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 's' || p.g) p.vy += (p.g || 150) * dt; else p.r += dt * 2; }
    S.parts = S.parts.filter((p) => p.t < p.d);
    if (!S.done && S.t >= Cook228.end(S)) Cook228.finish(S);
  },
  // 一塊一塊飛出去的東西（鍋子的碎片、菜渣）
  bits(S, n, x, y, cs, v) { for (let i = 0; i < n; i++) { const a = -Math.PI * (0.1 + Math.random() * 0.8), w = v * (0.5 + Math.random() * 0.7); S.parts.push({ k: 'b', c: cs[i % cs.length], x, y, vx: Math.cos(a) * w, vy: Math.sin(a) * w, t: 0, d: 0.5 + Math.random() * 0.4, g: 190, s: 1 + (i % 2) }); } },
  // ---------- 房間（不會動的先畫好一張） ----------
  ROOM: {},
  room(brew) {
    const key = brew ? 'b' : 'k'; if (Cook228.ROOM[key]) return Cook228.ROOM[key];
    const v = document.createElement('canvas'); v.width = 114; v.height = 72; const g = v.getContext('2d'), r = (x, y, w, h, c) => Cook228.rr(g, x, y, w, h, c);
    if (brew) {
      // 藥房：整面藥櫃的小抽屜，右邊掛著曬乾的藥草
      r(0, 0, 114, 54, '#4a3424'); r(0, 0, 114, 2, '#6a4c34');
      for (let y = 4; y < 48; y += 9) for (let x = 2; x < 86; x += 12) { r(x, y, 11, 8, '#5c4029'); r(x, y, 11, 1, '#6e5036'); r(x, y + 7, 11, 1, '#3c291b'); r(x + 3, y + 2, 5, 2, '#a08c68'); r(x + 5, y + 5, 1, 1, '#b08a44'); }
      r(87, 0, 27, 54, '#5c4632'); for (let y = 6; y < 54; y += 8) r(87, y, 27, 1, '#4c3828'); r(86, 0, 2, 54, '#2e1f15');
      r(88, 8, 26, 1, '#c8b48c'); for (const [x, c, h] of [[91, '#7a9a54', 11], [98, '#a89048', 9], [105, '#6a8a5a', 12]]) { r(x + 1, 9, 1, 3, '#c8b48c'); r(x, 12, 4, h, c); r(x, 12, 1, h, PX.shade(c, 0.2)); r(x + 3, 13, 1, h - 2, PX.shade(c, -0.25)); r(x - 1, 12 + h - 3, 6, 2, c); }
      r(0, 52, 114, 20, '#6a543e'); r(0, 52, 114, 1, '#33241a'); for (let y = 57; y < 72; y += 6) r(0, y, 114, 1, '#594632'); for (let i = 0; i < 9; i++) r((i * 29 + 8) % 114, 53 + (i % 3) * 6, 1, 5, '#594632');
    } else {
      // 灶房：木牆、窗、掛著的鍋鏟和大蒜辣椒、一排罐子
      r(0, 0, 114, 54, '#8a6446'); for (let x = 0; x < 114; x += 13) { r(x, 0, 1, 54, '#74523a'); r(x + 1, 0, 1, 54, '#98714f'); }
      r(0, 40, 114, 14, '#74523a'); r(0, 40, 114, 1, '#a07a56');
      r(4, 7, 24, 18, '#4a3222'); r(6, 9, 20, 14, '#a8d0dc'); r(6, 9, 20, 5, '#c8e4e8'); r(15, 9, 2, 14, '#4a3222'); r(6, 15, 20, 1, '#4a3222'); r(3, 25, 26, 2, '#a07a56');
      r(74, 16, 38, 2, '#5a3e2a'); r(74, 16, 38, 1, '#a07a56'); r(76, 18, 2, 3, '#5a3e2a'); r(108, 18, 2, 3, '#5a3e2a');
      for (const [x, c, w, h] of [[76, '#8a4632', 8, 9], [87, '#5a7484', 7, 7], [97, '#c8a868', 6, 8], [105, '#7a8a5a', 6, 6]]) { r(x, 16 - h, w, h, c); r(x, 16 - h, 1, h, PX.shade(c, 0.25)); r(x + w - 1, 16 - h, 1, h, PX.shade(c, -0.25)); r(x + 1, 15 - h, w - 2, 1, '#e8dcc0'); }
      r(36, 4, 32, 1, '#4a3222'); r(39, 5, 1, 7, '#c8ccd2'); r(37, 12, 5, 6, '#a8aeb8'); r(37, 12, 5, 1, '#e0e4ea'); r(47, 5, 1, 9, '#7a5432'); r(45, 14, 5, 4, '#8c929c'); r(46, 17, 3, 2, '#8c929c');
      for (let i = 0; i < 4; i++) { r(55 + (i % 2) * 2, 6 + i * 3, 3, 3, '#f0e8d8'); r(64 - (i % 2) * 2, 6 + i * 3, 2, 3, '#c83828'); r(64 - (i % 2) * 2, 6 + i * 3, 1, 1, '#5a8a3a'); }
      r(0, 52, 114, 20, '#5e6066'); r(0, 52, 114, 1, '#33343a'); for (let y = 52; y < 72; y += 7) for (let x = (y % 2) * 7 - 4; x < 114; x += 14) { r(x, y + 1, 13, 6, (x + y) % 3 ? '#696c74' : '#62656c'); r(x, y + 1, 13, 1, '#767982'); }
    }
    return Cook228.ROOM[key] = v;
  },
  // 灶（藥房是小炭爐）：火光會動，所以每一格都畫
  stove(g, S) {
    const r = (x, y, w, h, c) => Cook228.rr(g, x, y, w, h, c), f = Math.floor(S.t * 9), hot = S.t < Cook228.T.res || S.good ? 1 : 0.4;
    if (S.brew) {
      r(52, 66, 24, 2, '#2a1d14'); r(53, 52, 22, 14, '#9a5a3e'); r(53, 52, 2, 14, '#bc7a58'); r(73, 52, 2, 14, '#6e3c28'); r(51, 50, 26, 3, '#b06c4c'); r(51, 50, 26, 1, '#cc8c68'); r(58, 56, 12, 8, '#2a1510');
      for (let i = 0; i < 4; i++) { const h = (2 + (f * 5 + i * 7) % 4) * hot; r(58 + i * 3, 64 - h, 3, h, '#f0701c'); r(59 + i * 3, 64 - h * 0.5, 1, h * 0.5, '#ffd060'); }
    } else {
      r(45, 66, 37, 2, '#26262c'); r(47, 50, 33, 16, '#a0523c'); for (let y = 53; y < 66; y += 4) { r(47, y, 33, 1, '#7c3c2c'); for (let x = 47 + (y % 8 ? 4 : 0); x < 80; x += 8) r(x, y - 3, 1, 3, '#7c3c2c'); }
      r(45, 47, 37, 4, '#8c8f98'); r(45, 47, 37, 1, '#bcc0c8'); r(45, 50, 37, 1, '#5c5f68'); r(56, 55, 15, 11, '#24120e');
      for (let i = 0; i < 5; i++) { const h = (3 + (f * 5 + i * 7) % 5) * hot; r(56 + i * 3, 66 - h, 3, h, '#f0701c'); r(57 + i * 3, 66 - h * 0.55, 1, h * 0.55, '#ffd060'); }
    }
    BGX.glow(g, 63, 60, 18, '#ff8030', 0.3 * hot + 0.05 * Math.sin(S.t * 9));
  },
  // 炒鍋：y 往上拋幾點；c 鍋裡的顏色
  wok(g, y, c, o = {}) {
    const r = (x, yy, w, h, k) => Cook228.rr(g, x, yy - y, w, h, k), w = o.w || 0;
    r(48 - w, 40, 30 + w * 2, 2, '#6c7078'); r(49 - w, 42, 28 + w * 2, 2, '#4a4d55'); r(51 - w, 44, 24 + w * 2, 2, '#3c3f47'); r(55 - w, 46, 16 + w * 2, 1, '#2e3038'); r(48 - w, 40, 30 + w * 2, 1, '#9a9ea8');
    if (c) {
      const h = 3 + (o.h || 0), a = 11 + w; for (let j = 0; j < h; j++) { const q = Math.round(a * Math.sqrt(1 - ((h - 1 - j) / h) ** 2)); r(63 - q, 40 - h + j, q * 2, 1, j ? c : PX.shade(c, 0.25)); }
      if (o.h) for (const [x, k] of [[-5, 0.4], [3, 0.65], [-1, 0.25]]) r(63 + x, 40 - h * k - 2, 2, 2, PX.shade(c, 0.45));
    }
    r(42 - w, 40, 6, 2, '#7a5432');
  },
  // 藥罐：蓋子往上 up 點
  pot(g, x, y, c, up = 0, lid = true) {
    const r = (a, b, w, h, k) => Cook228.rr(g, x + a, y + b, w, h, k);
    r(-9, -11, 18, 11, '#2c1a12'); r(-10, -9, 20, 7, '#2c1a12'); r(-8, -10, 16, 9, '#e0c89c'); r(-9, -8, 18, 5, '#e0c89c'); r(-8, -10, 16, 4, '#8a4a2c'); r(-9, -8, 18, 2, '#8a4a2c'); r(-8, -6, 3, 1, '#8a4a2c'); r(2, -6, 4, 2, '#8a4a2c'); r(-7, -10, 1, 7, '#c07a50'); r(7, -5, 2, 3, '#b89c70'); r(9, -8, 5, 3, '#2c1a12'); r(10, -7, 4, 1, '#c8ac80');
    if (c) { r(-6, -11, 12, 1, c); r(-6, -10, 2, 3, c); }
    if (lid) Cook228.lid(g, x, y - 11 - up);
  },
  lid(g, x, y) { const r = (a, b, w, h, k) => Cook228.rr(g, x + a, y + b, w, h, k); r(-10, -2, 20, 4, '#2c1a12'); r(-7, -4, 14, 3, '#2c1a12'); r(-3, -7, 6, 4, '#2c1a12'); r(-9, -1, 18, 2, '#8a4a2c'); r(-9, -1, 18, 1, '#c07a50'); r(-6, -3, 12, 2, '#a05a38'); r(-6, -3, 5, 1, '#d8946a'); r(-2, -6, 4, 3, '#e0c89c'); },
  // 一盤做壞的菜：n 還剩幾口（0～3），tilt 倒的時候歪一邊
  plate(g, x, y, n = 3, c = '#3c3230') {
    const r = (a, b, w, h, k) => Cook228.rr(g, x + a, y + b, w, h, k);
    if (n > 0) { const w = 4 + n * 4; r(-w / 2, -3 - n, w, 4 + n, c); r(-w / 2 + 2, -4 - n, w - 5, 1, c); r(-w / 2 + 1, -2 - n, 2, 1, PX.shade(c, 0.35)); r(w / 2 - 4, -1 - n, 2, 1, '#6a5a3a'); if (n > 1) r(0, -6 - n, 1, 3, '#7a8a4a'); }
    r(-11, 0, 22, 2, '#e8e4da'); r(-11, 0, 22, 1, '#ffffff'); r(-7, 2, 14, 1, '#b8b4aa');
  },
  bowl(g, x, y, c, k = 1) { const r = (a, b, w, h, q) => Cook228.rr(g, x + a, y + b, w, h, q); if (k > 0) r(-5, -5, 10, 2, c); r(-6, -4, 12, 2, '#e8e4da'); r(-5, -2, 10, 2, '#d0ccc2'); r(-3, 0, 6, 1, '#a8a49a'); r(-6, -4, 12, 1, k > 0 ? c : '#ffffff'); r(-6, -4, 1, 2, '#ffffff'); r(5, -4, 1, 2, '#c0bcb2'); },
  // 頭上的小泡泡：？ ！ …
  MARK: { '?': ['.xxx.', 'x...x', '...x.', '..x..', '.....', '..x..'], '!': ['..x..', '..x..', '..x..', '..x..', '.....', '..x..'], '…': ['.....', '.....', '.....', 'x.x.x', '.....', '.....'], z: ['xxxxx', '...x.', '..x..', '.x...', 'xxxxx', '.....'], v: ['.....', '....x', '...xx', 'x.xx.', 'xxx..', '.x...'], n: ['..xx.', '..x.x', '..x..', '.xx..', 'xxx..', '.x...'] },
  mark(g, x, y, k, c = '#c8342c') {
    const r = (a, b, w, h, q) => Cook228.rr(g, x + a, y + b, w, h, q); r(-1, -1, 11, 12, '#2a1c14'); r(-2, 0, 13, 10, '#2a1c14'); r(3, 11, 3, 1, '#2a1c14'); r(-1, 0, 11, 10, '#fffaf0'); r(3, 10, 3, 1, '#fffaf0');
    Cook228.MARK[k].forEach((row, j) => { for (let i = 0; i < 5; i++) if (row[i] === 'x') r(2 + i * (k === '…' ? 1 : 1) + 0, 2 + j, 1, 1, k === '…' ? '#4a3a30' : c); });
  },
  // ---------- 人：兩頭身，一格兩點。x 最左邊那一格的位置，y 腳底 ----------
  // m 身體、l／r 兩隻手、flip 面向左邊、walk 走路（1、2）、shut 閉眼、tint:[顏色, 濃度] 整個人染色、skin 換臉色、white 只剩眼白、back 背對著（看不到手）、lie 躺下（1 往右倒、-1 往左倒）、sink 往下蹲幾點、z 縮放、spin 轉幾度、held 手上拿的東西
  who(g, S, id, p) {
    const base = LOOKS[id] || LOOKS.player, look = p.skin ? Object.assign({}, base, { skin: p.skin }) : base, k = 2, m = p.m || 'idle', X = Math.round(p.x), Y = Math.round((p.y == null ? 65 : p.y) - 36);
    const sx = m === 'wind' ? -1 : m === 'act' ? 1 : 0, sy = m === 'wind' ? 1 : 0, AX = X + sx * k, AY = Y + sy * k;
    const img = Pose39.body(look, m, id), big = img._wide || img, off = img._wide ? 2 : 0;
    Cook228.cp = { l: p.l || [2, 12], r: p.r || [9, 12] };
    const ops = Pose39.ops(id, look, { m: 'cook228', ph: 'act', k: 0 }), [hx, hy] = Cook228.hand;
    if (p.tint) for (const o of ops) if (o.c[0] === '#') o.c = Cook228.mix(o.c, p.tint);
    const cell = (x, y, c, w = 1, h = 1) => Cook228.rr(g, AX + x * k, AY + y * k, w * k, h * k, c);
    g.save();
    try {
      if (p.z) { g.translate(X + 12, Y + 36); g.scale(p.z, p.z); g.translate(-X - 12, -Y - 36); }
      if (!p.lie && !p.air) { g.globalAlpha = 0.35; Cook228.rr(g, X + 2, (p.y || 65) - 1, 20, 2, '#0c0705'); g.globalAlpha = 1; }
      if (p.sink) { g.beginPath(); g.rect(X - 30, -60, 90, Y + 96); g.clip(); g.translate(0, p.sink); }
      if (p.lie) { g.translate(X + 12, Y + 26); g.rotate(p.lie * Math.PI / 2); g.translate(-X - 12, -Y - 24); }
      if (p.spin) { g.translate(X + 12, Y + 20); g.rotate(p.spin * Math.PI / 180); g.translate(-X - 12, -Y - 20); }
      if (p.flip) { g.translate(X * 2 + 24, 0); g.scale(-1, 1); }
      const src = p.tint ? Cook228.tinted(big, p.tint) : big;
      if (p.walk) {   // 走路：上半身不動，只換腳
        const legs = getCharSprite(look, id)[p.walk === 1 ? 'walk' : 'walk2'];
        g.drawImage(src, 0, 0, big.width, 16, X - off * k, Y, big.width * k, 32); g.drawImage(p.tint ? Cook228.tinted(legs, p.tint) : legs, 0, 16, 12, 2, X, Y + 32, 24, 4);
      } else if (p.back) { const q = Draw64.backOf(look); g.drawImage(q, X - (q.width - 12) / 2 * k, Y, q.width * k, 36); return; }   // 背影：手在身體前面，看不到
      else g.drawImage(src, 0, 0, big.width, 18, X - off * k, Y, big.width * k, 36);
      if (p.shut || p.white) {
        const R = big._rows || [], eye = []; for (let y = 6; y < 11; y++) for (let x = 0; x < (R[y] || '').length; x++) if ('eEy'.includes(R[y][x])) eye.push([x, y]);
        const low = Math.max(...eye.map((e) => e[1])), skin = p.tint ? Cook228.mix(look.skin || '#f6d3b3', p.tint) : look.skin || '#f6d3b3';
        if (new Set(eye.map((e) => e[0])).size === 2) for (const [x, y] of eye) Cook228.rr(g, X + (x - off) * k, Y + y * k, k, k, p.shut ? (y === low ? PX.shade(skin, -0.5) : skin) : '#ffffff');
      }
      if (p.mouth) cell(5, 9, p.mouth, 2, 1);
      Pose39.paint(g, ops, 'f', AX, AY, k);
      if (p.held) p.held(cell, hx, hy, g, AX, AY);
      Pose39.paint(g, ops, 'b', AX, AY, k);
    } finally { g.restore(); }
  },
  mix(c, [t, a]) { const n = parseInt(String(c).slice(1), 16), q = parseInt(t.slice(1), 16), f = (s) => Math.round(((n >> s) & 255) * (1 - a) + ((q >> s) & 255) * a); return '#' + ((1 << 24) + (f(16) << 16) + (f(8) << 8) + f(0)).toString(16).slice(1); },
  // 整張染色（身體）
  tinted(im, [c, a]) {
    const key = c + a; im._t228 = im._t228 || {}; if (im._t228[key]) return im._t228[key];
    const v = document.createElement('canvas'); v.width = im.width; v.height = im.height; const g = v.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = c; g.fillRect(0, 0, v.width, v.height);
    return im._t228[key] = v;
  },
  // ---------- 畫一格 ----------
  FOOD: '#c88a3a', BURN: '#3c3230', MESS: '#66783a',
  // 揭曉以前：把材料一樣一樣丟進去，翻炒兩下（藥房是搧爐火），鍋裡的顏色跟著變
  cook(g, S) {
    const t = S.t, T = Cook228.T, N = S.ids.length, X = S.cx, bad = !S.good && !S.near, dark = bad ? Math.max(0, Math.min(1, (t - 1.2) / 0.5)) : 0;
    const add = t < 0.12 + N * 0.16, tk = [0.95, 1.35].map((q) => (t > q && t < q + 0.24 ? Math.sin((t - q) / 0.24 * Math.PI) : 0)), up = Math.max(...tk), f = Math.floor(t * 8) % 2;
    const c = Cook228.mix(S.brew ? '#a8703c' : Cook228.FOOD, [S.brew ? Cook228.MESS : Cook228.BURN, dark]);
    if (S.brew) {
      Cook228.who(g, S, S.who, add ? { x: X, m: 'act', r: [12, 9], l: [2, 12] } : { x: X, r: [11, 11 + f], l: [2, 12], held: (cell, x, y) => { cell(x + 1, y - 2, '#e8d8a8', 3, 5); cell(x + 2, y - 3, '#e8d8a8', 1, 7); cell(x + 2, y - 2, '#c8a860', 1, 5); cell(x, y, '#7a5432', 1, 1); } });   // 拿扇子搧火
      Cook228.stove(g, S); Cook228.pot(g, 63, 51, add || bad ? c : null, bad && t > 1.2 ? Math.floor(t * 14) % 2 + 1 : t > 0.9 ? Math.floor(t * 7) % 2 : 0, !add);
    } else {
      Cook228.who(g, S, 'player', up ? { x: X, m: 'act', r: [12, 9], l: [2, 11] } : add ? { x: X, m: 'act', r: [12, 9], l: [2, 12] } : { x: X, r: [12, 11 - f], l: [2, 12], held: (cell, x, y) => { cell(x + 1, y, '#7a5432', 3, 1); cell(x + 4, y + 1, '#c8ccd4', 2, 2); } });
      Cook228.stove(g, S); Cook228.wok(g, up * 6, t > 0.3 ? c : null);
      if (up) for (let i = 0; i < 7; i++) Cook228.rr(g, 53 + i * 3.2, 36 - up * (9 + (i * 5) % 9), 2, 2, i % 3 ? c : '#e8d8a0');
    }
    S.pics.forEach((im, i) => { const u = (t - 0.08 - i * 0.16) / 0.28; if (im && u > 0 && u < 1) g.drawImage(im, Math.round(36 + u * 19), Math.round(30 + u * 2 - Math.sin(u * Math.PI) * 18)); });
  },
  // 做成了：房間暗下去，後面是光，菜（藥）升起來，那個人在旁邊舉手
  rise(g, S) {
    const t = S.t, T = Cook228.T, up = Math.max(0, Math.min(1, (t - T.rise) / (T.end - 0.05 - T.rise))), mid = !!S.cheer, X = S.cx - (mid ? 0 : Math.round(up * 3)), f = Math.floor(t * 2.2) % 2;
    Cook228.stove(g, S); if (S.brew) Cook228.pot(g, 63, 51, null, 0, false); else Cook228.wok(g, 0, null);
    g.globalAlpha = 0.6 * up * (mid ? 1 - Cook228.sg(t, T.end - 0.2, T.end) : 1); Cook228.rr(g, 0, -1, 114, 74, '#140a06'); g.globalAlpha = 1;
    if (!S.known || mid) Forge217.rays(g, S, mid ? 63 : 78, 25, up);
    Cook228.who(g, S, S.who, S.known && !mid ? { x: X, l: [2, 12], r: [11, 10] } : { x: X, y: 65 - Math.round(3 * Math.sin(up * Math.PI)), l: f ? [1, 7] : [0, 8], r: f ? [11, 8] : [11, 7] });
    const cx = 63 + (mid ? 0 : up * 15), cy = 42 - up * 17, z = 16 * (up < 0.35 ? 1 : 2) + (up > 0.35 && up < 0.7 ? 3 : 0);
    BGX.glow(g, cx, cy, 20 + up * 6, PX.shade((TIERS[S.tier] || TIERS[1]).color, 0.45), 0.55 * up);
    if (S.icon) g.drawImage(S.icon, 0, 0, 16, 16, Math.round(cx - z / 2), Math.round(cy - z / 2 + (S.done ? Math.sin(t * 2.4) : 0)), z, z);
    if (up > 0.6) for (let i = 0; i < 2; i++) { const q = (t * 0.7 + i * 0.5) % 1; g.globalAlpha = 0.5 * (1 - q); BGX.disc(g, Math.round(74 + i * 8 + Math.sin(t * 3 + i) * 2), Math.round(12 - q * 9), 1 + Math.round(q * 2), '#ffffff'); g.globalAlpha = 1; }
  },
  // 升好以後：放回灶上，後面留一小圈光，演那一段
  glee(g, S, u) {
    const q = Cook228.CHEER[S.cheer], v = Cook228.sg(u, 0, 0.22); S.lift = Math.round((1 - v) * 7);
    Forge217.rays(g, S, 63, 30, 1 - v * 0.55, 52 - v * 20); if (q.back) q.back(g, S, u); q.draw(g, S, u, Cook228);
  },
  draw(S) {
    const g = S.g, T = Cook228.T, t = S.t; if (!g) return;
    if (!S.cx) S.cx = (S.gag && Cook228.GAG[S.gag].cx) || (S.cheer && Cook228.CHEER[S.cheer].cx) || 17;
    g.save(); g.globalAlpha = 1; g.clearRect(0, 0, 114, 72);
    try {
      if (S.shake > 0.3) g.translate(Math.round(S.shake) % 3 - 1, Math.round(S.shake) % 2 ? 1 : 0);
      g.drawImage(Cook228.room(S.brew), 0, 0);
      const Q = S.good ? null : Cook228.GAG[S.gag];
      if (Q && Q.back) Q.back(g, S, t - T.gag);
      if (t < T.res) Cook228.cook(g, S);
      else if (S.cheer && t >= T.end) Cook228.glee(g, S, t - T.end);
      else if (S.good) Cook228.rise(g, S);
      else Q.draw(g, S, Math.max(0, t - T.gag), Cook228);
      for (const p of S.parts) {
        if (p.t < 0) continue; const k = p.t / p.d;
        if (p.k === 's') Cook228.rr(g, p.x, p.y, 1, 1, k < 0.4 ? '#fff6c8' : '#ff9a38');
        else if (p.k === 'b') Cook228.rr(g, p.x, p.y, p.s, p.s, p.c);
        else { g.globalAlpha = 0.6 * (1 - k); BGX.disc(g, Math.round(p.x), Math.round(p.y), Math.max(1, Math.round(p.r)), p.c); g.globalAlpha = 1; }
      }
      if (S.flash) { g.globalAlpha = Math.min(1, S.flash * 9); Cook228.rr(g, -2, -2, 118, 76, '#fff4d0'); g.globalAlpha = 1; }
    } catch (e) { Dbg.err(e, 'v228cook'); } finally { g.restore(); }
  },
  // ---------- 失敗的橋段 ----------
  // u：從橋段開始算的秒數，演完停在最後的樣子（結果頁出來以後還會一直畫）。d 演幾秒，snd [[第幾秒, 聲音, 大小]]，at [[第幾秒, 做什麼]]
  // 小工具：a→b 之間的進度、走路的腳、有人從右邊走進來
  sg(u, a, b) { return Math.max(0, Math.min(1, (u - a) / (b - a))); },
  come(u, to, d = 0.45) { const k = Cook228.sg(u, 0, d); return { x: Math.round(118 + (to - 118) * k), flip: true, walk: k < 1 ? 1 + (Math.floor(u * 11) % 2) : 0 }; },
  SAD: { m: 'wind', l: [2, 13], r: [9, 13], shut: 1 }, SHOCK: { l: [0, 8], r: [12, 8] },
  me(g, S, p) { Cook228.who(g, S, S.who, Object.assign({ x: S.cx }, p)); },
  eat(u, a, b, n) { const k = Cook228.sg(u, a, b); return Math.max(0, n - Math.floor(k * n + 0.001)); },
  // 桶子：餿水桶（阿蓮倒菜的）
  bin(g, x, y) { const r = (a, b, w, h, c) => Cook228.rr(g, x + a, y + b, w, h, c); r(-8, 0, 17, 1, 'rgba(0,0,0,0.35)'); r(-7, -15, 15, 15, '#7a5432'); for (const a of [-7, -2, 3]) r(a, -15, 1, 15, '#96693f'); r(7, -15, 1, 15, '#4e3420'); r(-7, -12, 15, 1, '#4a4a52'); r(-7, -4, 15, 1, '#4a4a52'); r(-7, -16, 15, 2, '#3a3a2a'); r(-6, -16, 13, 1, '#5e6a3a'); },
  // 花盆：w 蔫了多少（0～1）
  flower(g, x, y, w) {
    const r = (a, b, ww, h, c) => Cook228.rr(g, x + a, y + b, ww, h, c), st = Cook228.mix('#4e9a3e', ['#8a7240', w]), pt = Cook228.mix('#f08ca8', ['#8a6a4a', w]);
    r(-7, 0, 15, 1, 'rgba(0,0,0,0.35)'); r(-5, -9, 11, 9, '#b0603c'); r(-6, -11, 13, 3, '#c87850'); r(-6, -11, 13, 1, '#e09a70'); r(4, -8, 2, 8, '#844428'); r(-4, -12, 9, 1, '#3a281c');
    const n = 13, b = w * 1.75; let px = 0, py = -12; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 - b * i / n; px += Math.cos(a); py += Math.sin(a); r(Math.round(px), Math.round(py), 2, 1, st); if (i === 5 || i === 8) { r(Math.round(px) + (i === 5 ? 2 : -3), Math.round(py) + Math.round(w * 2), 3, 2, st); } }
    px = Math.round(px); py = Math.round(py); r(px - 2, py - 2, 5, 5, pt); r(px - 3, py - 1, 7, 3, pt); r(px, py, 2, 2, w > 0.6 ? '#6a5230' : '#ffe070');
  },
  // 後院的黃狗：一格兩點。k 走路的腳、down 低頭聞
  dog(g, x, y, s, k, down) {
    const C = '#d8a860', D = '#b4803c', W = '#f4e2b8', p = (a, b, w, h, c) => Cook228.rr(g, s > 0 ? x + a * 2 : x - (a + w) * 2, y + b * 2, w * 2, h * 2, c), dy = down ? 4 : 0, dx = down ? 1 : 0;
    Cook228.rr(g, x - 14, y, 28, 1, 'rgba(0,0,0,0.35)');
    p(-6 - k, -3, 1, 3, D); p(4 + k, -3, 1, 3, D); p(-5 + k, -3, 2, 3, C); p(2 - k, -3, 2, 3, C); p(-5 + k, -1, 2, 1, W); p(2 - k, -1, 2, 1, W);
    p(-7, -7, 12, 4, C); p(-6, -8, 10, 1, '#e8c080'); p(-5, -4, 9, 1, W); p(-8, -10, 2, 4, C); p(-9, -11, 2, 2, W);
    p(4, -10 + dy / 2, 3, 4, C); p(5 + dx, -13 + dy, 6, 5, C); p(5 + dx, -13 + dy, 5, 1, '#e8c080'); p(9 + dx, -11 + dy, 4, 3, W); p(12 + dx, -11 + dy, 1, 1, '#2a1a14'); p(8 + dx, -12 + dy, 1, 1, '#1a1210'); p(4 + dx, -13 + dy, 2, 4, D); p(5, -8 + dy / 2, 2, 1, '#c03828');
  },
  // 嘴裡噴出來的火：從 (x,y) 往右噴 n 點長
  fire(g, x, y, n, t) {
    for (const [c, k] of [['#e0401c', 1], ['#ff8a2c', 0.68], ['#ffe078', 0.36]]) for (let j = -11; j <= 11; j++) {
      const w = Math.abs(j) / (11 * k); if (w >= 1) continue;
      const tip = n * (0.5 + 0.5 * k) * (1 - w * w * 0.55) + Math.sin(j * 1.9 + t * 34) * 5 - (Math.floor(j + t * 22) % 3 ? 0 : 7), from = Math.abs(j) * 2.6 / k;
      if (tip > from) Cook228.rr(g, x + from, y + j, tip - from, 1, c);
    }
  },
  // 炸開以後牆上的煙灰：往外一道一道的，外圈用網點
  soot(g, x, y) { for (let j = 0; j < 40; j++) for (let i = -30; i <= 30; i++) { const a = Math.atan2(-j, i), r = Math.hypot(i, j), R = 17 + 7 * Math.sin(a * 9) + 4 * Math.sin(a * 17 + 1); if (r > R || (r > R * 0.6 && (i + j) % 2)) continue; g.globalAlpha = r < R * 0.6 ? 0.55 : 0.4; Cook228.rr(g, x + i, y - j, 1, 1, '#1a1210'); } g.globalAlpha = 1; },
  // 頭上轉圈的星星
  stars(g, x, y, t) { for (let i = 0; i < 3; i++) { const a = t * 4.5 + i * 2.1, px = x + Math.cos(a) * 13, py = y + Math.sin(a) * 3; Cook228.rr(g, px - 1, py, 3, 1, '#ffe070'); Cook228.rr(g, px, py - 1, 1, 3, '#ffe070'); } },
  // 手上端的碗、盤子（held 用）：畫在兩手中間
  carry(f) { return (cell, hx, hy, g, AX, AY) => f(g, AX + 18, AY + 27); },
  // 字串畫的小東西：一個字一格（k 點），. 是空的；flip 左右翻
  art(g, x, y, rows, pal, k = 1, flip) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = pal[row[i]]; if (c) Cook228.rr(g, x + (flip ? rows[0].length - 1 - i : i) * k, y + j * k, k, k, c); } }); },
  nm(S) { return S.who === 'player' ? '你' : '白芷'; },
  // 動物，都是面向左邊；一格兩點
  CAT: [['.a..a.......t', 'aaaaaa......t', 'aeaaea.....tt', 'aapaaa....tt.', '.waaaaaaaaat.', '..aabaabaaaa.', '..aaaaaaaaaa.', '..a..a..a..a.'], ['.a..a.......t', 'aaaaaa......t', 'aeaaea.....tt', 'aapaaa....tt.', '.waaaaaaaaat.', '..aabaabaaaa.', '..aaaaaaaaaa.', '...aa....aa..']],
  cat(g, x, y, s, k = 0) { Cook228.rr(g, x - 11, y, 24, 1, 'rgba(0,0,0,0.35)'); Cook228.art(g, x - 13, y - 16, Cook228.CAT[k], { a: '#2e2a36', b: '#4a4456', t: '#3c3646', e: '#ffe070', p: '#f0a0a0', w: '#f0f0f4' }, 2, s > 0); },
  fish(g, x, y, s, k = 2, c = '#6aa0c8') { Cook228.art(g, x, y, ['...bbbb....b', '.bbbbbbb..bb', 'bebbbbbbbbb.', 'bbbwwwwbbbb.', '.wwwwww..bbb', '...ww......b'], { b: c, w: '#f0f4f0', e: '#141820' }, k, s > 0); },
  chick(g, x, y, s) { Cook228.art(g, x, y - 10, ['.yyy..', 'yeyy..', 'oyyyyy', '.yyyy.', '..o.o.'], { y: '#ffdc50', e: '#2a1c10', o: '#f08a30' }, 2, s > 0); },
  rat(g, x, y, s, k) { Cook228.art(g, x, y - 10, k ? ['..g.........', '.ggggggggg..', 'peggggggggg.', '.ggggggggg.t', '..g.g..g.gt.'] : ['..g.........', '.ggggggggg..', 'peggggggggg.', '.ggggggggg.t', '...gg...gg.t'], { g: '#b8aca4', p: '#f0a0a0', e: '#141010', t: '#e8b0b0' }, 2, s > 0); },
  bird(g, x, y, s, k, c = '#b07a4a') { Cook228.art(g, x, y, k ? ['..w....', '.bww...', 'obbwb..', '.bbbbbb', '..bbb..'] : ['.......', '.bb....', 'obbbb..', '.bwwbbb', '..bbw..'], { b: c, w: PX.shade(c, -0.25), o: '#f0b040' }, 2, s > 0); },
  // 駱駝的頭和脖子（從右邊伸進來）；m 張嘴
  camel(g, x, y, m, flip) { if (flip) { g.save(); g.translate(x * 2 + 32, 0); g.scale(-1, 1); } Cook228.art(g, x, y, ['.....dd.dd......', '...cccccccc.....', '..ccecccccccc...', '.cccccccccccc...', 'nccccccccccccc..', m ? 'ccccc..cccccc...' : 'ccccccccccccc...', m ? '...rr...ccccc...' : '.ccccc..ccccc...', m ? '.cccc....ccccc..' : '.........ccccc..', '..........ccccc.', '..........cccccc', '...........ccccc', '...........ccccc'], { c: '#d0a468', d: '#8a6236', e: '#1c120c', n: '#6a4428', r: '#a83a30' }, 2); for (let j = y + 24; j < 68; j++) { const q = j - y - 24, a = x + 22 + Math.min(4, q * 0.3); Cook228.rr(g, a, j, 40, 1, j > 58 && q > 6 ? '#b88c52' : '#d0a468'); Cook228.rr(g, a, j, 2, 1, '#e4bc84'); } Cook228.rr(g, x + 11, y + 4, 2, 11, '#c83a34'); Cook228.rr(g, x + 11, y + 9, 10, 2, '#c83a34'); Cook228.rr(g, x + 20, y + 8, 3, 5, '#f0c040'); if (flip) g.restore(); },
  // 齒輪
  cog(g, x, y, r, a, c) { for (let j = -r - 2; j <= r + 2; j++) for (let i = -r - 2; i <= r + 2; i++) { const d = Math.hypot(i, j), th = Math.cos((Math.atan2(j, i) + a) * 6) > 0 ? r + 1.4 : r - 0.4; if (d <= th && d > 1.3) Cook228.rr(g, x + i, y + j, 1, 1, d > th - 1.2 ? PX.shade(c, -0.35) : i + j < 0 ? PX.shade(c, 0.25) : c); } },
  // 蘑菇
  shroom(g, x, y, k, c) { if (k <= 0) return; const h = Math.round(5 * k), w = Math.round(5 * k); Cook228.rr(g, x - 1, y - h, 3, h, '#f4e8d0'); Cook228.rr(g, x - w, y - h - 2, w * 2 + 1, 3, c); Cook228.rr(g, x - w + 1, y - h - 4, w * 2 - 1, 2, c); Cook228.rr(g, x - w + 2, y - h - 4, 2, 1, PX.shade(c, 0.35)); if (k > 0.7) { Cook228.rr(g, x - 3, y - h - 2, 2, 1, '#fff4e4'); Cook228.rr(g, x + 2, y - h - 3, 2, 1, '#fff4e4'); } },
  star(g, x, y, c = '#ffe070', n = 1) { Cook228.rr(g, x - n, y, n * 2 + 1, 1, c); Cook228.rr(g, x, y - n, 1, n * 2 + 1, c); Cook228.rr(g, x, y, 1, 1, '#ffffff'); },
  GAG: {
    // 阿蓮端起來聞一聞，整盤倒掉
    dump: { d: 2.6, cond: () => Cook228.here('lian'), line: () => '阿蓮端起來聞了聞，整盤倒進餿水桶。', snd: [[0.62, 'st_sniff'], [1.55, 'inn_spill'], [2, 'prop_cloth']],
      back: (g) => Cook228.bin(g, 103, 68),
      draw(g, S, u, C) {
        C.me(g, S, u < 1.1 ? {} : u < 1.9 ? C.SHOCK : C.SAD); C.stove(g, S);
        if (u < 0.95) C.plate(g, 63, 44); else if (u > 1.9) C.plate(g, 63, 44, 0);
        const w = Math.floor(u * 7) % 2;
        if (u < 0.95) C.who(g, S, 'lian', Object.assign(C.come(u, 82), u > 0.55 ? { r: [12, 10], l: [2, 12], shut: u > 0.7 } : {}));
        else if (u < 1.9) { const tip = u > 1.45; C.who(g, S, 'lian', { x: 76, flip: u < 1.2, shut: u < 1.2, r: tip ? [11, 8] : [12, 12], l: tip ? [2, 12] : [6, 13], held: tip ? (cell) => { cell(12, 4, '#ffffff', 1, 9); cell(13, 6, '#b8b4aa', 1, 5); } : C.carry((q, x, y) => C.plate(q, x, y)) }); if (tip && u < 1.8) { const y = 38 + 90 * (u - 1.45) ** 2 * 1.6 + (u - 1.45) * 8; C.rr(g, 103, y, 8, 9, C.BURN); C.rr(g, 104, y - 1, 5, 11, C.BURN); C.rr(g, 105, y + 2, 2, 1, '#7a6a5a'); } C.bin2(g); }
        else { C.who(g, S, 'lian', { x: 76, flip: true, l: w ? [6, 11] : [5, 10], r: w ? [7, 10] : [8, 11] }); C.bin2(g); }
      } },
    // 白墨捨不得丟，吃光，臉綠，倒下
    green: { d: 2.8, cond: () => Cook228.here('mo'), line: () => '白墨說倒掉可惜，一個人吃光，吃完臉就綠了。', snd: [[0.5, 'ex_eat'], [2.15, 'in_slam', 0.7]], at: [[2.15, (S) => { S.shake = 2; }]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.6 ? {} : C.SHOCK); C.stove(g, S); const n = C.eat(u, 0.5, 1.25, 3), b = Math.floor(u * 8) % 2;
        C.plate(g, 63, 44, n);
        const k = Math.min(0.55, Math.max(0, Math.round((u - 1.5) * 8) / 8)), tint = k ? ['#6aa83a', k] : null;
        if (u < 0.5) C.who(g, S, 'mo', C.come(u, 80));
        else if (u < 1.25) C.who(g, S, 'mo', { x: 80, flip: true, r: b ? [12, 11] : [8, 9], l: [2, 12], mouth: b ? null : '#7a2a20', held: (cell, x, y) => cell(x + (b ? 1 : -1), y - 1, C.BURN, 2, 1) });
        else if (u < 2.1) C.who(g, S, 'mo', { x: 80 + (u > 1.8 ? Math.floor(u * 16) % 2 : 0), flip: true, l: [5, 13], r: [8, 13], tint, shut: u < 1.5, white: u >= 1.5 });
        else { C.who(g, S, 'mo', { x: 76, lie: 1, l: [0, 9], r: [12, 9], tint, white: 1 }); const q = u - 2.2, y = 40 - Math.min(14, q * 9) + Math.sin(u * 2.5) * 2; if (q > 0) { g.globalAlpha = 0.85; C.rr(g, 96, y, 9, 8, '#f4fbff'); C.rr(g, 97, y - 1, 7, 1, '#f4fbff'); C.rr(g, 98, y + 8, 5, 2, '#f4fbff'); C.rr(g, 100, y + 10, 2, 2, '#f4fbff'); C.rr(g, 98, y + 2, 1, 2, '#3a3a4a'); C.rr(g, 102, y + 2, 1, 2, '#3a3a4a'); C.rr(g, 100, y + 5, 1, 1, '#3a3a4a'); g.globalAlpha = 1; } }
      } },
    // 只差一點點：白墨吃得乾乾淨淨
    lick: { near: 1, d: 2.1, cond: () => Cook228.here('mo'), line: () => '白墨把整盤吃光，抹抹嘴說，就差那麼一點。', snd: [[0.5, 'ex_eat']], fume: 0,
      draw(g, S, u, C) {
        C.me(g, S, u < 1.4 ? {} : { r: [10, 9] }); C.stove(g, S); C.plate(g, 63, 44, C.eat(u, 0.5, 1.3, 3), '#a8703a'); const b = Math.floor(u * 8) % 2;
        if (u < 0.5) C.who(g, S, 'mo', C.come(u, 80));
        else if (u < 1.3) C.who(g, S, 'mo', { x: 80, flip: true, r: b ? [12, 11] : [8, 9], l: [2, 12], mouth: b ? null : '#7a2a20', held: (cell, x, y) => cell(x + (b ? 1 : -1), y - 1, '#a8703a', 2, 1) });
        else { C.who(g, S, 'mo', { x: 80, flip: true, l: [5, 13], r: Math.floor(u * 3) % 2 ? [7, 10] : [8, 10], shut: 1 }); if (u > 1.5) C.mark(g, S.cx + 8, 14, '…'); }
      } },
    // 自己嚐一口，想不出來少什麼
    taste: { near: 1, d: 1.9, line: () => '你嚐了一口，歪著頭想了很久。', snd: [[0.1, 'ex_eat', 0.8]], fume: 0,
      draw(g, S, u, C) { const b = Math.floor(u * 3) % 2; C.me(g, S, u < 0.6 ? { r: Math.floor(u * 7) % 2 ? [8, 9] : [11, 11], held: (cell, x, y) => cell(x, y - 1, '#a8703a', 2, 1) } : { r: b ? [10, 8] : [11, 7], shut: 1, x: S.cx + (b ? 1 : 0) }); C.stove(g, S); C.plate(g, 63, 44, 2, '#a8703a'); if (u > 0.7) C.mark(g, S.cx + 10, 13 - (b ? 1 : 0), '?'); } },
    // 鍋子炸了，臉全黑
    boom: { d: 2.1, fume: 0, line: () => '鍋子炸了，你被熏得只看得見兩隻眼睛。', snd: [[0.05, 'inn_burn'], [0.65, 'st_boom', 0.6], [1.45, 'in_huff', 0.8]],
      at: [[0.65, (S) => { S.flash = 0.12; S.shake = 5; Forge217.smoke(S, 34, 63, 44, '#2e2a2a'); Forge217.smoke(S, 10, 45, 44, '#4a4444'); Cook228.bits(S, 16, 63, 42, ['#5a5e68', '#3c3230', '#8a8f9a', '#c88a3a'], 105); }], [0.8, (S) => Forge217.smoke(S, 6, S.cx + 12, 28, '#5a5454')], [1.45, (S) => Forge217.smoke(S, 5, S.cx + 22, 49, '#8a8484')]],
      draw(g, S, u, C) {
        if (u < 0.65) { const k = u / 0.65, q = Math.floor(u * 30) % 2; C.me(g, S, { m: 'act', r: [10, 12], l: [2, 12], x: S.cx + 3 }); C.stove(g, S); BGX.glow(g, 63, 38, 12 + k * 14, '#ff6a20', 0.5 * k); g.save(); g.translate(q, 0); C.wok(g, 0, C.mix(C.BURN, ['#e0501c', k * 0.8]), { h: Math.round(k * 9), w: Math.round(k * 2) }); g.restore(); return; }
        C.soot(g, 63, 38);
        C.me(g, S, { l: [1, 11], r: [10, 11], tint: ['#1a1616', 0.86], white: Math.floor(u * 5) % 6 !== 0, shut: Math.floor(u * 5) % 6 === 0, mouth: u > 1.4 && u < 1.7 ? '#e8d8d0' : null });
        C.stove(g, S); C.rr(g, 50, 43, 9, 4, '#3c3f47'); C.rr(g, 50, 42, 4, 1, '#6c7078'); C.rr(g, 67, 44, 8, 3, '#3c3f47'); C.rr(g, 71, 42, 4, 2, '#4a4d55');
        if (Math.random() < 0.05) Forge217.smoke(S, 1, S.cx + 8 + Math.random() * 8, 28, '#6a6464');
      } },
    // 狗都不吃
    dog: { d: 2.4, line: () => '後院的黃狗聞了一下，掉頭就跑。', snd: [[0.55, 'st_sniff'], [1.25, 'st_dog', 0.6], [1.35, 'st_run', 0.7]], at: [[1.35, (S) => Forge217.smoke(S, 7, 98, 66, '#a8a298')]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.3 ? { r: [11, 13] } : C.SAD); C.stove(g, S); C.wok(g, 0, null);
        const f = Math.floor(u * 12) % 2 * 2 - 1; C.plate(g, 57, 68);
        if (u < 0.5) C.dog(g, Math.round(132 - C.sg(u, 0, 0.5) * 36), 68, -1, f, false);
        else if (u < 1.15) C.dog(g, 96 + (Math.floor(u * 9) % 2), 68, -1, 0, true);
        else if (u < 1.35) { C.dog(g, 98, 66, -1, 1, false); C.mark(g, 74, 22, '!'); }
        else if (u < 2.1) C.dog(g, Math.round(98 + (u - 1.35) * 90), 68, 1, f * 2, false);
      } },
    // 姜鐵兒拿錘子敲敲看
    hammer: { d: 2.5, cond: () => Cook228.here('tie'), line: () => '姜鐵兒敲了兩錘，菜沒有碎，錘頭掉了。', snd: [[0.8, 'anvil', 0.7], [1.25, 'anvil', 0.9], [1.77, 'clatter', 0.7]], at: [[0.8, (S) => { Forge217.spark(S, 12, 63, 40); S.shake = 2; }], [1.25, (S) => { Forge217.spark(S, 20, 63, 40); S.shake = 3; }]],
      draw(g, S, u, C) {
        const h = (q) => u >= q && u < q + 0.12, hit = h(0.8) || h(1.25), off = u >= 1.25;
        C.me(g, S, hit ? Object.assign({ y: 63 }, C.SHOCK) : u > 1.3 ? { r: [10, 9] } : {}); C.stove(g, S); C.plate(g, 63, 44 - (hit ? 2 : 0));
        if (u < 0.45) { C.who(g, S, 'tie', Object.assign(C.come(u, 80), { r: [10, 10], held: (cell, x, y) => Forge217.hammer(g, x, y, -60, cell) })); return; }
        const up = u < 0.74 || (u > 0.95 && u < 1.19), a = hit ? 0 : up ? -100 : u < 1.25 ? -45 : -35, jump = Math.max(...[0.8, 1.25].map((q) => (u > q - 0.2 && u < q + 0.26 ? Math.min(1, u < q ? (u - q + 0.2) / 0.16 : (q + 0.26 - u) / 0.14) : 0)));
        C.who(g, S, 'tie', { x: hit ? 77 : 80, y: 65 - Math.round(jump * 13), air: jump > 0.3, m: hit ? 'act' : up ? 'wind' : 'idle', flip: true, r: hit ? [11, 8] : up ? [10, 7] : [11, 10], l: [2, 12], shut: hit,
          held: (cell, x, y) => { if (!off || hit) Forge217.hammer(g, x, y, a, cell); else for (let i = -1; i < 5; i++) cell(Math.round(x + Math.cos(a * Math.PI / 180) * i), Math.round(y + Math.sin(a * Math.PI / 180) * i), '#a8743f'); } });
        if (off && !hit) { const k = Math.min(1, (u - 1.37) / 0.4), x = 60 + k * 10, y = 34 - Math.sin(k * Math.PI) * 24 + k * 26; C.rr(g, x, y, 6, 9, '#22242c'); C.rr(g, x + 1, y + 1, 4, 7, '#6c737e'); C.rr(g, x + 1, y + 1, 1, 7, '#a8b0bc'); if (u > 1.6) C.mark(g, 88, 14, '!'); }
      } },
    // 放了辣的：噴火
    fire: { d: 2.5, cond: (S) => S.ids.some((k) => ['chili', 'pepper', 'firepepper'].includes(k)), line: () => '你嚐了一口，嘴裡噴出火來。', snd: [[0.1, 'ex_eat', 0.8], [0.95, 'ex_fire'], [1.9, 'in_huff']], at: [[1.75, (S) => Forge217.smoke(S, 6, S.cx + 20, 47, '#8a8484')]],
      draw(g, S, u, C) {
        const red = ['#f6b090', '#f07850', '#e04a30'][Math.min(2, Math.floor((u - 0.5) * 7))], b = Math.floor(u * 14) % 2, on = u > 0.95 && u < 1.75;
        if (u < 0.5) C.me(g, S, { r: Math.floor(u * 7) % 2 ? [8, 9] : [11, 11], held: (cell, x, y) => cell(x, y - 1, C.BURN, 2, 1) });
        else C.me(g, S, { skin: red, x: S.cx + (u < 1.75 ? b : 0), shut: on, l: on ? [0, 8] : [4, 10], r: on ? [10, 13] : [8, 10 + (Math.floor(u * 6) % 2)], mouth: '#7a1c14' });
        C.stove(g, S); C.plate(g, 63, 44, 2); if (on) C.fire(g, S.cx + 14, 48, Math.round(64 * Math.min(1, (u - 0.95) / 0.18)), u);
        if (on) BGX.glow(g, 66, 46, 30, '#ff8030', 0.5);
      } },
    // 青苗拿去澆花，花頂到天花板
    plant: { d: 2.6, cond: () => Cook228.here('miao'), line: () => '青苗拿去澆花，花一下子頂到了天花板。', snd: [[0.62, 'st_sniff'], [1.1, 'st_pour'], [1.35, 'st_leaf'], [1.7, 'in_slam', 0.6]], at: [[1.7, (S) => { S.shake = 3; Cook228.bits(S, 8, 96, 3, ['#8a6446', '#a07a56'], 40); }]],
      back(g, S, u) {
        const C = Cook228, k = C.sg(u, 1.25, 1.7), x0 = 104, top = 56 - k * 52; C.rr(g, 97, 68, 15, 1, 'rgba(0,0,0,0.35)'); C.rr(g, 99, 59, 11, 9, '#b0603c'); C.rr(g, 98, 57, 13, 3, '#c87850'); C.rr(g, 98, 57, 13, 1, '#e09a70'); C.rr(g, 100, 56, 9, 1, '#3a281c');
        for (let y = 56; y > top; y--) { const x = x0 + Math.sin(y * 0.2) * 3; C.rr(g, x - 1, y, 3, 1, '#4e9a3e'); C.rr(g, x - 1, y, 1, 1, '#7ac45e'); if (y % 9 === 0) { const s = y % 2 ? 1 : -1; C.rr(g, x + (s > 0 ? 2 : -7), y, 6, 3, '#5aae48'); C.rr(g, x + (s > 0 ? 3 : -6), y - 1, 4, 1, '#7ac45e'); } }
        const q = C.sg(u, 1.7, 1.95) * 26; for (let i = 0; i < q; i++) { const y = 3 + Math.sin(i * 0.35) * 2; C.rr(g, x0 - i, y, 1, 3, '#4e9a3e'); if (i % 8 === 5) C.rr(g, x0 - i, y + 3, 4, 4, '#5aae48'); }
        const fx = x0 - q, fy = k < 1 ? top : 9; if (k > 0) { C.rr(g, fx - 5, fy - 2, 11, 5, '#f08ca8'); C.rr(g, fx - 2, fy - 5, 5, 11, '#f08ca8'); C.rr(g, fx - 4, fy - 4, 9, 9, '#f6a8c0'); C.rr(g, fx - 1, fy - 1, 3, 3, '#ffe070'); }
      },
      draw(g, S, u, C) {
        C.me(g, S, u < 1.3 ? {} : u < 2 ? C.SHOCK : { r: [10, 9] }); C.stove(g, S); C.plate(g, 63, 44, u < 0.8 ? 3 : 0);
        if (u < 0.8) C.who(g, S, 'miao', Object.assign(C.come(u, 78), u > 0.5 ? { r: [12, 11], shut: 1 } : {}));
        else if (u < 1.4) C.who(g, S, 'miao', { x: 72, r: u > 1.05 ? [12, 9] : [11, 12], l: [5, 13], held: (cell, x, y, q, AX, AY) => { if (u < 1.05) return C.plate(q, AX + 26, AY + 24); cell(13, 6, '#ffffff', 1, 7); cell(14, 8, '#b8b4aa', 1, 3); C.rr(q, AX + 30, AY + 20 + Math.floor(u * 22) % 6, 3, 9, C.BURN); return null; } });
        else C.who(g, S, 'miao', { x: 70, y: 65 - (Math.floor(u * 5) % 2) * 2, l: [1, 7], r: [11, 7], shut: 1 });
      } },
    // 孫婆婆咬一口，假牙留在盤子上
    teeth: { d: 2.4, cond: () => Cook228.here('sunpo'), line: () => '孫婆婆咬了一口，假牙留在了盤子上。', snd: [[0.6, 'ex_eat', 0.8], [1.15, 'ex_shell', 0.7], [1.6, 'in_rattle', 0.6]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.2 ? {} : C.SHOCK); C.stove(g, S); C.plate(g, 63, 44, 2); const b = Math.floor(u * 8) % 2;
        if (u < 0.5) C.who(g, S, 'sunpo', C.come(u, 80));
        else if (u < 1.1) C.who(g, S, 'sunpo', { x: 80, flip: true, r: b ? [12, 11] : [8, 9], l: [2, 12], mouth: b ? null : '#7a2a20', held: (cell, x, y) => cell(x + (b ? 1 : -1), y - 1, C.BURN, 2, 1) });
        else C.who(g, S, 'sunpo', { x: 82, flip: true, l: u > 1.5 ? [5, 10] : [1, 9], r: u > 1.5 ? [7, 10] : [11, 9], mouth: '#5a1c18', shut: u > 1.5 });
        if (u > 1.05) { const k = C.sg(u, 1.05, 1.3), x = 86 - k * 27, y = 44 - Math.sin(k * Math.PI) * 14 - k * 10, o = u > 1.5 ? Math.floor(u * 12) % 2 * 2 : 1; C.art(g, x, y - o, ['.rrrrrrr.', 'rwwwwwwwr', '.wwwwwww.'], { r: '#e07878', w: '#ffffff' }); C.art(g, x, y + 3 + (o ? 1 : 0), ['.wwwwwww.', 'rwwwwwwwr', '.rrrrrrr.'], { r: '#c86060', w: '#f0ece0' }); }
      } },
    // 胡九娘聞一下，尾巴炸毛
    fox: { d: 2.3, cond: () => Cook228.here('jiu'), line: () => '胡九娘才聞了一下，尾巴的毛全豎了起來。', snd: [[0.6, 'st_sniff'], [1, 'ex_growl', 0.4], [1.02, 'st_spark', 0.7]], at: [[1, (S) => { S.shake = 2; Cook228.bits(S, 10, 102, 40, ['#ffffff', '#fff4f8', '#f07898'], 60); }]],
      draw(g, S, u, C) {
        const on = u > 1, k = on ? Math.min(1, (u - 1) / 0.12) : 0, sh = on ? Math.floor(u * 22) % 2 : 0;
        C.me(g, S, u < 1.1 ? {} : C.SAD); C.stove(g, S); C.plate(g, 63, 44);
        if (u > 0.5) for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.98 - i * 0.12), L = 14 + (i % 2) * 2 + k * 6; for (let q = 5; q <= L; q++) { const w = on ? 3 + (q % 3 === 0 ? 3 : 0) + sh : q < L - 4 ? 3 : 2, x = 93 + Math.cos(a) * q * 1.15, y = 53 + Math.sin(a) * q * (1 + k * 0.35); C.rr(g, x - w / 2, y - w / 2, w, w, q > L - 4 ? '#f07898' : (i + q) % 5 ? '#fff4f8' : '#e0d0dc'); } }
        if (u < 0.5) C.who(g, S, 'jiu', C.come(u, 80));
        else C.who(g, S, 'jiu', on ? { x: 81 + sh, y: 63, air: 1, flip: true, l: [0, 8], r: [12, 8], white: 1 } : { x: 78, flip: true, r: [11, 11], l: [2, 12], shut: u > 0.65 });
        if (on) C.mark(g, 72, 18, '!');
      } },
    // 玄塵說有邪氣，貼符
    fu: { d: 2.4, cond: () => Cook228.here('xuan'), line: () => '玄塵說有邪氣，往盤子上貼了一張符。', snd: [[0.95, 'prop_paper'], [0.97, 'in_slam', 0.5], [1.2, 'in_rattle', 0.6]], at: [[0.96, (S) => { S.shake = 2; S.flash = 0.05; }]],
      draw(g, S, u, C) {
        const on = u > 0.95, j = on && u < 2.1 ? Math.floor(u * 24) % 3 - 1 : 0; C.me(g, S, u < 1 ? {} : { r: [10, 9] }); C.stove(g, S);
        if (on) BGX.glow(g, 63, 40, 18, '#ffe070', 0.35 + 0.15 * Math.sin(u * 9));
        C.plate(g, 63 + j, 44);
        const fu = (x, y) => { C.rr(g, x, y, 8, 14, '#c8902c'); C.rr(g, x + 1, y, 6, 14, '#ffe08a'); C.rr(g, x + 2, y + 2, 4, 1, '#c8342c'); C.rr(g, x + 3, y + 2, 1, 9, '#c8342c'); C.rr(g, x + 2, y + 6, 4, 1, '#c8342c'); C.rr(g, x + 2, y + 9, 1, 3, '#c8342c'); C.rr(g, x + 5, y + 8, 1, 4, '#c8342c'); };
        if (on) { fu(59 + j, 33); for (let i = 0; i < 4; i++) { const q = (u * 0.8 + i * 0.25) % 1; g.globalAlpha = 0.6 * (1 - q); BGX.disc(g, Math.round(63 + Math.sin(i * 2 + u * 3) * 14), Math.round(40 - q * 26), 2, '#7a5ab0'); g.globalAlpha = 1; } }
        if (u < 0.45) C.who(g, S, 'xuan', C.come(u, 80));
        else if (!on) { C.who(g, S, 'xuan', { x: 80, flip: true, m: 'wind', r: [10, 7], l: [6, 10] }); fu(82, 34); }
        else C.who(g, S, 'xuan', { x: u < 1.2 ? 76 : 82, flip: true, m: u < 1.2 ? 'act' : 'idle', r: u < 1.2 ? [12, 10] : [8, 10], l: u < 1.2 ? [2, 12] : [6, 10], shut: u > 1.2 });
      } },
    // 鐵山一口吞下，站著變成石頭
    stone: { d: 2.8, cond: () => Cook228.here('shan'), line: () => '鐵山一口吞下去，說還行，然後就不動了。', snd: [[0.6, 'bs_gulp', 0.35], [1.55, 'ex_stonefall', 0.6], [2.2, 'st_leaves', 0.5]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.7 ? {} : { r: [10, 9] }); C.stove(g, S); C.plate(g, 63, 44, u < 0.75 ? 3 : 0);
        const k = Math.round(C.sg(u, 1.45, 1.75) * 5) / 5 * 0.82, tint = k ? ['#8e8e8a', k] : null;
        if (u < 0.5) C.who(g, S, 'shan', C.come(u, 80));
        else if (u < 0.95) C.who(g, S, 'shan', { x: 80, flip: true, r: [8, 8], l: [6, 9], mouth: '#5a1c18', held: (cell) => cell(6, 7, C.BURN, 4, 2) });
        else C.who(g, S, 'shan', { x: 84, flip: true, l: [2, 12], r: [11, 9], tint, white: k > 0.5, held: (cell, x, y) => cell(x, y - 1, k > 0.4 ? '#8e8e8a' : '#f0c8a0', 1, 1) });
        if (u > 1.95) { const q = C.sg(u, 1.95, 2.25), f = q < 1 && Math.floor(u * 14) % 2; C.bird(g, 118 - q * 28, 4 + q * 16 - (q >= 1 && Math.floor(u * 2) % 3 === 0 ? 1 : 0), -1, f); }
      } },
    // 慧明唸經，菜升天了
    chant: { d: 2.8, fume: 0, cond: () => Cook228.here('huiming'), line: () => '慧明禪師唸了一段經，那盤菜就升天了。', snd: [[0.6, 'st_woodfish'], [1.05, 'st_woodfish'], [1.5, 'ex_good', 0.6]],
      draw(g, S, u, C) {
        const k = C.sg(u, 1, 2.6); C.me(g, S, u < 1.2 ? {} : { r: [8, 11], l: [6, 11] }); C.stove(g, S);
        if (k > 0) for (let y = 0; y < 47; y++) { const w = 7 + y * 0.16; g.globalAlpha = 0.32 * Math.min(1, k * 5); C.rr(g, 63 - w, y, w * 2, 1, '#fff2b0'); g.globalAlpha = 1; }
        const y = 44 - k * 52, f = Math.floor(u * 8) % 2; if (k > 0 && y > -8) { for (const s of [-1, 1]) { C.rr(g, 63 + s * 15 - (s < 0 ? 6 : 0) - 3, y - 6 + (f ? 0 : 3), 9, 3, '#ffffff'); C.rr(g, 63 + s * 13 - 3, y - 3, 7, 3, '#e8eef8'); } C.rr(g, 57, y - 15, 13, 1, '#ffe070'); C.rr(g, 56, y - 14, 1, 2, '#ffe070'); C.rr(g, 70, y - 14, 1, 2, '#ffe070'); C.rr(g, 57, y - 12, 13, 1, '#d8a83a'); }
        if (y > -8) C.plate(g, 63, y);
        C.who(g, S, 'huiming', u < 0.5 ? C.come(u, 82) : { x: 82, flip: true, l: [6, 11], r: [8, 11], shut: 1 });
      } },
    // 艾山的駱駝吐口水
    camel: { d: 2.5, cond: () => Cook228.here('aishan'), line: () => '艾山的駱駝聞了聞，轉頭吐了你一臉口水。', snd: [[0.55, 'st_sniff'], [1.05, 'st_camel', 0.7], [1.5, 'inn_spill', 0.8]], at: [[1.5, (S) => Cook228.bits(S, 12, S.cx + 20, 46, ['#d8ecc8', '#f0fae4', '#b0d0a0'], 45)]],
      draw(g, S, u, C) {
        const wet = u > 1.5, q = C.sg(u, 1.28, 1.5), n = Math.floor(u * 9) % 2;
        C.me(g, S, wet ? { m: 'wind', shut: 1, l: [1, 12], r: [10, 12] } : u > 1 ? C.SHOCK : {});
        if (wet) { for (const [x, y, w, h] of [[4, 13, 7, 3], [13, 15, 8, 4], [6, 20, 5, 3], [15, 22, 5, 3]]) { C.rr(g, S.cx + x, 28 + y, w, h, '#cfe6b8'); C.rr(g, S.cx + x, 28 + y, w, 1, '#f0fae4'); } for (let i = 0; i < 3; i++) { const v = (u * 0.8 + i * 0.33) % 1; C.rr(g, S.cx + 6 + i * 6, 48 + v * 16, 2, 3, '#cfe6b8'); } }
        C.stove(g, S); C.plate(g, 63, 44);
        const x = u < 0.45 ? 116 - C.sg(u, 0, 0.45) * 36 : u < 1 ? 80 + n : u < 1.28 ? 90 : 84; C.camel(g, x, u < 1 ? 28 : u < 1.28 ? 16 : 20, u > 1.28 && u < 1.6);
        if (q > 0 && q < 1) { C.rr(g, 84 - q * 46, 32 + q * 12 - Math.sin(q * 3.1) * 6, 7, 5, '#cfe6b8'); C.rr(g, 88 - q * 44, 31 + q * 12 - Math.sin(q * 3.1) * 6, 4, 2, '#f0fae4'); }
      } },
    // 沈硯把菜鎖走
    chain: { d: 2.7, cond: () => Cook228.here('shenyan'), line: () => '沈硯拿鐵鍊把那盤菜鎖走，說要押回去審。', snd: [[0.75, 'in_rattle'], [1.45, 'clatter', 0.7], [1.7, 'st_steps', 0.7]],
      draw(g, S, u, C) {
        C.me(g, S, u < 0.9 ? {} : u < 1.6 ? C.SHOCK : { r: [11, 11] }); C.stove(g, S);
        const go = C.sg(u, 1.6, 2.7), dx = go * 46, dr = C.sg(u, 1.25, 1.5), px = 63 + dr * 13 + dx, py = u < 1.25 ? 44 : 44 + 23 * dr * dr, w = 1 + (Math.floor(u * 9) % 2);
        const links = (x0, y0, x1, y1) => { const n = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / 3)); for (let i = 0; i <= n; i++) { const k = i / n; C.rr(g, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * 4, 3, 2, i % 2 ? '#c8ccd4' : '#7c808c'); } };
        if (u < 0.5) C.who(g, S, 'shenyan', C.come(u, 82));
        else if (u < 1.55) C.who(g, S, 'shenyan', { x: 82 + (u > 1.2 ? 4 : 0), flip: true, m: u < 0.8 ? 'act' : 'idle', r: [11, 10], l: [2, 12] });
        else C.who(g, S, 'shenyan', { x: 88 + dx, walk: go < 1 ? w : 0, l: [1, 12], r: [10, 12] });
        C.plate(g, px, py);
        if (u > 0.7) { C.rr(g, px - 10, py - 3, 20, 2, '#7c808c'); for (let i = -10; i < 10; i += 4) C.rr(g, px + i, py - 3, 2, 2, '#c8ccd4'); C.rr(g, px - 3, py - 4, 6, 5, '#d8a83a'); C.rr(g, px - 1, py - 2, 2, 2, '#5a3a14'); links(px + 9, py - 2, u < 1.55 ? 84 : 91 + dx, 51); }
      } },
    // 阿牛拿去墊桌腳
    table: { d: 2.6, cond: () => Cook228.here('aniu'), line: () => '阿牛拿去墊桌腳，桌子總算不晃了。', snd: [[0.1, 'in_stool', 0.7], [0.6, 'in_stool', 0.7], [1.45, 'prop_wood'], [1.75, 'st_joy', 0.5]],
      back(g, S, u) {
        const C = Cook228, on = u > 1.45, a = on ? 0 : Math.round(Math.sin(u * 13) * 1.4), r = (x, y, w, h, c) => C.rr(g, x, y, w, h, c); r(84, 67, 30, 1, 'rgba(0,0,0,0.35)');
        r(86, 52 + a, 3, 15 - a - (on ? 3 : 0), '#6a4a30'); r(109, 52 - a, 3, 15 + a, '#6a4a30'); for (let i = 0; i < 30; i++) { r(84 + i, 48 + Math.round(a * (1 - i / 15)), 1, 4, '#9a6e46'); r(84 + i, 48 + Math.round(a * (1 - i / 15)), 1, 1, '#c89a68'); }
        r(100, 44 - a, 8, 4, '#e8e4da'); r(101, 43 - a, 6, 1, '#c88a3a'); if (on) { r(82, 64, 11, 3, C.BURN); r(83, 64, 4, 1, '#6a5a50'); }
      },
      draw(g, S, u, C) {
        C.me(g, S, u < 1.5 ? {} : { r: [10, 9] }); C.stove(g, S); C.plate(g, 63, 44, u < 0.7 ? 3 : 0); const h = (x, y) => (cell, a, b, q, AX, AY) => { C.rr(q, AX + x, AY + y, 11, 5, C.BURN); C.rr(q, AX + x + 1, AY + y, 5, 1, '#6a5a50'); };
        if (u < 0.45) C.who(g, S, 'aniu', C.come(u, 70));
        else if (u < 0.95) C.who(g, S, 'aniu', { x: 70, flip: u < 0.7, r: [11, 12], l: [5, 13], held: u > 0.7 ? h(20, 20) : null });
        else if (u < 1.6) C.who(g, S, 'aniu', { x: 64, sink: 9, r: [12, 12], l: [3, 13], held: u < 1.45 ? h(22, 22) : null });
        else C.who(g, S, 'aniu', { x: 66, l: [2, 12], r: Math.floor(u * 4) % 2 ? [12, 9] : [12, 10], shut: 1 });
      } },
    // 蘇嵐以為失火
    water: { d: 2.4, cond: () => Cook228.here('qing'), line: () => '蘇嵐以為失火，一桶水全潑在你身上。', snd: [[0.05, 'st_run', 0.8], [0.72, 'in_spill'], [1.1, 'st_geyser', 0.4]], at: [[0.86, (S) => { S.shake = 3; Cook228.bits(S, 26, S.cx + 14, 44, ['#8cc4dc', '#c8e8f4', '#5a9cc0'], 80); }], [1.05, (S) => Forge217.smoke(S, 16, 63, 44, '#e8eef0')]],
      draw(g, S, u, C) {
        const wet = u > 0.85, k = C.sg(u, 0.7, 0.88);
        C.me(g, S, wet ? { m: 'wind', shut: Math.floor(u * 3) % 4 !== 0, l: [0, 11], r: [11, 11], tint: ['#5a90b8', 0.32] } : u > 0.55 ? C.SHOCK : {});
        if (wet) { C.rr(g, S.cx - 6, 65, 36, 2, '#6aa8c4'); C.rr(g, S.cx - 2, 65, 14, 1, '#c8e8f4'); for (let i = 0; i < 5; i++) { const q = (u * 1.1 + i * 0.21) % 1; C.rr(g, S.cx + 1 + i * 5, 36 + q * 28, 1, 3, '#c8e8f4'); } }
        C.stove(g, S); C.wok(g, 0, C.BURN);
        const bk = (a) => (cell, x, y) => { cell(x + (a ? 0 : -1), y - (a ? 3 : 0), '#7a5432', a ? 5 : 6, a ? 6 : 5); cell(x + (a ? 4 : -1), y - (a ? 3 : 0), '#4a86a8', a ? 1 : 6, a ? 6 : 1); cell(x + (a ? 1 : -1), y + (a ? -3 : 2), '#4a4a52', a ? 1 : 6, a ? 6 : 1); };
        if (u < 0.5) C.who(g, S, 'qing', Object.assign(C.come(u, 82), { r: [11, 11], l: [7, 12], held: bk(0) }));
        else C.who(g, S, 'qing', u < 0.7 ? { x: 84, flip: true, m: 'wind', r: [8, 11], l: [4, 12], held: bk(0) } : u < 1.3 ? { x: 80, flip: true, m: 'act', r: [12, 10], l: [8, 11], held: bk(1) } : { x: 82, flip: true, l: [2, 12], r: [10, 9], held: null });
        if (k > 0 && k < 1) for (let i = 0; i < 12; i++) { const q = Math.max(0, Math.min(1, k * 1.4 - i * 0.04)); C.rr(g, 80 - q * 52 + (i % 4) * 3, 42 - Math.sin(q * 3.1) * 14 + (i % 5) * 3, 6, 3, i % 3 ? '#8cc4dc' : '#e4f4fa'); }
      } },
    // 野貓叼走又還回來
    cat: { d: 3, line: () => '野貓叼走了，沒多久又叼回來還你。', snd: [[0.1, 'st_cat', 0.8], [0.75, 'st_run', 0.6], [2.2, 'inn_plate', 0.7]],
      draw(g, S, u, C) {
        const f = Math.floor(u * 10) % 2; C.me(g, S, u < 1.9 ? { r: [11, 11] } : C.SAD); C.stove(g, S);
        const P = (x, y) => C.plate(g, x, y);
        if (u < 0.55) { P(63, 44); C.cat(g, 124 - C.sg(u, 0, 0.4) * 30, 68, -1, f); }
        else if (u < 0.75) { const k = C.sg(u, 0.55, 0.72); P(63, 44); C.cat(g, 94 - k * 14, 68 - Math.sin(k * 1.57) * 22, -1, 0); }
        else if (u < 1.25) { const k = C.sg(u, 0.75, 1.2), x = 84 + k * 50; C.cat(g, x, 68 - (1 - k) * 8, 1, f); P(x + 18, 62 - (1 - k) * 8); }
        else if (u < 1.6) C.mark(g, S.cx + 10, 14, '…');
        else { const k = C.sg(u, 1.6, 2.15), x = 132 - k * 36; if (u < 2.2) { P(x - 18, 62); C.cat(g, x, 68, -1, f); } else { P(76, 68); const q = C.sg(u, 2.35, 2.8); if (q < 1) C.cat(g, 96 + q * 40, 68, q > 0 ? 1 : -1, q > 0 ? f : 0); } }
      } },
    // 放了麵粉：麵團一直發
    dough: { d: 2.3, fume: 0, cond: (S) => S.ids.includes('flour'), line: () => '麵團越發越大，把你擠到了牆上。', snd: [[0.05, 'inn_dough'], [0.6, 'st_rub'], [1.3, 'in_slam', 0.6]], at: [[1.3, (S) => { S.shake = 3; }]],
      draw(g, S, u, C) {
        const k = C.sg(u, 0, 1.3), R = 9 + k * 30, H = 6 + k * 46, cx = 63 + k * 6, b = Math.sin(u * 6) * (u > 1.3 ? 0.8 : 1.6), sq = u > 0.75;
        C.me(g, S, sq ? { x: S.cx - C.sg(u, 0.75, 1.3) * 17, m: 'wind', l: [0, 8], r: [9, 8], shut: u > 1.2 } : C.SHOCK); C.stove(g, S); C.wok(g, 0, null);
        for (let j = 0; j < H; j++) { const q = 1 - j / H, w = (R + b) * Math.sqrt(1 - Math.max(0, (j - H * 0.35) / (H * 0.65)) ** 2) * (j < 4 ? 0.8 + j * 0.05 : 1), y = 44 - j + (k > 0.6 ? (k - 0.6) * 30 : 0); C.rr(g, cx - w, y, w * 2, 1, q > 0.85 ? '#d8c49a' : '#f0e2c0'); C.rr(g, cx - w, y, 3, 1, '#fff8e4'); C.rr(g, cx + w - 4, y, 4, 1, '#d8c49a'); }
        for (const [x, y] of [[-0.45, 0.62], [0.2, 0.75], [0.5, 0.4], [-0.1, 0.35]]) C.rr(g, cx + x * R, 44 - H * y + (k > 0.6 ? (k - 0.6) * 30 : 0), 4, 2, '#d8c49a');
        if (k >= 1) { const y = 44 - H * 0.5 + 12; C.rr(g, cx - 9, y, 2, 3, '#6a5230'); C.rr(g, cx + 7, y, 2, 3, '#6a5230'); C.rr(g, cx - 3, y + 5, 6, 1, '#6a5230'); }
      } },
    // 放了雞蛋：孵出小雞
    chick: { d: 2.8, fume: 0, cond: (S) => S.ids.includes('egg'), line: () => '蛋殼裂了，鑽出一隻小雞，繞著你打轉。', snd: [[0.2, 'ex_shell'], [0.55, 'ex_shell'], [0.95, 'ex_shell'], [1.05, 'st_rooster', 0.25]], at: [[0.95, (S) => Cook228.bits(S, 10, 63, 38, ['#fff4e0', '#e8d4b0'], 60)]],
      draw(g, S, u, C) {
        const turn = u > 1.5, a = (u - 1.5) * 2.6, bx = S.cx + 12 + Math.sin(a) * 22, front = Math.cos(a + 1.57) < 0.2, egg = u < 0.95 ? Math.floor(u * 9) % 3 - 1 : 0;
        const ck = () => C.chick(g, bx - 6, 67 - (Math.floor(u * 8) % 2), Math.cos(a) > 0 ? 1 : -1);
        if (turn && !front) ck(); C.me(g, S, u < 1 ? {} : u < 1.5 ? C.SHOCK : { r: [10, 12], l: [3, 12], flip: turn && Math.sin(a) < 0 }); C.stove(g, S); C.plate(g, 63, 44, 0);
        if (u < 0.95) { C.rr(g, 59 + egg, 33, 8, 11, '#fff0d8'); C.rr(g, 58 + egg, 36, 10, 7, '#fff0d8'); C.rr(g, 60 + egg, 34, 2, 4, '#ffffff'); if (u > 0.2) { C.rr(g, 60 + egg, 38, 3, 1, '#8a6a4a'); C.rr(g, 62 + egg, 37, 1, 1, '#8a6a4a'); } if (u > 0.55) { C.rr(g, 63 + egg, 38, 3, 1, '#8a6a4a'); C.rr(g, 65 + egg, 39, 2, 1, '#8a6a4a'); } }
        else { C.rr(g, 55, 41, 5, 3, '#fff0d8'); C.rr(g, 66, 41, 5, 3, '#fff0d8'); if (!turn) { const k = C.sg(u, 1.15, 1.5); C.chick(g, 57 - k * 22, 44 + k * 23 - Math.sin(k * 3.1) * 12, -1); } }
        if (turn && front) ck(); if (u > 1.2 && u < 1.6) C.mark(g, S.cx + 10, 14, '!');
      } },
    // 放了魚：甩你一尾巴，跳窗逃走
    fish: { d: 2.3, cond: (S) => S.ids.some((k) => /fish|carp|bass|perch|eel/.test(k)), line: () => '鍋裡的魚跳起來甩了你一尾巴，從窗戶逃了。', snd: [[0.1, 'st_pan', 0.6], [0.62, 'ex_getup', 0.7], [0.66, 'in_slam', 0.7], [1.3, 'ex_warp', 0.4]], at: [[0.65, (S) => { S.shake = 4; Cook228.bits(S, 10, S.cx + 22, 44, ['#8cc4dc', '#c8e8f4'], 60); }]],
      draw(g, S, u, C) {
        const hit = u > 0.65; const k1 = C.sg(u, 0.25, 0.65), k2 = C.sg(u, 0.8, 1.3);
        if (hit && k2 < 1) { const x = 36 - k2 * 24, y = 34 - Math.sin(k2 * 2.2) * 26; if (k2 > 0) { g.save(); g.beginPath(); g.rect(0, 0, 114, k2 > 0.75 ? 25 : 72); g.clip(); C.fish(g, x, y, -1, 2); g.restore(); } }
        C.me(g, S, !hit ? { r: [11, 12] } : u < 1.4 ? { m: 'wind', x: S.cx - 3, l: [0, 9], r: [11, 13], shut: 1 } : { flip: true, r: [12, 8], l: [2, 12] });
        if (hit && u < 2) { C.rr(g, S.cx + (u < 1.4 ? 15 : 5), 46, 4, 3, '#e86a5a'); }
        if (hit && u < 1.4) C.stars(g, S.cx + 10, 26, u);
        C.stove(g, S); C.wok(g, 0, C.FOOD);
        if (!hit) { const j = Math.floor(u * 14) % 2; C.fish(g, 52 - k1 * 18, 32 - Math.sin(k1 * 2.4) * 18 + (k1 ? 0 : j), k1 > 0.5 ? 1 : -1, 2); } else if (k2 <= 0) C.fish(g, 36, 34, 1, 2);
      } },
    // 血手廚魔要拜師
    bow: { d: 2.4, cond: () => Cook228.here('xueshou'), line: () => '血手廚魔嚐了一口，當場跪下來要拜你為師。', snd: [[0.6, 'ex_eat', 0.8], [1.2, 'in_slam', 0.7], [1.75, 'in_slam', 0.4]], at: [[1.2, (S) => { S.shake = 3; Forge217.smoke(S, 6, 92, 66, '#8a8484'); }]],
      draw(g, S, u, C) {
        const b = Math.floor(u * 8) % 2, kow = u > 1.6 && Math.floor((u - 1.6) * 2.4) % 2 === 0; C.me(g, S, u < 1.2 ? {} : { r: [11, 11], l: [1, 11] }); C.stove(g, S); C.plate(g, 63, 44, 2);
        if (u < 0.5) C.who(g, S, 'xueshou', C.come(u, 80));
        else if (u < 0.95) C.who(g, S, 'xueshou', { x: 80, flip: true, r: b ? [12, 11] : [8, 9], l: [2, 12], held: (cell, x, y) => cell(x + (b ? 1 : -1), y - 1, C.BURN, 2, 1) });
        else if (u < 1.2) C.who(g, S, 'xueshou', Object.assign({ x: 82, flip: true, white: 1 }, C.SHOCK));
        else C.who(g, S, 'xueshou', { x: 84, flip: true, sink: 9, spin: kow ? -48 : 0, l: [6, 11], r: [9, 11], shut: kow });
        if (u > 1.35) { C.mark(g, S.cx + 10, 14, u > 1.9 ? '…' : '!'); for (let i = 0; i < 3; i++) C.star(g, 78 + i * 12, 24 + (i % 2) * 6 - Math.floor(u * 4 + i) % 2, '#ffe070', 1); }
      } },
    // 謝夫掉出齒輪
    gear: { d: 2.5, cond: () => Cook228.here('xiefu'), line: () => '謝夫嚐了一口，掉出兩個齒輪，停住不動了。', snd: [[0.6, 'ex_eat', 0.8], [1.15, 'ex_mech'], [1.5, 'clatter', 0.8]], at: [[1.15, (S) => { Forge217.smoke(S, 10, 92, 30, '#4a4444'); Forge217.spark(S, 10, 92, 34); S.shake = 2; }], [1.7, (S) => Forge217.smoke(S, 5, 92, 28, '#6a6464')]],
      draw(g, S, u, C) {
        const b = Math.floor(u * 8) % 2, on = u > 1.15; C.me(g, S, on ? C.SHOCK : {}); C.stove(g, S); C.plate(g, 63, 44, 2);
        if (u < 0.5) C.who(g, S, 'xiefu', C.come(u, 80));
        else if (!on) C.who(g, S, 'xiefu', { x: 80 + (u > 0.95 ? Math.floor(u * 26) % 2 : 0), flip: true, r: b && u < 0.95 ? [12, 11] : [8, 9], l: [2, 12], held: (cell, x, y) => cell(x + (b ? 1 : -1), y - 1, C.BURN, 2, 1) });
        else C.who(g, S, 'xiefu', { x: 82, flip: true, l: [3, 13], r: [9, 13], white: 1, m: 'wind', spin: u > 1.5 ? 6 : 0 });
        if (on) for (const [i, vx] of [[0, -16], [1, 12]]) { const q = Math.min(u - 1.15, 0.55), x = 92 + vx * q * 1.8, y = Math.min(62, 38 - 40 * q + 130 * q * q); Cook228.cog(g, x, y, 5 - i, q * 9, i ? '#c8a04a' : '#a8adb8'); }
      } },
    // 只差一點：金鈴知道，不說
    rival: { near: 1, d: 2.2, fume: 0, cond: () => Cook228.here('jinling'), line: () => '金鈴嚐了一口，說她知道差什麼，就是不告訴你。', snd: [[0.6, 'ex_eat', 0.8], [1.2, 'in_huff', 0.6]],
      draw(g, S, u, C) {
        const b = Math.floor(u * 8) % 2; C.me(g, S, u < 1.4 ? {} : { r: [11, 9], l: [1, 11] }); C.stove(g, S); C.plate(g, 63, 44, 2, '#a8703a');
        if (u < 0.5) C.who(g, S, 'jinling', C.come(u, 80));
        else if (u < 1.05) C.who(g, S, 'jinling', { x: 80, flip: true, r: b ? [12, 11] : [8, 9], l: [2, 12], held: (cell, x, y) => cell(x + (b ? 1 : -1), y - 1, '#a8703a', 2, 1) });
        else C.who(g, S, 'jinling', { x: 82, y: 65 - (u < 1.25 ? 2 : 0), l: [4, 12], r: [7, 12], shut: 1 });
        if (u > 1.35) C.mark(g, S.cx + 10, 13 - (Math.floor(u * 3) % 2), '?'); if (u > 1.15) C.star(g, 107, 30 + Math.floor(u * 4) % 2, '#ffe070', 2);
      } },
    // 只差一點：兩個人搶著吃光
    share: { near: 1, d: 2.3, fume: 0, cond: () => Cook228.here('mo') && Cook228.here('aniu'), line: () => '白墨和阿牛搶著吃光，問差了什麼，都說忘了。', snd: [[0.5, 'ex_eat'], [0.95, 'ex_eat']],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.4 ? {} : { r: [10, 9] }); const b = Math.floor(u * 9) % 2, n = C.eat(u, 0.5, 1.35, 3), eat = u > 0.5 && u < 1.35;
        const him = (id, x, q) => C.who(g, S, id, u < 0.5 ? C.come(u, x) : eat ? { x: x + (q ? 1 : 0), flip: true, r: q ? [12, 11] : [8, 9], l: [2, 12], mouth: q ? null : '#7a2a20', held: (cell, hx, hy) => cell(hx + (q ? 1 : -1), hy - 1, '#a8703a', 2, 1) } : { x, flip: true, l: [5, 13], r: [9, 9 + (Math.floor(u * 3 + (id === 'mo' ? 1 : 0)) % 2)], shut: 1 });
        him('aniu', 90, !b); C.stove(g, S); him('mo', 74, b); C.plate(g, 63, 44, n, '#a8703a'); if (u > 1.5) C.mark(g, S.cx + 9, 14, '…');
      } },
    // ---------- 製藥 ----------
    // 白芷聞一下，倒進花盆，花蔫了
    flower: { brew: 1, cx: 26, d: 2.5, cond: (S) => S.who === 'baizhi', line: () => '白芷聞了聞，順手倒進花盆，花當場就蔫了。', snd: [[0.1, 'st_sniff'], [0.85, 'st_pour'], [1.6, 'st_leaf']],
      back: (g, S, u) => Cook228.flower(g, 15, 68, u < 1.2 ? 0 : Math.round(Cook228.sg(u, 1.2, 1.9) * 8) / 8),
      draw(g, S, u, C) {
        const pour = u > 0.75 && u < 1.45;
        C.me(g, S, u < 0.7 ? { l: [6, 12], r: [10, 10], shut: 1, held: (cell, x, y, q, AX, AY) => C.bowl(q, AX + 20, AY + 21, C.MESS) }
          : pour ? { flip: true, l: [6, 12], r: [12, 10], held: (cell) => { cell(12, 8, '#b8b4aa', 1, 3); cell(13, 7, '#d8d4ca', 1, 5); cell(14, 7, '#ffffff', 1, 5); cell(15, 9, C.MESS, 1, 3); } } : { flip: u < 1.9, l: [2, 12], r: u < 1.9 ? [9, 12] : [8, 9], shut: u >= 1.9 });
        if (pour) { C.rr(g, S.cx - 6, 52, 2, 6, C.MESS); C.rr(g, S.cx - 6, 52 + Math.floor(u * 20) % 5, 1, 2, '#9ab05a'); }
        C.stove(g, S); C.pot(g, 63, 51, C.MESS, 0, false); if (u > 2) C.mark(g, S.cx + 9, 13, '…');
      } },
    // 白墨以為是湯
    drink: { brew: 1, d: 2.5, cond: () => Cook228.here('mo'), line: () => '白墨以為是湯，喝了一大碗，整個人都綠了。', snd: [[0.6, 'ex_drink'], [1.7, 'bs_gulp', 0.35]],
      draw(g, S, u, C) {
        C.me(g, S, u < 0.6 ? {} : u < 2 ? Object.assign({ y: 65 - Math.floor(u * 6) % 2 }, C.SHOCK) : C.SAD); C.stove(g, S); C.pot(g, 63, 51, C.MESS, 0, false);
        const k = Math.round(C.sg(u, 1.2, 1.8) * 6) / 6 * 0.6, tint = k ? ['#5cab34', k] : null;
        if (u < 0.5) C.who(g, S, 'mo', C.come(u, 80));
        else if (u < 1.15) C.who(g, S, 'mo', { x: 80, flip: true, l: [6, 11], r: [9, 9], shut: 1, held: (cell, x, y, q, AX, AY) => C.bowl(q, AX + 15, AY + 19, C.MESS, 0) });
        else C.who(g, S, 'mo', { x: 85 + (u > 1.6 ? Math.round(Math.sin(u * 5)) : 0), flip: true, l: [2, 12], r: [11, 12], tint, white: u > 1.4, held: (cell, x, y, q, AX, AY) => C.bowl(q, AX + 26, AY + 25, C.MESS, 0) });
        if (u > 1.65) for (let i = 0; i < 4; i++) { const q = (u * 0.7 + i * 0.27) % 1, x = 92 + Math.sin(u * 3 + i * 2) * 4 + i * 2, y = 44 - q * 34; g.globalAlpha = 1 - q; BGX.disc(g, Math.round(x), Math.round(y), 1 + i % 3, '#9ae06a'); C.rr(g, x - 1, y - 1, 1, 1, '#e8ffd0'); g.globalAlpha = 1; }
      } },
    // 只差一點：白墨喝了說解渴
    thirst: { brew: 1, near: 1, d: 2, cond: () => Cook228.here('mo'), line: () => '白墨喝了一碗，說很解渴，可惜沒有藥效。', snd: [[0.6, 'ex_drink']], fume: 0,
      draw(g, S, u, C) {
        C.me(g, S, u < 1.3 ? {} : { r: [10, 9] }); C.stove(g, S); C.pot(g, 63, 51, '#a8803c', 0, false);
        if (u < 0.5) C.who(g, S, 'mo', C.come(u, 80));
        else if (u < 1.15) C.who(g, S, 'mo', { x: 80, flip: true, l: [6, 11], r: [9, 9], shut: 1, held: (cell, x, y, q, AX, AY) => C.bowl(q, AX + 15, AY + 19, '#a8803c', 0) });
        else C.who(g, S, 'mo', { x: 85, flip: true, l: Math.floor(u * 3) % 2 ? [6, 10] : [5, 10], r: [11, 12], shut: 1, held: (cell, x, y, q, AX, AY) => C.bowl(q, AX + 26, AY + 25, '#a8803c', 0) });
        if (u > 1.3) C.mark(g, S.cx + 9, 14, '…');
      } },
    // 喝下去什麼事都沒有
    nothing: { brew: 1, near: 1, d: 2, line: (S) => `${S.who === 'player' ? '你' : '白芷'}喝了一碗，等了半天，什麼事也沒有。`, snd: [[0.15, 'ex_drink']], fume: 0,
      draw(g, S, u, C) {
        const b = Math.floor(u * 2.5) % 2, bowl = (x, y) => (cell, hx, hy, q, AX, AY) => C.bowl(q, AX + x, AY + y, '#a8803c', 0);
        C.me(g, S, u < 0.75 ? { m: 'wind', l: [6, 11], r: [9, 9], shut: 1, held: bowl(15, 19) } : { l: [2, 12], r: [11, 12], shut: b && u > 1.2, held: bowl(26, 25) });
        C.stove(g, S); C.pot(g, 63, 51, '#a8803c', 0, false); if (u > 0.95) C.mark(g, S.cx + 9, 14, '…');
      } },
    // 蓋子飛上去，掉下來扣在頭上
    lid: { brew: 1, d: 2.4, line: (S) => `爐蓋衝上天，掉下來正好扣在${S.who === 'player' ? '你' : '白芷'}頭上。`, snd: [[0.05, 'in_rattle'], [0.5, 'st_geyser', 0.4], [1.3, 'clatter']], at: [[0.5, (S) => { Forge217.smoke(S, 18, 63, 36, '#a8b890'); S.shake = 2; }], [1.3, (S) => { S.shake = 3; Forge217.spark(S, 8, S.cx + 13, 28); }]],
      draw(g, S, u, C) {
        const q = Math.floor(u * 26) % 2, on = u >= 1.3, y = u < 0.5 ? null : u < 0.8 ? 38 - (u - 0.5) * 190 : u < 1.15 ? -20 : -20 + C.sg(u, 1.15, 1.3) * 53;
        C.me(g, S, u < 0.5 ? { m: 'act', r: [10, 12], x: S.cx + 2 } : on ? { m: 'wind', l: [1, 13], r: [10, 13], shut: 1, y: u < 1.38 ? 67 : 65 } : { l: [2, 12], r: [10, 8] });
        C.stove(g, S); C.pot(g, 63 + (u < 0.5 ? q : 0), 51, C.MESS, u < 0.5 ? 1 + q * 2 : 0, u < 0.5);
        if (y != null && !on) C.lid(g, u < 0.8 ? 63 : S.cx + 13, y);
        if (on) { C.lid(g, S.cx + 11, u < 1.38 ? 35 : 33); C.stars(g, S.cx + 12, 24, u); } else if (u > 0.75 && u < 1.15) C.mark(g, S.cx + 9, 14, '?');
      } },
    // 藥膏黏住杓子
    sticky: { brew: 1, d: 2.4, line: (S) => `藥膏把杓子黏住了，${S.who === 'player' ? '你' : '白芷'}用力一拔，摔了個四腳朝天。`, snd: [[0.2, 'st_rub'], [0.7, 'st_rub'], [1.35, 'in_slam', 0.8]], at: [[1.25, (S) => Cook228.bits(S, 12, 56, 40, ['#66783a', '#8a9a4a', '#4a5a2a'], 70)], [1.4, (S) => { S.shake = 3; }]],
      draw(g, S, u, C) {
        const pull = (u > 0.2 && u < 0.5) || (u > 0.7 && u < 1.25), x = S.cx + (pull ? -3 - (u > 0.7 ? Math.floor(u * 18) % 2 : 0) : 2), c = '#8a9a4a';
        if (u < 1.25) {
          const hx = x + (pull ? 20 : 24), hy = pull ? 51 : 50; C.stove(g, S); C.pot(g, 63, 51, C.MESS, 0, false);
          if (pull) for (let i = 0; i < 9; i++) { const k = i / 9; C.rr(g, hx + 12 + (56 - hx - 12) * k + k * 6, 42 + Math.sin(k * Math.PI) * 4 - 3 * (1 - k), 3, 2, i % 2 ? c : C.MESS); }
          C.me(g, S, { x, m: pull ? 'wind' : 'act', l: [6, 11], r: [11, 11], shut: pull, held: (cell, a, b) => { for (let i = 1; i < 6; i++) cell(a + i, b - (i >> 1), '#a8743f'); cell(a + 5, b - 4, c, 3, 3); } });
          return;
        }
        C.stove(g, S); C.pot(g, 63, 51, C.MESS, 0, false);
        const fly = u < 1.4; C.me(g, S, { x: 16, y: fly ? 58 : 67, lie: -1, air: 1, l: [0, 8], r: [12, 8], shut: 1, held: (cell, a, b) => { for (let i = 1; i < 5; i++) cell(a + i, b - i, '#a8743f'); cell(a + 4, b - 7, c, 3, 3); } });
        if (!fly) { C.stars(g, 14, 40, u); C.rr(g, 9, 53, 5, 4, c); C.rr(g, 12, 57, 2, 2, c); }
      } },
    // 藥煙聞多了，站著睡著
    sleep: { brew: 1, d: 2.6, line: (S) => `${S.who === 'player' ? '你' : '白芷'}聞了幾口藥煙，站著就睡著了。`, snd: [[0.1, 'st_sniff'], [1.1, 'st_snore']], fume: 0,
      draw(g, S, u, C) {
        for (let i = 0; i < 6; i++) { const q = (S.t * 0.45 + i / 6) % 1, x = 62 - q * 34, y = 38 - Math.sin(q * 2.6) * 9 + Math.sin(S.t * 2 + i) * 2; g.globalAlpha = 0.4 * (1 - q * 0.8); BGX.disc(g, Math.round(x), Math.round(y), 2 + Math.round(q * 3), '#b48ad0'); g.globalAlpha = 1; }
        const out = u > 0.95, sway = out ? 0 : Math.round(Math.sin(u * 8));
        C.me(g, S, { x: S.cx + sway, m: out ? 'wind' : 'idle', shut: out || Math.floor(u * 6) % 2, l: [2, 13], r: u < 0.4 ? [8, 9] : [9, 13] });
        C.stove(g, S); C.pot(g, 63, 51, '#8a5aa8', 0, false);
        if (out) { const b = 1 + Math.round(2.2 * (0.5 + 0.5 * Math.sin(u * 3))); g.globalAlpha = 0.85; BGX.disc(g, S.cx + 17 + b, 49, b, '#c8e8f4'); g.globalAlpha = 1; for (let i = 0; i < 2; i++) { const q = (u * 0.5 + i * 0.5) % 1; g.globalAlpha = 1 - q * 0.8; C.mark0(g, S.cx + 22 + q * 9, 26 - q * 18, 'z', '#ffffff'); g.globalAlpha = 1; } }
      } },
    // 頭上長蘑菇
    mush: { brew: 1, d: 2.3, line: (S) => `${Cook228.nm(S)}喝了一口，頭上長出三朵蘑菇。`, snd: [[0.15, 'ex_drink'], [0.8, 'ex_ting', 0.7], [1.05, 'ex_ting', 0.8], [1.3, 'ex_ting', 0.9]],
      draw(g, S, u, C) {
        const on = u > 0.8; C.me(g, S, u < 0.65 ? { m: 'wind', l: [6, 11], r: [9, 9], shut: 1, held: (cell, x, y, q, AX, AY) => C.bowl(q, AX + 15, AY + 19, C.MESS, 0) } : u < 1.6 ? { l: [2, 12], r: [10, 12] } : { l: [1, 6], r: [11, 6] });
        C.stove(g, S); C.pot(g, 63, 51, C.MESS, 0, false); if (!on) return;
        [[4, 33, '#d8503c'], [20, 33, '#8a6ac0'], [12, 30, '#e08a3c']].forEach(([x, y, c], i) => { const k = C.sg(u, 0.8 + i * 0.25, 0.95 + i * 0.25); C.shroom(g, S.cx + x, y, k * (i === 2 ? 1.5 : 1.05), c); });
        if (u > 1.7) C.mark(g, 5, 16, '?');
      } },
    // 頭髮豎起來
    hair: { brew: 1, d: 2.2, line: (S) => `${Cook228.nm(S)}喝了一口，頭髮一根一根豎了起來。`, snd: [[0.15, 'ex_drink'], [0.8, 'st_spark'], [0.95, 'st_spark'], [1.1, 'st_spark']], at: [[0.8, (S) => { S.flash = 0.06; S.shake = 2; }]],
      draw(g, S, u, C) {
        const on = u > 0.8, k = C.sg(u, 0.8, 1.1), j = on ? Math.floor(u * 20) % 2 : 0, look = LOOKS[S.who] || {}, hc = look.hair || '#2a2024';
        if (on) for (let i = 0; i < 11; i++) { const a = -Math.PI * (0.06 + i * 0.088), n = (11 + (i % 2) * 5) * k + j, ox = S.cx + 12 + Math.cos(a) * 9, oy = 39 + Math.sin(a) * 9; for (let q = 0; q < n; q++) C.rr(g, ox + Math.cos(a) * q - 1, oy + Math.sin(a) * q, q > n - 4 ? 1 : 3, 2, hc); }
        C.me(g, S, u < 0.65 ? { m: 'wind', l: [6, 11], r: [9, 9], shut: 1, held: (cell, x, y, q, AX, AY) => C.bowl(q, AX + 15, AY + 19, C.MESS, 0) } : on ? { l: [1, 10], r: [11, 10], white: u < 1.5, shut: u > 1.9 && Math.floor(u * 3) % 5 === 0 } : { r: [10, 12] });
        C.stove(g, S); C.pot(g, 63, 51, C.MESS, 0, false);
        if (on && Math.floor(u * 7) % 3 === 0) { const x = S.cx + (Math.floor(u * 11) % 2 ? 30 : -7), y = 26; C.rr(g, x, y, 3, 1, '#ffe870'); C.rr(g, x + 1, y + 1, 2, 2, '#ffe870'); C.rr(g, x, y + 3, 3, 1, '#ffe870'); C.rr(g, x, y + 4, 1, 3, '#ffe870'); }
      } },
    // 大泡泡把人裝走
    bubble: { brew: 1, d: 2.8, fume: 0, line: (S) => `藥罐吹出一個大泡泡，把${Cook228.nm(S)}裝在裡面飄走了。`, snd: [[0.1, 'in_brew', 0.7], [0.95, 'ex_warp', 0.4]],
      draw(g, S, u, C) {
        const k = C.sg(u, 0.1, 0.85), go = C.sg(u, 0.85, 1.05), up = C.sg(u, 1.1, 2.6), R = 4 + k * 13 + go * 9, bx = 63 - go * (63 - S.cx - 12), by = 38 - k * 12 + go * 18 - up * 20 + (up >= 1 ? Math.sin(u * 2) * 1.5 : 0);
        const ball = () => { g.globalAlpha = 0.28; BGX.disc(g, Math.round(bx), Math.round(by), Math.round(R), '#c8a8f0'); g.globalAlpha = 1; for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2; C.rr(g, bx + Math.cos(a) * R, by + Math.sin(a) * R, 1, 1, i % 3 ? '#e8d8ff' : '#a8f0e8'); } C.rr(g, bx - R * 0.6, by - R * 0.6, 4, 2, '#ffffff'); C.rr(g, bx - R * 0.7, by - R * 0.45, 2, 4, '#ffffff'); };
        if (go < 1) C.me(g, S, u > 0.6 ? C.SHOCK : {}); else C.me(g, S, { x: bx - 12, y: by + 19, air: 1, l: [1, 9], r: [11, 9 + Math.floor(u * 4) % 2], spin: Math.sin(u * 1.6) * 9 });
        if (go >= 1) ball(); C.stove(g, S); C.pot(g, 63, 51, C.MESS, 0, false); if (go < 1) ball();
        for (let i = 0; i < 3; i++) { const q = (u * 0.5 + i * 0.33) % 1; g.globalAlpha = 1 - q; C.rr(g, 60 + i * 4, 36 - q * 26, 2, 2, '#e8d8ff'); g.globalAlpha = 1; }
      } },
    // 整個人縮小
    tiny: { brew: 1, d: 2.4, line: (S) => `${Cook228.nm(S)}喝了一小口，整個人縮得比藥罐還矮。`, snd: [[0.15, 'ex_drink'], [0.8, 'ex_warp', 0.6], [1.5, 'ex_getup', 0.4]], at: [[0.8, (S) => Forge217.smoke(S, 16, S.cx + 12, 58, '#c8a8e0')]],
      draw(g, S, u, C) {
        const k = C.sg(u, 0.8, 1.05), hop = u > 1.4 ? Math.abs(Math.sin(u * 7)) * 5 : 0;
        if (k < 1) C.me(g, S, Object.assign({ z: 1 - k * 0.62 }, u < 0.7 ? { m: 'wind', l: [6, 11], r: [9, 9], shut: 1, held: (cell, x, y, q, AX, AY) => C.bowl(q, AX + 15, AY + 19, C.MESS, 0) } : C.SHOCK));
        C.stove(g, S); C.pot(g, 63, 51, C.MESS, 0, false); C.bowl(g, u < 0.8 ? -40 : S.cx + 30, 65, C.MESS, 0);
        if (k >= 1) { C.me(g, S, { z: 0.38, y: 65 - hop, air: hop > 1, l: [1, 7], r: [11, 7] }); C.mark(g, S.cx + 20, 34 - hop, '!'); }
      } },
    // 老鼠扛走藥罐
    rat: { brew: 1, d: 2.6, fume: 0, line: () => '老鼠偷喝了一口，扛起整個藥罐就跑。', snd: [[0.5, 'ex_drink', 0.5], [1.05, 'ex_getup', 0.6], [1.5, 'st_run', 0.8]],
      draw(g, S, u, C) {
        const f = Math.floor(u * 11) % 2; C.me(g, S, u < 1.1 ? {} : u < 1.9 ? C.SHOCK : { m: 'act', r: [12, 9], l: [2, 12], mouth: '#7a2a20' }); C.stove(g, S);
        if (u < 0.35) { const k = C.sg(u, 0, 0.35); C.pot(g, 63, 51, C.MESS, 0, false); C.rat(g, 116 - k * 30, 68, -1, f); }
        else if (u < 0.5) { const k = C.sg(u, 0.35, 0.5); C.pot(g, 63, 51, C.MESS, 0, false); C.rat(g, 86 - k * 8, 68 - k * 26, -1, 0); }
        else if (u < 1) { C.pot(g, 63, 51, C.MESS, 0, false); C.rat(g, 73, 42 + (f ? 1 : 0), -1, 0); }
        else {
          const k = C.sg(u, 1.05, 1.35), q = C.sg(u, 1.5, 2.3), x = 74 + q * 56, big = 1 + k * 0.5, gy = 50 + C.sg(u, 1.4, 1.5) * 18; if (q >= 1) return;
          C.pot(g, x + 6, gy - 13 - k * 3 - (q > 0 ? f : 0), C.MESS, 0, false); C.rat(g, x - 6, gy, q > 0 ? 1 : -1, q > 0 ? f : 0);
          C.rr(g, x - 6, gy - 9 - 5 * big, 4, 6 * big, '#b8aca4'); C.rr(g, x + 13, gy - 9 - 5 * big, 4, 6 * big, '#b8aca4'); if (k > 0.5) { C.rr(g, x - 8, gy - 13, 4, 4, '#d0c6be'); C.rr(g, x + 15, gy - 13, 4, 4, '#d0c6be'); }
        }
      } },
    // 放了薄荷或雪蓮：整個結冰
    ice: { brew: 1, d: 2.3, fume: 0, cond: (S) => S.ids.some((k) => ['bohe', 'lotus', 'mint'].includes(k)), line: (S) => `藥罐結成一塊冰，連爐火和${S.who === 'player' ? '你的' : '白芷的'}手都凍住了。`, snd: [[0.2, 'ex_ice', 0.7], [0.9, 'ex_ice', 0.9], [1.5, 'in_rattle', 0.5]], at: [[0.9, (S) => Cook228.bits(S, 12, 63, 44, ['#c8f0ff', '#ffffff', '#8cd0f0'], 60)]],
      draw(g, S, u, C) {
        const k = Math.round(C.sg(u, 0.15, 0.9) * 6) / 6, sh = u > 1.1 ? Math.floor(u * 22) % 2 : 0;
        C.me(g, S, u < 0.9 ? { m: 'act', r: [12, 10], l: [2, 12] } : { m: 'act', x: S.cx + sh, r: [12, 10], l: [2, 12], tint: ['#a8d8f4', 0.42], shut: Math.floor(u * 3) % 4 === 0 });
        if (k < 0.5) C.stove(g, S); else { const t0 = S.t; S.t = 1; try { C.stove(g, S); } finally { S.t = t0; } g.globalAlpha = 0.45; C.rr(g, 51, 50, 26, 17, '#a8e0ff'); g.globalAlpha = 1; for (let i = 0; i < 4; i++) { C.rr(g, 58 + i * 3, 59 - (i % 2) * 2, 2, 5 + (i % 2) * 2, '#c8f0ff'); } }
        C.pot(g, 63, 51, '#a8e0ff', 0, false);
        if (k > 0) { g.globalAlpha = 0.5; C.rr(g, 63 - 14 * k, 51 - 17 * k, 28 * k, 17 * k, '#a8e0ff'); g.globalAlpha = 1; C.rr(g, 63 - 14 * k, 51 - 17 * k, 28 * k, 1, '#ffffff'); C.rr(g, 63 - 14 * k, 51 - 17 * k, 2, 17 * k, '#e4f8ff'); C.rr(g, 52, 38, 2, 5, '#ffffff'); C.rr(g, 55, 37, 1, 3, '#ffffff'); for (const [x, h] of [[52, 5], [57, 8], [66, 6], [72, 9]]) C.rr(g, x, 51, 2, h * k, '#d8f4ff'); }
        for (let i = 0; i < 6; i++) { const q = (u * 0.45 + i / 6) % 1; C.rr(g, 20 + i * 15 + Math.sin(u * 2 + i) * 4, q * 66, 1 + i % 2, 1 + i % 2, '#ffffff'); }
      } },
    // 整個人發光
    lamp: { brew: 1, d: 2.3, line: (S) => `${Cook228.nm(S)}喝了一口，全身亮得像一盞燈籠。`, snd: [[0.15, 'ex_drink'], [0.9, 'ex_good', 0.5]], at: [[0.9, (S) => { S.flash = 0.08; }]],
      draw(g, S, u, C) {
        const on = u > 0.9; C.stove(g, S); C.pot(g, 63, 51, C.MESS, 0, false);
        if (!on) { C.me(g, S, u < 0.7 ? { m: 'wind', l: [6, 11], r: [9, 9], shut: 1, held: (cell, x, y, q, AX, AY) => C.bowl(q, AX + 15, AY + 19, C.MESS, 0) } : { r: [10, 11] }); return; }
        g.globalAlpha = 0.62; C.rr(g, -2, -2, 118, 76, '#0c0a14'); g.globalAlpha = 1; const p = 0.6 + 0.12 * Math.sin(u * 5);
        BGX.glow(g, S.cx + 12, 46, 46, '#ffc850', p * 0.7); BGX.glow(g, S.cx + 12, 46, 24, '#fff0a0', p);
        C.me(g, S, { l: [2, 11], r: [10, 11 - (Math.floor(u * 2) % 2)], tint: ['#ffe88a', 0.6], air: 1 });
        for (let i = 0; i < 3; i++) { const a = u * 2.4 + i * 2.1; C.art(g, S.cx + 10 + Math.cos(a) * 24, 34 + Math.sin(a * 1.4) * 13, Math.floor(u * 12 + i) % 2 ? ['w.w', '.b.'] : ['...', 'wbw'], { w: '#d8c8a0', b: '#5a4630' }); }
      } },
    // 陸小七脹成一顆球
    ball: { brew: 1, d: 2.7, cond: () => Cook228.here('xiaoqi'), line: () => '陸小七搶著試喝，鼓成一顆球，滾出門去了。', snd: [[0.6, 'ex_drink'], [1.1, 'ex_warp', 0.5], [1.75, 'st_cart', 0.7]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.1 ? {} : u < 1.8 ? C.SHOCK : { m: 'act', r: [12, 9], l: [2, 12] }); C.stove(g, S); C.pot(g, 63, 51, C.MESS, 0, false);
        if (u < 0.5) return void C.who(g, S, 'xiaoqi', C.come(u, 82));
        if (u < 1.1) return void C.who(g, S, 'xiaoqi', { x: 82, flip: true, l: [6, 11], r: [9, 9], shut: 1, held: (cell, x, y, q, AX, AY) => C.bowl(q, AX + 15, AY + 19, C.MESS, 0) });
        const k = C.sg(u, 1.1, 1.5), R = Math.round(9 + k * 9), q = C.sg(u, 1.75, 2.55), cx = 94 + q * 46, cy = 66 - R, c = LOOKS.xiaoqi.cloth || '#e0a030'; if (q >= 1) return undefined;
        g.save(); g.translate(cx, cy); g.rotate(q * 7); g.translate(-cx, -cy);
        BGX.disc(g, cx, cy, R + 1, '#2a1c14'); BGX.disc(g, cx, cy, R, c); BGX.disc(g, cx - 3, cy - 3, Math.max(2, R - 6), PX.shade(c, 0.18)); C.rr(g, cx - R, cy + 3, R * 2, 3, PX.shade(c, -0.35)); for (const s of [-1, 1]) { BGX.disc(g, cx + s * R, cy - 2, 2, '#f0c8a0'); BGX.disc(g, cx + s * 6, cy + R, 2, '#4a3226'); }
        g.beginPath(); g.rect(cx - 30, cy - R - 26, 60, 28); g.clip(); C.who(g, S, 'xiaoqi', { x: cx - 12, y: cy - R + 18, air: 1, white: 1, l: [5, 14], r: [6, 14] }); g.restore();
        return undefined;
      } },
    // 只差一點：七彩的煙
    rainbow: { brew: 1, near: 1, d: 2.2, fume: 0, line: () => '藥罐冒出七彩的煙，看起來很厲害，其實沒用。', snd: [[0.1, 'in_brew', 0.7], [0.4, 'ex_good', 0.5]],
      draw(g, S, u, C) {
        const cs = ['#f06a6a', '#f0a850', '#f0e070', '#8ad070', '#70b8e8', '#a888e0']; for (let i = 0; i < 24; i++) { const q = (u * 0.5 + i / 24) % 1; if (u * 0.5 < q - 0.02 && u < 2) continue; g.globalAlpha = 0.75 * (1 - q); BGX.disc(g, Math.round(63 + Math.sin(q * 7 + i) * (4 + q * 20)), Math.round(38 - q * 40), 2 + Math.round(q * 4), cs[i % 6]); g.globalAlpha = 1; }
        C.me(g, S, u < 1.4 ? { l: [1, 8], r: [11, 8] } : { l: [2, 13], r: [9, 13], shut: Math.floor(u * 2) % 3 === 0 }); C.stove(g, S); C.pot(g, 63, 51, '#a8803c', 0, false); if (u > 1.5) C.mark(g, S.cx + 9, 13, '…');
      } },
    // 只差一點：玄塵把脈
    pulse: { brew: 1, near: 1, d: 2.3, fume: 0, cond: () => Cook228.here('xuan'), line: (S) => `玄塵替${Cook228.nm(S)}把了脈，說沒壞處，也沒好處。`, snd: [[0.1, 'ex_drink'], [1.2, 'in_huff', 0.5]],
      draw(g, S, u, C) {
        C.stove(g, S); C.pot(g, 63, 51, '#a8803c', 0, false); C.me(g, S, u < 0.5 ? { m: 'wind', l: [6, 11], r: [9, 9], shut: 1, held: (cell, x, y, q, AX, AY) => C.bowl(q, AX + 15, AY + 19, '#a8803c', 0) } : { r: [12, 12], l: [2, 12] });
        if (u < 0.6) C.who(g, S, 'xuan', C.come(u, 42, 0.6)); else { const no = u > 1.5; C.who(g, S, 'xuan', { x: 42 + (no ? 3 : 0), flip: true, r: no ? [8, 11] : [12, 12], l: no ? [2, 11] : [6, 9], shut: u < 1.5 || Math.floor(u * 3) % 4 === 0 }); }
        if (u > 1.5) { C.mark(g, 62, 14, '…'); C.mark(g, S.cx - 2, 14, '?'); }
      } },
    // 只差一點：慧明喝完很平靜
    calm: { brew: 1, near: 1, d: 2.3, fume: 0, cond: () => Cook228.here('huiming'), line: () => '慧明禪師喝完，說心裡平靜多了，別的沒有。', snd: [[0.6, 'ex_drink'], [1.4, 'st_woodfish']],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.4 ? {} : { r: [10, 9] }); C.stove(g, S); C.pot(g, 63, 51, '#a8803c', 0, false);
        if (u < 0.5) return void C.who(g, S, 'huiming', C.come(u, 82));
        if (u > 1.3) { const a = 0.35 + 0.1 * Math.sin(u * 3); BGX.glow(g, 94, 38, 22, '#ffe890', a); }
        C.who(g, S, 'huiming', u < 1.2 ? { x: 82, flip: true, l: [6, 11], r: [9, 9], shut: 1, held: (cell, x, y, q, AX, AY) => C.bowl(q, AX + 15, AY + 19, '#a8803c', 0) } : { x: 82, flip: true, l: [6, 11], r: [8, 11], shut: 1 });
        if (u > 1.5) C.mark(g, S.cx + 9, 14, '…');
        return undefined;
      } },
  },
  // ---------- 成功的橋段（v231） ----------
  // 寫法跟 GAG 一樣，u 從菜（藥）升好以後開始算。菜放大兩倍擺在灶上（dish），人站在兩邊；演完結果頁出來，畫面還會一直動，所以每一段都要能一直演下去
  JOY: (u) => (Math.floor(u * 2.2) % 2 ? { l: [1, 7], r: [11, 8] } : { l: [0, 8], r: [11, 7] }),
  // 灶面的高度；菜擺在上面。left 還剩多少（從上面吃掉），half 只剩左邊幾成，w 橫的壓扁幾成（轉盤子），x、y 是底下中間那一點
  top(S) { return S.brew ? 50 : 47; },
  dish(g, S, o = {}) {
    const x = o.x ?? 63, y = o.y ?? Cook228.top(S) - (S.lift || 0), z = o.z || 2, w = o.w ?? 1, left = o.left ?? 1, [t, b] = S.box || [0, 16], h = b - t, cut = Math.round((1 - left) * h * 0.62);
    if (left <= 0) { if (S.brew) return; Cook228.plate(g, x, y - 3, 0); return; }
    if (!S.icon) return;
    g.save();
    try {
      g.translate(Math.round(x), Math.round(y)); if (o.spin) { g.translate(0, -h * z / 2); g.rotate(o.spin * Math.PI / 180); g.translate(0, h * z / 2); }
      g.drawImage(S.icon, 0, t + cut, 16 * (o.half || 1), h - cut, Math.round(-8 * z * w), (cut - h) * z, 16 * z * w * (o.half || 1), (h - cut) * z);
    } finally { g.restore(); }
  },
  // 站在灶邊一口一口吃；o 補別的姿勢
  munch(g, S, id, x, u, o) { const b = Math.floor(u * 8) % 2; Cook228.who(g, S, id, Object.assign({ x, flip: true, r: b ? [12, 11] : [8, 9], l: [2, 12], mouth: b ? null : '#7a2a20', held: (cell, hx, hy) => cell(hx + (b ? 1 : -1), hy - 1, S.fc, 2, 1) }, o)); },
  // 走進來、吃（a 到 b 秒）、吃完站著；回傳菜剩幾成
  guest(g, S, id, u, a, b, after, n = 3) {
    if (u < 0.45) Cook228.who(g, S, id, Cook228.come(u, 80)); else if (u < a) Cook228.who(g, S, id, { x: 80, flip: true, l: [2, 12], r: [12, 11] }); else if (u < b) Cook228.munch(g, S, id, 80, u); else Cook228.who(g, S, id, Object.assign({ x: 80, flip: true }, after));
    return Cook228.eat(u, a, b, n) / n;
  },
  // 擠在窗外的人：隨便幾種客人的樣子
  passer(S, i, t) { S.pass = S.pass || []; return S.pass[i] || (S.pass[i] = getCharSprite(Sim.makeGuestLook(GUEST_TYPES[t])).idle); },
  heart(g, x, y, c = '#f0607c') { Cook228.art(g, Math.round(x), Math.round(y), ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'], { x: c }); Cook228.rr(g, x + 1, y + 1, 1, 1, '#ffd0d8'); },
  // 一顆一顆往上飄的愛心
  hearts(g, x, y, u, n = 3) { for (let i = 0; i < n; i++) { const q = (u * 0.55 + i / n) % 1; g.globalAlpha = 1 - q; Cook228.heart(g, x + Math.sin(u * 2 + i * 2.1) * 5 + (i - 1) * 5, y - q * 20); g.globalAlpha = 1; } },
  note(g, x, y, c = '#ffe070') { Cook228.mark0(g, x, y, 'n', c); },
  // 九條尾巴：amp 搖多大、sp 搖多快
  tails(g, x, y, u, hot, amp = 0.04, sp = 2, len = 16) { for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.98 - i * 0.12); for (let q = 5; q < len + (i % 2) * 2; q++) { const w = q < len - 5 ? (len > 16 ? 4 : 3) : 2; Cook228.rr(g, x + Math.cos(a + (amp > 0.05 ? Math.sin(u * sp + i) * amp * q / 16 : 0)) * q * 1.1, y + Math.sin(a + Math.sin(u * sp + i) * amp) * q, w, w, q > len - 4 ? (hot ? '#ff8a2c' : '#f07898') : '#fff4f8'); } } },
  // 一碗堆尖的飯：h 飯多高
  rice(g, x, y, h, w = 8) { const r = (a, b, c, d, k) => Cook228.rr(g, x + a, y + b, c, d, k); for (let j = 0; j < h; j++) { const q = Math.max(1, Math.round((w - 1) * Math.sqrt(1 - (j / h) ** 2))); r(-q, -5 - j, q * 2, 1, j > h - 3 ? '#ffffff' : '#f4f0e4'); if (j % 3 === 1) r(-q + 2 + (j * 5) % (q + 2), -5 - j, 2, 1, '#dcd4c0'); } r(-w, -5, w * 2, 2, '#c85a3c'); r(-w + 1, -3, w * 2 - 2, 2, '#a8442c'); r(-w + 3, -1, w * 2 - 6, 1, '#7c3020'); },
  CHEER: {
    // 自己：拋鍋，菜在半空中轉一圈
    flip: { d: 1.8, line: () => '你把菜往上一拋，轉了一圈，穩穩落回盤子裡。', snd: [[0.1, 'wok_toss', 0.9], [1, 'inn_plate', 0.8], [1.15, 'ex_ting', 0.6]], at: [[1, (S) => { S.shake = 2; Forge217.spark(S, 10, 63, 46); }]],
      draw(g, S, u, C) {
        const k = C.sg(u, 0.1, 1), up = Math.sin(k * Math.PI);
        C.me(g, S, u < 1 ? { m: 'act', r: up > 0.3 ? [12, 7] : [12, 11], l: [2, 12] } : C.JOY(u)); C.stove(g, S); C.plate(g, 63, 44, 0);
        C.dish(g, S, { y: 45 - up * 15 + (u > 1 && u < 1.08 ? 1 : 0), spin: k * 360 }); if (u > 1.1 && Math.floor(u * 3) % 2) { C.star(g, 46, 22, '#ffe070', 2); C.star(g, 84, 34, '#ffffff', 2); }
      } },
    // 自己：愣住，再吃一口
    again: { d: 2, line: () => '你嚐了一口，愣了一下，又趕緊嚐了第二口。', snd: [[0.1, 'ex_eat', 0.8], [0.6, 'ex_ting', 0.7], [1.2, 'ex_eat']],
      draw(g, S, u, C) {
        const b = Math.floor(u * 7) % 2, bite = { r: b ? [8, 9] : [12, 11], mouth: b ? '#7a2a20' : null, held: (cell, x, y) => cell(x, y - 1, S.fc, 2, 1) };
        C.me(g, S, u < 0.55 || u > 1.2 ? Object.assign({ x: S.cx + (u > 1.2 ? 2 : 0) }, bite) : { l: [2, 12], r: [10, 10], y: u < 0.68 ? 63 : 65 }); C.stove(g, S); C.dish(g, S, { left: 1 - Math.min(2, Math.max(0, Math.floor((u - 1.2) * 1.4) + 1)) / 4 }); if (u > 0.55 && u < 1.25) C.mark(g, S.cx + 9, 13, '!');
      } },
    // 窗外擠滿人
    window: { cx: 20, d: 2, line: () => '香味飄出窗外，窗口一下子擠滿了人頭。', snd: [[0.5, 'st_run', 0.6], [0.7, 'st_sniff'], [1.1, 'st_sniff', 0.8]],
      back(g, S, u) {
        g.save();
        try {
          g.beginPath(); g.rect(6, 9, 20, 14); g.clip();
          [['farmer', 5, 0.45], ['kid', 15, 0.65], ['lady', 10, 0.95]].forEach(([t, x, a], i) => { const k = Cook228.sg(u, a, a + 0.18); if (!k) return; const im = Cook228.passer(S, i, t); g.drawImage(im, 0, 0, im.width, 12, x + (Math.floor(u * 3 + i) % 2 && k >= 1 ? 1 : 0), 24 - Math.round(k * (i === 2 ? 11 : 13)) + (i === 2 ? 3 : 0), im.width, 12); });
        } finally { g.restore(); }
        Cook228.rr(g, 3, 23, 26, 2, '#4a3222');
        for (let i = 0; i < 9; i++) { const q = (u * 0.7 + i / 9) % 1; if (q > u * 1.6) continue; g.globalAlpha = 0.55 * (1 - q * 0.7); BGX.disc(g, Math.round(58 - q * 34), Math.round(27 - q * 8 + Math.sin(q * 9 + u * 3) * 2), 1 + Math.round(q * 1.5), '#fff4d8'); g.globalAlpha = 1; }
      },
      draw(g, S, u, C) { C.me(g, S, u < 1 ? { l: [2, 12], r: [11, 10] } : { flip: true, l: [2, 11], r: Math.floor(u * 3) % 2 ? [12, 8] : [12, 9] }); C.stove(g, S); C.dish(g, S); if (u > 1 && u < 2) C.mark(g, S.cx + 26, 18, '!'); } },
    // 野貓連魚都不要了
    cat: { d: 2, line: () => '野貓放下嘴裡的魚，蹲在灶邊等開飯。', snd: [[0.1, 'st_run', 0.4], [0.75, 'prop_cloth', 0.5], [1.1, 'st_cat', 0.7]],
      draw(g, S, u, C) {
        const k = C.sg(u, 0, 0.65), x = 124 - k * 26, put = u > 0.75; C.me(g, S, u < 1.1 ? {} : { r: [11, 12] }); C.stove(g, S); C.dish(g, S);
        C.cat(g, x, 67 - (u > 1.1 && u < 1.25 ? 3 : 0), -1, k < 1 ? Math.floor(u * 10) % 2 : 0); C.fish(g, put ? 84 : x - 21, put ? 64 : 57, -1, 1); if (put) C.rr(g, 83, 70, 13, 1, 'rgba(0,0,0,0.3)');
        if (u > 1.2) C.hearts(g, 92, 44, u, 2);
      } },
    // 黃狗把自己的碗叼來
    dog: { d: 2.1, line: () => '後院的黃狗叼來自己的碗，往灶前一放。', snd: [[0.1, 'st_run', 0.6], [0.8, 'prop_cup', 0.9], [1.1, 'st_dog', 0.6]],
      draw(g, S, u, C) {
        const k = C.sg(u, 0, 0.6), x = 132 - k * 26, put = u > 0.8, w = Math.floor(u * 9) % 2, hop = u > 1.1 && u < 1.9 ? Math.abs(Math.sin(u * 9)) * 3 : 0; C.me(g, S, u < 1.2 ? {} : C.JOY(u * 0.7)); C.stove(g, S); C.dish(g, S);
        C.dog(g, x, 68 - hop, -1, k < 1 ? w * 2 - 1 : 0, u > 0.65 && u < 0.95 ? 1 : 0); if (put) C.rr(g, x + 14, 47 - hop + w * 2, 3, 4, '#f4e2b8');
        C.bowl(g, put ? 88 : x - 27, put ? 69 : 54, '#8a7a60', 0); if (u > 1.2) C.heart(g, 84, 34 - Math.floor(u * 3) % 2);
      } },
    // 艾山的駱駝咬走半盤
    camel: { d: 2.1, cond: () => Cook228.here('aishan'), line: () => '艾山的駱駝伸頭進來，一口咬走了半盤。', snd: [[0.1, 'st_camel', 0.5], [0.75, 'ex_eat']], at: [[0.75, (S) => { S.shake = 2; Cook228.bits(S, 7, 74, 38, [S.fc, '#ffffff', S.fc], 50); }]],
      draw(g, S, u, C) {
        const bite = u > 0.75, x = u < 0.7 ? 116 - C.sg(u, 0, 0.7) * 48 : bite ? 68 + C.sg(u, 0.8, 1.2) * 14 : 68; C.me(g, S, u < 0.7 ? {} : u < 1.6 ? C.SHOCK : { l: [2, 12], r: [10, 9] }); C.stove(g, S); C.dish(g, S, { half: bite ? 0.5 : 1 });
        C.camel(g, x, 21 + (u > 1.2 ? Math.floor(u * 4) % 2 : 0), bite ? Math.floor(u * 6) % 2 : u > 0.4); if (bite && u < 1.8) C.rr(g, x + 1, 35, 7, 4, S.fc); if (u > 1 && u < 1.9) C.mark(g, S.cx + 9, 13, '!');
      } },
    // 白墨試毒
    mo: { d: 2.2, cond: () => Cook228.here('mo'), line: () => '白墨說要替你試毒，試到只剩下一個盤子。', snd: [[0.55, 'ex_eat'], [1, 'ex_eat'], [1.6, 'bs_gulp', 0.3]],
      draw(g, S, u, C) { C.me(g, S, u < 1.4 ? {} : { r: [12, 10], y: u < 1.52 ? 63 : 65 }); C.stove(g, S); C.dish(g, S, { left: C.guest(g, S, 'mo', u, 0.55, 1.5, { l: [5, 13], r: Math.floor(u * 3) % 2 ? [7, 13] : [8, 13], shut: 1 }) }); if (u > 1.45) C.mark(g, S.cx + 9, 13, '!'); } },
    // 阿蓮捧著臉
    lian: { d: 2, cond: () => Cook228.here('lian'), line: () => '阿蓮嚐了一口，捧著臉說今晚要多煮一鍋飯。', snd: [[0.55, 'ex_eat'], [1.05, 'ex_good', 0.5]],
      draw(g, S, u, C) { C.me(g, S, u < 1 ? {} : C.JOY(u)); C.stove(g, S); C.dish(g, S, { left: Math.max(0.67, C.guest(g, S, 'lian', u, 0.55, 1, { x: 80 + Math.round(Math.sin(u * 4)), l: [3, 9], r: [8, 9], shut: 1 })) }); if (u > 1.05) C.hearts(g, 90, 26, u); } },
    // 阿牛捧著一盆飯衝進來
    aniu: { d: 2, cond: () => Cook228.here('aniu'), line: () => '阿牛聞到香味，捧著一盆白飯就衝進來了。', snd: [[0.05, 'st_run', 0.8], [0.5, 'in_slam', 0.4], [0.9, 'ex_eat'], [1.4, 'ex_eat']], at: [[0.5, (S) => { S.shake = 2; Forge217.smoke(S, 6, 100, 66, '#a8a298'); }]],
      draw(g, S, u, C) {
        const k = C.sg(u, 0, 0.5), b = Math.floor(u * 8) % 2, h = 15 - Math.min(7, Math.floor(Math.max(0, u - 0.9) * 5)); C.me(g, S, u < 0.5 ? {} : u < 1.1 ? C.SHOCK : { r: [11, 11] }); C.stove(g, S); C.dish(g, S);
        C.who(g, S, 'aniu', { x: 122 - k * 42, flip: true, walk: k < 1 ? 1 + Math.floor(u * 13) % 2 : 0, l: [4, 13], r: u > 0.9 && b ? [8, 10] : [9, 13], mouth: u > 0.9 && b ? '#7a2a20' : null }); C.rice(g, 134 - k * 42 - 3, 63 - (k < 1 ? b : 0), h, 9); if (u > 0.6 && u < 1.2) C.mark(g, 66, 18, '!');
      } },
    // 青苗頭上開花
    miao: { d: 2, cond: () => Cook228.here('miao'), line: () => '青苗嚐了一口，頭頂開出一朵好大的花。', snd: [[0.55, 'ex_eat'], [1.1, 'st_leaf'], [1.35, 'ex_ting', 0.8]],
      draw(g, S, u, C) {
        const k = C.sg(u, 1.05, 1.35), sw = Math.round(Math.sin(u * 3)); C.me(g, S, u < 1.3 ? {} : C.JOY(u)); C.stove(g, S); C.dish(g, S, { left: Math.max(0.67, C.guest(g, S, 'miao', u, 0.55, 1, { l: [2, 11], r: [10, 11], shut: 1 })) });
        if (!k) return; const x = 92 + sw, y = 30 - Math.round(k * 7), n = Math.round(k * 5); C.rr(g, 91, y, 2, 31 - y, '#4e9a3e'); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]]) BGX.disc(g, Math.round(x + a * n), Math.round(y - 1 + b * n), Math.max(1, n - 2), a && b ? '#f07898' : '#ff9ab8'); BGX.disc(g, x, y - 1, Math.max(1, n - 3), '#ffe070');
      } },
    // 胡九娘的尾巴藏不住
    jiu: { d: 2, cond: () => Cook228.here('jiu'), line: () => '胡九娘嚐了一口，九條尾巴藏不住，全搖了起來。', snd: [[0.55, 'ex_eat', 0.8], [1.05, 'prop_cloth'], [1.2, 'ex_good', 0.4]],
      draw(g, S, u, C) { C.me(g, S, u < 1.1 ? {} : { l: [2, 12], r: [11, 9] }); if (u > 1.05) C.tails(g, 91, 52, u, false, 0.22, 9, 24); C.stove(g, S); C.dish(g, S, { left: Math.max(0.67, C.guest(g, S, 'jiu', u, 0.55, 1.05, { l: [2, 12], r: [8, 10], shut: 1 })) }); if (u > 1.2) C.hearts(g, 74, 28, u, 2); } },
    // 金鈴嘴硬
    jinling: { d: 2.1, cond: () => Cook228.here('jinling'), line: () => '金鈴說還可以，手上的筷子卻一直沒有停。', snd: [[0.55, 'ex_eat'], [1.1, 'ex_eat'], [1.6, 'ex_eat']],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.2 ? {} : { l: [5, 12], r: [8, 12], shut: Math.floor(u * 2) % 4 === 0 }); C.stove(g, S); C.dish(g, S, { left: Math.max(0.34, C.eat(u, 0.7, 2.4, 4) / 4) }); const b = Math.floor(u * 8) % 2;
        if (u < 0.45) C.who(g, S, 'jinling', C.come(u, 80)); else C.who(g, S, 'jinling', { x: 80, flip: true, shut: 1, l: [4, 12], r: b ? [12, 11] : [8, 9], mouth: b ? null : '#7a2a20', held: (cell, x, y) => { cell(x + 1, y - 1, '#c89a5a', 3, 1); cell(x + 1, y + 1, '#c89a5a', 3, 1); if (!b) cell(x + 3, y, S.fc, 2, 1); } });
        if (u > 1.2) C.mark(g, 74, 18, 'v', '#3a9a4a');
      } },
    // 沈硯：人證物證都在
    shenyan: { d: 2, cond: () => Cook228.here('shenyan'), line: () => '沈硯嚐了一口，說人證物證都在，這道菜好吃。', snd: [[0.55, 'ex_eat', 0.8], [1.15, 'ex_ting', 0.7]],
      draw(g, S, u, C) { C.me(g, S, u < 1.1 ? {} : C.JOY(u)); C.stove(g, S); C.dish(g, S, { left: Math.max(0.67, C.guest(g, S, 'shenyan', u, 0.55, 1.05, { m: 'act', x: 82, l: [3, 12], r: [12, 10 - (Math.floor(u * 2) % 2)] })) }); if (u > 1.15) C.mark(g, 80, 18, 'v', '#3a9a4a'); } },
    // 慧明：一口半盤
    huiming: { d: 2, cond: () => Cook228.here('huiming'), line: () => '慧明禪師說只嚐一口，一口就去了半盤。', snd: [[0.75, 'bs_gulp', 0.4], [1.2, 'st_woodfish', 0.8]], at: [[0.75, (S) => Cook228.bits(S, 6, 72, 36, [S.fc, '#ffffff'], 40)]],
      draw(g, S, u, C) {
        C.me(g, S, u < 0.8 ? {} : { l: [1, 10], r: [12, 9], y: u < 0.92 ? 63 : 65 }); C.stove(g, S); C.dish(g, S, { left: u < 0.75 ? 1 : 0.4 }); const b = Math.floor(u * 5) % 2;
        if (u < 0.45) return void C.who(g, S, 'huiming', C.come(u, 80));
        C.who(g, S, 'huiming', u < 0.8 ? { x: 78, flip: true, m: 'act', l: [2, 12], r: [12, 10], mouth: '#7a2a20' } : { x: 81, flip: true, l: [6, 11], r: [8, 11], shut: 1, mouth: b ? '#a85a48' : null }); if (u > 0.8) { C.rr(g, 80 + (b ? 0 : 1), 47, 5, 5, LOOKS.huiming.skin || '#f0c8a0'); C.rr(g, 80 + (b ? 0 : 1), 47, 5, 1, '#ffe4cc'); } if (u > 0.95 && u < 2.2) C.mark(g, S.cx + 9, 13, '!');
        return undefined;
      } },
    // 鐵山背過身去
    shan: { d: 2.1, cond: () => Cook228.here('shan'), line: () => '鐵山嚐了一口，背過身去，說是煙燻到了眼睛。', snd: [[0.55, 'ex_eat'], [1.2, 'st_sniff', 0.8]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.2 ? {} : { m: 'act', x: S.cx + 2, l: [2, 12], r: [11, 11] }); C.stove(g, S); C.dish(g, S, { left: Math.max(0.67, C.guest(g, S, 'shan', u, 0.55, 1.05, { x: 82, back: 1, y: 65 - (Math.floor(u * 5) % 5 === 0 ? 1 : 0) })) });
        if (u > 1.2) for (let i = 0; i < 2; i++) { const q = (u * 0.9 + i * 0.5) % 1; const x = i ? 105 : 80; C.rr(g, x, 46 + q * 18, 2, 3, '#8cd0f0'); C.rr(g, x, 46 + q * 18, 1, 1, '#ffffff'); } if (u > 1.4) C.mark(g, 72, 18, '…');
      } },
    // 血手廚魔笑不出來
    xueshou: { d: 2.1, cond: () => Cook228.here('xueshou'), line: () => '血手廚魔嚐了一口，笑聲停了，說明天再來比過。', snd: [[0.1, 'st_laugh', 0.6], [0.7, 'ex_eat', 0.8]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.3 ? {} : { l: [3, 13], r: [8, 13], y: 65 - (Math.floor(u * 3) % 2) }); C.stove(g, S); C.dish(g, S, { left: u < 0.7 ? 1 : 0.67 });
        if (u < 0.7) C.who(g, S, 'xueshou', Object.assign(C.come(u, 80), { l: [1, 7], r: [11, 7], shut: 1, mouth: Math.floor(u * 9) % 2 ? '#7a1c14' : null })); else if (u < 1.05) C.munch(g, S, 'xueshou', 80, u); else C.who(g, S, 'xueshou', u < 1.6 ? { x: 80, flip: true, l: [2, 13], r: [9, 13], white: 1 } : { x: 84, l: [4, 12], r: [8, 11], shut: Math.floor(u * 2) % 4 === 0 });
        if (u > 1.05) C.mark(g, 72, 18, '…');
      } },
    // 呂布的盤子山
    lubu: { d: 2.4, cond: () => Cook228.here('lubu'), line: () => '呂布一口氣吃了十盤，盤子疊得比人還高。', snd: [[0.5, 'ex_eat'], [0.95, 'inn_plate', 0.8], [1.3, 'ex_eat'], [1.65, 'inn_plate', 0.8], [2.1, 'st_laugh', 0.5]],
      draw(g, S, u, C) {
        const n = Math.min(10, Math.floor(Math.max(0, u - 0.55) * 6.5)), done = n >= 10; C.me(g, S, u < 1.2 ? { m: 'act', r: [12, 10], l: [2, 12] } : done ? { l: [2, 13], r: [9, 13], shut: 1, mouth: Math.floor(u * 3) % 2 ? '#a85a48' : null } : { m: Math.floor(u * 6) % 2 ? 'act' : 'idle', r: [12, 10], l: [2, 12] }); C.stove(g, S); C.dish(g, S, { left: done ? 0.4 : 1 });
        for (let i = 0; i < n; i++) { const x = 105 + (i * 7 % 3) - 1 + (done ? Math.round(Math.sin(u * 3) * i * 0.12) : 0), y = 67 - i * 4; C.rr(g, x - 8, y - 3, 16, 2, '#f4f0e6'); C.rr(g, x - 8, y - 1, 16, 1, '#b8b4aa'); C.rr(g, x - 5, y, 10, 1, '#8a867c'); }
        if (u < 0.45) C.who(g, S, 'lubu', C.come(u, 74)); else if (!done) C.munch(g, S, 'lubu', 74, u * 1.4); else C.who(g, S, 'lubu', { x: 74, flip: true, l: [1, 7], r: [11, 7], shut: 1, mouth: Math.floor(u * 5) % 2 ? '#7a1c14' : null });
      } },
    // 謝夫的齒輪越轉越快
    xiefu: { d: 2, cond: () => Cook228.here('xiefu'), line: () => '謝夫不用吃飯，胸口的齒輪卻越轉越快。', snd: [[0.6, 'ex_mech', 0.6], [1.3, 'ex_mech', 0.8]],
      draw(g, S, u, C) {
        const a = u < 0.6 ? 0 : (u - 0.6) ** 2 * 3 % 60; C.me(g, S, u < 1.2 ? {} : C.JOY(u)); C.stove(g, S); C.dish(g, S);
        if (u < 0.5) return void C.who(g, S, 'xiefu', C.come(u, 80)); C.who(g, S, 'xiefu', { x: 80 + (u > 1.3 ? Math.floor(u * 14) % 2 : 0), flip: true, l: [2, 13], r: [10, 13] });
        C.cog(g, 91, 54, 5, a, '#e0b84a'); C.cog(g, 100, 48, 3, -a * 1.6, '#a8adb8'); C.cog(g, 83, 49, 2, -a * 2, '#c88a4a'); if (u > 1.3) for (let i = 0; i < 2; i++) { const q = (u * 1.4 + i * 0.5) % 1; g.globalAlpha = 0.6 * (1 - q); BGX.disc(g, Math.round(92 + (i ? 1 : -1) * (13 + q * 6)), Math.round(38 - q * 9), 1 + Math.round(q * 3), '#f4f4f4'); g.globalAlpha = 1; }
        return undefined;
      } },
    // 孫婆婆一直添飯
    sunpo: { d: 2.2, cond: () => Cook228.here('sunpo'), line: () => '孫婆婆嚐了一口，往你碗裡添了三大勺飯。', snd: [[0.4, 'ex_eat', 0.7], [0.85, 'st_stir'], [1.25, 'st_stir'], [1.65, 'st_stir']],
      draw(g, S, u, C) {
        const n = Math.max(0, Math.min(3, Math.floor((u - 0.85) / 0.4) + 1)), dip = u > 0.7 && u < 1.95 && (u - 0.75) % 0.4 < 0.2; C.me(g, S, { l: [6, 13], r: [10, 13], shut: n >= 3 && Math.floor(u * 2) % 3 === 0 }); C.rice(g, S.cx + 18, 62, 4 + n * 7, 8); C.stove(g, S); C.dish(g, S, { left: u < 0.4 ? 1 : 0.67 });
        if (u < 0.4) C.who(g, S, 'sunpo', C.come(u, 80, 0.4)); else C.who(g, S, 'sunpo', { x: 80 - (dip ? 6 : 0), flip: true, m: dip ? 'act' : 'idle', l: [2, 12], r: dip ? [12, 8] : [11, 10], shut: 1, held: (cell, x, y) => { cell(x + 1, y - 1, '#8a5c38', 5, 1); cell(x + 5, y - 2, '#c89a5a', 3, 3); if (n < 3) cell(x + 5, y - 3, '#ffffff', 3, 2); } });
        if (n >= 3) C.mark(g, S.cx + 26, 12, '!');
      } },
    // 瑤光飄起來
    yaoguang: { d: 2.1, cond: () => Cook228.here('yaoguang'), line: () => '瑤光嚐了一口，兩隻腳慢慢離開了地面。', snd: [[0.55, 'ex_eat', 0.8], [1.1, 'ex_good', 0.5]],
      draw(g, S, u, C) {
        const k = C.sg(u, 1.05, 1.9), y = 65 - k * 13 + (k >= 1 ? Math.round(Math.sin(u * 2.2) * 2) : 0); C.me(g, S, u < 1.2 ? {} : { l: [2, 12], r: [11, 8] }); C.stove(g, S); C.dish(g, S, { left: u < 0.55 ? 1 : 0.67 });
        if (u < 0.45) return void C.who(g, S, 'yaoguang', C.come(u, 82)); if (u < 1.05) return void C.munch(g, S, 'yaoguang', 82, u); BGX.glow(g, 94, y - 18, 24, '#c8d8ff', 0.45 * k); g.globalAlpha = 0.35 * (1 - k * 0.5); C.rr(g, 86, 66, 16, 2, '#0c0705'); g.globalAlpha = 1;
        C.who(g, S, 'yaoguang', { x: 82, y, air: 1, flip: true, l: [1, 10], r: [11, 10], shut: 1 }); for (let i = 0; i < 5; i++) { const a = u * 1.3 + i * 1.26; C.star(g, Math.round(94 + Math.cos(a) * 16), Math.round(y - 15 + Math.sin(a) * 15), i % 2 ? '#ffe070' : '#c8d8ff', 1 + (Math.floor(u * 4 + i) % 2)); }
        return undefined;
      } },
    // 陸小七頂盤子
    xiaoqi: { d: 2, cond: () => Cook228.here('xiaoqi'), line: () => '陸小七用一根筷子頂著盤子轉，一滴湯都沒灑。', snd: [[0.6, 'prop_cloth', 0.8], [1.2, 'ex_ting', 0.6]],
      draw(g, S, u, C) {
        const on = u > 0.65, y = 37 + Math.round(Math.sin(u * 4)); C.me(g, S, u < 0.7 ? {} : u < 1.5 ? C.SHOCK : C.JOY(u)); C.stove(g, S);
        if (u < 0.5) C.who(g, S, 'xiaoqi', C.come(u, 76)); else C.who(g, S, 'xiaoqi', { x: 76, flip: true, l: [1, 11], r: on ? [12, 9] : [12, 11], shut: u > 1.4 });
        if (!on) return void C.dish(g, S); C.rr(g, 75, y, 1, 50 - y, '#e0c08a'); C.dish(g, S, { x: 75, y: y + 1, w: 0.35 + 0.65 * Math.abs(Math.cos(u * 7)) }); for (const s of [-1, 1]) if (Math.floor(u * 6) % 2) C.rr(g, 75 + s * 19, y - 10, 1, 6, '#ffffff'); return undefined;
      } },
    // 蘇嵐倒掛下來
    qing: { d: 2, cond: () => Cook228.here('qing'), line: () => '蘇嵐從梁上倒掛下來，先夾走了一塊。', snd: [[0.35, 'prop_cloth'], [0.95, 'ex_eat']],
      draw(g, S, u, C) {
        const k = C.sg(u, 0.25, 0.6), y = -6 + k * 44 + (k >= 1 ? Math.round(Math.sin(u * 3)) : 0), got = u > 0.85, b = Math.floor(u * 7) % 2; C.me(g, S, u < 0.6 ? {} : u < 1.4 ? C.SHOCK : { l: [2, 12], r: [11, 10] }); C.stove(g, S); C.dish(g, S, { left: got ? 0.67 : 1 }); if (!k) return;
        C.rr(g, 91, -2, 2, y - 28, '#c8b48c'); C.who(g, S, 'qing', { x: 80, y, air: 1, spin: 180, l: got ? [2, 9] : [3, 11], r: got && b ? [8, 9] : [12, 8], mouth: got && b ? '#7a2a20' : null, held: (cell, x, h) => { cell(x + 1, h, '#c89a5a', 3, 1); if (got && u < 1.6) cell(x + 3, h - 1, S.fc, 2, 2); } }); if (u > 0.6 && u < 1.4) C.mark(g, S.cx + 9, 13, '!');
      } },
    // 劍無歸押劍
    yan: { d: 2.2, cond: () => Cook228.here('yan'), line: () => '劍無歸吃完說再來一盤，先把劍押在灶上。', snd: [[0.55, 'ex_eat'], [1.55, 'ex_ting', 0.8]], at: [[1.55, (S) => { S.shake = 1.5; }]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.6 ? {} : { l: [2, 12], r: [12, 9], y: u < 1.72 ? 63 : 65 }); C.stove(g, S); C.dish(g, S, { left: C.guest(g, S, 'yan', u, 0.55, 1.35, { l: [2, 12], r: u > 1.55 && u < 1.9 ? [12, 11] : [9, 12] }) });
        if (u > 1.55) { C.rr(g, 45, 45, 26, 2, '#dce4ec'); C.rr(g, 45, 45, 26, 1, '#ffffff'); C.rr(g, 43, 45, 2, 1, '#dce4ec'); C.rr(g, 71, 43, 2, 5, '#c8a04a'); C.rr(g, 73, 45, 7, 2, '#5a3a2a'); if (Math.floor(u * 2) % 2) C.star(g, 52, 43, '#ffffff', 2); C.mark(g, S.cx + 9, 13, '!'); }
      } },
    // 墨羽說了兩個字
    moyu: { d: 2.1, cond: () => Cook228.here('moyu'), line: () => '墨羽吃得乾乾淨淨，難得開口說：「好吃。」', snd: [[0.55, 'ex_eat', 0.7], [1.5, 'ex_ting', 0.6]],
      draw(g, S, u, C) { C.me(g, S, u < 1.5 ? {} : u < 2.3 ? C.SHOCK : C.JOY(u)); C.stove(g, S); C.dish(g, S, { left: C.guest(g, S, 'moyu', u, 0.55, 1.35, { l: [2, 13], r: [9, 13], mouth: u > 1.5 && u < 1.85 ? '#7a2a20' : null }) }); if (u > 1.5) C.mark(g, S.cx + 9, 13, '!'); } },
    // 甜姑還要撒糖
    tiangu: { d: 2.1, cond: () => Cook228.here('tiangu'), line: () => '甜姑說真好吃，再撒一把糖就更好吃了。', snd: [[0.5, 'ex_eat', 0.7], [1.05, 'ex_sandfall', 0.3], [1.5, 'ex_sandfall', 0.3]],
      draw(g, S, u, C) {
        const on = u > 0.95; C.me(g, S, u < 1.05 ? {} : { m: 'act', x: S.cx + 3, y: 65 - Math.floor(u * 7) % 2, l: [1, 8], r: [12, 8], mouth: u < 2 ? '#7a2a20' : null }); C.stove(g, S); C.dish(g, S, { left: u < 0.5 ? 1 : 0.67 });
        if (u < 0.45) return void C.who(g, S, 'tiangu', C.come(u, 80)); if (!on) return void C.munch(g, S, 'tiangu', 80, u);
        C.who(g, S, 'tiangu', { x: 78, flip: true, m: 'act', l: [2, 11], r: [12, 6 + Math.floor(u * 6) % 2], shut: 1, held: (cell, x, y) => { cell(x, y - 1, '#e8a0b8', 4, 3); cell(x + 4, y - 1, '#fff4f8', 1, 3); } }); for (let i = 0; i < 9; i++) { const q = (u * 1.7 + i / 9) % 1; C.rr(g, 64 + (i * 7) % 11, 26 + q * 14, 1, 1, '#ffffff'); }
        return undefined;
      } },
    // 姜鐵兒敲鍋子
    tie: { d: 2, cond: () => Cook228.here('tie'), line: () => '姜鐵兒把鍋子當鑼敲，喊大家快來吃。', snd: [[0.6, 'in_gong', 0.5], [1, 'in_gong', 0.5], [1.4, 'in_gong', 0.5]], at: [[0.6, (S) => { S.shake = 2; }], [1, (S) => { S.shake = 2; }], [1.4, (S) => { S.shake = 2; }]],
      draw(g, S, u, C) {
        const hit = (u + 0.2) % 0.4 < 0.16; C.me(g, S, u < 0.7 ? {} : { l: [2, 8], r: [9, 8], shut: hit }); C.stove(g, S); C.dish(g, S); if (u < 0.5) return void C.who(g, S, 'tie', C.come(u, 82));
        C.who(g, S, 'tie', { x: 82, flip: true, l: [3, 9], r: hit ? [11, 10] : [12, 8], mouth: hit ? '#7a2a20' : null, held: (cell, x, y) => { cell(x, y - 4, '#8a5c38', 1, 4); cell(x - 1, y - 6, '#a8aeb8', 3, 2); } }); const X = 80, Y = 48; BGX.disc(g, X, Y, 8, '#26262c'); BGX.disc(g, X, Y, 7, '#5a5e68'); BGX.disc(g, X - 1, Y - 1, 4, '#747984'); C.rr(g, X + 7, Y - 1, 6, 2, '#7a5432');
        if (hit) for (let i = 0; i < 5; i++) { const a = Math.PI * (0.75 + i * 0.13); C.rr(g, X + Math.cos(a) * 12, Y - 2 + Math.sin(a) * 12 * (i - 2 ? 1 : 1), 2, 2, '#ffe070'); }
        return undefined;
      } },
    // 柳如煙邊吃邊說書
    ruyan: { d: 2.3, cond: () => Cook228.here('ruyan'), line: () => '柳如煙邊吃邊說書，說到一半，盤子先空了。', snd: [[0.5, 'ex_eat', 0.8], [1, 'ex_woodblock', 0.6], [1.3, 'ex_eat', 0.8]],
      draw(g, S, u, C) {
        const talk = Math.floor(u * 2.6) % 2, left = C.eat(u, 0.5, 1.8, 4) / 4, b = Math.floor(u * 4) % 2; C.me(g, S, u < 1.8 ? { l: [4, 13], r: [8, 13] } : { l: [2, 12], r: [10, 9] }); C.stove(g, S); C.dish(g, S, { left });
        if (u < 0.45) return void C.who(g, S, 'ruyan', C.come(u, 80)); if (u > 1.85) { C.who(g, S, 'ruyan', { x: 82, flip: true, l: [0, 9], r: [12, 9], y: u < 1.97 ? 63 : 65 }); C.mark(g, 74, 18, '!'); return undefined; }
        if (!talk) return void C.munch(g, S, 'ruyan', 80, u); C.who(g, S, 'ruyan', { x: 80, flip: true, l: b ? [1, 8] : [2, 9], r: b ? [11, 9] : [12, 7], mouth: b ? '#7a2a20' : null, held: (cell, x, y) => { cell(x, y - 4, '#f4ead0', 4, 3); cell(x + 1, y - 1, '#c8a04a', 1, 1); } });
        return undefined;
      } },
    // ---------- 製藥 ----------
    // 自己：捧起來看了又看
    hold: { brew: 1, d: 1.7, line: (S) => `${Cook228.nm(S)}把做好的藥捧起來，看了又看。`, snd: [[0.35, 'prop_cup', 0.8], [0.7, 'ex_ting', 0.7]],
      draw(g, S, u, C) {
        const k = C.sg(u, 0.25, 0.6), f = Math.floor(u * 2.2) % 2; C.me(g, S, { x: S.cx + Math.round(k * 4), l: k ? [1, 6] : [2, 12], r: k ? [11, 6] : [12, 10], y: 65 - (k >= 1 ? f : 0), shut: k >= 1 && Math.floor(u * 1.5) % 4 === 3 }); C.stove(g, S);
        const x = 63 - k * 30, y = 50 - Math.sin(k * Math.PI) * 10 - k * 17 - (k >= 1 ? f : 0); if (k >= 1) BGX.glow(g, x, y - 12, 20, '#fff0b0', 0.5); C.dish(g, S, { x, y }); if (k >= 1) { C.star(g, 20 + f * 4, 12 + f * 5, '#ffe070', 2); C.star(g, 48 - f * 3, 22 - f * 5, '#ffffff', 2); }
      } },
    // 牆上的乾草藥開花
    herbs: { brew: 1, cx: 22, d: 2, line: () => '藥香一飄，牆上的乾草藥又開了花。', snd: [[0.2, 'in_brew', 0.5], [0.8, 'st_leaf'], [1.2, 'st_leaf', 0.8]],
      back(g, S, u) {
        for (let i = 0; i < 10; i++) { const q = (u * 0.6 + i / 10) % 1; if (q > u * 1.4) continue; g.globalAlpha = 0.5 * (1 - q * 0.6); BGX.disc(g, Math.round(66 + q * 32), Math.round(26 - Math.sin(q * 3) * 5 + Math.sin(q * 9 + u * 3) * 2), 1 + Math.round(q * 1.5), '#d8f0c0'); g.globalAlpha = 1; }
        [[90, 23, '#f08ca8', 0.7], [95, 26, '#ffe070', 0.95], [99, 21, '#ffffff', 0.8], [103, 25, '#c89af0', 1.1], [107, 22, '#f08ca8', 1.2], [92, 17, '#ffffff', 1.3], [106, 16, '#ffe070', 1.4]].forEach(([x, y, c, a], i) => { const k = Cook228.sg(u, a, a + 0.25), n = Math.round(k * 2); if (!n) return; const w = Math.floor(u * 1.5 + i * 0.4) % 2; Cook228.rr(g, x - n, y + w, n * 2 + 1, 1, c); Cook228.rr(g, x, y - n + w, 1, n * 2 + 1, c); if (n > 1) Cook228.rr(g, x - 1, y - 1 + w, 3, 3, c); Cook228.rr(g, x, y + w, 1, 1, c === '#ffe070' ? '#c8701c' : '#ffd040'); });
        if (u > 1.2) for (let i = 0; i < 3; i++) { const q = (u * 0.35 + i / 3) % 1; Cook228.rr(g, 92 + i * 7 + Math.sin(q * 8 + i) * 4, 28 + q * 38, 2, 1, i % 2 ? '#f08ca8' : '#ffffff'); }
      },
      draw(g, S, u, C) { C.me(g, S, u < 0.9 ? {} : { l: [2, 12], r: [12, 8], shut: Math.floor(u * 2) % 5 === 0 }); C.stove(g, S); C.dish(g, S); } },
    // 藥罐打飽嗝
    burp: { brew: 1, d: 2, line: () => '藥罐打了一個飽嗝，吐出一個圓圓的煙圈。', snd: [[0.15, 'in_rattle', 0.6], [0.6, 'bs_gulp', 0.4]], at: [[0.6, (S) => { S.shake = 1.5; }]],
      draw(g, S, u, C) {
        const q = u < 0.6 ? 0 : ((u - 0.6) % 2.4) / 2.4, on = u > 0.6, sh = u < 0.6 ? Math.floor(u * 24) % 2 : 0; C.me(g, S, u < 0.7 ? {} : { flip: false, l: [2, 12], r: Math.floor(u * 2.5) % 2 ? [11, 8] : [11, 9] }); C.stove(g, S); C.dish(g, S);
        C.rr(g, 85, 68, 22, 1, 'rgba(0,0,0,0.35)'); C.pot(g, 95 + sh, 68, '#a8703c', on && q < 0.12 ? 3 : 0, true); if (!on) return; const R = 3 + q * 9, y = 50 - q * 30; g.globalAlpha = 0.95 * (1 - q); for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; C.rr(g, 95 + Math.cos(a) * R - 1, y + Math.sin(a) * R * 0.45, 2, 2, i < 30 ? '#c8d8c0' : '#f4fff0'); } g.globalAlpha = 1;
      } },
    // 老鼠拿花生來換
    rat: { brew: 1, d: 2.1, line: () => '老鼠聞到藥香，推來一顆花生，想換一份。', snd: [[0.1, 'st_run', 0.4], [0.85, 'prop_wood', 0.5], [1.2, 'st_sniff', 0.5]],
      draw(g, S, u, C) {
        const k = C.sg(u, 0, 0.8), x = 122 - k * 24, w = Math.floor(u * 10) % 2; C.me(g, S, u < 1.1 ? {} : { r: [10, 9], shut: Math.floor(u * 2) % 5 === 0 }); C.stove(g, S); C.dish(g, S); C.rat(g, x, 69 - (k >= 1 && Math.floor(u * 3) % 4 === 0 ? 2 : 0), -1, k < 1 ? w : 0);
        C.art(g, x - 13, 63, ['.xxx.yyy.', 'xhxxxyyyy', 'xxxxxyyxy', '.xxx.yyy.'], { x: '#d8a860', y: '#c89450', h: '#f4d8a0' }); C.rr(g, x - 13, 68, 10, 1, 'rgba(0,0,0,0.35)'); if (u > 1.1) C.mark(g, S.cx + 9, 13, '?', '#3a7ab0');
      } },
    // 白芷在方子上畫圈
    circle: { brew: 1, d: 2, cond: (S) => S.who === 'baizhi', line: () => '白芷點了點頭，在方子上畫了一個大圈。', snd: [[0.35, 'prop_paper'], [0.7, 'st_write', 0.7]],
      draw(g, S, u, C) {
        const k = C.sg(u, 0.65, 1.35), a = -Math.PI / 2 + k * Math.PI * 2, px = 36, py = 36; C.me(g, S, { x: 10, y: 65 - (u > 1.5 && Math.floor(u * 3) % 4 === 0 ? 1 : 0), l: [6, 12], r: k > 0 && k < 1 ? [11, Math.round(8 + Math.sin(a) * 2)] : [11, 11], shut: u > 1.5 && Math.floor(u * 1.5) % 3 === 0, held: (cell, x, y) => { cell(x + 1, y - 1, '#a8743f', 1, 3); cell(x + 1, y - 2, '#c8342c', 1, 1); } });
        C.stove(g, S); C.dish(g, S); if (u < 0.3) return; C.rr(g, px - 1, py - 15, 17, 27, '#5a3e2a'); C.rr(g, px, py - 14, 15, 25, '#f8f0d8'); for (let c = 0; c < 4; c++) for (let i = 0; i < 6 - (c % 2) * 2; i++) C.rr(g, px + 11 - c * 3, py - 12 + i * 4, 2, 2 + (i + c) % 2, '#3a3440');
        for (let i = 0; i < 44 * k; i++) { const b = -Math.PI / 2 + i / 44 * Math.PI * 2; C.rr(g, px + 7 + Math.cos(b) * 7, py - 2 + Math.sin(b) * 10, 2, 2, '#d8342c'); }
      } },
    // 玄塵拿符來換
    xuan: { brew: 1, d: 2, cond: () => Cook228.here('xuan'), line: (S) => `玄塵掏出一大疊符，說要跟${Cook228.nm(S)}換一份。`, snd: [[0.55, 'prop_paper'], [0.8, 'prop_paper', 0.8]],
      draw(g, S, u, C) {
        const on = u > 0.6, n = Math.min(6, Math.floor(Math.max(0, u - 0.6) * 9) + 1), no = u > 1.2; C.me(g, S, no ? { x: S.cx + (Math.floor(u * 5) % 2 ? 1 : 0), l: [4, 12], r: [8, 12], shut: 1 } : {}); C.stove(g, S); C.dish(g, S);
        if (u < 0.45) return void C.who(g, S, 'xuan', C.come(u, 82)); C.who(g, S, 'xuan', { x: 82, flip: true, l: [3, 12], r: on ? [12, 9 + Math.floor(u * 3) % 2] : [8, 12] }); if (!on) return undefined; const y = 47 + (Math.floor(u * 3) % 2) * 2;
        for (let i = 0; i < n; i++) { const a = (-0.55 + i * 0.22) , px = 82 + Math.sin(a) * 9, py = y - Math.cos(a) * 9; g.save(); g.translate(Math.round(px), Math.round(py)); g.rotate(a); C.rr(g, -3, -7, 6, 12, '#c8902c'); C.rr(g, -2, -7, 4, 12, '#ffe08a'); C.rr(g, -1, -5, 1, 7, '#c8342c'); C.rr(g, -2, -3, 3, 1, '#c8342c'); g.restore(); } if (no) C.mark(g, S.cx + 9, 13, '…');
        return undefined;
      } },
    // 白墨寫標籤
    label: { brew: 1, d: 2.3, cond: () => Cook228.here('mo'), line: () => '白墨替藥寫標籤，一路寫到了地上。', snd: [[0.5, 'st_write', 0.8], [1.2, 'st_write', 0.8]],
      draw(g, S, u, C) {
        const L = Math.round(Math.min(64, Math.max(0, u - 0.5) * 38)), dn = Math.min(32, L), al = Math.max(0, L - 32); C.me(g, S, u < 1.4 ? {} : { l: [3, 13], r: [9, 13], shut: Math.floor(u * 2) % 3 === 0 }); C.stove(g, S); C.dish(g, S);
        if (dn) { C.rr(g, 58, 36, 10, dn, '#f8f0d8'); C.rr(g, 58, 36, 1, dn, '#c8b890'); C.rr(g, 67, 36, 1, dn, '#c8b890'); for (let j = 2; j < dn - 2; j += 4) { C.rr(g, 60, 36 + j, 3, 1 + j % 3 % 2, '#2a2430'); C.rr(g, 64, 36 + j, 2, 2, '#2a2430'); } } if (al) { C.rr(g, 58, 66, 10 + al, 5, '#f8f0d8'); C.rr(g, 58, 70, 10 + al, 1, '#c8b890'); for (let j = 12; j < 8 + al; j += 4) C.rr(g, 58 + j, 67, 2, 2, '#2a2430'); }
        if (u < 0.45) return void C.who(g, S, 'mo', C.come(u, 80)); C.who(g, S, 'mo', { x: 80, flip: true, m: 'act', l: [2, 12], r: [12, 10 + Math.floor(u * 7) % 2], held: (cell, x, y) => { cell(x + 1, y - 2, '#a8743f', 1, 4); cell(x + 1, y + 2, '#1a1a22', 1, 2); } }); if (u > 1.5) C.mark(g, S.cx + 9, 13, '…');
        return undefined;
      } },
    // 阿牛舉米袋
    sacks: { brew: 1, d: 2, cond: () => Cook228.here('aniu'), line: () => '阿牛只聞了一下，就把兩袋米舉過了頭頂。', snd: [[0.55, 'st_sniff'], [1.05, 'in_slam', 0.5]], at: [[1.05, (S) => { S.shake = 2; Forge217.smoke(S, 6, 94, 66, '#b8b09a'); }]],
      draw(g, S, u, C) {
        const up = C.sg(u, 0.9, 1.1), sack = (x, y) => { C.rr(g, x, y, 15, 10, '#4a3a26'); C.rr(g, x + 1, y + 1, 13, 8, '#d8c090'); C.rr(g, x + 1, y + 1, 13, 2, '#f0dcb0'); C.rr(g, x - 2, y + 3, 3, 4, '#c8ac78'); C.rr(g, x + 5, y + 4, 4, 3, '#c85a3c'); }; C.me(g, S, u < 1 ? {} : { l: [1, 8], r: [11, 8], y: u < 1.12 ? 63 : 65 }); C.stove(g, S); C.dish(g, S);
        if (u < 0.9) { sack(96, 58); if (u < 0.45) C.who(g, S, 'aniu', C.come(u, 78)); else C.who(g, S, 'aniu', { x: 78, flip: true, m: 'act', l: [2, 12], r: [10, 10], shut: 1 }); return; } const b = up >= 1 ? Math.floor(u * 3) % 2 : 0, y = 65 - b; C.who(g, S, 'aniu', { x: 84, y, flip: true, l: [1, 7], r: [11, 7], mouth: Math.floor(u * 4) % 2 ? '#7a2a20' : null }); sack(80, 46 - up * 27 - b); sack(97, 46 - up * 27 - b);
      } },
    // 海若提燈，藥房像沉到海裡
    haire: { brew: 1, d: 2.2, cond: () => Cook228.here('haire'), line: () => '海若提燈一照，整間藥房像沉到了海裡。', snd: [[0.7, 'ex_ting', 0.5], [1, 'ex_good', 0.3]],
      draw(g, S, u, C) {
        const k = C.sg(u, 0.6, 1.1); C.stove(g, S); g.globalAlpha = 0.5 * k; C.rr(g, -2, -2, 118, 76, '#081a30'); g.globalAlpha = 1; for (let i = 0; i < 26; i++) { const x = (i * 37) % 114, y = 4 + (i * 23) % 60 + Math.round(Math.sin(u * 1.6 + i) * 2); g.globalAlpha = 0.4 * k; C.rr(g, x, y, 5 + i % 4, 1, i % 2 ? '#4ac0d8' : '#90e8f0'); g.globalAlpha = 1; }
        BGX.glow(g, 63, 34, 30, '#5ad8f0', 0.6 * k); C.me(g, S, u < 0.8 ? {} : { m: 'act', x: S.cx + 2, l: [2, 12], r: [11, 11] }); C.dish(g, S); if (k > 0) for (let i = 0; i < 4; i++) { const a = u * 0.9 + i * 1.57; g.globalAlpha = k; C.fish(g, 63 + Math.cos(a) * 21 - 6, 32 + Math.sin(a) * 14 - 3, Math.sin(a) > 0 ? 1 : -1, 1, i % 2 ? '#90e8f0' : '#ffb870'); g.globalAlpha = 1; }
        const lamp = (cell, x, y) => { cell(x, y, '#c8a04a', 1, 1); cell(x - 1, y + 1, '#ffe89a', 3, 3); cell(x, y + 2, '#ffffff', 1, 1); cell(x - 1, y + 4, '#c8a04a', 3, 1); }; if (u < 0.45) C.who(g, S, 'haire', C.come(u, 86)); else C.who(g, S, 'haire', { x: 86, flip: true, l: [2, 12], r: [12, 9], held: lamp });
      } },
    // 莫回拿鏡子一照
    mohui: { brew: 1, d: 2, cond: () => Cook228.here('mohui'), line: () => '莫回拿鏡子一照，說這樣就有兩份了。', snd: [[0.7, 'ex_ting', 0.7]],
      draw(g, S, u, C) {
        const k = C.sg(u, 0.5, 0.75); C.me(g, S, u < 1.2 ? {} : { r: [10, 9], shut: Math.floor(u * 2) % 4 === 0 }); C.stove(g, S); C.dish(g, S, { x: 56 }); if (u < 0.45) return void C.who(g, S, 'mohui', C.come(u, 88)); C.who(g, S, 'mohui', { x: 88, flip: true, l: [3, 12], r: k ? [12, 11] : [8, 12] }); if (!k) return undefined;
        const X = 82, Y = 38; C.rr(g, X - 1, Y + 11, 3, 9, '#5a4a7a'); for (const [R, c] of [[13, '#3a2c5a'], [12, '#b8a8e0'], [10, '#2a2448'], [9, '#48407a']]) BGX.disc(g, X, Y, R, c); C.dish(g, S, { x: X, y: Y + 7, z: 1 }); C.rr(g, X - 7, Y - 5, 2, 4, '#e8dcff'); if (Math.floor(u * 1.8) % 2) C.star(g, X + 9, Y - 9, '#ffffff', 2); if (u > 1.2) C.mark(g, S.cx + 9, 13, '…');
        return undefined;
      } },
    // 槐伯的枯枝冒新芽
    laohuai: { brew: 1, d: 2.2, cond: () => Cook228.here('laohuai'), line: () => '槐伯在枯枝上滴了一滴，枝頭冒出了新芽。', snd: [[0.7, 'st_pour', 0.4], [1.1, 'st_leaf'], [1.4, 'st_leaf', 0.8]],
      back(g, S, u) { const r = (a, b, w, h, c) => Cook228.rr(g, 104 + a, 68 + b, w, h, c), w = Math.floor(u * 1.5) % 2; r(-7, 0, 15, 1, 'rgba(0,0,0,0.35)'); r(-5, -9, 11, 9, '#b0603c'); r(-6, -11, 13, 3, '#c87850'); r(4, -8, 2, 8, '#844428'); for (const [a, b, h, x] of [[0, -31, 20, 2], [-4, -24, 2, 5], [-6, -29, 6, 2], [2, -27, 5, 2], [5, -33, 7, 2]]) r(a, b, x, h, '#7a5c40'); [[-7, -31, 1], [0, -34, 1.1], [5, -36, 1.2], [-3, -26, 1.3], [7, -30, 1.4], [2, -29, 1.5]].forEach(([a, b, t], i) => { const k = Cook228.sg(u, t, t + 0.2); if (!k) return; r(a - 1, b + (i % 2 ? w : 0), 2 + Math.round(k * 2), 2, i % 2 ? '#8ad05a' : '#5ab048'); r(a, b - 1 + (i % 2 ? w : 0), 2, 1, '#c0f090'); }); },
      draw(g, S, u, C) { const pour = u > 0.65 && u < 1.05; C.me(g, S, u < 1.2 ? {} : C.JOY(u)); C.stove(g, S); C.dish(g, S, { x: 58 }); if (u < 0.45) return void C.who(g, S, 'laohuai', C.come(u, 74)); C.who(g, S, 'laohuai', { x: 74, l: [2, 12], r: u < 1.1 ? [12, 8] : Math.floor(u * 2.5) % 2 ? [11, 9] : [11, 10], shut: u > 1.4, held: u < 1.1 ? (cell, x, y) => { cell(x, y - 1, '#7ab8c8', 2, 2); cell(x + 2, y, '#e8f8ff', 1, 1); } : null }); if (pour) C.rr(g, 102, 34 + (u - 0.65) * 45, 2, 3, '#b0f0c0'); return undefined; } },
    // 秋水的魚探出頭
    qiushui: { brew: 1, d: 2.1, cond: () => Cook228.here('qiushui'), line: () => '秋水往桶裡滴了一滴，一桶的魚全探出頭來。', snd: [[0.7, 'st_pour', 0.4], [1.05, 'in_spill', 0.4]], at: [[1.05, (S) => Cook228.bits(S, 10, 104, 50, ['#a8e0f4', '#ffffff'], 45)]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.2 ? {} : { m: 'act', x: S.cx + 2, l: [2, 12], r: [11, 9] }); C.stove(g, S); C.dish(g, S, { x: 58 }); if (u < 0.45) C.who(g, S, 'qiushui', C.come(u, 72)); else C.who(g, S, 'qiushui', { x: 72, l: [2, 12], r: u < 1.05 ? [12, 9] : [10, 12], shut: u > 1.5 && Math.floor(u * 1.5) % 4 === 0, held: u < 1.05 ? (cell, x, y) => cell(x, y - 1, '#7ab8c8', 2, 2) : null });
        if (u > 0.65 && u < 1.05) C.rr(g, 100, 36 + (u - 0.65) * 38, 2, 3, '#b0f0c0'); if (u > 1.05) [[92, 0, '#f08a50'], [98, 0.3, '#6aa0c8'], [104, 0.6, '#f0d0c0'], [109, 0.15, '#f08a50']].forEach(([x, d, c], i) => { const h = Math.round(C.sg(u, 1.05 + d * 0.4, 1.3 + d * 0.4) * 7 + Math.sin(u * 3 + i * 2)); C.rr(g, x - 2, 54 - h, 5, h + 2, c); C.rr(g, x - 1, 53 - h, 3, 1, c); C.rr(g, x - 1, 55 - h, 1, 1, '#141820'); C.rr(g, x + 1, 55 - h, 1, 1, '#141820'); C.rr(g, x, 57 - h, 1, 1 + Math.floor(u * 4 + i) % 2, '#7a2a20'); });
        C.rr(g, 89, 68, 25, 1, 'rgba(0,0,0,0.35)'); C.rr(g, 89, 54, 25, 14, '#7a5432'); for (let x = 91; x < 113; x += 6) C.rr(g, x, 54, 1, 14, '#96693f'); C.rr(g, 89, 54, 25, 2, '#5ab0d0'); C.rr(g, 89, 57, 25, 1, '#4a4a52'); C.rr(g, 89, 65, 25, 1, '#4a4a52');
      } },
    // 顧曲彈琴，煙跟著拍子
    guqu: { brew: 1, d: 2.2, cond: () => Cook228.here('guqu'), line: () => '顧曲替這一爐藥彈了一曲，煙也跟著拍子轉彎。', snd: [[0.6, 'ex_ting', 0.6], [0.95, 'ex_ting', 0.7], [1.3, 'ex_ting', 0.6], [1.65, 'ex_ting', 0.8]],
      draw(g, S, u, C) {
        const b = Math.floor(u * 2.86) % 4; C.me(g, S, u < 1 ? {} : { x: S.cx + (b % 2), l: [3, 12], r: [9, 12], shut: 1 }); C.stove(g, S); const on = u > 0.6; for (let i = 0; i < 44; i++) { const q = i / 44, s = on ? Math.max(-1, Math.min(1, Math.sin(u * 9 - q * 11) * 2.2)) * 9 * Math.min(1, q * 3) : Math.sin(u * 2 + q * 5) * 2; if (q > u) continue; g.globalAlpha = 0.6 * (1 - q); BGX.disc(g, Math.round(63 + s), Math.round(24 - q * 25), 1 + Math.round(q), '#ffffff'); g.globalAlpha = 1; } C.dish(g, S);
        if (u < 0.45) return void C.who(g, S, 'guqu', C.come(u, 82)); C.who(g, S, 'guqu', { x: 82, flip: true, l: [3 + (b % 2), 13], r: [9 - (b >> 1), 13], shut: 1 }); C.rr(g, 78, 57, 30, 4, '#3a2418'); C.rr(g, 78, 57, 30, 1, '#7a5030'); C.rr(g, 80, 58, 26, 1, '#e8dcc0'); C.rr(g, 80, 60, 26, 1, '#c8b890'); if (on) for (let i = 0; i < 2; i++) { const q = (u * 0.7 + i * 0.5) % 1; g.globalAlpha = 1 - q; C.note(g, 100 - i * 22 + Math.sin(u * 3 + i) * 3, 34 - q * 18, i ? '#ffe070' : '#a8e8f0'); g.globalAlpha = 1; }
        return undefined;
      } },
    // 紅綃轉二十圈，看的人暈了
    hongxiao: { brew: 1, d: 2.3, cond: () => Cook228.here('hongxiao'), line: () => '紅綃聞了一口，連轉二十圈都沒暈，看的人先暈了。', snd: [[0.5, 'st_sniff', 0.6], [0.8, 'prop_cloth'], [1.2, 'prop_cloth'], [1.6, 'prop_cloth']],
      draw(g, S, u, C) {
        const on = u > 0.75, diz = u > 1.4, sw = diz ? Math.round(Math.sin(u * 4) * 2) : 0; C.me(g, S, { x: S.cx + sw, shut: diz, l: diz ? [1, 11] : [2, 12], r: diz ? [11, 12] : [9, 12], spin: diz ? Math.sin(u * 4) * 5 : 0 }); C.stove(g, S); C.dish(g, S); if (diz) C.stars(g, S.cx + 12 + sw, 25, u);
        if (u < 0.45) return void C.who(g, S, 'hongxiao', C.come(u, 82)); if (!on) return void C.who(g, S, 'hongxiao', { x: 82, flip: true, l: [2, 12], r: [10, 10], shut: 1 }); const arc = (back) => { for (let i = 0; i < 46; i++) { const a = u * 11 - i * 0.14, y = Math.sin(a) * 4; if ((y < 0) !== back) continue; C.rr(g, 94 + Math.cos(a) * (17 - i * 0.12) - 1, 48 + y - i * 0.35 + 6, 3, 3, i % 3 ? '#e0303c' : '#ff7a80'); } };
        arc(true); C.who(g, S, 'hongxiao', { x: 82, flip: Math.floor(u * 8) % 2 === 0, l: [0, 9], r: [12, 8], y: 64 }); arc(false); return undefined;
      } },
    // 鍾晚不打呵欠了
    zhongwan: { brew: 1, d: 2.2, cond: () => Cook228.here('zhongwan'), line: () => '鍾晚聞了一口，大白天的也不打呵欠了。', snd: [[0.5, 'in_huff', 0.7], [1.1, 'st_sniff'], [1.45, 'ex_good', 0.5]],
      draw(g, S, u, C) {
        C.me(g, S, u < 1.4 ? {} : C.JOY(u)); C.stove(g, S); C.dish(g, S); if (u < 0.4) return void C.who(g, S, 'zhongwan', Object.assign(C.come(u, 80, 0.4), { shut: 1 })); const wake = u > 1.45;
        C.who(g, S, 'zhongwan', u < 1 ? { x: 80, flip: true, m: 'wind', shut: 1, l: [2, 13], r: [9, 9], mouth: '#7a2a20' } : !wake ? { x: 78, flip: true, m: 'act', shut: 1, l: [2, 12], r: [10, 11] } : { x: 82, flip: true, y: 65 - (Math.floor(u * 4) % 2) * 2, l: [1, 8], r: [11, 8], white: u < 1.75 }); if (u < 1) C.mark0(g, 104, 24 - Math.floor(u * 5) % 3, 'z', '#ffffff'); if (wake && u < 2.6) C.mark(g, 74, 18, '!');
        return undefined;
      } },
    // 海老大想泡酒
    hailao: { brew: 1, d: 2, cond: () => Cook228.here('hailao'), line: () => '海老大抱著一罈酒，問能不能拿這個來泡。', snd: [[0.5, 'prop_wood', 0.8], [1.1, 'in_huff', 0.5]],
      draw(g, S, u, C) {
        const no = u > 1; C.me(g, S, no ? { x: S.cx + (Math.floor(u * 5) % 2 ? 1 : -1), l: [4, 12], r: [8, 12], shut: 1 } : {}); C.stove(g, S); C.dish(g, S); const p = u < 0.5 ? C.come(u, 82, 0.5) : { x: 82 - (Math.floor(u * 2) % 2), flip: true }; C.who(g, S, 'hailao', Object.assign(p, { l: [4, 13], r: [10, 13], mouth: u > 0.6 && Math.floor(u * 5) % 2 ? '#7a2a20' : null }));
        const x = p.x + 8, y = 66; C.rr(g, x - 9, y - 14, 18, 13, '#3a2418'); C.rr(g, x - 8, y - 14, 16, 12, '#a86a3c'); C.rr(g, x - 8, y - 14, 3, 12, '#c8885a'); C.rr(g, x - 6, y - 17, 12, 3, '#c83a34'); C.rr(g, x - 6, y - 17, 12, 1, '#f06a5a'); C.rr(g, x - 3, y - 11, 6, 6, '#f4ead0'); C.rr(g, x - 1, y - 10, 2, 4, '#3a2418'); if (no) C.mark(g, S.cx + 9, 13, '…');
      } },
    // 阿蓮貼「不是糖」
    candy: { brew: 1, d: 2.1, cond: () => Cook228.here('lian'), line: () => '阿蓮在藥旁邊貼了三張紙條，寫著「不是糖」。', snd: [[0.6, 'prop_paper'], [0.95, 'prop_paper'], [1.3, 'prop_paper']],
      draw(g, S, u, C) {
        const n = Math.max(0, Math.min(3, Math.floor((u - 0.6) / 0.35) + 1)), put = u > 0.55 && u < 1.6; C.me(g, S, u < 1.4 ? {} : { r: [10, 9], shut: Math.floor(u * 2) % 4 === 0 }); C.stove(g, S); C.dish(g, S);
        if (u < 0.45) C.who(g, S, 'lian', C.come(u, 82)); else C.who(g, S, 'lian', { x: 82 - (put && (u - 0.6) % 0.35 < 0.16 ? 4 : 0), flip: true, m: put ? 'act' : 'idle', l: put ? [2, 12] : [4, 12], r: put ? [12, 10] : [8, 12], shut: u > 1.7 && Math.floor(u * 2) % 3 === 0 });
        [[47, 26], [70, 24], [58, 54]].slice(0, n).forEach(([x, y]) => { C.rr(g, x - 1, y - 1, 13, 14, '#6a5230'); C.rr(g, x, y, 11, 12, '#fff8e0'); C.rr(g, x + 4, y - 1, 3, 2, '#d85040'); C.rr(g, x + 3, y + 4, 5, 4, '#f08ab0'); C.rr(g, x + 1, y + 5, 2, 2, '#f8b8d0'); C.rr(g, x + 8, y + 5, 2, 2, '#f8b8d0'); for (let i = 0; i < 9; i++) { C.rr(g, x + 1 + i, y + 2 + i, 1, 1, '#c81c1c'); C.rr(g, x + 9 - i, y + 2 + i, 1, 1, '#c81c1c'); } });
      } },
  },
  // 阿蓮站在桶子後面倒，桶子前半邊要再疊一次
  bin2(g) { g.save(); g.beginPath(); g.rect(94, 54, 20, 18); g.clip(); Cook228.bin(g, 103, 68); g.restore(); },
  // 沒有外框的字（打呼的 Z）
  mark0(g, x, y, k, c) { Cook228.MARK[k].forEach((row, j) => { for (let i = 0; i < 5; i++) if (row[i] === 'x') { Cook228.rr(g, Math.round(x) + i, Math.round(y) + j, 1, 1, c); } }); },
  // ---------- 字 ----------
  html(S) {
    const wn = S.who === 'player' ? '你' : Auto217.name(S.who), D = S.id ? (S.brew ? POTIONS[S.id] : RECIPE[S.id]) : null, R = S.brew ? null : D;
    const title = S.good ? (S.brew ? (S.ok && !S.made ? '配出新藥' : '製藥成功') : S.known ? '早就會了' : '研發成功') : S.brew ? '製藥失敗' : '研發失敗';
    let res;
    if (S.good) {
      const by = S.cheer ? U.esc(S.line) : S.made ? `${wn}配好了` : S.known ? (S.brew ? `${wn}配出了一份` : `${wn}做出來一嚐，是早就會的菜`) : S.brew ? `${wn}試出了新的藥方，以後照方就能配` : `${wn}研發出新菜`;
      res = `<p class="fg217-by">${by}</p><div class="fg217-n"><b>${D.name}${S.n > 1 ? ` ×${S.n}` : ''}</b>${Tier.badge(S.tier)}</div>
        ${R ? `<p class="ck228-d">${R.cuisine}・${R.cat}・售價 ${U.n(R.price)} 文</p><div class="ck228-tags">${R.tags.map((t) => UI.tagChip(t)).join('')}</div>` : `<p class="ck228-d">${D.desc || ''}${S.cheer && !S.made && !S.known ? '<br>以後照方就能配。' : ''}</p>`}${S.note ? `<p class="ck228-d">${S.note}</p>` : ''}`;
    } else {
      const icon = (k) => `<span>${iconImg(k, 20)}${Brew.name(k)}</span>`;
      res = `<p class="ck228-say">${U.esc(S.line)}</p>${S.hint ? `<p class="fg217-h">${U.esc(S.hint)}</p>` : ''}<div class="fg217-u"><i>用掉了</i>${S.ids.map(icon).join('')}</div>`;
    }
    const wait = S.brew ? `${wn}正在${S.made ? `配「${U.esc(D.name)}」` : '試配新藥'}` : '你正在試做新菜';
    return `<div class="fg217-scene"><canvas class="fg217-cv" width="114" height="72" aria-hidden="true"></canvas><div class="fg217-rib"><b>${title}</b></div></div><div class="fg217-low"><div class="fg217-res" aria-live="polite">${res}</div><p class="fg217-wait">${wait}<small>點一下直接看結果</small></p></div>`;
  },
};
// 兩隻手的位置（Pose39.ops 會叫這一段）：右手記在後層，等手上的東西畫好再疊上去
POSE39_MOTIONS.cook228 = (d) => {
  const p = Cook228.cp; d.armTo('L', p.l[0], p.l[1]);
  d.back(() => { const h = d.armTo('R', p.r[0], p.r[1]); Cook228.hand = [h.x, h.y]; });
};
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', (e) => { if (Cook228.playing()) Cook228.tap(e); }, true);
  document.addEventListener('keydown', (e) => { if (['Enter', ' ', 'Escape'].includes(e.key) && Cook228.playing()) Cook228.tap(e); }, true);
}
if (typeof window !== 'undefined') Object.assign(window, { Cook228 });

// ===== [v229forge] 每一位冶煉師打造成功、失敗各有自己的一段 =====
// 用途：作者 2026-12-28「冶煉有每個人成功跟失敗也都加上去」。33 位冶煉師（inn-06 的 SMITH130），一人兩段，由打造動畫（Forge217）演
//  ・ok：裝備升起來以後的慶祝，結果頁出來還會一直演；bad：敲裂（重鍛是冷掉）以後的反應，演 d 秒才出結果，點一下跳過
//  ・line 是結果頁上那句話（以前每個人都是「○○打好了」「○○沒能打成」）
//  ・p(u, S) 人的姿勢（Cook228.who 的寫法，沒寫 x 就站在原本的位置），u 是這一段開始幾秒；back 畫在人後面，front 畫在裝備前面；
//    anvil 自己畫鐵砧（呂布敲進地裡、鐵山舉起來），hide(u) 藏起鐵砧上的東西，fire(u) 爐火大小，half(u) 掉在地上那半截往下移幾點，tilt(u) 整個畫面歪幾度
const SMITH229 = (() => {
  const C = Cook228, F = Forge217, r = C.rr, sg = C.sg, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const f = (u, n) => Math.floor(u * n) % 2;
  const HM = (a) => (cell, x, y) => F.hammer(null, x, y, a, cell);                      // 手上拿著錘子
  const lay = (g, x, y, a) => F.hammer(null, 0, 0, a, (i, j, c) => r(g, x + i * 2, y + j * 2, 2, 2, c));   // 放在別的地方的錘子
  const flame = (g, x, y, u, c = '#6ab0ff', c2 = '#e8f8ff') => { const h = f(u, 9); r(g, x - 2, y - 4, 5, 5, c); r(g, x - 1, y - 6 - h, 3, 3, c); r(g, x, y - 8 - h, 1, 2, c); r(g, x - 1, y - 3, 3, 3, c2); };
  const drop = (g, x, y) => { r(g, x, y, 3, 3, '#8cc4dc'); r(g, x + 1, y - 2, 1, 2, '#c8e8f4'); };
  const note = (g, x, y, c) => C.mark0(g, x, y, 'n', c);
  const boardBit = (S, x, y) => C.bits(S, 10, x, y, ['#8a5c38', '#6a4630', '#a87848'], 55);
  const leaf = (g, x, y, c, k) => { r(g, x, y, 4, 2, c); r(g, x + 1, y - 1 + k, 2, 1, PX.shade(c, 0.25)); };
  const flower = (g, x, y, k, c) => { if (k <= 0) return; const h = Math.round(6 * k); r(g, x, y - h, 1, h, '#5aae48'); if (k > 0.5) { r(g, x - 2, y - h - 2, 5, 3, c); r(g, x - 1, y - h - 3, 3, 5, c); r(g, x, y - h - 1, 1, 1, '#ffe070'); } };
  const fu = (g, x, y) => { r(g, x - 3, y - 5, 7, 11, '#c8902c'); r(g, x - 2, y - 5, 5, 11, '#ffe08a'); r(g, x, y - 3, 1, 7, '#c8342c'); r(g, x - 1, y - 2, 3, 1, '#c8342c'); r(g, x - 1, y + 1, 3, 1, '#c8342c'); };
  const ring = (g, x, y, R, c) => { for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2; r(g, x + cos(a) * R, y + sin(a) * R * 0.8, 1, 1, c); } };
  const hop = (u, n = 3.2, h = 4) => 65 - Math.round(Math.abs(sin(u * n)) * h);
  const pail = { x: 15, y: 46 };   // 左邊那個水桶的水面
  return {
    player: {
      ok: { line: '你把錘子往肩上一扛，看了又看。', p: (u) => ({ l: f(u, 1.6) ? [1, 7] : [1, 8], r: [10, 11], held: HM(-62) }), front: (g, S, u) => { if (f(u, 1.6)) C.star(g, 50, 26, '#ffffff', 2); } },
      bad: { d: 1.9, line: '你氣得踢了鐵砧一腳，抱著腳跳了好幾下。', snd: [[0.28, 'anvil', 0.8], [0.7, 'in_slam', 0.4], [1.15, 'in_slam', 0.4]], at: [[0.28, (S) => { S.shake = 3; F.spark(S, 8, 50, 62); }]],
        p: (u) => u < 0.2 ? { x: 20, m: 'wind', l: [1, 11], r: [10, 11] } : u < 0.42 ? { x: 28, m: 'act', l: [1, 12], r: [10, 10] } : { x: 14 + Math.round(sin(u * 3) * 3), y: 65 - Math.round(Math.abs(sin(u * 7)) * 6), air: 1, shut: 1, l: [5, 15], r: [7, 15], spin: sin(u * 7) * 5 },
        back: (g) => lay(g, 8, 62, 0), front: (g, S, u) => { if (u > 0.3 && u < 0.9) C.stars(g, 50, 60, u); if (u > 0.5) C.mark(g, 34, 14, '!'); } },
    },
    tie: {
      ok: { line: '姜鐵兒把錘子拋上天，又穩穩接住。', p: (u) => { const k = u % 1.5; return k < 1 ? { l: [2, 8], r: [11, 7] } : { l: [2, 11], r: [11, 9], held: HM(-90) }; }, front: (g, S, u) => { const k = u % 1.5; if (k < 1) lay(g, 41, 40 - Math.round(sin(k * PI) * 32), Math.round(k * 16) * 45 - 90); } },
      bad: { d: 1.9, clean: 1, line: '姜鐵兒氣得滿臉通紅，對著鐵砧又敲了十幾下。', snd: [[0.2, 'anvil', 0.6], [0.45, 'anvil', 0.7], [0.7, 'anvil', 0.7], [0.95, 'anvil', 0.8], [1.2, 'anvil', 0.8], [1.45, 'in_huff']], at: [0.2, 0.45, 0.7, 0.95, 1.2].map((q) => [q, (S) => { S.shake = 2; F.spark(S, 9, 62, 54); }]),
        p: (u) => { const on = u < 1.35, up = ((u - 0.2) % 0.25 + 0.25) % 0.25 > 0.09; return on ? { x: 26, skin: '#e8704c', m: up ? 'wind' : 'act', l: [1, 11], r: up ? [11, 8] : [11, 10], shut: 1, held: HM(up ? -100 : 0) } : { x: 24, skin: '#e8704c', l: [3, 12], r: [11, 12], held: HM(90) }; },
        front: (g, S, u) => { for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const q = (u * 1.6 + i * 0.5) % 1; g.globalAlpha = 0.7 * (1 - q); BGX.disc(g, Math.round(37 + s * (12 + q * 7)), Math.round(42 - q * 12), 1 + Math.round(q * 2), '#f0f0f0'); g.globalAlpha = 1; } } },
    },
    xiefu: {
      ok: { line: '謝夫說：「完成。誤差：零。」', snd: [[0.1, 'ex_mech', 0.6]], p: (u) => ({ l: [2, 12], r: f(u, 1.4) ? [11, 7] : [11, 8] }), back: (g, S, u) => { C.cog(g, 14, 26, 6, u * 1.6, '#c8a04a'); C.cog(g, 26, 18, 4, -u * 2.4, '#a8adb8'); C.cog(g, 5, 38, 4, -u * 2.4, '#8a90a0'); }, front: (g) => C.mark(g, 42, 12, 'v', '#3a9a4a') },
      bad: { d: 1.8, line: '謝夫說：「錯誤。」頭彈了起來，底下是一根彈簧。', snd: [[0.35, 'ex_mech'], [0.4, 'ex_getup', 0.6]], at: [[0.38, (S) => { S.shake = 2; F.smoke(S, 6, 32, 40, '#6a6664'); }]],
        back(g, S, u) {
          const h = u < 0.38 ? 0 : 15 + Math.round(sin((u - 0.38) * 11) * 6 * Math.max(0.25, 1 - (u - 0.38) * 0.7)), P = { x: 20, l: [2, 13], r: [10, 13], white: u > 0.38, held: null };
          if (h) for (let i = 0; i < h; i++) r(g, 27 + (Math.floor(i / 2) % 4 < 2 ? Math.floor(i / 2) % 2 * 5 : 5 - Math.floor(i / 2) % 2 * 5), 52 - i, 6, 1, i % 4 < 2 ? '#c8ccd4' : '#7c808c');
          for (const [y0, y1, dy] of [[51, 72, 0], [-30, 51, -h]]) { g.save(); g.beginPath(); g.rect(0, y0 + dy, 114, y1 - y0); g.clip(); g.translate(0, dy); C.who(g, S, 'xiefu', P); g.restore(); }
        }, front: (g, S, u) => { if (u > 0.9) C.mark(g, 44, 10, '!'); } },
    },
    aishan: {
      ok: { line: '艾山拍手跳起舞來，駱駝也跟著點頭。', snd: [[0.5, 'st_camel', 0.5]], p: (u) => { const k = f(u, 2.6); return { x: 29 + (k ? 1 : -1), y: k ? 63 : 65, l: k ? [0, 7] : [2, 10], r: k ? [11, 10] : [12, 7], shut: k }; }, back: (g, S, u) => C.camel(g, -5, 20 + f(u, 2.6) * 3, 0, 1), front: (g, S, u) => { note(g, 50, 14 - f(u, 2.6) * 2, '#ffe070'); } },
      bad: { d: 1.9, line: '艾山還沒嘆氣，駱駝先舔了過來，滿臉都是口水。', snd: [[0.35, 'st_camel', 0.5], [0.75, 'st_rub', 0.8], [1.2, 'st_rub', 0.8]],
        p: (u) => u < 0.65 ? { x: 30, m: 'wind', l: [3, 13], r: [10, 13] } : { x: 32, shut: 1, l: [1, 11], r: [11, 12], spin: 4 }, back: (g, S, u) => C.camel(g, -36 + sg(u, 0, 0.5) * 32, 28, u > 0.6, 1),
        front(g, S, u) { if (u < 0.65) return; const k = Math.floor(u * 4) % 3; r(g, 24, 43 - k * 2, 13 + k * 3, 4, '#e06a70'); r(g, 24, 43 - k * 2, 13 + k * 3, 1, '#f49aa0'); for (const [x, y] of [[38, 40], [42, 46], [47, 41]]) r(g, x, y, 4, 2, '#cfe6b8'); for (let i = 0; i < 2; i++) r(g, 42 + i * 6, 50 + (u * 14 + i * 7) % 14, 2, 3, '#cfe6b8'); } },
    },
    lubu: {
      ok: { line: '呂布仰天大笑，說吾的手藝天下第一。', snd: [[0.15, 'st_laugh', 0.6]], p: (u) => ({ y: 65 - f(u, 7), l: [1, 6], r: [11, 6], shut: 1, mouth: f(u, 5) ? '#7a1c14' : null }),
        back(g, S, u) { for (const [x, d] of [[6, 0], [50, 0.5]]) if ((u * 1.3 + d) % 1 < 0.28) for (const [a, b, w, h] of [[0, 0, 4, 9], [-3, 9, 6, 2], [-3, 11, 4, 9], [-6, 20, 6, 2], [-6, 22, 3, 12]]) r(g, x + a, b, w, h, '#ffe870'); } },
      bad: { d: 1.9, line: '呂布不服氣，又補一錘，把鐵砧敲進了地裡。', snd: [[0.45, 'st_boom', 0.6], [0.5, 'ex_stonefall', 0.6]], at: [[0.45, (S) => { S.shake = 6; F.spark(S, 24, 62, 58); C.bits(S, 14, 62, 66, ['#4a362c', '#6a4e40', '#382821'], 70); F.smoke(S, 10, 62, 66, '#7a6a60'); }]],
        p: (u) => u < 0.36 ? { x: 24, y: 65 - Math.round(sin(u / 0.36 * PI) * 12), air: 1, m: 'wind', l: [1, 9], r: [11, 7], held: HM(-100) } : u < 0.62 ? { x: 28, m: 'act', l: [1, 12], r: [11, 11], held: HM(10) } : { x: 22, l: [2, 13], r: f(u, 3) ? [10, 7] : [10, 8] },
        anvil(g, S, u, draw) { const dy = u < 0.45 ? 0 : 7; g.save(); try { g.beginPath(); g.rect(0, 0, 114, dy ? 69 : 80); g.clip(); g.translate(0, dy); draw(); } finally { g.restore(); } if (!dy) return; for (let i = 0; i < 9; i++) r(g, 42 + i * 4.6, 68 - (i * 5) % 3, 5, 3 + (i * 5) % 3, i % 2 ? '#4a362c' : '#5e463a'); for (const [x, w] of [[34, 9], [82, 8]]) r(g, x, 69, w, 1, '#120b08'); },
        front: (g, S, u) => { if (u > 0.9) C.mark(g, 42, 14, '…'); } },
    },
    mohui: (() => {
      const mir = (g, S, lit, u) => { const o = (R, c) => { for (let j = -R; j <= R; j++) { const w = R * 0.68 * Math.sqrt(1 - (j / R) ** 2); r(g, 13 - w, 36 + j, w * 2, 1, c); } }; o(19, '#3a2c5a'); o(18, '#b8a8e0'); o(16, '#2a2448'); o(15, '#48407a'); r(g, 11, 54, 5, 12, '#5a4a7a'); r(g, 5, 65, 17, 2, '#3a2c5a'); BGX.glow(g, 13, 36, 12, '#e8dcff', 0.4 + 0.1 * sin(u * 3)); if (S.cold) { g.globalAlpha = lit; g.drawImage(S.cold, 0, 0, 16, 16, 5, 28, 16, 16); g.globalAlpha = 1; } r(g, 6, 26, 2, 5, '#e8dcff'); };
      return {
        ok: { line: '莫回拿鏡子照了照，鏡裡鏡外一樣亮。', p: () => ({ x: 26, l: [1, 11], r: [11, 8] }), back: (g, S, u) => mir(g, S, 1, u), front: (g, S, u) => { if (f(u, 1.5)) C.star(g, 20, 24, '#ffffff', 2); } },
        bad: { d: 1.7, line: '莫回看著鏡子，說那一邊打成了。', snd: [[0.3, 'ex_ting', 0.6]], p: (u) => u < 0.5 ? { x: 24, l: [2, 13], r: [10, 13] } : { x: 28, flip: true, l: [2, 13], r: [11, 10] }, back: (g, S, u) => { if (u > 0.1) mir(g, S, sg(u, 0.3, 0.9), u); }, front: (g, S, u) => { if (sg(u, 0.3, 0.9) >= 1) { if (f(u, 2)) C.star(g, 20, 26, '#ffffff', 2); C.mark(g, 44, 13, '…'); } } },
      };
    })(),
    mo: {
      ok: { line: '白墨當場題了一首詩，墨還沒乾。', snd: [[0.2, 'st_write', 0.7]], p: (u) => ({ x: 24, flip: true, l: [2, 12], r: [11, 8 + Math.floor(u * 4) % 3], held: (cell, x, y) => { cell(x + 1, y - 2, '#a8743f', 1, 4); cell(x + 1, y + 2, '#f0f0f0', 1, 1); cell(x + 1, y + 3, '#1a1a22', 1, 1); } }),
        back(g, S, u) { r(g, 1, 8, 20, 2, '#7a4a2a'); r(g, 2, 10, 18, 42, '#f4ead0'); r(g, 1, 52, 20, 2, '#7a4a2a'); const n = Math.min(24, Math.floor(u * 9)); for (let i = 0; i < n; i++) { const c = Math.floor(i / 8), y = 13 + (i % 8) * 4.6; r(g, 15 - c * 5, y, 3, 1, '#22202a'); r(g, 16 - c * 5 - (i % 2), y - 1, 1, 3, '#22202a'); if (i % 3) r(g, 15 - c * 5, y + 2, 2, 1, '#22202a'); } if (n >= 24) { r(g, 4, 46, 4, 4, '#c8342c'); r(g, 5, 47, 1, 2, '#f4ead0'); } } },
      bad: { d: 1.9, line: '白墨看它黑得像燒餅，咬了一口。', snd: [[0.75, 'ex_shell'], [0.8, 'anvil', 0.4]], at: [[0.75, (S) => { S.shake = 2; F.spark(S, 8, 40, 48); }]], hide: (u) => u > 0.25,
        p: (u) => u < 0.3 ? { x: 26, m: 'act', l: [2, 12], r: [12, 12] } : u < 1 ? { x: 20, l: [6, 11], r: [9, 9], shut: u > 0.75, held: (cell) => { cell(5, 9, '#3a3432', 5, 2); cell(6, 9, '#6a605a', 3, 1); } } : { x: 18, m: 'wind', shut: 1, l: [2, 13], r: [9, 9], held: (cell) => cell(9, 14, '#3a3432', 4, 2) },
        front: (g, S, u) => { if (u > 0.78) { const q = Math.min(0.6, u - 0.78), y = Math.min(65, 48 - 30 * q + 110 * q * q); r(g, 40 + q * 14, y, 2, 3, '#ffffff'); } if (u > 1) C.stars(g, 30, 25, u); } },
    },
    jiu: (() => {
      const tails = C.tails;
      return {
        ok: { line: '胡九娘搖著扇子，狐火排成一圈來道賀。', p: (u) => ({ l: [2, 12], r: f(u, 3) ? [10, 9] : [11, 10], shut: Math.floor(u * 2) % 5 === 4, held: (cell, x, y) => { cell(x, y - 4, '#f0c060', 5, 1); cell(x + 1, y - 3, '#e84a5a', 4, 3); cell(x + 1, y, '#f0c060', 1, 1); } }), back: (g, S, u) => { tails(g, 29, 53, u); for (let i = 0; i < 7; i++) { const a = u * 1.5 + i * PI * 2 / 7, y = 44 + sin(a) * 9; if (sin(a) < 0) flame(g, 30 + cos(a) * 26, y, u + i); } }, front: (g, S, u) => { for (let i = 0; i < 7; i++) { const a = u * 1.5 + i * PI * 2 / 7; if (sin(a) >= 0) flame(g, 30 + cos(a) * 26, 44 + sin(a) * 9, u + i); } } },
        bad: (() => {
          const run = (g, S, u) => { const a = -PI + Math.min(u, 1.55) / 1.55 * PI * 4, x = 46 + cos(a) * 36, y = 64 + sin(a) * 4, go = u < 1.55, s = go ? sin(a) < 0 : false; tails(g, x + 11, y - 13, u, go); if (go) for (let i = 0; i < 3; i++) flame(g, x + 11 - (s ? 16 : -16) + i * 4 - 4, y - 14 - i * 3, u + i, '#ff7a28', '#ffe078'); C.who(g, S, 'jiu', go ? { x, y, flip: !s, walk: 1 + f(u, 11), l: [0, 8], r: [12, 8], mouth: '#7a1c14' } : { x: 12, m: 'wind', l: [2, 13], r: [10, 13], shut: 1 }); };
          return { d: 1.9, line: '胡九娘的尾巴沾到火星，繞著鐵砧跑了兩圈。', snd: [[0.05, 'ex_fire', 0.6], [0.1, 'st_run', 0.8], [0.9, 'st_run', 0.8], [1.6, 'in_huff', 0.7]], at: [[1.55, (S) => F.smoke(S, 10, 22, 50, '#c8c4c0')]],
            back: (g, S, u) => { if (u >= 1.55 || sin(-PI + u / 1.55 * PI * 4) < 0) run(g, S, u); }, front: (g, S, u) => { if (u < 1.55 && sin(-PI + u / 1.55 * PI * 4) >= 0) run(g, S, u); } };
        })(),
      };
    })(),
    yaoguang: (() => {
      const D = [[4, 9], [12, 6], [19, 9], [26, 13], [27, 22], [39, 24], [42, 14]];
      return {
        ok: { line: '瑤光請了七顆星星下來看。', snd: [[0.15, 'ex_ting', 0.6], [0.35, 'ex_ting', 0.6], [0.55, 'ex_ting', 0.6]], p: (u) => ({ y: 65 - Math.round(1 + sin(u * 2)), air: 1, l: [1, 8], r: [11, 8] }), back(g, S, u) { const n = Math.min(7, Math.floor(u * 9)); g.globalAlpha = 0.6; for (let i = 0; i < n; i++) { const [x0, y0] = D[i], [x1, y1] = D[i === 6 ? 3 : i + 1]; if (i + 1 < n || i === 6) for (let k = 0; k < 12; k += 2) r(g, x0 + (x1 - x0) * k / 12, y0 + (y1 - y0) * k / 12, 1, 1, '#c8c0ff'); } g.globalAlpha = 1; for (let i = 0; i < n; i++) C.star(g, D[i][0], D[i][1], '#fff0a0', 1 + (Math.floor(u * 3 + i) % 3 === 0 ? 1 : 0)); } },
        bad: { d: 1.9, line: '瑤光對著流星許願，流星掉在了頭上。', snd: [[0.35, 'ex_warp', 0.5], [0.8, 'in_slam', 0.7], [0.85, 'ex_ting']], at: [[0.8, (S) => { S.shake = 3; F.spark(S, 16, 33, 28); }]],
          p: (u) => u < 0.8 ? { l: [6, 11], r: [8, 11], shut: 1 } : { m: 'wind', l: [2, 13], r: [10, 13], shut: 1, y: u < 0.88 ? 67 : 65 },
          front(g, S, u) { const k = sg(u, 0.35, 0.8), x = 104 - k * 72, y = -6 + k * 32; if (k <= 0) return; if (k < 1) for (let i = 1; i < 9; i++) { g.globalAlpha = 1 - i / 9; r(g, x + i * 4, y - i * 1.8, 4, 2, '#fff0a0'); } g.globalAlpha = 1; const yy = k < 1 ? y : u < 0.88 ? 28 : 26; r(g, x - 1, yy - 5, 3, 11, '#ffe070'); r(g, x - 6, yy - 1, 13, 3, '#ffe070'); r(g, x - 4, yy - 3, 9, 7, '#ffe070'); r(g, x - 2, yy - 2, 3, 3, '#ffffff'); if (k >= 1) C.stars(g, 32, 22, u); } },
      };
    })(),
    lian: {
      ok: { line: '阿蓮替它打了一個蝴蝶結。', snd: [[0.35, 'prop_cloth', 0.7]], p: (u) => ({ y: hop(u, 3, 3), l: [5, 10], r: [8, 10], shut: f(u, 1.5) }), front(g, S, u) { if (u < 0.35) return; const y = 34 + (S.done ? Math.round(sin(S.t * 2.4)) : 0), c = '#e84a5a', d = '#b82e3e', l = '#ff8a94'; for (const s of [-1, 1]) { r(g, 78 + s * 6 - 3, y - 3, 7, 7, c); r(g, 78 + s * 9 - 1, y - 4, 3, 9, c); r(g, 78 + s * 6 - 1, y - 1, 3, 3, d); r(g, 78 + s * 6 - 3, y - 3, 7, 1, l); r(g, 78 + s * 4 - 1, y + 3, 3, 6, d); } r(g, 76, y - 2, 5, 5, l); } },
      bad: { d: 2, clean: 1, line: '阿蓮看鐵砧還燙著，順手煎了兩顆蛋。', snd: [[0.35, 'ex_shell'], [0.45, 'inn_fry', 0.8], [0.8, 'ex_shell'], [0.9, 'inn_fry', 0.7]], hide: (u) => u > 0.15, half: () => 0,
        p: (u) => u < 1.05 ? { x: 24, m: 'act', l: [6, 11], r: [12, 10], held: (cell, x, y) => { const k = u % 0.45; cell(x, y - 1, '#fff4e0', 2, k < 0.2 ? 2 : 1); } } : { x: 24, l: [2, 12], r: [12, 11 - f(u, 3)], held: (cell, x, y) => { cell(x + 1, y, '#7a5432', 3, 1); cell(x + 4, y + 1, '#c8ccd4', 3, 1); } },
        front(g, S, u) { for (const [q, x] of [[0.35, 54], [0.8, 66]]) { if (u < q) continue; const y = u < q + 0.1 ? 50 : 55; r(g, x - 5, y, 11, 2, '#ffffff'); r(g, x - 3, y - 1, 8, 1, '#ffffff'); r(g, x - 1, y - 2, 4, 2, '#ffc030'); r(g, x, y - 2, 1, 1, '#fff0a0'); } if (u > 0.5) for (let i = 0; i < 4; i++) { const q = (u * 0.7 + i * 0.25) % 1; g.globalAlpha = 0.5 * (1 - q); BGX.disc(g, Math.round(54 + i * 5 + sin(u * 3 + i) * 2), Math.round(50 - q * 22), 1 + Math.round(q * 2), '#ffffff'); g.globalAlpha = 1; } } },
    },
    qing: {
      ok: { line: '蘇嵐一高興，當場舞了一套劍。', snd: [[0.1, 'prop_blade', 0.6], [0.7, 'prop_blade', 0.5]], p: (u) => { const k = Math.floor(u * 3.4) % 4, A = [[[1, 9], [11, 7], -60], [[0, 11], [12, 11], 10], [[2, 8], [9, 7], -120], [[1, 12], [12, 9], -20]][k]; return { x: 18 + [0, 4, -2, 3][k], y: k === 2 ? 61 : 65, air: k === 2, m: k === 1 ? 'act' : 'idle', l: A[0], r: A[1], held: (cell, x, y) => { for (let i = 0; i < 9; i++) cell(Math.round(x + cos(A[2] * PI / 180) * i), Math.round(y + sin(A[2] * PI / 180) * i), i < 1 ? '#7a5432' : i === 1 ? '#f0c060' : i % 2 ? '#ffffff' : '#c8e8f0'); } }; },
        front(g, S, u) { const k = Math.floor(u * 3.4) % 4, q = (u * 3.4) % 1, a0 = [-2.4, -0.9, 0.4, -1.8][k]; for (let i = 0; i < 26; i++) { const a = a0 + i * 0.075; g.globalAlpha = (1 - q) * (i / 26); r(g, 32 + cos(a) * 26, 46 + sin(a) * 21, 2, 2, '#c8fff0'); r(g, 32 + cos(a) * 23, 46 + sin(a) * 18, 1, 1, '#ffffff'); } g.globalAlpha = 1; } },
      bad: { d: 1.9, line: '蘇嵐手一滑，錘子飛上屋頂，沒有下來。', snd: [[0.2, 'ex_warp', 0.4], [0.55, 'st_woodcrack', 0.8]], at: [[0.55, (S) => { S.shake = 3; boardBit(S, 48, 3); }], [1.1, (S) => boardBit(S, 48, 3)]],
        p: (u) => u < 0.18 ? { x: 20, m: 'wind', l: [1, 10], r: [11, 8], held: HM(-100) } : u < 0.9 ? { x: 20, m: 'act', l: [1, 11], r: [12, 7] } : { x: 20, l: [2, 13], r: f(u, 2) ? [10, 7] : [10, 8] },
        back(g, S, u) { if (u > 0.55) { r(g, 41, 0, 14, 4, '#0a0a14'); r(g, 43, 4, 9, 2, '#0a0a14'); r(g, 46, 1, 1, 1, '#ffffff'); r(g, 51, 2, 1, 1, '#c8c0ff'); r(g, 40, 0, 1, 5, '#6a4e40'); r(g, 55, 0, 1, 4, '#6a4e40'); } }, front: (g, S, u) => { const k = sg(u, 0.18, 0.55); if (k > 0 && k < 1) lay(g, 44 + k * 4, 40 - k * 44, k * 900); if (u > 1.05) C.mark(g, 18, 12, '…'); } },
    },
    miao: {
      ok: { line: '青苗唱了一句，鐵砧旁邊開了一圈小花。', snd: [[0.25, 'st_leaf']], p: (u) => ({ y: hop(u, 3, 3), l: f(u, 2) ? [1, 8] : [2, 10], r: f(u, 2) ? [11, 10] : [11, 8], mouth: f(u, 3) ? '#a83a30' : null }), front: (g, S, u) => { [[4, 69, '#f08ca8'], [14, 71, '#ffffff'], [44, 70, '#a888e0'], [52, 71, '#ffe070'], [62, 71, '#f08ca8'], [72, 71, '#ffffff'], [82, 69, '#a888e0'], [92, 71, '#f08ca8'], [104, 69, '#ffe070']].forEach(([x, y, c], i) => flower(g, x, y, Math.min(1.2, sg(u, 0.2 + i * 0.07, 0.6 + i * 0.07) * (1 + (i % 3) * 0.15)), c)); note(g, 46, 24 - f(u, 2) * 2, '#b8f0a0'); } },
      bad: { d: 1.8, line: '青苗難過得縮成了一棵小苗。', snd: [[0.4, 'ex_warp', 0.4], [0.45, 'st_leaf', 0.6]], at: [[0.4, (S) => F.smoke(S, 18, 32, 56, '#a8d890')]],
        back(g, S, u) { if (u < 0.4) return C.who(g, S, 'miao', { x: 20, m: 'wind', l: [4, 10], r: [8, 10], shut: 1 }); const w = Math.round(sin(u * 2)); r(g, 25, 65, 15, 3, '#4a3226'); r(g, 27, 64, 11, 1, '#6a4a36'); r(g, 31, 55, 2, 10, '#5aae48'); r(g, 29, 53, 3, 3, '#5aae48'); for (const s of [-1, 1]) { r(g, 32 + s * 5 - 3 + (s < 0 ? w : 0), 53, 7, 3, '#7ac45e'); r(g, 32 + s * 8 - 2, 55, 4, 4 + (s < 0 ? w : 0), '#5aae48'); } r(g, 28, 49, 3, 4, '#a8d070'); drop(g, 23, 58 + (u * 12) % 8); return null; }, front: (g, S, u) => { if (u > 0.9) C.mark(g, 38, 32, '…'); } },
    },
    shan: {
      ok: { line: '鐵山一高興，把整個鐵砧舉了起來。', snd: [[0.3, 'ex_grit', 0.6]], p: (u) => ({ y: 65, l: [0, 6], r: [12, 6], shut: f(u, 1.2), m: 'idle' }), anvil(g, S, u, draw) { const k = sg(u, 0, 0.25); g.save(); try { g.translate(Math.round(-32 * k) + (k >= 1 ? f(u, 8) : 0), Math.round(-43 * k)); draw(); } finally { g.restore(); } }, front: (g, S, u) => { if (f(u, 1.2)) drop(g, 44, 36); } },
      bad: { d: 1.9, line: '鐵山一屁股坐下去，把板凳坐垮了。', snd: [[0.55, 'st_woodcrack'], [0.6, 'in_slam', 0.8]], at: [[0.55, (S) => { S.shake = 4; boardBit(S, 28, 62); F.smoke(S, 8, 30, 66, '#8a8078'); }]],
        back(g, S, u) { if (u < 0.55) { r(g, 17, 57, 26, 3, '#a87848'); r(g, 17, 57, 26, 1, '#c89a68'); r(g, 20, 60, 3, 8, '#7a5432'); r(g, 38, 60, 3, 8, '#7a5432'); } }, p: (u) => u < 0.3 ? { x: 18, m: 'wind', l: [2, 12], r: [10, 12] } : u < 0.55 ? { x: 18, y: 60, air: 1, l: [3, 13], r: [9, 13], shut: 1 } : { x: 18, y: 67, sink: 7, l: [1, 10], r: [11, 10], shut: u > 1.2 },
        front(g, S, u) { if (u < 0.55) return; r(g, 10, 66, 14, 3, '#a87848'); r(g, 10, 66, 14, 1, '#c89a68'); r(g, 36, 67, 13, 3, '#a87848'); r(g, 44, 60, 3, 8, '#7a5432'); r(g, 12, 60, 3, 6, '#7a5432'); if (u > 1.1) C.mark(g, 40, 22, '…'); } },
    },
    xuan: {
      ok: { line: '玄塵繞著它貼了一圈平安符。', snd: [[0.2, 'prop_paper', 0.7]], p: (u) => ({ l: [6, 10], r: f(u, 2) ? [11, 7] : [11, 8], shut: 1, held: (cell, x, y) => { cell(x, y, '#5a4a3a', 1, 1); cell(x + 1, y - 1, '#5a4a3a', 1, 1); cell(x + 2, y - 2, '#5a4a3a', 1, 1); cell(x + 3, y - 3, '#f0e8d8', 2, 2); cell(x + 4, y - 1, '#ffffff', 2, 3); } }), front: (g, S, u) => { const n = Math.min(6, Math.floor(u * 10)); for (let i = 0; i < n; i++) { const a = u * 0.9 + i * PI / 3; fu(g, Math.round(78 + cos(a) * 27), Math.round(25 + sin(a) * 18)); } } },
      bad: { d: 2, line: '玄塵卜了一卦，說今天不宜打鐵。', snd: [[0.2, 'prop_coin'], [0.85, 'clatter', 0.5], [1.15, 'prop_paper', 0.8]],
        p: (u) => u < 0.25 ? { x: 16, m: 'wind', l: [5, 11], r: [8, 11], shut: 1 } : u < 0.9 ? { x: 16, l: [1, 8], r: [11, 8] } : { x: 16, l: [2, 12], r: [11, 9], shut: 1 },
        front(g, S, u) { const k = sg(u, 0.2, 0.85); if (k > 0) [[38, 0], [45, 1], [51, 2]].forEach(([x, i]) => { const xx = 32 + (x - 32) * k, yy = 50 - sin(k * PI) * (34 + i * 5) + k * 18, sp = k < 1 && f(u + i * 0.07, 14); r(g, xx - (sp ? 1 : 2), yy - 2, sp ? 2 : 5, 4, '#d8a83a'); if (!sp) r(g, xx, yy - 1, 1, 2, '#5a3a14'); }); if (u < 1.1) return; r(g, 38, 11, 18, 20, '#a88a50'); r(g, 39, 12, 16, 18, '#f4ead0'); C.art(g, 40, 14, ['x.....x', 'x.x.x.x', 'x..x..x', 'x.x.x.x', 'xx...xx', 'x.....x', 'xxxxxxx'], { x: '#c8342c' }, 2); } },
    },
    jinling: {
      ok: { line: '金鈴抬起下巴：「本小姐打的，當然好。」', p: (u) => ({ y: u < 0.5 ? undefined : 65, l: [2, 12], r: [10, 12], shut: 1, m: 'wind' }), front: (g, S, u) => { for (let i = 0; i < 4; i++) if (Math.floor(u * 3 + i) % 4 < 2) C.star(g, [8, 46, 12, 48][i], [30, 26, 50, 44][i], '#ffe070', 1 + i % 2); } },
      bad: { d: 1.8, clean: 1, line: '金鈴拿布把它蓋起來，說什麼事都沒發生。', snd: [[0.35, 'prop_cloth']],
        p: (u) => u < 0.45 ? { x: 24, m: 'act', l: [6, 10], r: [12, 9] } : { x: 16, flip: true, l: [3, 12], r: [9, 12], shut: 1, mouth: f(u, 2) ? '#a83a30' : null },
        front(g, S, u) { const k = sg(u, 0.2, 0.45); if (k <= 0) return; const y = 34 + k * 12, c = '#f0a0b8', d = '#d07a98'; r(g, 47, y + 2, 31, 14, c); r(g, 51, y, 21, 3, c); r(g, 47, y + 2, 31, 1, '#ffc8d8'); for (let x = 47; x < 78; x += 6) { r(g, x, y + 5, 1, 11, d); r(g, x + 2, y + 16, 3, 2, c); } if (u > 0.7) note(g, 8, 26 - f(u, 2) * 2, '#ffffff'); if (u > 0.95) C.mark(g, 58, 26, '…'); }, half: () => 40 },
    },
    shenyan: {
      ok: { line: '沈硯蓋了一個章：查無瑕疵。', snd: [[0.45, 'in_slam', 0.6]], at: [[0.45, (S) => { S.shake = 2; }]], p: (u) => u < 0.45 ? { l: [2, 12], r: [11, 6], held: (cell, x, y) => { cell(x, y - 2, '#c8342c', 2, 3); } } : { l: [2, 12], r: [10, 12] }, front(g, S, u) { if (u < 0.45) return; const c = '#e84a3c', x = 45, y = 12; r(g, x, y, 17, 2, c); r(g, x, y + 15, 17, 2, c); r(g, x, y, 2, 17, c); r(g, x + 15, y, 2, 17, c); C.art(g, x + 3, y + 3, ['..........x', '.........xx', '........xx.', '.......xx..', 'x.....xx...', 'xx...xx....', '.xx.xx.....', '..xxx......', '...x.......'], { x: c }); } },
      bad: { d: 1.9, line: '沈硯用白灰在地上畫了一圈，開始查案。', snd: [[0.25, 'st_write', 0.7], [0.9, 'st_write', 0.6]], hide: () => false,
        p: (u) => u < 0.95 ? { x: 30, m: 'act', sink: 8, l: [2, 12], r: [12, 13 - f(u, 6)] } : { x: 22, sink: 8, l: [2, 13], r: [11, 9], held: (cell, x, y) => { cell(x, y - 3, '#c8a04a', 4, 4); cell(x + 1, y - 2, '#c8e8f4', 2, 2); cell(x + 1, y + 1, '#7a5432', 1, 2); } },
        back: () => {}, front(g, S, u) { const n = Math.floor(sg(u, 0.15, 0.95) * 60); for (let i = 0; i < n; i++) { const a = -PI / 2 + i / 60 * PI * 2; r(g, 90 + cos(a) * (13 + (i % 7 === 0 ? 2 : 0)), 63 + sin(a) * 7, 2, 1, '#f4f4f0'); } if (u > 1) { r(g, 98, 50, 9, 9, '#ffe070'); r(g, 102, 52, 1, 5, '#2a1c14'); r(g, 101, 53, 1, 1, '#2a1c14'); r(g, 102, 59, 1, 6, '#c8a04a'); C.mark(g, 42, 22, '?'); } } },
    },
    ruyan: {
      ok: { line: '柳如煙一拍醒木：「寶物出世！」', snd: [[0.35, 'ex_woodblock']], at: [[0.35, (S) => { S.shake = 2; }]], p: (u) => { const k = u % 1.3; return k < 0.35 ? { l: [2, 11], r: [11, 6], held: (cell, x, y) => cell(x, y - 1, '#8a4a2c', 2, 2) } : { l: [1, 9], r: [12, 11], m: 'act', mouth: f(u, 6) ? '#a83a30' : null, held: (cell, x, y) => cell(x, y, '#8a4a2c', 2, 2) }; }, front: (g, S, u) => { const k = u % 1.3; if (k > 0.35 && k < 0.7) for (let i = 0; i < 7; i++) { const a = -PI * (0.1 + i * 0.13), R = 6 + (k - 0.35) * 40; r(g, 46 + cos(a) * R, 54 + sin(a) * R, 3, 1, '#fff0a0'); } } },
      bad: { d: 2, line: '柳如煙說，要知道後來怎樣，請聽下回分解。', snd: [[0.2, 'ex_woodblock'], [0.45, 'prop_cloth'], [0.8, 'prop_cloth', 0.7]],
        p: () => ({ x: 20, l: [2, 12], r: [10, 12] }),
        front(g, S, u) { const k = sg(u, 0.4, 1.15), w = Math.round(k * 57); for (const s of [0, 1]) for (let i = 0; i < w; i++) { const x = s ? 113 - i : i, q = (i * 1 + (w % 3)) % 8; r(g, x, 0, 1, 70, q < 2 ? '#7a1c22' : q < 5 ? '#b8303a' : '#9a262e'); r(g, x, 68, 1, 3, '#f0c040'); } if (k > 0) { r(g, 0, 0, 114, 6, '#8a2028'); r(g, 0, 6, 114, 2, '#f0c040'); for (let x = 3; x < 114; x += 9) r(g, x, 8, 4, 2, '#f0c040'); }
          if (k > 0.3) C.who(g, S, 'ruyan', { x: 45, y: 67, m: u > 1.3 && u < 1.75 ? 'act' : 'idle', l: u > 1.3 ? [5, 12] : [1, 9], r: u > 1.3 ? [8, 12] : [11, 9], shut: u > 1.3 && u < 1.75 }); } },
    },
    yan: {
      ok: { line: '劍無歸看了一眼，點了點頭。', p: (u) => ({ x: 18, y: 65, l: [4, 12], r: [7, 12], shut: 1, m: Math.floor(u * 1.2) % 3 === 1 ? 'wind' : 'idle' }), front(g, S, u) { for (let i = 0; i < 9; i++) { const q = (u * 0.28 + i * 0.137) % 1; r(g, 116 - q * 124, 6 + i * 6.5 + sin(u * 2 + i) * 4, 2, 1, i % 3 ? '#ffffff' : '#c8d8f0'); } const k = (u * 0.7) % 1.6; if (k < 1) for (let i = 0; i < 26; i++) { g.globalAlpha = 0.55; r(g, 62 + k * 32 - i * 0.5, 10 + i, 2, 1, '#ffffff'); g.globalAlpha = 1; } } },
      bad: { d: 2, line: '劍無歸看著它，半炷香沒有說話。', snd: [[0.2, 'st_blow', 0.35]], p: () => ({ x: 18, l: [4, 12], r: [7, 12] }), front(g, S, u) { for (let i = 0; i < 4; i++) { const q = (u * 0.4 + i * 0.27) % 1; leaf(g, 118 - q * 126, 30 + i * 9 + sin(u * 4 + i) * 5, i % 2 ? '#b8783a' : '#a89048', f(u + i, 5)); } const k = sg(u, 0.5, 1.9); if (k > 0 && k < 1) { C.bird(g, 116 - k * 130, 14 + sin(u * 5) * 2, -1, f(u, 7), '#70708a'); } if (u > 1) C.mark(g, 38, 16, '…'); } },
    },
    baizhi: {
      ok: { line: '白芷懸絲替它把了脈，說很健康。', p: () => ({ l: [2, 12], r: [11, 9], shut: 1 }), front(g, S, u) { const x0 = 42, y0 = 48, x1 = 70, y1 = 28; for (let i = 0; i <= 30; i++) { const k = i / 30, b = Math.abs((u * 1.1) % 1 - k) < 0.05 ? -4 : 0; r(g, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + sin(k * PI) * 5 + b, 1, 1, '#ff5a5a'); } r(g, 68, 22, 2, 7, '#ff5a5a'); if (u > 0.6) C.mark(g, 42, 14, 'v', '#3a9a4a'); } },
      bad: { d: 1.9, clean: 1, line: '白芷拿布條把它包起來，說要靜養三天。', snd: [[0.2, 'prop_cloth'], [0.6, 'prop_cloth'], [1, 'prop_cloth', 0.7]], half: () => 40, hide: (u) => u > 0.5,
        p: (u) => u < 1.1 ? { x: 26, m: f(u, 4) ? 'act' : 'idle', l: [6, 10 + f(u, 4)], r: [12, 10 - f(u, 4)] } : { x: 22, l: [6, 11], r: [8, 11], shut: 1 },
        front(g, S, u) { const n = Math.floor(sg(u, 0.1, 1.05) * 9); for (let i = 0; i < n; i++) { r(g, 51 + i * 2.4, 47 + (i % 2), 4, 10 - (i % 2), i % 2 ? '#e4dccc' : '#f8f4ea'); r(g, 51 + i * 2.4, 47 + (i % 2), 1, 10, '#c8c0b0'); } if (n >= 9) { r(g, 58, 43, 3, 4, '#f8f4ea'); r(g, 64, 43, 3, 4, '#f8f4ea'); r(g, 61, 45, 3, 3, '#c8c0b0'); if (u > 1.3) { g.globalAlpha = 0.9; C.mark0(g, 74, 44 - (u * 5) % 8, 'z', '#ffffff'); g.globalAlpha = 1; } } } },
    },
    moyu: {
      ok: { line: '墨羽吹了一聲口哨，飛來一群鳥。', p: (u) => ({ l: [2, 12], r: [8, 9], shut: 1 }), front(g, S, u) { for (let i = 0; i < 6; i++) { const q = (u * 0.42 + i * 0.17) % 1; C.bird(g, -14 + q * 136, 4 + (i * 13) % 26 + sin(u * 4 + i) * 3, 1, f(u + i * 0.13, 8), ['#b07a4a', '#6a90b0', '#c8a05a'][i % 3]); } } },
      bad: { d: 1.9, line: '墨羽蹲到牆角，拿樹枝在地上畫圈。', snd: [[0.6, 'st_write', 0.5], [1.2, 'st_write', 0.5]], p: (u) => u < 0.4 ? { x: 20 - u * 28, flip: true, walk: 1 + f(u, 9) } : { x: 10, flip: true, sink: 9, l: [3, 13], r: [11, 13 - f(u, 4)], held: (cell, x, y) => { cell(x, y + 1, '#8a5c38', 1, 1); cell(x + 1, y + 2, '#8a5c38', 1, 1); } },
        front(g, S, u) { if (u < 0.5) return; for (let i = 0; i < Math.min(3, Math.floor((u - 0.4) * 3) + 1); i++) ring(g, 8, 69, 3 + i * 3, '#8a7a70'); for (let i = 0; i < 5; i++) r(g, 13 + i * 5, 26, 1, 5 + (i * 3) % 6, '#7a88c8'); } },
    },
    aniu: {
      ok: { line: '阿牛一連翻了三個跟頭。', snd: [[0.1, 'st_run', 0.5]], p: (u) => { const k = (u * 0.95) % 1.35; return k < 1 ? { x: 8 + (Math.floor(u * 0.95 / 1.35) % 2 ? 1 - k : k) * 18, y: 65 - Math.round(sin(k * PI) * 18), air: 1, spin: k * 360 * (Math.floor(u * 0.95 / 1.35) % 2 ? -1 : 1), l: [1, 9], r: [11, 9] } : { x: Math.floor(u * 0.95 / 1.35) % 2 ? 8 : 26, l: [0, 7], r: [12, 7], shut: 1 }; } },
      bad: { d: 2.1, line: '阿牛放聲大哭，眼淚把爐火都澆熄了。', snd: [[0.2, 'st_sob'], [0.75, 'st_geyser', 0.5]], at: [[0.75, (S) => F.smoke(S, 22, 97, 48, '#e8eef0')]], fire: (u) => (u < 0.75 ? 1 - sg(u, 0.4, 0.75) * 0.6 : 0),
        p: (u) => ({ x: 20, y: 65 - f(u, 8), shut: 1, l: [1, 10], r: [11, 10], mouth: '#5a1c18' }),
        front(g, S, u) { for (const [x0, x1] of [[38, 96], [26, 4]]) for (let i = 0; i < 26; i++) { const q = i / 26; if (q > sg(u, 0.15, 0.6)) break; r(g, x0 + (x1 - x0) * q, 46 - sin(q * 2.6) * (x1 > x0 ? 24 : 14) + q * 14, 3, 2, (i + Math.floor(u * 20)) % 4 ? '#8cc4dc' : '#e4f4fa'); } if (u > 0.4) { const w = Math.min(34, (u - 0.4) * 40); r(g, 32 - w, 67, w * 2, 3, '#6aa8c4'); r(g, 32 - w * 0.6, 67, w, 1, '#c8e8f4'); } if (u > 0.75) { r(g, 87, 40, 21, 15, '#1a100c'); r(g, 88, 50, 19, 4, '#3a3230'); r(g, 91, 48, 5, 3, '#4a403c'); } } },
    },
    sunpo: {
      ok: { line: '孫婆婆笑瞇了眼，給自己倒了一杯茶。', snd: [[0.3, 'st_pour', 0.6]], p: (u) => ({ l: [6, 11], r: Math.floor(u * 1.2) % 3 === 2 ? [8, 9] : [9, 11], shut: 1, held: (cell, x, y, q, AX, AY) => C.bowl(q, AX + 19, AY + (Math.floor(u * 1.2) % 3 === 2 ? 21 : 26), '#c88a3c') }), front: (g, S, u) => { r(g, 2, 58, 18, 2, '#a87848'); r(g, 4, 60, 2, 8, '#7a5432'); r(g, 16, 60, 2, 8, '#7a5432'); r(g, 5, 50, 11, 8, '#8a4a3a'); r(g, 5, 50, 11, 2, '#b86a54'); r(g, 8, 47, 5, 3, '#8a4a3a'); r(g, 16, 51, 4, 2, '#8a4a3a'); r(g, 2, 51, 3, 1, '#8a4a3a'); r(g, 2, 51, 1, 5, '#8a4a3a'); for (let i = 0; i < 3; i++) { const q = (u * 0.6 + i * 0.33) % 1; g.globalAlpha = 0.6 * (1 - q); BGX.disc(g, Math.round(18 + sin(u * 3 + i * 2) * 2), Math.round(47 - q * 18), 1 + Math.round(q * 2), '#ffffff'); g.globalAlpha = 1; } } },
      bad: { d: 1.8, line: '孫婆婆一直起腰，喀啦一聲，閃到了。', snd: [[0.45, 'ex_shell'], [0.47, 'st_woodcrack', 0.6]], at: [[0.45, (S) => { S.shake = 3; }]], p: (u) => u < 0.45 ? { x: 20, m: 'act', l: [2, 13], r: [9, 13], spin: 14 * (1 - u) } : { x: 19 + (u < 0.9 ? f(u, 20) : 0), m: 'wind', l: [0, 13], r: [10, 13], spin: 16, white: Math.floor(u * 2) % 4 !== 3 }, front: (g, S, u) => { if (u > 0.45 && u < 1.1) for (const [x, y, w, h] of [[10, 50, 6, 2], [6, 46, 5, 2], [8, 56, 6, 2], [13, 44, 2, 4]]) r(g, x, y, w, h, '#ffe870'); if (u > 0.9) C.mark(g, 44, 16, '…'); } },
    },
    haire: {
      ok: { line: '海若提起燈，一群光做的小魚游了過來。', snd: [[0.1, 'bs_river', 0.3]], p: () => ({ l: [2, 12], r: [11, 8], held: (cell, x, y) => { cell(x + 1, y, '#5a4a3a', 1, 2); cell(x, y + 2, '#c8a04a', 3, 1); cell(x, y + 3, '#fff0a0', 3, 3); cell(x, y + 6, '#c8a04a', 3, 1); } }), front(g, S, u) { BGX.glow(g, 44, 54, 14, '#ffe890', 0.5); for (let i = 0; i < 6; i++) { const a = u * 0.8 + i * PI / 3, x = 56 + cos(a) * 50, y = 38 + sin(a * 1.0) * 24 + sin(u * 2 + i) * 2; g.globalAlpha = 0.85; C.fish(g, x - 6, y, sin(a) > 0 ? -1 : 1, 1, i % 2 ? '#8ae8f0' : '#a8c8ff'); g.globalAlpha = 1; } } },
      bad: { d: 2, line: '海若說漲潮了，屋裡真的淹了水。', snd: [[0.1, 'st_well', 0.6], [0.7, 'st_row', 0.5]], fire: (u) => 1 - sg(u, 0.4, 1), p: (u) => ({ x: 20, y: 65 - Math.round(sg(u, 0.4, 1.1) * 6 + sin(u * 3) * (u > 0.8 ? 1.4 : 0)), air: 1, l: [1, 10], r: [11, 10] }),
        front(g, S, u) { const h = sg(u, 0, 1.1) * 25, y0 = 72 - h; for (let x = 0; x < 114; x++) { const y = y0 + sin(x * 0.18 + u * 4) * 1.3; g.globalAlpha = 0.62; r(g, x, y, 1, 74 - y, '#3a86b0'); g.globalAlpha = 1; r(g, x, y, 1, 1, '#c8f0ff'); } if (h > 18) { C.fish(g, 118 - (u * 26) % 140, 58, -1, 1, '#f0a050'); C.fish(g, -16 + (u * 20) % 140, 64, 1, 1, '#8ae8f0'); } for (let i = 0; i < 4; i++) { const q = (u * 0.6 + i * 0.25) % 1; if (h > 8) r(g, 12 + i * 27, 71 - q * (h - 3), 2, 2, '#c8f0ff'); } }, half: (u) => -sg(u, 0.5, 1.1) * 14 },
    },
    tiangu: {
      ok: { line: '甜姑照它的樣子捏了一支糖。', p: (u) => ({ y: hop(u, 3, 2), l: [2, 12], r: [11, 9], shut: f(u, 1.3) }), front(g, S, u) { if (!S.cand) S.cand = F.tint(S.icon, '#f0a030'); const y = 34 - Math.round(Math.abs(sin(u * 3)) * 2); r(g, 41, y + 7, 1, 11, '#e8d8b0'); g.drawImage(S.cand, 0, 0, 16, 16, 34, y - 8, 16, 16); if (f(u, 2)) C.star(g, 48, y - 6, '#fff4c8', 1); } },
      bad: { d: 1.9, clean: 1, line: '甜姑往上面澆了一勺糖漿，說這樣好看多了。', snd: [[0.35, 'st_pour', 0.7], [1.2, 'st_joy', 0.4]], p: (u) => u < 1.1 ? { x: 24, m: 'act', l: [2, 12], r: [12, 7], held: (cell, x, y) => { cell(x + 1, y, '#a8743f', 3, 1); cell(x + 4, y, '#c8ccd4', 3, 2); } } : { x: 20, l: [5, 10], r: [8, 10], shut: 1 },
        front(g, S, u) { const k = sg(u, 0.45, 1.1), c = '#e8981c', l = '#ffd070'; if (u > 0.3 && u < 1.1) r(g, 61, 48, 3, 6, c); if (k > 0) { const w = 6 + k * 13; r(g, 62 - w, 53 - k * 3, w * 2, 5 + k * 3, c); r(g, 62 - w + 2, 53 - k * 3, w * 1.2, 1, l); if (k > 0.4) [[47, 7], [54, 10], [60, 5], [67, 11], [74, 7]].forEach(([x, h], i) => { const q = (k - 0.4) / 0.6 * h; r(g, x, 58, 3, q, c); r(g, x, 58, 1, q, l); if (i % 2 && k >= 1) r(g, x, 58 + q + (u * 8 + i) % 5, 2, 2, c); }); } } },
    },
    hailao: {
      ok: { line: '海老大灌了一大口酒，喊了一聲：「開船！」', snd: [[0.15, 'ex_drink'], [1, 'st_row', 0.5]], p: (u) => { const k = u % 2.2; return k < 0.95 ? { skin: '#d39a72', m: 'wind', l: [6, 9], r: [9, 8], shut: 1, held: (cell) => { cell(9, 4, '#8a5432', 5, 5); cell(9, 4, '#b8784a', 5, 1); cell(8, 6, '#e8d8b0', 1, 2); cell(10, 5, '#c8342c', 3, 3); cell(11, 6, '#f4ead0', 1, 1); } } : { skin: '#e87a58', l: [2, 12], r: [12, 7], mouth: f(u, 4) ? '#5a1c18' : null }; }, front: (g, S, u) => { if (u % 2.2 > 1) for (let i = 0; i < 3; i++) r(g, 46 + i * 4, 40 - i * 3, 3, 1, '#fff0a0'); } },
      bad: { d: 2.1, line: '海老大說是地板在晃，不能怪人。', snd: [[0.1, 'st_row'], [1, 'st_row', 0.8]], tilt: (u) => sin(u * 3) * 0.1 * Math.min(1, u * 3), p: (u) => ({ x: 20 + Math.round(sin(u * 3) * 7), l: [0, 9], r: [12, 9], walk: 1 + f(u, 4) }), front: (g, S, u) => { if (u > 0.8) C.mark(g, 44, 14, '!'); } },
    },
    zhongwan: {
      ok: { line: '鍾晚敲了三下，說現在正是吉時。', snd: [[0.15, 'in_gong', 0.6]], p: (u) => { const k = u % 0.9; return { x: 26, flip: true, l: [2, 12], r: k < 0.2 ? [12, 10] : [10, 8], held: (cell, x, y) => { for (let i = 0; i < 3; i++) cell(x + i, y - (k < 0.2 ? 0 : i), '#7a5432'); cell(x + 3, y - (k < 0.2 ? 1 : 4), '#c8342c', 2, 2); } }; }, back(g, S, u) { r(g, 3, 24, 2, 42, '#6a4a30'); r(g, 3, 24, 18, 2, '#6a4a30'); r(g, 12, 26, 1, 5, '#c8b48c'); BGX.disc(g, 12, 40, 9, '#8a6420'); BGX.disc(g, 12, 40, 8, '#d8a83a'); BGX.disc(g, 12, 40, 4, '#f0cc70'); const k = u % 0.9; ring(g, 12, 40, 10 + k * 26, k < 0.5 ? '#ffe890' : '#8a7040'); } },
      bad: { d: 2, line: '鍾晚說時辰還沒到，先睡一會兒。', snd: [[0.6, 'st_snore', 0.8]], back(g, S, u) { const k = sg(u, 0.1, 0.6); g.globalAlpha = 0.45 * k; r(g, 0, -1, 114, 74, '#080c20'); g.globalAlpha = 1; r(g, 34, 3, 20, 20, '#4a3226'); r(g, 36, 5, 16, 16, '#141c3c'); g.globalAlpha = k; BGX.disc(g, 45, 12, 5, '#fff0b0'); BGX.disc(g, 47, 10, 4, '#141c3c'); r(g, 39, 17, 1, 1, '#ffffff'); r(g, 49, 18, 1, 1, '#ffffff'); g.globalAlpha = 1; }, p: (u) => (u < 0.5 ? { l: [2, 12], r: [10, 8] } : { m: 'wind', shut: 1, l: [4, 13], r: [8, 13] }), front: (g, S, u) => { if (u > 0.6) for (let i = 0; i < 2; i++) { const q = (u * 0.5 + i * 0.5) % 1; g.globalAlpha = 1 - q * 0.8; C.mark0(g, 44 + q * 8, 42 - q * 14, 'z', '#ffffff'); g.globalAlpha = 1; } } },
    },
    guqu: {
      ok: { line: '顧曲敲了敲，說這一聲正好在調上。', snd: [[0.15, 'ex_ting', 0.8], [0.4, 'ex_ting', 0.8]], p: (u) => ({ l: [2, 12], r: f(u, 2.4) ? [12, 9] : [11, 8], shut: 1, held: (cell, x, y) => { for (let i = 0; i < 4; i++) cell(x + i, y - i, '#e8d8b0'); } }), front(g, S, u) { g.globalAlpha = 0.5; for (let j = 0; j < 3; j++) for (let x = 0; x < 58; x++) r(g, x, 8 + j * 5 + sin(x * 0.14 + u * 2) * 2, 1, 1, '#c8d0ff'); g.globalAlpha = 1; for (let i = 0; i < 4; i++) { const q = (u * 0.3 + i * 0.25) % 1; note(g, q * 58 - 4, 6 + (i * 4) % 11 + sin(q * 58 * 0.14 + u * 2) * 2, ['#ffe070', '#8ae8f0', '#f0a0c0', '#b8f0a0'][i]); } } },
      bad: { d: 1.9, line: '顧曲摀住耳朵，說這一聲走調了。', snd: [[0.15, 'ex_bellcrack', 0.7]], at: [[0.15, (S) => { S.shake = 4; }]], p: (u) => ({ x: 18 + (u < 1.2 ? f(u, 14) : 0), m: 'wind', shut: 1, l: [2, 8], r: [9, 8] }), front(g, S, u) { for (let w = 0; w < 3; w++) { const R = ((u * 30 + w * 14) % 42); g.globalAlpha = 1 - R / 42; for (let i = 0; i < 30; i++) { const a = -PI + i / 29 * PI, k = R + 6 + (i % 2 ? 4 : 0); r(g, 62 + cos(a) * k, 52 + sin(a) * k * 0.9, 2, 2, '#e86a8a'); } g.globalAlpha = 1; } if (u > 0.5) { note(g, 50, 14, '#e86a8a'); r(g, 49, 20, 8, 1, '#ffffff'); r(g, 48, 13, 9, 1, '#e86a8a'); } } },
    },
    hongxiao: (() => {
      const rib = (g, u, fr) => { for (let i = 0; i < 110; i++) { const a = i * 0.12 + u * 4, fronts = sin(a) > 0; if (fronts !== fr) continue; const k = i / 110; r(g, 30 + cos(a) * (14 + k * 14), 62 - k * 48 + sin(a) * 4, 3, 3, i % 9 < 2 ? '#ff9aa4' : '#e8303f'); } };
      return {
        ok: { line: '紅綃甩開綵帶，轉了三圈。', snd: [[0.1, 'prop_cloth'], [0.6, 'prop_cloth', 0.7]], p: (u) => { const k = Math.floor(u * 5) % 4; return { y: 64, flip: k > 1, l: k % 2 ? [0, 8] : [2, 7], r: k % 2 ? [12, 8] : [11, 6], shut: k === 3 }; }, back: (g, S, u) => rib(g, u, false), front: (g, S, u) => rib(g, u, true) },
        bad: { d: 1.9, line: '紅綃轉得太快，被自己的綵帶捆了起來。', snd: [[0.05, 'prop_cloth'], [0.35, 'prop_cloth'], [0.9, 'in_slam', 0.5]], at: [[0.9, (S) => { S.shake = 2; }]], p: (u) => (u < 0.7 ? { flip: f(u, 9), l: [1, 9], r: [11, 9] } : { x: 20, l: [4, 12], r: [7, 12], spin: sin(u * 5) * 7, white: Math.floor(u * 2) % 3 !== 2 }), back: (g, S, u) => { if (u < 0.7) rib(g, u * 2, false); },
          front(g, S, u) { if (u < 0.7) return rib(g, u * 2, true); g.save(); g.translate(32, 49); g.rotate(sin(u * 5) * 7 * PI / 180); g.translate(-32, -49); for (let j = 0; j < 5; j++) { r(g, 22, 49 + j * 3.4, 20, 2, j % 2 ? '#e8303f' : '#ff6a74'); r(g, 22, 51 + j * 3.4, 20, 1, '#a81c28'); } r(g, 40, 44, 6, 4, '#e8303f'); r(g, 45, 47, 3, 6, '#ff6a74'); g.restore(); C.stars(g, 32, 24, u); return null; } },
      };
    })(),
    xiaoqi: {
      ok: { line: '陸小七把錘子、鉗子和炭塊拋成一圈。', p: (u) => ({ l: f(u, 4) ? [1, 9] : [2, 11], r: f(u, 4) ? [11, 11] : [11, 9] }), front(g, S, u) { for (let i = 0; i < 4; i++) { const k = (u * 0.75 + i / 4) % 1, a = PI + k * PI * 2, up = k < 0.7, q = up ? k / 0.7 : (k - 0.7) / 0.3, x = up ? 14 + q * 34 : 48 - q * 34, y = up ? 46 - sin(q * PI) * 38 : 48; if (i === 0) { lay(g, x, y, k * 720); continue; } if (i === 1) { r(g, x - 1, y - 5, 2, 11, '#7c7c86'); r(g, x + 2, y - 5, 2, 11, '#a0a0ac'); r(g, x - 1, y, 5, 2, '#5a5a62'); continue; } if (i === 2) { r(g, x - 3, y - 3, 7, 6, '#26222a'); r(g, x - 2, y - 2, 3, 2, '#5a5460'); r(g, x + 1, y, 2, 2, '#f06a1c'); continue; } BGX.disc(g, Math.round(x), Math.round(y), 3, '#d8a83a'); r(g, x - 1, y - 1, 2, 2, '#5a3a14'); void a; } } },
      bad: { d: 2.1, clean: 1, line: '陸小七說要變一件好的，變出了一隻鴿子。', snd: [[0.15, 'prop_cloth'], [0.75, 'ex_warp', 0.5], [0.95, 'st_leaves', 0.5]], at: [[0.75, (S) => F.smoke(S, 24, 62, 48, '#d8c8f0')]], hide: (u) => u > 0.2, half: () => 0,
        p: (u) => u < 0.7 ? { x: 24, m: 'act', l: [2, 9], r: [12, 7 + f(u, 7)] } : { x: 20, l: [0, 8], r: [12, 8] },
        front(g, S, u) { if (u < 0.75) { const y = 40 + sin(u * 20) * 1.5; r(g, 49, y, 27, 16, '#7a4ab0'); r(g, 49, y, 27, 2, '#a878e0'); for (let x = 52; x < 76; x += 7) r(g, x, y + 4, 2, 2, '#ffe070'); return; } const k = sg(u, 0.8, 2.1); C.bird(g, 54 - k * 18 + sin(u * 3) * 4, 42 - k * 26, -1, f(u, 8), '#ffffff'); for (let i = 0; i < 3; i++) r(g, 50 + i * 9, 40 + ((u * 9 + i * 7) % 24), 3, 1, '#ffffff'); if (u > 1.3) C.mark(g, 8, 14, '?'); } },
    },
    qiushui: {
      ok: { line: '秋水笑了一下，桶裡的魚也跳起來看。', snd: [[0.3, 'st_well', 0.5]], p: () => ({ x: 28, l: [5, 10], r: [8, 10], shut: 1 }), front(g, S, u) { r(g, 32, 48, 3, 2, '#f08a8a'); r(g, 44, 48, 3, 2, '#f08a8a'); const k = (u * 0.6) % 1.2; if (k < 1) { const y = pail.y - sin(k * PI) * 34; g.save(); g.beginPath(); g.rect(0, -4, 60, pail.y + 3); g.clip(); g.translate(pail.x, y); g.rotate(-1.1 + k * 2.4); C.fish(g, -11, -6, 1, 2); g.restore(); for (let i = 0; i < 4; i++) if (k < 0.3 || k > 0.85) r(g, pail.x - 7 + i * 5, pail.y - 3 - (i % 2) * 3, 1, 2, '#c8e8f4'); } } },
      bad: { d: 1.9, line: '秋水蹲在水桶邊，跟魚說對不起。', snd: [[0.75, 'st_well', 0.4]], p: (u) => (u < 0.35 ? { x: 24, flip: true, walk: 1 + f(u, 9) } : { x: 27, flip: true, sink: 7, l: [4, 12], r: [10, 12], shut: Math.floor(u * 2) % 3 === 0 }), front(g, S, u) { const k = sg(u, 0.7, 0.95) * 7 + (u > 0.95 ? sin(u * 3) : 0); if (k > 0) { g.save(); g.beginPath(); g.rect(0, 0, 40, pail.y + 1); g.clip(); r(g, 9, pail.y - k, 12, 12, '#6aa0c8'); r(g, 11, pail.y - k - 2, 8, 2, '#6aa0c8'); r(g, 11, pail.y - k + 3, 8, 6, '#f0f4f0'); r(g, 10, pail.y - k + 1, 2, 2, '#141820'); r(g, 18, pail.y - k + 1, 2, 2, '#141820'); g.restore(); } if (u > 1.05) C.mark(g, 10, 20, '…'); } },
    },
    laohuai: {
      ok: { line: '槐伯笑呵呵，掏出一籃桃子請大家吃。', p: (u) => ({ l: [2, 12], r: f(u, 1.4) ? [12, 8] : [11, 9], shut: 1, held: (cell, x, y) => { cell(x, y - 2, '#f49a8a', 3, 3); cell(x, y - 2, '#ffc8b0', 1, 1); cell(x + 1, y - 3, '#5aae48', 2, 1); } }), front(g) { r(g, 6, 58, 18, 9, '#b8843c'); r(g, 5, 57, 20, 2, '#d8a858'); for (let x = 7; x < 24; x += 4) r(g, x, 60, 1, 7, '#8a5c28'); for (const [x, y] of [[7, 52], [13, 50], [18, 53]]) { r(g, x, y, 6, 6, '#f49a8a'); r(g, x + 1, y - 1, 4, 1, '#f49a8a'); r(g, x + 1, y + 1, 2, 2, '#ffc8b0'); r(g, x + 3, y - 2, 3, 1, '#5aae48'); } } },
      bad: { d: 2, clean: 1, line: '槐伯往鐵砧上澆水，說多澆澆就長出來了。', snd: [[0.2, 'st_pour', 0.8], [1.2, 'st_leaf', 0.7]], at: [[0.3, (S) => F.smoke(S, 10, 62, 50, '#e8eef0')]], p: (u) => u < 1.15 ? { x: 24, l: [2, 12], r: [11, 9], held: (cell, x, y) => { cell(x, y - 1, '#7a9a5a', 4, 3); cell(x + 4, y, '#7a9a5a', 2, 1); cell(x + 6, y - 1, '#a8c080', 1, 3); cell(x + 1, y - 2, '#5a7a3a', 2, 1); } } : { x: 20, l: [2, 12], r: [11, 11], shut: 1 },
        front(g, S, u) { if (u > 0.2 && u < 1.15) for (let i = 0; i < 8; i++) r(g, 57 + (i * 5) % 9, 48 + (u * 40 + i * 5) % 10, 1, 3, '#c8e8f4'); const k = sg(u, 1.15, 1.5); if (k > 0) { r(g, 62, 48 - k * 8, 2, k * 8 + 1, '#5aae48'); if (k > 0.5) { r(g, 57, 39, 5, 3, '#7ac45e'); r(g, 64, 37, 5, 3, '#7ac45e'); } } if (u > 1.5) C.mark(g, 73, 28, '?'); } },
    },
    huiming: {
      ok: { line: '慧明禪師合掌，背後亮起一圈佛光。', snd: [[0.1, 'st_woodfish', 0.7]], p: () => ({ l: [6, 11], r: [8, 11], shut: 1 }), back(g, S, u) { const R = 19 + sin(u * 2); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2 + u * 0.2; for (let q = 0; q < 8; q++) { g.globalAlpha = 0.8 - q * 0.09; r(g, 30 + cos(a) * (R + 3 + q), 40 + sin(a) * (R + 3 + q), 2, 2, '#ffd860'); } } g.globalAlpha = 0.35; BGX.disc(g, 30, 40, Math.round(R), '#ffe890'); g.globalAlpha = 1; for (let i = 0; i < 60; i++) { const a = i / 60 * PI * 2; r(g, 30 + cos(a) * R, 40 + sin(a) * R, 2, 2, '#fff0a0'); } }, front(g, S, u) { for (const [x, d] of [[12, 0], [46, 0.5]]) { const y = 68; for (const s of [-2, -1, 0, 1, 2]) r(g, x + s * 3 - 1, y - 5 + Math.abs(s) * 1.5, 3, 5 - Math.abs(s), s % 2 ? '#f0a0c0' : '#ffd0e0'); if (f(u + d, 1.5)) C.star(g, x, y - 9, '#fff4c8', 1); } } },
      bad: { d: 1.9, line: '慧明禪師拿錘子當木槌，敲到了自己的光頭。', snd: [[0.4, 'st_woodfish', 0.7], [0.85, 'anvil', 0.9]], at: [[0.85, (S) => { S.shake = 3; F.spark(S, 14, 32, 28); }]], p: (u) => u < 0.78 ? { l: [6, 11], r: u > 0.35 && u < 0.5 ? [11, 10] : [11, 7], shut: 1, held: HM(u > 0.35 && u < 0.5 ? 10 : -90) } : u < 0.98 ? { y: 67, l: [6, 11], r: [11, 6], shut: 1, held: HM(-175) } : { m: 'wind', l: [6, 11], r: [8, 11], shut: 1 },
        front(g, S, u) { if (u > 0.85 && u < 1.4) { const k = (u - 0.85) / 0.55; ring(g, 31, 34, 6 + k * 24, '#ffe890'); ring(g, 31, 34, 2 + k * 14, '#ffffff'); } if (u > 1) { BGX.disc(g, 31, 34, 4, '#e88a7a'); r(g, 29, 31, 3, 2, '#ffd0c0'); C.stars(g, 31, 25, u); } } },
    },
    xueshou: {
      ok: { line: '血手廚魔仰天大笑，爐火全變成了血紅色。', snd: [[0.15, 'st_laugh', 0.6], [0.2, 'ex_fire', 0.4]], p: (u) => ({ y: 65 - f(u, 6), l: [0, 8], r: [12, 8], white: 1, mouth: f(u, 5) ? '#ff5a5a' : null }), back(g, S, u) { BGX.glow(g, 30, 46, 34, '#ff2030', 0.45 + 0.1 * sin(u * 5)); for (let i = 0; i < 8; i++) flame(g, 4 + i * 7.6, 68 - (i % 3) * 2, u + i * 0.3, '#c81428', '#ff8a70'); }, front: (g, S, u) => { for (let i = 0; i < 6; i++) { const q = (u * 0.6 + i / 6) % 1; r(g, 4 + i * 9 + sin(u * 3 + i) * 2, 62 - q * 56, 1, 1, '#ff6a5a'); } } },
      bad: { d: 1.9, line: '血手廚魔瞪了一眼，爐火嚇得縮了回去。', snd: [[0.35, 'ex_growl', 0.5], [0.6, 'in_huff', 0.6]], fire: (u) => 1.8 - sg(u, 0.45, 0.75) * 1.55, p: (u) => ({ x: 22, m: u > 0.4 ? 'act' : 'wind', l: [2, 12], r: [10, 12], white: 1 }), back: (g, S, u) => BGX.glow(g, 34, 46, 30, '#ff2030', 0.2 + 0.25 * sg(u, 0.2, 0.6)),
        front(g, S, u) { if (u > 0.4 && u < 0.8) for (const y of [46]) { g.globalAlpha = 0.8; r(g, 46, y, 42, 1, '#ff5a5a'); g.globalAlpha = 1; } if (u > 0.75) { const j = f(u, 14); r(g, 94 + j, 48, 7, 6, '#f06a1c'); r(g, 96 + j, 45, 3, 3, '#f06a1c'); r(g, 95 + j, 50, 1, 1, '#2a1510'); r(g, 99 + j, 50, 1, 1, '#2a1510'); r(g, 96 + j, 52, 3, 1, '#2a1510'); drop(g, 104, 46); } } },
    },
  };
})();
if (typeof window !== 'undefined') Object.assign(window, { SMITH229 });

// ===== [v233cg] 劇情 CG：演到最高的那一刻整張圖換進來，有人要走動以前再換回小人 =====
// 用途：作者 2026-12-28「把試播過的 33 段放進遊戲」。圖在 img/cg/，特效在 art-09.js 的 CGFX，背景在 art-09.js 的 v233place
//  ・哪一場放哪一張寫在 Cg233.T。at 是換上 CG 的那一句、to 是換回小人的那一句（不寫就停到整段演完，寫好幾個就看哪一句先到），都寫那一句裡一字不差的一小段
//    （不要包含 {她|他} 這種記號）；改台詞要連這裡一起改，tools/check.js 會檢查
//  ・wait：翻到那一句以後幾秒才換圖。who：圖上畫了這些人，都在客棧才放。cue：[哪一句, 給特效的記號]；late: 1 是換圖那一句的記號等圖換好才開始算
//  ・作者定的規則：每張圖至少停四句；CG 只放在最高的那一刻，開頭和收尾由小人演；CG 停在有人要走動的前一句
//  ・換回小人的那一句以前先把圖退乾淨才翻頁（Cg233.hold，由 ui-06 的 v140play 叫），走動才看得到
//  ・圖等演到那一場才載；讀不到圖就照舊用小人演。跳過劇情時不放；系統設了「減少動態效果」就只放圖，沒有特效
//  ・冬天的後院積了雪，槐伯、青苗、阿蓮那三張換成雪景（art-09 的 cold，圖檔接 -w）
//  ・旁人先藏起來的場面寫在演出表的 alone（ui-06 的 Play140.make）
const Cg233 = {
  T: {
    lian: { at: '我披著衣服出來看', to: '缺口太深了，磨不平', cue: [['現在換我磨了', 'dawn']] },
    qing: { at: '傳來練劍的吆喝聲', to: '木劍柄上的舊劍穗', cue: [['傳來練劍的吆喝聲', 'bird']] },
    mo: { at: '天快黑了，領粥的人都走光了' },
    miao: { at: '我聽清楚了', to: '那我要繼續長，長到比屋頂還高', cue: [['我聽清楚了', 'bell'], ['我是桃兒許的願', 'wish']] },
    shan: { at: '少年走到街尾', to: '鐵山吸了吸鼻子', cue: [['少年走到街尾', 'wave'], ['老周啊', 'wind']] },
    tie: { at: '她把劍橫過來', to: '這把劍掛大堂好不好', cue: [['她把劍橫過來', 'gleam'], ['就是這個', 'gleam']] },
    xuan: { at: '飯還是熱的', to: '端端正正擺在墳前，磕了三個頭' },
    jinling: { at: '站在路中間直喘氣', cue: [['一直站到日頭出來', 'sun']] },
    shenyan: { at: '抱在一起，哭出了聲' },
    ruyan: { at: '從前有個戲班子', to: '叫好聲差點把屋頂掀掉', cue: [['說到這裡，她停住了', 'hush'], ['她把醒木一拍', 'clap']] },
    aishan: { at: '迷路的時候唱這首歌', to: '艾山用沙海的孜然烤了桃溪的鮮魚', cue: [['我到家了', 'home']] },
    baizhi: { at: '眼淚鼻涕都顧不上擦', wait: 0.9, to: '另一張只寫了半張藥方' },
    moyu: { at: '安生又鞠了一個躬', cue: [['日頭照到雪地上了', 'sun']] },
    aniu: { at: '哭得比他吃飯的聲音還響', wait: 1.4 },
    jiu: { at: '我揉了揉眼睛', to: '人人都喊九娘', cue: [['偷看姑娘家的尾巴', 'seen'], ['你數數看', 'count'], ['最邊上空著一塊', 'ninth'], ['一片雲飄過來', 'away']] },
    laba: { at: '二十年的期限到了', to: ['兩邊的人都往後退了半步', '你往前站了一步', '你站在門檻上', '所有人都在等你開口'], cue: [['地窖裡的井水翻湧', 'quake'], ['地窖裡的井水忽漲忽落', 'quake'], ['一筆一筆地亮了起來', 'ward']] },
    sunpo: { who: SUNPO_TEA, at: '壺小，碗多', to: '剩下半塊就擱在', cue: [['敬那條街上的十七間茶館', 'toast'], ['也敬我家那口子', 'him']], late: 1 },
    hongxiao: { at: '兩幅紅袖甩上半空散開', wait: 0.7, to: '袖子慢慢飄下來', cue: [['兩幅紅袖甩上半空散開', 'catch'], ['娘，我跳完了', 'mother']], late: 1 },
    xiaoqi: { at: '七枚銅板疊成一座小塔', to: '往後這座台子', cue: [['七枚銅板疊成一座小塔', 'stack'], ['師父，徒弟出師了', 'done']], late: 1 },
    laohuai: { at: '槐伯守了它一夜', to: '你沖了一碗溫蜜水', cue: [['天就快亮了', 'dawn']], late: 1 },
    tiangu: { at: '甜姑轉過身去刷鍋', wait: 1.4, cue: [['七年了耶', 'sob']], late: 1 },
    huiming: { at: '手裡捧著一只缺了口的粗碗', to: '他把粗碗洗乾淨', cue: [['大的給', 'father']], late: 1 },
    xueshou: { at: '巷子裡早沒了人影', cue: [['再站一會兒', 'stay']], late: 1 },
    yan: { at: '茶香飄出後院的時候', wait: 1.9, to: '水溫高了半分', cue: [['就是這個味道', 'scent']], late: 1 },
    xiefu: { at: '擺了滿滿一整桌', to: '蛋餅又煎焦了', cue: [['它胸口的心核亮了一下', 'core']], late: 1 },
    lubu: { at: '在門口勒住韁繩', to: '他拔下頭上一根雉雞翎', cue: [['赤兔刨了刨地', 'paw'], ['吾選這一扇', 'choose']], late: 1 },
    haire: { at: '……阿螺。', wait: 0.9, to: '這個名字我記下了', cue: [['燈花爆了兩回', 'spark'], ['不算白等', 'names']], late: 1 },
    mohui: { at: '出門以前回頭看了', to: '鬢角翹起來一撮', cue: [['掌心的鏡痕亮了一下', 'palm'], ['銅鏡裡第一次映出', 'mirror'], ['銅鏡裡那個白衣人', 'mirror']], late: 1 },
    guqu: { at: '《暮歸》第九疊在客棧裡響起', wait: 1.2, to: '不知道是誰先點起了一盞燈', cue: [['他彈得很慢', 'fade'], ['沙啞的最高音落下', 'dusk']], late: 1 },
    qiushui: { at: '她把燈點亮，掛回船頭', wait: 1.6, to: '那年之後', cue: [['她把燈點亮，掛回船頭', 'light'], ['哥，網我早就補好了', 'river']], late: 1 },
    hailao: { at: '水鳥撲啦啦飛起一片', to: '豆苗嚇得不敢動', cue: [['水鳥撲啦啦飛起一片', 'birds'], ['一滴一滴掉在旁邊', 'tears']], late: 1 },
    yaoguang: { at: '水裡的倒影忽然變成了另一個少女', wait: 1.3, to: '倒影又變回瑤光自己', cue: [['試試你們的廚藝', 'ripple']], late: 1 },
    zhongwan: { at: '那口小鐘取下來，抱在懷裡', wait: 3.2, to: '她替第一級的那盞燈添了油', cue: [['它會應我', 'hum']], late: 1 },
  },
  cur: null, cv: null, g: null, raf: 0, last: 0,
  now: () => performance.now() / 1000,
  still: () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  text: (l) => (Array.isArray(l) && typeof l[1] === 'string' ? l[1] : ''),
  // 這一場放哪一張：{ k, a 換上的那一句, b 換回小人的那一句 }；沒有就回傳 null
  find(lines) {
    if (!Array.isArray(lines)) return null;
    const X = lines.map(Cg233.text);
    for (const k in Cg233.T) {
      const D = Cg233.T[k], a = X.findIndex((t) => t.includes(D.at)); if (a < 0) continue;
      const to = [].concat(D.to || []), b = X.findIndex((t, i) => i > a && to.some((w) => t.includes(w)));
      return { k, D, a, b: b < 0 ? lines.length : b };
    }
    return null;
  },
  // 對話開始（ui.js 的 UI.dialog 叫）：這一場有 CG 就先把圖載好
  open(d) {
    try {
      Cg233.off();
      if (Skip143.on || !document.getElementById('scene')) return;
      const m = Cg233.find(d.lines); if (!m || (m.D.who && !m.D.who.every((x) => Here202.in(x)))) return;
      const c = Cg233.cur = Object.assign(m, { d, at: -1, S: null, cue: {}, late: [], show: 0, goal: 0, inAt: 0, leaving: false });
      CGFX.load(c.k, G.gender === 'f', State.season() === 3).then((S) => { S.cue = c.cue; c.S = S; }).catch((e) => { Dbg.err(e, 'v233cg'); if (Cg233.cur === c) Cg233.off(); });
      if (!Cg233.raf) { Cg233.last = Cg233.now(); Cg233.raf = requestAnimationFrame(Cg233.tick); }
    } catch (e) { Dbg.err(e, 'v233cg'); Cg233.cur = null; }
  },
  // 每顯示一句叫一次（ui.js 的 UI.renderDialog）。同一句重畫不重算
  line(d) {
    const c = Cg233.cur; if (!c || c.d !== d || c.at === d.i) return;
    const t = Cg233.now(), i = c.at = d.i, x = Cg233.text(d.lines[i]);
    if (i === c.a) c.inAt = t + (c.D.wait ?? 0.25);
    if (i >= c.b) c.goal = c.inAt = 0;
    for (const [w, k] of c.D.cue || []) if (x.includes(w)) { if (c.D.late && i === c.a) c.late.push(k); else c.cue[k] = t; }
  },
  // 下一句要換回小人演，或整段說完了：先把圖退乾淨再翻頁。回傳 true 是現在還不能翻
  hold(d) {
    const c = Cg233.cur; if (!c || !d || c.d !== d || Skip143.on) return false;
    if (c.leaving) return true;
    if (d.i + 1 !== c.b || !(c.goal || c.inAt)) return false;
    c.goal = 0; c.inAt = 0; if (!c.show) return false;
    c.leaving = true;
    const box = document.querySelector('#dialog .dlg-box'); if (box) box.style.visibility = 'hidden';
    const t0 = Date.now(), go = () => {
      if (Cg233.cur !== c || UI.dlg !== d) return;
      if (c.show > 0 && Date.now() - t0 < 3000) return setTimeout(go, 40);
      setTimeout(() => { c.leaving = false; if (UI.dlg === d) UI.dialogNext(); }, 250);
    };
    go();
    return true;
  },
  off() {
    Cg233.cur = null;
    if (Cg233.cv) Cg233.cv.style.display = 'none';
    document.body.classList.remove('cg233on');
  },
  // 每一格：換進來、換出去，畫在遊戲畫面上面
  tick() {
    Cg233.raf = 0;
    const c = Cg233.cur; if (!c) return;
    if (Skip143.on || (UI.dlg !== c.d && !c.show)) return Cg233.off();
    Cg233.raf = requestAnimationFrame(Cg233.tick);
    const t = Cg233.now(), dt = Math.min(0.1, t - Cg233.last); Cg233.last = t;
    if (UI.dlg !== c.d) c.goal = c.inAt = 0;
    if (c.S && c.inAt && t >= c.inAt) { c.inAt = 0; c.goal = 1; c.cue.in = t; for (const k of c.late) c.cue[k] = t + 0.9; }
    if (c.show !== c.goal) {
      const v = Cg233.still() ? 1 : dt / (c.goal ? 1.3 : 0.8);
      c.show = c.goal ? Math.min(1, c.show + v) : Math.max(0, c.show - v);
      if (c.goal && c.show > 0.98) c.show = 1;
      if (!c.goal && c.show < 0.02) c.show = 0;
    }
    document.body.classList.toggle('cg233on', c.show > 0.5);
    if (!Cg233.cv) {
      const cv = Cg233.cv = document.createElement('canvas'); cv.width = 320; cv.height = 180; cv.id = 'cg233'; Cg233.g = cv.getContext('2d');
      document.getElementById('scene').after(cv);
    }
    const cv = Cg233.cv, sc = document.getElementById('scene');
    cv.style.display = c.show > 0 ? 'block' : 'none';
    if (!c.show || !c.S) return;
    Object.assign(cv.style, { left: sc.offsetLeft + 'px', top: sc.offsetTop + 'px', width: sc.offsetWidth + 'px', height: sc.offsetHeight + 'px' });
    CGFX.draw(c.S, Cg233.g, t, c.show, !Cg233.still());
  },
};
if (typeof window !== 'undefined') window.Cg233 = Cg233;
