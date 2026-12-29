import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  AUTO_DETECT_CONFIG as config, searchWindow, locateTitle, preprocess, rankTitles,
  confirmTitle, toFrameBox, projectBox, recognizeAutoFrame,
} from '../js/auto-detect.js';

const frame = { width: 750, height: 1000 };
const window = searchWindow(frame);
assert.deepEqual(window, { x: 120, y: 480, width: 510, height: 360 });
const navy = [12, 28, 75], white = [255, 255, 255];
function image(width, height, color) {
  const pixels = { width, height, data: new Uint8ClampedArray(4 * width * height) };
  fill(pixels, 0, 0, width, height, color);
  return pixels;
}
function fill(pixels, x, y, width, height, color) {
  for (let row = y; row < y + height; row++) {
    for (let column = x; column < x + width; column++) {
      pixels.data.set([...color, 255], (row * pixels.width + column) * 4);
    }
  }
}
function proxy() {
  return image(96, Math.round(96 * window.height / window.width), [184, 115, 202]);
}
function strip(pixels, center, rows = 5, background = navy, ink = white, start = 18, end = 76) {
  const mid = Math.round((center * frame.height - window.y) * pixels.height / window.height);
  const top = mid - Math.floor(rows / 2);
  fill(pixels, 0, top - 2, pixels.width, rows + 4, background);
  for (let x = start; x < end; x += 5) fill(pixels, x, top, 2, rows, ink);
  return mid;
}
function close(value, expected, tolerance = 1e-6) {
  assert.ok(Math.abs(value - expected) <= tolerance, value + ' differs from ' + expected);
}
const centerY = box => box.y + box.height / 2;
const fallback = locateTitle(proxy(), frame);
assert.equal(fallback.strategy, 'fallback_expanded');
close(centerY(fallback.crop), 696, 1);
const shifted = [];
for (const center of [0.56, 0.79]) {
  const pixels = proxy();
  strip(pixels, center);
  const location = locateTitle(pixels, frame);
  shifted.push(location);
  assert.equal(location.strategy, 'band_detector');
  close(centerY(location.titleBand), center * frame.height, 6);
  assert.equal(location.input.height, 96);
  const { width, height } = location.input;
  const mapped = toFrameBox({ x: width / 4, y: height / 4, width: width / 2, height: height / 2 }, location);
  close(centerY(mapped), center * frame.height, 6);
  close(mapped.x, location.crop.x + location.crop.width / 4);
  const projected = projectBox(mapped, frame, { width: 375, height: 500 });
  close(centerY(projected), center * 500, 3);
}
const stacked = proxy();
strip(stacked, 0.69, 6);
strip(stacked, 0.74, 3);
const pair = locateTitle(stacked, frame);
close(centerY(pair.titleBand), 690, 6);
close(centerY(pair.artistBand), 740, 6);
assert.ok(pair.crop.y + pair.crop.height < centerY(pair.artistBand));

const jacket = proxy();
const colors = [[10, 6, 20], [190, 34, 128], [50, 100, 248], [12, 7, 70], [255, 195, 0]];
for (let y = 0; y < 21; y++) {
  for (let x = 0; x < jacket.width; x++) {
    fill(jacket, x, y, 1, 1, colors[(x + 2 * y) % colors.length]);
  }
  fill(jacket, 5 + 3 * y, y, 8, 1, white);
}
assert.equal(locateTitle(jacket, frame).strategy, 'fallback_expanded');
strip(jacket, 0.7);
close(centerY(locateTitle(jacket, frame).titleBand), 700, 6);
for (const rows of [1, 16]) {
  const invalid = proxy();
  strip(invalid, 0.62, rows);
  assert.equal(locateTitle(invalid, frame).titleBand, null);
}
const wide = proxy();
strip(wide, 0.71, 5, navy, white, 4, 95);
const longCrop = locateTitle(wide, frame).crop;
assert.ok(longCrop.x <= window.x + 4 * window.width / wide.width);
assert.ok(longCrop.x + longCrop.width >= window.x + 96 * window.width / wide.width);

const dim = proxy();
const mid = strip(dim, 0.65, 5, [55, 19, 67], [145, 155, 165]);
assert.equal(locateTitle(dim, frame).strategy, 'band_detector');
// Only the cropped banner reaches preprocessing. The surrounding jacket is brighter than the text.
const banner = { width: dim.width, height: 9, data: dim.data.subarray(4 * (mid - 4) * dim.width, 4 * (mid + 5) * dim.width) };
const sample = (data, x) => data[4 * (4 * dim.width + x)];
const before = banner.data.slice();
const soft = preprocess(banner);
assert.ok(sample(soft, 18) < sample(soft, 16) - 120);
assert.deepEqual(preprocess(banner, { ...config, preprocessMode: 'raw' }), before);
assert.deepEqual(banner.data, before);
assert.notDeepEqual(preprocess(banner, { ...config, smooth: true }), soft);
fill(dim, 30, mid - 2, 18, 5, white);
const glare = locateTitle(dim, frame);
assert.ok(glare.glare && glare.titleBand);
assert.ok(sample(preprocess(banner), 35) > 220);
assert.equal(sample(preprocess(banner, { ...config, preprocessMode: 'hard_binary' }), 35), 0);
const reflection = image(96, 68, navy);
fill(reflection, 10, 20, 75, 7, white);
assert.equal(locateTitle(reflection, frame).strategy, 'fallback_expanded');
const washedOut = proxy();
strip(washedOut, 0.69);
fill(washedOut, 15, 36, 52, 7, white);
strip(washedOut, 0.74, 3);
assert.equal(locateTitle(washedOut, frame).strategy, 'fallback_expanded');

