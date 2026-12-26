'use strict';

const $ = (id) => document.getElementById(id);
const canvas = $('canvas');
const ctx = canvas.getContext('2d');

/* ── Aspect Ratios ──────────────────────────────────────────────────────── */
const RATIOS = {
  '9:16': { width: 1080, height: 1920, label: 'Vertical 9:16', badge: '▯  9:16 · 1080×1920', maxWidthRatio: 0.78, safeAreaBottom: 0.14 },
  '16:9': { width: 1920, height: 1080, label: 'Wide 16:9', badge: '▭  16:9 · 1920×1080', maxWidthRatio: 0.74, safeAreaBottom: 0.08 },
  '1:1':  { width: 1080, height: 1080, label: 'Square 1:1', badge: '□  1:1 · 1080×1080', maxWidthRatio: 0.80, safeAreaBottom: 0.09 }
};

/* ── Backgrounds: 7 Original Scenic Photos + 8 Geometric Themes ─────────── */
const BACKGROUNDS = [
  { id: 'mosque-twilight', name: 'Mosque Twilight', type: 'photo', src: 'assets/backgrounds/mosque-twilight.jpg', colors: ['#0a252a', '#061318'], accent: '#dfca8c' },
  { id: 'warm-lanterns', name: 'Golden Lanterns', type: 'photo', src: 'assets/backgrounds/warm-lanterns.jpg', colors: ['#232a27', '#0f1312'], accent: '#e7c87e' },
  { id: 'desert-stars', name: 'Desert Stars', type: 'photo', src: 'assets/backgrounds/desert-stars.jpg', colors: ['#121d33', '#070b14'], accent: '#d8c9a8' },
  { id: 'misty-mountains', name: 'Misty Peaks', type: 'photo', src: 'assets/backgrounds/misty-mountains.jpg', colors: ['#1e2b38', '#0d141c'], accent: '#c9d7e6' },
  { id: 'golden-forest', name: 'Golden Forest', type: 'photo', src: 'assets/backgrounds/golden-forest.jpg', colors: ['#1a291f', '#0a120d'], accent: '#e1cc91' },
  { id: 'ocean-dusk', name: 'Ocean Dusk', type: 'photo', src: 'assets/backgrounds/ocean-dusk.jpg', colors: ['#112f38', '#081720'], accent: '#f0cfa0' },
  { id: 'aurora-night', name: 'Aurora Lake', type: 'photo', src: 'assets/backgrounds/aurora-night.jpg', colors: ['#0c2928', '#051015'], accent: '#9ee0cd' },

  { id: 'forest', name: 'Emerald Sanctuary', type: 'gradient', colors: ['#153f36', '#061e19'], accent: '#dfca8c' },
  { id: 'night', name: 'Midnight Indigo', type: 'gradient', colors: ['#1c2d4d', '#071120'], accent: '#bdd1ec' },
  { id: 'dawn', name: 'Desert Dusk', type: 'gradient', colors: ['#6f4742', '#261e2e'], accent: '#f0d4b0' },
  { id: 'olive', name: 'Olive Garden', type: 'gradient', colors: ['#4a5630', '#16241d'], accent: '#dfd4a2' },
  { id: 'obsidian', name: 'Obsidian Gold', type: 'gradient', colors: ['#232629', '#0b0c0d'], accent: '#e0bf6f' },
  { id: 'plum', name: 'Royal Plum', type: 'gradient', colors: ['#44243d', '#170c1b'], accent: '#e5c6dc' },
  { id: 'abyss', name: 'Ocean Abyss', type: 'gradient', colors: ['#103b4a', '#061822'], accent: '#a9dce8' },
  { id: 'parchment', name: 'Warm Sand', type: 'gradient', colors: ['#f2ead8', '#dfd0b4'], accent: '#6d5021', light: true }
];

