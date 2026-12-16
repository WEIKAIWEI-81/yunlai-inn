# 雲來客棧：程式架構清單

改程式之前先讀這份。第一到第五節說明整體結構和規則，第六節列出包了很多層、改之前要先查清楚的地方，第八節是每支檔案的用途。

最後整理：2026-12-13（v42o 之後的程式碼精查）；第八節補到 2026-12-16（v106–v117）。加了新檔案或改了結構，請一起更新這份清單（見 CLAUDE.md）。

## 一、整體

- 純網頁遊戲，沒有建置步驟。`index.html` 照順序載入 `js/` 的 268 支程式和 `css/` 的 54 支樣式表，網址後面都帶版本號（目前 `?v=42t`）。
- 程式之間共用全域變數，沒有模組系統。這一輪的存檔資料是全域的 `G`（state.js 的 `let G`，所以不是 `window.G`）。
- 畫面是一張 canvas（客棧、祕境、戰鬥）加上 HTML 介面（分頁、彈窗、對話框）。主迴圈是 main.js 的 `Game.loop`，由 requestAnimationFrame 推動。
- 音樂有 mp3 就播 mp3（bgm.js），沒有就用 WebAudio 合成（synth.js、v28score.js、v59bossmusic.js）。
- 存檔放在瀏覽器的 localStorage（見第五節），可以雲端同步（v54cloud.js）。v83 起拿掉了存檔匯出匯入，免得玩家改存檔文字裡的數值。
- 全部程式約 7.6 MB、11 萬 1 千行（2026-12-16）。本機載入約 0.2 秒，瓶頸不在檔案大小。

## 二、載入順序與「包一層」

檔名前面的 vNN 是這支檔案加進遊戲的版本，越新的越晚載入。新檔案常常改寫舊檔案的函式，下面叫「包一層」：

```js
const old = Explore.win;
Explore.win = function () { /* 新功能 */ return old.apply(this, arguments); };
```

所以一個函式真正跑起來是什麼樣子，要把包它的每一層一起看。有 79 支檔案把包裝放在 `window.addEventListener('load', ...)` 或 setTimeout 裡，真正的順序是「裝上去的順序」，不一定是檔案順序。要查某個函式被誰包、照什麼順序，用 `tools/patch-trace.js`（第七節）。

| 載入範圍 | 內容 |
|---|---|
| 1–38 | 一周目時期的主檔：資料、營業模擬、祕境與戰鬥、劇情、周目、結局、成就 |
| 39–49 | v25 大改版：戰鬥能力、出手順序、排班、冒險隊、四條主線、多人比武 |
| 50–87 | v26–v33：境界、專屬支線加長、最終主線、防具、作息、閒聊、畫風、音樂 |
| 88–113 | v35–v41：事件先後、配藥、藥膳、技能特效、隨身菜、頭目地盤、音效 |
| 114–118 | 介面本體 ui.js 與主流程 main.js。這兩支載入得晚，前面的檔案多半等 load 之後才包它們 |
| 119–160 | v42–v52：每人生命、手機版、畫面切換、親傳技、圖示、旅途對話、奇遇、主線改稿 |
| 161–210 | v54–v81：雲端存檔、頭目造型與音樂、屬性、五格存檔、夜行貨郎、第四招、殺招、比武 |

## 三、核心物件

| 物件 | 定義在 | 做什麼 |
|---|---|---|
| `G` | state.js | 這一輪的存檔資料：日期、金錢、夥伴、菜譜、劇情旗標（`G.dungeon.flags`）等 |
| `State` | state.js | 存讀檔、日期、每日推進 `advanceDay`、新遊戲 `newGame`、舊存檔轉換 `migrate` |
| `Game` | main.js | 主流程：標題、準備、營業、結算、夜晚、年底結局 `ending`、主迴圈 `loop` |
| `UI` | ui.js | HTML 介面：上方列 `renderTop`、夜晚 `renderNight`、對話框 `dialog`、彈窗 `modal`、提示 `toast`、按鈕 `act` |
| `Sim` | sim.js | 營業模擬：客人、夥計、出菜、結帳 |
| `Explore` | explore.js | 夜探與戰鬥：進出祕境、回合、出手 `memberDo`、命中 `hitEnemy`、勝負 `win`／`defeat` |
| `Story` | story.js | 主線支線資料、早晨劇情 `today`、羈絆告白 `heartEvent` |
| `Saga` | v25saga.js | 四條主線、臘月初八、年底叔父的話（v52saga.js 改稿過） |
| `Cycle` | cycle.js | 周目：年底寫通關紀錄 `recordClear`、下一輪套用 `apply` |
| `Legends` | legends.js | 祕境傳聞、地圖、傳說夥伴的對話 `talk` |
| `Skills` | skills.js | 技能資料、戰法、自動出招 |
| `Duel`／`Arena` | duel.js／arena.js | 料理踢館、比武 |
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

新增存檔欄位時，舊存檔讀進來要補預設值（`State.migrate` 或讀檔時判斷）。要跟著雲端存檔走的鍵，記得加進 v54cloud.js 和 v63slots.js 的清單。

## 六、包很多層的函式

下面這些函式被很多檔案包過。改之前先用 `tools/patch-trace.js` 看一次現在的順序（由內到外）。

| 函式 | 層數 | 包它的檔案（由內到外） |
|---|---|---|
| `Explore.win` | 14 | arena、chronicle、v25balance（兩層）、v26quests、v27quests、v37brew、v39orb、v52saga、v69fourth、v78ko、v55win、v79finish、v66replay、v113phase（2026-12-16，load 後 900ms，現在最外層；只有頭目最後一階段倒下才往裡傳） |
| `Explore.hitEnemy` | 14 | 用 `__traceReport('Explore.hitEnemy')` 查 |
| `Explore.render` | 13 | 同上 |
| `Explore.memberDo` | 13 | 同上 |
| `Explore.draw` | 14 | v25battle、v26world、v39pose、v39mfx、v43char、v42fall、v52travel、v55env、v62bar、v78ko、v85stance、v42hp、v79finish、v87entry（load 後 300ms）、v110pick（選取框）、v113fx（2026-12-16）；`Explore.render` 最外層是 v110pick（load 後 950ms，畫介紹時暫時換掉 `r.battle`） |
| `Explore.startBattle` | 6 | v42fall、v55boss、v72boss、v86elite、v87entry、v66replay（load 後 400ms，最外層） |
| `UI.renderNight` | 12 | rivals、v25stats、v25ops、v25party、v25quests、v25saga、v25balance、v32anim、v42night、v42talk、v65barter、v46bond、v107visit（load 後 30ms，打開來訪者的交談按鈕） |
| `Explore.log`、`Explore.addAttack` | 11 | 用 `__traceReport` 查 |
| `UI.renderTop` | 10 | v63slots、bgm、heaven、stage、achieve、v25balance、v30final、v42top、v43ui、v66replay |
| `Legends.talk` | 9 | isle、hearts、cycle、abyss、bellkeeper、stage、summit、v42aff、v46bond |
| `State.migrate` | 8 | ascend、v25stats、v26core、v31armor、v32core、v32ui、v38herb、v39floors |
| `State.advanceDay` | 8 | roster、v25stats、v25party、v25balance、v30bonds、v32core、v37brew、v29rivals |
| `Sim.init` | 7 | banquet、stage、v25party、v44rebal、v52events、v70skill、v75stage |
| `UI.modal` | 7 | 用 `__traceReport` 查 |
| `Game.toNight` | 5 | v32core（七夕）、v30final（食仙）、v43ui（晚上存檔）、v52events（住客事件）、v52return（回來的夥伴晚上上門，load 後 100ms，最外層） |
| `Game.beginDay` | 4 | v30final（最終主線的早晨劇情）、v52saga、v85keep（萬象之卷收齊、一月初一提示、三月初一開始最終主線，要在 v30final 外面，所以 load 時才包）、v46bond（load 後 90ms，最外層） |
| `Game.ending` | 2 | v52saga、v85keep（年底拾光求救；要在 `Cycle.recordClear` 之前設好 `G.final`） |

其他五層以上的還有：hitAdd、enemyHit、roundEnd、enemyMain、State.addCompanion、Explore.begin、addDown、Story.heartEvent、passiveAuras、mitigate、Explore.enter、State.rollMarket、Armory.drop、Explore.cast、partyHTML、dodged、Fanfare.show、UI.tabMarket、State.newGame、Skills.html、giveExp、Sim.drawEntity、Sim.draw、MonArt.sprite、Explore.fx、Story.today、UI.toast、Game.showTitle、Bestiary.detail、UI.nightChat。

### 改的時候容易出錯的地方

