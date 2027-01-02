# 雲來客棧：程式架構清單

改程式之前讀這份（不長）。每支檔案、每一段的用途不寫在這裡，寫在程式自己的註解裡，用 `node tools/where.js --files` 列出來。

**最快上手的五個指令**

```
node tools/where.js --files 關鍵字        # 哪支檔案、哪一段在做這件事（不給關鍵字就列全部）
node tools/where.js Explore.win --full   # 一個函式的完整程式：原本的函式加上每一層，照執行順序
node tools/where.js 遊戲裡看到的字         # 這句話寫在哪裡
node tools/check.js                      # 結構檢查：有沒有多開檔案、用舊寫法包函式、分層表對不上
node tools/verify.js --save 檔 / --compare 檔   # 只整理結構時，前後行為有沒有變
```

最後整理：2026-12-16（271 支程式併成 101 支、54 支樣式表併成 2 支；函式的包裝改成分層表；加了結構檢查）。2026-12-18 更新了數字，舊報告的清單在 `docs/索引.md`。

## 一、整體

- 純網頁遊戲，沒有建置步驟。`index.html` 照順序載入 `js/` 的 111 支程式和 `css/` 的 2 支樣式表（`style.css` 和 `extra.css`），網址後面都帶版本號（目前的版本用 `node tools/bump-version.js` 看）。2026-12-16 以前是 271 支程式、54 支樣式表，照領域合併過，行為沒有變（用 `tools/verify.js` 比對）。
- 程式之間共用全域變數，沒有模組系統。這一輪的存檔資料是全域的 `G`（state.js 的 `let G`，所以不是 `window.G`）。
- 畫面是一張 canvas（客棧、祕境、戰鬥）加上 HTML 介面（分頁、彈窗、對話框）。主迴圈是 main.js 的 `Game.loop`，由 requestAnimationFrame 推動。
- 音樂有 mp3 就播 mp3（bgm.js），沒有就用 WebAudio 合成（synth.js、v28score.js、v59bossmusic.js）。
- 感人、煽情、緊張的劇情從第一句就換曲子（js/audio-03.js 的 `StoryBgm`）。它用台詞裡的一小段（關鍵句）認出是哪一場，改到那幾句台詞時清單要一起改，`check.js` 會檢查。出門探索的時候一律不換。
- 劇情 CG（v233）：js/ui-07.js 的 `Cg233.T` 一段一列（戀人出遊 `out_夥伴` 和第一年七夕 `qx_夥伴` 的在 js/ui-08.js 最後面，v236），`at` 是換上圖的那一句、`to` 是收掉圖的那一句，跟 `StoryBgm` 一樣用台詞裡的一小段認，改到那幾句要一起改，`check.js` 會檢查；前面加 `^` 是「從這幾個字開始的那一句」。圖在 `img/cg/`（320×180，`-m`、`-f` 是主角的性別，`-w` 是冬天的雪景，`CGFX` 裡寫了 `CG.名字.cold` 的 17 組都有；寫 `sea: 1` 的四季各一張，`-s` 春、`-u` 夏、`-w` 冬，秋天用原本那張，現在有艾山、蘇嵐、海老大；少放一張 `check.js` 會報錯），特效在 js/art-09.js 的 `CGFX`（出遊、七夕、蘇嵐、海老大的在 art-10 的 `[v236cgfx]`，共用的零件從 `CGFX.parts` 拿），錄音在 `sound/`。圖蓋在 `#scene` 上面的 `#cg233`，要收掉時先退乾淨再翻到下一句；從標題畫面重看結局時，蓋在 story-03 的 `Scene30` 那張背景上面。
  - 一段可以放好幾張（v237，年底是主結局、評價、特殊結局各一張），`Cg233.all` 照台詞先後排好，前一張收掉才輪到下一張。`need` 是「這一段還要有這一句才算」，`who` 是「這幾位都在店裡才放」。結局那幾張收圖的句子共用 `ENDS237`。
  - 分圖層的只有「輪迴終結！」：`CG.end_fin.who` 寫每位夥伴從 `-who.png` 的哪一塊切、貼在哪裡，有這位夥伴才貼；畫廊重看就全部貼上。
  - 圖蓋著畫面的那一句，用 ui-06 的 `UNDER237(句子, 走位)` 先把底下的人擺到圖演完以後該站的地方。初次相遇、主線、支線、拾光的走位在 js/ui-08.js 的 `[v237play]`，年底的在 js/ui-06.js。
  - 標題畫面重看結局，沒有換背景的那幾段由 `Scene30.blank()` 墊一塊深色的底。加新的結局圖以後，一定要從標題畫面重看一次。
- 演出表（ui-06.js 的 `Play140`）的 `alone: true` 會把沒說話的人和樓上的客人先藏起來，演完再出現，`with` 是還要留著的人，`alone: /那一句/` 是演到那裡大家就回來。沒有寫在表裡的場面加進 `Play140.LONE`，告白自動算。夜探事件寫了 `acts: () => 台詞` 就整段用小人演，演完執行第一個選項。專屬支線的步驟寫 `all: [id…]` 表示那幾位也要在客棧裡才演。
- 存檔放在瀏覽器的 localStorage（見第五節），可以雲端同步（v54cloud.js）。v83 起拿掉了存檔匯出匯入，免得玩家改存檔文字裡的數值。
- 全部程式約 8.9 MB、12 萬 1 千行（2026-12-18）。

## 二、檔案怎麼分、新東西加在哪

- `js/` 有兩種檔案：
  - 一周目時期的主檔（data.js、state.js、sim.js、explore.js、ui.js、main.js 等）和少數獨立的補丁檔，第一行是 `// 用途：…`。
  - 合併檔 `battle-NN`（戰鬥）、`inn-NN`（營業）、`story-NN`（劇情）、`ui-NN`（介面）、`art-NN`（畫面）、`audio-NN`（聲音）、`sys-NN`（系統）。裡面一段一段，每段開頭是 `// ===== [段名] 用途 =====`，段名就是以前的檔名（v104guest 這種，vNN 是加進遊戲的版本）。
- `index.html` 照順序載入，後面的段落會改寫前面的函式。`js/layers.js` 最先載入，裡面除了分層表還有兩個小工具（2026-12-18）：
  - `Dbg.err(e, '段名')`：寫在 catch 裡。平常不做事，網址加 `?debug` 才記錄並印到主控台，`Dbg.list()` 看全部。原本五百多個空的 catch 都換成它了。
  - `Boot.onLoad(fn)`：載入完成後要做的事。照登記的先後跑，一步出錯不擋後面，`Boot.show()` 列出順序。原本一百多處 `window.addEventListener('load', …)` 都換成它了。
- **新功能**：加進所屬領域編號最大的那一包最後面，開一段新的 `// ===== [vNN名稱] 用途 =====`。那一包超過 600 KB 才開下一包（加在 index.html 最後面）。樣式加進 `css/extra.css`。
- **改既有的功能**：直接改原本那一段，不要再包一層。
- **真的要包別人的函式**：用分層表（第六節），不要寫 `X.f = function`。
- 這幾條由 `node tools/check.js` 檢查，`tools/bump-version.js` 改版本號之前會自動跑，沒過就不能發佈。
- 合併檔很大（最大約 720 KB，是 story-09，大多是閒聊資料），不要整支讀。先用 `where.js` 找到第幾行，只讀那一段。
- 只整理結構、不改功能時，做之前 `node tools/verify.js --save 檔名`，做完 `--compare`（再加 `--whole` 比一次）；改包裝寫法時加 `--sim-only`。

## 三、核心物件

