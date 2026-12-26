'use strict';

const STORAGE_PREFIX = 'mask-study.';
const SCHEMA_VERSION = '1';
const KEYS = {
  schemaVersion: STORAGE_PREFIX + 'schemaVersion',
  lang: STORAGE_PREFIX + 'language',
  sound: STORAGE_PREFIX + 'sound',
  mode: STORAGE_PREFIX + 'mode',
  subMode: STORAGE_PREFIX + 'subMode',
  tapeColor: STORAGE_PREFIX + 'tapeColor',
  preset: STORAGE_PREFIX + 'preset',
  redHeight: STORAGE_PREFIX + 'redHeight',
  redOpacity: STORAGE_PREFIX + 'redOpacity',
  paperBoost: STORAGE_PREFIX + 'paperBoost',
  tapesBio: STORAGE_PREFIX + 'tapes.bio',
  tapesLaw: STORAGE_PREFIX + 'tapes.law',
  tapesCustom: STORAGE_PREFIX + 'tapes.custom',
  customImg: STORAGE_PREFIX + 'customImg'
};

const PRESET_TAPES = {
  bio: [
    { id: 't1', x: 22.8, y: 21.8, w: 35.5, h: 4.8, color: '#FACC15', revealed: false, status: 'none' },
    { id: 't2', x: 22.8, y: 40.6, w: 35.5, h: 4.8, color: '#6EE7B7', revealed: false, status: 'none' },
    { id: 't3', x: 22.8, y: 59.6, w: 35.5, h: 4.8, color: '#FDA4AF', revealed: false, status: 'none' },
    { id: 't4', x: 22.8, y: 78.6, w: 35.5, h: 4.8, color: '#93C5FD', revealed: false, status: 'none' }
  ],
  law: [
    { id: 'l1', x: 22.8, y: 21.8, w: 35.5, h: 4.8, color: '#FACC15', revealed: false, status: 'none' },
    { id: 'l2', x: 22.8, y: 40.6, w: 35.5, h: 4.8, color: '#FDA4AF', revealed: false, status: 'none' },
    { id: 'l3', x: 22.8, y: 59.6, w: 35.5, h: 4.8, color: '#6EE7B7', revealed: false, status: 'none' },
    { id: 'l4', x: 22.8, y: 78.6, w: 35.5, h: 4.8, color: '#93C5FD', revealed: false, status: 'none' }
  ]
};

const VALID_COLORS = ['#FACC15', '#6EE7B7', '#FDA4AF', '#93C5FD'];

function readStorage(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function writeStorage(key, value) {
  try { localStorage.setItem(key, value); return true; } catch { return false; }
}
function removeStorage(key) {
  try { localStorage.removeItem(key); } catch {}
}

function ensureSchema() {
  const saved = readStorage(KEYS.schemaVersion);
  if (saved !== SCHEMA_VERSION) {
    // Future migrations go here; keep existing valid keys intact on v1 stamp.
    writeStorage(KEYS.schemaVersion, SCHEMA_VERSION);
  }
}

function resetAllSettings() {
  Object.values(KEYS).forEach(k => removeStorage(k));
  writeStorage(KEYS.schemaVersion, SCHEMA_VERSION);
}

function reloadSafe() {
  if (location.protocol === 'file:') history.go(0);
  else location.replace(location.href);
}

ensureSchema();

function el(id) { return document.getElementById(id); }

function cloneTapes(list) {
  return list.map(t => ({
    id: String(t.id),
    x: Number(t.x),
    y: Number(t.y),
    w: Number(t.w),
    h: Number(t.h),
    color: VALID_COLORS.includes(t.color) ? t.color : '#FACC15',
    revealed: Boolean(t.revealed),
    status: t.status === 'known' || t.status === 'again' ? t.status : 'none'
  }));
}

function loadTapesFor(preset) {
  const key = preset === 'law' ? KEYS.tapesLaw : preset === 'custom' ? KEYS.tapesCustom : KEYS.tapesBio;
  const raw = readStorage(key);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const clean = parsed
          .filter(t => t && Number.isFinite(t.x) && Number.isFinite(t.y) && Number.isFinite(t.w) && Number.isFinite(t.h))
          .filter(t => t.w >= 2 && t.h >= 1.5 && t.x >= 0 && t.y >= 0 && t.x <= 100 && t.y <= 100 && t.x + t.w <= 102 && t.y + t.h <= 102);
        if (clean.length > 0 || preset === 'custom') return cloneTapes(clean);
      } else {
        removeStorage(key);
      }
    } catch {
      removeStorage(key);
    }
  }
  return PRESET_TAPES[preset] ? cloneTapes(PRESET_TAPES[preset]) : [];
}

function saveTapesFor(preset, list) {
  const key = preset === 'law' ? KEYS.tapesLaw : preset === 'custom' ? KEYS.tapesCustom : KEYS.tapesBio;
  writeStorage(key, JSON.stringify(list));
}

// Language setup following webapp-kit priority: ?lang= > saved > navigator.languages[0] > en
let langChoice = matchLanguage(new URLSearchParams(location.search).get('lang'));
langChoice ||= matchLanguage(readStorage(KEYS.lang));
const languageSelect = el('language');
languageSelect.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) {
  languageSelect.add(new Option(text.name, code));
}

function currentLang() {
  return langChoice || detectLanguage(navigator.languages, navigator.language);
}

function dict() {
  return messages[currentLang()] || messages.en;
}

const savedMode = readStorage(KEYS.mode);
const savedSubMode = readStorage(KEYS.subMode);
const savedColor = readStorage(KEYS.tapeColor);
const savedSound = readStorage(KEYS.sound);
const savedRedHeight = Number(readStorage(KEYS.redHeight));
const savedRedOpacity = Number(readStorage(KEYS.redOpacity));
const savedPaperBoost = readStorage(KEYS.paperBoost);
const savedPreset = readStorage(KEYS.preset);

const ICON_SOUND_ON = '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const ICON_SOUND_OFF = '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>';
const ICON_BADGE_ACTIVE = '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 2.5"/></svg>';
const ICON_BADGE_MASTERED = '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/></svg>';

const state = {
  mode: savedMode === 'redsheet' ? 'redsheet' : 'tape',
  subMode: savedSubMode === 'edit' ? 'edit' : 'study',
  preset: savedPreset === 'law' ? 'law' : 'bio',
  customImg: null,
  customDataUrl: null,
  tapeColor: VALID_COLORS.includes(savedColor) ? savedColor : '#FACC15',
  soundOn: savedSound !== '0',
  paperBoost: savedPaperBoost === '1',
  tapes: [],
  undoStack: [],
  activePopoverId: null,
  redHeightPct: Number.isFinite(savedRedHeight) && savedRedHeight >= 6 && savedRedHeight <= 100 ? savedRedHeight : 62,
  redOpacity: Number.isFinite(savedRedOpacity) && savedRedOpacity >= 40 && savedRedOpacity <= 100 ? savedRedOpacity : 100
};