/* ── Font Subsets & Sample Text (ensures Arabic unicode-range actually loads!) ── */
const ARABIC_FONTS = {
  'Amiri Quran': { weight: 400, fallback: 'serif', sample: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ' },
  'Scheherazade New': { weight: 400, fallback: 'serif', sample: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ' },
  'Noto Naskh Arabic': { weight: 500, fallback: 'serif', sample: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ' },
  'Lateef': { weight: 400, fallback: 'serif', sample: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ' }
};

const TRANSLATION_FONTS = {
  'DM Sans': { weight: 400, fallback: 'sans-serif', sample: 'For indeed, with hardship will be ease.' },
  'Inter': { weight: 400, fallback: 'sans-serif', sample: 'For indeed, with hardship will be ease.' },
  'Lora': { weight: 400, fallback: 'serif', sample: 'For indeed, with hardship will be ease.' },
  'Playfair Display': { weight: 400, fallback: 'serif', sample: 'For indeed, with hardship will be ease.' },
  'Noto Naskh Arabic': { weight: 400, fallback: 'serif', sample: 'بیشک مشکل کے ساتھ آسانی ہے۔' },
  'Noto Nastaliq Urdu': { weight: 400, fallback: 'serif', sample: 'بیشک مشکل کے ساتھ آسانی ہے۔' }
};

/* ── Color Swatch Presets ───────────────────────────────────────────────── */
const ARABIC_SWATCHES = ['#fffdf4', '#ffffff', '#f5dfa0', '#d6f0e4', '#cfe0f5', '#f5d5b8', '#f2cad7', '#1a2822'];
const TRANSLATION_SWATCHES = ['#eceee4', '#ffffff', '#d7e2da', '#f0dec0', '#c8d6e8', '#dfd2eb', '#cbd5c0', '#2b3d35'];
const ACCENT_SWATCHES = ['#dfca8c', '#e8b95b', '#9ed9be', '#b5cef0', '#f0b89e', '#6d5021'];

/* ── Translation Metadata ───────────────────────────────────────────────── */
const TRANSLATIONS = {
  'en.sahih': 'Saheeh International',
  'en.asad': 'Muhammad Asad',
  'en.pickthall': 'Marmaduke Pickthall',
  'en.yusufali': 'Abdullah Yusuf Ali',
  'ur.jalandhry': 'Fateh Muhammad Jalandhry',
  'ur.ahmedali': 'Ahmed Ali',
  'hi.hindi': 'Suhel Farooq Khan'
};

/* ── Classic Archive & Educational Reciters (EveryAyah, all 114 Surahs) ─── */
const EVERYAYAH_FOLDERS = {
  'ar.husary': 'Husary_128kbps',
  'ar.husarymujawwad': 'Husary_128kbps_Mujawwad',
  'ar.husarymuallim': 'Husary_Muallim_128kbps',
  'ar.minshawi': 'Minshawy_Murattal_128kbps',
  'ar.minshawimujawwad': 'Minshawy_Mujawwad_192kbps',
  'ar.abdulbasit': 'Abdul_Basit_Murattal_192kbps',
  'ar.abdulbasitmujawwad': 'Abdul_Basit_Mujawwad_128kbps',
  'ar.abdulbasitclassic': 'AbdulSamad_64kbps_QuranExplorer.Com',
  'ar.aymansowaid': 'Ayman_Sowaid_64kbps',
  'ar.ayyoub': 'Muhammad_Ayyoub_128kbps',
  'ar.akhdar': 'Ibrahim_Akhdar_32kbps',
  'ar.basfar': 'Abdullah_Basfar_64kbps',
  'en.walk': 'English/Sahih_Intnl_Ibrahim_Walk_192kbps',
  'ur.khan': 'translations/urdu_shamshad_ali_khan_46kbps'
};

const RECITER_NAMES = {
  'ar.husary': 'Mahmoud Khalil Al-Husary (Murattal · Classic Archive)',
  'ar.husarymujawwad': 'Mahmoud Khalil Al-Husary (Mujawwad · Classic Archive)',
  'ar.husarymuallim': 'Mahmoud Khalil Al-Husary (Muallim · Teaching)',
  'ar.minshawi': 'Mohamed Siddiq El-Minshawi (Murattal · Classic Archive)',
  'ar.minshawimujawwad': 'Mohamed Siddiq El-Minshawi (Mujawwad · Classic Archive)',
  'ar.abdulbasit': "Abdul Basit 'Abd us-Samad (Murattal · Classic Archive)",
  'ar.abdulbasitmujawwad': "Abdul Basit 'Abd us-Samad (Mujawwad · Classic Archive)",
  'ar.abdulbasitclassic': 'Abdul Basit (QuranExplorer Classic Archive)',
  'ar.aymansowaid': 'Ayman Sowaid (Educational Tajweed)',
  'ar.ayyoub': 'Muhammad Ayyoub (Classic Murattal)',
  'ar.akhdar': 'Ibrahim Al-Akhdar (Classic Murattal)',
  'ar.basfar': 'Abdullah Basfar (Classic Murattal)',
  'none': 'Silent video (no audio)',
  'en.walk': 'Ibrahim Walk (English narration)',
  'ur.khan': 'Shamshad Ali Khan (Urdu narration)'
};

/* ── Default Styling & App State ────────────────────────────────────────── */
const DEFAULT_STYLE = {
  ratio: '9:16',
  theme: 'mosque-twilight',
  shade: 35,
  bgBlur: 0,
  kenBurns: true,
  arabicFont: 'Amiri Quran',
  arabicSize: 68,
  arabicLineHeight: 2.0,
  arabicColor: '#fffdf4',
  translationFont: 'DM Sans',
  translationSize: 36,
  translationLineHeight: 1.55,
  translationColor: '#eceee4',
  accentColor: '#dfca8c',
  shadowStrength: 10,
  verticalOffset: 0,
  textCard: false,
  showOrnament: true,
  showTranslation: true,
  showReference: true,
  showVisualizer: true,
  channel: ''
};

let state = {
  surah: 94,
  start: 5,
  count: 2,
  translation: 'en.sahih',
  reciter: 'ar.husary',
  narration: 'none',
  verses: [],
  originals: [],
  durations: [7, 7],
  background: null,
  ...DEFAULT_STYLE
};

let activeTab = 'verses';
let bgFilter = 'all';
let selected = 0;
let chapters = [];
let bgImage = null;
const photoCache = new Map();
const loadedFonts = new Set();
let audioContext = null;
let loadedAudio = null;
let audioKey = '';
let narrationCache = new Map();
let run = null;
let currentAnalyser = null;
let analyserData = null;
let bgCacheCanvas = null;
let bgCacheKey = '';
let bgCacheVersion = 0;
let layoutCache = null;
let layoutCacheKey = '';

/* ── Font Loading Helpers (Forces Arabic unicode-range Download!) ───────── */
async function ensureFontLoaded(fontName, meta, sampleText = '') {
  const key = `${meta.weight}:${fontName}`;
  const text = (sampleText || meta.sample || 'A').slice(0, 60);
  if (!document.fonts?.load) return;
  try {
    // Load BOTH the font's primary sample AND any actual verse text so every glyph subset is cached
    await document.fonts.load(`${meta.weight} 48px "${fontName}"`, text);
    if (text !== meta.sample) {
      await document.fonts.load(`${meta.weight} 48px "${fontName}"`, meta.sample);
    }
    loadedFonts.add(key);
  } catch (err) {
    console.warn('Font load failed:', fontName, err);
  }
}

async function ensureActiveFontsLoaded() {
  const verse = state.verses[selected];
  const arMeta = ARABIC_FONTS[state.arabicFont] || ARABIC_FONTS['Amiri Quran'];
  const trMeta = TRANSLATION_FONTS[state.translationFont] || TRANSLATION_FONTS['DM Sans'];
  await Promise.all([
    ensureFontLoaded(state.arabicFont, arMeta, verse?.arabic || arMeta.sample),
    ensureFontLoaded(state.translationFont, trMeta, verse?.meaning || trMeta.sample)
  ]);
}

function preloadAllFontsInBackground() {
  if (!document.fonts?.load) return;
  const tasks = [
    ...Object.entries(ARABIC_FONTS).map(([name, meta]) => ensureFontLoaded(name, meta, meta.sample)),
    ...Object.entries(TRANSLATION_FONTS).map(([name, meta]) => ensureFontLoaded(name, meta, meta.sample))
  ];
  Promise.allSettled(tasks).then(() => draw(0));
}

function updateFontSamples() {
  const arMeta = ARABIC_FONTS[state.arabicFont] || ARABIC_FONTS['Amiri Quran'];
  const trMeta = TRANSLATION_FONTS[state.translationFont] || TRANSLATION_FONTS['DM Sans'];
  const arSample = $('arabicFontSample');
  const trSample = $('translationFontSample');
  if (arSample) {
    arSample.style.fontFamily = `"${state.arabicFont}", ${arMeta.fallback}`;
    arSample.style.fontWeight = String(arMeta.weight);
  }
  if (trSample) {
    const isUrduFont = state.translationFont.includes('Urdu') || state.translationFont.includes('Arabic');
    trSample.dir = isUrduFont ? 'rtl' : 'ltr';
    trSample.lang = state.translationFont.includes('Urdu') ? 'ur' : 'en';
    trSample.textContent = trMeta.sample;
    trSample.style.fontFamily = `"${state.translationFont}", ${trMeta.fallback}`;
    trSample.style.fontWeight = String(trMeta.weight);
  }
  // Mirror chosen Arabic font in the verse editor textarea too
  const arInput = $('arabic');
  if (arInput) {
    arInput.style.fontFamily = `"${state.arabicFont}", ${arMeta.fallback}`;
  }
}

/* ── Utility Helpers ────────────────────────────────────────────────────── */
function status(text, error = false) {
  $('status').textContent = text;
  $('status').classList.toggle('error', error);
}

function dirty() {
  $('review').checked = false;
  loadedAudio = null;
  saveLocal();
  updateContrastBadges();
  draw();
}

function saveLocal() {
  try {
    localStorage.setItem('ayah-studio-pro-draft', JSON.stringify(state));
  } catch {
    status('Browser storage is full. Download a project JSON to save your draft.', true);
  }
}

async function fetchJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(25000) });
  if (!response.ok) throw Error('Source returned HTTP ' + response.status);
  const data = await response.json();
  if (data.code && data.code !== 200) throw Error('Quran source is temporarily unavailable.');
  return data;
}

function isValidHex(str) {
  return /^#[0-9a-fA-F]{6}$/.test(str);
}

function syncSlider(slider) {
  if (!slider) return;
  slider.style.setProperty('--attr-min', slider.min || 0);
  slider.style.setProperty('--attr-max', slider.max || 100);
  slider.style.setProperty('--control-value', slider.value);
}

function syncAllSliders() {
  document.querySelectorAll('input[type="range"]').forEach(syncSlider);
  $('shadeOut').textContent = state.shade + '%';
  $('bgBlurOut').textContent = state.bgBlur + 'px';
  $('arabicSizeOut').textContent = state.arabicSize + 'px';
  $('arabicLineHeightOut').textContent = Number(state.arabicLineHeight).toFixed(2) + '×';
  $('translationSizeOut').textContent = state.translationSize + 'px';
  $('translationLineHeightOut').textContent = Number(state.translationLineHeight).toFixed(2) + '×';
  $('shadowStrengthOut').textContent = state.shadowStrength + 'px';
  $('verticalOffsetOut').textContent = (state.verticalOffset > 0 ? '+' : '') + state.verticalOffset;
}

function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function timeLabel(s) {
  const safe = Math.max(0, s);
  return (
    Math.floor(safe / 60).toString().padStart(2, '0') +
    ':' +
    Math.floor(safe % 60).toString().padStart(2, '0')
  );
}

function getContext() {
  audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
  return audioContext;
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16)
  ];
}

function luminance([r, g, b]) {
  const a = [r, g, b].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

function contrastRatio(fgHex, bgHex) {
  if (!isValidHex(fgHex) || !isValidHex(bgHex)) return null;
  const l1 = luminance(hexToRgb(fgHex));
  const l2 = luminance(hexToRgb(bgHex));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function blendWithBlack(hex, shadePct) {
  const [r, g, b] = hexToRgb(hex);
  const f = 1 - shadePct / 100;
  const toHex = (n) => Math.round(n * f).toString(16).padStart(2, '0');
  return '#' + toHex(r) + toHex(g) + toHex(b);
}

function updateContrastBadges() {
  const theme = BACKGROUNDS.find((t) => t.id === state.theme) || BACKGROUNDS[0];
  const baseBg = state.textCard ? '#141918' : blendWithBlack(theme.colors[0], state.shade);

  for (const [id, color] of [
    ['arabicContrast', state.arabicColor],
    ['translationContrast', state.translationColor]
  ]) {
    const el = $(id);
    if (state.background && !state.textCard) {
      el.hidden = true;
      continue;
    }
    const ratio = contrastRatio(color, baseBg);
    if (!ratio) {
      el.hidden = true;
      continue;
    }
    el.hidden = false;
    const good = ratio >= 4.5;
    el.className = 'contrast-badge ' + (good ? 'good' : 'warn');
    el.textContent = (good ? '✓ ' : '⚠ ') + ratio.toFixed(1) + ':1';
    el.title = good
      ? 'Strong readability contrast'
      : 'Low contrast — increase background shade, pick a lighter/darker text color, or enable the backdrop card.';
  }
}

/* ── Tabs & Help Dialog ─────────────────────────────────────────────────── */
function switchTab(name) {
  stop();
  activeTab = name;
  $('mobileNext').textContent =
    name === 'verses' ? 'Next: design' : name === 'design' ? 'Next: audio' : 'Review & export';
  document.querySelectorAll('.panel').forEach((p) => (p.hidden = p.id !== name));
  document.querySelectorAll('[data-tab]').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === name);
  });
  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
}

