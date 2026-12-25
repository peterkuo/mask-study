# mask-study 專案知識庫

> 最後壓縮日期：2026-12-25
> 本檔只記錄 `mask-study` 專案專屬的關鍵原則、決策與踩坑（壓縮後建議 ≤ 120 行）。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🏛️ 第一層：憲法原則（不可動底線）

- 照片與筆記資料 100% 本地瀏覽器處理，絕不上傳任何伺服器。
- 所有膠帶座標一律採百分比（`x% / y% / w% / h%`），確保跨裝置縮放不跑版。
- 講義底紙保持純白 `#FFFFFF`，讓紅膜 `mix-blend-mode: multiply` 可達成紅筆重點字光學隱形。

## ⭐ 第二層：核心重點與現行決策（按重要度排序）

### 關鍵決策
- `2026-12-25`｜Beta 首發範圍｜以 `v001 · Beta` 上線，完整支援繁中（台灣）＋英文介面，殼層與 `directory-names.json` 具備 18 語系；刻意排除 OCR、雲端同步、SM-2 排程與社群題庫。
- `2026-12-25`｜R053 分享鍵配置｜屬互動測驗型工具，分享鍵置於頂部工具列，僅分享乾淨網址＋語系，排除照片與膠帶狀態。
- `2026-12-25`｜局部 `user-select: none`｜僅套用於 `.stage-wrap` 與 `.tape-item` 防拖曳誤選，頁面其餘文字維持可自由選取複製。

### 踩坑與解法
- `2026-12-25`｜紅膜拉到 100% 時把手被裁切｜原原型把手固定 `bottom: -18px` 會被 `.redsheet-layer { overflow: hidden }` 裁切；改為 `redHeightPct > 93` 時自動加上 `.inside`（`bottom: 10px`）內縮，確保隨時可拉回。
- `2026-12-25`｜R042 頁尾外連與 `offline.html` 靜態掃描衝突｜在 `tools/verify.mjs` 與 `tools/history.mjs` 僅針對精確字串 `href="https://peterkuo.github.io/webApps/"` 做放行，其餘外連／`fetch` 仍嚴格阻擋。
- `2026-12-25`｜`localStorage` 照片容量限制｜上傳照片先等比縮至最長邊 1200px 並轉 JPEG 0.78，超過 1.2 MB 或遭遇 `QuotaExceededError` 時退回記憶體保留，不影響當次測驗。
- `2026-12-25`｜點擊評分膠囊失效（承繼自原型的 Bug）｜`grade-popover` 按下時的 `pointerdown` 冒泡至 `tapeLayer`，在 `click` 觸發前就把彈窗清掉並重繪；改於彈窗攔截 `stopPropagation` 且 `tapeLayer` 僅在 `e.target === tapeLayer` 時關閉彈窗。

## 📥 第三層：近期討論收件區（待壓縮）

（目前無）