let lastRemovedCustom = null;

let isDrawing = false;
let isDraggingRed = false;
// Used by site.js so an update never reloads mid-gesture.
function hasActiveWork() {
  return isDrawing || isDraggingRed;
}

const canvas = el('noteCanvas');
const ctx = canvas.getContext('2d');
const stageWrap = el('stageWrap');
const tapeLayer = el('tapeLayer');
const redSheetLayer = el('redSheetLayer');
const redSheetPane = el('redSheetPane');
const redSheetGloss = el('redSheetGloss');
const redSheetHandle = el('redSheetHandle');
const toastEl = el('toast');
const helpDialog = el('helpDialog');

// Subtle WebAudio feedback (zero audio files, zero silent keep-alive oscillators)
let audioCtx = null;
function playTone(type) {
  if (!state.soundOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    if (type === 'peel') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(580, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (type === 'ok') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.07);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === 'again') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.linearRampToValueAtTime(260, now + 0.12);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.14);
    }
  } catch {}
}

let toastTimer = null;
function hideToast() {
  toastEl.classList.remove('show', 'has-action');
  try {
    if (toastEl.matches(':popover-open')) toastEl.hidePopover();
  } catch {}
}

function showToast(msg, onUndo) {
  toastEl.textContent = '';
  const span = document.createElement('span');
  span.textContent = msg;
  toastEl.appendChild(span);
  if (typeof onUndo === 'function') {
    toastEl.classList.add('has-action');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-undo';
    btn.textContent = dict().undoAction;
    btn.addEventListener('click', () => {
      clearTimeout(toastTimer);
      hideToast();
      onUndo();
    });
    toastEl.appendChild(btn);
  } else {
    toastEl.classList.remove('has-action');
  }
  try {
    if (!toastEl.matches(':popover-open')) toastEl.showPopover();
  } catch {}
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, typeof onUndo === 'function' ? 4500 : 1800);
}

let errorShown = false;
function showErrorBanner() {
  if (errorShown) return;
  const banner = el('errorBanner');
  if (!banner) return;
  errorShown = true;
  banner.hidden = false;
}

window.addEventListener('error', () => showErrorBanner());
window.addEventListener('unhandledrejection', () => showErrorBanner());