| 物件 | 定義在 | 做什麼 |
|---|---|---|
| `G` | state.js | 這一輪的存檔資料：日期、金錢、夥伴、菜譜、劇情旗標（`G.dungeon.flags`）等 |
| `State` | state.js | 存讀檔、日期、每日推進 `advanceDay`、新遊戲 `newGame`、舊存檔轉換 `migrate` |
| `Game` | main.js | 主流程：標題、準備、營業、結算、夜晚、年底結局 `ending`、主迴圈 `loop` |
| `UI` | ui.js | HTML 介面：上方列 `renderTop`、夜晚 `renderNight`、對話框 `dialog`、彈窗 `modal`、提示 `toast`、按鈕 `act` |
| `Sim` | sim.js | 營業模擬：客人、夥計、出菜、結帳 |
| `Explore` | explore.js | 夜探與戰鬥：進出祕境、回合、出手 `memberDo`、命中 `hitEnemy`、勝負 `win`／`defeat` |
| `Story` | story.js | 主線支線資料、早晨劇情 `today`、打烊後的劇情 `tonight`（`STORY_DAYS` 寫 `eve: true` 的，進入夜晚前由 story-09 的 v155eve 演）、羈絆告白 `heartEvent` |
| `Saga` | v25saga.js | 四條主線、臘月初八、年底叔父的話（v52saga.js 改稿過） |
| `Cycle` | cycle.js | 周目：年底寫通關紀錄 `recordClear`、下一輪套用 `apply` |
| `Legends` | legends.js | 祕境傳聞、地圖、傳說夥伴的對話 `talk` |
| `Skills` | skills.js | 技能資料、戰法、自動出招 |
| `Duel`／`Arena` | duel.js／arena.js | 料理踢館、比武。v245：對手的分數看 `DUEL_POWER`（每月的基準 ref × 弱平強 k，再跟著廚房水準加一點），考題 `DUEL_EXAM`（`pickExam` 出題、`examOk` 判斷、`examKit` 解得開的道具），道具 `DUEL_KIT` 改口味的效果都在 `dishAs`。改數字要用 `docs/踢館勝率-2027-01-01/` 重量 |
| `Hide245`／`HIDE245`／`TALE245` | battle-12.js／story-12.js | 隱藏祕境八座（每輪兩座）：地圖、妖物、首領、開啟方法、等級在 `HIDE245`，說的話在 `TALE245`；存檔 `G.hide245`，打倒過的帶到下一輪。`main` 可以寫好幾位主角。故事只在主角都在客棧、專屬支線也都做完的時候才演：`Hide245.tied` 看現在齊了沒有，聽到傳聞那天齊了就記在 `st.tale`，之後一律問 `Hide245.story(id)`，台詞用 `Hide245.tale(id)` 拿（沒有故事的是 `TALE245` 蓋上 `plain`）；先聽到傳聞、後來才齊的由 `begin` 從頭接上；沒有任務卡的時候，下一步寫在傳聞後面（`note`）。沒看過故事就打倒的記在 `alone`，以後還抽得到。`ready`／`LATE`／`swap` 只剩鹽村在用（歸墟還沒開放就換成冬眠谷）。台詞的人名前面加 `!`（`'!moyu'`）是沒有同行也會在場說話，沒加的要同行才說。妖物用 `Mon245.add` 登記，圖在 art-10.js |
| `DISH245`／`First245`／`Talk245` | inn-06.js／story-03.js／story-12.js | 後來加的 22 道菜；第一輪六月、十月的踢館對手；常重複的幾種句子（記在 `G.said245`，先挑沒說過的）和 `Grief245` |
| `Endings` | endings.js | 結局判定與結局畫廊 |
| `Gender` | folk.js | 性別用字：`{男主角時|女主角時}`、`{P}` 主角名字、女主角時別人說的「你」改成「妳」、`{你}` 不改 |
| `Achv` | achieve.js | 成就 |
| `BGM`／`Sfx` | bgm.js／v25sfx.js | 音樂、音效 |
| `Cloud54` | v54cloud.js | 雲端存檔 |

## 四、兩個登記表

新功能要接按鈕或周目，請用登記表，不要再包一層。

### 按鈕：`UI.onAct`

所有按鈕都寫成 `data-act="名稱"`，按下去會呼叫 `UI.act(名稱, dataset, 元素)`。以前每加一個功能就包一層 UI.act，最多包到 38 層。現在改成登記：

```js
UI.onAct('myAct', function (a, ds, el, next) {
  if (條件) { /* 處理 */ return; }   // 自己處理完就 return
  return next();                      // 不是自己的，交給下一個
}, 'myfile.js');
```

- 第一個參數可以是字串、字串陣列、正規式，或 `null`（每個按鈕都經過，例如 synth.js 的按鈕音效）。
- 後登記的先跑，跟以前「後包的在外層」一樣。都沒處理的，最後交給 ui.js 原本的 switch（`UI.actBase`）。
- `next(a2, ds2, el2)` 可以換掉參數再往下傳。
- 想知道某個按鈕被誰處理，在主控台打 `UI.whoHandles('名稱')`。

現在不能按的按鈕，用 `UI.why(原因)` 取代 `disabled`：`<button data-act="x" ${UI.why(聊過了 ? '今晚已經聊過了' : '')}>`。樣子一樣是灰的，按下去會跳出原因；空字串就是可以按。會用到的地方要自己再判斷一次能不能做，不要只靠按鈕擋。

要花銀兩、石材、魄，或要有多少名聲的，用 `UI.lack({ money: 300, stone: 5 })`（v246，鍵名 `money`、`stone`、`rep`、`po`）。不夠的時候按下去說「還差多少」，頂端列那個數字也會晃；都夠就是空字串。一段寫好的字要避免數字和單位拆成兩行，用 `UI.nu(字)`（回傳已經跳脫過的 HTML）。

### 周目：`Cycle.onRecord`／`Cycle.onApply`

年底寫通關紀錄和下一輪開始套用，以前分別被 17 和 19 支檔案包。現在改成：

| 登記 | 什麼時候跑 | 用途 |
|---|---|---|
| `Cycle.onRecord(fn(r, ...args))` | 年底，基本紀錄算好之後，照登記順序 | 把要帶到下一輪的東西寫進 `r.carry` |
| `Cycle.onRecordArgs(fn(args))` | recordClear 一開始，後登記的先跑 | 改傳進來的參數（v52saga.js 用） |
| `Cycle.onApply(fn(rec, ...))` | 下一輪套用完基本的之後，照登記順序 | 從紀錄還原到 `G` |
| `Cycle.onApplyRec(fn(rec) → rec)` | apply 一開始，後登記的先跑 | 先改紀錄本身（tiers.js 篩道具、v39bal.js 帶錢減半） |

- 每一步各自 try/catch，一步出錯不會讓整份紀錄不見。
- 紀錄只在最後由 `Cycle.writeClear` 寫一次。空間不夠時會刪掉一些後悔寶物快照再試；最後還是失敗，會跳提示請玩家刪掉用不到的手動存檔。
- main.js 的 `ending()` 等通關紀錄寫好才刪主存檔。

## 五、存檔（localStorage）

| 鍵 | 內容 | 寫入的檔案 |
|---|---|---|
| `yunlai_inn_save_v1` | 主存檔，也是五格存檔的第一格（自動存檔） | state.js |
| `yunlai_inn_save_v1_bad` | 讀不出來的存檔備份 | state.js |
| `yunlai_inn_snaps_v1` | 後悔寶物用的快照 | cycle.js |
| `yunlai_inn_clear_v1` | 通關紀錄（下一輪繼承用） | cycle.js（`Cycle.writeClear`）、v42time.js |
| `yunlai_saga_v1` | 上一輪臘月初八的抉擇 | v25saga.js |
| `yunlai_inn_endings_v1` | 結局畫廊 | endings.js |
| `yunlai_inn_achv_v1` | 成就（換雲端存檔時兩邊合併） | achieve.js |
| `yunlai_inn_met_v1` | 見過的名字（遮名用） | honors.js |
| `yunlai_inn_final_v1` | 最終主線跨輪的紀錄 | v30final.js |
| `yunlai_slot2_v1`～`yunlai_slot5_v1` | 第二到第五格存檔 | v63slots.js |
| `yunlai_bossrec_v1`、`yunlai_replay66` | 頭目戰的隊伍與重播 | v66replay.js |
| `yunlai_set43`、`yunlai_play42`、`yunlai_bgm`、`yunlai_bgm_files` | 設定、遊戲時間、音樂 | v43ui.js、v42time.js、bgm.js |

**庫存有多少可以用（v228）**：玩家可以指定食材留幾份給晚上（`G.keep228`）。白天要用食材的地方問 `State.free(食材)` 或 `State.canMake`／`servings`，不要直接讀 `G.stock`，不然會把要留的也賣掉。打烊後 `free` 就是全部庫存。

新增存檔欄位時，舊存檔讀進來要補預設值（`State.migrate` 或讀檔時判斷）。要跟著雲端存檔走的鍵，記得加進 v54cloud.js 和 v63slots.js 的清單。

**換頁和擋寫入（v208）**：遊戲中要重新整理或換網址，一律用 `State.leave(go, {text, back, stay})`，不要直接寫 `location.reload()`。存檔已經換成別份、還沒換頁的那段時間要擋住舊進度，用 `State.freeze()`，不要自己改 `Storage.prototype.setItem`。手機網路不穩時換頁會失敗、舊的頁面留在原地，以前擋住寫入的東西沒有還原，之後每次存檔都不見，畫面還說存好了。寫完存檔要用 `State.kept(鍵, 內容)` 讀回來比對，才能跟玩家說存好了。測試在 `docs/雲端存檔測試-工具-2026-12-24/` 的 t7、t8。

