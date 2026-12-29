// All geometry is in source-frame pixels until the final preview projection.
export const AUTO_DETECT_CONFIG = {
  layout: 'song_select',
  xLeftRatio: 0.16, xRightRatio: 0.84, topRatio: 0.48, bottomRatio: 0.84,
  orientation: { portrait: {}, landscape: {} },
  proxyWidth: 96,
  backgroundQuantile: 0.3, maxBackground: 115, uniformDelta: 30,
  minUniformFraction: 0.42, maxBackgroundVariance: 430,
  minContrast: 34, contrastRatio: 0.28, minInkFraction: 0.04, maxInkFraction: 0.56,
  minTransitions: 6, coolBonus: 0.04,
  glareLuma: 242, glareWidthRatio: 0.12, glareDominance: 0.38,
  minTextHeight: 0.015, maxTextHeight: 0.061, maxBandHeight: 0.115,
  minGlareHeight: 0.012, glareArtistDistance: 0.085,
  textMargin: 0.46, maxArtistGap: 0.055, maxArtistHeightRatio: 1.05,
  paddingY: 0.12, paddingX: 0.015, inkMargin: 0.055,
  fallbackCenter: 0.696, fallbackHeight: 0.32,
  targetHeight: 96, preprocessMode: 'soft_grayscale', smooth: false, smoothingWeight: 0.25,
  paperQuantile: 0.32, inkQuantile: 0.965, minStretch: 40,
  paperLevel: 248, inkLevel: 12, binaryThreshold: 0.5,
  minPartialCoverage: 0.5,
  ranking: { score: 0.6, confidence: 0.18, height: 0.16, center: 0.05, fallbackCenter: 0.01, upper: 0.01 },
  requiredMatches: 2, maxMissGraceFrames: 1,
};

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

export function searchWindow(frame, config = AUTO_DETECT_CONFIG) {
  if (config.layout !== 'song_select') throw new Error('Unsupported auto detection layout');
  const orientation = frame.width < frame.height ? 'portrait' : 'landscape';
  const bounds = { ...config, ...config.orientation[orientation] };
  const x = Math.round(frame.width * bounds.xLeftRatio);
  const y = Math.round(frame.height * bounds.topRatio);
  return {
    x, y,
    width: Math.max(1, Math.round(frame.width * bounds.xRightRatio) - x),
    height: Math.max(1, Math.round(frame.height * bounds.bottomRatio) - y),
  };
}

function luminance(data, i) {
  return (77 * data[i] + 150 * data[i + 1] + 29 * data[i + 2]) >> 8;
}

function quantile(histogram, count, fraction) {
  let remaining = Math.ceil(count * fraction);
  for (let i = 0; i < histogram.length; i++) {
    remaining -= histogram[i];
    if (remaining <= 0) return i;
  }
  return 255;
}