document.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => switchTab(b.dataset.tab)));
document.querySelectorAll('[data-next]').forEach((b) => (b.onclick = () => switchTab(b.dataset.next)));
$('help').onclick = () => $('helpDialog').showModal();
$('closeHelp').onclick = () => $('helpDialog').close();
$('helpDialog').addEventListener('click', (e) => {
  if (e.target === $('helpDialog')) $('helpDialog').close();
});

/* ── Background Image Loader ────────────────────────────────────────────── */
function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load background image.'));
    img.src = url;
  });
}

async function ensureThemePhoto(bg) {
  if (!bg || bg.type !== 'photo') return null;
  if (photoCache.has(bg.id)) return photoCache.get(bg.id);
  try {
    const img = await loadImage(bg.src);
    photoCache.set(bg.id, img);
    return img;
  } catch (err) {
    console.warn('Could not load theme image:', bg.id, err);
    return null;
  }
}

/* ── Aspect Ratio Handling ──────────────────────────────────────────────── */
function applyRatio(ratio) {
  if (!RATIOS[ratio]) ratio = '9:16';
  state.ratio = ratio;
  const spec = RATIOS[ratio];
  canvas.width = spec.width;
  canvas.height = spec.height;
  $('phoneFrame').dataset.ratio = ratio;
  $('activeFormatBadge').textContent = spec.badge;
  $('footDims').textContent = `${spec.width} × ${spec.height}`;
  $('footLabel').textContent = spec.label;
  $('exportMeta').innerHTML = `${spec.width} × ${spec.height} · 30fps · no watermark<br>MP4 when supported by your browser; WebM otherwise.`;
  document.querySelectorAll('.ratio-btn').forEach((btn) => {
    const active = btn.dataset.ratio === ratio;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

document.querySelectorAll('.ratio-btn').forEach((btn) => {
  btn.onclick = () => {
    if (run) return;
    applyRatio(btn.dataset.ratio);
    dirty();
  };
});

/* ── Background Gallery & Filters ───────────────────────────────────────── */
document.querySelectorAll('[data-bg-filter]').forEach((btn) => {
  btn.onclick = () => {
    bgFilter = btn.dataset.bgFilter;
    document.querySelectorAll('[data-bg-filter]').forEach((p) => p.classList.toggle('active', p === btn));
    renderThemes();
  };
});

function renderThemes() {
  const container = $('themes');
  container.replaceChildren();
  const visible = BACKGROUNDS.filter((t) => bgFilter === 'all' || t.type === bgFilter);

  visible.forEach((t) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isActive = state.theme === t.id && !state.background;
    btn.className = 'theme' + (isActive ? ' active' : '');
    btn.setAttribute('aria-pressed', String(isActive));

    const swatch = document.createElement('span');
    swatch.className = 'swatch' + (t.type === 'gradient' ? ' gradient-swatch' : '');
    if (t.type === 'photo') {
      swatch.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.12),rgba(0,0,0,0.28)), url('${t.src}')`;
    } else {
      swatch.style.background = `linear-gradient(145deg, ${t.colors[0]}, ${t.colors[1]})`;
    }

    const tag = document.createElement('span');
    tag.className = 'bg-tag';
    tag.textContent = t.type === 'photo' ? 'Photo' : 'Pattern';
    swatch.append(tag);

    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = t.name;

    btn.append(swatch, name);
    btn.onclick = async () => {
      if (run) return;
      stop();
      state.theme = t.id;
      state.background = null;
      bgImage = null;
      if (t.light && state.arabicColor.toLowerCase() === '#fffdf4') {
        state.arabicColor = '#1a2822';
        state.translationColor = '#2b3d35';
        state.accentColor = '#6d5021';
        state.shade = 0;
        syncColorInputs();
        $('shade').value = 0;
        syncAllSliders();
      } else if (!t.light && state.arabicColor.toLowerCase() === '#1a2822') {
        state.arabicColor = '#fffdf4';
        state.translationColor = '#eceee4';
        state.accentColor = t.accent;
        state.shade = t.type === 'photo' ? 35 : 15;
        syncColorInputs();
        $('shade').value = state.shade;
        syncAllSliders();
      }
      if (t.type === 'photo') {
        status('Loading ' + t.name + ' background…');
        await ensureThemePhoto(t);
        status(t.name + ' applied. Adjust shade or blur for ideal text contrast.');
      } else {
        status(t.name + ' theme applied.');
      }
      renderThemes();
      dirty();
    };
    container.append(btn);
  });
}

/* ── Color Pickers & Swatch Sync ────────────────────────────────────────── */
function renderSwatches(containerId, colors, stateKey, pickerId, hexId) {
  const box = $(containerId);
  box.replaceChildren();
  colors.forEach((hex) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch-btn' + (state[stateKey].toLowerCase() === hex.toLowerCase() ? ' active' : '');
    b.style.backgroundColor = hex;
    b.title = hex.toUpperCase();
    b.setAttribute('aria-label', `Set ${stateKey} to ${hex}`);
    b.onclick = () => {
      if (run) return;
      state[stateKey] = hex;
      $(pickerId).value = hex;
      $(hexId).value = hex;
      renderAllSwatches();
      dirty();
    };
    box.append(b);
  });
}

function renderAllSwatches() {
  renderSwatches('arabicSwatches', ARABIC_SWATCHES, 'arabicColor', 'arabicColor', 'arabicColorHex');
  renderSwatches('translationSwatches', TRANSLATION_SWATCHES, 'translationColor', 'translationColor', 'translationColorHex');
  renderSwatches('accentSwatches', ACCENT_SWATCHES, 'accentColor', 'accentColor', 'accentColorHex');
}

function syncColorInputs() {
  for (const key of ['arabicColor', 'translationColor', 'accentColor']) {
    $(key).value = state[key];
    $(key + 'Hex').value = state[key];
  }
  renderAllSwatches();
}

for (const key of ['arabicColor', 'translationColor', 'accentColor']) {
  $(key).addEventListener('input', (e) => {
    if (run) return;
    state[key] = e.target.value;
    $(key + 'Hex').value = e.target.value;
    renderAllSwatches();
    dirty();
  });
  $(key + 'Hex').addEventListener('input', (e) => {
    if (run) return;
    let val = e.target.value.trim();
    if (val && !val.startsWith('#')) val = '#' + val;
    if (isValidHex(val)) {
      state[key] = val.toLowerCase();
      $(key).value = state[key];
      renderAllSwatches();
      dirty();
    }
  });
}

/* ── Wire Sliders, Selects, Checkboxes ──────────────────────────────────── */
const RANGE_KEYS = ['shade', 'bgBlur', 'arabicSize', 'arabicLineHeight', 'translationSize', 'translationLineHeight', 'shadowStrength', 'verticalOffset'];
const CHECK_KEYS = ['kenBurns', 'showTranslation', 'showReference', 'showOrnament', 'showVisualizer', 'textCard'];

for (const key of RANGE_KEYS) {
  $(key).addEventListener('input', (e) => {
    if (run) return;
    state[key] = +e.target.value;
    syncAllSliders();
    dirty();
  });
}

for (const key of CHECK_KEYS) {
  $(key).addEventListener('change', (e) => {
    if (run) return;
    state[key] = e.target.checked;
    dirty();
  });
}

$('arabicFont').addEventListener('change', async (e) => {
  if (run) return;
  const font = e.target.value;
  state.arabicFont = font;
  updateFontSamples();
  status(`Loading Arabic font "${font}"…`);
  const meta = ARABIC_FONTS[font] || ARABIC_FONTS['Amiri Quran'];
  const verse = state.verses[selected];
  await ensureFontLoaded(font, meta, verse?.arabic || meta.sample);
  dirty();
  status(`Arabic font changed to ${font}.`);
});

$('translationFont').addEventListener('change', async (e) => {
  if (run) return;
  const font = e.target.value;
  state.translationFont = font;
  updateFontSamples();
  status(`Loading translation font "${font}"…`);
  const meta = TRANSLATION_FONTS[font] || TRANSLATION_FONTS['DM Sans'];
  const verse = state.verses[selected];
  await ensureFontLoaded(font, meta, verse?.meaning || meta.sample);
  dirty();
  status(`Translation font changed to ${font}.`);
});

$('channel').addEventListener('input', (e) => {
  if (run) return;
  state.channel = e.target.value;
  dirty();
});

$('resetStyle').onclick = async () => {
  if (run) return;
  state = { ...state, ...DEFAULT_STYLE, background: null };
  bgImage = null;
  await ensureThemePhoto(BACKGROUNDS[0]);
  await ensureActiveFontsLoaded();
  setUI();
  dirty();
  status('Design, fonts, and colors reset to defaults.');
};

/* ── Custom Background Upload ───────────────────────────────────────────── */
function readFileAsDataUrl(file) {
  return new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload = () => res(reader.result);
    reader.onerror = rej;
    reader.readAsDataURL(file);
  });
}

$('bgFile').onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    if (file.size > 15 * 1024 * 1024) throw Error('Choose an image smaller than 15 MB.');
    const img = await loadImage(await readFileAsDataUrl(file));
    const maxDim = 1920;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * scale);
    c.height = Math.round(img.height * scale);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    state.background = c.toDataURL('image/jpeg', 0.86);
    bgImage = await loadImage(state.background);
    bgCacheVersion++;
    renderThemes();
    dirty();
    status('Custom background uploaded! Adjust Shade or Blur for clean readability.');
  } catch (err) {
    status(err.message || 'Could not open image file.', true);
  }
};

/* ── Surah & Verse Loading ──────────────────────────────────────────────── */
function updateSurahHints() {
  const ch = chapters.find((c) => c.number === +$('surah').value);
  $('start').max = ch?.numberOfAyahs || 286;
  const fullBtn = $('loadFullSurah');
  if (ch && ch.numberOfAyahs <= 10) {
    fullBtn.hidden = false;
    fullBtn.textContent = `Load all ${ch.numberOfAyahs} ayahs`;
  } else {
    fullBtn.hidden = true;
  }
}

$('surah').onchange = () => {
  $('start').value = 1;
  updateSurahHints();
  status('Press "Load selected verses" to update the passage.');
};

async function loadPassage(surah, start, count, translation) {
  const chapter = chapters.find((c) => c.number === surah);
  if (!Number.isInteger(start) || start < 1 || start + count - 1 > (chapter?.numberOfAyahs || 0)) {
    status('Please choose verses within this surah (1–' + (chapter?.numberOfAyahs || '?') + ').', true);
    return false;
  }
  $('load').disabled = true;
  $('loadFullSurah').disabled = true;
  status('Loading passage from Al Quran Cloud…');
  try {
    let data;
    try {
      data = await fetchJson(
        `https://api.alquran.cloud/v1/surah/${surah}/editions/quran-uthmani,${translation}`
      );
    } catch (e) {
      if (surah !== 94 || translation !== 'en.sahih') throw e;
      data = await fetchJson('data/default-verses.json');
    }
    const editions = data.data;
    const ar = editions.find((e) => e.edition.identifier === 'quran-uthmani');
    const tr = editions.find((e) => e.edition.identifier === translation);
    if (!ar || !tr) throw Error('Selected translation is unavailable right now.');

    state.surah = surah;
    state.start = start;
    state.count = count;
    state.translation = translation;
    state.verses = ar.ayahs.slice(start - 1, start - 1 + count).map((v) => ({
      ayah: v.numberInSurah,
      number: v.number,
      arabic: v.text,
      meaning: tr.ayahs.find((t) => t.numberInSurah === v.numberInSurah)?.text || ''
    }));
    state.originals = structuredClone(state.verses);
    state.durations = state.verses.map(() => 7);

    if (translation.startsWith('ur.') && !state.translationFont.includes('Urdu') && !state.translationFont.includes('Arabic')) {
      state.translationFont = 'Noto Nastaliq Urdu';
    } else if (!translation.startsWith('ur.') && state.translationFont === 'Noto Nastaliq Urdu') {
      state.translationFont = 'DM Sans';
    }

    selected = 0;
    await ensureActiveFontsLoaded();
    setUI();
    dirty();
    status('Passage loaded. Review each verse and customize your design.');
    return true;
  } catch (err) {
    status('Could not load this passage. Check your internet connection and retry.', true);
    return false;
  } finally {
    $('load').disabled = false;
    $('loadFullSurah').disabled = false;
  }
}

