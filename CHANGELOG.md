# Mai Chuni Score · 更新紀錄 / Changelog

[繁體中文](README.md) · [English](README.en.md)

版本編號從 **v1.0.0** 開始。日期採用 Git 作者日期。曲庫數量以各次更新時的國際版資料為準。

Version numbering starts at **v1.0.0**. Dates follow Git author dates. Song and chart counts describe each International dataset at the time of the update.

## v2.0 Beta · 全畫面歌名自動定位 / Full-screen title localization

新增獨立「自動辨識」相機模式，定位選曲畫面中的歌名區域，再以一次 OCR 掃描辨識。行動版結果卡片顯示封面、歌曲資料及各難度定數，原有青色框掃描和圖片上傳流程維持可用。

Added a separate Auto Detect camera mode that localizes the title area in a song-select screen before one OCR pass. The mobile result card shows cover art, song details and chart levels. The original cyan-guide scanner and image-upload flow remain available.

## v1.0.2 · 保留即時辨識結果 / Keep live matches visible

相機辨識的原始明細移到歌曲卡片下方。圖片上傳時，原始明細留在文件流程內，候選歌曲會排在明細之後。

Place live OCR diagnostics below the matched song card. Keep upload diagnostics in normal document flow so candidate songs remain visible after them.

## v1.0.1 · 原始辨識行顯示修正 / OCR details panel fix

修正 maimai 與 CHUNITHM 展開「原始辨識行與信心度／座標」時出現空白面板的問題。等候辨識、未偵測到文字或發生錯誤時會顯示提示。即時掃描的明細顯示在固定結果區，上傳圖片的明細顯示在展開按鈕下方。

Fixed the blank raw OCR panel on both game pages. It now shows waiting, no-text and error messages until recognized lines are available. Live scans use the fixed result area. Uploaded images show details directly below the toggle.

## v1.0.0 · OCR 引擎重用 / Faster repeat scans

關閉相機或圖片辨識視窗後，五分鐘內在同一頁面再次使用相同引擎，即可略過初始化。關閉相機會立即停止拍攝。切換引擎或離開頁面時會釋放資源。

Reopen the camera or upload dialog on the same page within five minutes to reuse the selected engine. Closing the camera stops capture immediately. Switching engines or leaving the page releases the engine.

| 日期 / Date | 更新內容 | Changes | Commit |
|---|---|---|---|
| 2026-12-18 | 關閉視窗後保留引擎五分鐘。相機與 OCR 同時啟動，模型與執行環境並行載入。Tesseract 改用快速語言檔。 | Kept one engine ready for five minutes after closing. Camera and OCR start together, model files and runtime load in parallel, and Tesseract uses fast language data. | [278576a](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/278576a8ae4be0d2187cd8c451dacc9ca37eed70) |

## 2026-12 · 多引擎比較與相機修正 / Engine comparison and camera fixes