- **戰鬥**：`mitigate`（減傷）在挑目標和判定閃避之前就跑了，被閃掉的攻擊也會先扣到減傷類效果（v69fourth 的木甲傀儡已經另外補回）。`Explore.win` 裡有好幾層用 setTimeout 排先後，加新的勝利處理要注意跟對話、戰利品頁的順序。全域的 `autoPlan` 被 7 支檔案重新指定。頭目倍率分散在 6 支檔案，妖物等級也在 6 支以上的檔案改寫。一般妖物的生命、攻擊倍率有三層：v25balance 的 `BAL.mob`（改 `EX_NORMAL`，比武也會用到）、v56mob（Lv50 以上照等級加）、v84mob（一周目照等級加，二周目加三成五），後兩層都只在祕境裡、不碰頭目和比武。精英戰都乘 `EX_ELITE`。有異種的妖物（v86elite 的 `ELITE86.N`、`ELITE86.OWN`，每個祕境兩三種）以精英身分出手時標成異種（`opts.el86`、`battle.el86`）；其中隨機遇到和寶箱跳出來的（沒有 `opts.after`）另外再乘 `ELITE86.MUL`，劇情精英戰不乘。名字由 `Explore.foeName` 決定（v86 起名字前面不再加 ★）。v99hp 在 passiveAuras 最外面（load 後 700ms 才包）照「那一帶頭目的生命」再縮一次：帶頭的一般妖物最多頭目的一半、異種和精英最多四分之三，生命被縮的攻擊稍微加回來。那一帶的頭目生命和縮放寫死在 `HP99.Z`，由 `docs/怪物生命-工具/measure.js --table` 產生，所以**改了妖物或頭目的等級、倍率（包括 `LV97.TUNE`），要重跑一次換掉這張表**，不然縮放會對不上。
- **暫時換掉全域函式**：v43ui 換 `UI.confirm`、v39ui 和 v39dish 換 `UI.modal`、v52saga 換 `UI.dialog` 和 `Chronicle.evaluate`、v28cycle 換 `UI.dialog`、v38herb 換食材資料。這種寫法一定要用 try/finally 換回來。
- **載入時直接改資料**：Heaven.sync、Dish39.syncDeep、v39dish、v89deep（`DEEP89.sync`，三周目在深層和頭目地盤中間再插一層）會改寫 `DUNGEONS`，所以三周目深層以後的樓層編號跟一二周目不一樣；v103tomb 也會在 `Heaven.sync` 之後往樓層的 `enemies` 補帶鑰匙的異種；v31duel 把踢館對手改成 getter。另外 v103tomb 把 `ENEMIES.skeleton`、`ENEMIES.ghoul` 改成列舉不到（`Object.keys(ENEMIES)` 看不到，直接用 id 拿還拿得到）。查資料時看到的不一定是 dungeon.js 裡寫的。
- **頭目登場**：v87entry 在 `Explore.startBattle` 執行的那段時間把 `Explore.later` 換掉，攔下第一回合，等登場播完（或點畫面跳過）才放出去；頭目第一句台詞（`Explore.mon` 的 start／enc）也先收著。頭目還沒現身時，畫面那一層暫時把 `r.battle` 換成只有頭目一隻的遇敵狀態（`fake87`），所以 draw 裡的程式在那段時間看到的是遇敵，不是戰鬥。v66 錄頭目戰時，開打那一刻的亂數是種子亂數，所以 `Entry87.begin` 不能呼叫 `Math.random`。新的頭目要登場動作，在 `ENTRY87.T` 加一筆，沒寫的會用 `_default`。
- **頭目戰重播的亂數**：v66 只有在戰鬥邏輯裡（`RP66.lg > 0`）而且不在畫面函式裡（`RP66.vis === 0`）時，`Math.random` 才換成種子亂數。`windup`、`impact`、`render`、`cast`、`float`、`burst`、`passiveAuras`、`mon`、`emit` 這些都被當成畫面，裡面的亂數不會錄下來。掛在這些函式底下、會影響戰鬥結果的擲骰，要把 `RP66.vis` 暫時歸零（v69fourth 的獸夾就是這樣，2026-12-13 修好），不然重看時結果會和實際打的不一樣。重播時（`RP66.real` 有值）存檔被擋住，`Achv.check`／`Achv.give` 也不跑，不然記不下來的成就會一直重跳。`Chest42.notify`（「怪物圖鑑裡有寶箱可以打開了」）也不跑：重播的存檔是錄的那一刻，打倒小兵時圖鑑數量會再跨過一次門檻。
- **畫面**：v62bar 靠比對 fillRect 的顏色找血條；v62aura 會暫時換掉 `PX.cache` 的方法；MonArt.sprite 有 5 層包裝又會切換 `MON_FORM`。v85stance 在戰鬥中沒有出招的人身上回傳假的動作 `s85`（備戰站姿），包了 `Pose39.state/body/ops/paint`；原本的動作（出招、受傷、倒地）一律優先，改 v39pose、v43char 的姿勢要一起看。canvas 的 save／restore 一定要成對，中間出錯也要 restore（用 try/finally）。
- **無頭模擬和瀏覽器不一樣的地方**：無頭時（`Explore.headless`）整場戰鬥在 `startBattle` 裡就同步打完，包在 startBattle 外面、回傳之後才做的事都晚了一步。v55boss 回傳之後才設 `b.s55`，所以無頭模擬的頭目從來不召喚小兵（2026-12-13 頭目最低等級測試發現，那份工具在第一回合前自己打開；之前的無頭頭目報告都沒有召喚）。v42fall 的戰鬥統計 `st42` 也一樣，無頭時是空的。另外 explore.js 的 `hitAdd` 在非無頭時會為飄字位置多取一次亂數；v42chest 在無頭時第一次打倒新的妖物種類會自動打開圖鑑寶箱（多擲古玩的亂數），瀏覽器不會。v66 用無頭錄的頭目戰要在瀏覽器重播得一模一樣，這兩處都要照瀏覽器的做法。
- **存檔**：「擋住 yunlai_ 寫入再重新整理」這段邏輯有兩份（v54cloud、v63slots），改一份要看另一份。
- **劇情產生器已經過期**：v52saga.js 的 `SAGA52_TXT`、v52chatdata.js、v52traveldata.js、v52eventsdata.js、v52bell.js 開頭寫著「由 gen52_*.js 從 story.json 產生」，但之後 js 被直接改過很多次。現在重跑 `docs/story-tool/build/gen52_*.js` 會蓋掉這些修改，所以劇情請直接改 js。
- **已經不會播的文字**：`FIRST_TALK`（tales.js、v45talk.js、bellkeeper.js、abyss.js 裡的初次同行單句）在出門時會被 v52travel.js 清空，改那裡的句子遊戲裡看不到。v27quests.js 的任務文字在遊戲裡被 `HINT39_PEND` 取代，只有內容清單用得到。

## 七、工具

| 工具 | 用法 | 做什麼 |
|---|---|---|
| `tools/code-map.js` | `node tools/code-map.js [--json 檔名] [--md 檔名]` | 統計每支檔案的大小、全域、包了誰、巢狀層數、長函式 |
| `tools/patch-trace.js` | `node tools/patch-trace.js`，開 `_trace.html`，主控台打 `__traceReport('UI.act')` | 記錄遊戲跑起來時每個函式被誰、照什麼順序包 |
| `docs/程式碼精查-工具/` | 見各檔開頭 | 本機的檢查工具：無頭模擬一年、劇情錨點、劇情旗標、不存在的函式呼叫（docs/ 不進版本控制） |
| `docs/v63-戰鬥工具/sim63.js` | `NG=1 C3=1 C4=1 node sim63.js 專案路徑` | 電腦玩家從一周目玩到四周目，約幾分鐘。大改之後拿來確認整段遊戲還跑得完 |
| `docs/v75-比武工具/` | 見 README.md | 比武勝率與重播 |
| `docs/怪物生命-工具/measure.js` | `node measure.js [--table] [--raw]` | 量每一周目、每一帶的一般妖物、異種、頭目開打時的生命；`--table` 印出 v99hp.js 的 `HP99.Z`，`--raw` 連縮放一起算，檢查還有沒有比頭目高的（2026-12-14） |
| `docs/頭目最低等級-工具/` | 見 README.md | 每隻頭目找穩定打贏的組合、往下壓出最低等級，錄下打贏的一場在瀏覽器重播（2026-12-13） |

## 八、檔案索引（照載入順序）