**存檔留兩份（v210，state.js 的 `Store210`）**：iPhone 的瀏覽器會先收下 localStorage 的內容，過幾毫秒又整個退回舊的，也不報錯。所以 `yunlai_` 開頭的鍵和 `inncloud54` 每次寫入都會再寫一份到 IndexedDB（`inn_store210`），開遊戲時兩邊比對，用比較新的補另一邊。其他程式照常用 `localStorage.getItem／setItem／removeItem`，不用改寫法，只要記得：
- 要列出有哪些鍵用 `Store210.keys()`，不要自己數 `localStorage.length`（被退回時會少）。
- 要確定真的有留住用 `await Store210.sure(鍵)`：兩邊至少一邊有收到才是 true。
- 開遊戲就要用到存檔的事，等 `Store210.ready`。
- 掉了也沒關係的設定放進 `Store210.SKIP`。不要反覆寫一大塊沒用到的資料（像試寫空間）。

## 六、包很多層的函式

### 包裝已經改成分層表（2026-12-16）

被包過的函式現在每一層都用 `Layers.add` 登記，順序寫在 `js/layers.js` 最上面的 `LAYER_ORDER`，由外到內。2026-12-16 時一共 94 個物件、480 個函式、1176 層，2026-12-18 是 476 個函式（`Explore` 95 個函式 402 層、`UI` 45 個 119 層、`State` 32 個 105 層，其餘是 `Bestiary`、`Game`、`Sim`、`Duel`、`Final`、`MateQuest`、`Story` 等）。每一層的程式還是放在原本那一段裡，沒有搬動，行為跟以前完全一樣（用 `tools/verify.js` 比對過）。

- 看某個函式有哪幾層、各在哪裡：`node tools/where.js UI.renderNight`。遊戲的主控台也可以用 `Layers.show('UI.renderNight')`。
- 加一層：先把名字（通常是段落名稱）寫進 `LAYER_ORDER` 裡想要的位置，再寫
  ```js
  const w0 = Layers.below('Explore.win', 'v120xxx', Explore);
  Layers.add('Explore.win', 'v120xxx', function () { ...; return w0.apply(this, arguments); }, Explore);
  ```
  位置由表決定，不用再靠「load 之後等幾百毫秒才包」來搶外層。
- 改某一層：直接改那一層的程式。想拿掉某一層，把 `Layers.add` 那段刪掉，表裡的名字也刪掉。
- 一次包好幾個函式的地方（迴圈，或 v66replay、v42fall、heaven、v30final、chronicle 這些共用的小工具）用 `Layers.wrap(物件, '物件名', 函式名, '段名/用途', (下面那層) => 新的一層)`；小工具不知道物件名字時用 `Layers.wrapAny`。表裡沒有的函式，這兩個會照舊寫法直接包上去。
- 檢查：`node tools/verify.js --layers`（或主控台的 `Layers.check()`）會看表和實際登記的先後有沒有對上，並列出還被舊寫法切開的函式。
- **沒有進分層表、還是舊寫法的**：
  - 資料表型的物件：`MON_DRAW`、`FLOOR_ART`、`BGX`、`ICON_T`、`VFX`、`BOSS_LOOT`（每隻怪、每個場景各一個畫法，不算模組）。
  - 招式特效都由 `Explore.drawFx` 畫，畫完由 `Explore.fxEdge` 照形狀補描邊、白芯、命中震動和碎光。沒有登記在 `Explore.fxImp` 的招，命中時間登記在 `Explore.fxHit`（只給加強用）。
  - 畫特效的時候，平滑的線條（`stroke`、`fill`）和轉了角度的方塊會由 art-09 的 `Hard201` 自動改成一格一格，照平常的寫法畫就好。頭目招式裡看得出是什麼的東西（重錘、岩石、火鳳、屍霧）放在 `Ult201`。一格要畫很多小塊的，先用 `Pic201` 存成小圖再貼：特效每一格會畫兩次（畫面和描邊各一次），逐點畫會很慢。
  - 特效裡的錯誤會被接住、記到 `Dbg`，畫面上只是少了那個東西。改完特效要把 `Dbg.on` 設成 true 再看 `Dbg.list()`，平常它不記錄。
  - `Explore.emit`（v25sfx 給它裝了自己的 setter）。
  - 一開始就整個換掉、不呼叫舊函式的那一層（它就是分層最裡面的「原本的函式」）。
  - 暫時換掉再還原的寫法（try/finally 那種）本來就不是包裝。
  - v66replay 的 `visObj`（load 之後把 `BGM`、`Sfx`、`Mfx39`、`Pose39` 等整個物件的函式都包一層，用來切換亂數），在最外面。
  - 2026-12-18 把原本被舊寫法切開的 6 個函式都搬進表裡了。2026-12-24 又搬了兩個：`UI.dialog`（擊倒字幕 v79finish）、`UI.renderTop`（音樂鈕 bgm，只有真的瀏覽器才會包，`verify.js` 看不到）。現在 `verify.js --layers` 應該回答「沒有」，有列出名字就是又有人用舊寫法包了。
  - 整個換掉、不往下叫的層底下如果還有別的層，那些層都不會跑。2026-12-24 把這種情形清掉了（`State.research` 的手札、`Armor.icon` 的提示、`MonArt.sprite` 的舊光暈）。同一天也刪了一百多個「後面的檔案已經整個換掉、原本那一版還留著」的函式和圖。現在 `MonArt.sprite`、`Explore.enemySprite` 的 `v43mon` 就是最裡面的那一版。以後要整個換掉一個函式，直接改原本那一段，不要在後面另外寫一版。

### 改的時候容易出錯的地方