// ==================== High-Resolution Stationery Note Renderer ====================
function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function drawPaperBase(w, h) {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#EEF2F6';
  ctx.lineWidth = 1.5;
  for (let y = 130; y < h - 40; y += 44) {
    ctx.beginPath();
    ctx.moveTo(96, y);
    ctx.lineTo(w - 50, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(96, 0);
  ctx.lineTo(96, h);
  ctx.stroke();

  for (let i = 0; i < 6; i++) {
    const cy = 175 + i * 230;
    ctx.beginPath();
    ctx.arc(46, cy, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#F1F0EA';
    ctx.fill();
    ctx.strokeStyle = '#D6D3CD';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawRedKeyword(text, x, y, fontSize) {
  ctx.save();
  ctx.font = `800 ${fontSize}px -apple-system, BlinkMacSystemFont, "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif`;
  ctx.fillStyle = '#FF3838';
  ctx.fillText(text, x, y);
  const m = ctx.measureText(text);
  ctx.strokeStyle = '#FF4D4D';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y + 8);
  ctx.lineTo(x + m.width, y + 8);
  ctx.stroke();
  ctx.restore();
}

function drawBioNote() {
  const w = 1200, h = 1500;
  canvas.width = w;
  canvas.height = h;
  drawPaperBase(w, h);

  const isZh = currentLang() === 'zh-TW';
  const fontSans = '-apple-system, BlinkMacSystemFont, "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';

  ctx.fillStyle = '#1C1917';
  ctx.font = `900 40px ${fontSans}`;
  ctx.fillText(isZh ? 'CH.04 細胞生物學 — 考前核心重點整理' : 'CH.04 Cell Biology — Exam Cheat Sheet', 130, 88);

  ctx.fillStyle = '#F3F1EA';
  roundRect(ctx, 880, 48, 255, 48, 24);
  ctx.fill();
  ctx.fillStyle = '#57534E';
  ctx.font = `700 22px ${fontSans}`;
  ctx.fillText(isZh ? '★ 必考紅字筆記 ★' : '★ RED-INK NOTES ★', 912, 80);

  // Section 1
  ctx.fillStyle = '#1C1917';
  ctx.font = `800 30px ${fontSans}`;
  ctx.fillText(isZh ? '1. 能量代謝與胞器構造' : '1. Energy Metabolism & Organelles', 130, 215);
  ctx.font = `500 27px ${fontSans}`;
  ctx.fillStyle = '#292524';
  ctx.fillText(isZh ? '• 細胞內進行有氧呼吸、具有雙層膜的主要場所：' : '• Main double-membrane site of aerobic respiration:', 140, 286);
  ctx.fillStyle = '#57534E';
  ctx.fillText(isZh ? '  ➜ 重點：' : '  ➜ Key:', 140, 376);
  drawRedKeyword(isZh ? '粒線體 (Mitochondria)' : 'Mitochondria (ATP)', 290, 376, 30);
  ctx.fillStyle = '#44403C';
  ctx.font = `500 24px ${fontSans}`;
  ctx.fillText(isZh ? '  ※ 內膜向內摺疊形成「嵴 (Cristae)」，大幅增加反應表面積。' : '  * Inner membrane folds into Cristae to maximize ATP yield.', 140, 442);

  // Mini mitochondria diagram
  ctx.save();
  ctx.translate(990, 260);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 92, 50, -0.15, 0, Math.PI * 2);
  ctx.fillStyle = '#FFF7ED';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 3;
  ctx.moveTo(-64, 8);
  ctx.bezierCurveTo(-42, -28, -32, 28, -14, -22);
  ctx.bezierCurveTo(6, 26, 20, -26, 40, 20);
  ctx.bezierCurveTo(52, -16, 62, 10, 68, -6);
  ctx.stroke();
  ctx.fillStyle = '#64748B';
  ctx.font = `700 18px ${fontSans}`;
  ctx.fillText('Cristae', -30, 72);
  ctx.restore();

  // Section 2
  ctx.fillStyle = '#1C1917';
  ctx.font = `800 30px ${fontSans}`;
  ctx.fillText(isZh ? '2. 細胞膜運輸機制' : '2. Membrane Transport', 130, 526);
  ctx.font = `500 27px ${fontSans}`;
  ctx.fillStyle = '#292524';
  ctx.fillText(isZh ? '• 磷脂雙層構成「流體鑲嵌模型」，具備何種特性？' : '• Fluid mosaic phospholipid bilayer exhibits:', 140, 586);
  ctx.fillStyle = '#57534E';
  ctx.fillText(isZh ? '  ➜ 重點：' : '  ➜ Key:', 140, 658);
  drawRedKeyword(isZh ? '選擇性通透 (Selective)' : 'Selective Permeability', 290, 658, 30);
  ctx.fillStyle = '#44403C';
  ctx.font = `500 24px ${fontSans}`;
  ctx.fillText(isZh ? '  ※ 小分子非極性物質（如 O₂、CO₂）可直接簡單擴散通過。' : '  * Non-polar gases (O2, CO2) cross freely via simple diffusion.', 140, 726);

  // Section 3
  ctx.fillStyle = '#1C1917';
  ctx.font = `800 30px ${fontSans}`;
  ctx.fillText(isZh ? '3. 蛋白質修飾與分泌路徑' : '3. Protein Processing & Secretion', 130, 812);
  ctx.font = `500 27px ${fontSans}`;
  ctx.fillStyle = '#292524';
  ctx.fillText(isZh ? '• 核糖體合成後，負責加工、分類與打包分泌的胞器：' : '• Organelle that packages & sorts secreted proteins:', 140, 872);
  ctx.fillStyle = '#57534E';
  ctx.fillText(isZh ? '  ➜ 重點：' : '  ➜ Key:', 140, 943);
  drawRedKeyword(isZh ? '高基氏體 (Golgi Body)' : 'Golgi Apparatus', 290, 943, 30);
  ctx.fillStyle = '#44403C';
  ctx.font = `500 24px ${fontSans}`;
  ctx.fillText(isZh ? '  ※ 路徑口訣：粗面內質網 → 運輸囊泡 → 順面進入 → 反面分泌。' : '  * Route: Rough ER -> Transport Vesicle -> Cis face -> Trans face.', 140, 1010);

  // Section 4
  ctx.fillStyle = '#1C1917';
  ctx.font = `800 30px ${fontSans}`;
  ctx.fillText(isZh ? '4. 細胞能量貨幣與酵素' : '4. Cellular Energy Currency', 130, 1098);
  ctx.font = `500 27px ${fontSans}`;
  ctx.fillStyle = '#292524';
  ctx.fillText(isZh ? '• 氧化磷酸化最後一步由哪種蛋白複合體驅動合成？' : '• Final enzyme complex driving ATP synthesis:', 140, 1158);
  ctx.fillStyle = '#57534E';
  ctx.fillText(isZh ? '  ➜ 重點：' : '  ➜ Key:', 140, 1228);
  drawRedKeyword(isZh ? 'ATP 合成酶 (Synthase)' : 'ATP Synthase Complex', 290, 1228, 30);
  ctx.fillStyle = '#44403C';
  ctx.font = `500 24px ${fontSans}`;
  ctx.fillText(isZh ? '  ※ 利用氫離子 (H⁺) 跨膜梯度推動轉子旋轉，將 ADP 轉為 ATP。' : '  * Driven by H+ proton gradient across the inner membrane.', 140, 1296);

  ctx.fillStyle = '#64748B';
  ctx.font = `600 21px ${fontSans}`;
  ctx.fillText(isZh ? '✎ 試試看：切換「經典紅膜濾鏡」上下拖曳，所有紅字會瞬間隱形！' : '✎ Tip: Switch to "Red Sheet Filter" and drag over these red keywords!', 135, 1412);
}

function drawLawNote() {
  const w = 1200, h = 1500;
  canvas.width = w;
  canvas.height = h;
  drawPaperBase(w, h);

  const isZh = currentLang() === 'zh-TW';
  const fontSans = '-apple-system, BlinkMacSystemFont, "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';

  ctx.fillStyle = '#1C1917';
  ctx.font = `900 40px ${fontSans}`;
  ctx.fillText(isZh ? '民法總則 — 國考高頻法條速記' : 'Civil Law — Core Exam Provisions', 130, 88);

  ctx.fillStyle = '#F3F1EA';
  roundRect(ctx, 880, 48, 255, 48, 24);
  ctx.fill();
  ctx.fillStyle = '#57534E';
  ctx.font = `700 22px ${fontSans}`;
  ctx.fillText(isZh ? '★ 必背關鍵條文 ★' : '★ BAR EXAM KEY ★', 912, 80);

  // Section 1
  ctx.fillStyle = '#1C1917';
  ctx.font = `800 30px ${fontSans}`;
  ctx.fillText(isZh ? '一、自然人之行為能力（民法 §12–13）' : '1. Legal Capacity of Natural Persons', 130, 215);
  ctx.font = `500 27px ${fontSans}`;
  ctx.fillStyle = '#292524';
  ctx.fillText(isZh ? '• 滿十八歲為成年，即依法取得何種資格？' : '• Reaching age 18 grants what legal status?', 140, 286);
  ctx.fillStyle = '#57534E';
  ctx.fillText(isZh ? '  ➜ 法條：' : '  ➜ Rule:', 140, 376);
  drawRedKeyword(isZh ? '完全行為能力人' : 'Full Legal Capacity', 290, 376, 30);
  ctx.fillStyle = '#44403C';
  ctx.font = `500 24px ${fontSans}`;
  ctx.fillText(isZh ? '  ※ 未滿七歲為無行為能力人；滿七歲以上未成年人為限制行為能力人。' : '  * Under 7: No capacity; Age 7 to 17: Limited capacity.', 140, 442);

  // Section 2
  ctx.fillStyle = '#1C1917';
  ctx.font = `800 30px ${fontSans}`;
  ctx.fillText(isZh ? '二、意思表示之瑕疵（民法 §88）' : '2. Defective Declaration of Intent', 130, 526);
  ctx.font = `500 27px ${fontSans}`;
  ctx.fillStyle = '#292524';
  ctx.fillText(isZh ? '• 表意人若非因自己過失，得撤銷何種意思表示？' : '• Revocable if made without own fault:', 140, 586);
  ctx.fillStyle = '#57534E';
  ctx.fillText(isZh ? '  ➜ 法條：' : '  ➜ Rule:', 140, 658);
  drawRedKeyword(isZh ? '意思表示內容錯誤' : 'Mistake in Declaration', 290, 658, 30);
  ctx.fillStyle = '#44403C';
  ctx.font = `500 24px ${fontSans}`;
  ctx.fillText(isZh ? '  ※ 撤銷權之除斥期間：自意思表示後經過「一年」即消滅（§90）。' : '  * Right of revocation expires 1 year after declaration.', 140, 726);

  // Section 3
  ctx.fillStyle = '#1C1917';
  ctx.font = `800 30px ${fontSans}`;
  ctx.fillText(isZh ? '三、一般請求權消滅時效（民法 §125）' : '3. General Statute of Limitations', 130, 812);
  ctx.font = `500 27px ${fontSans}`;
  ctx.fillStyle = '#292524';
  ctx.fillText(isZh ? '• 一般民事請求權因多久不行使而消滅？' : '• General civil claims extinguish after:', 140, 872);
  ctx.fillStyle = '#57534E';
  ctx.fillText(isZh ? '  ➜ 法條：' : '  ➜ Rule:', 140, 943);
  drawRedKeyword(isZh ? '消滅時效十五年' : '15 Years Limitation', 290, 943, 30);
  ctx.fillStyle = '#44403C';
  ctx.font = `500 24px ${fontSans}`;
  ctx.fillText(isZh ? '  ※ 利息、紅利、租金等定期給付債權適用 5 年短期時效（§126）。' : '  * Periodic payments (rent, interest) use 5-year period.', 140, 1010);

  // Section 4
  ctx.fillStyle = '#1C1917';
  ctx.font = `800 30px ${fontSans}`;
  ctx.fillText(isZh ? '四、無權處分之效力（民法 §118）' : '4. Unauthorized Disposition', 130, 1098);
  ctx.font = `500 27px ${fontSans}`;
  ctx.fillStyle = '#292524';
  ctx.fillText(isZh ? '• 無權利人就權利標的物所為之處分，效力為何？' : '• Disposition made without title is:', 140, 1158);
  ctx.fillStyle = '#57534E';
  ctx.fillText(isZh ? '  ➜ 法條：' : '  ➜ Rule:', 140, 1228);
  drawRedKeyword(isZh ? '效力未定（須經承認）' : 'Pending Ratification', 290, 1228, 30);
  ctx.fillStyle = '#44403C';
  ctx.font = `500 24px ${fontSans}`;
  ctx.fillText(isZh ? '  ※ 經有權利人承認始生效力；若受讓人善意受讓動產則受 §801 保護。' : '  * Becomes valid upon ratification by the rightful owner.', 140, 1296);

  ctx.fillStyle = '#64748B';
  ctx.font = `600 21px ${fontSans}`;
  ctx.fillText(isZh ? '✎ 試試看：切換「經典紅膜濾鏡」上下拖曳，所有紅字條文瞬間隱形！' : '✎ Tip: Try the Red Sheet Filter to test your memory on red text!', 135, 1412);
}

function renderCanvas() {
  if (state.preset === 'custom' && state.customImg) {
    const img = state.customImg;
    const maxDim = 1400;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  } else if (state.preset === 'custom') {
    return;
  } else if (state.preset === 'law') {
    drawLawNote();
  } else {
    drawBioNote();
  }
}

function pushUndo() {
  state.undoStack.push(cloneTapes(state.tapes));
  if (state.undoStack.length > 20) state.undoStack.shift();
  el('btnUndoTape').disabled = state.undoStack.length === 0;
}

function syncUndoBtn() {
  el('btnUndoTape').disabled = state.undoStack.length === 0;
}

// ==================== Tape Rendering & Interactions ====================
function renderTapes() {
  tapeLayer.innerHTML = '';
  tapeLayer.classList.toggle('edit-mode', state.subMode === 'edit');
  const d = dict();

  state.tapes.forEach((t, idx) => {
    const node = document.createElement('div');
    node.className = 'tape-item';
    if (t.revealed && state.subMode === 'study') node.classList.add('revealed');
    if (t.status === 'known') node.classList.add('status-known');
    if (t.status === 'again') node.classList.add('status-again');

    node.style.left = t.x + '%';
    node.style.top = t.y + '%';
    node.style.width = t.w + '%';
    node.style.height = t.h + '%';
    node.style.backgroundColor = t.color;
    node.dataset.id = t.id;
    node.setAttribute('role', 'button');
    node.setAttribute('tabindex', '0');
    node.setAttribute('aria-label', `#${idx + 1} ${t.revealed ? d.btnKnown + ' / ' + d.btnAgain : d.tapToReveal}`);

    const label = document.createElement('span');
    label.className = 'tape-label';
    label.textContent = `#${idx + 1} ${d.tapToReveal}`;
    node.appendChild(label);

    if (state.subMode === 'edit') {
      const delBtn = document.createElement('button');
      delBtn.className = 'tape-del';
      delBtn.type = 'button';
      delBtn.setAttribute('aria-label', d.deleteTape);
      const delDot = document.createElement('span');
      delDot.className = 'tape-del-dot';
      delDot.setAttribute('aria-hidden', 'true');
      delDot.textContent = '×';
      delBtn.appendChild(delDot);
      delBtn.addEventListener('pointerdown', e => e.stopPropagation());
      delBtn.addEventListener('click', e => {
        e.stopPropagation();
        pushUndo();
        state.tapes = state.tapes.filter(item => item.id !== t.id);
        if (state.activePopoverId === t.id) state.activePopoverId = null;
        saveTapesFor(state.preset, state.tapes);
        renderTapes();
        updateStats();
      });
      node.appendChild(delBtn);

      node.addEventListener('keydown', e => {
        if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
          delBtn.click();
        }
      });
    } else {
      if (t.status === 'known' || t.status === 'again') {
        const badge = document.createElement('span');
        badge.className = `tape-status-badge ${t.status}`;
        badge.textContent = t.status === 'known' ? '✓' : '!';
        badge.setAttribute('aria-hidden', 'true');
        node.appendChild(badge);
      }

      const toggleTape = () => {
        t.revealed = !t.revealed;
        playTone('peel');
        state.activePopoverId = t.revealed ? t.id : null;
        saveTapesFor(state.preset, state.tapes);
        renderTapes();
      };

      node.addEventListener('click', e => {
        e.stopPropagation();
        toggleTape();
      });
      node.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleTape();
        }
      });
    }

    tapeLayer.appendChild(node);
  });

  // Floating grade popover with smart top/bottom flip
  if (state.subMode === 'study' && state.activePopoverId) {
    const target = state.tapes.find(t => t.id === state.activePopoverId && t.revealed);
    if (target) {
      const pop = document.createElement('div');
      pop.className = 'grade-popover';
      pop.addEventListener('pointerdown', e => e.stopPropagation());
      const centerX = Math.min(80, Math.max(20, target.x + target.w / 2));
      const openBelow = target.y < 14;
      if (openBelow) {
        pop.classList.add('below');
        pop.style.top = Math.min(92, target.y + target.h) + '%';
      } else {
        pop.style.top = target.y + '%';
      }
      pop.style.left = centerX + '%';

      const btnOk = document.createElement('button');
      btnOk.type = 'button';
      btnOk.className = 'grade-btn ok';
      btnOk.textContent = d.btnKnown;
      btnOk.addEventListener('click', e => {
        e.stopPropagation();
        target.status = 'known';
        state.activePopoverId = null;
        playTone('ok');
        saveTapesFor(state.preset, state.tapes);
        renderTapes();
        updateStats();
        checkAllMastered();
      });

      const btnAgain = document.createElement('button');
      btnAgain.type = 'button';
      btnAgain.className = 'grade-btn again';
      btnAgain.textContent = d.btnAgain;
      btnAgain.addEventListener('click', e => {
        e.stopPropagation();
        target.status = 'again';
        state.activePopoverId = null;
        playTone('again');
        saveTapesFor(state.preset, state.tapes);
        renderTapes();
        updateStats();
      });

      pop.append(btnOk, btnAgain);
      tapeLayer.appendChild(pop);
    }
  }
}

