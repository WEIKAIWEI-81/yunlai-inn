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
3. **新檔案**：
   - 放在 `js/vNN名稱.js`（NN 是這次的版本）。
   - 開頭一定要有註解，第一句寫「vNN：這支檔案做什麼」，後面條列做了哪些事。
   - 加到 `index.html` 最後面（`<script src="js/xxx.js?v=目前版本">`）。
   - 在 `ARCHITECTURE.md` 第八節加一行用途。
4. **包別人的函式**：真的只能包的時候，用 `old.apply(this, arguments)`，把原本的回傳值傳回去；包很多層的函式（ARCHITECTURE.md 第六節）先用 `tools/patch-trace.js` 看順序。
5. **暫時換掉全域函式**（`UI.modal`、`UI.dialog`、`UI.confirm` 等）一定用 try/finally 換回來。canvas 的 `save()`／`restore()` 要成對，中間可能出錯就用 try/finally。
6. **洗牌**用 Fisher–Yates，不要用 `arr.sort(() => Math.random() - 0.5)`。要每次一樣的結果就用有種子的亂數。
7. **錢**不能扣到負數。事件扣錢這樣寫：`const d = Math.max(-G.money, n); G.money += d;`。
8. **數字預設值**：可能是 0 的數字不要寫 `x || 預設`（0 會被當成沒有），用 `Number.isFinite(x) ? x : 預設` 或 `x ?? 預設`。
9. **存檔欄位**：新增的欄位要讓舊存檔也能讀（讀檔時補預設值）。新的 localStorage 鍵如果要跟著雲端存檔走，加進 v54cloud.js 和 v63slots.js 的清單。
10. **打倒之後的處理**：迴圈裡對敵人做事之前先看 `hp > 0`，被反擊打倒的頭目不能再出手。
11. **劇情文字直接改 js**。`docs/story-tool/build/gen52_*.js` 已經過期，重跑會蓋掉後來的修改。`FIRST_TALK` 的句子遊戲裡已經不播，改它沒有用。
12. 數值平衡（傷害、倍率、等級、掉落）的改動，要在報告裡寫清楚改了什麼，並註明要重跑戰鬥報告（`docs/v63-戰鬥工具`、`docs/v75-比武工具`）。

## 四、改完之後的檢查

1. 每支改過的檔案跑 `node --check js/檔名.js`。
2. 用預覽伺服器開遊戲（`.claude/launch.json` 的 `inn-audit`，port 8901）。瀏覽器會快取同一個 `?v=` 的檔案，測試前要強制重抓，例如在主控台跑：
   ```js
   await Promise.all([...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(e => fetch(e.src || e.href, { cache: 'reload' }))); location.reload();
   ```
3. 主控台不能有錯誤。實際點過改到的功能（開新遊戲、營業一天、夜晚、外出戰鬥、睡覺到隔天）。預覽窗格隱藏時動畫會停，可以在主控台手動呼叫 `Game.loop(performance.now())` 推進。
4. 動到營業、戰鬥、周目的大改，再跑兩個無頭測試：
   - `node "docs/程式碼精查-工具/無頭模擬-存檔大小.js" .`（營業一整年）
   - `cd docs/v63-戰鬥工具 && NG=1 C3=1 C4=1 node sim63.js 專案路徑`（電腦玩家玩到四周目）
5. 加了檔案或改了結構，更新 `ARCHITECTURE.md`；`node tools/code-map.js` 可以看檔案統計。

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
