# 雲來客棧：程式架構清單

改程式之前先讀這份。第一到第五節說明整體結構和規則，第六節列出包了很多層、改之前要先查清楚的地方，第八節是每支檔案的用途。

最後整理：2026-12-13（v42o 之後的程式碼精查）。加了新檔案或改了結構，請一起更新這份清單（見 CLAUDE.md）。

## 一、整體

- 純網頁遊戲，沒有建置步驟。`index.html` 照順序載入 `js/` 的 210 支程式和 `css/` 的 38 支樣式表，網址後面都帶版本號 `?v=42o`。
- 程式之間共用全域變數，沒有模組系統。這一輪的存檔資料是全域的 `G`（state.js 的 `let G`，所以不是 `window.G`）。
- 畫面是一張 canvas（客棧、祕境、戰鬥）加上 HTML 介面（分頁、彈窗、對話框）。主迴圈是 main.js 的 `Game.loop`，由 requestAnimationFrame 推動。
- 音樂有 mp3 就播 mp3（bgm.js），沒有就用 WebAudio 合成（synth.js、v28score.js、v59bossmusic.js）。
- 存檔放在瀏覽器的 localStorage（見第五節），可以雲端同步（v54cloud.js）。v83 起拿掉了存檔匯出匯入，免得玩家改存檔文字裡的數值。
- 全部程式約 6.4 MB、9 萬 1 千行。本機載入約 0.2 秒，瓶頸不在檔案大小。

## 二、載入順序與「包一層」

檔名前面的 vNN 是這支檔案加進遊戲的版本，越新的越晚載入。新檔案常常改寫舊檔案的函式，下面叫「包一層」：

```js
const old = Explore.win;
Explore.win = function () { /* 新功能 */ return old.apply(this, arguments); };
```

所以一個函式真正跑起來是什麼樣子，要把包它的每一層一起看。有 78 支檔案把包裝放在 `window.addEventListener('load', ...)` 或 setTimeout 裡，真正的順序是「裝上去的順序」，不一定是檔案順序。要查某個函式被誰包、照什麼順序，用 `tools/patch-trace.js`（第七節）。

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
| `yunlai_inn_achv_v1` | 成就 | achieve.js |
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
| `Explore.win` | 14 | arena、chronicle、v25balance（兩層）、v26quests、v27quests、v37brew、v39orb、v52saga、v69fourth、v78ko、v55win、v79finish、v66replay |
| `Explore.hitEnemy` | 14 | 用 `__traceReport('Explore.hitEnemy')` 查 |
| `Explore.render` | 13 | 同上 |
| `Explore.memberDo` | 13 | 同上 |
| `Explore.draw` | 12 | v25battle、v26world、v39pose、v39mfx、v43char、v42fall、v52travel、v55env、v62bar、v78ko、v42hp、v79finish |
| `UI.renderNight` | 12 | rivals、v25stats、v25ops、v25party、v25quests、v25saga、v25balance、v32anim、v42night、v42talk、v65barter、v46bond |
| `Explore.log`、`Explore.addAttack` | 11 | 用 `__traceReport` 查 |
| `UI.renderTop` | 10 | v63slots、bgm、heaven、stage、achieve、v25balance、v30final、v42top、v43ui、v66replay |
| `Legends.talk` | 9 | isle、hearts、cycle、abyss、bellkeeper、stage、summit、v42aff、v46bond |
| `State.migrate` | 8 | ascend、v25stats、v26core、v31armor、v32core、v32ui、v38herb、v39floors |
| `State.advanceDay` | 8 | roster、v25stats、v25party、v25balance、v30bonds、v32core、v37brew、v29rivals |
| `Sim.init` | 7 | banquet、stage、v25party、v44rebal、v52events、v70skill、v75stage |
| `UI.modal` | 7 | 用 `__traceReport` 查 |
| `Game.toNight` | 5 | v32core（七夕）、v30final（食仙）、v43ui（晚上存檔）、v52events（住客事件）、v52return（回來的夥伴晚上上門，load 後 100ms，最外層） |