function checkAllMastered() {
  if (state.tapes.length > 0 && state.tapes.every(t => t.status === 'known')) {
    showToast(dict().toastMastered);
  }
}

function updateStats() {
  const total = state.tapes.length;
  const known = state.tapes.filter(t => t.status === 'known').length;
  const again = state.tapes.filter(t => t.status === 'again').length;
  const left = total - known - again;
  const pct = total === 0 ? 0 : Math.round((known / total) * 100);

  el('progressPct').textContent = pct + '%';
  el('progressFrac').textContent = `${known} / ${total}`;
  el('progressFill').style.width = pct + '%';
  el('progressTrack').setAttribute('aria-valuenow', String(pct));
  el('statLeft').textContent = String(left);
  el('statKnown').textContent = String(known);
  el('statAgain').textContent = String(again);
  const allMastered = total > 0 && known === total;
  const badgeEl = el('badgeMastery');
  badgeEl.innerHTML = allMastered ? ICON_BADGE_MASTERED : ICON_BADGE_ACTIVE;
  badgeEl.classList.toggle('mastered', allMastered);
}

// ==================== Drag-to-Draw New Tape (Edit Mode) ====================
let drawStart = null;
let previewEl = null;

tapeLayer.addEventListener('pointerdown', e => {
  if (state.mode !== 'tape' || state.subMode !== 'edit') {
    if (state.activePopoverId && e.target === tapeLayer) {
      state.activePopoverId = null;
      renderTapes();
    }
    return;
  }
  if (e.target !== tapeLayer) return;

  const rect = tapeLayer.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
  const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
  drawStart = { xPct, yPct };
  isDrawing = true;

  previewEl = document.createElement('div');
  previewEl.className = 'draw-preview';
  previewEl.style.backgroundColor = state.tapeColor;
  previewEl.style.left = xPct + '%';
  previewEl.style.top = yPct + '%';
  previewEl.style.width = '0%';
  previewEl.style.height = '0%';
  tapeLayer.appendChild(previewEl);
  try { tapeLayer.setPointerCapture(e.pointerId); } catch {}
});

