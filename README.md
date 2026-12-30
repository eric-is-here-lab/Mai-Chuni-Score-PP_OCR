# StillMai Beta

[繁體中文](README.md) · [English](README.en.md) · [更新紀錄](CHANGELOG.md)

搜尋 **maimai 國際版**與 **CHUNITHM 國際版**的歌曲、譜面及精確定數。v2.0 Beta 加入全畫面自動定位歌名及行動裝置即時歌曲卡片。

[maimai 測試站](https://ocr.ericishere.qzz.io/) · [CHUNITHM 測試站](https://ocr.ericishere.qzz.io/chunithm.html) · [GitHub 儲存庫](https://github.com/eric-is-here-lab/StillMai-Beta)

## v2.0 Beta · 全畫面歌名自動定位

新增獨立的「自動辨識」相機模式，會先定位選曲畫面中的歌名位置，再以一次 OCR 掃描辨識。結果卡片會顯示封面、歌曲資料及各難度定數。原有青色框相機掃描及圖片上傳流程照常使用。

## v1.0.2 · 保留即時辨識結果

相機辨識的歌曲卡片維持可見，上傳圖片的候選歌曲會排在原始辨識行下方。

## v1.0.1 · 原始辨識行顯示修正

展開「原始辨識行與信心度／座標」時，面板會顯示等待狀態、未偵測到文字的提示或錯誤原因。偵測到文字後，即使沒有符合的歌曲，也能查看原文、信心度與座標。

## v1.0.0 · 加快再次辨識

關閉掃描器後，相機會立即停止。五分鐘內在同一頁面再次開啟相機或上傳圖片，即可重用已載入的引擎。當效能欄顯示「已重用引擎 · model load 0 ms」，推論時間仍會另外計算。

- 首次掃描時，相機和 OCR 同時啟動。ONNX 引擎會並行載入模型與執行環境。
- Tesseract 改用 `tessdata_fast` 4.1.0，支援日文、簡體中文、繁體中文及英文。快速模型可能影響辨識準確度。
- 切換引擎、離開頁面或關閉辨識視窗滿五分鐘後，下一次使用時需要重新初始化。

## 功能

- 在 maimai 與 CHUNITHM 頁面搜尋歌名、藝術家、分類及版本
- 依譜面類型、難度與精確定數篩選
- 顯示譜面版本、音符數、封面及詳細資料
- 使用裝置相機連續掃描歌名
- 使用「自動辨識」全畫面定位歌名，無需對準青色框
- 即時顯示封面、藝術家、BPM、難度與精確定數
- 上傳截圖並保留圖片，在不同 OCR 引擎之間重新辨識
- 展開偵測詳情檢視定位範圍、辨識信心度及處理時間
- 顯示 OCR 模型載入時間、推論時間、執行後端、信心度與偵測框
- 相機畫面等比例置中裁切，填滿預覽；OCR 只讀取青色實線框內的區域
- 不需要後端、資料庫或前端建置工具

## 網站頁面

| 頁面 | 用途 |
|---|---|
| `index.html` | maimai 國際版歌曲與譜面搜尋 |
| `chunithm.html` | CHUNITHM 國際版歌曲與譜面搜尋 |

兩個頁面都包含搜尋、篩選、相機 OCR、圖片上傳及引擎比較功能，並可互相切換。

## 技術架構

本專案是 vanilla HTML、CSS 與 JavaScript，沒有 bundler，也沒有 build step。歌曲資料直接嵌入各頁面的 `<script>`，並另存為可重用的資料檔案。

### 歌名自動定位

「自動辨識」模式以 maimai 選曲畫面的固定版面作為先驗，直接在相機來源影格中搜尋中央歌曲卡片下半部的歌名欄。程式先將這個搜尋區縮小至 96 像素寬的代理影像，逐列計算亮度直方圖與背景分位數，再檢查前景與背景的亮度差、文字墨跡比例、水平明暗轉換數、背景均勻程度及色彩特徵。連續符合條件的列會合併成文字帶，依高度、強度和相鄰行間距選出歌名帶，並可把下方較小的藝術家文字帶分開。大範圍高亮反光會先標記，避免被當成文字列或把藝術家行錯判為歌名。

定位成功時，系統依文字帶的邊界和比例留白形成 OCR 裁切框；若畫面品質或版面特徵不足以找到文字帶，就使用歌名預期垂直位置附近的較大備援裁切框。裁切以高品質縮放到 96 像素高，並以軟灰階及分位數對比拉伸抑制背景、保留字形。每個影格只呼叫一次既有 OCR provider，避免為不同候選位置重複推論。

OCR 行會先做 NFKC 正規化，排除難度、BPM、成績等介面資訊，再交給既有歌曲比對器。候選歌曲按比對分數、OCR 信心度、文字框高度及其相對歌名帶的位置排序；短於歌曲標題一半的局部匹配不採用。同一首歌需連續兩個影格成為最佳候選才確認，並容許短暫漏讀一個影格，以降低動畫或單幀誤讀造成的跳動。定位和 OCR 使用來源影格像素座標，診斷框最後再投影到置中裁切、可能鏡像的相機預覽座標。此方法依賴選曲畫面的版面與歌名欄色彩／亮度特徵，並非通用場景中的任意文字物件偵測器。

定位器實作於 `js/auto-detect.js`，包含搜尋區、文字帶偵測、裁切、影像前處理、候選排序、跨影格確認及預覽框投影；`index.html` 負責相機模式、OCR provider 與歌曲資料的整合。

| 檔案 | 用途 |
|---|---|
| `index.html` | maimai 完整單頁應用程式與內嵌資料 |
| `chunithm.html` | CHUNITHM 完整單頁應用程式與內嵌資料 |
| `maidata.js` | maimai 獨立資料集 |
| `chunithmdata.js` | CHUNITHM 獨立資料集 |
| `js/ocr-provider.js` | 統一 OCR provider 介面與引擎生命週期 |
| `js/ocr-worker.js` | PP-OCR Web Worker、ONNX Runtime 初始化、模型下載與快取 |
| `.scripts/refresh-data.mjs` | 從 ArcadeSongs 下載並產生兩個資料集 |
| `.scripts/verify-complete.mjs` | 執行完整靜態檢查，包含頁面連結與 OCR 資產 |
| `.github/workflows/refresh-data.yml` | 每日資料更新及可手動觸發的 GitHub Actions workflow |

封面圖由 ArcadeSongs 公開 CDN 按需載入，並不打包在儲存庫中。

## OCR 引擎

搜尋面板中的「OCR 引擎」選單，以及圖片預覽視窗中的比較選單，提供四個選項：

- `ppocr-v6-small`：PP-OCRv6 Small，多語言（日文、中文、英文），預設引擎
- `meikiocr`：MeikiOCR，針對日文遊戲畫面訓練的文字偵測與逐字辨識模型（只處理橫向文字）
- `rapidocr`：RapidOCR 推論流程，使用 PP-OCRv5 偵測器與 PP-OCRv3 日文辨識模型
- `tesseract`：Tesseract.js，多語言 `jpn+chi_sim+chi_tra+eng`，舊版／基準引擎

`js/ocr-provider.js` 將不同引擎統一為 `init(onProgress)`、`recognize(imageSource)` 與 `dispose()` 生命週期。辨識結果會轉成共用的文字行格式：

```js
{
  text: "歌曲名稱",
  confidence: 0.95,
  bbox: { x: 10, y: 20, width: 300, height: 48 }
}
```

頁面會將文字行正規化後交給既有的歌名比對器，支援完全相同、子字串、字首及受限 Levenshtein 距離比對。

### 模型執行方式

- PP-OCRv6、MeikiOCR、RapidOCR 都在瀏覽器 Web Worker 使用 `onnxruntime-web` 推論；PP-OCR 與 RapidOCR 模型由 `ppu-paddle-ocr/web` 執行
- 權重只在首次選擇相應引擎時下載，不提交至 Git 或 Git LFS
- PP-OCRv6 與 RapidOCR 會從各自 `inference.yml` 讀取字符字典；MeikiOCR 直接輸出 Unicode 字碼，不需要字典
- 模型與 YAML 透過瀏覽器 Cache API 快取；切換回已下載的引擎時可重用
- 切換引擎前會銷毀舊 provider、Worker 與 ONNX session

目前模型使用固定 Hugging Face revision：

| 引擎 | Detector | Recognizer | 字典設定 |
|---|---|---|---|
| PP-OCRv6 Small | [ONNX](https://huggingface.co/PaddlePaddle/PP-OCRv6_small_det_onnx/resolve/28fe5895c24fd108c19eb3e8479f4ab385fbfc62/inference.onnx) | [ONNX](https://huggingface.co/PaddlePaddle/PP-OCRv6_small_rec_onnx/resolve/b8f84f0b80c529de40b4fbb3544b84fa7233a513/inference.onnx) | [inference.yml](https://huggingface.co/PaddlePaddle/PP-OCRv6_small_rec_onnx/resolve/b8f84f0b80c529de40b4fbb3544b84fa7233a513/inference.yml) |
| MeikiOCR | [960×544 ONNX](https://huggingface.co/rtr46/meiki.text.detect.v0/resolve/a9cffa4f60cbf72ddb87edf19c6f98a01cd042e6/meiki.text.detect.v0.1.960x544.onnx) | [960×32 ONNX](https://huggingface.co/rtr46/meiki.txt.recognition.v0/resolve/a28cf5874dc2438ebb1c86336be26bcec51e3375/meiki.text.rec.v0.960x32.onnx) | 不需要（Unicode 字碼） |
| RapidOCR (Japanese) | [PP-OCRv5 ONNX](https://huggingface.co/opticsWolf/rapidocr-ppocrv5-onnx/resolve/d19f569c677b3b883276a901a2cefe1aaf0e36a6/ppocrv5_det_infer.onnx) | [Japanese PP-OCRv3 ONNX](https://huggingface.co/tobiichioriguchi/japan_PP-OCRv3_mobile_rec_onnx/resolve/1c772b3dd782e6ac4e61aba8bfe9683bee3334fc/inference.onnx) | [inference.yml](https://huggingface.co/tobiichioriguchi/japan_PP-OCRv3_mobile_rec_onnx/resolve/1c772b3dd782e6ac4e61aba8bfe9683bee3334fc/inference.yml) |

圖片辨識完成後可展開「原始辨識行與信心度／座標」檢視結果；「重新辨識目前圖片」可在不重新上傳的情況下比較同一張截圖。

MeikiOCR 與 RapidOCR 在此設定使用日文辨識模型，不是日中英通用模型；PP-OCRv6 Small 與 Tesseract.js 保留作多語言選項。RapidOCR 的日文 recognizer 是 PP-OCRv3 Japanese，detector 使用 RapidOCR 的 PP-OCRv5 ONNX 轉換模型。

### GitHub Pages 相容性

GitHub Pages 不提供自訂 COOP/COEP headers，因此未處於 `crossOriginIsolated` 時，Worker 將 `ort.env.wasm.numThreads` 設為 `1`。目前 PP-OCR 預設使用 WASM，並使用相對於目前頁面的 module/worker 路徑，可在專案子路徑運作。ONNX Runtime Web 的 WASM 執行階段由固定 CDN 路徑提供。

## 資料集與更新

資料來源：[ArcadeSongs maimai](https://arcade-songs.zetaraku.dev/maimai/) 與 [ArcadeSongs CHUNITHM](https://arcade-songs.zetaraku.dev/chunithm/)。頁面優先使用 `internalLevelValue`，缺少時才回退至 `levelValue`。

`.github/workflows/refresh-data.yml` 排定每日香港時間 10:17（02:17 UTC）檢查兩款遊戲，只有來源有變更時才提交產生的 HTML 與資料檔案；workflow 也可透過 `workflow_dispatch` 手動執行。

本機更新資料：

```powershell
node .scripts/refresh-data.mjs
node .scripts/verify-refresh.mjs
```

## 本機開發與驗證

這是靜態網站，不需要安裝 npm 套件。請使用 localhost 或 HTTPS 提供檔案；直接以 `file://` 開啟可能會阻擋 ES module、Web Worker 或相機 API。

```powershell
python -m http.server 8000
```

開啟 `http://localhost:8000/index.html` 或 `http://localhost:8000/chunithm.html`。

推送前執行：

```powershell
node .scripts/verify-complete.mjs
git diff --check
```

### 相機無法開啟

相機 API 只在安全來源可用：GitHub Pages 的 HTTPS、localhost，或其他 HTTPS 網站。若頁面顯示 `mediaDevices` 未定義，通常代表使用了 `file://`、非 HTTPS 網址，或瀏覽器不支援相機 API；請改用 HTTPS/localhost、允許相機權限，或改用「上傳圖片辨識」。程式也會顯示較具體的權限、找不到裝置及不支援提示。

## GitHub Pages 部署

此儲存庫沒有 bundler 或部署輸出目錄。請在 GitHub repository 的 **Settings → Pages** 設定來源分支與 `/ (root)` 路徑，然後發布目前分支的靜態檔案。至少要包含：

```text
index.html
chunithm.html
maidata.js
chunithmdata.js
js/ocr-provider.js
js/ocr-worker.js
```

請使用 Pages 設定頁顯示的網址，不要把 ONNX 權重加入提交；模型會由瀏覽器向上述 Hugging Face `resolve/<revision>/` URL 延遲下載。

## 已知限制

- OCR 準確度受字體、解析度、反光、對焦及裁切範圍影響
- 首次使用時需要下載模型。ONNX 模型存入 Cache API，Tesseract 語言檔由 Tesseract.js 另行快取
- GitHub Pages 預設使用單執行緒 WASM，速度取決於裝置與圖片大小
- 封面圖與模型需要網路連線，且依賴第三方 CDN 可用性
- 相機模式需要 HTTPS 或 localhost、相機權限及可用鏡頭

## 出處與授權

- 歌曲、譜面、定數與封面資料：[ArcadeSongs](https://arcade-songs.zetaraku.dev/)
- OCR 執行階段：[ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/)、[ppu-paddle-ocr](https://www.npmjs.com/package/ppu-paddle-ocr) 及 [Tesseract.js](https://tesseract.projectnaptha.com/)
- PP-OCRv6 Small：[偵測模型](https://huggingface.co/PaddlePaddle/PP-OCRv6_small_det_onnx)、[辨識模型](https://huggingface.co/PaddlePaddle/PP-OCRv6_small_rec_onnx)
- MeikiOCR（Apache-2.0）：[原始專案](https://github.com/rtr46/meikiocr)、[偵測模型](https://huggingface.co/rtr46/meiki.text.detect.v0)、[辨識模型](https://huggingface.co/rtr46/meiki.txt.recognition.v0)
- RapidOCR：[PP-OCRv5 偵測模型及字典](https://huggingface.co/opticsWolf/rapidocr-ppocrv5-onnx)、[日文辨識模型](https://huggingface.co/tobiichioriguchi/japan_PP-OCRv3_mobile_rec_onnx)

資料、封面與模型依各自來源的授權及權利人所有。本專案僅供個人參考與教育用途。