- **戰鬥**：v188 起敵人出手先挑好目標，再用 `Explore.hurtOf` 算減傷（防禦在 `Explore.defCut`，挨打的人記在 `Explore.aim`）。怪物造成的傷害一律乘 martial.js 的 `MON_DMG`（2026-12-22 起 0.9，比武不算）：`hurtOf` 裡面已經乘了，不經過它的扣血（反彈、灼燒、中毒、全隊掉血）自己包 `Explore.foeDmg(數字)`，新的頭目特性也一樣；但是 `mitigate` 還是在判定閃避之前就跑了，被閃掉的攻擊也會先扣到減傷類效果（v69fourth 的木甲傀儡已經另外補回）。`Explore.win` 裡有好幾層用 setTimeout 排先後，加新的勝利處理要注意跟對話、戰利品頁的順序。全域的 `autoPlan` 被 7 支檔案重新指定。頭目倍率分散在 6 支檔案，妖物等級也在 6 支以上的檔案改寫。一般妖物的生命、攻擊倍率有三層：v25balance 的 `BAL.mob`（改 `EX_NORMAL`，比武也會用到）、v56mob（Lv50 以上照等級加）、v84mob（一周目照等級加，二周目加三成五），後兩層都只在祕境裡、不碰頭目和比武。精英戰都乘 `EX_ELITE`。有異種的妖物（v86elite 的 `ELITE86.N`、`ELITE86.OWN`，每個祕境兩三種）以精英身分出手時標成異種（`opts.el86`、`battle.el86`）；其中隨機遇到和寶箱跳出來的（沒有 `opts.after`）另外再乘 `ELITE86.MUL`，劇情精英戰不乘。名字由 `Explore.foeName` 決定（v86 起名字前面不再加 ★）。v99hp 在 passiveAuras 最外面（load 後 700ms 才包）照「那一帶頭目的生命」再縮一次：帶頭的一般妖物最多頭目的一半、異種和精英最多四分之三，生命被縮的攻擊稍微加回來。那一帶的頭目生命和縮放寫死在 `HP99.Z`，由 `docs/怪物生命-工具/measure.js --table` 產生（最後一次是 2026-12-16）。**之後改等級或倍率都不要再換這張表**：2026-12-21 起的倍率（`ENC117`、`BOSS117`）都是疊在現在這張表上面量出來的，重跑出來的頭目生命大約是兩倍，換上去妖物會變得很難打。改完等級就用全戰鬥模擬器量勝率，再調 `ENC117`。
- **戰鬥結算的回復和承受**（v247）：補血記在真的補到的地方，`HP42.healOne`、`healSplit`、`revive` 都會呼叫 `Fall42.healed`。挨打看隊員頭上跳出來的負數字（`Explore.float`，藍色 `#80b0ff` 是真氣，不算）。全隊一起掉血、不跳數字的招式用 `HP42.drain(r, n)` 扣，不要直接寫 `r.pool = …`，不然結算頁記不到。
- **戰鬥的數值和節奏（2026-12-23 全部重新平衡，報告在 `docs/戰鬥全面重新平衡-2026-12-23.md`）**：祕境裡隨機遇到的一般妖物、異種看 battle-11 的 `ENC117`（`MOB`、`EL` 每格是 `[生命, 攻擊]`；`GRP` 照隊伍人數和對手隻數再乘、`ADD` 是同夥；碎裂迴廊每一場都是隨機異種，強度看 `FIN`，掉落乘 `FINAL_AREA.dropK`、經過 `Explore.dropK`），頭目看 `BOSS117.K`／`A`／`FIN3`，隊伍等級比頭目、異種、比武對手高時另外乘 `OVER117`，比怪物低時看 battle-02 的 `BAL.gap`（低三級以內不罰）。比的是怪物自己的等級，不是建議等級，算法在 battle-03 的 `Balance.tune`。比武對手的等級是 `Duel31.foeLv`（客棧前三名平均 +2），比武當天開場存進 `G.duelLv31[月]`，舊存檔沒有就照當下算；倍率在 battle-02 的 `ARENA_TUNE`。一下最多打掉幾成生命在 martial.js 的 `HIT_MAX`（`Explore.hitMax`），打人被彈回來的傷害一律用 `Explore.backDmg`。異種受傷後出手變快是 `EL_TWIN`，打倒一隻再追擊是 `EX_CHASE`（`Explore.chase`），打贏補血是 `EX_BREATH`，都在 explore.js 最後面。普通攻擊的力道用 `Explore.hitAtk`（武力、術法取高的）。動作快慢在 battle-01 的 `BATTLE_PACE`、`TEMPO`、`Explore.tempo`；快倒下時的心跳和紅邊是 `Explore.heart`。
- **等級（2026-12-23 等級上限拉高）**：上限是 state.js 的 `MAX_LVS`（一周目 100、二周目 140、三周目 180；四周目起，以前某一輪打倒過司歲是 200，沒有的話照舊 180）。「現在算第幾階」一律問 `State.tier()`（1～4），不要自己用 `G.cycle` 判斷；每一輪一格的數值表（`BOSS117.K`／`A`、`ENC117`、`OVER117`、`ARENA_LV`、`ARENA_TUNE`）第 4 格沒寫就照第 3 格（`BOSS117.at`），升級要的經驗是 `LV_EXP`。每一輪每一層的建議等級、妖物和頭目的等級只看 battle-11 的 `LV193`（`FLOOR`、`BOSS`，200 級那一階看 `FLOOR` 的第 4 格，沒寫的由 `up4` 把三周目的等級往上推），樓層的 `lv`、頭目的 `L` 都是 getter，會跟著周目變；前面各段在載入時寫的等級只剩下「同一層誰高誰低」有用。異種的等級是 battle-10 的 `Elite100.base`。新祕境、新樓層要在 `LV193.FLOOR` 補一列，新頭目補在 `LV193.BOSS`。戰鬥能力的等級曲線、經營能力每一輪的上限是 battle-01 的 `STAT_RULE.topLv`、`STAT_RULE.biz`。舊存檔、舊通關紀錄的等級由 `LV193.fixG`、`LV193.fixRec` 換算一次（記號 `lv193`）。
- **暫時換掉全域函式**：v43ui 換 `UI.confirm`、v39ui 和 v39dish 換 `UI.modal`、v52saga 換 `UI.dialog` 和 `Chronicle.evaluate`、v28cycle 換 `UI.dialog`、v38herb 換食材資料。這種寫法一定要用 try/finally 換回來。
- **載入時直接改資料**：Heaven.sync、Dish39.syncDeep、v39dish、v89deep（`DEEP89.sync`，三周目在深層和頭目地盤中間再插一層）會改寫 `DUNGEONS`，所以三周目深層以後的樓層編號跟一二周目不一樣；v103tomb 也會在 `Heaven.sync` 之後往樓層的 `enemies` 補帶鑰匙的異種；v31duel 把踢館對手改成 getter。另外 v103tomb 把 `ENEMIES.skeleton`、`ENEMIES.ghoul` 改成列舉不到（`Object.keys(ENEMIES)` 看不到，直接用 id 拿還拿得到）。查資料時看到的不一定是 dungeon.js 裡寫的。
- **頭目登場**：v87entry 在 `Explore.startBattle` 執行的那段時間把 `Explore.later` 換掉，攔下第一回合，等登場播完（或點畫面跳過）才放出去；頭目第一句台詞（`Explore.mon` 的 start／enc）也先收著。頭目還沒現身時，畫面那一層暫時把 `r.battle` 換成只有頭目一隻的遇敵狀態（`fake87`），所以 draw 裡的程式在那段時間看到的是遇敵，不是戰鬥。v66 錄頭目戰時，開打那一刻的亂數是種子亂數，所以 `Entry87.begin` 不能呼叫 `Math.random`。新的頭目要登場動作，在 `ENTRY87.T` 加一筆，沒寫的會用 `_default`。
- **頭目戰重播的亂數**：v66 只有在戰鬥邏輯裡（`RP66.lg > 0`）而且不在畫面函式裡（`RP66.vis === 0`）時，`Math.random` 才換成種子亂數。`windup`、`impact`、`render`、`cast`、`float`、`burst`、`passiveAuras`、`mon`、`emit` 這些都被當成畫面，裡面的亂數不會錄下來。掛在這些函式底下、會影響戰鬥結果的擲骰，要把 `RP66.vis` 暫時歸零（v69fourth 的獸夾就是這樣，2026-12-13 修好），不然重看時結果會和實際打的不一樣。重播時（`RP66.real` 有值）存檔被擋住，`Achv.check`／`Achv.give` 也不跑，不然記不下來的成就會一直重跳。`Chest42.notify`（「怪物圖鑑裡有寶箱可以打開了」）也不跑：重播的存檔是錄的那一刻，打倒小兵時圖鑑數量會再跨過一次門檻。
- **夥伴和主角的造型（2026-12-27）**：外觀帶 `spec` 的人整張照概念圖畫在 art-04 的 `CHAR_ROWS`（12×18 個字母，每人一格），顏色在 art-01 的 `LOOKS_CG`，改造型改這兩張表。走路、戰鬥、日常動作、坐下、頭像都從同一個 `buildCharGrid` 出來，會一起換。眼睛（第 7、8 列）和手（第 12 列）的位置不能動，表情和拿東西會用到。`LOOKS30` 只剩髮型，房裡摘帽子、頭髮飄動會用到。背影是 inn-04 的 `backGrid` 從正面算出來的，背後另外有東西的人寫在那一格的 `back`。
- **畫面**：v62bar 靠比對 fillRect 的顏色找血條；v62aura 會暫時換掉 `PX.cache` 的方法；MonArt.sprite 有 5 層包裝又會切換 `MON_FORM`。v85stance 在戰鬥中沒有出招的人身上回傳假的動作 `s85`（備戰站姿），包了 `Pose39.state/body/ops/paint`；原本的動作（出招、受傷、倒地）一律優先，改 v39pose、v43char 的姿勢要一起看。canvas 的 save／restore 一定要成對，中間出錯也要 restore（用 try/finally）。
- **無頭模擬和瀏覽器不一樣的地方**：無頭時（`Explore.headless`）整場戰鬥在 `startBattle` 裡就同步打完，包在 startBattle 外面、回傳之後才做的事都晚了一步。v55boss 回傳之後才設 `b.s55`，所以無頭模擬的頭目從來不召喚小兵（2026-12-13 頭目最低等級測試發現，那份工具在第一回合前自己打開；之前的無頭頭目報告都沒有召喚）。v42fall 的戰鬥統計 `st42` 也一樣，無頭時是空的。另外 explore.js 的 `hitAdd` 在非無頭時會為飄字位置多取一次亂數；v42chest 在無頭時第一次打倒新的妖物種類會自動打開圖鑑寶箱（多擲古玩的亂數），瀏覽器不會。v66 用無頭錄的頭目戰要在瀏覽器重播得一模一樣，這兩處都要照瀏覽器的做法。
- **裝潢等級**（v159）：`G.decor` 裡的盆景、紅燈籠、表演台存的是第幾級（數字），舊存檔是 `true`（當成最高級）。讀等級和效果用 data.js 的 `DecorLv.lvOf`／`cur`／`perf`，不要直接拿 `G.decor.x` 當真假或數字用。表演台在幾樓存在 `G.stageFloor`。升級的條件（v222）寫在 `up` 那一級的 `lv`（客棧幾級）和 `rep`（名聲），能不能買一律問 `DecorLv.lack(id)`（空的就是可以）。最多排幾個人表演看 stage.js 的 `SHOW.crew`。
- **經營能力**（v192）：五項上限看 `BIZ_CAP`（battle-01），跟戰鬥六項的總和分開。要加經營能力用 `BizGrow.add`（越接近上限長越慢）或 `Caps.gainAttr`（照數字全給），不要自己寫 `c.attr[k] +=`。到頂後的心得加在 `c.capUp`，跟魄突破同一個欄位。
- **首領的小兵、定身、蝕歲龍（2026-12-23）**：頭目戰小兵的一下照頭目自己的普通攻擊算（explore.js 的 `EX_MINION.share`，最多 `EX_MINION.top` 五分之一，小兵下的毒也一樣），不看小兵的等級和攻擊。被定住以後兩回合定不住的規則，頭目和異種共用 `Explore.stunWary`、`Explore.stunImmune`。蝕歲龍「吞歲」的數字全在 battle-08 的 `DEVOUR53`：隊伍越佔上風，牠每隔一回合咬得越大口，用來壓住強隊；調牠的難度先改這裡，再改 `BOSS117`。
- **某位夥伴對某隻首領太強或太弱（2026-12-23）**：先看抗性，不要先改招式。頭目的抗性在 battle-08 的 `EL56.RES`，`BAL65.weak` 載入時會蓋上去；二、三周目換打法的那幾隻另外寫在 battle-10 的 `VAR97.T[頭目][].res`，優先權最高。戰鬥畫面的「弱／抗」照這些數字自動寫（超過 100 是弱）。甲殼、銅甲的厚度在 `BOSS117.SHELL`。改完用 `docs/全戰鬥模擬器-2026-12-17/首領逐隊-2026-12-23/` 的 `tune.js` 重找生命和攻擊，再用 `each2.js` 逐位夥伴量，三種戰法（猛攻、均衡、破招）都要量。
- **戰鬥能力**（v165，2026-12-20 作者定的新能力規則）：六項＝等級那一段（`Caps.lvPart`，Lv180 是最大值減 100、Lv1 是它的三成，181～200 級照同樣的幅度繼續長）＋實戰（`c.cbW`，一項最多 100）＋魄（`c.capUp`，一項最多 100）。`c.cb` 只是 `State.cb` 每次重算的結果，直接改它會被蓋掉；要加實戰用 `Martial.add`，要加魄改 `c.capUp`。個人最大值在 battle-01 的 `Caps.build`（`STAT_RULE`、少掌櫃的 `STAT_FIX`），每一輪的上限在 battle-02 v26core 的 `Caps.of`（照那一輪的滿級，經營能力看 `STAT_RULE.biz`）。`COMPANIONS[id].cb` 不再用，加入時的戰鬥能力只看等級。
- **存檔**：「擋住 yunlai_ 寫入再重新整理」這段邏輯有兩份（v54cloud、v63slots），改一份要看另一份。
- **前幾輪演過的劇情自動跳過**（v197，ui-06 的 `Seen197`）：播劇情時把台詞包一層 `Seen197.s(台詞, 編號)` 才會記、才會跳；`STORY_DAYS` 的自動包，主線的編號要符合 `Seen197.MAIN` 才會每輪都演。記的是每句話的短碼，存在 `G.journal.seen197`，用 `Cycle.onRecord`／`onApply` 帶到下一輪。跳過時每一句照樣跑完，獎勵寫在台詞的函式、`now`、`after` 裡都會給。節日每輪換一種由 story-11 的 `Fest197.pick` 決定（測試時設 `Fest197.force`），場景裡多出來的東西用 `Fest197.fx` 開關、地上的道具用 `p:名稱`（art-08 的 `Village141.prop197`），只響一次的聲音用 `Amb180.cueOne`。演出表 `Play140.S` 裡寫 `first: true` 的，先比對開頭幾句再看編號。
- **玩家按的「跳過劇情」**（v247，ui-07 的 `Skip143`）：換了一天就停（`Game.sleep` 叫 `Skip143.halt`），年底的結局也會停在第一句。新的大場面要讓玩家從第一句看起，把那一天的劇情日 id 加進 `Skip143.BIG`。
- **任務的對話紀錄**（story-06 的 `Talk42`）：對話播完任務進度有變，就自動記進那條任務。進度不會變的早上、打烊後劇情（例如有人來拜託一件事），靠 `Talk42.DAYS` 用劇情日 id 的開頭對到任務，新的劇情日 id 要照同樣的開頭取，不然就加一行。任務加步驟時，`MAIN_VEIL`（honors.js）或 `SIDE_VEIL`（veil.js）也要加一句提示；下一步由劇情裡的人自己來說的，步驟寫 `told: true`，不另外演提示。
- **劇情的走位**（v140 起，v198 全部重排過）：引擎是 art-07 的 `Stage140`（動作有哪些看 `ACT` 上面的註解），哪一段劇情誰站在哪、做什麼，寫在 `Play140.S` 的表：舊的在 ui-06（`PLAY140`、`PLAY197`、`PLAY198`），後話和七夕夜在 ui-07，戀人出遊在 ui-08。後載入的先比對。走位靠台詞的一小段文字對上，所以**改台詞要連走位的關鍵句一起改**，改完跑 `node "docs/劇情精查-工具-2026-12-24/deadcue.js" .`，會列出對不到任何台詞的關鍵句。台詞會在別處被換掉的（`Order35`、`alt`、`splice`），每一種說法都要對得到。同一個資料夾的 `pa.js` 可以用無頭 Edge 把劇情整段播完，記下「說話的人不在畫面上」「兩個人疊在一起」「等太久」。沒有戲份的夥計站到演戲的人要站的地方時會自己讓開（`yieldTo`），還是避不開就由後來的人挪一點（`unstack`，兩個合起來是 `landing`）。寫 `['near', 誰, …]` 不避開那個人；動作加 `{ pass: true }` 就完全照寫好的位置走（揹著人、繞圈用）。夜裡來訪、說完話的人用 `spent` 判斷，不會再走回來。少掌櫃今天在二樓待命時，大堂的劇情一開始會先讓他走下樓（`Play140.toHall`，v231），所以演出表寫 `['near', 'player', …]` 不用自己判斷他在幾樓。早上連著演好幾段時（`UI.chain`），少掌櫃站在原地等下一段，被他佔了位置的人也先不回去（`hold157`、`heldAt`，v232）。繞路、重疊、進出兩次用同一個工具夾裡的 `走位檢查/` 查（v216）。平常只在客棧裡演；夜探途中要演一場時，先 `Stage140.reset(); Stage140.out = true` 再開對話，演完會自己關掉、回到夜探畫面（v218，例子在 story-02 的 `MQTask.trip`）。
- **出遊和場景記號**（v236）：年底的長對話裡，story-03 的 `['scene', 樓層, 夥伴, 後面有幾句]` 由 ui-06 的 `Play140.trip` 切成三段（大堂、出遊、回到大堂），各自轉場，情歌用 `keepBgm` 接著放。場景在 art-10 的 `[v236outbg]`，代號是 `out_夥伴`。演出表可以寫 `open`（一亮起來就站好、坐好、面向哪邊）和 `flag`（一亮起來就要有的記號）；走位裡用 `Stage140.mark('記號')` 開、`unmark` 關，背景用 `Stage140.since('記號')` 看過了幾秒，換場景會清掉。新動作有 `leap`（跳到哪裡）、`spin`（翻跟斗）、`scoot`（坐著挪一點）。
- **支線的下一步提示**（v216，story-09 的 `Hint100`）：會讓支線往前走的地方，演之前先 `const held = Hint100.snap()`，演完呼叫 `Hint100.now(held, 接著做的事)`，有新的一步就當場提示，不等早上。提示的台詞在 v100hint.js、v108join.js，早晚說法不同的加一份 `eve`。
- **當晚就拿到任務道具**（v216）：在 `Story.FIND` 加一行（東西的旗標：這條支線開始找了沒），下一步的 `cond` 加上 `Story.rested('旗標')`，就會多隔一天。事件裡用 `x.flag` 設旗標會自動記，別的寫法要自己呼叫 `Story.found('旗標')`。
- **支線要找的人、東西**（v215）：事件（`EX_EVENTS`）寫 `hunt: true`，在遇得到的樓層累積搜索 12 次（`HUNT_MAX`）以內一定出現，計算在 `Explore.huntDue`，次數存在 `G.dungeon.hunt`。會花掉一次探索、又不經過原本 `Explore.explore` 的地方（頭目地盤 v39dish、奇袋商 v110bag），要自己呼叫 `Explore.huntDue(f, true)`。這類事件不要加「隔天才找得到」的條件（作者 2026-12-27）。
- **可以跳過的任務步驟**（v220）：`QUESTS` 的步驟寫 `free: true`，沒做也不擋後面的步驟，任務卡直接列出它的提示，`Hint100` 不會為它演提示劇情。
- **左下角「今天可以做的事」**（v246，ui-08 的 `Today246`，只有電腦版）：新的主線、支線有要出門的步驟，到 `Today246.GO` 補一筆「第幾步: 祕境:第幾層」，派人採集寫 `gather:地點`。沒補不會出錯，只是早上不會列。夥伴的專屬任務、共同支線、隱藏祕境、沙漏之心會自己算。
- **頭目出選項之前的對話**（v220）：頭目事件寫 `pre: (x) => 台詞`（不演就回傳 null），`Dish39.summon` 先讓頭目站上畫面（`Explore.run.showFoe`）、演完才出選項。說話的人寫 `{ name, mon: 怪物編號 }` 就用怪物的圖當頭像。無頭測試不演。
- **最終主線的三位砂衛要用菜召喚**（v240）：`Final.hiding()` 是現在要找的那一位（`FINAL_HIDDEN` 的一筆，線索聽過、鑰匙還沒拿到）。怪事寫在 inn-06 的 `OMEN240`（`main: true`，不寫 `area`，外出頁才不會洩漏是哪一座祕境），愛吃的菜在 `BOSS_DISH39`，走進那一層看到的樣子在 `SAND39`。牠們不是那一層的地盤頭目，`Dish39.lairBoss()` 不認得，要用 `Dish39.sand()`、`Dish39.callable()`。幾天沒聽到消息，由 ui-02 的 `DISH_TALK39.SAND` 在早上說。
- **背景跟著季節換**（v235）：畫法多收一個季節（0 春、1 夏、2 秋、3 冬）。露天的祕境樓層是 `FLOOR_ART[代號](g, 亂數, 季節)`，要換季的先登記在 `Explore.SEASONAL`；村莊和劇情場景是 `Village141.paint(代號, 名字, 畫法(g, 亂數, 白天, { season, snow }))`。畫好的圖存在 `Explore.bg`、`Village141` 自己的快取，換季會重畫。拿背景一律用 `Explore.bgFor(代號, dry)` 或 `Village141.bg(代號)`，自己另外存一份的要把季節算進去（`Warp49.thumb`、art-08 的遠景、art-09 的鎮脈釘都是）。劇情場景要固定季節和天氣的，在 `Stage140.MAP` 寫 `{ sky: { season, wx } }`（v236，22 個出遊的地方都是春天的晴天），`Village141.season()`、`World.wx()` 和環境聲會跟著它。會動的東西（art-08 的 `LIVE`）用 `Village141.season()` 判斷，冬天沒有螢火蟲、落葉、花瓣。冬天露天的地方一律有雪。沒有登記的樓層（室內、水底、天上）四季都一樣。共用的畫法在 art-04 的 `BG43` 和 art-09 的 `[v235kit]`，雪的顏色在 art-04 的 `HILLSNOW`、`FOXSNOW`、`RSNOW`，枯草是 `WITHERED`、`FALLGRASS`。
- **背景跟著天氣換**（v235）：露天的樓層登記在 art-01 的 `WORLD_OUTDOOR`（`r` 跟著鎮上下雨下雪，`l` 有花瓣、螢火、落葉，`c` 終年積雪、鎮上下雨那裡下雪）。這一層現在什麼天氣問 `World.wx(代號)`，不要直接讀 `G.weather`。`Explore.bgFor` 在下雨下雪的晚上把 `BG43.wet` 設起來，畫法裡的星星、月亮會自動換成一片烏雲（`rainSky`）；自己畫星星的地方要判斷 `P.wet`。地上有沒有積水反光看 `Explore.WET_GROUND`。樓層說明、找路的形容寫到月亮星星的，在 `Explore.SKY_TEXT` 補下雨、下雪的講法；旅途對話講到月亮星星的，由 `Travel52.murky` 留到天氣好的晚上才說。劇情場景固定用晴天的圖（`dry`），要下雨就在步驟寫 `wx`，或用 `Fest197.set({ wx, floor })`。
- **台詞跟著季節換字**（v235）：寫 `{季:春|夏|秋|冬}`，由 `Gender.tx` 換掉（`Gender.season`）。一年四季都可能演到的句子，寫到花草、落葉、蟲、雪，就用這個，或者用 `cond`、`months`、`alt` 限定時間。走位、配樂的比對字不要包到會換的那幾個字。
- **可以選戀人或家人的夥伴**（v235）：鐵山、陸小七寫在 story-03 的 `NOT_LOVERS`，多一個 `both`：`at` 是演到第幾句出選項，`love`、`fam` 是兩個選項，`yes` 是選戀人以後演的。沒選戀人的，結義、搭檔照舊。戀人才有的後續在 `FINAL_LOVER`（最後一夜）、`QIXI`／`QIXI198`（七夕）、`LOVER136`（路上）、`CLOSE166` 的 `love`、`Home202.PARTNER`、`LOVE_SKILL`、`Endings`。
- **祕境事件的條件**（v235 補的）：`mates: true` 是一個人出門不會遇到（句子裡寫到同伴的都要加），`months`、`seasons` 限定時間。傳聞的 `gone: 夥伴` 是那一位已經住進來就不再出現。
- **頭目倒下以後背景會變**（v235 補齊十一處祕境）：art-09 的 `After201.T` 一層一列，`b` 是頭目、`re` 是打倒之後對話裡的一句、`dur` 是變化要花幾秒。改到那幾句台詞要一起改 `re`，沒對上的話要離開再進來才會看到變化。畫法用 `After201.k(樓層)` 拿 0～1。熔爐之心、瑤闕正殿、眼底深淵、無影之地四層的圖和會動的部分在 art-10 的 `Lair235`；`Explore.shadeless()` 是真的時候（無影之地）誰都沒有影子。
- **背景裡會動的東西要對準位置**（v246，下面的 `P` 是 art-04 的 `BG43`）：背景是一張靜止的圖，水、火、旗子每一格另外疊上去，兩邊各寫各的座標就會錯開。
  - 瀑布的靜止圖用 `P.falls`，會動的用 `P.fallsLive`，位置、寬度、配色、種子存成同一組參數（例如 `P.F3`、`P.Y2B`）兩邊都展開它，改位置只改一處。`part(y)` 是水被撥開的半寬（流霞蛟王背後那一道），`fade(y)` 是前面蓋了霧的地方要淡多少。
  - 火和旗子不用另外寫會動的版本：背景裡照常畫 `P.fire`、`P.flag`（插旗以前先叫一次 `P.flagsOn(g)`），`Explore.bgFor` 會記下位置，`Explore.flames` 自動讓火跳、讓旗子飄，前面有東西擋住的地方也會讓開。旗面不是一般三角旗、長旗的（像中軍帳的帥旗），自己 `P.flags.push({ x, y0, w, h, dir, bg, cloth: (g, 風吹到哪裡) => … })`。
  - 冬天的雪用 `BG43.winter` 那一組（art-04，v246）：`snowed(g, 是不是冬天, (q) => 畫東西, { d: 多厚 })` 把東西先畫在透明的紙上、頂上蓋一層雪再貼回去，`snowLie` 是地上的雪（`way` 大於 0.5 的地方是踩開、烤乾的），`roofSnow`、`icicles`、`peakSnow`、`mound` 是屋頂、冰柱、遠山、堆在腳邊的雪。旗子上不要積雪，不然整層的旗子都不會飄。
  - 鳥、雲、流星、飛劍要從屋簷和山崖後面過：畫背景時天、月亮、遠山畫完就叫一次 `P.far(g)`，以後畫的都算近景；飛的東西畫完以後叫 `Explore.near(g, 樓層, 秒)`，近景會再蓋一次。