tapeLayer.addEventListener('pointermove', e => {
  if (!drawStart || !previewEl) return;
  const rect = tapeLayer.getBoundingClientRect();
  const curX = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
  const curY = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));

  previewEl.style.left = Math.min(drawStart.xPct, curX) + '%';
  previewEl.style.top = Math.min(drawStart.yPct, curY) + '%';
  previewEl.style.width = Math.abs(curX - drawStart.xPct) + '%';
  previewEl.style.height = Math.abs(curY - drawStart.yPct) + '%';
});

function finishDrawing() {
  if (!drawStart || !previewEl) return;
  const left = parseFloat(previewEl.style.left);
  const top = parseFloat(previewEl.style.top);
  const width = parseFloat(previewEl.style.width);
  const height = parseFloat(previewEl.style.height);

  previewEl.remove();
  previewEl = null;
  drawStart = null;
  isDrawing = false;

  if (width >= 3 && height >= 1.8) {
    pushUndo();
    state.tapes.push({
      id: 'u_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      x: Math.round(left * 10) / 10,
      y: Math.round(top * 10) / 10,
      w: Math.round(width * 10) / 10,
      h: Math.round(height * 10) / 10,
      color: state.tapeColor,
      revealed: false,
      status: 'none'
    });
    playTone('peel');
    saveTapesFor(state.preset, state.tapes);
    renderTapes();
    updateStats();
    showToast(dict().toastAdded);
  }
}

function cancelActiveDraw() {
  if (previewEl) previewEl.remove();
  previewEl = null;
  drawStart = null;
  isDrawing = false;
}

tapeLayer.addEventListener('pointerup', finishDrawing);
tapeLayer.addEventListener('pointercancel', cancelActiveDraw);

// ==================== Draggable Red Sheet Logic ====================
function updateRedSheetUI() {
  const pct = Math.round(state.redHeightPct);
  const h = state.redHeightPct + '%';
  redSheetPane.style.height = h;
  redSheetGloss.style.height = h;
  redSheetPane.style.opacity = (state.redOpacity / 100).toFixed(2);
  redSheetHandle.classList.toggle('inside', state.redHeightPct > 93);
  redSheetHandle.setAttribute('aria-valuenow', String(pct));
  redSheetHandle.setAttribute('aria-valuetext', pct + '%');
  el('redHeightSlider').value = String(pct);
  el('redHeightVal').textContent = pct + '%';
  el('redOpacitySlider').value = String(state.redOpacity);
  el('redOpacityVal').textContent = state.redOpacity + '%';
}

function startRedDrag(e) {
  isDraggingRed = true;
  try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
  moveRedDrag(e);
}

function moveRedDrag(e) {
  if (!isDraggingRed) return;
  const rect = stageWrap.getBoundingClientRect();
  if (!rect.height) return;
  const pct = ((e.clientY - rect.top) / rect.height) * 100;
  state.redHeightPct = Math.max(6, Math.min(100, pct));
  updateRedSheetUI();
}