其他五層以上的還有：hitAdd、enemyHit、roundEnd、enemyMain、State.addCompanion、Explore.begin、addDown、Story.heartEvent、passiveAuras、mitigate、Explore.enter、State.rollMarket、Armory.drop、Explore.cast、partyHTML、dodged、Fanfare.show、UI.tabMarket、State.newGame、Skills.html、giveExp、Sim.drawEntity、Sim.draw、MonArt.sprite、Explore.fx、Story.today、UI.toast、Game.showTitle、Bestiary.detail、UI.nightChat。

### 改的時候容易出錯的地方

- **戰鬥**：`mitigate`（減傷）在挑目標和判定閃避之前就跑了，被閃掉的攻擊也會先扣到減傷類效果（v69fourth 的木甲傀儡已經另外補回）。`Explore.win` 裡有好幾層用 setTimeout 排先後，加新的勝利處理要注意跟對話、戰利品頁的順序。全域的 `autoPlan` 被 7 支檔案重新指定。頭目倍率分散在 6 支檔案，妖物等級也在 6 支以上的檔案改寫。
- **暫時換掉全域函式**：v43ui 換 `UI.confirm`、v39ui 和 v39dish 換 `UI.modal`、v52saga 換 `UI.dialog` 和 `Chronicle.evaluate`、v28cycle 換 `UI.dialog`、v38herb 換食材資料。這種寫法一定要用 try/finally 換回來。
- **載入時直接改資料**：Heaven.sync、Dish39.syncDeep、v39dish 會改寫 `DUNGEONS`；v31duel 把踢館對手改成 getter。查資料時看到的不一定是 dungeon.js 裡寫的。
- **畫面**：v62bar 靠比對 fillRect 的顏色找血條；v62aura 會暫時換掉 `PX.cache` 的方法；MonArt.sprite 有 5 層包裝又會切換 `MON_FORM`。canvas 的 save／restore 一定要成對，中間出錯也要 restore（用 try/finally）。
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

## 八、檔案索引（照載入順序）

