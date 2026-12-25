# MaskStudy 交接紀錄

## 目標與使用情境
- 考前極速背誦工具：將紙本紅字講義拍照（或使用內建雙科高解析範例），3 秒內以「馬卡龍挖空膠帶」或「日本文具暗記紅膜（`mix-blend-mode: multiply`）」進行主動回憶測驗，免登入、免建卡組、純前端離線運行。
- 目標裝置：全裝置（行動裝置優先，並完整支援桌面滑鼠與鍵盤）。

## 施工前查核與適用條件
- **查核日期**：2026-12-25
- **授權依據**：使用者於當次對話全權授權一條龍實作、自動化驗收、本機 Git 提交、建立/推送公開 GitHub Repo、部署 GitHub Pages、登記 Local 與同步公開清單 `webApps`，標記 `v001 · Beta` 試作首發。
- **規範基準**：完整閱讀 `C:\projects\webApp\AGENTS.md`、`webapp-kit/AGENTS.md`、`publishing.md`、`design.md`、`languages.md`、`legal.md`、`12-maskstudy.md` 與 `12-maskstudy.html`。
- **適用／不適用項目**：
  - 分享歸類（R053）：互動測驗型，分享鍵置於主頁頂列（僅分享官方網址＋語系）。
  - Siri 捷徑（R035/R038）：不適用（未提供預製捷徑）。
  - 多份安裝：單一工具已支援雙科內建＋自訂上傳照片並各自持久化膠帶，尚無獨立多組專案管理需求；未來若需分科目收藏可再評估。
  - 無聲音訊防休眠（R020）：未使用任何無聲或常駐音訊，僅在使用者操作當下以 WebAudio 合成短促提示音（預設可靜音）。
  - Beta 標記（`publishing.md`）：`version.js` 維持 `v001`，頁首顯示 `v001 · Beta`，公開清單加上 `data-beta`；主介面完成繁中＋英文，其餘 16 語系應用文案於轉正前補齊。

## 檔案分工、資料保存、版本與快取機制
- `index.html` / `style.css` / `app.js` / `locales.js`：主介面、文具手帳視覺與光學紅膜樣式、核心互動與 `localStorage` 持久化、18 語系殼層＋繁中/英文應用文案。
- `version.js`：`const RELEASE = 'v001';`（預覽／發布／清單統一來源）。
- `site.js` / `sw.js` / `download.js` / `versions.js`：瀏覽器與獨立安裝版快取隔離、手動更新、離線單檔下載（Ctrl+S / ⌘S / 問號）、歷史版本按需讀取、GoatCounter `/mask-study/` 固定路徑統計。
- `offline.html`：由 `node tools/offline.mjs`（或 `prepare-preview.mjs`）產製之獨立單檔離線版。
- `icons/app-180.png`, `app-192.png`, `app-512.png`：由 `tools/icons.mjs` 原創繪製。
- `localStorage` 鍵均加上 `mask-study.` 前綴：`language`, `sound`, `mode`, `subMode`, `tapeColor`, `preset`, `redHeight`, `redOpacity`, `tapes.bio`, `tapes.law`, `tapes.custom`, `customImg`（≤ 1.2 MB 壓縮 JPEG，超額自動忽略不報錯）。

## 單檔離線版產生與驗收、授權和素材來源
- `offline.html` 內嵌完整 CSS、JS 與 MIT `LICENSE`，排除 `site.js`/`download.js`/`versions.js` 與統計程式碼；僅保留 R042 頁尾外連 `https://peterkuo.github.io/webApps/`（使用者主動點擊才連線）。
- `tools/history.mjs` 與 `tools/verify.mjs` 僅針對該筆確切 R042 連結做放行，其餘外連或 `fetch` 一律擋下。
- 全數程式、圖示、向量範例講義與 WebAudio 音效皆為原創，無外部 CDN、無外部圖片、無字型檔。詳見 `docs/RIGHTS.md`。

## 本次更新的通用偏好與範本同步狀態
- 依據最新 `webapp-kit` 範本建立，`.webapp-kit` 基準與 `docs/WEBAPP-RULES.md` 快照完整保留。