function endRedDrag() {
  if (!isDraggingRed) return;
  isDraggingRed = false;
  writeStorage(KEYS.redHeight, String(Math.round(state.redHeightPct)));
}

redSheetHandle.addEventListener('pointerdown', startRedDrag);
redSheetHandle.addEventListener('pointermove', moveRedDrag);
redSheetHandle.addEventListener('pointerup', endRedDrag);
redSheetHandle.addEventListener('pointercancel', endRedDrag);
redSheetHandle.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
    e.preventDefault();
    state.redHeightPct = Math.min(100, state.redHeightPct + 5);
    updateRedSheetUI();
    writeStorage(KEYS.redHeight, String(Math.round(state.redHeightPct)));
  } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
    e.preventDefault();
    state.redHeightPct = Math.max(6, state.redHeightPct - 5);
    updateRedSheetUI();
    writeStorage(KEYS.redHeight, String(Math.round(state.redHeightPct)));
  }
});

redSheetPane.addEventListener('pointerdown', startRedDrag);
redSheetPane.addEventListener('pointermove', moveRedDrag);
redSheetPane.addEventListener('pointerup', endRedDrag);
redSheetPane.addEventListener('pointercancel', endRedDrag);

// ==================== Mode, Preset & Source Sync ====================
function applyPaperBoost() {
  const active = state.mode === 'redsheet' && state.paperBoost;
  canvas.classList.toggle('paper-boost', active);
  const btn = el('btnPaperBoost');
  if (btn) btn.setAttribute('aria-checked', String(state.paperBoost));
}

function applyMode() {
  cancelActiveDraw();
  isDraggingRed = false;
  const isTape = state.mode === 'tape';
  el('btnModeTape').classList.toggle('active', isTape);
  el('btnModeTape').setAttribute('aria-selected', String(isTape));
  el('btnModeRed').classList.toggle('active', !isTape);
  el('btnModeRed').setAttribute('aria-selected', String(!isTape));
  el('tapePanel').hidden = !isTape;
  el('redPanel').hidden = isTape;
  tapeLayer.classList.toggle('hidden', !isTape);
  redSheetLayer.classList.toggle('hidden', isTape);
  applyPaperBoost();
  updateHintText();
}

function applySubMode() {
  cancelActiveDraw();
  const isStudy = state.subMode === 'study';
  el('btnSubStudy').classList.toggle('active', isStudy);
  el('btnSubEdit').classList.toggle('active', !isStudy);
  el('swatchRow').hidden = isStudy;
  el('progressCard').hidden = !isStudy;
  state.activePopoverId = null;
  renderTapes();
  updateHintText();
}

function updateSourceUI() {
  const hasCustom = Boolean(state.customImg);
  el('presetBio').classList.toggle('active', state.preset === 'bio');
  el('presetLaw').classList.toggle('active', state.preset === 'law');
  el('presetCustom').hidden = !hasCustom;
  el('presetCustom').classList.toggle('active', state.preset === 'custom');
  el('btnRotate').hidden = !(hasCustom && state.preset === 'custom');
  el('btnRemoveCustom').hidden = !(hasCustom && state.preset === 'custom');
  const d = dict();
  const resetLabel = el('resetTapesLabel');
  if (resetLabel) {
    resetLabel.textContent = state.preset === 'custom' ? d.clearCustomTapes : d.resetTapesDefault;
  }
}

function updateHintText() {
  const d = dict();
  const hintEl = el('stageHint');
  if (state.mode === 'redsheet') hintEl.textContent = d.hintRed;
  else hintEl.textContent = state.subMode === 'study' ? d.hintStudy : d.hintEdit;
}

function loadPreset(name, persist = true) {
  state.preset = name;
  state.undoStack = [];
  state.activePopoverId = null;
  if (persist) writeStorage(KEYS.preset, name);
  state.tapes = loadTapesFor(name);
  updateSourceUI();
  syncUndoBtn();
  renderCanvas();
  renderTapes();
  updateStats();
}

function applyLang() {
  const code = currentLang();
  const d = dict();
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title = d.pageTitle;
  languageSelect.options[0].textContent = d.auto;
  languageSelect.value = langChoice || 'auto';

  el('appTitle').textContent = d.appTitle;
  el('language').setAttribute('aria-label', d.language);
  el('help').setAttribute('aria-label', d.help);
  el('close').setAttribute('aria-label', d.close);
  el('btnSound').setAttribute('aria-label', state.soundOn ? d.soundOn : d.soundOff);
  el('btnSound').title = state.soundOn ? d.soundOn : d.soundOff;
  el('btnShare').setAttribute('aria-label', d.share);
  el('btnShare').title = d.share;
  el('btnRotate').setAttribute('aria-label', d.rotateLabel);
  el('btnRotate').title = d.rotateLabel;
  el('btnRemoveCustom').setAttribute('aria-label', d.removePhoto);
  el('btnRemoveCustom').title = d.removePhoto;
  el('redSheetHandle').setAttribute('aria-label', d.redPosition);
  el('moreApps').setAttribute('aria-label', d.moreAppsAria);

  const colorLabels = {
    '#FACC15': d.colorYellow,
    '#6EE7B7': d.colorMint,
    '#FDA4AF': d.colorPink,
    '#93C5FD': d.colorBlue
  };
  document.querySelectorAll('.swatch').forEach(sw => {
    const lbl = colorLabels[sw.dataset.color];
    if (lbl) {
      sw.setAttribute('aria-label', lbl);
      sw.title = lbl;
    }
  });

  document.querySelectorAll('[data-text]').forEach(node => {
    const key = node.dataset.text;
    if (d[key]) node.textContent = d[key];
  });

  el('helpTape').innerHTML = d.helpTape;
  el('helpRed').innerHTML = d.helpRed;
  el('helpPhoto').innerHTML = d.helpPhoto;
  el('helpPrivacy').innerHTML = d.helpPrivacy;

  updateSourceUI();
  updateHintText();
  renderCanvas();
  renderTapes();
}

// ==================== Share Helper (R053: clean URL, no private data) ====================
function shareURL() {
  const isOfficial = location.origin === 'https://peterkuo.github.io';
  const base = isOfficial
    ? 'https://peterkuo.github.io/mask-study/'
    : location.protocol === 'file:'
      ? 'https://peterkuo.github.io/mask-study/'
      : location.origin + location.pathname;
  return base + '?lang=' + encodeURIComponent(currentLang());
}