$('load').onclick = () => {
  if (run) return;
  loadPassage(+$('surah').value, +$('start').value, +$('count').value, $('translation').value);
};

$('loadFullSurah').onclick = () => {
  if (run) return;
  const surah = +$('surah').value;
  const ch = chapters.find((c) => c.number === surah);
  if (!ch || ch.numberOfAyahs > 10) return;
  $('start').value = 1;
  $('count').value = Math.min(10, ch.numberOfAyahs);
  loadPassage(surah, 1, ch.numberOfAyahs, $('translation').value);
};

/* ── Verse Tabs & Text Editing ──────────────────────────────────────────── */
function renderVerseTabs() {
  const box = $('verseTabs');
  box.replaceChildren();
  state.verses.forEach((v, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(i === selected));
    b.textContent = 'Ayah ' + v.ayah;
    b.className = i === selected ? 'active' : '';
    b.onclick = () => {
      if (run) return;
      selected = i;
      renderVerseTabs();
      editUI();
      draw();
    };
    box.append(b);
  });
  $('slideCount').textContent = `${selected + 1} / ${state.verses.length}`;
}

function editUI() {
  const v = state.verses[selected];
  if (!v) return;
  $('arabic').value = v.arabic;
  $('meaning').value = v.meaning;
  const isUrdu = state.translation.startsWith('ur.');
  $('meaning').dir = isUrdu ? 'rtl' : 'ltr';
  $('meaning').lang = isUrdu ? 'ur' : state.translation.startsWith('hi.') ? 'hi' : 'en';
  $('translator').textContent = TRANSLATIONS[state.translation] || state.translation;
  const orig = state.originals[selected];
  $('editedLabel').textContent = orig && (v.arabic !== orig.arabic || v.meaning !== orig.meaning) ? 'Edited' : 'Editable';
}

$('arabic').oninput = () => {
  if (run) return;
  state.verses[selected].arabic = $('arabic').value;
  $('editedLabel').textContent = 'Edited';
  dirty();
};

$('meaning').oninput = () => {
  if (run) return;
  state.verses[selected].meaning = $('meaning').value;
  $('editedLabel').textContent = 'Edited';
  dirty();
};

$('restore').onclick = () => {
  if (run) return;
  state.verses[selected] = structuredClone(state.originals[selected]);
  editUI();
  dirty();
};

/* ── Audio Status Banner & Timings ──────────────────────────────────────── */
function updateSafetyUI() {
  const banner = $('safetyBanner');
  const icon = $('safetyIcon');
  const text = $('safetyText');

  if (state.reciter === 'none') {
    banner.className = 'safety-banner';
    icon.textContent = '◌';
    text.innerHTML = '<strong>Silent Export:</strong> No audio track is embedded. Add your own recitation or YouTube Audio Library music later in any editor.';
  } else {
    banner.className = 'safety-banner warn';
    icon.textContent = '○';
    text.innerHTML = '<strong>Classic Archive &amp; Educational Reciters:</strong> Mainstream heavily claimed reciters (Alafasy &amp; As-Sudais) are excluded. These classic archives work across all 114 Surahs and carry lower claim risk, though always review YouTube’s copyright check after uploading.';
  }
}

$('reciter').onchange = () => {
  if (run) return;
  stop();
  state.reciter = $('reciter').value;
  updateSafetyUI();
  renderTimings();
  dirty();
};

$('narration').onchange = () => {
  if (run) return;
  state.narration = $('narration').value;
  renderNarrationHint();
  dirty();
};

function renderNarrationHint() {
  $('narration').value = ['en.walk', 'ur.khan'].includes(state.narration) ? state.narration : 'none';
  const hint = $('narrationHint');
  hint.hidden = state.narration === 'none';
  if (state.narration === 'en.walk') {
    hint.textContent = 'Ibrahim Walk reads Saheeh International. Choose English · Saheeh International in Verses. Verify reuse rights before monetizing.';
  } else if (state.narration === 'ur.khan') {
    hint.textContent = 'Shamshad Ali Khan reads Urdu translation. Choose an Urdu translation in Verses. Verify reuse rights before monetizing.';
  }
}

