# 守線射擊 — 一關試玩版（062）

獨立一頁，同 `game/` 冇任何關係（唔 import、唔改佢）。用嚟並排比較玩法，未接存檔、未接主遊戲。

## 點開
任何靜態伺服器開 `defense/index.html` 就玩得，冇建置步驟。喺呢個資料夾行 `node --test` 跑規則測試。

網址參數（試玩／測試用）：`?auto=good|random|idle` 自動玩、`?speed=2`、`?seed=N`、`?mute=1`、`?safe=上,下`（模擬安全區）。

## 玩法
- 拖動畫面左右移動隼，隊員自動瞄準開火；右邊「爆發」儲滿可以放全屏掃射。
- 擊倒「蝕」收集光點，升級時三道門揀一道（16 個強化，每個最多三級）。
- 八波加首領「門蝕」，全程約三分鐘多。防線耐久歸零就輸。
- 第 2、4、6 波前焰、弦、螢趕到。

## 檔案
- `src/data.js` 數值表（小隊、敵人、波數、強化、文字）——調難度主要改呢度。
- `src/sim.js` 規則（固定時間步長，唔掂瀏覽器）；`src/bot.js` 自動試玩策略。
- `src/render.js` 戰場畫面同特效；`src/assets.js` 載圖同佔位圖；`src/audio.js` 合成音效；`src/main.js` 迴圈、操作、介面。
- `tools/prep-assets.py`：`art/out/063-defense/*.png` → `assets/*.webp` 加 `assets/manifest.json`。圖未到嘅會自動用程式畫嘅佔位圖。
- `docs/` 截圖。

## 畫面比例
照 `art/out/063-defense/mock-battle.jpg`（1080×1920）：敵人喺畫面高 12% 出生、防線上緣喺 75%、角色腳底喺 98%、防線闊 92.6%、角色高係闊嘅 27.8%；敵人各自幾高寫喺 `src/data.js` 嘅 `tall`。全部比例喺 `src/data.js` 嘅 `VIEW`。經驗條同防線耐久條喺頂部，等角色可以企到最底。