async function handleShare() {
  const d = dict();
  const url = shareURL();
  if (navigator.share) {
    try {
      await navigator.share({ title: d.appTitle, url });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(url);
      showToast(d.shareCopied);
      return;
    } catch {}
  }
  try {
    const tmp = document.createElement('textarea');
    tmp.value = url;
    tmp.setAttribute('readonly', '');
    tmp.style.position = 'fixed';
    tmp.style.opacity = '0';
    document.body.appendChild(tmp);
    tmp.select();
    const ok = document.execCommand('copy');
    tmp.remove();
    if (ok) {
      showToast(d.shareCopied);
      return;
    }
  } catch {}
  window.prompt(d.sharePrompt, url);
}

// ==================== Custom Image Upload & Compression ====================
function saveCompressedCustomImage(img) {
  try {
    const maxDim = 1200;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const tmp = document.createElement('canvas');
    tmp.width = Math.max(1, Math.round(img.width * scale));
    tmp.height = Math.max(1, Math.round(img.height * scale));
    const tctx = tmp.getContext('2d');
    tctx.fillStyle = '#FFFFFF';
    tctx.fillRect(0, 0, tmp.width, tmp.height);
    tctx.drawImage(img, 0, 0, tmp.width, tmp.height);
    const dataUrl = tmp.toDataURL('image/jpeg', 0.78);
    state.customDataUrl = dataUrl;
    if (dataUrl.length <= 1200000) {
      writeStorage(KEYS.customImg, dataUrl);
    } else {
      removeStorage(KEYS.customImg);
    }
  } catch {
    removeStorage(KEYS.customImg);
  }
}

function loadCustomImageFromUrl(dataUrl, clearTapes, notify, saveImg = clearTapes) {
  const img = new Image();
  img.onload = () => {
    state.customImg = img;
    state.customDataUrl = dataUrl;
    if (clearTapes) {
      state.tapes = [];
      saveTapesFor('custom', []);
    }
    if (saveImg) {
      saveCompressedCustomImage(img);
    }
    state.preset = 'custom';
    writeStorage(KEYS.preset, 'custom');
    state.undoStack = [];
    state.activePopoverId = null;
    if (!clearTapes) state.tapes = loadTapesFor('custom');
    updateSourceUI();
    syncUndoBtn();
    renderCanvas();
    renderTapes();
    updateStats();
    if (notify) showToast(dict().toastUploaded);
  };
  img.onerror = () => {
    if (notify) showToast(dict().toastInvalidImage);
  };
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    if (notify) showToast(dict().toastInvalidImage);
    return;
  }
  img.src = dataUrl;
}

// ==================== Event Bindings ====================
el('btnModeTape').addEventListener('click', () => {
  state.mode = 'tape';
  writeStorage(KEYS.mode, state.mode);
  applyMode();
});
el('btnModeRed').addEventListener('click', () => {
  state.mode = 'redsheet';
  writeStorage(KEYS.mode, state.mode);
  applyMode();
});
['btnModeTape', 'btnModeRed'].forEach((id, idx) => {
  el(id).addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const nextId = idx === 0 ? 'btnModeRed' : 'btnModeTape';
      el(nextId).focus();
      el(nextId).click();
    }
  });
});
el('btnSubStudy').addEventListener('click', () => {
  state.subMode = 'study';
  writeStorage(KEYS.subMode, state.subMode);
  applySubMode();
});
el('btnSubEdit').addEventListener('click', () => {
  state.subMode = 'edit';
  writeStorage(KEYS.subMode, state.subMode);
  applySubMode();
});

document.querySelectorAll('.swatch').forEach(sw => {
  if (sw.dataset.color === state.tapeColor) sw.classList.add('active');
  else sw.classList.remove('active');
  sw.addEventListener('click', () => {
    document.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
    sw.classList.add('active');
    state.tapeColor = sw.dataset.color;
    writeStorage(KEYS.tapeColor, state.tapeColor);
  });
});

function undoLastTapeChange() {
  if (!state.undoStack.length) return false;
  state.tapes = state.undoStack.pop();
  state.activePopoverId = null;
  saveTapesFor(state.preset, state.tapes);
  syncUndoBtn();
  renderTapes();
  updateStats();
  showToast(dict().toastUndone);
  return true;
}

el('btnUndoTape').addEventListener('click', () => {
  undoLastTapeChange();
});

el('btnResetTapes').addEventListener('click', () => {
  pushUndo();
  state.tapes = PRESET_TAPES[state.preset] ? cloneTapes(PRESET_TAPES[state.preset]) : [];
  state.activePopoverId = null;
  saveTapesFor(state.preset, state.tapes);
  renderTapes();
  updateStats();
  showToast(dict().toastResetTapes, undoLastTapeChange);
});

el('btnCoverAll').addEventListener('click', () => {
  state.tapes.forEach(t => { t.revealed = false; t.status = 'none'; });
  state.activePopoverId = null;
  playTone('peel');
  saveTapesFor(state.preset, state.tapes);
  renderTapes();
  updateStats();
  showToast(dict().toastCovered);
});

el('btnRetryMissed').addEventListener('click', () => {
  const missed = state.tapes.filter(t => t.status === 'again');
  if (missed.length === 0) {
    showToast(dict().toastNoMissed);
    return;
  }
  state.tapes.forEach(t => {
    if (t.status === 'again') t.revealed = false;
    else if (t.status === 'known') t.revealed = true;
  });
  state.activePopoverId = null;
  playTone('peel');
  saveTapesFor(state.preset, state.tapes);
  renderTapes();
  showToast(dict().toastRetryMissed.replace('{n}', String(missed.length)));
});

el('btnRevealAll').addEventListener('click', () => {
  state.tapes.forEach(t => { t.revealed = true; });
  state.activePopoverId = null;
  playTone('peel');
  saveTapesFor(state.preset, state.tapes);
  renderTapes();
});

el('redHeightSlider').addEventListener('input', e => {
  state.redHeightPct = Number(e.target.value);
  updateRedSheetUI();
  writeStorage(KEYS.redHeight, String(Math.round(state.redHeightPct)));
});
el('redOpacitySlider').addEventListener('input', e => {
  state.redOpacity = Number(e.target.value);
  updateRedSheetUI();
  writeStorage(KEYS.redOpacity, String(state.redOpacity));
});
el('btnRedFull').addEventListener('click', () => {
  state.redHeightPct = 100;
  updateRedSheetUI();
  writeStorage(KEYS.redHeight, '100');
});
el('btnRedHalf').addEventListener('click', () => {
  state.redHeightPct = 55;
  updateRedSheetUI();
  writeStorage(KEYS.redHeight, '55');
});
el('btnRedPeek').addEventListener('click', () => {
  state.redHeightPct = 6;
  updateRedSheetUI();
  writeStorage(KEYS.redHeight, '6');
});