| 日期 / Date | 更新內容 | Changes | Commit |
|---|---|---|---|
| 2026-12-14 | 相機預覽改為置中填滿，依實際顯示範圍裁切。加入裁切測試，資料更新改為每日香港時間 10:17。 | Filled the preview with a centered crop, tested the guide against camera pixels and moved the daily refresh to 10:17 Hong Kong time. | [32bd2d7](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/32bd2d7ab2a7557439f90ce6c6264c89df331a28) |
| 2026-12-14 | 更新兩款遊戲。maimai 有 1,514 首歌、6,211 張譜面，CHUNITHM 有 1,672 首歌、6,595 張譜面。 | Refreshed maimai to 1,514 songs and 6,211 charts, and CHUNITHM to 1,672 songs and 6,595 charts. | [ba96319](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/ba96319f94f4a8d6c6b85ebc98f74a2064e504e7) |
| 2026-12-14 | 改用青色實線框，依相機影像尺寸調整掃描範圍。 | Replaced the dashed guide with a solid cyan frame aligned to the video image. | [08d27ab](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/08d27ab4a762de97315dd1cf4da4f016c23a86b8) |
| 2026-12-07 | 展開原始辨識行時固定掃描區位置。 | Kept the scanner in place while raw OCR lines update. | [2d62161](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/2d62161a1012db2f69061e4e5939c6ea4249a28d) |
| 2026-12-07 | 將辨識明細疊在結果區上，展開時避免推動下方內容。 | Opened OCR details over the result area to prevent layout shifts. | [f913c02](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/f913c0252f0842af7083429b057bf8a0f30ff293) |
| 2026-12-07 | 固定即時掃描的狀態、效能數據及歌曲卡片高度。 | Reserved space for live status, timings and the song card. | [e129a81](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/e129a8119c2f2129679df36ee9e1c444bf1868eb) |
| 2026-12-07 | 減少 Tesseract 連續辨識期間的視窗跳動。 | Reduced dialog movement as Tesseract refreshed results. | [c13b33d](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/c13b33d2247d032b4a06d95745082b8b0e3ac710) |
| 2026-12-07 | 以 MeikiOCR 取代 NDLOCR-Lite，支援日文遊戲畫面的橫向文字。 | Replaced NDLOCR-Lite with MeikiOCR for horizontal Japanese game text. | [53f5eb8](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/53f5eb84b86ca8def046af03300490dacf138a4f) |
| 2026-12-07 | 合併主分支的搜尋及篩選更新與 OCR 初始化修正。 | Merged the search and filter updates with the OCR startup fix. | [75c1847](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/75c1847fea3b9457244414b4f724e013ea26f0fe) |
| 2026-12-07 | 移除重複的字元表函式，修正 Worker 啟動並顯示載入錯誤及 Tesseract 進度。 | Removed a duplicate function blocking worker startup and surfaced loading errors and Tesseract progress. | [6e55d9c](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/6e55d9cf10d539ca3e805bc62894b136f5c759e9) |
| 2026-12-06 | 合併 PR #3 的版本排序與定數範圍篩選。 | Merged version sorting and range filters in PR #3. | [3a528c1](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/3a528c1036047e3337a917559c92e7922a8c074b) |
| 2026-12-06 | 調整版本排序，加入定數上下限控制。 | Improved game version ordering and added minimum and maximum chart constants. | [b73d417](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/b73d4175c8a3767fcd1e83a30c552d1039b84d78) |
| 2026-12-06 | 合併 PR #2 的精簡搜尋列。 | Merged the compact search bar in PR #2. | [d440ec0](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/d440ec0c1ef0432f4584f53ab6f82b05c1e93f81) |
| 2026-12-06 | 捲動時將搜尋面板縮成精簡列。 | Collapsed the search panel into a compact bar on scroll. | [c675636](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/c675636e8c1d3645de5662dbadfe2357b5fc2f0f) |
| 2026-12-06 | 選單以 NDLOCR-Lite 取代 PP-OCRv5 Mobile，並加入 RapidOCR。 | Replaced PP-OCRv5 Mobile with NDLOCR-Lite in the selector and added RapidOCR. | [d9325a9](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/d9325a9dbe4d75f5e9966b262cda43f24f41c832) |
| 2026-12-06 | 將相片繪至 OffscreenCanvas，修正 PP-OCR 的 getContext 錯誤。 | Drew images onto an OffscreenCanvas to fix the PP-OCR getContext error. | [7987798](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/7987798196933191b25acb5ff4eddeba207fc19d) |
| 2026-12-06 | 將主分支的相機與說明文件更新合併至 OCR 開發分支。 | Integrated camera and documentation changes from main into OCR development. | [59373d9](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/59373d9ba132683ac835c2c5cf82d58c0ffc5b7e) |
| 2026-12-06 | 修正共用 OCR 模組的相對路徑。 | Corrected the relative path to the shared OCR provider. | [6dadf9a](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/6dadf9ad6b79e3b674be35b5e5bffa13969490a4) |
| 2026-12-05 | 合併 PR #1 的相機相容性修正與文件。 | Merged camera compatibility fixes and documentation in PR #1. | [2c8cb7e](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/2c8cb7e9f966c9638d8659583cabec8429ae93af) |
| 2026-12-05 | 改善相機 API 相容性，補上 HTTPS、權限與裝置錯誤提示。 | Improved camera API handling and explained HTTPS, permission and device errors. | [a1495bf](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/a1495bf63fdff7f8567e3728e91e08649d1a4314) |
| 2026-12-05 | 修正進度回呼初始化，讓引擎能正常回報載入狀態。 | Fixed initialization of the OCR progress callback. | [6c27060](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/6c27060f6f35eefadfcb7906cf687039cf7f4f2a) |
| 2026-12-05 | 將測試站網域設為 ocr.ericishere.qzz.io。 | Set the test site domain to ocr.ericishere.qzz.io. | [28a44c9](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/28a44c9c9f910f4b9762506a539a5eb06076799d) |
| 2026-12-05 | 加入 PP-OCRv6 Small、PP-OCRv5 Mobile 與 Tesseract 比較，支援模型快取、重跑截圖、計時與原始辨識行。 | Added browser comparisons of PP-OCRv6 Small, PP-OCRv5 Mobile and Tesseract with model caching, screenshot reruns, timings and raw lines. | [fb9abf9](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/fb9abf9911cf004943b6549bdaeec5d8b45a2bfb) |
| 2026-12-04 | 更新 maimai 資料，收錄 1,506 首歌及 6,177 張譜面。 | Refreshed maimai data covering 1,506 songs and 6,177 charts. | [df89408](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/df894083e1d4193e7e170b807d3bf6d02be8f341) |
| 2026-12-01 | 同步 maimai 資料，收錄 1,506 首歌及 6,177 張譜面。 | Synced maimai data covering 1,506 songs and 6,177 charts. | [ffc2e08](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/ffc2e08f023edd06cb44f2ac43989298068510e7) |