- **劇情地點的天氣和會動的東西**（v246）：會跟著鎮上下雨下雪的劇情地點寫在 art-07 的 `Village141.OUT`，雨絲、雪花、花瓣由 `World.fall(g, 天氣, 季節)` 畫（夜探也是這一支）。水光、炊煙、燭火、遠處的鳥在 art-10 的 `[v246placelive]`，一個地方一列座標，小工具在 `Live174.kit`；跟夜探同一張圖的地方用 `Village141.deco`。
- **招式的畫面**（v246）：新的首領、妖物、比武對手用了新招名，下面的表都要補，不然會照招名裡的字去猜。
  - 首領的大招和召喚在 art-07 的 `PXFX148`。後面的檔案加招式用 `PXFX148.add(招名, [畫法, 主色, 暗色, 亮色, 細分], 函式, 幾成的時候打中)`，召喚用 `PXFX148.sum(細分, 函式)`，叫出來的人站的位置在 `e.at`。只打一個人的招一律用 `partyTarget(e)` 找目標。像素小圖的工具在 `PXFX148.kit.pic`（art-11 的 `[v246bossfx]`），隱藏祕境八隻的三十二招都在那一段。
  - 小怪有名字的招式查 art-04 的 `MFX39.named`（招名對到 `[種類, 細分, [亮, 主, 暗]]`），畫法是 `MD39[種類]`，新的在 art-11 的 `[v246mobfx]`。普通攻擊查 `MFX39.own`（照怪物代號或造型）。比武對手的招查 `MFX39.human`，手裡拿什麼查 `MFX39.arms`。聲音的大小在 `VOICE41.skVol['種類:細分']`。
  - 招式從哪裡出來查 `MFX39.mouth`（嘴、燈、劍鞘口離身子中心多遠，用身高算）。妖物往前撲的那一下，`MFX39.dash` 會把出手的位置跟著身體一起挪，畫法裡用 `e.from` 就好，不用自己算。
