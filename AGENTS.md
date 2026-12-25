# mask-study 專案規則

此為獨立的 GitHub Pages Web App（公開顯示名稱：EN `MaskStudy`／繁中 `紅膜挖空`）。開工先讀相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節；無法存取時讀 [完整規則快照](docs/WEBAPP-RULES.md)。一律使用繁體中文（台灣）溝通。

- 每次施工先從共用庫執行 `node tools/audit.mjs changes mask-study` 核對規範與收件匣，再依序閱讀 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 與 Git 狀態。嚴格隔離，不主動讀其他 App 專案。使用者說「`收尾`」時依共用庫標準收尾 SOP 執行。
- 動手寫入前先依 `../webapp-kit/tools/lock.mjs` 取得專案鎖；同步公開清單時一次取得 `mask-study,webApps`。
- 修改 App 交付內容後先執行 `node tools/prepare-preview.mjs` 預先編版與重建 `offline.html`，並執行 `node --test tools/verify.mjs` 與產品煙霧測試。
- 發布時在乾淨 `main` 上執行 `node tools/publish.mjs`（或 `node ../webapp-kit/tools/publish-app.mjs mask-study --publish`）；維持 `version.js` 為純三位數版號（`v001`、`v002`…），`Beta` 標記僅顯示於頁首 UI（`v001 · Beta`）與公開清單 `data-beta`。

## 本專案特有需求與已拍板取捨

- **核心 80/20 範圍**：保留「開箱雙科紅字講義（細胞生物學／民法總則）」、「馬卡龍膠帶挖空測驗＋只蓋再考一次＋復原／重設」、「CSS `mix-blend-mode: multiply` 實體暗記紅膜＋滑桿＋一鍵全頁/半頁/掀開」、「本地拍照／上傳講義＋旋轉 90°」。刻意省略帳號、雲端同步、OCR、Anki SM-2 排程、多色畫筆與社群題庫。
- **Beta 發表**：`v001 · Beta` 為試作首發，主介面完整支援繁體中文（台灣）與英文；殼層與 `tools/directory-names.json` 已具備 18 語系。待使用者實測微調拍板轉正時，再補齊 16 語系應用文案並移除 `Beta` 標記。
- **分享歸類（R053）**：屬於互動測驗學習工具，分享鍵置於頂部工具列（僅分享乾淨官方網址＋當前語系，絕不包含使用者上傳照片或個人膠帶資料）。
- **隱私底線**：使用者上傳的講義照片僅在本地 `<canvas>` 處理與選用壓縮快取於本機 `localStorage`（受限額度自動退回記憶體），絕不上傳伺服器。
- **選字與觸控**：僅於 `.stage-wrap` 與 `.tape-item` 停用選字與設 `touch-action: none` 確保拖曳框選膠帶與滑動紅膜不誤觸捲動；頁首、卡片、提示、說明視窗與署名皆維持可選取複製。
- **R042 例外與相容**：`offline.html` 保留頁尾「查看 TaiOne 的其他應用程式 ↗」原生外連（僅使用者點擊另開分頁、不預載）；`tools/verify.mjs` 與 `tools/history.mjs` 僅放行該筆確切網址 `https://peterkuo.github.io/webApps/`。