## 本機預覽、測試、建置及發布指令
```sh
node tools/icons.mjs          # 僅修改圖示設計時重跑
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
node tools/publish.mjs        # 需於乾淨 main 且遠端已確認
```

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 儲存庫：`https://github.com/peterkuo/mask-study`（公開）
- 分支與 Pages 來源：`main` 根目錄 `/`
- 正式網址：`https://peterkuo.github.io/mask-study/`
- 統計端點：`https://taione.goatcounter.com/count?p=/mask-study/&t=mask-study`

## 共用 webApps.html 與 GitHub 公開 webApps 目錄狀態
- **Local 測試清單**：已登記 `mask-study`（顯示名：`紅膜挖空`）並刷新 `webapp-kit/webApps.html`（`http://192.168.1.25:4417/mask-study/`，版號 `v001`）。
- **GitHub Repo 與 Pages**：公開儲存庫 `https://github.com/peterkuo/mask-study`（`main` 分支，產品首發提交 `ae6cb7b`）；GitHub Pages 部署 `8833877663`（`pages/builds/latest`：`built`，31.3s），`https_enforced: true`。
- **公開目錄 `webApps`**：已同步至 **`v119`**（提交 `21fe555`，第 54 款、`data-beta`、18 語系名稱與簡介、分類 `writingTools`、關鍵字搜尋、EN/繁中介紹頁與 SVG 卡片、`sitemap.xml`），`webApps` 36/36 測試全過，Pages 最新建置 **`built`**（28.7s）。
- **主站 `sitemap-sync` 狀態**：`pending`（因本機 DNS 解析 `peterkuo.github.io` 逾時，無法於此環境直接抓取驗證，待網路恢復後可於乾淨 `webApps` `main` 重跑 `node tools/publish.mjs` 補驗證）。
- **正式站直接抓取限制**：本環境目前直連 `peterkuo.github.io:443` 逾時（`/mask-study/` 與 `/webApps/` 皆同，`nslookup` 解析為 `202.39.62.156`），故線上驗證以 GitHub API Pages 建置與部署成功回條為準，待外部或手機網路直接開啟核對畫面與 GoatCounter `/mask-study/` 請求。

## 已測項目與結果、實機待測項目
- `node --test tools/verify.mjs`：18/18 PASS（含 18 語系、單檔離線與 MIT 授權、GoatCounter 路徑隔離、Service Worker 雙快取、預覽放行清單、18 語系目錄名稱、歷史封存防護、安全區頂距）。
- `node --check`（所有 JS 檔）：全數通過；HTML 共 68 個唯一 `id`、0 重複、0 寫死根路徑。
- 無頭 Edge Playwright 煙霧與互動 E2E：Desktop `1280×800` 與 Mobile `390×844`（含 EN 與 AR RTL）無水平溢位、`#language` 寬 `155px`、0 `console.error` / 0 `pageerror` / 0 失敗請求；完整走通「膠帶挖空翻開/評分/只蓋再考一次/全掀全蓋 → 民法切換/拖曳畫新膠帶/復原/重整還原 → 紅膜 100%/55%/6% 且把手不裁切 → 本地照片上傳/旋轉 90°/移除 → 說明視窗與 R042 外連/離線單檔下載 → `offline.html` `file://` 直接操作」。
- 實機待測：iOS Safari / 主畫面安裝頂端清晰度、實體手機拍照上傳與觸控拖曳框選膠帶／紅膜滑片手感、Android Chrome 安裝與橫向排版。

## 已知限制與下一步
- Beta 期已知限制：無 OCR 自動偵測、無多頁 PDF 匯入、非繁中/英文之 16 語系應用內文案暫回退英文。
- 下一步建議（供使用者體驗後微調）：
  1. 若常拍偏黃或暗光紙本，可評估增加簡易「對比／去黃濾鏡」滑桿。
  2. 視需求支援多張上傳講義分頁切換或匯出「挖空測驗圖 PNG」。
  3. 轉正前補齊 16 語系應用文案、移除 `Beta` 標記，並於 iPhone/Android 實機核對頂部留白與拖曳手感。
