# 雲來客棧：維護規則

這是原創的仙俠客棧經營網頁遊戲。改任何東西之前，先讀 `ARCHITECTURE.md`（整體結構、登記表、包很多層的函式、每支檔案的用途）。

## 一、回覆和文件

- 回覆、說明、報告一律用繁體中文。
- 寫得白話。不要用「重點：……」這種冒號開頭的句子、不要寫成「A 時……，B 時……」的對句、不要堆成語、不要把詞縮短（像「難傷」要寫「很難打傷」）。
- 報告放在 `docs/`（不進版本控制），檔名用中文加日期，例如 `docs/程式碼精查報告-2026-12-13.md`。

## 二、遊戲裡的文字

- 不寫機制說明：公式、機率、加成怎麼疊，都不要寫進遊戲或內容清單。文字要短。玩家一定要知道的數值可以寫（像「煉體 +3～8」）。
- 頭目提示只描述對手長什麼樣、會做什麼，不寫打法、不點名哪位夥伴或什麼時機剋它。
- 支線的下一步提示只寫已經知道的事和大概的方向，不寫這一步會揭露的東西。
- 劇情要嚴肅、前後合理。對話可以好笑，但不能無厘頭。台詞用口語白話，仙俠味只放在名詞上，不要半文言（不寫「原不是」「也是常情」這種）。新劇情的大綱由作者決定，不要自己編主線。
- 跟主角性別有關的寫法（folk.js 的 `Gender.tx`）：
  - `{男主角時|女主角時}`，例如 `{她|他}`；`{P}` 是主角的名字。
  - 女主角時，別人說的「你」會自動變成「妳」。夥伴對男性夥伴（或性別跟著主角變的蘇嵐、白墨、沈硯、玄塵）說話時，寫成 `{你}`，就不會被改。
  - 寫 `{你}`、`{P}` 的句子一定要經過 `Gender.tx` 才會顯示（對話框、戰鬥紀錄都有經過）。
- 「習得新招式」這類通知不要在擊倒的那一刻跳出來，等對話和戰利品頁結束再顯示。
- 名字用新的：劍無歸（本名燕知還）、醉武公。舊名燕無歸、醉仙翁不要再出現。
- 稱呼：夥伴跟主角變成知己或戀人以後，大多直接叫主角的名字（`{P}`），少數人保留特色叫「少掌櫃」。每個人可以有一到兩個自稱，看情況用。
- 輪迴：只有拾光會數「第幾輪」。海若說「三百年」「以前」；莫回沒有穿梭輪迴的能力，也不提輪數。真結局之後再開一輪是新的平行世界，所有人（包括拾光）都從零開始。
- 胡九娘的恩人是叔父（二十年前救她、請她吃麵、和白衣仙人封玄尾）。
- 劇情改稿的作者決定記在 `docs/story-tool/build/pending/decisions.md`、`docs/劇情決定-寫入後的說明.md`。改劇情前先查，不要跟作者的決定衝突。

## 三、寫程式的規則

1. **新按鈕**：用 `UI.onAct(名稱, function (a, ds, el, next) {...}, '檔名.js')`。不要再寫 `const old = UI.act; UI.act = function ...`。
2. **要帶到下一輪的資料**：用 `Cycle.onRecord` 寫進 `r.carry`，用 `Cycle.onApply` 還原。不要包 `Cycle.recordClear`／`Cycle.apply`，也不要自己寫 `CLEAR_KEY`。
3. **不要開新檔**（2026-12-16 起）：
   - 改既有的功能，直接改原本那一段程式，不要再包一層。
   - 新功能加進所屬領域最後一包（`js/battle-NN.js` 戰鬥、`inn-NN` 營業、`story-NN` 劇情、`ui-NN` 介面、`art-NN` 畫面、`audio-NN` 聲音、`sys-NN` 系統）的最後面，開一段：`// ===== [vNN名稱] 這一段做什麼 =====`，下面接註解條列做了哪些事。
   - 一包超過 600 KB 才開下一包（`領域-下一個編號.js`），這時才要加到 `index.html` 最後面。
   - 樣式加進 `css/extra.css`（加在最後面，或相關的那一段裡）。
   - 段落標題那一行寫清楚用途（太長就在下一行加 `// 用途：完整說明`）；`node tools/where.js --files` 讀的就是這個，不用另外改文件。
   - 找程式先用 `node tools/where.js`：`--files 關鍵字`（哪一段在做這件事）、`物件.函式 --full`（原本的函式加每一層的完整程式）、直接給文字（找遊戲裡的字）。合併檔很大，不要整支讀，找到行號只讀那一段。