## 2026-11 · 掃描範圍與曲庫更新 / Scan area and song updates

| 日期 / Date | 更新內容 | Changes | Commit |
|---|---|---|---|
| 2026-11-27 | 同步兩款遊戲的曲庫及內嵌資料。 | Updated both games’ song lists and embedded datasets. | [4d49d12](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/4d49d129d6e5f9192cc1b1732a8ac9230fbd8604) |
| 2026-11-22 | 更新 maimai 資料，收錄 1,504 首歌及 6,169 張譜面。 | Refreshed maimai data covering 1,504 songs and 6,169 charts. | [7439c14](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/7439c14181ca14fc0214a5a6306cd399e8c9ac47) |
| 2026-11-19 | 將主分支合併至 OCR-testing，整合雙遊戲頁面及資料更新工具。 | Merged main into OCR-testing, bringing in both game pages and refresh tools. | [93782ce](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/93782ce4a6344f299d3acb7f7ae165fba4cda1bf) |
| 2026-11-19 | 恢復遊戲切換連結，更新 CHUNITHM 資料並加強自動更新檢查。 | Restored the game switch, refreshed CHUNITHM and strengthened refresh checks. | [2f5421f](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/2f5421fd3b43cbdec619903d117cc055f31ee205) |
| 2026-11-19 | 縮小掃描區，優先使用 960×540 影像，每幀只辨識框內一次。 | Narrowed the scan area, requested 960×540 video and ran one pass per captured frame. | [04a6eb2](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/04a6eb2b2b6a6099dc218938f8dbbd6ddff9d1d1) |

## 2026-10 · 歌曲搜尋與即時辨識 / Song search and live OCR