const box = toFrameBox({ x: 20, y: 24, width: 80, height: 48 }, {
  crop: { x: 100, y: 260, width: 600, height: 120 }, input: { width: 240, height: 96 },
});
assert.deepEqual(box, { x: 150, y: 290, width: 200, height: 60 });
const portrait = { width: 300, height: 600, fit: 'cover' };
assert.deepEqual(projectBox(box, frame, portrait), { x: 15, y: 174, width: 120, height: 36 });
assert.deepEqual(projectBox(box, frame, { ...portrait, mirrored: true, dpr: 2 }), { x: 330, y: 348, width: 240, height: 72 });
assert.deepEqual(projectBox(box, frame, { width: 1200, height: 800, fit: 'contain', dpr: 1.5 }),
  { x: 630, y: 348, width: 240, height: 72 });

const html = fs.readFileSync('index.html', 'utf8');
const matcher = html.slice(html.indexOf('function normalizeText('), html.indexOf('let ocrProvider='));
const { matchSong, normalizeText } = new Function(fs.readFileSync('maidata.js', 'utf8') + '\n' + matcher +
  '\nreturn {matchSong,normalizeText}')();
const title = '私たちは、花になる';
function line(text, y = 26, height = 44, confidence = 0.94) {
  return { text, confidence, bbox: { x: 42, y, width: 155, height } };
}
const noise = ['BASIC', 'Advanced', 'expert', 'MASTER', 'Re:MASTER', 'ＭＡ５ＴＥＲ', 'ＬＶ １３＋', '1V 14+',
  'BPM 168', 'Notes Designer', 'DX SCORE', 'Achievement', 'World Clear Rate', '100.6271%',
  '100.6271% DXSCORE 2153/2421 BPM 168', 'Re:MA5TER 1V 14+'];
assert.deepEqual(rankTitles(noise.map(text => line(text)), fallback, () => assert.fail('UI reached matcher'), normalizeText), []);
const lines = [line('MASTER'), line('Glorious Crown', 75, 14), line(title), line(title, 70, 15, 0.4)];
const results = [fallback, ...shifted].map(location => rankTitles(lines, location, matchSong, normalizeText));
for (const ranked of results) {
  assert.equal(ranked.length, 2);
  assert.equal(ranked[0].song.title, title);
  assert.equal(ranked[0].bbox.height, 44);
  assert.equal(ranked[0].key, normalizeText(title));
}
close(results[1][0].rank, results[2][0].rank, 0.001);
const variants = rankTitles([line('Ａ'), line('Ｂ')], fallback, text => ({
  song: { title: 'Title', chartId: text }, score: 1,
}), normalizeText, { ...config, minPartialCoverage: 0 });
assert.equal(variants.length, 1);
function confirm(sequence, grace = 1) {
  return sequence.reduce((state, key) => confirmTitle(state, key && { key }, { ...config, maxMissGraceFrames: grace }), null);
}
assert.equal(confirm(['A', 'A']).confirmed, true);
assert.equal(confirm(['A', null, 'A']).confirmed, true);
assert.equal(confirm(['A', null, 'A'], 0).confirmed, false);
assert.equal(confirm(['A', null, null, 'A']).confirmed, false);
assert.equal(confirm(['A', 'A', null, null]), null);
assert.deepEqual(confirm(['A', 'B']), { key: 'B', count: 1, misses: 0, confirmed: false });

// Record both source rectangles and the exact object passed to the OCR provider.
for (const pixels of [stacked, proxy()]) {
  const draws = [];
  function canvas(buffer) {
    return {
      getContext: () => ({
        drawImage: (...args) => draws.push(args),
        getImageData: (x, y, width, height) => buffer ?? image(width, height, navy),
        putImageData() {},
      }),
    };
  }
  const target = canvas();
  let calls = 0;
  const provider = {
    async recognize(input) {
      calls++;
      assert.equal(input, target);
      assert.equal(input.height, config.targetHeight);
      return { lines, inferenceMs: 1 };
    },
  };
  const result = await recognizeAutoFrame(frame, { proxy: canvas(pixels), canvas: target, provider, matchSong, normalizeText });
  assert.equal(result.location.strategy, pixels === stacked ? 'band_detector' : 'fallback_expanded');
  assert.equal(calls, 1);
  assert.equal(draws.length, 2);
  assert.deepEqual(draws[0], [frame, 120, 480, 510, 360, 0, 0, 96, 68]);
  const { x, y, width, height } = result.location.crop;
  assert.ok(x >= window.x && x + width <= window.x + window.width);
  assert.deepEqual(draws[1], [frame, x, y, width, height, 0, 0, target.width, target.height]);
  assert.equal(result.match.song.title, title);
  assert.ok(result.totalMs >= result.detectMs + result.ocrMs);
}
console.log('Auto Detect localization, preprocessing, projection, ranking, confirmation and single-pass checks passed');