function renderTimings() {
  const box = $('timings');
  box.replaceChildren();
  if (state.reciter !== 'none') return;

  const heading = document.createElement('p');
  heading.className = 'small muted';
  heading.style.margin = '12px 0 4px';
  heading.textContent = 'Slide duration per verse (seconds):';
  box.append(heading);

  state.verses.forEach((v, i) => {
    const label = document.createElement('label');
    label.className = 'timing';
    label.textContent = 'Ayah ' + v.ayah;
    const input = document.createElement('input');
    input.type = 'number';
    input.min = '0.5';
    input.max = '180';
    input.step = '0.5';
    input.value = state.durations[i] || 7;
    input.oninput = () => {
      const value = input.valueAsNumber;
      if (Number.isFinite(value) && value >= 0.5 && value <= 180) {
        state.durations[i] = value;
        dirty();
      }
    };
    input.onchange = () => {
      state.durations[i] = Math.max(0.5, Math.min(180, +input.value || 7));
      input.value = state.durations[i];
      dirty();
    };
    label.append(input, document.createTextNode('seconds'));
    box.append(label);
  });
}

/* ── Canvas Drawing Engine ──────────────────────────────────────────────── */
function wrapped(text, maxWidth, font, rtl = false) {
  ctx.font = font;
  ctx.direction = rtl ? 'rtl' : 'ltr';
  const lines = [];
  let line = '';
  for (const word of text.trim().split(/\s+/)) {
    if (!word) continue;
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawCoverImage(img, w, h, zoom = 1) {
  const scale = Math.max(w / img.width, h / img.height) * zoom;
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

function drawGeometricPattern(w, h, theme) {
  const gradient = ctx.createLinearGradient(0, 0, w, h);
  gradient.addColorStop(0, theme.colors[0]);
  gradient.addColorStop(1, theme.colors[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.strokeStyle = theme.accent;
  ctx.globalAlpha = theme.light ? 0.14 : 0.08;
  ctx.lineWidth = 2;
  const stepX = 200;
  const stepY = 230;
  for (let row = -1; row < Math.ceil(h / stepY) + 2; row++) {
    for (let col = -1; col < Math.ceil(w / stepX) + 2; col++) {
      const cx = col * stepX + (row % 2) * (stepX / 2);
      const cy = row * stepY;
      ctx.beginPath();
      for (let p = 0; p < 16; p++) {
        const angle = (p * Math.PI) / 8;
        const rad = p % 2 ? 52 : 88;
        const px = cx + Math.cos(angle) * rad;
        const py = cy + Math.sin(angle) * rad;
        p ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.restore();

  const glow = ctx.createRadialGradient(w * 0.35, 0, 20, w * 0.35, 0, Math.max(w, h) * 0.85);
  glow.addColorStop(0, theme.light ? 'rgba(255,255,255,0.28)' : 'rgba(221,201,138,0.12)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
}

function roundRectPath(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function computeTextLayout(v, w, h, ratioSpec) {
  const isUrdu = state.translation.startsWith('ur.');
  const maxWidth = w * ratioSpec.maxWidthRatio;
  const maxBlockHeight = h * (state.ratio === '16:9' ? 0.56 : 0.54);
  const scaleFactor = state.ratio === '16:9' ? 0.86 : state.ratio === '1:1' ? 0.88 : 1;

  const arMeta = ARABIC_FONTS[state.arabicFont] || ARABIC_FONTS['Amiri Quran'];
  const trMeta = TRANSLATION_FONTS[state.translationFont] || TRANSLATION_FONTS['DM Sans'];

  let a = state.arabicSize * scaleFactor;
  let t = state.translationSize * scaleFactor;
  const arFontFamily = `"${state.arabicFont}", ${arMeta.fallback}`;
  const trFontFamily = `"${state.translationFont}", ${trMeta.fallback}`;
  const hasTr = state.showTranslation && v.meaning.trim().length > 0;
  const arLH = state.arabicLineHeight;
  const trLH = state.translationLineHeight;

  let arLines = [];
  let trLines = [];
  let total = 0;

  for (let i = 0; i < 40; i++) {
    arLines = wrapped(v.arabic, maxWidth, `${arMeta.weight} ${a}px ${arFontFamily}`, true);
    trLines = hasTr ? wrapped(v.meaning, maxWidth * 0.96, `${trMeta.weight} ${t}px ${trFontFamily}`, isUrdu) : [];
    const arHeight = arLines.length * a * arLH;
    const gap = trLines.length ? Math.max(40, a * 0.72) : 0;
    const trHeight = trLines.length * t * trLH;
    total = arHeight + gap + trHeight;
    if (total <= maxBlockHeight || a <= 24) break;
    a *= 0.96;
    t *= 0.96;
  }

  return { a, t, arWeight: arMeta.weight, trWeight: trMeta.weight, arFontFamily, trFontFamily, arLines, trLines, total, isUrdu, maxWidth };
}

function getOrBuildBackgroundCanvas(w, h, theme, activeImg) {
  const key = `${w}x${h}|${state.background ? 'custom:' + bgCacheVersion : theme.id}|${state.bgBlur}`;
  if (bgCacheCanvas && bgCacheKey === key) return bgCacheCanvas;

  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');

  octx.save();
  if (state.bgBlur > 0) octx.filter = `blur(${state.bgBlur}px)`;
  const blurPad = state.bgBlur > 0 ? 1.06 : 1;
  if (activeImg) {
    const scale = Math.max(w / activeImg.width, h / activeImg.height) * blurPad;
    const dw = activeImg.width * scale;
    const dh = activeImg.height * scale;
    octx.drawImage(activeImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
  } else {
    // Draw geometric gradient & star pattern onto offscreen canvas once
    const gradient = octx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, theme.colors[0]);
    gradient.addColorStop(1, theme.colors[1]);
    octx.fillStyle = gradient;
    octx.fillRect(0, 0, w, h);

    octx.save();
    octx.strokeStyle = theme.accent;
    octx.globalAlpha = theme.light ? 0.14 : 0.08;
    octx.lineWidth = 2;
    const stepX = 200;
    const stepY = 230;
    for (let row = -1; row < Math.ceil(h / stepY) + 2; row++) {
      for (let col = -1; col < Math.ceil(w / stepX) + 2; col++) {
        const cx = col * stepX + (row % 2) * (stepX / 2);
        const cy = row * stepY;
        octx.beginPath();
        for (let p = 0; p < 16; p++) {
          const angle = (p * Math.PI) / 8;
          const rad = p % 2 ? 52 : 88;
          const px = cx + Math.cos(angle) * rad;
          const py = cy + Math.sin(angle) * rad;
          p ? octx.lineTo(px, py) : octx.moveTo(px, py);
        }
        octx.closePath();
        octx.stroke();
      }
    }
    octx.restore();

    const glow = octx.createRadialGradient(w * 0.35, 0, 20, w * 0.35, 0, Math.max(w, h) * 0.85);
    glow.addColorStop(0, theme.light ? 'rgba(255,255,255,0.28)' : 'rgba(221,201,138,0.12)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    octx.fillStyle = glow;
    octx.fillRect(0, 0, w, h);
  }
  octx.restore();

  bgCacheCanvas = off;
  bgCacheKey = key;
  return off;
}

function draw(progress = 0) {
  const v = state.verses[selected];
  if (!v) return;

  const ratioSpec = RATIOS[state.ratio] || RATIOS['9:16'];
  const w = ratioSpec.width;
  const h = ratioSpec.height;
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }

  const theme = BACKGROUNDS.find((t) => t.id === state.theme) || BACKGROUNDS[0];
  const centerX = w / 2;
  const zoom = run && state.kenBurns ? 1 + progress * 0.08 : 1;

  ctx.clearRect(0, 0, w, h);

  // 1. Background layer (cached offscreen so export frames stay fast & frame-locked)
  const activeImg = state.background ? bgImage : photoCache.get(theme.id);
  const bgCanvas = getOrBuildBackgroundCanvas(w, h, theme, activeImg);
  if (zoom === 1) {
    ctx.drawImage(bgCanvas, 0, 0, w, h);
  } else {
    const dw = w * zoom;
    const dh = h * zoom;
    ctx.drawImage(bgCanvas, (w - dw) / 2, (h - dh) / 2, dw, dh);
  }

  // 2. Shade overlay & subtle vignette
  if (state.shade > 0) {
    ctx.fillStyle = `rgba(0, 0, 0, ${state.shade / 100})`;
    ctx.fillRect(0, 0, w, h);
  }
  if (activeImg) {
    const vig = ctx.createRadialGradient(centerX, h * 0.45, Math.min(w, h) * 0.2, centerX, h * 0.5, Math.max(w, h) * 0.75);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  // 3. Layout calculation (cached per verse + typography state for smooth 30fps export)
  const lKey = `${w}x${h}|${selected}|${v.arabic}|${v.meaning}|${state.arabicFont}|${state.arabicSize}|${state.arabicLineHeight}|${state.translationFont}|${state.translationSize}|${state.translationLineHeight}|${state.showTranslation}|${state.translation}`;
  let l;
  if (layoutCache && layoutCacheKey === lKey) {
    l = layoutCache;
  } else {
    l = computeTextLayout(v, w, h, ratioSpec);
    layoutCache = l;
    layoutCacheKey = lKey;
  }
  const blockCenterY = h * (state.ratio === '9:16' ? 0.45 : 0.47) + state.verticalOffset * (h / 1920);
  const topY = blockCenterY - l.total / 2;

  // 4. Optional glass backdrop card
  if (state.textCard) {
    const padX = Math.min(w * 0.08, 72);
    const padY = Math.min(h * 0.05, 58);
    const cardW = Math.min(w * 0.9, l.maxWidth + padX * 2);
    const cardH = l.total + padY * 2;
    ctx.save();
    roundRectPath(centerX - cardW / 2, topY - padY, cardW, cardH, 32);
    ctx.fillStyle = 'rgba(10, 18, 16, 0.58)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // 5. Ornamental divider
  if (state.showOrnament) {
    const ornY = Math.max(90, topY - (state.textCard ? 95 : 85));
    ctx.save();
    ctx.direction = 'ltr';
    ctx.fillStyle = state.accentColor;
    ctx.font = `${Math.round(w * 0.044)}px serif`;
    ctx.fillText('۞', centerX, ornY);
    ctx.strokeStyle = state.accentColor;
    ctx.globalAlpha = 0.48;
    ctx.lineWidth = 1.5;
    const lineGap = Math.round(w * 0.052);
    const lineLen = Math.round(w * 0.09);
    ctx.beginPath();
    ctx.moveTo(centerX - lineGap - lineLen, ornY);
    ctx.lineTo(centerX - lineGap, ornY);
    ctx.moveTo(centerX + lineGap, ornY);
    ctx.lineTo(centerX + lineGap + lineLen, ornY);
    ctx.stroke();
    ctx.restore();
  }

  // 6. Arabic Verse text
  let y = topY;
  ctx.save();
  ctx.fillStyle = state.arabicColor;
  if (state.shadowStrength > 0) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = state.shadowStrength * 1.4;
    ctx.shadowOffsetY = Math.min(4, state.shadowStrength * 0.2);
  }
  ctx.font = `${l.arWeight} ${l.a}px ${l.arFontFamily}`;
  ctx.direction = 'rtl';
  for (const line of l.arLines) {
    ctx.fillText(line, centerX, y + (l.a * state.arabicLineHeight) / 2);
    y += l.a * state.arabicLineHeight;
  }

  // 7. Translation text
  if (l.trLines.length) {
    y += Math.max(40, l.a * 0.72);
    ctx.font = `${l.trWeight} ${l.t}px ${l.trFontFamily}`;
    ctx.direction = l.isUrdu ? 'rtl' : 'ltr';
    ctx.fillStyle = state.translationColor;
    for (const line of l.trLines) {
      ctx.fillText(line, centerX, y + (l.t * state.translationLineHeight) / 2);
      y += l.t * state.translationLineHeight;
    }
  }
  ctx.restore();

  // 8. Audio Visualizer
  const bottomAnchor = topY + l.total + (state.textCard ? 92 : 78);
  const safeBottomLimit = h * (1 - ratioSpec.safeAreaBottom);

  if (state.showVisualizer && run && currentAnalyser && analyserData) {
    currentAnalyser.getByteFrequencyData(analyserData);
    const barCount = 24;
    const barW = Math.max(5, Math.round(w * 0.0055));
    const gap = Math.round(barW * 1.3);
    const totalW = barCount * barW + (barCount - 1) * gap;
    const startX = centerX - totalW / 2;
    const vizY = Math.min(safeBottomLimit - 110, bottomAnchor);
    ctx.save();
    ctx.fillStyle = state.accentColor;
    ctx.globalAlpha = 0.72;
    for (let i = 0; i < barCount; i++) {
      const idx = Math.floor((i / barCount) * (analyserData.length * 0.55));
      const val = analyserData[idx] / 255;
      const barH = Math.max(6, val * 58);
      roundRectPath(startX + i * (barW + gap), vizY - barH / 2, barW, barH, barW / 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 9. Surah & verse reference
  ctx.direction = 'ltr';
  if (state.showReference) {
    const refY = Math.min(safeBottomLimit - 34, bottomAnchor + (state.showVisualizer && run ? 62 : 10));
    const chapter = chapters.find((c) => c.number === state.surah);
    const refLabel = `${(chapter?.englishName || 'Surah ' + state.surah).toUpperCase()}  ·  ${state.surah}:${v.ayah}`;
    ctx.fillStyle = state.accentColor;
    ctx.font = `600 ${Math.round(w * 0.025)}px "Manrope", sans-serif`;
    ctx.fillText(refLabel, centerX, refY);

    if (state.showTranslation) {
      const editedTag = state.originals[selected]?.meaning !== v.meaning ? ' · edited' : '';
      ctx.font = `400 ${Math.round(w * 0.02)}px "DM Sans", sans-serif`;
      ctx.fillStyle = state.translationColor;
      ctx.globalAlpha = 0.72;
      ctx.fillText((TRANSLATIONS[state.translation] || state.translation) + editedTag, centerX, refY + Math.round(w * 0.036));
      ctx.globalAlpha = 1;
    }
  }

  // 10. Optional channel handle
  if (state.channel.trim()) {
    ctx.font = `500 ${Math.round(w * 0.023)}px "DM Sans", sans-serif`;
    ctx.fillStyle = state.arabicColor;
    ctx.globalAlpha = 0.65;
    ctx.fillText(state.channel.trim(), centerX, h - (state.ratio === '9:16' ? 210 : 58));
    ctx.globalAlpha = 1;
  }

  $('slideCount').textContent = `${selected + 1} / ${state.verses.length}`;
}

/* ── Audio Fetching & Preparation ───────────────────────────────────────── */
async function fetchEveryAyahBuffer(voice, verse) {
  const filename = String(state.surah).padStart(3, '0') + String(verse.ayah).padStart(3, '0') + '.mp3';
  const url = `https://everyayah.com/data/${EVERYAYAH_FOLDERS[voice]}/${filename}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw Error(`Could not load audio for Ayah ${state.surah}:${verse.ayah} (HTTP ${response.status}).`);
  const bytes = await response.arrayBuffer();
  return getContext().decodeAudioData(bytes);
}

async function prepareArabic() {
  if (state.reciter === 'none') {
    return { buffers: [], durations: state.durations };
  }
  const key = state.reciter + ':' + state.verses.map((v) => v.number).join(',');
  if (loadedAudio && key === audioKey) return loadedAudio;
  status('Preparing recitation…');
  const buffers = [];
  for (const verse of state.verses) {
    buffers.push(await fetchEveryAyahBuffer(state.reciter, verse));
  }
  audioKey = key;
  loadedAudio = { buffers, durations: buffers.map((b) => b.duration) };
  return loadedAudio;
}

async function prepareAudio() {
  const arabic = await prepareArabic();
  let translations = [];

  if (['en.walk', 'ur.khan'].includes(state.narration)) {
    const langPrefix = state.narration === 'en.walk' ? 'en.' : 'ur.';
    if (!state.translation.startsWith(langPrefix)) {
      throw Error(`Select an ${langPrefix === 'en.' ? 'English' : 'Urdu'} written translation to match this spoken narration.`);
    }
    if (state.narration === 'en.walk' && state.translation !== 'en.sahih') {
      throw Error('Ibrahim Walk reads Saheeh International. Switch written translation to match.');
    }
    if (state.verses.some((v, i) => v.meaning !== state.originals[i].meaning)) {
      throw Error('Pre-recorded translation cannot read edited text. Restore source text or disable spoken translation.');
    }
    status('Preparing spoken translation…');
    for (const verse of state.verses) {
      const key = state.narration + ':' + verse.number;
      let buf = narrationCache.get(key);
      if (!buf) {
        buf = await fetchEveryAyahBuffer(state.narration, verse);
        narrationCache.set(key, buf);
      }
      translations.push(buf);
    }
  }

  return buildAudioTimeline(arabic, translations);
}

/* ── Playback & Video Export ────────────────────────────────────────────── */
function lock(yes) {
  document.querySelectorAll('.editor input,.editor select,.editor textarea,.editor button').forEach((el) => {
    if ('disabled' in el) el.disabled = yes;
  });
  $('cancel').disabled = false;
  $('play').disabled = false;
}

function stop() {
  if (!run) return;
  const r = run;
  run = null;
  cancelAnimationFrame(r.raf);
  clearInterval(r.timer);
  r.sources.forEach((s) => {
    try {
      s.stop();
    } catch {}
  });
  if (r.recorder && r.recorder.state !== 'inactive') {
    r.cancelled = true;
    r.recorder.stop();
  }
  r.stream?.getTracks().forEach((t) => t.stop());
  currentAnalyser = null;
  analyserData = null;
  lock(false);
  $('exportProgress').hidden = true;
  $('play').textContent = '▶';
  $('play').setAttribute('aria-label', 'Play preview');
  $('playProgress').style.width = '0%';
  $('time').textContent = '00:00';
  renderVerseTabs();
  editUI();
  draw(0);
}

function getSlideIndexAt(slides, elapsed) {
  for (let i = 0; i < slides.length; i++) {
    if (elapsed < slides[i].end) return i;
  }
  return Math.max(0, slides.length - 1);
}

function getPhaseLabel(slide, elapsed) {
  if (!slide) return '';
  const ayahNum = state.verses[slide.verse]?.ayah ?? slide.verse + 1;
  if (slide.translationStart !== null && elapsed >= slide.translationStart && elapsed < slide.translationEnd) {
    return `Ayah ${ayahNum} · Translation`;
  }
  if (slide.arabicStart !== null && elapsed >= slide.arabicStart && elapsed < slide.arabicEnd) {
    return `Ayah ${ayahNum} · Arabic`;
  }
  return `Ayah ${ayahNum}`;
}

async function play(exporting = false) {
  if (run) {
    stop();
    return;
  }
  if (exporting && !$('review').checked) {
    status('Please check "I have reviewed the verses, styling, and audio" before exporting.', true);
    $('review').focus();
    return;
  }
  if (exporting && (!canvas.captureStream || !window.MediaRecorder)) {
    status('Video export requires a modern Chrome, Edge, or Safari browser. You can still download PNG slides.', true);
    return;
  }
  if (!state.verses.length) return;

  lock(true);
  $('play').disabled = true;

  try {
    await ensureActiveFontsLoaded();
    await document.fonts.ready;
    const ac = getContext();
    await ac.resume();
    const audio = await prepareAudio();
    const total = audio.total ?? audio.durations.reduce((a, b) => a + b, 0);
    const slides = audio.slides;
    if (total > 300) throw Error(`This video is ${Math.ceil(total)}s. Keep it under 5 minutes for browser export.`);
    if (total < 0.5) throw Error('Duration must be at least 0.5 seconds.');

    const r = { sources: [], raf: 0, timer: 0, recorder: null, stream: null, cancelled: false, lastPhase: '' };
    run = r;

    const analyser = ac.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.8;
    currentAnalyser = analyser;
    analyserData = new Uint8Array(analyser.frequencyBinCount);

    const dest = exporting ? ac.createMediaStreamDestination() : null;
    if (dest) analyser.connect(dest);
    else analyser.connect(ac.destination);

    // Warm up slide 0 and cached offscreen background before starting capture
    selected = 0;
    renderVerseTabs();
    editUI();
    draw(0);

    let chunks = [];
    let mime = '';
    if (exporting) {
      mime = [
        'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
        'video/mp4',
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm'
      ].find((m) => MediaRecorder.isTypeSupported(m));
      if (!mime) throw Error('No supported video encoder found. Use Chrome or Edge.');

      const stream = canvas.captureStream(30);
      if (audio.events.length) {
        dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
      }
      r.stream = stream;
      r.recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8000000 });
      r.recorder.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      r.recorder.onerror = () => {
        r.cancelled = true;
        stop();
        status('Video encoding failed. Try desktop Chrome or Edge.', true);
      };
      r.recorder.onstop = () => {
        if (!r.cancelled) {
          const ext = mime.startsWith('video/mp4') ? 'mp4' : 'webm';
          downloadBlob(new Blob(chunks, { type: mime }), `ayah-${state.surah}-${state.start}-${state.ratio.replace(':', 'x')}.${ext}`);
          status(`Done! Your ${ext.toUpperCase()} video (${state.ratio}) is ready to upload.`);
        }
        chunks = [];
      };
      r.recorder.start(500);
      $('exportProgress').hidden = false;
    }

    // Minimal startup offset so frame 0 and audio t=0 stay tightly locked
    const startTime = ac.currentTime + (exporting ? 0.04 : 0.08);
    // During preview, compensate for speaker/headphone output latency so visual transitions match what you hear
    const outputDelay = exporting ? 0 : Math.min(0.25, (ac.outputLatency || 0) + (ac.baseLatency || 0));

    // Feed a continuous zero-amplitude carrier into the export stream so WebM/MP4 muxers
    // do not trim leading silence or shift audio PTS ahead of video frames
    if (exporting && audio.events.length) {
      const silence = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const carrier = ac.createBufferSource();
      carrier.buffer = silence;
      carrier.loop = true;
      carrier.connect(dest);
      carrier.start(startTime);
      carrier.stop(startTime + total + 0.05);
      r.sources.push(carrier);
    }

    audio.events.forEach((ev) => {
      const src = ac.createBufferSource();
      src.buffer = ev.buffer;
      src.connect(analyser);
      src.start(startTime + ev.at, ev.offset, ev.duration);
      r.sources.push(src);
    });

    $('play').disabled = false;
    $('play').textContent = '■';
    $('play').setAttribute('aria-label', 'Stop preview');
    status(exporting ? 'Exporting video… Keep this tab open until complete.' : 'Playing preview…');

    function finish() {
      if (run !== r) return;
      run = null;
      cancelAnimationFrame(r.raf);
      clearInterval(r.timer);
      r.sources.forEach((s) => {
        try {
          s.stop();
        } catch {}
      });
      if (r.recorder && r.recorder.state !== 'inactive') {
        r.recorder.stop();
      }
      r.stream?.getTracks().forEach((t) => t.stop());
      currentAnalyser = null;
      analyserData = null;
      lock(false);
      $('exportProgress').hidden = true;
      $('play').textContent = '▶';
      $('play').setAttribute('aria-label', 'Play preview');
      if (!exporting) status('Preview complete. Ready to export when you are!');
      draw(0);
    }

    function stepFrame() {
      if (run !== r) return;
      const elapsed = Math.max(0, ac.currentTime - startTime - outputDelay);
      const progress = Math.min(1, elapsed / total);
      const idx = getSlideIndexAt(slides, elapsed);

      if (idx !== selected) {
        selected = idx;
        renderVerseTabs();
        editUI();
      }

      if (!exporting) {
        const phase = getPhaseLabel(slides[idx], elapsed);
        if (phase && phase !== r.lastPhase) {
          r.lastPhase = phase;
          status(`Playing · ${phase}`);
        }
      }

      draw(progress);
      $('playProgress').style.width = (progress * 100).toFixed(1) + '%';
      $('time').textContent = timeLabel(elapsed);
      if (exporting) {
        $('exportProgress').querySelector('progress').value = progress * 100;
        $('exportProgress').querySelector('span').textContent =
          `${Math.floor(progress * 100)}% · ${timeLabel(total - elapsed)} left`;
      }

      if (elapsed >= total) {
        finish();
      }
    }

    function rafLoop() {
      if (run !== r) return;
      stepFrame();
      if (run === r) r.raf = requestAnimationFrame(rafLoop);
    }

    // Backup timer ensures slide transitions still fire immediately if rAF is throttled during export
    r.timer = setInterval(stepFrame, 20);
    rafLoop();
  } catch (err) {
    stop();
    lock(false);
    $('play').disabled = false;
    status(err.message || 'Could not prepare audio. Check connection or try another reciter.', true);
  }
}

$('play').onclick = () => play(false);
$('export').onclick = () => play(true);
$('cancel').onclick = () => {
  stop();
  status('Export cancelled.');
};

$('png').onclick = async () => {
  await ensureActiveFontsLoaded();
  draw(0);
  canvas.toBlob((blob) => {
    if (blob) {
      downloadBlob(blob, `ayah-${state.surah}-${state.verses[selected].ayah}-${state.ratio.replace(':', 'x')}.png`);
      status('Current verse saved as high-res PNG.');
    }
  }, 'image/png');
};

$('copyDesc').onclick = async () => {
  const ch = chapters.find((c) => c.number === state.surah);
  const startV = state.verses[0]?.ayah || state.start;
  const endV = state.verses[state.verses.length - 1]?.ayah || startV;
  const rangeStr = startV === endV ? `${state.surah}:${startV}` : `${state.surah}:${startV}-${endV}`;
  const creditLine =
    state.reciter === 'none'
      ? 'Audio: Silent video'
      : `Recitation: ${RECITER_NAMES[state.reciter] || state.reciter} (via EveryAyah Archive)`;
  const text = [
    `Surah ${ch?.englishName || state.surah} (${rangeStr}) — Quran Recitation & Translation`,
    '',
    `Translation: ${TRANSLATIONS[state.translation] || state.translation}`,
    creditLine,
    'Quran Text: Al Quran Cloud (https://alquran.cloud)',
    '',
    '#Quran #Islam #QuranRecitation #DailyReminder' + (state.ratio === '9:16' ? ' #Shorts' : '')
  ].join('\n');

  try {
    await navigator.clipboard.writeText(text);
    status('YouTube description & credits copied to clipboard!');
  } catch {
    status('Could not copy automatically. Please check clipboard permissions.', true);
  }
};

$('guides').onclick = () => {
  const guide = document.querySelector('.safe-guide');
  guide.hidden = !guide.hidden;
  $('guides').setAttribute('aria-pressed', String(!guide.hidden));
};

/* ── Draft Save & Project Export/Import ─────────────────────────────────── */
$('save').onclick = () => {
  saveLocal();
  status('Draft saved in this browser.');
};

$('draftExport').onclick = () => {
  downloadBlob(
    new Blob([JSON.stringify({ app: 'ayah-studio-pro', version: 3, state }, null, 2)], { type: 'application/json' }),
    `ayah-studio-surah-${state.surah}.json`
  );
  status('Project file downloaded.');
};

function validDraft(s) {
  return (
    s &&
    Number.isInteger(s.surah) &&
    s.surah >= 1 &&
    s.surah <= 114 &&
    Array.isArray(s.verses) &&
    s.verses.length >= 1 &&
    s.verses.length <= 10 &&
    Array.isArray(s.originals) &&
    s.originals.length === s.verses.length &&
    Array.isArray(s.durations) &&
    s.durations.length === s.verses.length &&
    BACKGROUNDS.some((t) => t.id === s.theme)
  );
}

async function restoreDraft(s) {
  if (!validDraft(s)) throw Error('This is not a valid Ayah Studio project.');
  state = { ...DEFAULT_STYLE, ...state, ...s };
  // Gracefully migrate drafts that referenced removed reciters/narration options
  if (!EVERYAYAH_FOLDERS[state.reciter] && state.reciter !== 'none') {
    state.reciter = 'ar.husary';
  }
  if (!['none', 'en.walk', 'ur.khan'].includes(state.narration)) {
    state.narration = 'none';
  }
  if (state.background && /^data:image\/(jpeg|png|webp);base64,/.test(state.background)) {
    bgImage = await loadImage(state.background);
    bgCacheVersion++;
  } else {
    state.background = null;
    bgImage = null;
    const bgObj = BACKGROUNDS.find((b) => b.id === state.theme);
    if (bgObj?.type === 'photo') await ensureThemePhoto(bgObj);
  }
  selected = 0;
  loadedAudio = null;
  await ensureActiveFontsLoaded();
  setUI();
  draw(0);
  saveLocal();
}

$('draftFile').onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    if (file.size > 20 * 1024 * 1024) throw Error('Project file is too large.');
    const data = JSON.parse(await file.text());
    await restoreDraft(data.state);
    status('Project restored.');
  } catch (err) {
    status(err.message || 'Could not open project file.', true);
  }
};

/* ── Set Full UI From State ─────────────────────────────────────────────── */
function setUI() {
  $('surah').value = state.surah;
  $('start').value = state.start;
  $('count').value = state.count;
  $('translation').value = state.translation;
  $('reciter').value = EVERYAYAH_FOLDERS[state.reciter] || state.reciter === 'none' ? state.reciter : 'ar.husary';
  $('channel').value = state.channel || '';

  for (const key of RANGE_KEYS) $(key).value = state[key];
  for (const key of CHECK_KEYS) $(key).checked = Boolean(state[key]);
  $('arabicFont').value = ARABIC_FONTS[state.arabicFont] ? state.arabicFont : 'Amiri Quran';
  $('translationFont').value = TRANSLATION_FONTS[state.translationFont] ? state.translationFont : 'DM Sans';

  applyRatio(state.ratio);
  updateFontSamples();
  syncColorInputs();
  syncAllSliders();
  updateSurahHints();
  updateSafetyUI();
  updateContrastBadges();
  renderThemes();
  renderVerseTabs();
  editUI();
  renderTimings();
  renderNarrationHint();
}

/* ── Mobile Preview Drawer ──────────────────────────────────────────────── */
function mobilePreview(open) {
  const area = $('previewArea');
  area.classList.toggle('mobile-open', open);
  $('mobilePreview').setAttribute('aria-expanded', String(open));
  if (open) {
    area.setAttribute('role', 'dialog');
    area.setAttribute('aria-modal', 'true');
    document.body.style.overflow = 'hidden';
    $('closeMobilePreview').focus();
  } else {
    area.removeAttribute('role');
    area.removeAttribute('aria-modal');
    document.body.style.overflow = '';
    $('mobilePreview').focus();
  }
}

$('mobilePreview').onclick = () => mobilePreview(!$('previewArea').classList.contains('mobile-open'));
$('closeMobilePreview').onclick = () => mobilePreview(false);
$('mobileNext').onclick = () => {
  mobilePreview(false);
  if (activeTab === 'audio') {
    $('export').scrollIntoView({ behavior: 'smooth', block: 'center' });
    $('review').focus();
  } else {
    switchTab(activeTab === 'verses' ? 'design' : 'audio');
  }
};

document.addEventListener('keydown', (e) => {
  if (!$('previewArea').classList.contains('mobile-open')) return;
  if (e.key === 'Escape') mobilePreview(false);
});

window.matchMedia('(max-width:760px)').addEventListener('change', (e) => {
  if (!e.matches) {
    $('previewArea').classList.remove('mobile-open');
    $('previewArea').removeAttribute('role');
    $('previewArea').removeAttribute('aria-modal');
    document.body.style.overflow = '';
    $('mobilePreview').setAttribute('aria-expanded', 'false');
  }
});

/* ── Bootstrap ──────────────────────────────────────────────────────────── */
(async () => {
  try {
    const [surahRes, defaultRes] = await Promise.all([
      fetchJson('data/surahs.json'),
      fetchJson('data/default-verses.json')
    ]);
    chapters = surahRes.data;
    chapters.forEach((c) => {
      const opt = document.createElement('option');
      opt.value = c.number;
      opt.textContent = `${c.number}. ${c.englishName} · ${c.name} (${c.numberOfAyahs} ayahs)`;
      $('surah').append(opt);
    });

    const ar = defaultRes.data.find((x) => x.edition.identifier === 'quran-uthmani');
    const tr = defaultRes.data.find((x) => x.edition.identifier === 'en.sahih');
    state.verses = ar.ayahs.slice(4, 6).map((v) => ({
      ayah: v.numberInSurah,
      number: v.number,
      arabic: v.text,
      meaning: tr.ayahs[v.numberInSurah - 1].text
    }));
    state.originals = structuredClone(state.verses);

    await ensureThemePhoto(BACKGROUNDS[0]);

    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem('ayah-studio-pro-draft'));
    } catch {}

    if (validDraft(saved)) {
      await restoreDraft(saved);
      status('Welcome back — your previous draft has been restored.');
    } else {
      await ensureActiveFontsLoaded();
      setUI();
      draw(0);
    }

    // Preload all font options in the background so font switches are instant
    preloadAllFontsInBackground();
  } catch (err) {
    console.error(err);
    status('Could not initialize the editor. Serve this folder over HTTP or reload the page.', true);
  }
})();