4. **包別人的函式**：真的只能包的時候，用 `old.apply(this, arguments)`，把原本的回傳值傳回去。
   - 不要再寫 `const old = X.f; X.f = function ...`。先把這一層的名字加進 `js/layers.js` 的 `LAYER_ORDER['X.f']`（由外到內，放在想要的位置；沒有這一列就新增），再用 `const old = Layers.below('X.f', '名字', X); Layers.add('X.f', '名字', function () {...}, X);`。一次包好幾個函式用 `Layers.wrap`。
   - 現有的層用 `node tools/where.js X.f` 看；改完用 `node tools/verify.js --layers` 檢查表和實際順序有沒有對上。
   - 資料表型的物件（`MON_DRAW`、`FLOOR_ART`、`BGX`、`ICON_T`、`VFX`）和 `Explore.emit` 不用分層表，照原本的寫法。
5. **暫時換掉全域函式**（`UI.modal`、`UI.dialog`、`UI.confirm` 等）一定用 try/finally 換回來。canvas 的 `save()`／`restore()` 要成對，中間可能出錯就用 try/finally。
6. **洗牌**用 Fisher–Yates，不要用 `arr.sort(() => Math.random() - 0.5)`。要每次一樣的結果就用有種子的亂數。
7. **錢**不能扣到負數。事件扣錢這樣寫：`const d = Math.max(-G.money, n); G.money += d;`。
8. **數字預設值**：可能是 0 的數字不要寫 `x || 預設`（0 會被當成沒有），用 `Number.isFinite(x) ? x : 預設` 或 `x ?? 預設`。
9. **存檔欄位**：新增的欄位要讓舊存檔也能讀（讀檔時補預設值）。新的 localStorage 鍵如果要跟著雲端存檔走，加進 v54cloud.js 和 v63slots.js 的清單。
10. **打倒之後的處理**：迴圈裡對敵人做事之前先看 `hp > 0`，被反擊打倒的頭目不能再出手。
11. **劇情文字直接改 js**。`docs/story-tool/build/gen52_*.js` 已經過期，重跑會蓋掉後來的修改。`FIRST_TALK` 的句子遊戲裡已經不播，改它沒有用。
12. 數值平衡（傷害、倍率、等級、掉落）的改動，要在報告裡寫清楚改了什麼，並註明要重跑戰鬥報告（`docs/v63-戰鬥工具`、`docs/v75-比武工具`）。

## 四、改完之後的檢查

0. **每次改完都跑 `node tools/check.js`**，要印出「結構檢查通過」。它會擋新檔案、新樣式表、舊寫法的包裝、對不上的分層表。
1. 每支改過的檔案跑 `node --check js/檔名.js`。只整理結構、不改功能的時候（搬段落、併包裝、調順序），前後用 `node tools/verify.js --save／--compare` 比對，再加 `--whole` 比一次，都要「完全一樣」。
2. 用預覽伺服器開遊戲（`.claude/launch.json` 的 `inn-audit`，port 8901）。瀏覽器會快取同一個 `?v=` 的檔案，測試前要強制重抓，例如在主控台跑：
   ```js
   await Promise.all([...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(e => fetch(e.src || e.href, { cache: 'reload' }))); location.reload();
   ```
3. 主控台不能有錯誤。實際點過改到的功能（開新遊戲、營業一天、夜晚、外出戰鬥、睡覺到隔天）。預覽窗格隱藏時動畫會停，可以在主控台手動呼叫 `Game.loop(performance.now())` 推進。
4. 動到營業、戰鬥、周目的大改，再跑兩個無頭測試：
   - `node "docs/程式碼精查-工具/無頭模擬-存檔大小.js" .`（營業一整年）
   - `cd docs/v63-戰鬥工具 && NG=1 C3=1 C4=1 node sim63.js 專案路徑`（電腦玩家玩到四周目）
5. 改了整體結構或規則才需要更新 `ARCHITECTURE.md`（加新功能不用，用途寫在段落標題）。

## 五、版本、commit、發佈

- 只有使用者說要 commit、push 或發佈時才做。
- commit 用這個身分，不要用使用者的信箱：
  `git -c user.name=WEIKAIWEI-81 -c user.email=WEIKAIWEI-81@users.noreply.github.com commit ...`
- 發佈到 GitHub Pages（https://weikaiwei-81.github.io/yunlai-inn/）之前要改版本號，三個地方一起改：`index.html` 每個 `?v=`、`index.html` 的 `window.BUILD`、`version.json`。用工具一次改齊：
  ```
  node tools/bump-version.js 42p
  ```
  不給版本號只會印出目前的版本，並檢查三個地方有沒有對上。
- `docs/`、`.claude/`、`_trace.html` 不進版本控制。
