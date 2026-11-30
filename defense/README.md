# 守線射擊 — 獨立試玩頁

呢頁只係一個殼（`index.html`、`style.css`）。規則、畫面、音效、素材全部用正式遊戲嗰份：
`../game/src/defense/`（入口 `standalone.js`）同 `../game/assets/defense/`。**唔好喺呢度放第二份程式。**

任何靜態伺服器由倉庫根目錄開 `defense/index.html` 就玩得（要連埋 `game/` 一齊放上網）。
網址參數：`?auto=good|random|idle`、`?speed=2`、`?seed=N`、`?mute=1`、`?safe=上,下`。

測試喺 `game/tests/defense.test.js`（喺 `game/` 行 `node --test`）。`docs/` 係 062 試玩版嘅截圖。
