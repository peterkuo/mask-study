# MaskStudy 交接紀錄

## 目標與使用情境
- 考前極速背誦工具：將紙本紅字講義拍照（或使用內建雙科高解析範例），3 秒內以「馬卡龍挖空膠帶」或「日本文具暗記紅膜（`mix-blend-mode: multiply`）」進行主動回憶測驗，免登入、免建卡組、純前端離線運行。
- 目標裝置：全裝置（行動裝置優先，並完整支援桌面滑鼠與鍵盤）。

## 施工前查核與適用條件
- **查核日期**：2026-12-25（R2 規範升級輪次，對齊 `webapp-kit` `d6540e5`）
- **授權依據**：使用者明確全權委任升級最新規範（`d6540e5`）、打磨 UI/互動、封存舊版（`v001`）、自動 `git commit` 與 `git push`（GitHub Pages），保留 `Beta` 標記，不動 `webApps` 公開清單（由協調者統一批次同步）。
- **適用／不適用項目**：
  - 分享歸類（R053）：沿用 `v001` 專案 `AGENTS.md`／`KNOWLEDGE.md` 已拍板之「互動測驗學習工具」，保留主列 `#btnShare`（升為 44×44px，僅分享乾淨官方網址＋語系，不含照片與膠帶狀態）。
  - Siri 捷徑（R035/R038）：不適用。
  - 無聲音訊防休眠（R020）：未使用任何無聲或常駐音訊，僅於操作當下以 WebAudio 合成短促提示音。
  - Beta 標記（`publishing.md`）：`version.js` 升至 `v002`，頁首維持 `v002 · Beta`；公開清單 `data-beta` 待協調者批次同步。

## 檔案分工、資料保存、版本與快取機制
- `index.html` / `style.css` / `app.js` / `locales.js`：主介面（補 Open Graph meta 與 `#errorBanner`）、共用 Design Tokens（`--bg`/`--surface`/`--ink`/`--accent`/`--line`/`--radius`/`--tap-min: 44px`）、核心互動／`schemaVersion`／全域錯誤逃生出口／`?` 與 `Esc` 快捷鍵、18 語系殼層＋繁中/英文應用文案。
- `version.js`：`const RELEASE = 'v002';`（預覽／發布／清單統一來源）。
- `site.js` / `sw.js` / `download.js` / `versions.js`：瀏覽器與獨立安裝版快取隔離、手動更新、離線單檔下載（`Ctrl+S`/`⌘S`/問號）、歷史版本按需讀取、GoatCounter `/mask-study/` 固定路徑統計。
- `offline.html`：由 `node tools/prepare-preview.mjs` 產製之 `v002` 獨立單檔離線版。
- `history/v001.html` & `history/index.json`：已封存上一版 `v001`（來源 commit `65b3f491989f31090024b00636f107255e970187`），採 CSP `default-src 'none'` 與獨立 `archive:mask-study:v001:` 儲存隔離。
- `.github/workflows/verify.yml` & `tools/smoke.mjs`：GitHub Actions CI（靜態／離線 `verify.mjs`＋Playwright 桌機/手機/離線單檔煙霧測試＋公開 Pages 發布後探測）。
- `localStorage` 鍵均加 `mask-study.` 前綴：`schemaVersion` (`'1'`), `language`, `sound`, `mode`, `subMode`, `tapeColor`, `preset`, `redHeight`, `redOpacity`, `tapes.bio`, `tapes.law`, `tapes.custom`, `customImg`（≤ 1.2 MB 壓縮 JPEG，超額退回記憶體；損毀 JSON／壞圖自動移除降級）。