el('btnPaperBoost').addEventListener('click', () => {
  state.paperBoost = !state.paperBoost;
  writeStorage(KEYS.paperBoost, state.paperBoost ? '1' : '0');
  applyPaperBoost();
});

el('presetBio').addEventListener('click', () => loadPreset('bio'));
el('presetLaw').addEventListener('click', () => loadPreset('law'));
el('presetCustom').addEventListener('click', () => {
  if (state.customImg) loadPreset('custom');
});

el('uploadLabel').addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    el('fileUpload').click();
  }
});

el('fileUpload').addEventListener('change', e => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  if (file.type && !file.type.startsWith('image/')) {
    showToast(dict().toastInvalidImage);
    e.target.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = ev => {
    if (typeof ev.target?.result === 'string') {
      loadCustomImageFromUrl(ev.target.result, true, true);
    }
  };
  reader.onerror = () => showToast(dict().toastInvalidImage);
  reader.readAsDataURL(file);
  e.target.value = '';
});

el('btnRotate').addEventListener('click', () => {
  if (!state.customImg) return;
  const img = state.customImg;
  const tmp = document.createElement('canvas');
  tmp.width = img.height;
  tmp.height = img.width;
  const tctx = tmp.getContext('2d');
  tctx.translate(tmp.width / 2, tmp.height / 2);
  tctx.rotate(Math.PI / 2);
  tctx.drawImage(img, -img.width / 2, -img.height / 2);
  const rotatedUrl = tmp.toDataURL('image/jpeg', 0.85);
  const rotatedTapes = state.tapes.map(t => {
    const nx = Math.max(0, Math.min(100, Math.round((100 - (t.y + t.h)) * 10) / 10));
    const ny = Math.max(0, Math.min(100, Math.round(t.x * 10) / 10));
    const nw = Math.max(2, Math.min(100 - nx, Math.round(t.h * 10) / 10));
    const nh = Math.max(1.5, Math.min(100 - ny, Math.round(t.w * 10) / 10));
    return { ...t, x: nx, y: ny, w: nw, h: nh };
  });
  saveTapesFor('custom', rotatedTapes);
  loadCustomImageFromUrl(rotatedUrl, false, false, true);
  showToast(dict().toastRotated);
});

el('btnRemoveCustom').addEventListener('click', () => {
  if (!state.customImg) return;
  lastRemovedCustom = {
    img: state.customImg,
    dataUrl: state.customDataUrl,
    tapes: cloneTapes(state.tapes)
  };
  state.customImg = null;
  state.customDataUrl = null;
  removeStorage(KEYS.customImg);
  removeStorage(KEYS.tapesCustom);
  loadPreset('bio');
  showToast(dict().toastRemovedPhoto, () => {
    if (!lastRemovedCustom) return;
    const snap = lastRemovedCustom;
    lastRemovedCustom = null;
    state.customImg = snap.img;
    state.customDataUrl = snap.dataUrl;
    saveCompressedCustomImage(snap.img);
    saveTapesFor('custom', snap.tapes);
    state.preset = 'custom';
    writeStorage(KEYS.preset, 'custom');
    state.undoStack = [];
    state.activePopoverId = null;
    state.tapes = cloneTapes(snap.tapes);
    updateSourceUI();
    syncUndoBtn();
    renderCanvas();
    renderTapes();
    updateStats();
    showToast(dict().toastRestoredPhoto);
  });
});

el('btnSound').addEventListener('click', () => {
  state.soundOn = !state.soundOn;
  el('btnSound').innerHTML = state.soundOn ? ICON_SOUND_ON : ICON_SOUND_OFF;
  el('btnSound').setAttribute('aria-pressed', String(state.soundOn));
  writeStorage(KEYS.sound, state.soundOn ? '1' : '0');
  applyLang();
});

el('btnShare').addEventListener('click', handleShare);
el('help').addEventListener('click', () => helpDialog.showModal());
el('btnErrorReload').addEventListener('click', reloadSafe);
el('btnErrorReset').addEventListener('click', () => {
  resetAllSettings();
  showToast(dict().toastSettingsReset);
  reloadSafe();
});

languageSelect.addEventListener('change', () => {
  langChoice = matchLanguage(languageSelect.value);
  if (langChoice) writeStorage(KEYS.lang, langChoice);
  else removeStorage(KEYS.lang);
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  applyLang();
});

window.addEventListener('languagechange', () => {
  if (!langChoice) applyLang();
});

document.addEventListener('keydown', e => {
  const tag = (e.target && e.target.tagName) || '';
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(e.target && e.target.isContentEditable);
  if (e.key === 'Escape') {
    if (isDrawing) cancelActiveDraw();
    if (state.activePopoverId && !helpDialog.open) {
      state.activePopoverId = null;
      renderTapes();
    }
    return;
  }
  if (!typing && !e.ctrlKey && !e.metaKey && !e.altKey && e.key === '?' && !helpDialog.open) {
    e.preventDefault();
    helpDialog.showModal();
    return;
  }
  if (!typing && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'z' && !helpDialog.open) {
    if (state.mode === 'tape' && state.undoStack.length > 0) {
      e.preventDefault();
      undoLastTapeChange();
    }
  }
});

// ==================== Initialize ====================
el('version').textContent = RELEASE;
el('btnSound').innerHTML = state.soundOn ? ICON_SOUND_ON : ICON_SOUND_OFF;
el('btnSound').setAttribute('aria-pressed', String(state.soundOn));

const savedCustomImg = readStorage(KEYS.customImg);
const willLoadCustom = savedPreset === 'custom' && savedCustomImg && savedCustomImg.startsWith('data:image/');

if (savedCustomImg && savedCustomImg.startsWith('data:image/')) {
  const preImg = new Image();
  preImg.onload = () => {
    state.customImg = preImg;
    state.customDataUrl = savedCustomImg;
    if (savedPreset === 'custom') {
      loadPreset('custom', false);
    } else {
      updateSourceUI();
    }
  };
  preImg.onerror = () => {
    removeStorage(KEYS.customImg);
    if (willLoadCustom) loadPreset('bio', false);
  };
  preImg.src = savedCustomImg;
}

if (!willLoadCustom) {
  loadPreset(state.preset, false);
} else {
  state.preset = 'custom';
  state.tapes = loadTapesFor('custom');
  updateSourceUI();
  syncUndoBtn();
  renderTapes();
  updateStats();
}
applyMode();
applySubMode();
updateRedSheetUI();
applyLang();