- **妖物的造型**（v246）：
  - 還沒換成精緻畫法（下一條）的，一隻一個函式，寫在 `MON_DRAW[造型]`。首領照「微寫實的 Q 版」，要看得出重量和材質；一般妖物照「稍微 Q 版」，輪廓一眼就認得出是什麼。首領背後不要加共用的光輪，繞在身邊的東西在 art-08 的 `[v178bossfx]` 各寫各的。
  - 有腳、站在地上的造型，就算歸在鬼怪或飛鳥，也要寫進 art-10 的 `SIZE58.walk`，`Explore.hover` 看這張表決定要不要飄。
  - 借別人身形的妖物（battle-09 的 `DEEP88`），加上去的東西用畫筆的 `on(x, y, 函式)` 畫，寫的是站著的位置，低頭、舉手的時候會跟著那一塊身體走。異種的頭飾由 `Elite86.box` 找頭在哪裡，不用另外對。
  - 招式畫面裡已經有嘴和舌頭的首領寫進 `Move191.CAST`，放招的時候身體停在張嘴的樣子，才不會畫面上有兩根舌頭。
- **妖物的精緻畫法**（v248，art-12 的 `Ink248`）：一格就是畫面上的一個像素，跟背景一樣細。原本的一格是 2×2 個像素。一張地圖一張地圖換，目前換了後山礦坑（`[v248mine]`，不含開在那裡的兩座隱藏祕境）和司歲（`[v248sisui]`）。
  - 換一隻就在 `Ink248.D[妖物代號]` 寫一列，欄位和畫筆的用法在 `[v248ink]` 開頭。登記的是妖物的代號，不是造型名字，因為同一個造型常常有好幾隻在用。沒有登記的照舊走 `MON_DRAW`。
  - 身體、尾巴、四肢、石頭用 `K.form(色階, 選項, (L) => …)`，裡面用 `L.tube`（一根粗細會變的管子）、`L.ball`、`L.slab` 堆，會融成一個立體的身體，沒有接縫。石頭加 `cut`（切成一面一面的鑿面）、`crack`（裂縫），裂縫裡要透出岩漿就給 `vein`，山石的皴紋用 `Ink248.cun`。平的東西（布、火、晶體、紋路）才用 `K.part`。每一種材質都是七階的色階，不要自己寫零散的顏色。
  - 接到遊戲的地方只有 `MonArt.poseSprite`（art-04），它先問 `MonArt.fine`，拿得到圖就直接用。頭飾、繞在身邊的東西、登場和招式會對著身體的位置畫，換完要進戰鬥逐一看過。嘴或爪子的位置跟舊圖不一樣的，在 `MFX39.mouth` 加一列 `'i:代號'`。
  - 大小還是查 `SIZE58`：一般的寫 `SIZE58.byId`，當異種的時候特別大的寫 `SIZE58.elite`，跟著別的妖物一起出場要小一點的寫 `SIZE58.add`（都在 `[v248mine]` 開頭）。異種要整隻重畫，就在那一列的 `el` 裡寫自己的 `w` 和 `draw`（晶毒蠍后）。帶頭的妖物寬到 100 格以上，`Explore.addsFront` 會讓同夥站到牠前面。
  - 圖鑑、擊倒卡、劇情頭像裡都要是全身。戰場上只露出上半身的首領另外寫 `full: { form, w, draw }`，`form` 是圖鑑用的造型名字。
  - 一張圖畫太久，開打的時候會頓。首領一張最好在 10 毫秒以內，其他的 5 毫秒以內。只影響下半部的 `K.wipe`、`K.light` 可以在最後給一個高度，上面就不用掃；一層只佔幾列的用 `K.span` 看佔到哪裡。
  - 圖鑑和戰鬥右側把圖縮得很小，所以精緻畫法的小圖網址後面加 `#fine`，extra.css 讓這種圖平滑地縮；`Bestiary.FINE` 是先放大幾倍再縮。
  - 首領有好幾個型態的，造型名字寫在 `BOSS57.T[代號].forms`，現在是第幾型態問 `BOSS57.phase(代號)`。
  - 大到會蓋住隊伍的東西（司歲往兩邊飄的斗篷）寫進 `BOSS57.back[代號]`，由 `Explore.foeBack` 畫在隊伍後面，跟著身體移動、變淡。
  - 一塊一塊堆起來的登場（熔岩石魔，art-07 的 `[v93lava.js]`）切成不規則的石塊，不要切成大方格，在細的身體旁邊會很粗。