| # | 檔案 | KB | 用途 |
|---|---|---|---|
| 1 | data.js | 102 | 基本資料：初始夥伴、羈絆事件與後日談 |
| 2 | sprites.js | 42 | 像素貼圖基礎、角色圖與快取 |
| 3 | state.js | 49 | 遊戲狀態 G、存檔、日期與每日推進（v104：`lodgerName(type, look)` 照外觀的稱呼 `look.t`，住客開口第一句先問 `State.lodgerLines`，在 v104guest.js） |
| 4 | sim.js | 61 | 營業模擬：客人、夥計、出菜與結帳（v101：`makeGuestLook` 先從 `GUEST_TYPES[k].looks` 挑一種樣子再挑顏色，表在 v101look.js；v104：樣子帶男女 `g`、住店稱呼 `t`、身分 `n`，紀錄和評語上的身分用 `Sim.gname(p)`；`pickType`／`pickLodgeType` 乘 `Guest104.richW`；`speak` 照男女濾台詞 `Guest104.fit`；點菜、結帳後呼叫 `React104.ordered`／`paid`） |
| 5 | duel.js | 50 | 每月料理踢館的出題、評分與結算 |
| 6 | dungeon.js | 86 | 夜探資料，祕境樓層、妖物、探索技能、事件 |
| 7 | explore.js | 144 | 夜探主流程，進出祕境、戰鬥回合、勝負結算（v89：打贏時掉食材交給 `Explore.ingDrop`，除了 `drop` 還會看 `drops` 裡另外的食材；隨機遇到的異種掉食材的機會乘 `EX_ELITE_DROP`，劇情精英戰只掉原本那一樣；v90：機會再乘照妖物等級算的倍數 `EX_DROP_LV`，稀有食材低等很難掉、高等比較好掉，算法在 `Explore.ingRate`，打贏和同夥倒下時把那一隻的等級傳進 `ingDrop`） |
| 8 | story.js | 75 | 主線支線、早晨劇情、羈絆告白資料 |
| 9 | skills.js | 30 | 技能資料、戰法、頭目特性和自動出招 |
| 10 | legends.js | 63 | 祕境傳聞、地圖與四位傳說夥伴入夥 |
| 11 | folk.js | 35 | 主角性別與白芷、墨羽、阿牛、孫婆婆 |
| 12 | bestiary.js | 25 | 怪物圖鑑、擊殺紀錄、熟悉後加傷害（v84 掉落清單分成平常掉落和首次擊敗兩組，附圖示：`Bestiary.dropsHTML`；v89 起 `drops` 裡另外的食材也列出來；v90 機會照這一輪出沒的等級寫：`Bestiary.curLv`、`Bestiary.ingRateText`，`v86elite.js` 的異種掉落也用它；v91 弱點解析：`BX_WEAK` 打倒 5 隻完成（+5%）、每隻 +20%，15 隻 +10%，`Bestiary.weakPct`，萬象之卷的 `BX85_NEED` 跟著它；v100 改成 3 隻完成） |
| 13 | flip.js | 4 | 性別跟主角相反的四位夥伴、{a／b} 句子換性別 |
| 14 | isle.js | 20 | 流霞仙島的採集地、仙材與夜探地圖 |
| 15 | tales.js | 29 | 初次同行單句（已停用）與組合對話 |
| 16 | hearts.js | 20 | 劍無歸「茶約」、瑤光「星願」任務 |
| 17 | banquet.js | 14 | 節慶包場委託與當天的結算 |
| 18 | arena.js | 18 | 戰鬥系踢館（比武）的基本流程 |
| 19 | veil.js | 5 | 支線下一步的隱晦提示 |
| 20 | chronicle.js | 20 | 客棧評價結局與經營手札 |
| 21 | cookbook.js | 13 | 菜譜來源、難易度、研發與傳聞 |
| 22 | cycle.js | 35 | 周目紀錄、繼承、收集冊；周目登記表 Cycle.onRecord／onApply |
| 23 | errands.js | 31 | 六位夥伴的支線與二周目支線 |
| 24 | abyss.js | 49 | 二周目祕境、海若與莫回 |
| 25 | warp.js | 3 | 縮地符：傳送到去過的樓層 |
| 26 | endings.js | 39 | 結局清單、畫廊與好感結局 |
| 27 | ascend.js | 18 | 二樓雅座、仙樓與一二樓切換 |
| 28 | soul.js | 10 | 魄：技能升級的材料 |
| 29 | heaven.js | 50 | 三周目深層、雲海天闕與頭目 |
| 30 | rivals.js | 24 | 甜姑、海老大踢館入夥與特殊結局 |
| 31 | tiers.js | 7 | 道具稀有階級、跨周目繼承的篩選 |
| 32 | bellkeeper.js | 17 | 三周目夥伴鍾晚的資料與劇情 |
| 33 | martial.js | 20 | 兵器、武學能力換算、頭目首殺掉兵器 |
| 34 | stage.js | 26 | 表演職位、表演系夥伴與表演台 |
| 35 | achieve.js | 21 | 成就、萬象之卷與魄的新用途；v101 起達成過的成就不再重跳通知（Achv.mem 記在記憶體、Achv.merge 合併兩份紀錄） |
| 36 | summit.js | 9 | 三周目升級瓶頸、新食材和新菜 |
| 37 | roster.js | 29 | 夥伴分系品級與紅綃等四位新隊友 |
| 38 | honors.js | 16 | 特殊結局併入成就、遮名、少提示 |
| 39 | v25stats.js | 29 | 戰鬥能力上限、真氣與飾品 |
| 40 | v25battle.js | 12 | 出手順序、真氣、閃避和戰鬥節奏 |
| 41 | v25ops.js | 34 | 排班看板、疲勞與客房小窗 |
| 42 | v25party.js | 43 | 白天冒險隊、古玩童、表演者、新種子 |
| 43 | v25cook.js | 19 | 踢館道具、打聽情報、晏七味挑戰 |
| 44 | v25quests.js | 128 | 夥伴專屬支線、閒聊與住客台詞 |
| 45 | v25questsb.js | 71 | 後半十五位的專屬支線與夜聊 |
| 46 | v25saga.js | 70 | 四條主線、臘月初八抉擇與年底話 |
| 47 | v25arena.js | 35 | 多人比武：對手同伴、選人與出招 |
| 48 | v25balance.js | 14 | 越級懲罰、經驗遞減、法寶首殺獎勵 |
| 49 | v25art.js | 38 | 妖物形狀畫法重繪與頭像場景 |
| 50 | v26core.js | 4 | 境界上限、初始能力、成長速度、舊存檔菜系轉換 |
| 51 | v27tune.js | 1 | 一周目妖物和樓層等級整條往下調 |
| 52 | v26quests.js | 59 | 專屬道具、支線加長與共同支線 |
| 53 | v27quests.js | 12 | 專屬支線中段要辦的任務 |
| 54 | v28cycle.js | 12 | 多周目：上一輪去過的祕境一開始就開 |
| 55 | v29rivals.js | 42 | 慧明、血手勁敵與多周目替補 |
| 56 | v30bonds.js | 3 | 茶約／星願者改發專屬道具與身世 |
| 57 | v30lovers.js | 33 | 非戀人的緣由、戀人結局喜歡的地方 |
| 58 | v30looks.js | 4 | 長太像的夥伴重新設計髮型配件 |
| 59 | v30final.js | 125 | 最終主線「沙漏之外」與拾光 |
| 60 | v30fix.js | 3 | v30m 完整測試後的錯誤修正 |
| 61 | v31levels.js | 6 | 各周目等級上限、內容等級上調、建議等級 |
| 62 | v31armor.js | 13 | 防具系統，防禦、全隊減傷、防具鋪 |
| 63 | v31money.js | 4 | 技能升級、古玩童與高階裝備加價 |
| 64 | v31cast.js | 13 | 料理踢館強弱兩版的對手資料 |
| 65 | v31castb.js | 17 | 比武強弱兩版的對手資料 |
| 66 | v31duel.js | 9 | 踢館依客棧實力換強弱對手 |
| 67 | v32life.js | 7 | 夥伴作息、夜晚位置與動作資料 |
| 68 | v32chat.js | 30 | 前半夥伴的閒聊三選一 |
| 69 | v32chatb.js | 34 | 後半夥伴的閒聊三選一 |
| 70 | v32love.js | 26 | 拾光告白、七夕、夥伴自行成對 |
| 71 | v32qdish.js | 6 | 夥伴支線「請吃一道菜」的菜單 |
| 72 | v32core.js | 17 | 夜晚規矩、作息與幾個系統調整 |
| 73 | v32ui.js | 14 | 夥計卡與介面整理 |
| 74 | v32anim.js | 59 | 客棧人物夜晚動作與戰鬥小特效 |
| 75 | v33ui.js | 15 | 介面第二輪：性別標記、手機提示、探索進度 |
| 76 | v33party.js | 11 | 出門帶誰的夥伴選擇視窗 |
| 77 | v26world.js | 17 | 地點隨季節天氣變化與飄落物 |
| 78 | v26art.js | 33 | 頭像Q版重繪與妖物仙俠加工 |
| 79 | v32icons.js | 40 | 表情符號對應的像素圖形 |
| 80 | v27art.js | 15 | 三周目頭目造型與傳說兵器光 |
| 81 | v32emo.js | 3 | 畫面上表情符號換成像素圖 |
| 82 | bgm.js | 14 | 場景換曲、mp3播放與音量鈕 |
| 83 | synth.js | 37 | WebAudio合成音樂與基本音效 |
| 84 | v28score.js | 76 | 手寫場景樂譜與國樂樂器 |
| 85 | v33music.js | 4 | 迴廊、終頭目、結算、感情四首曲 |
| 86 | v58bgm.js | 4 | 頭目專屬曲與一般戰鬥分級 |
| 87 | v59bossmusic.js | 85 | 頭目合成曲樂譜與新樂器 |
| 88 | v35order.js | 42 | 依事件先後替換台詞 |
| 89 | v35inn.js | 6 | 各級客棧的桌子配置與大桌客人 |
| 90 | v42path.js | 5 | 店內走路繞開桌子的路線 |
| 91 | v37brew.js | 30 | 藥材、配藥、妖物異狀與藥效（v84 藥方點了才選取，缺的材料可以直接買：`Brew.rumorLack`、`Brew.buyLack`） |
| 92 | v37team.js | 23 | 外出組合效果和挑人畫面 |
| 93 | v38herb.js | 7 | 藥材的取得地點與藥膳菜譜 |
| 94 | v38bal.js | 2 | 個別頭目加強、幾個祕境樓層等級上調（殭屍王 Lv60，v103 從 64 改成 60） |
| 95 | v38fx.js | 118 | 技能特效與出手命中節奏 |
| 96 | v38icons.js | 42 | 藥品狀態法寶等補上點陣圖示 |
| 97 | v39floors.js | 31 | 祕境補一層，頭目至少在第四層 |
| 98 | v43bg.js | 257 | 祕境與客棧窗景背景重製（v89 起畫法工具開放成 `window.BG43`，後來加的背景用同一套；v104：一排窗戶只有一扇看得到太陽或月亮，`drawMiniLandscapeWindow` 的 `opts.body`，遠山用畫面座標接成同一排） |
| 99 | v39bal.js | 4 | 周目帶錢減半、一周目祕境等級表 |
| 100 | v39cook.js | 3 | 舊菜改用藥材、藥鋪掌櫃副審 |
| 101 | v39shop.js | 7 | 每日兵器飾品防具店與行商貨 |
| 102 | v39hint.js | 17 | 劇情頁提示改成含蓄說法 |
| 103 | v39ui.js | 13 | 長清單收起來（冒險隊編隊等） |
| 104 | v39orb.js | 5 | 聚魄寶珠：喚回打倒過的頭目 |
| 105 | v39dish.js | 37 | 隨身菜、頭目地盤與用菜召喚 |
| 106 | v39bag.js | 24 | 外出道具欄與挑隨身菜的畫面 |
| 107 | v39pose.js | 42 | 夥伴出招時的手臂與兵器姿勢 |
| 108 | v39mfx.js | 60 | 妖物前搖出手與頭目機制特效 |
| 109 | v43mon.js | 77 | 妖物細節材質與四態動作圖 |
| 110 | v43char.js | 52 | 角色像素圖與日常戰鬥動作（v101：外觀帶 `fig` 就照它畫衣服、瀏海、眼睛、配飾；`Char43.OUTFIT`、`Char43.TRAIT` 讓後來的檔案登記新的剪裁和配飾；調色盤多了配飾用的固定色 G Y n N t T） |
| 111 | v25sfx.js | 37 | 戰鬥與廚藝音效庫及事件對應 |
| 112 | v41voice.js | 95 | 妖物叫聲與頭目技能音 |
| 113 | v29ios.js | 7 | 手機（iOS）全螢幕與音樂 |
| 114 | ui.js | 88 | 介面本體：上方列、分頁、營業、夜晚、對話框、彈窗；按鈕登記表 UI.onAct |
| 115 | v42chest.js | 19 | 怪物圖鑑里程碑與地區寶箱（v84 標題改成「怪物圖鑑進度獎勵」；這次的樣式在 css/v84.css） |
| 116 | v42note.js | 3 | 支線進度提示卡 |
| 117 | v42fall.js | 18 | 全隊倒下的動畫和戰鬥結算統計 |
| 118 | main.js | 25 | 主流程：標題、每日循環、年底結局 |
| 119 | v42time.js | 7 | 每一輪的遊戲時間 |
| 120 | v42m.js | 3 | 手機捲動與安全區 |
| 121 | v42night.js | 4 | 夜晚劇情分頁、結算音樂只留給結局 |
| 122 | v42aff.js | 5 | 好感上升放慢 |
| 123 | v42inn.js | 6 | 夜晚畫面可點的人物與泡泡 |
| 124 | v42top.js | 4 | 頂端列精簡 |
| 125 | v42talk.js | 13 | 任務對話紀錄，劇情頁可回看 |
| 126 | v42menu.js | 6 | 菜單頁小格子、選單圖示格 |
| 127 | v42hp.js | 35 | 每位隊員各自的生命、倒下、復活、用藥 |
| 128 | v42skill.js | 11 | 妖物的單體和群體招式、傷害分配 |
| 129 | v43ui.js | 17 | 設定、市場子分頁、菜卡等介面整理（v83 拿掉存檔匯出匯入；v84 遊戲中的設定多一顆「回到開始畫面」：`Set43.home`、`Set43.goHome`） |
| 130 | v44rebal.js | 42 | 角色平衡、冒險隊專長、主角親傳技能 |
| 131 | v44b.js | 26 | 經營工作動作、回到頂端、支線收合 |
| 132 | v44move.js | 9 | 出手殘影和兵器劃光的畫面效果 |
| 133 | v45amb.js | 11 | 祕境背景粒子與門前比武場 |
| 134 | v45view.js | 110 | 門前、後院、田地等畫面切換 |
| 135 | v45talk.js | 19 | 補齊初次同行單句（已被 v52 取代） |
| 136 | v45love.js | 17 | 戀人加強親傳技、心意相通與同行事件 |
| 137 | v45teach.js | 6 | 親傳技改在心意事件那晚學會 |
| 138 | v45pact.js | 13 | 劍無歸、瑤光專屬事件與戀人事件 |
| 139 | v46duel.js | 17 | 料理踢館排菜畫面與評審介紹 |
| 140 | v46bond.js | 9 | 跨周目情誼：好感 90、支線算完成 |
| 141 | v47skill.js | 43 | 技能方牌圖示，外框顏色看用途 |
| 142 | v48hp.js | 7 | 戰鬥生命和體力分開，回家算疲勞 |
| 143 | v48gear.js | 10 | 裝備和丹藥增加生命上限 |
| 144 | v49mskill.js | 46 | 妖物招式的方牌圖示 |
| 145 | v49warp.js | 4 | 縮地符樓層選單 |
| 146 | v49ui.js | 13 | 戰鬥體力列、配藥視窗、熟練百分百金框 |
| 147 | v50dishicon.js | 83 | 每道菜的專屬像素圖示 |
| 148 | v51icons.js | 119 | 食材兵器道具圖示統一升級 |
| 149 | v52traveldata.js | 461 | 每層初次同行與組合對話資料 |
| 150 | v52travel.js | 11 | 播放初次同行、組合與帶菜台詞 |
| 151 | v52chatdata.js | 106 | 新閒聊話題與回歸場景資料 |
| 152 | v52chat.js | 3 | 新閒聊話題併入輪替 |
| 153 | v52return.js | 17 | 二周目起夥伴分批回歸（v84 蘇嵐回來時多一句既視感台詞，新世界不說：`R52_DEJA`、`R52.deja`） |
| 154 | v52eventsdata.js | 85 | 各地奇遇與客人事件的文字資料 |
| 155 | v52events.js | 19 | 把奇遇和客人事件接進遊戲（v104：住客事件要住著對的人 `V52Ev.WHO`／`whoMatch`，營業中事件要店裡坐著對的客人 `V52Ev.SEAT`／`seatOK`，`V52Ev.extra` 收別的檔案加的住客事件） |
| 156 | v52saga.js | 64 | 主線改稿、主結局與沙漏真假結局 |
| 157 | v52bell.js | 16 | 天闕改稿：鍾晚顧曲登場與改名 |
| 158 | v52boss.js | 23 | 雷閣舊主、蝕歲龍的頭目特性 |
| 159 | v52loot.js | 13 | 頭目首殺和喚回再打倒的掉落表（v84 裝備和古玩各縮成一行） |
| 160 | v52retalt.js | 9 | 提早回歸者的主線替代台詞 |
| 161 | v54cloud.js | 31 | 雲端存檔（Firebase）；v101 起換存檔時成就兩邊合併，不整份換掉（Cloud54.mergeAchv） |
| 162 | v55idle.js | 6 | 待命動作重做 |
| 163 | v55acts.js | 36 | 主畫面群像的日常動作庫 |
| 164 | v55title.js | 19 | 標題畫面群像 |
| 165 | v55win.js | 26 | 頭目擊敗卡、戰利品頁、生命取整數 |
| 166 | v55boss.js | 9 | 頭目帶小兵、戰鬥中召喚小兵 |
| 167 | v55env.js | 24 | 頭目戰的場景粒子與畫面邊緣 |
| 168 | v55sum.js | 2 | 戰鬥結算加小圖示與用語 |
| 169 | v55talk.js | 22 | 每隻頭目各自的戰鬥台詞（v96 改成合乎頭目身分的口吻，使用者同意頭目說話可以不白話；劍心魔對劍無歸說話寫 `{你}`） |
| 170 | v55tip.js | 4 | 遊戲自己的說明框 |
| 171 | v56tune.js | 3 | 部分技能倍率微調，說明文字跟著改 |
| 172 | v56elem.js | 15 | 屬性相剋的傷害、防具抗性、自動換招 |
| 173 | v56mob.js | 1 | 一般妖物的生命攻擊隨等級提高 |
| 174 | v56ui.js | 9 | 屬性方塊與弱／抗顯示（v84 圖鑑每個屬性直接寫傷害百分比，例如 水 140%，不寫弱／抗；戰鬥中不寫數字） |
| 175 | v56exp.js | 9 | 悟道丹，吃了升一級，還有取得來源 |
| 176 | v57boss.js | 32 | 頭目戰場大小位置與巨獸造型 |
| 177 | v57beast.js | 43 | 鸞鳥狐后天狼等巨型戰鬥造型（隕星天狗貼圖裡的裂隙在 `BOSS57.rift93` 打開時不畫，交給 v93entry2.js） |
| 178 | v57giant.js | 46 | 另外六隻巨型戰鬥造型與霧帶 |
| 179 | v58mon.js | 107 | 一般妖物重繪與各造型大小 |
| 180 | v58boss.js | 47 | 八隻舊頭目改畫全身戰鬥造型 |
| 181 | v60combatfx.js | 39 | 補齊主動技特效、姿勢與反光 |
| 182 | v61dex.js | 29 | 圖鑑用的頭目全身像 |
| 183 | v62aura.js | 31 | 圖鑑頭目各自的光環 |
| 184 | v62thunder.js | 5 | 雷閣舊主腳下電弧特效 |
| 185 | v62lift.js | 2 | 浮空頭目抬高與上下飄 |
| 186 | v62bar.js | 4 | 妖物血條平時淡、受擊亮起 |
| 187 | v63slots.js | 19 | 五格存檔 |
| 188 | v64hint.js | 1 | 夜晚住客旁的一句觀察提示 |
| 189 | v64room.js | 49 | 長按客房看房裡情形的小窗 |
| 190 | v65bal.js | 22 | 抗定身、中毒、弱化和頭目數值調整（v84 抗性分三段說法，圖鑑和戰鬥都只寫說法、不寫百分比：`Res65.partsOf`、`Res65.resHTML`） |
| 191 | v65barter.js | 20 | 夜行貨郎以物換物 |
| 192 | v65shop.js | 2 | 魄商店商品的說明提示 |
| 193 | v66replay.js | 29 | 錄下頭目戰，在圖鑑裡重播 |
| 194 | v68skill.js | 17 | 新技能類型，回血、回氣、淨化、掩護 |
| 195 | v69fourth.js | 38 | 每位夥伴的第四招和被動效果 |
| 196 | v70skill.js | 9 | 技能分工，搶先、扶起、擒賊擒王 |
| 197 | v71combo.js | 9 | 外出組合的新效果，回血、回氣、多帶藥 |
| 198 | v72boss.js | 31 | 周目頭目等級、殺招、多周目獎勵 |
| 199 | v73deep.js | 11 | 三周目深層的傳聞與開路條件 |
| 200 | v74fx.js | 62 | 第四招、被動、殺招的特效圖示 |
| 201 | v75stage.js | 5 | 表演第二招改成加成其他職位 |
| 202 | v75desc.js | 28 | 統一所有技能的說明文字 |
| 203 | v75join.js | 5 | 新夥伴加入時的介紹卡（v84 開新遊戲時阿蓮、蘇嵐也跳卡，由 main.js 的 newGame 呼叫 `Join75.starters`） |
| 204 | v76bond.js | 14 | 招式習得等級、羈絆事件教招台詞 |
| 205 | v77arena.js | 36 | 比武後依出戰組合說的對話 |
| 206 | v79finish.js | 23 | 最後一擊慢動作和「擊敗」字樣，對手倒下時的台詞浮到字的上面 |
| 207 | v79res.js | 19 | 比武對手的抗性和屬性（v84 抗性提示改用 `Res65.partsOf`，跟祕境同一套說法） |
| 208 | v78ko.js | 7 | 比武要把對手全部打倒才算贏 |
| 209 | v80sfx.js | 17 | 技能效果與被動的音效補齊 |
| 210 | v81cursor.js | 2 | 古風劍形游標 |
| 211 | v84mob.js | 3 | 一般妖物變強：一周目照等級加生命攻擊（越前期加越多），二周目加三成五，三周目不變 |
| 212 | v85stance.js | 38 | 戰鬥備戰站姿：遇敵時每個人擺自己的架勢（劍無歸閉眼抱胸、呂布拄戟叉腰等，表在 `ST85`），隔一陣子做一個小動作，出招完回到站姿，戰鬥結束收回。包 `Pose39.state/body/ops/paint`、`Explore.draw`，只改畫面 |
| 213 | v85keep.js | 5 | 支線做完一次就保留到之後每一輪（劇情不再發生、結果旗標放回去，表在 `KEEP85`）；萬象之卷的頭目兩項改成怪物圖鑑（一般妖物打倒 `BX85_NEED` 次、頭目 1 次；v100 起每一種異種、頭目的每一種變化也各打倒 1 次，`Keep85.beastList` 列出每一格）；最終主線改成收齊那年年底拾光求救（`G.final.stage = 'call'`），下一輪一月初一出現任務卡、三月初一開始。包 `Game.beginDay`、`Game.ending`（都在 load 時，排在 v30final、v52saga 外面）、`Final.ready/haunt/steps/celebrateHTML`、`Collect.sideDone/items`、`Collect2.items/html` |
| 214 | v86elite.js | 43 | 異種（以前的「★精英」）：每個祕境兩三種（表在 `ELITE86.N`；赤鱗蜥王、百屍陣整種都算，在 `ELITE86.OWN`），墨羽、蘇嵐、姜鐵兒、玄塵事件裡的精英戰也是異種；一周目也會遇到（v100 起每一輪、每個祕境都是 10%，`ELITE86.P1` 和 data.js 的 `FARM.eliteSpawn`），隨機遇到的比一般精英再強一些（`ELITE86.MUL`）；戰場上和圖鑑裡外面一圈紫色妖氣；異種有自己的配色和小特徵（`ELITE86.ART`，畫法在 `FX86`；包 `MonArt.poseSprite`，只在 `Elite86.drawEl` 是這一隻的時候換圖，同類的快取不動）；圖鑑裡異種接在同類後面、紫色外框，頭目粗金框加四角金飾、四邊鑲古寶石（css/v86.css），遇到記下名字和模樣，打倒一次才解開全部資料（v100；`Elite86.got/gotCount`）；異種戰放 BGM/異種戰鬥.mp3（包 `BGM.scene`，只換一般戰鬥那三級，key 是 `elite86`）；圖鑑只列這一輪會遇到的妖物（一周目不列 `NG_AREAS`）
| 215 | v87entry.js | 99 | 頭目登場的特別動作和「強敵襲來」警告：頭目、異種出現前先跳一段照鼓點走的警告（一筆墨刷過去，大小不一的四個字一拍一個從不同方向飛進來拼成一幅字，蓋朱印、寫名字，最後一道刀光把整幅字劈成兩半滑開；頭目紅金色、異種紫色，樣式在 css/v87.css，拍子表 `ENTRY87.W`、字的排法 `ENTRY87.CH`）；27 隻頭目各有一套登場（表在 `ENTRY87.T`，例如燼心地龍從岩漿柱裡衝出來、殭屍王從地底掙出來、隕星天狗從撕開的異空間鑽出來），現身那一下才出現血條、小兵、戰場變化和頭目曲；登場播完才開始第一回合，點畫面可以跳過；無頭模擬、快轉、比武、重播都不放。包 `Explore.startBattle/encounter/mon`、`BGM.scene`、`Synth.sfx`，load 後 300ms 再包 `Explore.draw/drawFx/update` |
| 216 | v88deep.js | 26 | 三周目深層十層換上新妖物：每層兩種、一共二十種（`DEEP88.M`，層的分配在 `DEEP88.FLOOR`），等級比原本那層最高的再高 2～4 級（`DEEP88.LV`），生命、攻擊也高一些；借舊妖物的身形（`ref`）換顏色，再用掛在 `MonArt.DETAIL43[身形]` 的疊圖畫上自己的特徵（姿勢不同時照身體重心挪動），身形照代號分樣子的（植物、骷髏、石像……）畫身體時交給 `ref` 那一隻；資料接進 ENEMIES（`c3`、`deep88`）、C3_ENEMIES、BESTIARY_INFO、SIZE58.byId、EL56.MON、MSK42.T |
| 217 | v89drop.js | 5 | 一般妖物掉食材：原本沒有掉落的一般妖物照出沒的地方補上一樣食材（`DROP89.MAIN`，只補沒有 `drop` 的、頭目不動），一二周目的一般妖物另外有 2～3% 掉一點稀有食材（`DROP89.RARE`，放在 `drops`）；劇情裡才出現的（`ELITE86.OWN`）不加 |
| 218 | v89deep.js | 35 | 三周目深層頭目前面多一層：十座祕境的深層和頭目地盤中間各接一層（`DEEP89.A[祕境].f`，包 `Heaven.sync`，接在 v39dish 的地盤之前），妖物是深層那兩種（等級由 v90mon 照隱藏王重排，另外多一種 v90 的新妖物）；每層有那一帶才有的稀有食材（`DEEP89.ING`，十種，`rare`＋`xian`＋`c3`，人間買不到）、一個只在那裡發生的事件（`e89_*`）和十層共用的「深處的灶」；六道新菜放進 `C3_RECIPES`（收集冊不算、萬象之卷算）；名字沒聽過傳聞時是「？？？」（照 `DEEP73`）；舊存檔到過的層數往後挪一層（`G.f89`）；同行對話 `Travel52.floorKey` 對新樓層回 null；食材、菜的圖示畫在 `Icon51.ING`、`DishIcon.SPECS` |
| 219 | v89bg.js | 28 | 那十層的背景（`FLOOR_ART`），用 `window.BG43` 的畫法 |
| 220 | v90mon.js | 18 | 三周目深層一帶的新妖物和異種：十座祕境的新樓層各多一種那座祕境從來沒有的類型（`MON90.M`，借別種的身形，疊圖掛在 `DEEP88` 上），每種都有異種（`ELITE86.N`／`ART`）；深層和新樓層的妖物等級照隱藏王往下排（`MON90.LV`、`MON90.relevel`），不比隱藏王高 |
| 221 | v90boss.js | 2 | 蝕歲龍比司歲強：讀檔時把 `FINAL_ENEMIES.shisuilong` 的等級、生命、攻擊、防禦、定身抗性照司歲往上調一次（`BOSS90`，`_v90` 記號） |
| 222 | v92gather.js | 12 | 白天採集多兩張地圖：望潮灣（二周目起，傳聞 `r_tide` 放進 `NG_RUMORS`）、斷雲天梯（三周目起，傳聞 `r_ladder` 跟天闕傳聞一起聽到，三周目以前卡片不出現）；舊地圖二三周目多的食材 `GATHER92.EXTRA`，在 `State.resolveExpedition`、`UI.tabExplore` 呼叫時暫時接在 loot 後面；`Brew.src`、`NG_ING_SRC`、`C3_ING_SRC` 寫上採集地點；圖示 `lc:tide`、`lc:ladder`；`PLACE_FIT` 加幾位夥伴 |
| 223 | v93lava.js | 19 | 熔岩石魔（`lavagolem`）的新登場和位置：戰鬥時整個身體連血條往上 6 px（改 `BOSS57.T.lavagolem`，記在 `LIFT62.lavagolem`）；登場換成岩漿鼓起、往外噴散，石塊從下往上一塊一塊凝結（貼圖切成 16×16 格，`S.tiles`），最後全身冒岩漿，停在泡在岩漿裡的戰鬥姿勢（`ENTRY87.T.lavagolem`）；包 `Entry87.paint` 在身體上疊每一格的熱度；新聲音 `x_lavaerupt93`、`x_lavagush93`、`x_rockform93`、`x_rockclack93` |
| 224 | v93entry.js | 28 | 其他頭目登場加強：天狼星獸滿天流星墜落、流霞蛟王從粉色迷霧裡現身再被一陣風吹散、霜尾狐后從暴風雪裡現身、雷閣舊主幾十道雷、無名劍魄劍雨變多（直接換掉 `ENTRY87.T` 裡這幾隻）；其餘頭目（不含 `_default`、`_elite`）震動、粒子、現身那一下的衝擊波和光芒加強一點（包各自的 `tick/onHit/front`，`_v93` 記號）；新聲音 `x_meteor93`、`x_gust93`、`x_blizzard93` |
| 225 | v94death.js | 40 | 每隻妖物倒下的聲音：一般妖物在原本的倒下叫聲（v41voice）後面接一段照身體材質的倒地或散掉的聲音（野獸倒地、石像崩成碎石、機關齒輪越轉越慢、鬼魂散掉、火靈熄滅、骷髏頭滾開……；種類照叫聲分在 `DEATH94.KIND`，個別指定在 `DEATH94.ID`，聲音在 `DEATH94.FX`，體型照 `SIZE58`）；27 隻頭目各有一段自己的死亡音效（`DEATH94.BOSS`，例如殭屍王的王冠掉地彈幾下、無名劍魄斷劍的鳴聲久久不散）；音量表 `DEATH94.KV`／`BV` 用 docs/死亡音效-工具/measure.js 離線量過。只跟著 ko 事件響（打王時是最後一擊劈開那一下），Explore.mon(…,'die') 那條路不再出聲；走自己的出口不會被擠掉；比武照舊。包 `Voice41.say`（只攔 'die'） |
| 226 | v93entry2.js | 49 | 頭目登場加強第二批：破陣鬼將黑霧加很多（霧柱、貼地黑霧、霧裡先亮紅眼）、九霄鸞鳥改成火漩渦登場（前半圈畫在身前、後半圈畫在身後）、隕星天狗的裂縫重畫成撕開的鋸齒形，一開始就撕在身後右上方，天狗從那裡跳出來、畫在裂縫前面，裂縫不移動；玄溟巨鰲的大漩渦（水環、旋臂、白沫、往外擴散的波紋）、冥河擺渡人改陰森（褪色、鬼火、紙錢、霧裡伸出的手、燈火熄滅時一次次逼近）、畫戟戰魂拖地和頓地的碎石（鸞鳥、天狗、巨鰲、擺渡人整套換掉 `ENTRY87.T`，鬼將、畫戟包原本的，`_v93b` 記號）；隕星天狗戰鬥中身後的裂縫也換成同一種：設 `BOSS57.rift93` 讓 v57beast.js 的 `hound57` 貼圖不畫原本的裂隙，改由 `BOSS57.fx.meteorhound` 在身後那一層畫；新聲音 `x_firevortex93`、`x_whirlpool93`、`x_ghost93`、`x_rubble93`；放在 index.html 最後（v93entry.js 之後） |
| 227 | v95tower.js | 17 | 歸墟海眼「海眼燈塔」（`FLOOR_ART.gx3`）的背景重畫：紅白條紋的西式燈塔換成立在漩渦正中央礁石上的白玉燈樓（八角四層、朱紅柱、青琉璃飛簷翹角掛風鈴，頂層燈亭供長明燈，塔剎上綁兩條長幡），放射靈光、海上的蓮花燈、右上的大月亮、左下給隊伍站的濕石棧道和石燈籠；燈樓放在 x 98（隊伍和頭目中間），巨鰲的頭目戰不會擋住；用 `window.BG43` 的畫法，海眼之底（gx4）不受影響 |
| 228 | v97boss.js | 9 | 二三周目的頭目和祕境等級重排（完整戰鬥平衡 2026-12-13，說明見 docs/完整戰鬥平衡調整-2026-12-13.md）：一周目八座祕境在二周目的妖物等級改成 86～110、頭目那一層建議等級 100～107，三周目改成 96～113、頭目那一層比同一座祕境隱藏王那一層低 2 級（直接改 `LV72.AREA`／`LV72.BOSS`，`LV72.BONUS`、`LV72.BOSSB` 清空）；歸墟海眼、鏡淵上面幾層和玄溟巨鰲、千悔魘在三周目往上（`LV97.C3UP`，樓層 lv 改成 getter、包 `Explore.lvSpec`）；頭目等級一定不低於同一座祕境的妖物：雲海天闕的妖物往下挪到比雷閣舊主低（`LV97.yq`，挪了幾級記在樓層的 `_y97`，開打時用 `LV97.yqFix` 把生命、攻擊、防禦、經驗補回原本的強度），司歲、蝕歲龍高過碎裂迴廊最深處的回聲（`LV97.FIN`）、劍心魔 Lv105；三周目十隻隱藏王的開場小兵和召喚改成深層到頭目地盤之間新增的妖物（`LV97.ADDS` 寫進 `BOSS55.T`）；`LV97.TUNE[頭目][周目] = [生命, 攻擊]` 是頭目強弱的最後一層倍率（三周目以後都用 3），在 `Explore.passiveAuras` 套上，數字由 docs/戰鬥平衡-工具 的勝率模擬決定 |
| 229 | v97var.js | 9 | 二三周目舊祕境頭目的新被動（`VAR97.T`）：一周目六隻頭目在二周目、三周目各一種變化，偃甲巨像、畫戟戰魂在三周目一種；可以換屬性（包 `EL56.monEl`）、改抗性（包 `EL56.res`，圖鑑跟著這一輪寫）、術法／刀劍拳腳／群體／單體打中的倍率、單體打在幻影上、被打時濺回或震回、每回合全隊掉血、比較難定住（包 `Res65.stun`）；`mech: 'none'` 會拿掉原本的機制（熔岩甲殼、劍意反震）；開打寫一行【變化名】、出發前的頭目提示和圖鑑在這一輪打過以後寫出樣子（`rec.v97`）；包 `Explore.startBattle/passiveAuras/hitEnemy/roundEnd/mechStatus/bossTipHTML`、`MSK42.row`；比武不算。v99：碰上第幾輪的變化，就把那一輪和之前每一輪的一起記進圖鑑（二周目沒打、三周目才打也會解開二周目那一種），之後輪次的不會先記；圖鑑頁（`Bestiary.detail` 最外面，load 後 650ms 包，期間 `VAR97.dex`）的屬性、抗性只照見過的最後一種寫（`VAR97.known`），還沒碰上這一輪的變化就不會先露出弱點。v100：打倒才算解開，另外記在 `rec.v97k`（包 `Bestiary.kill`，`VAR97.markKill/beaten/beatMax`，同樣連之前每一輪一起記；舊存檔打倒過這隻頭目就照 `rec.v97` 算），圖鑑頁和萬象之卷看它，出發前的頭目提示照舊看見過的 `rec.v97` |
| 230 | v97skill.js | 9 | 夥伴技能平衡，讓強弱的人數接近常態分布（`SK97.SET['夥伴|技能名'] = { 欄位: 新值 }`，欄位可以是 `fx69.hot` 這種被動數值的路徑）：倍率改了說明裡的「×N」自動跟著換，其他說明文字寫在 `SK97.TXT`；同時改技能的 desc 和 v75desc 的 `DESC75`；原本的數值留在 `s.sk97`；數字由 docs/戰鬥平衡-工具 的配對矩陣決定，改了什麼寫在 docs/完整戰鬥平衡調整-2026-12-13.md |
| 231 | v98arena.js | 14 | 頭目戰場地修正（說明見 docs/戰鬥特效與頭目場地-2026-12-13.md）：包 `Explore.bgFor`，背景第一次畫好時用固定的算式改四張圖（`Arena98.FIX`）：雲頂瑤池（w3）水池延伸到右邊、左邊加一座白玉平台給隊伍站；歸墟之眼（gx5）左邊加一條石棧道；斷劍之底（j5）加一片碎石地和插在地上的斷劍；瑤闕正殿（w5）右邊改成雲海；流霞蛟王（`BOSS57.fx.xiadragon` 的 front 層）身體前面多一層水面；燼心地龍、熔岩石魔的岩漿高度改用 `Arena98.crest` 找岩漿河最亮的那一排（包 `Env55.T.*.calm/rage/burst`，原本的 lavaY 把河面上方的橘光當成河面）；包 `Explore.drawPart`，岩漿柱底部多畫鼓起的岩漿；這四層的一般戰鬥、走路也是同一張圖 |
| 232 | v98fx.js | 37 | 技能和頭目的特效加強（只動畫面，不用亂數）：包 `VFX[k]`，五雷正法、天罡雷陣、掌心雷、穿雲箭、連珠箭雨、青嵐劍訣、劍氣縱橫、飛刀、金鈴快刀、萬劍歸宗、轅門射戟在原本的動畫上再畫一層（時間跟 v38fx 一樣）；包 `VFX.m39`，頭目蓄力重擊加光柱、地裂、碎石、畫面泛色（吐息加扇形火、光束加粗、群體掃擊加弧光），全隊招每個人腳下一圈光，開始蓄力時腳下法陣收緊；殺招蓄勢時包 `Explore.drawFx` 畫轉動的殺陣和往上竄的氣，包 `VFX.kill74`／`break74`／`rise74` 加大出手、破解、站起來的特效；`KILL72.T` 裡沒有掛 v74 出手特效的新殺招，開打時自動補掛 |
| 233 | v99quarry.js | 5 | 後山礦坑一周目的建議等級改成 1～40（五層 1、8、19、30、40，`QUARRY99.FLOOR`），妖物跟著往上（`QUARRY99.MOB`，赤鱗蜥王 `QUARRY99.STORY`），熔岩石魔 Lv40（v103 從 42 改成 40；炎魂 Lv37）、一周目倍率 0.5（`QUARRY99.TUNE`，寫進 `LV97.TUNE`）；二三周目不變：礦坑樓層的 lv 換成 getter（二周目起用以前的一周目等級算），`LV72.map` 對礦坑先用 `QUARRY99.back` 換回以前的一周目等級再換算；圖鑑上的等級跟著重算 |
| 234 | v99hp.js | 7 | 一般妖物、異種的生命不再比那一帶的頭目高：帶頭的最多頭目的 `HP99.RN`（一半）、異種和精英最多 `HP99.RE`（四分之三），同夥最多四分之一；每一帶照最耐打的那一隻算一個縮放（`HP99.Z` 的 kn、ke，誰比較耐打的順序不變），再加一道上限（劇情精英戰只照這道，不跟著縮）；生命被縮的攻擊乘縮放的 −`HP99.ATK`（0.3）次方；越級懲罰照舊疊上；頭目、小兵、比武不動。包 `Explore.passiveAuras`（load 後 700ms，最外面）；表由 docs/怪物生命-工具/measure.js 產生 |
| 235 | v100pot.js | 1 | 外出用的藥：出發設定的「藥品」五個框＋自動（`Pot100.slots`／`setSlot`，存在 `G.carry100`）、「引怪」一行打開異香丹（遇到異種 ×3，包 `Elite86.chance`）、引獸散（遇到妖物 ×1.5，包 `Explore.encRate`），出發時服下（`Pot100.takeOut`）；行軍散、健步丸、神行丹回一位夥伴的體力、夜晚服丹能吃（v102 起也能帶出門，見 v102out.js），藥鋪每天只進幾份（`G.staShop100`）；金創藥、回春丹、還陽散降價（`POT100.price`）；沒帶的藥出門時收進 `G.potStash100`，回來放回 |
| 236 | v100elite.js | 1 | 異種的特別招式（`ELITE100.SK`，包 `MSK42.of`／`mk`／`sweep` 和 `Explore.enemyHit`、`hitEnemy`）：中毒、虛弱、封氣、吸血、守勢、越打越兇、叫同類、回復；隨機遇到的異種等級照樓層等級（load 後包 `Explore.lvSpec`），強度跟著等級差走（`ELITE100.CURVE`，在 `passiveAuras` 裡套） |
| 237 | v100ui.js | 1 | 兵器、防具名字前面的屬性方塊（包 `Armory.icon`、`Armor.icon`，MutationObserver 把方塊搬進名字前面）；能力文字不再寫屬性 |
| 238 | v100feast.js | 1 | 6 星踢館菜（`FEAST100.ids`：流霞仙宴、歸墟潮宴、輪迴宴、九霄雷宴）：品級 6、難易度 6，不能放進菜單（包 `UI.toggleMenu`、`Menu42.cell`／`detail`／`show`）、不能當隨身菜（`Dish39.canCook`），挑戰者不端（`Duel.oppDishes` 暫時拿掉），熟練從 60 起算、每端上一次踢館 +10（`Duel.settle`） |
| 239 | v100quest.js | 1 | 支線做完一步就演下一步的提示（`Hint100`，記在 `G.story.hint100`；包 `Story.today`、`Explore.showEvent`、`Explore.recruit`、`MateQuest.play`、`Ens.play`）；羈絆事件跟支線先後不合時換台詞（`BOND_EVENTS[id][i].alt`，孫婆婆、劍無歸、白墨、墨羽、阿牛、沈硯、姜鐵兒、玄塵、鐵山），夜裡先演比較早的羈絆事件（包 `MateQuest.mark`）；二周目以後過了二十天還沒接回的夥伴，早上收到署名「作者」的信（`Letter100`，STORY_DAYS `r100_letter`）；姜鐵兒、玄塵、墨羽自己找上門時說覺得自己變強了（`STRONG100`，包 `R52.stay`）；提示改成小劇情（台詞表在 v100hint.js，祕境裡說話的人沒跟來就留到早上），早上的提示等整串劇情播完才算（包 `UI.dialogChain`） |
| 239b | v100hint.js | 1 | 支線下一步提示的小劇情台詞表（`HINT100_SCENE`，`HS100` 在 v100quest.js；鍵「支線id:步驟」「mq:夥伴id:步驟」「ens:代號:步驟」，共 237 段；要放在 v100quest 後面） |
| 240 | v100bgm.js | 1 | 連續遇怪時戰鬥曲晚播：一般戰鬥的四首打完不丟（包 `BGM.drop`）、開打當下換曲（包 `Explore.startBattle`、`Explore.encounter`）、戰鬥曲淡入 0.3 秒（包 `BGM.tick`）、進祕境先載入這裡的戰鬥曲（包 `Explore.begin`） |
| 241 | v101look.js | 26 | 料理評審和客人的長相：十三位副審各有長相（`JUDGE_LOOK101` 掛到 `DUEL_JUDGES[id].look`），黃衣貴客加金冠和摺扇、晏七味加葫蘆；副審在排菜畫面、比賽畫面（`Duel.sidePanel`，評到自己那一項會點頭或皺眉 `Duel.sideReact`）、準備畫面的情報列用頭像（`Duel.sideFace`）；賽前主審介紹完，副審自己說一句（`JUDGE_SAY101`，第一次和再次上場各一句，v46duel.js 的 `introLines` 讀它）；每一類客人好幾種樣子（`GUEST_LOOK101` → `GUEST_TYPES[k].looks`，包場客人照 `BQ_FIG101` 分穿著）；新的頭飾鬍子（HAIR_STYLES）、剪裁（胖身材、圍裙、短打）、二十多種隨身東西。樣式在 css/v101look.css（原本叫 v101.css，跟另一個 session 的 v101.css 撞名，12-14 改名）；v104 起每種客人樣子多了男女 `g`、住店稱呼 `t`、身分 `n` |
| 242 | v101boss.js | 1 | 完整測試裡第一天勝率就九成以上的頭目，生命、攻擊、防禦 ×1.1；殭屍王一周目 ×0.95（生命、攻擊乘進 `LV97.TUNE`，防禦包 `Explore.passiveAuras`；`BOSS101`） |
| 243 | v101cash.js | 1 | 魄商店「換銀兩」：1 魄換 50 文，不限次數（`PoShop.cash`、`UI.onAct('po101Cash')`；搭配 v39bal 的銀兩改回帶一半） |
| 244 | v101key.js | 1 | 深層（原本的頭目地盤）、底層（三周目隱藏頭目）要鑰匙：在指定的異種身上（`KEY101.CARRIER`），沒拿到前在牠的樓層每一場 25% 是牠（v102，`KEY101.P`），拿過就一直有效、帶到下一輪（`G.keys101`、`Cycle.onRecord`／`onApply`）；包 `Explore.deeperState`、`Warp.check`、`ngElite`、`encounter`、`Bestiary.kill`，圖鑑帶鑰匙的異種加鑰匙圖案和說明 |
| 245 | v102tune.js | 1 | 技能倍率（`SK102.ADD`／`SET`／`TXT`，照 SK97 的方式改說明裡的 ×N）：劍無歸 +0.05、玄塵對殭屍和鬼魅 -0.1、蘇嵐青嵐劍訣一半機會會心（`crit: 0.5`）、沒上場過的戰鬥系 +0.1；三周目十一隻隱藏頭目生命、攻擊、防禦 ×1.3225（`BOSS102.UP`，v103 從 1.05 改成 1.15 再 ×1.15；`BOSS102.EACH` 另外指定破陣鬼將、沉淵古鯨 ×1.265，九霄鸞鳥生命攻擊 ×1.1155、防禦 ×1.15；生命攻擊乘進 `LV97.TUNE` 第三輪，防禦包 `Explore.passiveAuras`） |
| 246 | v102out.js | 1 | 體力藥可以帶出門（包 `Pot100.carryable`、`Bag39.items`）；法寶「不眠心核」（`FABAO.bumian`，二周目起偃甲巨像給，一周目包 `Fabao.give` 擋掉；包 `State.outEnd` 讓最晚回來的時刻晚一個時辰；v103 以前叫不歸香爐、冥河擺渡人給）；圖鑑還沒遇過的妖物也寫出沒地點（包 `Bestiary.detail`，`Where102`） |
| 247 | v103tomb.js | 1 | 荒山古墓拿掉白骨精兵、屍煞犬，十種妖物照樓層平均排開（`TOMB103.FLOORS`，一周目 18～52）；拿掉的兩種在 `ENEMIES` 裡改成列舉不到（白骨精兵的身體還借給忘川骨卒、望星枯骨畫圖）；帶鑰匙的異種在鎖住那一層的前兩張圖都會出現（`TOMB103.ensure`，三周目包 `Heaven.sync` 等底層接上再補） |
| 248 | v103ui.js | 1 | 藥鋪每一格改成上面名字和說明、下面持有／價錢／「購買」（換掉 `Ops.potionShopHTML`），按購買跳出 －／＋ 選份數的視窗，超過今天剩的份數或銀兩不夠會寫原因（`Shop103`，買的時候照樣走 `buyPotion`）；圖鑑一律不寫等級（包 `Bestiary.detail`）。樣式在 css/v103.css（另外夥伴卡夠寬時技能排成一欄四列） |
| 249 | v104guest.js | 53 | 客人類型、台詞、反應和事件：新增鏢師、老人家、賣藝人、軍爺、郎中、山客六類（`GUEST_TYPES104`，各三種樣子帶男女和稱呼），每一類加進門、閒聊、等菜、吃完的話和住客開場白；外觀是女性就不說「老夫」這類話（`Guest104.fit`）；客棧等級越高，預算高的類型越常來（`Guest104.richW`，`RICH.k` 0.12，一級店不變）；小店端出四星以上好菜時客人稱讚或納悶、頭上飄「美味！」這類大字，大店只賣小菜時被吐槽（`React104`，大字在 `#yum104` 圖層，樣式 css/v104.css）；照住客類型挑的住客事件十五件（`LODGE104` → `V52Ev.extra`）、交談事件六件（推進 `LODGER_EVENTS`）、照店裡客人挑的營業事件十五件（`BIZ104` → `BUSINESS_EVENTS`） |
| 250 | v105gear.js | 38 | 異種掉落的功能裝備：兵器 7、防具 8、飾品 16（`GEAR105.W`／`A`／`T`，`unique`＋`e105`，每件有 `fx105` 效果和 `note105` 說明），隨機遇到的異種（帶鑰匙的也算）各掉一件、打贏 20%（`GEAR105.DROP`，劇情精英戰、比武、重播不掉）；鐵匠鋪、飾品攤、防具鋪、頭目掉落都抽不到（包 `Armory.pick`、`Gear.pick`、`Armor.pick`、`Loot52.pool`）；效果只在祕境戰鬥算（`Gear105.on`），掛在 `Explore.memberDo`／`hitEnemy`／`hitAdd`／`enemyHit`／`addAttack`／`enemyMain`／`dodged`／`mitigate`／`round`／`roundEnd`／`memberAct`／`qiCost`、`HP42.pick`／`hurt`／`healOne`、`Gear.order`；圖鑑異種掉落多一行（包 `Elite86.dropList`、`Bestiary.dropIcon`、`Bestiary.kill`），圖示借舊圖換色（`Icon51`） |
| 251 | v106save.js | 11 | 自動存檔變多和手動存檔的雲端確認（2026-12-16）：進夜晚（含外出回來）、每兩分鐘、切到背景前自動存（`Save106.auto`，只在準備時間或晚上不在外面、沒有對話和選擇視窗時；內容沒變不重寫，包 `Game.toNight`、`State.write`），每次先寫本機再 `Cloud54.poke(…, 'save')` 排隊上傳；第二到五格和第一格「立即存檔」（`sv106now`）有登入就跳上傳進度（`Save106.upload` → `Cloud54.flush`），讀回雲端比對過才說已存到雲端，失敗說已存在這台裝置、連上網後自動補傳；左下角雲端小標 `Badge106`（掛在 `Cloud54.onSt`）。待上傳記號存在 `inncloud54` 的 `pend`／`tried`（不跟雲端同步）。v54cloud.js 同時改成背景／關頁直接送出、上線和回前景補傳、兩邊都有新進度時用遊戲存檔時間標「比較新」。樣式在 css/v106.css |
| 252 | v107visit.js | 5 | 特別的客人（主線夜訪的人、來訪還沒加入的夥伴）今晚沒談過就不能出門，按「出門」跳提示可直接去談；跟來訪夥伴談話不扣行動點（`Visit107`，`UI.onAct('outing')`、`UI.onAct('visitorTalk')`，load 後 30ms 包 renderNight 把交談按鈕打開）。同一批 v107 也改了 v25saga（仙盟第 3 晚、魔教第 6 晚錯開來訪 `sxDay`；主線夜訪不扣行動點；打倒熔岩石魔前看不到鎮脈釘；天門將開改稿，代寫等作者確認）、v65barter（一晚最多刷新五次 300／600／1200／2500／5000 文）、v85keep（最終主線改成客棧六級＋這一輪年底拿到客似雲來 `Keep85.finalReady`，萬象之卷只給成就） |
| 253 | v108phase.js | 10 | 夥伴專屬支線分兩段（好感 40 第一段、第一段走完好感 70 第二段，同一人兩步至少隔 3 天；門檻在 v25quests 的 `MateQuest.gateAff`／`split`／`phase`／`gapOK`）；同一位夥伴一天只演一段劇情（`Seg108`，包 `MateQuest.mark/play/confess/teach`、`UI.checkBond`、`Ens.ready/play`，load 後 120ms）；劇情頁專屬支線分段顯示、列出有關的任務卡劇情（取代 `MateQuest.storyHTML`）；艾山二周目以後的羈絆事件替代台詞。樣式在 css/v108phase.css |
| 254 | v108skill.js | 9 | 條件不需要本人在場的 8 招夥伴招式（鎮邪、礦脈直覺、狐火燎原、擒賊擒王、獵人之眼、偃師手記、驚堂木、鐵肩硬扛），條件到了以後要晚上找本人聊（閒聊鈕亮 ✦）、演完 `SK108` 的劇情才學會（`G.sk108`、`Sk108.play`；包招式的 `req`／`reqText`、`MateQuest.mark`、`UI.nightChat`，load 後 130ms） |
| 255 | v108join.js | 24 | 兩條雙人入隊支線（代寫，等作者確認）：`j1`「散場之後」（紅綃＋陸小七）、`j2`「碼頭的秤」（秋水＋阿牛）；任務卡、早上劇情、夜探事件、隱晦提示、`HINT100_SCENE`、`KEEP85`；走新的路時擋掉原本四人的加入劇情，s8 藏起來、阿牛加入時一起完成（`J108.route`）；包 `Mask.faced`。v27quests 的 `MQTask.absent`：要找的人不在客棧時任務直接算辦妥 |
| 256 | v109path.js | 51 | 祕境找路：每一層往下的路要先在上一層探索找到（每次 30%、同一層第 5 次一定找到，`PATH109.P`／`MAX`，記在 `G.path109`、帶到下一輪）；還沒找到時往下的按鈕寫「還沒找到前往下層的道路。」、名字「？？？」；找到時帶出門的夥伴說一句下一層的樣子（`PATH109.FEAT` 每層特徵 × `PATH109.MATE` 每人說法，往王房且沒鑰匙時改說石門 `PATH109.DOOR`），說完跳特別通知（Fanfare `map109`）；打倒帶鑰匙的異種等戰鬥、對話、戰利品頁結束後跳特別通知（`key109`，包 `KEY101.give`）；荒山古墓拿掉中元封印（`TOMB109`）；新增 43 則祕境環境傳聞、重寫 4 則（`RUMOR109`、`RUMOR109_FIX`）。包 `Explore.deeperState/explore/enter`、`Secrets.giveRumor`。v87entry 同時修了第一次遇到異種有時沒有「強敵襲來」（改照實際遇到的那一隻判斷、對話開著就等說完），節拍放慢 ×1.2。樣式在 css/v109.css |
| 257 | v110bag.js | 14 | 祕境裡的奇袋商：每次探索 2% 遇到（`QD110.P`，包 `Explore.explore`，城鎮、頭目地盤、特別地點不出現），1000 文抽一個袋子，厲害＝兵器、堅實＝防具、穩重＝飾品，品級 60／30／7／2.5／0.5%（`QD110.TIER`，專屬、sig、e105、比武專用、冶煉專用抽不到，`Bag110.pool`），一次相遇每種一個；走 `Explore.event`，抽了跳奇袋動畫（`Anim110`，點畫面跳過），道具用 `Gear.give`／`Armor.give` 給；無頭模擬不跳動畫，5000 文以上抽穩重的袋子。樣式在 css/v110.css |
| 258 | v110pick.js | 8 | 戰鬥中點妖物（畫布或介紹下面同夥那一排，`UI.onAct('pick110')`），主介紹換成那一隻：load 後 950ms 包 `Explore.render`（最外面），畫的時候把 `r.battle` 暫時換成 `Pick110.view` 的檢視物件，try/finally 換回；包 `Explore.draw` 在選的那隻外面畫四角框；倒下或逃走自動換回帶頭的；比武、頭目登場中、無頭不動 |
| 259 | v111gear.js | 8 | 裝備整理：拿掉重複的樸刀（→鐵劍）、銅扣護腕（→牛皮短甲），資料留著但列舉不到，再發到手上和讀檔時換成保留的（`GEAR111.GONE`、`Gear111.fix`，包 `Armory.give`、`Armor.give`、`Gear.give`、`State.migrate`、`Cycle.onApplyRec`）；冶煉才有的七件靈力裝備（`GEAR111.W/A/T`，`craft111`＋`unique`，包 `Armory.pick`、`Gear.pick`、`Armor.pick`、`Loot52.pool` 不讓它們被抽到）。v105gear 同批改：帶傳說裝備的五種異種傳說 5%（`DROP_LEG`）、另帶一件稀世 20%（`FROM2`），龍鬚拂塵、冥火鈴改成靈力，新效果 `spell` |
| 260 | v111forge.js | 32 | 製作分成研發（白墨）、製藥（白芷）、冶煉（姜鐵兒）三個子分頁（`Make111`，load 時包 `UI.tabResearch`，包 `Story.unlocked`、`State.research`，換掉 `Brew.on`）；試做一次就把鍋子清空（`UI.onAct('research')`）；礦石 `ORE111`（13 種，`G.ore111`；凡品良品只在後山礦坑，傳說礦石只在頭目身上）和冶煉 `Forge`／`FORGE111`（60 件配方，每次都扣石材，打法存在 `G.forge111.known`）；打法傳聞：打烊時照客棧等級最多到珍品，稀世傳說只在祕境搜刮、採集、冒險隊（包 `Explore.scavenge`、`Explore.ingDrop`、`State.resolveExpedition`、`Delve.resolve`、`UI.showSummary`）；頭目戰利品頁、圖鑑列礦石（包 `Win55.diff`、`Loot52.lines`）；打法、珍品以上礦石帶到下一輪。樣式 css/v111.css |
| 261 | v112race.js | 20 | 妖物種族重新分類：鬼魅（ghost）、精怪（sprite）、岩石（stone）、機關（machine）拆開，每一種妖物的種族在 `RACE112.TAG`（載入時覆寫 ENEMIES／FINAL_ENEMIES／DEEP88.M 的 tags）；技能的種族加成和被動減傷 `SK112.VS`／`SK112.WARD`（說明裡「對○○再 ×N」照新的 vs 重寫）、外出組合 `SK112.COMBO`；舊鍵 spirit／stone 照 `RACE112.LEGACY_VS` 自動換；精怪抗毒 0.5（`RACE112.NO_POISON` 例外）。load 後 60ms 再套一次（排在 SK97、Desc75、SK102 後面）。異種等級改成「樓層等級和該層一般妖物最高等級取高的 +2」在 v100elite.js |
| 262 | v112dex.js | 5 | 怪物圖鑑的過濾器：種類、種族、地區、進度四排小按鈕（`Dex112.f`，只存在記憶體），只藏卡片不重畫；包 `Bestiary.html`／`Bestiary.open`，按鈕 `UI.onAct('dex112')`。樣式在 css/v112.css |
| 263 | v113phase.js | 40 | 頭目變身：二周目起所有頭目有第二階段、司歲和蝕歲龍有三階段；生命掉到門檻時變身（`PH113`：兩階段 50%、三階段 60%／30%；上限、攻擊 ×1.1，多出的上限補進生命；`PH113.REFILL` 改成歸零才變身並補滿），每個新階段一個新殺招（`MOVE113` 29 招，六種 `KIND113`），殺招方牌 `PHI113`；接點在 v72boss 的 hitEnemy／enemyMain／memberDo，另外包 impact、Res65.tick、addAttack、roundEnd、beat、later、skillOf、mechStatus、bossTipHTML、autoPlan、MSK42.row，load 後 900ms 包 Explore.win 當保險（只有最後一階段倒下才算贏）。圖鑑紀錄 `ph113`／`ph113k`／`ph113b`。比武和一周目不套用 |
| 264 | v113fx.js | 24 | 頭目變身的畫面：變身動畫、第二階段起的鬥氣（`PH113D` 的 aura 粒子）、司歲和蝕歲龍第三階段造型（`FX113.F3`，包 Explore.enemySprite）；包 Explore.drawFx。畫面不用 Math.random（不影響 v66 重播）。樣式 css/v113.css |
| 265 | v114share.js | 18 | 經營手札分享：分享碼（Pack.zip＋base64url＋校驗碼）、分享連結 `#share=`、分享圖（canvas），別人的手札只能看，不寫存檔。chronicle.js 的手札視窗多兩個鈕 |
| 266 | v114ui.js | 4 | 手機「到最下面」懸浮按鈕（Bot114）；買藥（buyPotion）後把整頁和夜晚面板的捲動位置放回去（Keep114）。同批 v42top.js 上方列節日最多三個字（`Top42.FEST_SHORT`），v29ios.js 拿掉主畫面開啟時 body 的 safe-area padding（之前跟 v42m 重複讓了一次，手機上方多一排空白） |
| 267 | v114bal.js | 2 | 姜鐵兒加入等級 Lv27 → Lv20；一周目一、二月料理踢館對手實力 ×0.9（包 Duel.power）；一周目四、五月比武對手生命、攻擊 ×0.92（ARENA_TUNE） |
| 268 | v115pace.js | 6 | 遊戲節奏：客棧升級多一個「開張滿 N 天」的條件（`INN115.day`：二級 7、三級 20、四級 35、五級 55 天，二周目起減半 `INN115.ng`，`Inn115.ok`；包 `UI.tabInn`、`UI.onAct('upgrade')`、`UI.showSummary`）；連夜出門的疲勞（`FATIGUE115.k`，連著第 2／3／4 晚以後 ×0.9／0.75／0.6，包 `State.advanceDay`、`State.applyWork`，只打折回復的體力，早上有提示；存在 `G.tired115`） |
| 269 | v116who.js | 4 | 夜探事件用類型判斷同行（懂靈物、懂學問、會打鐵）卻點名某位夥伴時，把選項和結果的名字換成實際跟來的那一位（`WHO116` 事件表、`FIX116` 換人後要改的句子、`Who116`；包 8 個 `EX_EVENTS[事件].make`）。同批 B3 劇情邏輯檢查改了 v25saga、v100hint、v25quests、v76bond、v37team、v35order 的台詞 |
| 270 | v117tune.js | 6 | 2026-12-16 戰鬥平衡（目標：每隻頭目在祕境建議等級勝率 40～70%）：`BOSS117.K` 每隻頭目 × 周目的生命、攻擊、防禦倍率（開打時乘，疊在 LV97.TUNE／BOSS101／BOSS102 和 v113 變身之後，比武不算）；`ELITE117.STORY` 劇情精英戰的等級上限（百屍陣一周目 28，包 `Elite100.setup`）；`ELITE117.K` 帶鑰匙異種的生命、攻擊倍率。包 `Explore.passiveAuras`。同批 v99hp 的 `HP99.Z` 照 measure.js 換表（一周目後山礦坑那一列保留舊值）。量測方法和每隻頭目的勝率在 `docs/分工-2026-12-16/片段-K平衡.md`，工具在 `docs/分工-2026-12-16/測試/K平衡/` |
