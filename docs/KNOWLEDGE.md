# mask-study 專案知識庫

> 最後壓縮日期：2026-12-25
> 本檔為 `mask-study` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

- （目前無；R053 位置沿用 `v001` 已拍板的互動測驗型主列 `#btnShare`，待使用者未來體驗後若有極簡調整需求再議。）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 讓考生拍下紙本紅字講義後，3 秒內就能用馬卡龍挖空膠帶或日本文具暗記紅膜進行主動回憶測驗，免登入、免建卡組、純前端離線可用。

### 🏛️ 不可動憲法原則
- 照片與筆記資料 100% 本地瀏覽器處理，絕不上傳任何伺服器。
- 所有膠帶座標一律採百分比（`x% / y% / w% / h%`），確保跨裝置縮放不跑版。
- 講義底紙保持純白 `#FFFFFF`，讓紅膜 `mix-blend-mode: multiply` 可達成紅筆重點字光學隱形。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- `2026-12-25`（R2 升級委任）：「依 Web App 開發與 UI 專業自行判斷、全面升級最新規範（含 `2026-12-25 09:52` `webapp-kit` 新規 `d6540e5`）、再打磨既有 UI/互動、自動封存舊版（archive）、自動 `git commit` 與 `git push`（發布 GitHub Pages）、留下完整交接與知識庫文件並收尾。」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

> 專門用白話記錄「AI 知道、但真人未必清楚」的平台限制、隱藏假設、技術取捨代價與未來升級選項。

- `2026-12-25`｜光學紅膜對拍照光線敏感｜CSS `mix-blend-mode: multiply` 靠「純白底＋飽和高對比紅字」隱形，偏黃或陰影重的照片會讓紅字隱形不全；未來若需改善可加「去黃／對比濾鏡」滑桿。
- `2026-12-25`｜`localStorage` 單檔照片容量上限｜瀏覽器通常只給 5MB 左右空間，上傳照片先壓縮至最長邊 1200px、JPEG 0.78，超過 1.2 MB 或遇配額錯誤時改存記憶體（當次可用、重整需重傳），避免整個 App 白屏或卡死。
- `2026-12-25`｜Beta 期 16 語系回退英文｜共用殼層（說明、更新、安裝、歷史版本）與公開目錄名已完整支援 18 語系，但產品內文案目前完整製作繁中（台灣）與英文，其餘 16 語系暫回退英文，待轉正前補齊並移除 `Beta`。
- `2026-12-25`｜R053 分享鍵保留在主頁頂列｜本專案於 `v001` 依 `design.md` R053 二分法歸類為「互動測驗學習工具」置於主列 `#btnShare`（僅分享乾淨官方網址＋語系，不含照片與膠帶狀態），本輪不無故搬移至說明頁以保持操作一致性。
- `2026-12-25`｜`offline.html` 與 `history.mjs` 靜態安全限制｜封存腳本禁止 `location.reload`、`localStorage.clear()` 與額外 `href=`/`src=`/`fetch(`；故全域錯誤自救改用逐鍵 `removeStorage` 與 `history.go(0)`／`location.replace`，確保歷史封存與單檔驗收通過。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-25`｜Beta 首發範圍｜以 `v001 · Beta` 上線（本輪升至 `v002 · Beta` 仍保留 Beta 標記）；刻意排除 OCR、雲端同步、SM-2 排程與社群題庫，守住 80/20 極簡。
- `2026-12-25`｜R053 分享鍵配置｜屬互動測驗型工具，保留頂列 `#btnShare`（44×44px），優先 `navigator.share`，不支援時降級 `clipboard.writeText` → `execCommand('copy')` → `prompt`，配 1.8s 不擠動版面 Toast。
- `2026-12-25`｜局部 `user-select: none`｜僅套用於 `.stage-wrap` 與 `.tape-item` 防拖曳誤選，頁面其餘文字維持可自由選取複製。
- `2026-12-25`｜防禦性前端與 Design Tokens（`v002`）｜補 `schemaVersion` (`'1'`)、損毀 JSON 自動移除降級、全域 `error`/`unhandledrejection` 友善逃生列、共用 CSS Tokens（`--bg`/`--surface`/`--ink`/`--accent`/`--line`/`--radius`/`--tap-min: 44px`）、WCAG AA 對比加深、`prefers-reduced-motion`、Open Graph meta、`?`/`Esc` 快捷鍵與 GitHub Actions CI（`.github/workflows/verify.yml` + `tools/smoke.mjs`）。

### 踩坑與解法（防重踩）
- `2026-12-25`｜紅膜拉到 100% 時把手被裁切｜`redsheet-layer` 設 `overflow: hidden` 會裁掉 `bottom: -22px` 把手；`redHeightPct > 93` 時加 `.inside`（`bottom: 10px`）內縮。
- `2026-12-25`｜R042 頁尾外連與 `offline.html` 靜態掃描衝突｜`tools/verify.mjs` 與 `tools/history.mjs` 僅針對精確字串 `href="https://peterkuo.github.io/webApps/"` 放行，其餘外連／`fetch` 仍嚴格阻擋。
- `2026-12-25`｜點擊評分膠囊失效｜`grade-popover` 按下時的 `pointerdown` 冒泡至 `tapeLayer` 導致提前重繪；改於彈窗 `stopPropagation` 且 `tapeLayer` 僅在 `e.target === tapeLayer` 時關閉彈窗。
- `2026-12-25`｜拖曳畫膠帶中途切換模式或按 Esc 殘留虛線框｜抽離 `cancelActiveDraw()`，於 `applyMode()`、`applySubMode()` 與 `Esc` 鍵盤事件同步呼叫清理 `previewEl` 與 `isDrawing`。
- `2026-12-25`｜損毀 `customImg` 導致重開重複嘗試載入｜補上 `preImg.onerror = () => removeStorage(KEYS.customImg)` 自動清掉無效快取。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