- **首領倒下**（v249，art-12 最後面的 `End249`）：每一隻首領用 `End249.add(代號, { t, text, prep, draw })` 登記自己的倒下動作，欄位寫在 `[v249end]` 開頭。沒有登記的照舊淡出。目前有熔岩石魔、燼心地龍、司歲，其他的等那一張地圖重畫的時候補。
  - 「擊敗」兩個字（art-06 的 `Fin79`）、鑼聲（`boss_won`）、後面的對話（battle-08 的 `Win55.wait`）、圖鑑重播（`RP66`）都會照 `End249.left()`、`rest()` 等它演完，不用另外寫時間。
  - 聲音寫在 audio-03 的 `DEATH94.BOSS[代號]`，用那裡的 `stage(t, d)` 照「第幾秒」排，快轉、兩倍速、跳過的時候會自己對上。
  - 倒下以後留在地上的東西，離開那一層以前都由 `End249` 自己畫。之後再來也要看得到的，寫 `heap: 樓層`，在 art-08 那一層的動態背景裡呼叫 `End249.heap`（熔岩石魔的石堆、司歲的沙堆）。別的劇情要擺同樣的東西用 `End249.lie`（`p:sisui249`）。
  - 碎塊、沙這些東西要先算好（`prep`）。戰鬥中身體的每一格都畫完以後，`Move191.warm` 會叫 `End249.warm` 趁空檔一段一段做，所以 `prep` 裡每做完一小塊就要 `yield`。
  - 首領倒下到戰利品頁看完之前的通知都收著（`Win55.hold`），新的通知走 `UI.toast`、`Fanfare.show` 就好，不用自己等。