// Group ink rows, since the title and artist can share a continuous dark background.
function scanRows({ data, width, height }, config) {
  const histogram = new Uint16Array(256);
  const row = new Uint8Array(width);
  const bands = [];
  const glareRows = [];
  for (let y = 0; y < height; y++) {
    histogram.fill(0);
    let run = 0, widest = 0;
    for (let x = 0; x < width; x++) {
      const level = luminance(data, (y * width + x) * 4);
      row[x] = level;
      histogram[level]++;
      run = level >= config.glareLuma ? run + 1 : 0;
      widest = Math.max(widest, run);
    }
    if (widest >= width * config.glareWidthRatio) glareRows.push(y);
    const bg = quantile(histogram, width, config.backgroundQuantile);
    if (bg > config.maxBackground || widest >= width * config.glareDominance) continue;
    const cutoff = bg + Math.max(config.minContrast, (255 - bg) * config.contrastRatio);
    let uniform = 0, cool = 0, ink = 0, edges = 0, sum = 0, squares = 0;
    // Ignore the bright outside margins of a centered card when refining its width.
    let first = 0, last = width - 1;
    while (first < width && row[first] > bg + config.uniformDelta) first++;
    while (last > first && row[last] > bg + config.uniformDelta) last--;
    let lastBright = false, left = width, right = 0;
    for (let x = 0; x < width; x++) {
      const value = row[x];
      if (x >= first && x <= last && value > bg + config.uniformDelta) {
        left = Math.min(left, x);
        right = x + 1;
      }
      const bright = value >= cutoff;
      if (x && bright !== lastBright) edges++;
      lastBright = bright;
      if (bright) {
        ink++;
      } else {
        sum += value;
        squares += value * value;
        if (Math.abs(value - bg) <= config.uniformDelta) {
          uniform++;
          const i = (y * width + x) * 4;
          if (data[i + 2] >= data[i]) cool++;
        }
      }
    }
    const count = width - ink;
    if (uniform < width * config.minUniformFraction || edges < config.minTransitions ||
        ink < width * config.minInkFraction || ink > width * config.maxInkFraction ||
        squares / count - (sum / count) ** 2 > config.maxBackgroundVariance) continue;
    const previous = bands.at(-1);
    if (previous && previous.end === y) {
      previous.end++;
    } else {
      bands.push({ start: y, end: y + 1, left, right, strength: 0 });
    }
    const band = bands.at(-1);
    band.left = Math.min(band.left, left);
    band.right = Math.max(band.right, right);
    band.strength += (uniform + cool * config.coolBonus + edges) / width;
  }
  return { bands, glareRows };
}

function selectBands(proxy, frame, window, config) {
  const { bands, glareRows } = scanRows(proxy, config);
  const glare = glareRows.length > 0;
  const step = window.height / proxy.height;
  const groups = bands.map(({ start, end, left, right, strength }) => ({
    y: window.y + start * step, height: (end - start) * step, strength,
    left: Math.max(0, left / proxy.width - config.inkMargin),
    right: Math.min(1, right / proxy.width + config.inkMargin),
  })).filter(group => group.height <= frame.height * config.maxTextHeight);
  let title = null, artist = null;
  for (let index = 0; index < groups.length; index++) {
    const group = groups[index];
    if (group.height < frame.height * config.minTextHeight) continue;
    const below = groups[index + 1];
    const pair = below && below.y - group.y - group.height <= frame.height * config.maxArtistGap &&
      below.height <= group.height * config.maxArtistHeightRatio;
    if (!title || (pair && !artist) || (Boolean(pair) === Boolean(artist) && group.strength > title.strength)) {
      title = group;
      artist = pair ? below : null;
    }
    if (pair) index++;
  }
  // A lone surviving line just below a washed-out strip may be the artist.
  if (title && !artist && glare) {
    const rowsAbove = glareRows.filter(row => {
      const distance = title.y - (window.y + row * step);
      return distance > 0 && distance <= frame.height * config.glareArtistDistance;
    });
    if (rowsAbove.length * step >= frame.height * config.minGlareHeight) title = null;
  }
  function banner(group) {
    if (!group) return null;
    const height = Math.min(frame.height * config.maxBandHeight, group.height * (1 + 2 * config.textMargin));
    return {
      x: window.x + group.left * window.width, y: group.y - (height - group.height) / 2,
      width: (group.right - group.left) * window.width, height,
    };
  }
  const titleBand = banner(title);
  const artistBand = banner(artist);
  if (artist) {
    const boundary = (title.y + title.height + artist.y) / 2;
    titleBand.height = Math.min(titleBand.height, boundary - titleBand.y);
    const trim = Math.max(0, boundary - artistBand.y);
    artistBand.y += trim;
    artistBand.height -= trim;
  }
  return { titleBand, artistBand, glare };
}