| # | 檔案 | KB | 用途 |
|---|---|---|---|
| 1 | data.js | 102 | 基本資料：初始夥伴、羈絆事件與後日談 |
| 2 | sprites.js | 42 | 像素貼圖基礎、角色圖與快取 |
| 3 | state.js | 49 | 遊戲狀態 G、存檔、日期與每日推進 |
| 4 | sim.js | 61 | 營業模擬：客人、夥計、出菜與結帳 |
| 5 | duel.js | 50 | 每月料理踢館的出題、評分與結算 |
| 6 | dungeon.js | 86 | 夜探資料，祕境樓層、妖物、探索技能、事件 |
| 7 | explore.js | 144 | 夜探主流程，進出祕境、戰鬥回合、勝負結算 |
| 8 | story.js | 75 | 主線支線、早晨劇情、羈絆告白資料 |
| 9 | skills.js | 30 | 技能資料、戰法、頭目特性和自動出招 |
| 10 | legends.js | 63 | 祕境傳聞、地圖與四位傳說夥伴入夥 |
| 11 | folk.js | 35 | 主角性別與白芷、墨羽、阿牛、孫婆婆 |
| 12 | bestiary.js | 25 | 怪物圖鑑、擊殺紀錄、熟悉後加傷害 |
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
| 35 | achieve.js | 20 | 成就、萬象之卷與魄的新用途 |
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
| 91 | v37brew.js | 30 | 藥材、配藥、妖物異狀與藥效 |
| 92 | v37team.js | 23 | 外出組合效果和挑人畫面 |
| 93 | v38herb.js | 7 | 藥材的取得地點與藥膳菜譜 |
| 94 | v38bal.js | 2 | 個別頭目加強、幾個祕境樓層等級上調 |
| 95 | v38fx.js | 118 | 技能特效與出手命中節奏 |
| 96 | v38icons.js | 42 | 藥品狀態法寶等補上點陣圖示 |
| 97 | v39floors.js | 31 | 祕境補一層，頭目至少在第四層 |
| 98 | v43bg.js | 257 | 祕境與客棧窗景背景重製 |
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
| 110 | v43char.js | 52 | 角色像素圖與日常戰鬥動作 |
| 111 | v25sfx.js | 37 | 戰鬥與廚藝音效庫及事件對應 |
| 112 | v41voice.js | 95 | 妖物叫聲與頭目技能音 |
| 113 | v29ios.js | 7 | 手機（iOS）全螢幕與音樂 |
| 114 | ui.js | 88 | 介面本體：上方列、分頁、營業、夜晚、對話框、彈窗；按鈕登記表 UI.onAct |
| 115 | v42chest.js | 19 | 怪物圖鑑里程碑與地區寶箱 |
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
| 129 | v43ui.js | 17 | 設定、市場子分頁、菜卡等介面整理（v83 拿掉存檔匯出匯入） |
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
| 153 | v52return.js | 17 | 二周目起夥伴分批回歸 |
| 154 | v52eventsdata.js | 85 | 各地奇遇與客人事件的文字資料 |
| 155 | v52events.js | 19 | 把奇遇和客人事件接進遊戲 |
| 156 | v52saga.js | 64 | 主線改稿、主結局與沙漏真假結局 |
| 157 | v52bell.js | 16 | 天闕改稿：鍾晚顧曲登場與改名 |
| 158 | v52boss.js | 23 | 雷閣舊主、蝕歲龍的頭目特性 |
| 159 | v52loot.js | 13 | 頭目首殺和喚回再打倒的掉落表 |
| 160 | v52retalt.js | 9 | 提早回歸者的主線替代台詞 |
| 161 | v54cloud.js | 31 | 雲端存檔（Firebase） |
| 162 | v55idle.js | 6 | 待命動作重做 |
| 163 | v55acts.js | 36 | 主畫面群像的日常動作庫 |
| 164 | v55title.js | 19 | 標題畫面群像 |
| 165 | v55win.js | 26 | 頭目擊敗卡、戰利品頁、生命取整數 |
| 166 | v55boss.js | 9 | 頭目帶小兵、戰鬥中召喚小兵 |
| 167 | v55env.js | 24 | 頭目戰的場景粒子與畫面邊緣 |
| 168 | v55sum.js | 2 | 戰鬥結算加小圖示與用語 |
| 169 | v55talk.js | 22 | 每隻頭目各自的戰鬥台詞 |
| 170 | v55tip.js | 4 | 遊戲自己的說明框 |
| 171 | v56tune.js | 3 | 部分技能倍率微調，說明文字跟著改 |
| 172 | v56elem.js | 15 | 屬性相剋的傷害、防具抗性、自動換招 |
| 173 | v56mob.js | 1 | 一般妖物的生命攻擊隨等級提高 |
| 174 | v56ui.js | 9 | 屬性方塊與弱／抗顯示 |
| 175 | v56exp.js | 9 | 悟道丹，吃了升一級，還有取得來源 |
| 176 | v57boss.js | 32 | 頭目戰場大小位置與巨獸造型 |
| 177 | v57beast.js | 43 | 鸞鳥狐后天狼等巨型戰鬥造型 |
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
| 190 | v65bal.js | 22 | 抗定身、中毒、弱化和頭目數值調整 |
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
| 203 | v75join.js | 5 | 新夥伴加入時的介紹卡 |
| 204 | v76bond.js | 14 | 招式習得等級、羈絆事件教招台詞 |
| 205 | v77arena.js | 36 | 比武後依出戰組合說的對話 |
| 206 | v79finish.js | 23 | 最後一擊慢動作和「擊敗」字樣，對手倒下時的台詞浮到字的上面 |
| 207 | v79res.js | 19 | 比武對手的抗性和屬性 |
| 208 | v78ko.js | 7 | 比武要把對手全部打倒才算贏 |
| 209 | v80sfx.js | 17 | 技能效果與被動的音效補齊 |
| 210 | v81cursor.js | 2 | 古風劍形游標 |