| 日期 / Date | 更新內容 | Changes | Commit |
|---|---|---|---|
| 2026-10-31 | 更新 maimai 至 1,504 首歌及 6,169 張譜面。 | Updated maimai to 1,504 songs and 6,169 charts. | [94d191c](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/94d191c59df0c08dfc53f61029c9701339b9487f) |
| 2026-10-17 | 同步 maimai 資料，收錄 1,497 首歌及 6,147 張譜面。 | Synced maimai data covering 1,497 songs and 6,147 charts. | [655725c](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/655725c655105021d57356190b8e5332c24fde40) |
| 2026-10-16 | 更新 maimai 至 1,497 首歌及 6,147 張譜面。 | Updated maimai to 1,497 songs and 6,147 charts. | [a01413d](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/a01413da4a8b3476fe909334aa78a51aaedbd1c4) |
| 2026-10-12 | 將繁體中文首頁標題更新為 Mai Chuni Score。 | Updated the Traditional Chinese README title to Mai Chuni Score. | [28418bc](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/28418bc08014d7f151fe493ddb3bcf5768d46d43) |
| 2026-10-12 | 將繁體中文設為主要說明文件，另存英文版。 | Made Traditional Chinese the default README and kept a separate English edition. | [ce831be](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/ce831bee513c76fde3c4c696f68850b9a6bbc350) |
| 2026-10-12 | 新增 CHUNITHM 國際版、雙語文件、曲庫自動更新與驗證工具。 | Added CHUNITHM International, bilingual documentation, automated dataset refreshes and validation scripts. | [89747dc](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/89747dcb07c9d4db47a17545cdd408cf3159d062) |
| 2026-10-12 | 將原有 README 標題改為 Mai Chuni Score。 | Renamed the original README to Mai Chuni Score. | [ede9fef](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/ede9fef363b57ce113ef092fce4e65cfd5811f0b) |
| 2026-10-08 | 依可見掃描框擷取影像，修正預覽與辨識區錯位。 | Aligned the OCR crop with the visible scan guide. | [53baab4](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/53baab4fbc6e87a13b12b4a2219ebed9b25b9db1) |
| 2026-10-08 | 改善含特殊字元歌名的正規化與比對。 | Improved matching for song titles containing special characters. | [575c473](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/575c4733c5bd70a5eacf8e7724f9c93f3104cd22) |
| 2026-10-08 | 在連續掃描期間重用 Tesseract Worker。 | Reused the Tesseract worker between frames in a live scan. | [d40cb98](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/d40cb984b5997d637dd0187a3e4eb92bda3002a2) |
| 2026-10-08 | 設定原始站點網域 mai.ericishere.qzz.io。 | Configured the original site domain mai.ericishere.qzz.io. | [1009082](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/1009082568606bc4d2753d0ec154a2f70069106a) |
| 2026-10-08 | 以香港時間顯示資料更新時間。 | Displayed dataset update times in Hong Kong time. | [e3d3e01](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/e3d3e01d92b1b49bf9e527064174055df60a2c23) |
| 2026-10-08 | 簡化掃描控制，保留最近一次的歌曲卡片。 | Simplified scanner controls and kept the latest song card visible. | [d8b7db0](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/d8b7db09564006c6ff09cd9b0e66f13dd2c3655b) |
| 2026-10-08 | 暫時失去辨識結果時繼續顯示歌曲卡片。 | Kept the song card visible through brief gaps in recognition. | [c7ed88f](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/c7ed88f5b020c3d83217de7121b48670bbb9af26) |
| 2026-10-08 | 詳情視窗改用半寬封面。 | Switched song details to a half-width cover layout. | [530a4f4](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/530a4f4f39d13bb794a74d7363cfb75e5a0b98e5) |
| 2026-10-08 | 放大歌曲詳情中的封面。 | Enlarged the cover in song details. | [03b8e2c](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/03b8e2c116174c141195809d2c19b7890508f759) |
| 2026-10-08 | 修正歌曲詳情顯示 undefined 的譜面標籤。 | Fixed an undefined chart label in song details. | [91963b7](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/91963b72215512238e703ead6339d89d5b8aace1) |
| 2026-10-08 | 即時辨識卡片按譜面類型分組顯示難度。 | Grouped levels by chart type on the live result card. | [4658980](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/465898059364ec6a9740e91da9d106cc0a4f1caf) |
| 2026-10-08 | 撤回全寬歌名框，恢復先前寬度。 | Reverted the full-width scan box to its previous width. | [7f814c6](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/7f814c601c25ea3eb183fdc5a75e0e5dbe9f4de4) |
| 2026-10-08 | 將歌名掃描框擴至全寬。 | Expanded the title scan box to full width. | [a46f708](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/a46f708b287398e39376c38d1ff2d63dd9180f68) |
| 2026-10-08 | 將辨識範圍集中於歌名。 | Focused OCR on the song title area. | [7c55aa0](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/7c55aa0da3aad63a180233316426c0a262a30aef) |
| 2026-10-08 | 移除個人成績功能。 | Removed personal score tracking. | [9c9734d](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/9c9734d53f9fa7ef05c102b81d5ae57d94f461d5) |
| 2026-10-08 | 記錄網站架構與實作方式。 | Documented the site architecture and implementation. | [5ee014b](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/5ee014b53c5f91684811f7a735a489d4e44ab9f4) |
| 2026-10-08 | 新增連續掃描及相機下方的即時歌曲卡片。 | Added continuous scanning and an inline result card below the camera. | [59b9bc6](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/59b9bc6fb5750df362276234557cc22fd44203e2) |
| 2026-10-08 | 改善歌名比對，加入圖片上傳。 | Improved title matching and added image uploads. | [a111ed9](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/a111ed974d114ef103786af9d85d9d264fbbba6c) |
| 2026-10-08 | 加入相機歌名辨識。 | Added live camera OCR for song titles. | [f35d607](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/f35d607b75eb71bbffda6684054b74ac52ea91fd) |
| 2026-10-08 | 依發行日期排列遊戲版本。 | Sorted game versions by release date. | [cdbfdcb](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/cdbfdcb5b060c9ce0fdfd9699524e84f14adc38e) |
| 2026-10-08 | 改用譜面內部定數顯示精確難度。 | Displayed exact internal chart constants. | [bd42bfc](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/bd42bfc1233cab5f96963fd5147e0f07af593723) |
| 2026-10-08 | 將歌曲封面設為搜尋卡片背景。 | Used covers as search card backgrounds. | [f120a36](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/f120a3657868839ece769190b1af103e4d3c72f6) |
| 2026-10-08 | 在搜尋結果中加入封面。 | Added cover art to search results. | [eb0c7b0](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/eb0c7b0961e784040a27379381633f6d84a11399) |
| 2026-10-08 | 建立 maimai 國際版搜尋網站，收錄 1,491 首歌及 6,128 張譜面。 | Launched maimai International search with 1,491 songs and 6,128 charts. | [998497b](https://github.com/eric-is-here-lab/Mai-Chuni-Score-PP_OCR/commit/998497bcec6ae9b542cf50879c4bf6ffc6bda5ce) |