export function locateTitle(proxy, frame, config = AUTO_DETECT_CONFIG) {
  const window = searchWindow(frame, config);
  const { titleBand, artistBand, glare } = selectBands(proxy, frame, window, config);
  const padX = Math.round(config.paddingX * window.width);
  const padY = titleBand ? titleBand.height * config.paddingY : 0;
  const horizontal = titleBand ?? window;
  const x = Math.max(window.x, Math.floor(horizontal.x - padX));
  const right = Math.min(window.x + window.width, Math.ceil(horizontal.x + horizontal.width + padX));
  const top = titleBand ? titleBand.y - padY : frame.height * (config.fallbackCenter - config.fallbackHeight / 2);
  const bottom = titleBand ? titleBand.y + titleBand.height + padY : frame.height * (config.fallbackCenter + config.fallbackHeight / 2);
  const y = Math.max(0, Math.floor(top));
  const crop = { x, y, width: right - x, height: Math.min(frame.height, Math.ceil(bottom)) - y };
  const input = { width: Math.max(1, Math.round(crop.width * config.targetHeight / crop.height)), height: config.targetHeight };
  return { strategy: titleBand ? 'band_detector' : 'fallback_expanded', frame, window, titleBand, artistBand, glare, crop, input };
}

function soften(levels, width, height, weight) {
  const source = levels.slice();
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      let sum = 0;
      for (let j = i - width; j <= i + width; j += width) {
        sum += source[j - 1] + source[j] + source[j + 1];
      }
      levels[i] = Math.round(source[i] * (1 - weight) + (sum - source[i]) * weight / 8);
    }
  }
}

export function preprocess({ data, width, height }, config = AUTO_DETECT_CONFIG) {
  if (config.preprocessMode === 'raw') return data;
  const binary = config.preprocessMode === 'hard_binary';
  const levels = new Uint8Array(width * height);
  const histogram = new Uint32Array(256);
  const glare = new Uint8Array(levels.length);
  let count = 0;
  for (let y = 0; y < height; y++) {
    const end = (y + 1) * width;
    let run = 0;
    for (let i = y * width; i < end; i++) {
      levels[i] = luminance(data, i * 4);
      if (levels[i] >= config.glareLuma) run++;
      else run = 0;
      // Only broad, uninterrupted highlights are glare. Preserve isolated white glyphs.
      if (run >= width * config.glareWidthRatio && (i + 1 === end || luminance(data, (i + 1) * 4) < config.glareLuma)) {
        glare.fill(1, i + 1 - run, i + 1);
      }
    }
  }
  if (config.smooth && !binary) soften(levels, width, height, config.smoothingWeight);
  for (let i = 0; i < levels.length; i++) {
    if (glare[i]) continue;
    histogram[levels[i]]++;
    count++;
  }
  const background = quantile(histogram, count, config.paperQuantile);
  const range = Math.max(config.minStretch, quantile(histogram, count, config.inkQuantile) - background);
  const output = new Uint8ClampedArray(data.length);
  for (let i = 0; i < levels.length; i++) {
    const intensity = clamp((levels[i] - background) / range, 0, 1);
    let level = config.paperLevel - intensity * (config.paperLevel - config.inkLevel);
    if (binary) level = intensity >= config.binaryThreshold ? 0 : 255;
    else if (glare[i]) level = config.paperLevel;
    output[4 * i] = output[4 * i + 1] = output[4 * i + 2] = level;
    output[4 * i + 3] = 255;
  }
  return output;
}

const difficulty = /^(?:BASIC|ADVANCED|EXPERT|(?:RE:?)?MA[S5]TER)(?:[L1]V\.?\d{1,2}\+?)?$/i;
const metadata = /^(?:[L1]V\.?\d{1,2}\+?|BPM:?\d+|\d+(?:\.\d+)?%|NEW|BONUS)$|NOTES?DESIGNER|DXSCORE|ACHIEVEMENT|CLEARRATE/i;

