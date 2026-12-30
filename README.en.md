# StillMai Beta

[繁體中文](README.md) · [English](README.en.md) · [Changelog](CHANGELOG.md)

Search songs, charts and exact chart constants for **maimai International** and **CHUNITHM International**. v2.0 Beta adds full-screen title localization and a live song card designed for phone screens.

[maimai test site](https://ocr.ericishere.qzz.io/) · [CHUNITHM test site](https://ocr.ericishere.qzz.io/chunithm.html) · [GitHub repository](https://github.com/eric-is-here-lab/StillMai-Beta)

## v2.0 Beta · Full-screen title localization

The separate **Auto Detect** camera mode locates the title in the song-select screen and runs one OCR pass on the detected region. A live result card shows the cover, song details and chart levels. The original cyan-guide scanner and image-upload workflow remain available.

## v1.0.2 · Keep live matches visible

Keep live camera matches visible and show upload candidates below the raw OCR details.

## v1.0.1 · OCR details panel fix

The raw OCR panel shows when recognition is pending, finds no text or fails. Detected lines show confidence and coordinates even when no song matches.

## v1.0.0 · Faster repeat scans

Closing the scanner stops the camera immediately. Reopen the camera or upload an image on the same page within five minutes to reuse the loaded engine. The benchmark shows **已重用引擎 · model load 0 ms** and reports inference time separately.

- The camera and OCR engine start together. ONNX engines load the runtime and model files in parallel.
- Tesseract uses `tessdata_fast` 4.1.0 for Japanese, Simplified Chinese, Traditional Chinese and English. The faster models can affect recognition accuracy.
- Switching engines, leaving the page or keeping the dialog closed for five minutes releases the engine. The next scan initializes it again.

## Features

- Search songs by title, artist, genre, or version
- Filter by genre, version, chart type, difficulty, and exact constant
- Show all Standard/DX charts with exact internal constants
- Show chart version and note counts
- Search-result cards use official cover art as full-card backgrounds
- Live-camera OCR with continuous scanning and an inline matched-song card
- Full-screen Auto Detect with title localization and one OCR pass per frame
- Responsive live song card with cover, artist, BPM and nominal and exact chart levels
- Optional detection overlay with scan regions, confidence and processing timings
- Optional screenshot upload to compare OCR engines on the same image
- Fills the preview with a centered camera crop and scans only the area inside the cyan guide
- Fully static deployment; no backend, database, or account required

## Song data

Each game page shows its source update time in Hong Kong time. The refresh workflow keeps International charts from [ArcadeSongs maimai](https://arcade-songs.zetaraku.dev/maimai/) and [ArcadeSongs CHUNITHM](https://arcade-songs.zetaraku.dev/chunithm/). Song data updates independently of the app version.

## Files

| File | Purpose |
|---|---|
| `index.html` and `chunithm.html` | Game pages with embedded International song data |
| `maidata.js` and `chunithmdata.js` | Standalone copies of the song data |
| `js/ocr-provider.js` | Engine lifecycle and common recognition results |
| `js/ocr-worker.js` | ONNX inference, model downloads and caching |
| `.scripts/refresh-data.mjs` | Regenerates both datasets |
| `.scripts/verify-complete.mjs` | Validates data, scripts, OCR assets and scan geometry |
| `.github/workflows/refresh-data.yml` | Schedules updates and supports manual refreshes |

## Architecture

The application is intentionally dependency-light at runtime:

- No frontend framework or build step
- No backend
- No database
- No server-side processing
- Browser-loaded ONNX Runtime Web for PP-OCR, with Tesseract.js as the legacy/baseline engine
- Official cover images are loaded directly from ArcadeSongs' public CDN

The game interface and data remain embedded in each page, while the OCR provider and worker are separate static files that must be published beside the HTML pages.

## Song Data Schema

Each song contains:

```json
{
  "title": "string",
  "artist": "string",
  "category": "official genre",
  "imageName": "cover file name",
  "version": "release version",
  "releaseDate": "YYYY-MM-DD",
  "bpm": 120,
  "sheets": []
}
```

Each sheet/chart contains:

```json
{
  "type": "std | dx | utage",
  "difficulty": "basic | advanced | expert | master | remaster",
  "level": "nominal level such as 14+",
  "levelValue": "nominal numeric mapping",
  "internalLevel": "exact constant string",
  "internalLevelValue": 14.8,
  "version": "chart version",
  "noteCounts": {
    "tap": 0,
    "hold": 0,
    "slide": 0,
    "touch": 0,
    "break": 0,
    "total": 0
  }
}
```

## Exact Chart Constants

Mai Score displays **exact internal constants**, not nominal level mappings.

The precedence is:

```js
function exactLevel(chart) {
  return chart.internalLevelValue != null
    ? Number(chart.internalLevelValue)
    : Number(chart.levelValue);
}
```

This matters because nominal `+` levels are not always `.6`, and non-plus levels are not always `.0`.

Examples:

| Nominal level | Exact constant |
|---:|---:|
| `6` | `7.5` |
| `9+` | `9.8` |
| `10+` | `10.7` |
| `12` | `12.4` |
| `14+` | `14.8` |

The level filter is built from `internalLevelValue` and includes exact values such as `7.1`, `9.8`, `13.8`, and `14.1`.

## Version Ordering

Versions are sorted by the earliest `releaseDate` among songs in each version:

```js
const firstDate = version => maidata.songs
  .filter(song => song.version === version)
  .map(song => song.releaseDate || "9999-12-31")
  .sort()[0];
```

Alphabetical order is used only as a tie-breaker.

## Search and Filtering

Search is case-insensitive and token-based. Every whitespace-separated query token must match the combined searchable text:

- Song title
- Artist
- Genre/category
- Version

Chart filters require at least one chart to satisfy all selected conditions:

- Genre
- Version
- Chart type (`Standard` or `DX`)
- Difficulty
- Exact constant

## Cover Art

Cover images are loaded on demand from:

```text
https://dp4p6x0xfi5o9.cloudfront.net/maimai/img/cover/{imageName}
```

Cards use:

- Full-card background image
- `object-fit: cover`
- Dark gradient overlay for readable text
- `loading="lazy"`
- `decoding="async"`

No cover files are bundled in this repository.

## OCR Implementation

### Live Camera Mode

Live OCR uses:

```js
navigator.mediaDevices.getUserMedia({
  video: {
    facingMode: "environment",
    width: { ideal: 960 },
    height: { ideal: 540 }
  }
});
```

The scanner:

1. Opens a rear/environment camera when available
2. Shows a solid cyan box to help you frame the full song title
3. Captures only the area inside the box to an offscreen canvas
4. Runs one OCR pass per capture while the camera is open
5. Matches recognized text against the song database
6. Shows the best match as an inline card under the camera
7. Shows Standard chart levels first and DX chart levels beneath them
8. Automatically updates when another song is recognized
9. Keeps the last recognized result card until a different song is recognized
10. Stops the camera when you press **關閉**

### Image Upload Mode

Image upload mode is useful when live-camera OCR is unreliable.

It:

1. Accepts a captured photo or screenshot
2. Creates an `ImageBitmap`
3. Checks up to two title-focused crops
4. Shows up to five candidate songs
5. Lets the user select the intended match

### OCR engines and comparison

The OCR engine selector is available on both maimai and CHUNITHM pages. For A/B testing, upload a screenshot, then switch engines in the open preview dialog; each selection automatically re-runs on the retained image. The **Re-run OCR** button below the search field repeats the current image with the selected engine. Live camera scanning also supports engine switching while it is open.

- `ppocr-v6-small` — PP-OCRv6 Small, multilingual default (Japanese, Chinese, and English)
- `meikiocr` — MeikiOCR text detection and per-character recognition trained on Japanese game screens (horizontal text only)
- `rapidocr` — RapidOCR inference flow using a PP-OCRv5 detector and PP-OCRv3 Japanese recognizer
- `tesseract` — Tesseract.js multilingual baseline using [tessdata_fast 4.1.0](https://github.com/tesseract-ocr/tessdata_fast/tree/4.1.0)

The comparison panel shows model loading time, inference time and the active backend. Expand **原始辨識行與信心度／座標** to inspect recognized lines, confidence scores and bounding boxes.

The ONNX worker downloads model files on demand and caches them through the browser Cache API. PP-OCRv6 and RapidOCR use `ppu-paddle-ocr/web` with WASM and load each recognizer’s dictionary from its own `inference.yml`. MeikiOCR outputs Unicode code points directly and tries WebGPU before falling back to WASM. Tesseract.js caches its language files separately.

Worker and module URLs resolve relative to the page so project subpaths work on GitHub Pages. The MeikiOCR runtime uses one WASM thread when the page lacks cross-origin isolation.

Pinned model revisions used by the worker:

- PP-OCRv6 Small det `28fe5895c24fd108c19eb3e8479f4ab385fbfc62`, rec `b8f84f0b80c529de40b4fbb3544b84fa7233a513`
- MeikiOCR detector `a9cffa4f60cbf72ddb87edf19c6f98a01cd042e6`, recognizer `a28cf5874dc2438ebb1c86336be26bcec51e3375`
- RapidOCR PP-OCRv5 detector `d19f569c677b3b883276a901a2cefe1aaf0e36a6`, Japanese recognizer `1c772b3dd782e6ac4e61aba8bfe9683bee3334fc`

The camera image is center-cropped to fill the preview without stretching. The solid cyan guide covers the center 92% of the visible preview width and 20% of its height. Each scan maps the guide back to camera pixels, including after rotation.

### Text Normalization

Recognized text is normalized before matching:

```js
function normalizeText(value) {
  return Array.from(String(value || "").toLowerCase())
    .filter(character => /[\p{L}\p{N}]/u.test(character))
    .join("");
}
```

This preserves Unicode letters and numbers while removing spaces, punctuation, and symbols.
The normalizer also maps common OCR-confused characters such as `ø` to `o`, `æ` to `ae`, `œ` to `oe`, and `ß` to `ss`.

### Song Matching

Matching supports:

- Exact normalized song title match
- Song title substring match
- Song title prefix match
- Bounded Levenshtein distance

The title-only bounded threshold is:

```js
Math.max(1, Math.floor(title.length * 0.15))
```

A result is accepted only when its normalized score is at least `0.75`.

For image upload mode, the top five accepted candidates are shown. Live mode uses the highest-confidence candidate.

## Browser Requirements

Mai Chuni Score requires a modern browser supporting the following features.

- ES2017+
- `dialog`
- `fetch`
- `ImageBitmap`
- `MediaDevices.getUserMedia`
- `AsyncFunction`
- `Worker`, `OffscreenCanvas`, and `createImageBitmap` for PP-OCR
- Cache API for ONNX model downloads and persistent storage

Camera OCR additionally requires:

- A secure HTTPS context or localhost
- Browser camera permission
- A camera device

## Local Development

The site remains static and requires no build step. Serve it from localhost or HTTPS for the OCR module and Web Worker; opening it directly with `file://` can block workers:

```powershell
python -m http.server 8000
```

Open [maimai](http://localhost:8000/index.html) or [CHUNITHM](http://localhost:8000/chunithm.html). Run `node .scripts/verify-complete.mjs` to check both pages and datasets.

## GitHub Pages Deployment

Publish the repository root from `main`. Include both HTML pages, both data files and the `js/` directory. The test site uses [ocr.ericishere.qzz.io](https://ocr.ericishere.qzz.io/).

## Automatic Data Refresh

The `Refresh song data` GitHub Actions workflow checks both games for updates:

1. Scheduled daily at 10:17 Hong Kong time (`02:17 UTC`)
2. Downloads the current ArcadeSongs data for maimai and CHUNITHM
3. Filters to International songs and charts
4. Regenerates the embedded dataset and standalone JavaScript copy for each game
5. Validates the dataset metadata, chart types, embedded/standalone consistency, and inline JavaScript syntax
6. Commits and pushes the generated files only when the data has changed
7. Requests a GitHub Pages build when the refreshed branch is the Pages source

Scheduled workflows run from the GitHub default branch. Use that branch as the Pages source so scheduled refreshes update the published site. The dates shown on the site come from ArcadeSongs and advance when the source publishes new data.

The workflow can also be run manually from the repository Actions tab using the `workflow_dispatch` trigger.

To refresh the dataset locally, run:

```powershell
node .scripts/refresh-data.mjs
node .scripts/verify-refresh.mjs
```

## Known Limitations

- OCR accuracy depends on lighting, camera focus, font, and screen glare.
- Song covers require internet access and availability of the ArcadeSongs CDN.
- First use requires a network connection for the runtime and selected model files.
- PP-OCR currently uses single-threaded WASM on GitHub Pages. Performance depends on the device and screenshot size.
- The dataset refreshes automatically once per day through the scheduled GitHub Actions workflow.
- Some official source data may include null chart versions or note counts.

## Data and Attribution

- Song, chart, cover and constant data from [ArcadeSongs maimai](https://arcade-songs.zetaraku.dev/maimai/) and [ArcadeSongs CHUNITHM](https://arcade-songs.zetaraku.dev/chunithm/)
- OCR runtime: [ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/) and optional [Tesseract.js](https://tesseract.projectnaptha.com/)
- PP-OCRv6 Small detector and recognizer: [detector](https://huggingface.co/PaddlePaddle/PP-OCRv6_small_det_onnx) · [recognizer](https://huggingface.co/PaddlePaddle/PP-OCRv6_small_rec_onnx)
- MeikiOCR (Apache-2.0): [source](https://github.com/rtr46/meikiocr) · [detector](https://huggingface.co/rtr46/meiki.text.detect.v0) · [recognizer](https://huggingface.co/rtr46/meiki.txt.recognition.v0)
- RapidOCR browser model sources: [PP-OCRv5 detector and dictionary](https://huggingface.co/opticsWolf/rapidocr-ppocrv5-onnx) · [Japanese recognizer](https://huggingface.co/tobiichioriguchi/japan_PP-OCRv3_mobile_rec_onnx)
- The dataset and cover images belong to their respective sources and rights holders.
- This project is intended for personal reference and educational use.