- **打倒以後的對話，畫面上要看得到**（v246，art-08 的 `Act159`）：`DOWN` 是首領倒下以後怎麼擺（坐著、翻肚、背對、走出去），`AIR` 是旁白寫到的東西，畫法放在 `Act159.SHOW[種類]`，兩張表都用旁白的開頭比對，改句子要一起改。春夏四座在 art-11 的 `[v246afterwin]`；後話「打倒異種以後」的三十場在 `[v246eqdown]`，夥伴會自己走出隊伍去拿東西（`Explore.cam.who`），那三十場的聲音跟著動作放。共用的小工具在 `Act159.kit`。
- **旁白寫到的聲音**（audio-03 的 `Act180.LINE`）：一列是 `[句子的正規式, 聲音, 晚幾秒, 大小, 'q']`，改旁白要一起改。改完跑 `node "docs/劇情精查-工具-2026-12-24/旁白表.js" .`，這張表、上面 `Act159` 的幾張表、`After201.T`、`Sky242.TEXT` 裡對不到任何句子的都會列出來（2027-01-02 是 0 條）。
- **換行格式**：大部分的 js 是 CRLF，少數是 LF（像 art-01、art-08、audio-03、ui-06、ui-07、extra.css）。改檔案的時候保持那一支原本的格式，`check.js` 和 `verify.js` 靠換行切段落，換掉了會報一堆假的「舊寫法」。
- **圖鑑的小圖**（v215，ui-06 的 `Pic215`）：卡片裡先放空位 `Pic215.slot(代號, 畫圖的函式)`，視窗出來以後呼叫 `Pic215.run(容器)`，看得到的才畫。把小圖轉成圖片網址用 `PX.toURL`（共用一張畫布）。
- **道具圖示**（v246 統一過）：一律 16×16，東西畫在中間 14×14，外面那圈 `#1c1420` 的描邊由程式自動加。光從左上來，一種材質三到五個顏色，不畫落地的影子；長兵器、長工具的把手在左下、尖端在右上；碗盤從側面稍微往下看。新的圖用 `P.dots(每一列十六個字母, 0, 從第幾列開始)` 一格一格寫。食材、兵器、防具、飾品、道具、礦石在 `Icon51` 的各張表（art-05，後來加的在 art-09、art-10、battle-09），菜在 art-05 的 `DishIcon`（`ART` 是選單用的大圖，`SPECS` 是大廳裡端著走的 10×10 小圖，新菜兩邊都要寫），古玩、裝潢、節日、地點在 `ICON38`（art-03、art-05、art-10），畫面上的表情符號換成哪一張圖在 art-02 的 `EMOJI_ICON`，隨身菜的效果記號在 ui-02 的 `STAT39`（14×14）。妖物的新招式要在 `MSKI49.GLYPH` 登記，不然單體招都是爪痕、群體招都是漩渦。
- **畫食材的圖用 `ingImg(代號, 大小)`，不要用 `iconImg`**（v246，sprites.js）：茶葉和「清茶」這道菜的代號都是 `tea`，`iconImg('tea')` 拿到的是一杯茶。
- **坐下**（v214，art-09 的 `Seat214`）：坐著的人腰以下換成坐姿，其他照原本的畫法。劇情裡 `['sit', 誰]` 會坐到身邊最近的空椅子，沒有椅子就用自己帶的小凳子；`sitLow` 坐門檻、田埂、台階，`sitEdge` 坐屋脊、船邊（腳懸空），`sitOwn` 一定用小凳子，`['floor', 誰]` 是席地而坐，`['kneel', 誰]` 只留給真的跪下或蹲下。走到 `['seat', n]` 會自己坐下，要站著就在最後加 `{ stand: true }`。新場景有椅子就在 `Seat214.PLACE` 加一行。
- **閒聊跟著劇情換說法**（v198）：話題的 `alt` 寫 `[{ when: 條件, … }]`，由 story-09 的 `Close166.alt` 挑；支線或後話做完就說不通的閒聊要補一種做完以後的說法。
- **劇情產生器已經過期**：v52saga.js 的 `SAGA52_TXT`、v52chatdata.js、v52traveldata.js、v52eventsdata.js、v52bell.js 開頭寫著「由 gen52_*.js 從 story.json 產生」，但之後 js 被直接改過很多次。現在重跑 `docs/story-tool/build/gen52_*.js` 會蓋掉這些修改，所以劇情請直接改 js。
- **已經不會播的文字**：`FIRST_TALK`（tales.js、v45talk.js、bellkeeper.js、abyss.js 裡的初次同行單句）在出門時會被 v52travel.js 清空，改那裡的句子遊戲裡看不到。v27quests.js 的任務文字在遊戲裡被 `HINT39_PEND` 取代，只有內容清單用得到。

### 樣式：「手機」有三種判斷，加規則前先看站在哪一種（2026-12-21）

| 判斷 | 寫在哪 | 管什麼 |
|---|---|---|
| `(max-width: 960px) and (min-height: 541px), (max-width: 960px) and (orientation: portrait)` | 樣式表，還有 `ui-02.js` 的 `Mob42.portrait()`（兩邊要同一句） | 整體版面變成直向單欄 |
| `(max-width: 760px)` | 樣式表裡最多的一種 | 元件縮小、換行、字變小這類細部調整 |
| `(max-width: 760px) and (orientation: portrait), (max-width: 600px)` | `inn-01.js` 的 `Ops.MQ`，成立時 `body` 會有 `ops-m` | 營業中的手機版（夥計列、房間列） |

- 寬 761～960px 的直向平板是單欄版面，但吃不到 760px 的規則。寬 601～760px 的橫向視窗吃得到 760px 的規則，但沒有 `ops-m`。
- 手機橫拿另外用 `(orientation: landscape) and (max-height: 540px)`。觸控裝置用 `(pointer: coarse)`。
- 新規則盡量用上面這幾句，不要再加新的寬度數字（現有的 700、720、640、600、560、520、480、440 是舊的，改到時併到相鄰的值）。
- 顏色、圓角、字級的規範在 `docs/美術與介面規範-2026-12-21.md`，共用變數在 `css/style.css` 開頭和 `css/extra.css` 的 `[v172polish]`。

## 七、工具

| 工具 | 用法 | 做什麼 |
|---|---|---|
| `tools/code-map.js` | `node tools/code-map.js [--json 檔名] [--md 檔名]` | 統計每支檔案的大小、全域、包了誰、巢狀層數、長函式 |
| `tools/where.js` | `node tools/where.js 名字 [--full]｜文字｜--files [關鍵字]｜--section 段名` | 找函式的定義和每一層（`--full` 印出完整程式）、全域在哪裡被改、文字在哪裡、檔案和段落的用途 |
| `tools/check.js` | `node tools/check.js` | 結構檢查：新檔案、新樣式表、舊寫法的包裝、分層表、段落標題、版本號、CG 的句子和圖檔。基準在 `tools/check-baseline.json`（`--accept` 更新） |
| `tools/verify.js` | `node tools/verify.js --save 檔名`，整理後 `--compare 檔名`，再加 `--whole` 比一次 | 整理程式前後比對：包裝順序、全域資料、固定亂數的 12 天模擬，加上一、二周目的頭目、妖物、異種各打一輪（無頭和有畫面的流程各一次）和五場比武，全部一樣才代表行為沒變。純改結構時用，改功能或數值時結果本來就會不同。`--sim-only` 只看模擬（改包裝寫法時包裝順序一定不同）；`--dump 物件.函式` 印出實際被換掉的順序；`--no-battle` 不跑戰鬥測試 |
| `tools/patch-trace.js` | `node tools/patch-trace.js`，開 `_trace.html`，主控台打 `__traceReport('UI.act')` | 記錄遊戲跑起來時每個函式被誰、照什麼順序包 |
| `docs/程式碼精查-工具/` | 見各檔開頭 | 本機的檢查工具：無頭模擬一年、劇情錨點、劇情旗標、不存在的函式呼叫（docs/ 不進版本控制） |
| `docs/v63-戰鬥工具/sim63.js` | `NG=1 C3=1 C4=1 node sim63.js 專案路徑` | 電腦玩家從一周目玩到四周目，約幾分鐘。大改之後拿來確認整段遊戲還跑得完 |
| `docs/v75-比武工具/` | 見 README.md | 比武勝率與重播 |
| `docs/全戰鬥模擬器-2026-12-17/` | 見 `docs/全戰鬥模擬器-2026-12-17.md` | 調數值、無頭跑勝率、重播；數值平衡都用這個 |
| `docs/全測試工具-2026-12-18/` | 見 `docs/完整遊玩測試-2026-12-18.md` | 電腦玩家完整遊玩測試 |
| `docs/怪物生命-工具/measure.js` | `node measure.js [--table] [--raw]` | 量每一周目、每一帶的一般妖物、異種、頭目開打時的生命；`--table` 印出 v99hp.js 的 `HP99.Z`，`--raw` 連縮放一起算，檢查還有沒有比頭目高的（2026-12-14）。現在只拿來查，不要用印出來的表換掉遊戲裡的 |
| `docs/頭目最低等級-工具/` | 見 README.md | 每隻頭目找穩定打贏的組合、往下壓出最低等級，錄下打贏的一場在瀏覽器重播（2026-12-13，數值在頭目生命 ×1.5 之前） |

其他工具資料夾和所有報告的清單在 `docs/索引.md`。

## 八、檔案索引

不再寫在這裡。每支檔案第一行的 `// 用途：`、合併檔每一段的標題（太長的話下一行有完整的 `// 用途：`）就是索引，改程式時順手改那一行就好。

- 全部列出來：`node tools/where.js --files`
- 找某件事在哪：`node tools/where.js --files 比武`
- 某一段的位置和完整用途：`node tools/where.js --section v104guest`