export function rankTitles(lines, location, matchSong, normalizeText, config = AUTO_DETECT_CONFIG) {
  const { input, crop, titleBand, frame } = location;
  const weights = config.ranking;
  const center = titleBand ? titleBand.y + titleBand.height / 2 : frame.height * config.fallbackCenter;
  const candidates = new Map();
  for (const line of lines) {
    const text = line.text.trim().normalize('NFKC');
    const compact = text.replace(/\s+/g, '');
    if (!compact || difficulty.test(compact) || metadata.test(compact)) continue;
    const match = matchSong(text);
    if (!match) continue;
    const canonical = normalizeText(match.song.title.normalize('NFKC'));
    if (normalizeText(text).length < canonical.length * config.minPartialCoverage) continue;
    const key = match.song.songId ?? canonical;
    const confidence = clamp(Number(line.confidence) || 0, 0, 1);
    const bbox = line.bbox?.height > 0 && line.bbox.width > 0 ? line.bbox : null;
    let rank = weights.score * match.score + weights.confidence * confidence;
    if (bbox) {
      const middle = (bbox.y + bbox.height / 2) / input.height;
      const distance = Math.abs(middle - (center - crop.y) / crop.height);
      rank += weights.height * clamp(bbox.height / input.height, 0, 1) + weights.upper * (1 - middle);
      rank += (titleBand ? weights.center : weights.fallbackCenter) * (1 - distance);
    }
    if (!candidates.has(key) || candidates.get(key).rank < rank) {
      candidates.set(key, { ...match, key, rank, text, confidence, bbox });
    }
  }
  return [...candidates.values()].sort((a, b) => b.rank - a.rank);
}

export function confirmTitle(previous, candidate, config = AUTO_DETECT_CONFIG) {
  if (!candidate) {
    if (!previous || previous.misses >= config.maxMissGraceFrames) return null;
    return { ...previous, misses: previous.misses + 1 };
  }
  const count = previous?.key === candidate.key ? Math.min(config.requiredMatches, previous.count + 1) : 1;
  return { key: candidate.key, count, misses: 0, confirmed: count >= config.requiredMatches };
}

export function toFrameBox(box, { crop, input }) {
  return {
    x: crop.x + box.x * crop.width / input.width,
    y: crop.y + box.y * crop.height / input.height,
    width: box.width * crop.width / input.width,
    height: box.height * crop.height / input.height,
  };
}

export function projectBox(box, frame, { width, height, fit = 'cover', mirrored = false, dpr = 1 }) {
  const scale = (fit === 'contain' ? Math.min : Math.max)(width / frame.width, height / frame.height);
  const x = mirrored ? frame.width - box.x - box.width : box.x;
  return {
    x: ((width - frame.width * scale) / 2 + x * scale) * dpr,
    y: ((height - frame.height * scale) / 2 + box.y * scale) * dpr,
    width: box.width * scale * dpr,
    height: box.height * scale * dpr,
  };
}

// The caller owns the two reusable canvases. Both draws happen synchronously on the same frame.
function resize(source, canvas, region, width, height, quality) {
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = quality;
  context.drawImage(source, region.x, region.y, region.width, region.height, 0, 0, width, height);
  return context;
}

export async function recognizeAutoFrame(source, { proxy, canvas, provider, matchSong, normalizeText }, config = AUTO_DETECT_CONFIG) {
  const start = performance.now();
  const frame = { width: source.videoWidth ?? source.width, height: source.videoHeight ?? source.height };
  const window = searchWindow(frame, config);
  const proxyHeight = Math.max(1, Math.round(config.proxyWidth * window.height / window.width));
  const context = resize(source, proxy, window, config.proxyWidth, proxyHeight, 'low');
  const pixels = context.getImageData(0, 0, proxy.width, proxy.height);
  const detectStart = performance.now();
  const location = locateTitle(pixels, frame, config);
  const detectMs = performance.now() - detectStart;
  const { crop, input } = location;
  const target = resize(source, canvas, crop, input.width, input.height, 'high');
  if (config.preprocessMode !== 'raw') {
    const cropPixels = target.getImageData(0, 0, input.width, input.height);
    cropPixels.data.set(preprocess(cropPixels, config));
    target.putImageData(cropPixels, 0, 0);
  }
  const ocrStart = performance.now();
  const { lines, inferenceMs } = await provider.recognize(canvas);
  const ocrMs = performance.now() - ocrStart;
  const [match] = rankTitles(lines, location, matchSong, normalizeText, config);
  return { location, match, lines, inferenceMs, proxyMs: detectStart - start, detectMs, ocrMs, totalMs: performance.now() - start };
}