## 本輪（`v002 · Beta`）規範升級、UI 打磨與修復清單
- 四層 `docs/KNOWLEDGE.md` 對齊 `webapp-kit/template/docs/KNOWLEDGE.md`（53 行，含願景／憲法／真人原話、技術真相、核心決策與踩坑、收件區）。
- `AGENTS.md` 同步四層知識必讀提醒與標準 `收尾` 口令。
- 防禦性前端：`schemaVersion: '1'`、損毀 `tapes` JSON 自動清理回退預設、損毀 `customImg` `onerror` 自動清理、全域 `error`／`unhandledrejection` 逃生列（`#errorBanner`，含「重新載入」與逐鍵「重設設定」，相容 `offline.html` 無 `location.reload`／`localStorage.clear()` 限制）。
- UI/無障礙/微互動打磨：
  - 共用 Design Tokens 補齊；主要互動元件（`.icon-pill`、`#language`、`.source-chip`、`.mini-btn`、`.red-sheet-handle`、`footer a`、手機端 `.mode-btn`）全數 ≥ `44×44px`；色票放大至 `34×34px`。
  - WCAG AA 對比加深：`--ink-muted` `#78716C` → `#57534E`、`.release .credit` `#9A938C` → `#655E57`、`.tape-label` 透明度 `0.58` → `0.78`、紅膜按鈕／評分「再考一次」用 `#B91C1C`、Canvas 提示字 `#94A3B8` → `#64748B`。
  - `@media (prefers-reduced-motion: reduce)`；`showToast` 調整為 `1800ms` 不擠動版面；Open Graph `og:type`/`og:title`/`og:description`/`og:url`；`tab` 左右鍵切換模式；紅膜把手補 `aria-valuetext`；R053 分享鍵補 `execCommand('copy')` 降級。
  - 修正拖曳畫膠帶中途切換模式或按 `Esc` 殘留 `.draw-preview` 虛線框的邊界問題（抽出 `cancelActiveDraw()`）；補 `?` 快捷鍵開說明視窗。

## 本機預覽、測試、建置及發布指令
```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/smoke.mjs          # 需安裝 Playwright；CI 自動執行
node tools/preview.mjs
```

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 儲存庫：`https://github.com/peterkuo/mask-study`（公開）
- 分支與 Pages 來源：`main` 根目錄 `/`
- 正式網址：`https://peterkuo.github.io/mask-study/`
- 統計端點：`https://taione.goatcounter.com/count?p=/mask-study/&t=mask-study`

## 共用 webApps.html 與 GitHub 公開 webApps 目錄狀態
- 公開目錄 `webApps` 目前仍登記 `v001`（`data-beta`，第 54 款）；依本輪指示**未修改 `webApps`**，待協調者統一批次同步版號至 `v002`。

## 已測項目與結果、實機待測項目
- `node --test tools/verify.mjs`：**18/18 PASS**（含 18 語系、`offline.html` 單檔與 MIT 授權、GoatCounter 隔離、雙快取、`history/v001.html` 封存驗證、預覽放行清單、安全區頂距）。
- JS 語法檢查：`app.js`, `locales.js`, `site.js`, `download.js`, `versions.js`, `sw.js`, `version.js`, `tools/smoke.mjs` 全數通過。
- 靜態掃描：71 個唯一 `id`、0 重複、0 寫死根路徑、0 外部 CDN、OG meta 齊全、`docs/KNOWLEDGE.md` 53 行（≤ 150）。
- 無頭 Edge CDP 煙霧測試（測完已刪暫存腳本）：
  - Desktop `1280×800`（zh-TW/EN）與 Mobile `390×844`（zh-TW/EN/AR RTL）：0 水平溢位、`#language` 寬 `155px`、`v002 · Beta` 顯示正確、主按鍵與觸控目標全數可見且 ≥ 44px、0 `console.error` / 0 `pageerror` / 0 HTTP≥400。
  - 核心流程：`schemaVersion === '1'`、損毀 JSON 安全回退 4 條膠帶、翻開評分＋重整還原、只蓋再考一次、拖曳畫膠帶＋`Esc` 取消清除預覽＋完整新增＋復原、紅膜 100% 把手內縮＋55%/6% 切換、R053 分享鍵降級複製＋1.8s Toast 自動淡出、`?` 開說明＋`Ctrl+S` 觸發離線下載、合成 `ErrorEvent` 觸發 `#errorBanner`、`offline.html` `file://` 直接渲染 4 條膠帶並可互動與含 R042 外連。
- 實機待測：iOS Safari / 主畫面安裝頂端留白與觸控拖曳手感、實體手機拍照上傳與旋轉、Android Chrome 安裝與橫向排版、GitHub Pages 線上 `v002` 與 CI 執行結果。

## 已知限制與下一步
- Beta 期已知限制：無 OCR 自動偵測、無多頁 PDF 匯入、16 語系應用內文案暫回退英文。
- 下一步：待協調者同步 `webApps` 至 `v002`；使用者體驗回饋後再決定是否補齊 16 語系轉正、增加去黃／對比濾鏡滑桿或匯出挖空測驗圖。
