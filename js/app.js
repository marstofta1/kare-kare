/* Kare Kare – Animasyon Stüdyosu
 * Tek dosyalık, bağımlılıksız web uygulaması. iPadOS Safari (Apple Pencil) ve masaüstü tarayıcılarda çalışır.
 */
'use strict';
(() => {

// ============================================================
//  Yardımcılar
// ============================================================
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

const HOLO_PREV = '#22c4ff';   // önceki kare hologram rengi
const HOLO_NEXT = '#3ee07a';   // sonraki kare
const UNDO_MAX = 30;
const THUMB_H = 108;
const FPS_LIST = [1, 2, 4, 6, 8, 10, 12, 15, 18, 20, 24, 30];

const PALETTE = [
  '#000000', '#3a3a44', '#7a7a86', '#bdbdc7', '#e8e8ee', '#ffffff',
  '#e5484d', '#ff8a3d', '#ffc53d', '#ffe66d', '#a3e635', '#30a46c',
  '#12a594', '#22c4ff', '#3e63dd', '#6e56cf', '#ab4aba', '#e93d82',
  '#f7b2c4', '#ffd7b5', '#8d5a3b', '#d4a373', '#5b3a29', '#1e3a5f',
];

const ICONS = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/>',
  redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 000 10h3"/>',
  play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
  onion: '<rect x="2.5" y="2.5" width="12" height="12" rx="2.5" stroke-dasharray="2 2.5"/><rect x="9.5" y="9.5" width="12" height="12" rx="2.5"/>',
  video: '<rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="M15.5 10.5l6-3.5v10l-6-3.5"/>',
  brush: '<path d="M18.5 2.5a2.1 2.1 0 013 3L10 17l-4 1 1-4z"/><path d="M15 6l3 3"/><path d="M3 21c2 0 3-1 3-3"/>',
  eyedrop: '<path d="M14.5 4.5l5 5"/><path d="M17.5 2.5a2.1 2.1 0 013 3l-2 2-3-3z"/><path d="M15.5 7.5L6 17l-1 3 3-1 9.5-9.5"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  up: '<path d="M6 15l6-6 6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  merge: '<path d="M12 3v10M8 9l4 4 4-4"/><path d="M4 15l8 5 8-5"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0112 5c6.5 0 10 7 10 7a17 17 0 01-3 3.9M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 004.4-1"/>',
  shape: '<rect x="3" y="3" width="11" height="11" rx="1.5"/><circle cx="15.5" cy="15.5" r="5.5"/>',
  line: '<path d="M5 19L19 5"/><circle cx="5" cy="19" r="1.5" fill="currentColor"/><circle cx="19" cy="5" r="1.5" fill="currentColor"/>',
  rect: '<rect x="4" y="6" width="16" height="12" rx="1"/>',
  ellipse: '<ellipse cx="12" cy="12" rx="9" ry="6.5"/>',
  poly: '<path d="M4 18l3-12 10-2 3 10-9 7z"/>',
  fill: '<path d="M4 12.5L10.5 6l7 7-6.5 6.5z"/><path d="M4 12.5h13.5"/><path d="M7.5 3l3 3"/><path d="M20 15.5s1.8 2.3 1.8 3.5a1.8 1.8 0 01-3.6 0c0-1.2 1.8-3.5 1.8-3.5z"/>',
  smudge: '<path d="M12 2.5s6.5 7 6.5 11.5a6.5 6.5 0 01-13 0C5.5 9.5 12 2.5 12 2.5z"/><path d="M8.8 14.5a3.3 3.3 0 003.4 3.2"/>',
  eraser: '<path d="M7 21h13"/><path d="M4.5 15.5l10-10a2 2 0 012.8 0l3.2 3.2a2 2 0 010 2.8L12 20H8.5z"/><path d="M9 11l6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  left: '<path d="M15 6l-6 6 6 6"/>',
  right: '<path d="M9 6l6 6-6 6"/>',
  fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  clear: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M9 9l6 6M15 9l-6 6"/>',
  pencil: '<path d="M4 20l1.2-4.6L16 4.6a2 2 0 012.8 0l.6.6a2 2 0 010 2.8L8.6 18.8z"/><path d="M14 7l3 3"/><circle cx="18.5" cy="18.5" r="2.5" fill="currentColor" stroke="none"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  scenes: '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 10h18M8 5l-2 5M14 5l-2 5M20 5l-2 5"/>',
  share: '<path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="M21 16l-5-5-9 9"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
};
const icon = name => `<svg class="i" viewBox="0 0 24 24">${ICONS[name] || ''}</svg>`;
function fillIcons(root = document) {
  $$('[data-ic]', root).forEach(e => {
    const svg = icon(e.dataset.ic);
    if (e.tagName === 'SPAN') e.outerHTML = svg; else e.innerHTML = svg;
  });
}

function toast(msg, ms = 2200) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), ms);
}
function loading(on, txt) {
  $('#loading').classList.toggle('show', !!on);
  if (txt) $('#loadingTxt').textContent = txt;
}

// ============================================================
//  Veritabanı (IndexedDB) – projeler ve kare görüntüleri
// ============================================================
let db = null;
const reqP = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const txDone = t => new Promise((res, rej) => { t.oncomplete = () => res(); t.onerror = t.onabort = () => rej(t.error); });
function dbOpen() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('karekare', 1);
    r.onupgradeneeded = () => {
      const d = r.result;
      d.createObjectStore('projects', { keyPath: 'id' });
      d.createObjectStore('frames', { keyPath: 'id' });
    };
    r.onsuccess = () => { db = r.result; res(); };
    r.onerror = () => rej(r.error);
  });
}
const dbAll = store => reqP(db.transaction(store).objectStore(store).getAll());
const dbGet = (store, key) => reqP(db.transaction(store).objectStore(store).get(key));
function dbPut(store, ...vals) { const t = db.transaction(store, 'readwrite'); const s = t.objectStore(store); vals.forEach(v => s.put(v)); return txDone(t); }
function dbDel(store, keys) { const t = db.transaction(store, 'readwrite'); const s = t.objectStore(store); [].concat(keys).forEach(k => s.delete(k)); return txDone(t); }

async function decodeImage(buf, type = 'image/png') {
  const blob = new Blob([buf], { type });
  if (window.createImageBitmap) return createImageBitmap(blob);
  return new Promise((res, rej) => {
    const img = new Image(); const url = URL.createObjectURL(blob);
    img.onload = () => { URL.revokeObjectURL(url); res(img); };
    img.onerror = rej; img.src = url;
  });
}

// ============================================================
//  Durum
// ============================================================
const prefs = Object.assign({
  tool: 'brush', color: '#000000', size: 8, opacity: 1, pressure: true,
  recent: [], onion: true, onionPrev: 1, onionNext: false, onionOp: 0.2, pencilOnly: false,
  smudge: 0.6, smudgeSoft: 0, smudgeKeep: true, fillTol: 40, stab: 0.3, prevTool: 'brush', fillAll: true, shape: 'line', shapeFill: false, shapeKeep: false, shapeCenter: false, shapeSnap: true,
  toolSizes: { brush: 8, eraser: 30, smudge: 60, shape: 5 },
}, JSON.parse(localStorage.getItem('kk-prefs') || '{}'));
// eski sürümden kalan koyu hologram ayarını yeni şeffaf varsayılana çek
if (!prefs.v || prefs.v < 2) { prefs.onionOp = 0.2; prefs.v = 2; }
// v3: kalem algılanınca parmak çizimi artık kendiliğinden kapanmıyor; eski sürümün kapattığı ayarı geri aç
if (prefs.v < 3) { prefs.pencilOnly = false; prefs.v = 3; localStorage.setItem('kk-prefs', JSON.stringify(prefs)); }
const savePrefs = () => localStorage.setItem('kk-prefs', JSON.stringify(prefs));

const S = {
  project: null,          // { id, name, w, h, fps, bg, scenes:[{id,name,frames:[frameId],layers:[{id,name,visible,opacity}],activeLayer}], thumb, created, updated }
  cels: new Map(),        // celKey(frameId, layerId) -> { key, bitmap, dirty }  (bir karedeki bir katmanın çizimi)
  sceneIdx: 0,
  frameIdx: 0,
  playing: false,
  editDirty: false,       // editCanvas'ta kareye işlenmemiş değişiklik var mı
};
let W = 1280, H = 720;
let pendingDeletes = [];

const scene = () => S.project.scenes[S.sceneIdx];
const curId = () => scene().frames[S.frameIdx];
// ---------- Katman yardımcıları ----------
// Eski (tek katmanlı) projelerle uyum: ilk katmanın kimliği 'base' ve onun hücre anahtarı doğrudan kare kimliğidir.
const LAYER0 = 'base';
const celKey = (fid, lid) => lid === LAYER0 ? fid : fid + '|' + lid;
const newLayer = (name, id = uid()) => ({ id, name, visible: true, opacity: 1 });
const layerIdx = (sc = scene()) => Math.max(0, sc.layers.findIndex(l => l.id === sc.activeLayer));
const layer = () => scene().layers[layerIdx()];
const curKey = () => celKey(curId(), scene().activeLayer);
const allKeys = sc => sc.frames.flatMap(f => sc.layers.map(l => celKey(f, l.id)));
function ensureLayers(p) {
  for (const sc of p.scenes) {
    if (!sc.layers || !sc.layers.length) sc.layers = [newLayer('Katman 1', LAYER0)];
    if (!sc.layers.some(l => l.id === sc.activeLayer)) sc.activeLayer = sc.layers[sc.layers.length - 1].id;
  }
}
function setCel(key, bitmap) {
  let c = S.cels.get(key);
  if (!c) { c = { key, bitmap: null, dirty: true }; S.cels.set(key, c); }
  else if (c.bitmap && c.bitmap !== bitmap && c.bitmap.close) c.bitmap.close();
  c.bitmap = bitmap; c.dirty = true;
  return c;
}
function dropCel(key) {
  const c = S.cels.get(key);
  if (c && c.bitmap && c.bitmap.close) c.bitmap.close();
  S.cels.delete(key);
  hist.u.delete(key); hist.r.delete(key);
  hist.order = hist.order.filter(x => x !== key);
  pendingDeletes.push(key);
}
// Bir karenin görünür katmanlarını alttan üste çizer (from..to aralığı)
function drawComposite(ctx, sc, fid, w, h, from = 0, to = sc.layers.length) {
  for (let i = from; i < to; i++) {
    const L = sc.layers[i];
    if (!L.visible) continue;
    const c = S.cels.get(celKey(fid, L.id));
    if (c && c.bitmap) { ctx.globalAlpha = L.opacity; ctx.drawImage(c.bitmap, 0, 0, w, h); }
  }
  ctx.globalAlpha = 1;
}
async function copyCels(srcSc, srcFid, dstFid) {
  for (const L of srcSc.layers) {
    const c = S.cels.get(celKey(srcFid, L.id));
    if (c && c.bitmap) setCel(celKey(dstFid, L.id), await createImageBitmap(c.bitmap));
  }
}

// İşlemleri sıraya koy (kare değiştirme async olduğu için yarışları önler)
let queue = Promise.resolve();
let busy = 0;
function serial(fn) {
  busy++;
  const p = queue.then(fn).catch(e => { console.error(e); toast('Hata: ' + e.message); }).finally(() => busy--);
  queue = p;
  return p;
}

// ============================================================
//  Tuvaller
// ============================================================
const viewport = $('#viewport'), stage = $('#stage');
const editCanvas = $('#editCanvas'), onionCanvas = $('#onionCanvas'),
      strokeCanvas = $('#strokeCanvas'), playCanvas = $('#playCanvas');
// willReadFrequently: karıştırıcı ve geri al sık sık piksel okuduğu için kanvası CPU'da tutar (iPad'de çok daha hızlı)
const ectx = editCanvas.getContext('2d', { willReadFrequently: true });
const belowCanvas = $('#belowCanvas'), aboveCanvas = $('#aboveCanvas');
const bctx = belowCanvas.getContext('2d'), actx = aboveCanvas.getContext('2d');
const octx = onionCanvas.getContext('2d');
const sctx = strokeCanvas.getContext('2d');
const pctx = playCanvas.getContext('2d');
const tmpCanvas = document.createElement('canvas');
const tctx = tmpCanvas.getContext('2d');

function setupCanvases() {
  for (const c of [editCanvas, onionCanvas, strokeCanvas, playCanvas, tmpCanvas, belowCanvas, aboveCanvas]) { c.width = W; c.height = H; }
  stage.style.background = S.project.bg;
  resetView();
}

// ---------- görünüm (yakınlaştırma / kaydırma) ----------
const view = { z: 1, x: 0, y: 0, bs: 1, ox: 0, oy: 0 };
function layoutStage() {
  const r = viewport.getBoundingClientRect();
  if (!r.width) return;
  const pad = 24;
  view.bs = Math.min((r.width - pad * 2) / W, (r.height - pad * 2) / H);
  view.ox = (r.width - W * view.bs) / 2;
  view.oy = (r.height - H * view.bs) / 2;
  stage.style.width = W * view.bs + 'px';
  stage.style.height = H * view.bs + 'px';
  stage.style.left = view.ox + 'px';
  stage.style.top = view.oy + 'px';
  applyView();
}
function applyView() { stage.style.transform = `translate(${view.x}px,${view.y}px) scale(${view.z})`; updateCursorSize(); }
function resetView() { view.z = 1; view.x = 0; view.y = 0; layoutStage(); }
window.addEventListener('resize', () => { if (S.project) layoutStage(); closePopovers(); });

function zoomAround(mx, my, z) {
  z = clamp(z, 0.3, 8);
  view.x = mx - view.ox - z * (mx - view.ox - view.x) / view.z;
  view.y = my - view.oy - z * (my - view.oy - view.y) / view.z;
  view.z = z;
  applyView();
}

// ============================================================
//  Ana menü
// ============================================================
async function renderMenu() {
  const list = (await dbAll('projects')).sort((a, b) => b.updated - a.updated);
  const grid = $('#projectGrid');
  grid.innerHTML = '';
  $('#emptyMsg').hidden = list.length > 0;
  const cont = $('#btnContinue');
  cont.hidden = !list.length;
  if (list.length) cont.onclick = () => openProject(list[0].id);

  for (const p of list) {
    const frames = p.scenes.reduce((n, s) => n + s.frames.length, 0);
    const card = el('div', 'card');
    const cover = el('div', 'cover');
    cover.style.aspectRatio = `${p.w} / ${p.h}`;
    cover.style.background = p.bg;
    if (p.thumb) { const img = el('img'); img.src = p.thumb; cover.append(img); }
    const info = el('div', 'info');
    const b = el('b'); b.textContent = p.name;
    const s1 = el('small'); s1.textContent = `${p.scenes.length} sahne · ${frames} kare · ${p.fps} fps · ${p.w}×${p.h}`;
    const s2 = el('small'); s2.textContent = new Date(p.updated).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' });
    info.append(b, s1, s2);
    const acts = el('div', 'acts');
    const mk = (ic, title, fn) => { const bt = el('button', 'ib', icon(ic)); bt.title = title; bt.onclick = e => { e.stopPropagation(); fn(); }; acts.append(bt); };
    mk('edit', 'Yeniden adlandır', async () => {
      const n = await askText('Projeyi yeniden adlandır', p.name);
      if (n) { p.name = n; await dbPut('projects', p); renderMenu(); }
    });
    mk('copy', 'Çoğalt', () => duplicateProject(p));
    mk('trash', 'Sil', async () => {
      if (await confirmBox(`"${p.name}" silinsin mi? Bu işlem geri alınamaz.`, 'Sil')) {
        ensureLayers(p);
        await dbDel('frames', p.scenes.flatMap(allKeys));
        await dbDel('projects', p.id);
        renderMenu();
      }
    });
    card.append(cover, info, acts);
    card.onclick = () => openProject(p.id);
    grid.append(card);
  }
}

async function duplicateProject(p) {
  loading(true, 'Çoğaltılıyor…');
  try {
    const np = JSON.parse(JSON.stringify(p));
    ensureLayers(np);
    np.id = uid(); np.name = p.name + ' (kopya)'; np.created = np.updated = Date.now();
    for (const sc of np.scenes) {
      sc.id = uid();
      for (let i = 0; i < sc.frames.length; i++) {
        const nid = uid();
        for (const L of sc.layers) {
          const rec = await dbGet('frames', celKey(sc.frames[i], L.id));
          if (rec) await dbPut('frames', { id: celKey(nid, L.id), pid: np.id, type: rec.type, buf: rec.buf });
        }
        sc.frames[i] = nid;
      }
    }
    await dbPut('projects', np);
  } finally { loading(false); }
  renderMenu();
}

const SIZES = [
  { v: '1280x720', label: 'Yatay HD 1280×720' },
  { v: '1920x1080', label: 'Full HD 1920×1080' },
  { v: '720x1280', label: 'Dikey 720×1280 (Reels/TikTok)' },
  { v: '1080x1080', label: 'Kare 1080×1080' },
  { v: '1024x768', label: 'iPad 4:3 1024×768' },
  { v: '640x480', label: 'Küçük 640×480' },
];
const BGS = ['#ffffff', '#fdf6e3', '#e8eef7', '#1b1b24', '#000000'];

async function newProjectDialog() {
  const count = (await dbAll('projects')).length;
  const body = el('div');
  body.innerHTML = `
    <div class="field"><label>Proje adı</label><input type="text" id="npName" maxlength="60"></div>
    <div class="field"><label>Tuval boyutu</label><select id="npSize">${SIZES.map(s => `<option value="${s.v}">${s.label}</option>`).join('')}</select></div>
    <div class="field"><label>Hız (kare / saniye)</label><select id="npFps">${FPS_LIST.map(f => `<option ${f === 12 ? 'selected' : ''}>${f}</option>`).join('')}</select></div>
    <div class="field"><label>Arka plan</label><div class="bg-swatches" id="npBg">${BGS.map((c, i) => `<button data-v="${c}" class="${i ? '' : 'on'}" style="background:${c}"></button>`).join('')}</div></div>
    <p class="hint">İpucu: Animasyonun akıcı görünmesi için 12 fps iyi bir başlangıçtır.</p>`;
  $('#npName', body).value = `Animasyon ${count + 1}`;
  $('#npBg', body).onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#npBg button', body).forEach(x => x.classList.toggle('on', x === b));
  };
  const ok = await modal('Yeni Proje', body, [{ label: 'Vazgeç', cls: 'ghost', value: false }, { label: 'Oluştur', cls: 'primary', value: true }],
    () => { const i = $('#npName', body); i.focus(); i.select(); });
  if (!ok) return;
  const [w, h] = $('#npSize', body).value.split('x').map(Number);
  const firstFrame = uid();
  const p = {
    id: uid(), name: $('#npName', body).value.trim() || 'Animasyon', w, h,
    fps: +$('#npFps', body).value, bg: $('#npBg .on', body).dataset.v,
    scenes: [{ id: uid(), name: 'Sahne 1', frames: [firstFrame], layers: [newLayer('Katman 1', LAYER0)], activeLayer: LAYER0 }],
    thumb: null, created: Date.now(), updated: Date.now(),
  };
  await dbPut('frames', { id: firstFrame, pid: p.id, type: 'image/png', buf: new ArrayBuffer(0) });
  await dbPut('projects', p);
  openProject(p.id);
}

// ============================================================
//  Proje aç / kapat
// ============================================================
async function openProject(id) {
  loading(true, 'Proje açılıyor…');
  try {
    const p = await dbGet('projects', id);
    if (!p) throw new Error('Proje bulunamadı');
    ensureLayers(p);
    S.project = p; S.cels.clear(); thumbs.clear(); resetHistory();
    pendingDeletes = [];
    W = p.w; H = p.h;
    const keys = p.scenes.flatMap(allKeys);
    let n = 0;
    for (const key of keys) {
      const rec = await dbGet('frames', key);
      if (rec && rec.buf && rec.buf.byteLength) S.cels.set(key, { key, bitmap: await decodeImage(rec.buf, rec.type), dirty: false });
      if (++n % 10 === 0) $('#loadingTxt').textContent = `Kareler yükleniyor… ${n}/${keys.length}`;
    }
    S.sceneIdx = 0; S.frameIdx = 0; S.editDirty = false;
    $('#projName').textContent = p.name;
    showScreen('editor');
    setupCanvases();
    loadEdit();
    refreshAll();
  } catch (e) {
    console.error(e); toast('Açılamadı: ' + e.message);
  } finally { loading(false); }
}

async function closeProject() {
  if (S.playing) stopPlay();
  await serial(commitEdit);
  await saveProject();
  S.project = null; S.cels.clear(); thumbs.clear(); resetHistory();
  showScreen('menu');
  renderMenu();
}

function showScreen(id) { $$('.screen').forEach(s => s.classList.toggle('active', s.id === id)); closePopovers(); }

// ============================================================
//  Kaydetme
// ============================================================
let saveTimer = null, saving = false, saveAgain = false;
function scheduleSave() { clearTimeout(saveTimer); saveTimer = setTimeout(saveProject, 900); }

async function bitmapToBuf(bmp) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  c.getContext('2d').drawImage(bmp, 0, 0);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  c.width = c.height = 0;
  return blob.arrayBuffer();
}

async function saveProject() {
  clearTimeout(saveTimer);
  const p = S.project; if (!p) return;
  if (saving) { saveAgain = true; return; }
  saving = true;
  try {
    for (const c of [...S.cels.values()]) {
      if (!c.dirty) continue;
      c.dirty = false;
      const buf = c.bitmap ? await bitmapToBuf(c.bitmap) : new ArrayBuffer(0);
      await dbPut('frames', { id: c.key, pid: p.id, type: 'image/png', buf });
    }
    if (pendingDeletes.length) { const d = pendingDeletes; pendingDeletes = []; await dbDel('frames', d); }
    p.updated = Date.now();
    p.thumb = makeCover();
    await dbPut('projects', p);
  } catch (e) {
    console.error(e); toast('Kaydedilemedi: ' + e.message);
  } finally {
    saving = false;
    if (saveAgain) { saveAgain = false; saveProject(); }
  }
}

function makeCover() {
  const p = S.project;
  const c = document.createElement('canvas');
  c.width = 360; c.height = Math.round(360 * H / W);
  const x = c.getContext('2d');
  x.fillStyle = p.bg; x.fillRect(0, 0, c.width, c.height);
  drawComposite(x, p.scenes[0], p.scenes[0].frames[0], c.width, c.height);
  return c.toDataURL('image/jpeg', 0.8);
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && S.project) serial(commitEdit).then(saveProject);
});
window.addEventListener('pagehide', () => { if (S.project) saveProject(); });

// ============================================================
//  Kare yönetimi
// ============================================================
async function commitEdit() {
  if (!S.project || !S.editDirty) return;
  S.editDirty = false;
  const fid = curId();
  setCel(curKey(), await createImageBitmap(editCanvas));
  drawThumb(fid);
  if ($('#popLayers').classList.contains('open')) buildLayerList();
  scheduleSave();
}

// Aktif katmanın çizimini düzenleme tuvaline yükler; alttaki/üstteki katmanları ayrı tuvallere çizer.
function loadEdit() {
  ectx.clearRect(0, 0, W, H);
  const c = S.cels.get(curKey());
  if (c && c.bitmap) ectx.drawImage(c.bitmap, 0, 0);
  renderLayers();
}
function renderLayers() {
  const sc = scene(), i = layerIdx(sc), fid = curId(), L = sc.layers[i];
  bctx.clearRect(0, 0, W, H); drawComposite(bctx, sc, fid, W, H, 0, i);
  actx.clearRect(0, 0, W, H); drawComposite(actx, sc, fid, W, H, i + 1);
  editCanvas.style.opacity = L.visible ? L.opacity : 0;
  $('#layerName').textContent = L.name;
}

function newFrameId() { return uid(); }
function dropFrame(fid, sc = scene()) {
  sc.layers.forEach(L => dropCel(celKey(fid, L.id)));
  thumbs.delete(fid);
}

function refreshAll() {
  renderOnion(); buildTimeline(); updateBadge(); updateUndoBtns(); updateSceneLabel();
  $('#fpsSel').value = S.project.fps;
}

function gotoFrame(i) {
  polyFinish();
  return serial(async () => {
    if (S.playing) stopPlay();
    await commitEdit();
    S.frameIdx = clamp(i, 0, scene().frames.length - 1);
    loadEdit(); renderOnion(); updateSel(); updateBadge(); updateUndoBtns();
  });
}

function addFrame() {
  serial(async () => {
    if (S.playing) stopPlay();
    await commitEdit();
    scene().frames.splice(S.frameIdx + 1, 0, newFrameId());
    S.frameIdx++;
    loadEdit(); refreshAll(); scheduleSave();
  });
}

function dupFrame() {
  serial(async () => {
    if (S.playing) stopPlay();
    await commitEdit();
    const nid = newFrameId();
    await copyCels(scene(), curId(), nid);
    scene().frames.splice(S.frameIdx + 1, 0, nid);
    S.frameIdx++;
    loadEdit(); refreshAll(); scheduleSave();
    toast('Kare çoğaltıldı');
  });
}

async function delFrame() {
  const sc = scene();
  const msg = sc.frames.length === 1 ? 'Sahnedeki tek kare bu. İçeriği temizlensin mi?' : `${S.frameIdx + 1}. kare silinsin mi?`;
  if (!await confirmBox(msg, sc.frames.length === 1 ? 'Temizle' : 'Sil')) return;
  if (sc.frames.length === 1) return clearFrame();
  serial(async () => {
    if (S.playing) stopPlay();
    const id = sc.frames.splice(S.frameIdx, 1)[0];
    dropFrame(id);
    S.editDirty = false;
    S.frameIdx = Math.min(S.frameIdx, sc.frames.length - 1);
    loadEdit(); refreshAll(); scheduleSave();
  });
}

function moveFrame(dir) {
  serial(async () => {
    const fr = scene().frames, i = S.frameIdx, j = i + dir;
    if (j < 0 || j >= fr.length) return;
    [fr[i], fr[j]] = [fr[j], fr[i]];
    S.frameIdx = j;
    renderOnion(); buildTimeline(); updateBadge(); scheduleSave();
  });
}

function clearFrame() {
  if (stroke || S.playing) return;
  pushUndo(curKey(), ectx.getImageData(0, 0, W, H));
  ectx.clearRect(0, 0, W, H);
  S.editDirty = true;
  serial(commitEdit);
  toast(scene().layers.length > 1 ? `"${layer().name}" bu karede temizlendi (geri alınabilir)` : 'Kare temizlendi (geri alınabilir)');
}

// ============================================================
//  Hologram (onion skin)
// ============================================================
function tintInto(bmp, color, alpha) {
  tctx.globalCompositeOperation = 'source-over';
  tctx.clearRect(0, 0, W, H);
  tctx.drawImage(bmp, 0, 0);
  tctx.globalCompositeOperation = 'source-in';
  tctx.fillStyle = color;
  tctx.fillRect(0, 0, W, H);
  tctx.globalCompositeOperation = 'source-over';
  octx.globalAlpha = alpha;
  octx.drawImage(tmpCanvas, 0, 0);
  octx.globalAlpha = 1;
}

function renderOnion() {
  octx.clearRect(0, 0, W, H);
  onionCanvas.style.opacity = prefs.onionOp;
  $('#btnOnion').classList.toggle('on', prefs.onion);
  if (!S.project || !prefs.onion) { markOnionThumbs(); return; }
  // hologram aktif katmanın önceki/sonraki karelerini gösterir (arka plan katmanı tüm ekranı boyamasın diye)
  const fr = scene().frames, lid = scene().activeLayer;
  const celOf = i => { const c = fr[i] && S.cels.get(celKey(fr[i], lid)); return c && c.bitmap; };
  for (let k = prefs.onionPrev; k >= 1; k--) {
    const b = celOf(S.frameIdx - k);
    if (b) tintInto(b, HOLO_PREV, 1 - (k - 1) * 0.4);
  }
  if (prefs.onionNext) {
    const b = celOf(S.frameIdx + 1);
    if (b) tintInto(b, HOLO_NEXT, 0.7);
  }
  markOnionThumbs();
}

// ============================================================
//  Zaman çizelgesi
// ============================================================
const strip = $('#strip');
const thumbs = new Map(); // frameId -> canvas

function thumbCanvas(id) {
  let c = thumbs.get(id);
  if (!c) {
    c = document.createElement('canvas');
    c.height = THUMB_H; c.width = Math.round(THUMB_H * W / H);
    thumbs.set(id, c);
    drawThumb(id);
  }
  return c;
}
function drawThumb(id) {
  const c = thumbs.get(id); if (!c) return;
  const x = c.getContext('2d');
  x.fillStyle = S.project.bg; x.fillRect(0, 0, c.width, c.height);
  drawComposite(x, S.project.scenes.find(sc => sc.frames.includes(id)) || scene(), id, c.width, c.height);
}

function buildTimeline() {
  strip.innerHTML = '';
  scene().frames.forEach((id, i) => {
    const b = el('button', 'frame');
    b.append(thumbCanvas(id));
    const n = el('span'); n.textContent = i + 1; b.append(n);
    b.onclick = () => gotoFrame(i);
    strip.append(b);
  });
  const add = el('button', 'frame-add', icon('plus'));
  add.title = 'Yeni kare';
  add.onclick = addFrame;
  strip.append(add);
  updateSel();
}
function updateSel() {
  const items = $$('.frame', strip);
  items.forEach((b, i) => b.classList.toggle('sel', i === S.frameIdx));
  markOnionThumbs();
  const s = items[S.frameIdx];
  if (s) s.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
function markOnionThumbs() {
  const items = $$('.frame', strip);
  items.forEach((b, i) => {
    const d = S.frameIdx - i;
    b.classList.toggle('onion-prev', prefs.onion && d >= 1 && d <= prefs.onionPrev);
    b.classList.toggle('onion-next', prefs.onion && prefs.onionNext && d === -1);
  });
}
function updateBadge(i = S.frameIdx) {
  if (!S.project) return;
  $('#frameBadge').textContent = `Kare ${i + 1} / ${scene().frames.length}`;
  $('#btnMoveL').disabled = S.frameIdx === 0;
  $('#btnMoveR').disabled = S.frameIdx === scene().frames.length - 1;
}

// ============================================================
//  Sahneler
// ============================================================
function updateSceneLabel() { $('#sceneName').textContent = scene().name; }

function buildSceneList() {
  const list = $('#sceneList');
  list.innerHTML = '';
  S.project.scenes.forEach((sc, i) => {
    const row = el('div', 'scene-row' + (i === S.sceneIdx ? ' on' : ''));
    const nm = el('button', 'name');
    const b = el('b'); b.textContent = sc.name;
    const sm = el('small'); sm.textContent = `${sc.frames.length} kare · ${(sc.frames.length / S.project.fps).toFixed(1)} sn`;
    nm.append(b, sm);
    nm.onclick = () => { closePopovers(); switchScene(i); };
    const mk = (ic, title, fn) => { const bt = el('button', 'ib', icon(ic)); bt.title = title; bt.onclick = fn; row.append(bt); };
    row.append(nm);
    mk('left', 'Yukarı taşı', () => moveScene(i, -1));
    mk('edit', 'Yeniden adlandır', () => renameScene(i));
    mk('copy', 'Çoğalt', () => dupScene(i));
    mk('trash', 'Sil', () => deleteScene(i));
    list.append(row);
  });
}

function switchScene(i) {
  return serial(async () => {
    if (S.playing) stopPlay();
    await commitEdit();
    S.sceneIdx = i; S.frameIdx = 0;
    loadEdit(); refreshAll();
  });
}
function addScene() {
  closePopovers();
  serial(async () => {
    if (S.playing) stopPlay();
    await commitEdit();
    // yeni sahne mevcut sahnenin katman düzenini (boş olarak) devralır
    const cur = scene();
    const sc = { id: uid(), name: `Sahne ${S.project.scenes.length + 1}`, frames: [newFrameId()],
      layers: cur.layers.map(L => ({ ...L })), activeLayer: cur.activeLayer };
    S.project.scenes.splice(S.sceneIdx + 1, 0, sc);
    S.sceneIdx++; S.frameIdx = 0;
    loadEdit(); refreshAll(); scheduleSave();
    toast(`${sc.name} oluşturuldu`);
  });
}
async function renameScene(i) {
  const sc = S.project.scenes[i];
  const n = await askText('Sahneyi yeniden adlandır', sc.name);
  if (!n) return;
  sc.name = n; updateSceneLabel(); buildSceneList(); scheduleSave();
}
function dupScene(i) {
  serial(async () => {
    await commitEdit();
    const src = S.project.scenes[i];
    const sc = { id: uid(), name: src.name + ' (kopya)', frames: [], layers: src.layers.map(L => ({ ...L })), activeLayer: src.activeLayer };
    for (const fid of src.frames) {
      const nid = newFrameId();
      await copyCels(src, fid, nid);
      sc.frames.push(nid);
    }
    S.project.scenes.splice(i + 1, 0, sc);
    if (i < S.sceneIdx) S.sceneIdx++;
    buildSceneList(); scheduleSave();
    toast('Sahne çoğaltıldı');
  });
}
async function deleteScene(i) {
  if (S.project.scenes.length === 1) return toast('En az bir sahne olmalı');
  const sc = S.project.scenes[i];
  if (!await confirmBox(`"${sc.name}" ve içindeki ${sc.frames.length} kare silinsin mi?`, 'Sil')) return;
  serial(async () => {
    if (S.playing) stopPlay();
    await commitEdit();
    const wasCurrent = i === S.sceneIdx;
    S.project.scenes.splice(i, 1);
    sc.frames.forEach(id => dropFrame(id, sc));
    if (i < S.sceneIdx) S.sceneIdx--;
    S.sceneIdx = Math.min(S.sceneIdx, S.project.scenes.length - 1);
    if (wasCurrent) { S.editDirty = false; S.frameIdx = 0; }
    loadEdit(); refreshAll(); scheduleSave(); buildSceneList();
  });
}
function moveScene(i, dir) {
  const a = S.project.scenes, j = i + dir;
  if (j < 0 || j >= a.length) return;
  [a[i], a[j]] = [a[j], a[i]];
  if (S.sceneIdx === i) S.sceneIdx = j; else if (S.sceneIdx === j) S.sceneIdx = i;
  buildSceneList(); scheduleSave();
}

// ============================================================
//  Geri al / Yinele (kare başına)
// ============================================================
const hist = { u: new Map(), r: new Map(), order: [] };
const arr = (m, k) => { let a = m.get(k); if (!a) { a = []; m.set(k, a); } return a; };
function resetHistory() { hist.u.clear(); hist.r.clear(); hist.order = []; updateUndoBtns(); }
function pushUndo(fid, img, keepRedo = false) {
  arr(hist.u, fid).push(img);
  hist.order.push(fid);
  if (!keepRedo) hist.r.set(fid, []);
  while (hist.order.length > UNDO_MAX) {
    const o = hist.order.shift();
    const a = hist.u.get(o); if (a && a.length) a.shift();
  }
  updateUndoBtns();
}
function undo() {
  if (polyBack()) return;
  if (stroke || S.playing || !S.project) return;
  const fid = curKey(), a = hist.u.get(fid);
  if (!a || !a.length) return toast('Geri alınacak bir şey yok', 1200);
  arr(hist.r, fid).push(ectx.getImageData(0, 0, W, H));
  ectx.putImageData(a.pop(), 0, 0);
  const i = hist.order.lastIndexOf(fid); if (i >= 0) hist.order.splice(i, 1);
  S.editDirty = true; serial(commitEdit);
  updateUndoBtns();
}
function redo() {
  if (stroke || S.playing || !S.project) return;
  const fid = curKey(), a = hist.r.get(fid);
  if (!a || !a.length) return;
  pushUndo(fid, ectx.getImageData(0, 0, W, H), true);
  ectx.putImageData(a.pop(), 0, 0);
  S.editDirty = true; serial(commitEdit);
  updateUndoBtns();
}
function updateUndoBtns() {
  if (!S.project) return;
  const fid = curKey();
  $('#btnUndo').disabled = !(hist.u.get(fid) || []).length;
  $('#btnRedo').disabled = !(hist.r.get(fid) || []).length;
}

// ============================================================
//  Çizim (Pointer Events + Apple Pencil basıncı)
// ============================================================
let stroke = null;
const touches = new Map();
let gesture = null;

function canvasPoint(e) {
  const r = editCanvas.getBoundingClientRect();
  let p = 1;
  if (e.pointerType === 'pen' && prefs.pressure) p = clamp(e.pressure || 0.5, 0.05, 1);
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height, p };
}

// ---------- Karıştırıcı (smudge): renkleri boya gibi sürükleyerek birbirine karıştırır ----------
// Karıştırıcı fırçanın altındaki boyayı "alır" ve gittiği yere sürer; taşıdığı renk yolda alttaki renkle
// azar azar karışır → iki renk arasında geçiş oluşur ama görüntü bulanıklaşmaz (piksel ortalaması yapılmaz).
// İsteğe bağlı "Yumuşatma" ayarı açılırsa ek olarak hafif bulanıklık uygulanır.
// Hepsi önceden çarpılmış (premultiplied) renk uzayında yapılır; saydam alana doğru da düzgün solar.
const SMUDGE_PICK = 0.3; // karıştırıcının her adımda alttan aldığı renk oranı

function smudgeBegin(st, p) {
  const r = Math.max(2, prefs.size / 2);
  const soft = prefs.smudgeSoft || 0;
  const br = soft > 0 ? Math.max(1, Math.round(r * 0.5 * soft)) : 0; // bulanıklık yarıçapı (0 = yok)
  const d = Math.ceil(r * 2) + 2 + br * 2;
  st.r = r; st.br = br; st.soft = soft; st.d = d; st.spacing = Math.max(1, r * 0.1); st.rest = 0;
  // maske
  const mask = new Float32Array(d * d);
  for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) {
    const dx = x + 0.5 - d / 2, dy = y + 0.5 - d / 2;
    const dist = Math.sqrt(dx * dx + dy * dy) / r;
    mask[y * d + x] = dist >= 1 ? 0 : 1 - dist * dist; // parabolik: merkez güçlü, kenara doğru düzgün söner (halka izi bırakmaz)
  }
  st.mask = mask;
  st.P = new Float32Array(d * d * 4);
  st.B = br ? new Float32Array(d * d * 4) : null;
  st.T = br ? new Float32Array(d * d * 4) : null;
  // taşınan boya = başlangıç noktasının altındaki renkler
  readPremul(st, Math.round(p.x - d / 2), Math.round(p.y - d / 2));
  st.carried = st.P.slice();
  st.last = p;
}

function readPremul(st, x0, y0) {
  const img = ectx.getImageData(x0, y0, st.d, st.d), a = img.data, P = st.P;
  for (let j = 0; j < a.length; j += 4) {
    const al = a[j + 3] / 255;
    P[j] = a[j] * al; P[j + 1] = a[j + 1] * al; P[j + 2] = a[j + 2] * al; P[j + 3] = al;
  }
  return img;
}

// ayrılabilir kutu bulanıklığı (yalnızca Yumuşatma açıksa)
function blurPass(src, dst, d, rad, horiz) {
  const inv = 1 / (2 * rad + 1);
  const step = horiz ? 4 : d * 4;
  for (let line = 0; line < d; line++) {
    for (let c = 0; c < 4; c++) {
      const base = (horiz ? line * d * 4 : line * 4) + c;
      let sum = 0;
      for (let i = -rad; i <= rad; i++) sum += src[base + clamp(i, 0, d - 1) * step];
      for (let i = 0; i < d; i++) {
        dst[base + i * step] = sum * inv;
        sum += src[base + Math.min(i + rad + 1, d - 1) * step] - src[base + Math.max(i - rad, 0) * step];
      }
    }
  }
}
function blur(st) {
  const { P, B, T, d, br } = st;
  blurPass(P, T, d, br, true); blurPass(T, B, d, br, false);
}

function smudgeDab(st, cx, cy, pressure) {
  const d = st.d, x0 = Math.round(cx - d / 2), y0 = Math.round(cy - d / 2);
  const img = readPremul(st, x0, y0), a = img.data;
  if (st.br) blur(st);
  const P = st.P, B = st.B, C = st.carried, M = st.mask, soft = st.soft, keep = prefs.smudgeKeep;
  const strength = prefs.smudge * (st.type === 'pen' && prefs.pressure ? 0.25 + 0.75 * pressure : 1);
  for (let k = 0, j = 0; k < M.length; k++, j += 4) {
    const m = M[k];
    if (!m) continue;
    const s = m * strength, q = m * SMUDGE_PICK;
    const pa = P[j + 3];
    if (keep && pa <= 0) continue; // kenarı koru: boş zemine boya taşıma
    let na = 0;
    for (let c = 3; c >= 0; c--) {
      // hedef: taşınan boya (Yumuşatma açıksa biraz da bulanık ortalama)
      const target = B ? C[j + c] + (B[j + c] - C[j + c]) * soft : C[j + c];
      const nv = P[j + c] + (target - P[j + c]) * s;
      C[j + c] += (nv - C[j + c]) * q;
      if (c === 3) na = nv;
      else a[j + c] = na > 0.003 ? nv / na : 0;
    }
    // kenarı koru: rengi değiştir ama örtücülüğü (alfa) aynı bırak → şeklin dış hattı keskin kalır
    a[j + 3] = keep ? pa * 255 : na * 255;
  }
  ectx.putImageData(img, x0, y0);
}

function smudgeTo(st, p) {
  const dx = p.x - st.last.x, dy = p.y - st.last.y;
  const len = Math.hypot(dx, dy);
  if (len < 0.5) return;
  let t = st.spacing - st.rest;
  while (t <= len) {
    smudgeDab(st, st.last.x + dx * t / len, st.last.y + dy * t / len, p.p);
    t += st.spacing;
  }
  st.rest = len - (t - st.spacing);
  st.last = p;
}

// ---------- Kova ile doldurma ----------
// Dokunulan noktaya benzeyen (tolerans içindeki) bitişik pikselleri doldurur. Çizgilerin yumuşak (anti-aliased)
// kenarlarında beyaz boşluk kalmasın diye dolgu 1-2 piksel genişletilir ve o kenar piksellerine çizginin ARKASINA
// boyanır; böylece çizgi keskin kalır.
function floodFill(px, py) {
  const x0 = Math.floor(px), y0 = Math.floor(py);
  if (x0 < 0 || y0 < 0 || x0 >= W || y0 >= H) return false;
  const img = ectx.getImageData(0, 0, W, H), d = img.data;
  const N = W * H;
  // "Tüm katmanlara bak": sınırı görünen birleşik resimden bul, ama yalnızca aktif katmanı boya
  const sd = prefs.fillAll && scene().layers.length > 1 ? compositeImage().data : d;
  // karşılaştırma önceden çarpılmış renkle: tüm saydam pikseller aynı sayılır
  const pm = new Uint8ClampedArray(N * 4);
  for (let i = 0, j = 0; i < N; i++, j += 4) {
    const a = sd[j + 3];
    pm[j] = sd[j] * a / 255; pm[j + 1] = sd[j + 1] * a / 255; pm[j + 2] = sd[j + 2] * a / 255; pm[j + 3] = a;
  }
  const s = (y0 * W + x0) * 4;
  const sr = pm[s], sg = pm[s + 1], sb = pm[s + 2], sa = pm[s + 3];
  const tol = prefs.fillTol;
  const fc = hexToRgb(prefs.color), fa = prefs.opacity;
  // zaten aynı renkse bir şey yapma
  if (sa === 255 && Math.abs(sd[s] - fc[0]) <= 2 && Math.abs(sd[s + 1] - fc[1]) <= 2 && Math.abs(sd[s + 2] - fc[2]) <= 2 && fa >= 1) return false;

  const match = i => {
    const j = i * 4;
    return Math.abs(pm[j] - sr) <= tol && Math.abs(pm[j + 1] - sg) <= tol &&
           Math.abs(pm[j + 2] - sb) <= tol && Math.abs(pm[j + 3] - sa) <= tol;
  };
  // satır taramalı (scanline) doldurma
  const mask = new Uint8Array(N);
  const stack = [x0, y0];
  while (stack.length) {
    const y = stack.pop(), x = stack.pop();
    let i = y * W + x;
    if (mask[i] || !match(i)) continue;
    let l = x, r = x;
    while (l > 0 && !mask[i - (x - l) - 1] && match(i - (x - l) - 1)) l--;
    while (r < W - 1 && !mask[i + (r - x) + 1] && match(i + (r - x) + 1)) r++;
    const row = y * W;
    for (let k = l; k <= r; k++) mask[row + k] = 1;
    for (const ny of [y - 1, y + 1]) {
      if (ny < 0 || ny >= H) continue;
      const nrow = ny * W;
      let inRun = false;
      for (let k = l; k <= r; k++) {
        const ok = !mask[nrow + k] && match(nrow + k);
        if (ok && !inRun) { stack.push(k, ny); inRun = true; }
        else if (!ok) inRun = false;
      }
    }
  }
  // kenar genişletme: dolguya komşu (2 px'e kadar) ama dolmamış pikseller = çizgi kenarı
  const edge = new Uint8Array(N);
  const GROW = 2;
  for (let pass = 0; pass < GROW; pass++) {
    const src = pass === 0 ? mask : edge.slice();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (mask[i] || edge[i]) continue;
      if ((x > 0 && src[i - 1]) || (x < W - 1 && src[i + 1]) || (y > 0 && src[i - W]) || (y < H - 1 && src[i + W])) edge[i] = 1;
    }
  }
  // boya: dolgu alanına üstten (source-over), kenar piksellerine alttan (destination-over)
  for (let i = 0, j = 0; i < N; i++, j += 4) {
    if (!mask[i] && !edge[i]) continue;
    const da = d[j + 3] / 255;
    let r, g, b, a;
    if (mask[i]) {           // fill over existing
      a = fa + da * (1 - fa);
      if (a <= 0) continue;
      r = (fc[0] * fa + d[j] * da * (1 - fa)) / a;
      g = (fc[1] * fa + d[j + 1] * da * (1 - fa)) / a;
      b = (fc[2] * fa + d[j + 2] * da * (1 - fa)) / a;
    } else {                 // fill behind existing line
      a = da + fa * (1 - da);
      if (a <= 0) continue;
      r = (d[j] * da + fc[0] * fa * (1 - da)) / a;
      g = (d[j + 1] * da + fc[1] * fa * (1 - da)) / a;
      b = (d[j + 2] * da + fc[2] * fa * (1 - da)) / a;
    }
    d[j] = r; d[j + 1] = g; d[j + 2] = b; d[j + 3] = a * 255;
  }
  ectx.putImageData(img, 0, 0);
  return true;
}
// görünen birleşik resim (alt katmanlar + aktif katman + üst katmanlar), arka plan hariç
function compositeImage() {
  const L = layer();
  tctx.globalCompositeOperation = 'source-over';
  tctx.clearRect(0, 0, W, H);
  tctx.drawImage(belowCanvas, 0, 0);
  tctx.globalAlpha = L.visible ? L.opacity : 0; tctx.drawImage(editCanvas, 0, 0); tctx.globalAlpha = 1;
  tctx.drawImage(aboveCanvas, 0, 0);
  return tctx.getImageData(0, 0, W, H);
}
const px1 = document.createElement('canvas'); px1.width = px1.height = 1;
const px1ctx = px1.getContext('2d', { willReadFrequently: true });
function compositePixel(x, y) {
  const L = layer();
  px1ctx.clearRect(0, 0, 1, 1);
  px1ctx.drawImage(belowCanvas, x, y, 1, 1, 0, 0, 1, 1);
  px1ctx.globalAlpha = L.visible ? L.opacity : 0; px1ctx.drawImage(editCanvas, x, y, 1, 1, 0, 0, 1, 1); px1ctx.globalAlpha = 1;
  px1ctx.drawImage(aboveCanvas, x, y, 1, 1, 0, 0, 1, 1);
  return px1ctx.getImageData(0, 0, 1, 1).data;
}
function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }

function doFill(e) {
  const p = canvasPoint(e);
  const before = ectx.getImageData(0, 0, W, H);
  if (!floodFill(p.x, p.y)) return;
  pushUndo(curKey(), before);
  S.editDirty = true;
  serial(commitEdit);
}

// ---------- Damlalık: tuvaldeki rengi seçer (arka plan rengiyle birleşik görünen renk) ----------
function pickAt(st, p) {
  const x = Math.floor(p.x), y = Math.floor(p.y);
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const d = compositePixel(x, y), a = d[3] / 255;
  const bg = hexToRgb(S.project.bg);
  const c = [0, 1, 2].map(i => Math.round(d[i] * a + bg[i] * (1 - a)));
  st.color = rgbHex(c[0], c[1], c[2]);
  const lp = $('#pickLoupe'), rc = editCanvas.getBoundingClientRect(), vr = viewport.getBoundingClientRect();
  lp.style.display = 'block';
  lp.style.background = st.color;
  lp.style.left = (rc.left - vr.left + (x + 0.5) * rc.width / W) + 'px';
  lp.style.top = (rc.top - vr.top + (y + 0.5) * rc.height / H) + 'px';
}

// ---------- Şekil araçları: çizgi, dikdörtgen, elips ----------
// Sürüklerken önizleme strokeCanvas'ta çizilir; bırakınca opaklıkla birlikte kareye işlenir.
function shapeGeom(st) {
  const a = st.a, b = st.b;
  const keep = prefs.shapeKeep || shiftDown, center = prefs.shapeCenter || altDown;
  if (prefs.shape === 'line') {
    let x2 = b.x, y2 = b.y;
    const dx = x2 - a.x, dy = y2 - a.y, len = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx), step = Math.PI / 12; // 15°
    const snapped = Math.round(ang / step) * step;
    // Shift: her zaman yasla · ayar açıksa: yalnızca 15°'nin katına 4°'den yakınsa yasla
    if (shiftDown || (prefs.shapeSnap && Math.abs(snapped - ang) < 4 * Math.PI / 180)) {
      x2 = a.x + len * Math.cos(snapped); y2 = a.y + len * Math.sin(snapped);
    }
    let x1 = a.x, y1 = a.y;
    if (center) { x1 = a.x - (x2 - a.x); y1 = a.y - (y2 - a.y); }
    return { x1, y1, x2, y2 };
  }
  let w = b.x - a.x, h = b.y - a.y;
  if (keep) { const m = Math.max(Math.abs(w), Math.abs(h)); w = (w < 0 ? -1 : 1) * m; h = (h < 0 ? -1 : 1) * m; }
  let x = a.x, y = a.y;
  if (center) { x -= w; y -= h; w *= 2; h *= 2; }
  return { x: Math.min(x, x + w), y: Math.min(y, y + h), w: Math.abs(w), h: Math.abs(h) };
}
function renderShape(st) {
  sctx.clearRect(0, 0, W, H);
  const g = shapeGeom(st);
  sctx.globalCompositeOperation = 'source-over';
  sctx.strokeStyle = sctx.fillStyle = prefs.color;
  sctx.lineWidth = prefs.size;
  sctx.lineCap = 'round';
  sctx.lineJoin = prefs.shape === 'rect' ? 'miter' : 'round';
  sctx.beginPath();
  if (prefs.shape === 'line') { sctx.moveTo(g.x1, g.y1); sctx.lineTo(g.x2, g.y2); sctx.stroke(); }
  else {
    if (prefs.shape === 'rect') sctx.rect(g.x, g.y, g.w, g.h);
    else sctx.ellipse(g.x + g.w / 2, g.y + g.h / 2, g.w / 2, g.h / 2, 0, 0, Math.PI * 2);
    prefs.shapeFill ? sctx.fill() : sctx.stroke();
  }
  // ölçü etiketi
  const lbl = $('#frameBadge');
  lbl.textContent = prefs.shape === 'line'
    ? `${Math.round(Math.hypot(g.x2 - g.x1, g.y2 - g.y1))} px · ${Math.round(-Math.atan2(g.y2 - g.y1, g.x2 - g.x1) * 180 / Math.PI)}°`
    : `${Math.round(g.w)} × ${Math.round(g.h)} px`;
}

// ---------- Çokgen: her dokunuş bir köşe; ilk noktaya dokununca / çift dokununca / Enter ile kapanır ----------
let poly = null; // { pts:[{x,y}], before: ImageData }
const scr = () => 1 / (view.bs * view.z); // 1 ekran pikseli kaç tuval pikseli
function polySnap(prev, p) {
  if (!prev || !(shiftDown || prefs.shapeSnap)) return p;
  const dx = p.x - prev.x, dy = p.y - prev.y, len = Math.hypot(dx, dy);
  const ang = Math.atan2(dy, dx), step = Math.PI / 12, sn = Math.round(ang / step) * step;
  if (shiftDown || Math.abs(sn - ang) < 3 * Math.PI / 180) return { x: prev.x + len * Math.cos(sn), y: prev.y + len * Math.sin(sn) };
  return p;
}
function renderPoly(markers = true) {
  sctx.clearRect(0, 0, W, H);
  if (!poly || !poly.pts.length) return;
  const pts = poly.pts;
  sctx.globalCompositeOperation = 'source-over';
  sctx.strokeStyle = sctx.fillStyle = prefs.color;
  sctx.lineWidth = prefs.size; sctx.lineCap = 'round'; sctx.lineJoin = 'round';
  sctx.beginPath(); sctx.moveTo(pts[0].x, pts[0].y);
  for (const q of pts.slice(1)) sctx.lineTo(q.x, q.y);
  if (prefs.shapeFill && pts.length > 2) { sctx.closePath(); sctx.fill(); }
  else { if (!markers && pts.length > 2) sctx.closePath(); sctx.stroke(); }
  if (markers) {
    // ilk noktayı halka ile göster: buraya dokununca şekil kapanır
    const R = 12 * scr();
    sctx.save(); sctx.lineWidth = 2.5 * scr(); sctx.strokeStyle = '#7c5cff';
    sctx.beginPath(); sctx.arc(pts[0].x, pts[0].y, R, 0, Math.PI * 2); sctx.stroke();
    sctx.strokeStyle = '#fff'; sctx.lineWidth = 1 * scr(); sctx.stroke(); sctx.restore();
  }
  $('#frameBadge').textContent = `${pts.length} köşe · bitirmek için ilk noktaya dokun`;
}
function polyFinish() {
  if (!poly) return;
  const p = poly; poly = null;
  if (stroke && stroke.tool === 'poly') stroke = null;
  if (p.pts.length < 2) { sctx.clearRect(0, 0, W, H); updateBadge(); return; }
  poly = p; renderPoly(false); poly = null;
  updateBadge();
  ectx.save(); ectx.globalAlpha = prefs.opacity; ectx.drawImage(strokeCanvas, 0, 0); ectx.restore();
  sctx.clearRect(0, 0, W, H);
  pushUndo(curKey(), p.before);
  S.editDirty = true;
  serial(commitEdit);
}
function polyCancel() { if (!poly) return; poly = null; sctx.clearRect(0, 0, W, H); updateBadge(); }
function polyBack() {
  if (!poly) return false;
  poly.pts.pop();
  if (!poly.pts.length) polyCancel(); else renderPoly();
  return true;
}

function beginStroke(e) {
  if (prefs.tool !== 'picker' && !layer().visible) { toast('Bu katman gizli – önce görünür yap'); return; }
  if (prefs.tool === 'fill') { doFill(e); return; }
  if (prefs.tool === 'shape' && prefs.shape === 'poly') {
    const p = canvasPoint(e);
    if (!poly) poly = { pts: [], before: ectx.getImageData(0, 0, W, H) };
    const prev = poly.pts[poly.pts.length - 1];
    poly.pts.push(polySnap(prev, { x: p.x, y: p.y }));
    stroke = { id: e.pointerId, type: e.pointerType, tool: 'poly' };
    strokeCanvas.style.opacity = prefs.opacity * layer().opacity;
    renderPoly();
    return;
  }
  if (prefs.tool === 'shape') {
    const p = canvasPoint(e);
    stroke = { id: e.pointerId, type: e.pointerType, tool: 'shape', ctx: sctx, before: ectx.getImageData(0, 0, W, H), a: p, b: p };
    strokeCanvas.style.opacity = prefs.opacity * layer().opacity;
    return;
  }
  if (prefs.tool === 'picker') {
    stroke = { id: e.pointerId, type: e.pointerType, tool: 'picker' };
    pickAt(stroke, canvasPoint(e));
    return;
  }
  if (prefs.tool === 'smudge') {
    stroke = { id: e.pointerId, type: e.pointerType, tool: 'smudge', ctx: ectx, before: ectx.getImageData(0, 0, W, H) };
    smudgeBegin(stroke, canvasPoint(e));
    return;
  }
  const ctx = prefs.tool === 'eraser' ? ectx : sctx;
  stroke = {
    id: e.pointerId, type: e.pointerType, tool: prefs.tool, ctx,
    before: ectx.getImageData(0, 0, W, H), last: null, mid: null, w: null,
  };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
  ctx.strokeStyle = ctx.fillStyle = stroke.tool === 'eraser' ? '#000' : prefs.color;
  strokeCanvas.style.opacity = prefs.opacity * layer().opacity;
  addPoint(canvasPoint(e));
}

function addPoint(p) {
  const st = stroke;
  if (st.tool === 'picker') return pickAt(st, p);
  if (st.tool === 'shape') { st.b = p; st.moved = true; return renderShape(st); }
  if (st.tool === 'poly') { const n = poly.pts.length; poly.pts[n - 1] = polySnap(poly.pts[n - 2], { x: p.x, y: p.y }); return renderPoly(); }
  if (st.tool === 'smudge') return smudgeTo(st, p);
  // Çizgi düzeltme ("tembel ip"): fırça ucu kalemi belli bir mesafeden ipe bağlıymış gibi izler;
  // eldeki küçük titremeler çizgiye geçmez. Mesafe ekranda sabit (yakınlaştırmadan bağımsız) tutulur.
  if (prefs.stab > 0) {
    st.raw = p;
    const R = prefs.stab * 22 / (view.bs * view.z);
    if (!st.sp) st.sp = { x: p.x, y: p.y, p: p.p };
    else {
      const dx = p.x - st.sp.x, dy = p.y - st.sp.y, dd = Math.hypot(dx, dy);
      if (dd <= R) return;
      const k = (dd - R) / dd;
      st.sp = { x: st.sp.x + dx * k, y: st.sp.y + dy * k, p: p.p };
    }
    p = st.sp;
  }
  drawPoint(st, p);
}

function drawPoint(st, p) {
  const ctx = st.ctx;
  const target = prefs.size * (0.15 + 0.85 * p.p);
  st.w = st.w == null ? target : st.w * 0.55 + target * 0.45;
  if (!st.last) {
    ctx.beginPath(); ctx.arc(p.x, p.y, st.w / 2, 0, Math.PI * 2); ctx.fill();
    st.last = p; st.mid = p;
    return;
  }
  const dx = p.x - st.last.x, dy = p.y - st.last.y;
  if (dx * dx + dy * dy < 0.25) return;
  const m = { x: (st.last.x + p.x) / 2, y: (st.last.y + p.y) / 2 };
  ctx.lineWidth = st.w;
  ctx.beginPath();
  ctx.moveTo(st.mid.x, st.mid.y);
  ctx.quadraticCurveTo(st.last.x, st.last.y, m.x, m.y);
  ctx.stroke();
  st.mid = m; st.last = p;
}

function endStroke() {
  const st = stroke; if (!st) return;
  if (st.tool === 'poly') {
    stroke = null;
    const pts = poly.pts, n = pts.length, last = pts[n - 1], tol = 14 * scr();
    // ilk noktaya dokunuldu → kapat
    if (n > 3 && Math.hypot(last.x - pts[0].x, last.y - pts[0].y) < tol) { pts.pop(); return polyFinish(); }
    // son noktaya tekrar dokunuldu (çift dokunma) → bitir
    if (n > 1 && Math.hypot(last.x - pts[n - 2].x, last.y - pts[n - 2].y) < tol * 0.7) { pts.pop(); return polyFinish(); }
    if (n === 1) toast('Çokgen: köşelere dokun · ilk noktaya dokunarak ya da çift dokunarak bitir', 2200);
    return renderPoly();
  }
  if (st.tool === 'shape') {
    stroke = null;
    updateBadge();
    const g = st.moved ? shapeGeom(st) : null;
    const tiny = !g || (prefs.shape === 'line' ? Math.hypot(g.x2 - g.x1, g.y2 - g.y1) < 2 : g.w < 2 && g.h < 2);
    if (!tiny) {
      ectx.save(); ectx.globalAlpha = prefs.opacity; ectx.drawImage(strokeCanvas, 0, 0); ectx.restore();
      pushUndo(curKey(), st.before);
      S.editDirty = true;
      serial(commitEdit);
    }
    sctx.clearRect(0, 0, W, H);
    return;
  }
  if (st.tool === 'picker') {
    $('#pickLoupe').style.display = 'none';
    stroke = null;
    if (st.color) {
      setTool(prefs.prevTool && prefs.prevTool !== 'picker' ? prefs.prevTool : 'brush');
      setColor(st.color, true);
      toast('Renk alındı: ' + st.color.toUpperCase(), 1200);
    }
    return;
  }
  // çizgi düzeltme açıksa ucu kalemin kaldırıldığı noktaya kadar tamamla
  if (st.raw && st.sp && st.tool !== 'smudge') drawPoint(st, st.raw);
  if (st.tool === 'smudge') {
    pushUndo(curKey(), st.before);
    stroke = null;
    S.editDirty = true;
    serial(commitEdit);
    return;
  }
  if (st.last && st.mid !== st.last) {
    st.ctx.lineWidth = st.w;
    st.ctx.beginPath(); st.ctx.moveTo(st.mid.x, st.mid.y); st.ctx.lineTo(st.last.x, st.last.y); st.ctx.stroke();
  }
  st.ctx.globalCompositeOperation = 'source-over';
  if (st.tool !== 'eraser') {
    ectx.save(); ectx.globalAlpha = prefs.opacity; ectx.drawImage(strokeCanvas, 0, 0); ectx.restore();
    sctx.clearRect(0, 0, W, H);
  }
  pushUndo(curKey(), st.before);
  stroke = null;
  S.editDirty = true;
  serial(commitEdit);
}

function cancelStroke() {
  if (!stroke) return;
  if (stroke.tool === 'picker') { $('#pickLoupe').style.display = 'none'; stroke = null; return; }
  if (stroke.tool === 'shape') { sctx.clearRect(0, 0, W, H); stroke = null; updateBadge(); return; }
  if (stroke.tool === 'poly') { stroke = null; polyBack(); return; } // iki parmak jesti: bu dokunuşun eklediği köşeyi geri al
  ectx.putImageData(stroke.before, 0, 0);
  stroke.ctx.globalCompositeOperation = 'source-over';
  sctx.clearRect(0, 0, W, H);
  stroke = null;
}

// ---------- jestler ----------
function vpPoint(t) { const r = viewport.getBoundingClientRect(); return { x: t.x - r.left, y: t.y - r.top }; }
function startGesture() {
  const pts = [...touches.values()].slice(0, 2);
  const a = vpPoint(pts[0]), b = vpPoint(pts[1]);
  const prev = gesture;
  gesture = {
    d0: Math.hypot(a.x - b.x, a.y - b.y) || 1,
    m0: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    z0: view.z, x0: view.x, y0: view.y,
    t0: prev ? prev.t0 : performance.now(),
    moved: prev ? prev.moved : false,
    max: Math.max(touches.size, prev ? prev.max : 0),
  };
}
function updateGesture() {
  if (touches.size < 2) return;
  const pts = [...touches.values()].slice(0, 2);
  const a = vpPoint(pts[0]), b = vpPoint(pts[1]);
  const d = Math.hypot(a.x - b.x, a.y - b.y);
  const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const g = gesture;
  if (!g.moved && (Math.abs(d / g.d0 - 1) > 0.08 || Math.hypot(m.x - g.m0.x, m.y - g.m0.y) > 12)) g.moved = true;
  if (!g.moved) return;
  const z = clamp(g.z0 * d / g.d0, 0.3, 8);
  view.x = m.x - view.ox - z * (g.m0.x - view.ox - g.x0) / g.z0;
  view.y = m.y - view.oy - z * (g.m0.y - view.oy - g.y0) / g.z0;
  view.z = z;
  applyView();
}

let pan = null; // fare orta tuş / boşluk+sürükle ile kaydırma
viewport.addEventListener('pointerdown', e => {
  if (!S.project) return;
  closePopovers();
  if (S.playing) { stopPlay(); return; }
  // Parmak: tek parmak çizer; ikinci parmak değince başlayan çizgi iptal edilir ve iki parmakla yakınlaştırma/kaydırma başlar.
  if (e.pointerType === 'touch') {
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.size >= 2) {
      if (stroke && stroke.type === 'touch') cancelStroke();
      startGesture();
      return;
    }
    if (prefs.pencilOnly) return;
  }
  if (e.pointerType === 'mouse' && (e.button === 1 || e.button === 2 || spaceDown)) {
    pan = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y };
    viewport.setPointerCapture(e.pointerId);
    e.preventDefault();
    return;
  }
  if (e.button !== 0 || stroke || busy > 1) return;
  e.preventDefault();
  try { viewport.setPointerCapture(e.pointerId); } catch (_) {}
  beginStroke(e);
});

viewport.addEventListener('pointermove', e => {
  if (e.pointerType !== 'touch') moveCursor(e);
  if (e.pointerType === 'touch' && touches.has(e.pointerId)) {
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (gesture) { updateGesture(); return; }
  }
  if (pan) {
    view.x = pan.vx + e.clientX - pan.x; view.y = pan.vy + e.clientY - pan.y; applyView();
    return;
  }
  if (stroke && e.pointerId === stroke.id) {
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    (evs.length ? evs : [e]).forEach(ev => addPoint(canvasPoint(ev)));
  }
});

function pointerEnd(e, cancelled) {
  if (e.pointerType === 'touch') {
    touches.delete(e.pointerId);
    if (gesture) {
      if (touches.size === 0) {
        const g = gesture; gesture = null;
        if (!g.moved && performance.now() - g.t0 < 350 && !cancelled) {
          if (g.max === 2) undo();
          else if (g.max >= 3) redo();
        }
      }
      return;
    }
  }
  if (pan) { pan = null; return; }
  if (stroke && e.pointerId === stroke.id) cancelled ? cancelStroke() : endStroke();
}
viewport.addEventListener('pointerup', e => pointerEnd(e, false));
viewport.addEventListener('pointercancel', e => pointerEnd(e, true));
viewport.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') $('#cursorRing').style.display = 'none'; });
viewport.addEventListener('contextmenu', e => e.preventDefault());
viewport.addEventListener('wheel', e => {
  e.preventDefault();
  const r = viewport.getBoundingClientRect();
  if (e.ctrlKey || e.metaKey || !e.shiftKey) zoomAround(e.clientX - r.left, e.clientY - r.top, view.z * Math.exp(-e.deltaY * 0.0015));
}, { passive: false });
// Safari'nin kendi pinch-zoom'unu engelle
['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault()));
document.addEventListener('dblclick', e => e.preventDefault());

// fırça imleci (fare / kalem hover)
const ring = $('#cursorRing');
function updateCursorSize() { const d = prefs.tool === 'fill' || prefs.tool === 'picker' ? 8 : Math.max(4, prefs.size * view.bs * view.z); ring.style.width = ring.style.height = d + 'px'; }
function moveCursor(e) {
  const r = viewport.getBoundingClientRect();
  ring.style.display = 'block';
  ring.style.left = (e.clientX - r.left) + 'px';
  ring.style.top = (e.clientY - r.top) + 'px';
}

// ============================================================
//  Oynatma
// ============================================================
let raf = 0;
function startPlay() {
  serial(async () => {
    await commitEdit();
    const ids = scene().frames;
    if (ids.length < 2) toast('Oynatmak için birden fazla kare ekle');
    S.playing = true;
    $('#editor').classList.add('playing');
    $('#btnPlay').innerHTML = icon('stop');
    let i = 0, acc = 0, last = performance.now();
    const items = $$('.frame', strip);
    const show = idx => {
      pctx.clearRect(0, 0, W, H);
      drawComposite(pctx, scene(), ids[idx], W, H);
      items.forEach((b, k) => b.classList.toggle('playhead', k === idx));
      updateBadge(idx);
    };
    show(0);
    const step = t => {
      if (!S.playing) return;
      const dt = 1000 / S.project.fps;
      acc += t - last; last = t;
      if (acc > 1000) acc = dt;
      let changed = false;
      while (acc >= dt) { acc -= dt; i = (i + 1) % ids.length; changed = true; }
      if (changed) show(i);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  });
}
function stopPlay() {
  S.playing = false;
  cancelAnimationFrame(raf);
  $('#editor').classList.remove('playing');
  $('#btnPlay').innerHTML = icon('play');
  $$('.frame', strip).forEach(b => b.classList.remove('playhead'));
  updateBadge();
}
const togglePlay = () => S.playing ? stopPlay() : startPlay();

// ============================================================
//  Video dışa aktarma (MediaRecorder)
// ============================================================
function pickMime() {
  if (!window.MediaRecorder) return null;
  const list = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  for (const m of list) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) return m;
  return '';
}

async function exportDialog() {
  if (S.playing) stopPlay();
  await serial(commitEdit);
  const canRecord = !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream);
  const mime = pickMime();
  const fmt = mime && mime.includes('mp4') ? 'MP4' : 'WebM';
  const p = S.project;

  const body = el('div');
  body.innerHTML = `
    <div class="field"><label>Kapsam</label>
      <div class="seg" id="exScope"><button data-v="scene" class="on">Bu sahne</button><button data-v="all">Tüm sahneler</button></div></div>
    <div class="field"><label>Hız (FPS)</label><select id="exFps">${FPS_LIST.map(f => `<option ${f === p.fps ? 'selected' : ''}>${f}</option>`).join('')}</select></div>
    <div class="field"><label>Tekrar sayısı</label>
      <div class="seg" id="exLoop"><button data-v="1" class="on">1×</button><button data-v="2">2×</button><button data-v="3">3×</button><button data-v="5">5×</button></div></div>
    <div class="field"><label>Boyut</label>
      <div class="seg" id="exScale"><button data-v="1" class="on">%100 (${p.w}×${p.h})</button><button data-v="0.5">%50</button></div></div>
    <p class="hint" id="exInfo"></p>
    <div id="exProg" hidden><canvas class="export-preview" id="exCanvas"></canvas><div class="bar"><i id="exBar"></i></div><p class="hint" id="exTxt"></p></div>
    <div id="exDone" hidden></div>`;
  if (!canRecord) {
    body.innerHTML = `<p>Bu tarayıcı video kaydını desteklemiyor.</p><p class="hint">iPad'de iPadOS 14.5 veya üstü Safari gerekir. Masaüstünde Chrome / Edge / Safari kullanabilirsin.</p>`;
  }
  setupSegs(body);
  const info = () => {
    if (!canRecord) return;
    const base = collectExportFrames(getSeg($('#exScope', body))).length, loops = +getSeg($('#exLoop', body));
    const fps = +$('#exFps', body).value;
    const n = exportFrameCount(base, loops, fps);
    const extra = n > base * loops ? ` (kısa olduğu için ${n / base}× tekrarlanır)` : '';
    $('#exInfo', body).textContent = `Biçim: ${fmt} · ${n} kare · ${(n / fps).toFixed(1)} saniye${extra}. Kayıt gerçek zamanlı sürer.`;
  };
  body.addEventListener('click', info); body.addEventListener('change', info);
  info();

  const m = openModal('Video Oluştur', body);
  const cancel = el('button', 'btn ghost'); cancel.textContent = 'Kapat';
  const go = el('button', 'btn primary', icon('video') + 'Oluştur');
  m.actions.append(cancel, go);
  let abort = false;
  cancel.onclick = () => { abort = true; m.close(); };
  if (!canRecord) { go.remove(); return; }

  go.onclick = async () => {
    go.disabled = true;
    $$('.field', body).forEach(f => f.style.display = 'none');
    $('#exProg', body).hidden = false;
    const opts = {
      frames: collectExportFrames(getSeg($('#exScope', body))),
      fps: +$('#exFps', body).value,
      loops: +getSeg($('#exLoop', body)),
      scale: +getSeg($('#exScale', body)),
    };
    try {
      const blob = await recordVideo(opts, mime, $('#exCanvas', body), (k, n) => {
        $('#exBar', body).style.width = (k / n * 100) + '%';
        $('#exTxt', body).textContent = `Kaydediliyor… ${k}/${n} kare`;
      }, () => abort);
      if (abort || !blob) return;
      showExportResult(body, m, blob, fmt, go);
    } catch (e) {
      console.error(e);
      $('#exTxt', body).textContent = 'Video oluşturulamadı: ' + e.message;
    }
  };
}

function collectExportFrames(scope) {
  const scenes = scope === 'all' ? S.project.scenes : [scene()];
  return scenes.flatMap(sc => sc.frames.map(fid => ({ sc, fid })));
}

async function recordVideo({ frames, fps, loops, scale }, mime, canvas, onProg, aborted) {
  const cw = Math.round(W * scale / 2) * 2, ch = Math.round(H * scale / 2) * 2; // H.264 çift boyut ister
  canvas.width = cw; canvas.height = ch;
  const x = canvas.getContext('2d');
  const bitmaps = frames; // { sc, fid } listesi
  const draw = i => {
    x.fillStyle = S.project.bg; x.fillRect(0, 0, cw, ch);
    const f = frames[i % frames.length];
    drawComposite(x, f.sc, f.fid, cw, ch);
  };
  draw(0);
  const stream = canvas.captureStream(fps);
  const rec = new MediaRecorder(stream, Object.assign({ videoBitsPerSecond: 8_000_000 }, mime ? { mimeType: mime } : {}));
  const chunks = [];
  rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  const stopped = new Promise(r => rec.onstop = r);
  rec.start(250);
  await sleep(60);
  const total = exportFrameCount(bitmaps.length, loops, fps), dt = 1000 / fps;
  const t0 = performance.now();
  for (let i = 0; i < total; i++) {
    if (aborted()) break;
    draw(i);
    onProg(i + 1, total);
    const wait = t0 + (i + 1) * dt - performance.now();
    if (wait > 0) await sleep(wait);
  }
  // son karenin kodlayıcıya ulaşması için kısa bir kuyruk
  draw(total - 1);
  await sleep(Math.max(150, dt));
  rec.stop();
  await stopped;
  stream.getTracks().forEach(t => t.stop());
  if (aborted()) return null;
  const blob = new Blob(chunks, { type: rec.mimeType || mime || 'video/webm' });
  if (!blob.size) throw new Error('Kodlayıcı boş video döndürdü, lütfen tekrar dene.');
  return blob;
}

// Çok kısa kayıtlar bazı tarayıcılarda boş çıkıyor: animasyonu en az ~2 sn olacak şekilde tekrarla.
const MIN_VIDEO_SEC = 2;
function exportFrameCount(n, loops, fps) {
  if (!n) return 0;
  const need = Math.ceil(MIN_VIDEO_SEC * fps / n);
  return n * Math.max(loops, need);
}

function showExportResult(body, m, blob, fmt, go) {
  $('#exProg', body).hidden = true;
  const done = $('#exDone', body);
  done.hidden = false;
  const url = URL.createObjectURL(blob);
  const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
  const name = `${S.project.name.replace(/[^\wçğıöşüÇĞİÖŞÜ -]/g, '').trim() || 'animasyon'}.${ext}`;
  done.innerHTML = `<video class="export-preview" controls playsinline loop autoplay muted></video>
    <p class="hint">${fmt} · ${(blob.size / 1024 / 1024).toFixed(2)} MB — iPad'de <b>Kaydet / Paylaş</b> ile Fotoğraflar'a kaydedebilirsin.</p>`;
  $('video', done).src = url;
  go.remove();
  const file = new File([blob], name, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    const sh = el('button', 'btn primary', icon('share') + 'Kaydet / Paylaş');
    sh.onclick = () => navigator.share({ files: [file], title: S.project.name }).catch(() => {});
    m.actions.append(sh);
  }
  const dl = el('a', 'btn', icon('download') + 'İndir');
  dl.href = url; dl.download = name; dl.style.textDecoration = 'none'; dl.style.color = 'inherit';
  m.actions.append(dl);
  m.onClose = () => URL.revokeObjectURL(url);
}

// ============================================================
//  Modal / popover / segment yardımcıları
// ============================================================
function openModal(title, body) {
  const back = el('div', 'modal-back');
  const box = el('div', 'modal');
  const h = el('h3'); h.textContent = title;
  const actions = el('div', 'modal-actions');
  box.append(h, body, actions);
  back.append(box);
  $('#modalRoot').append(back);
  const m = {
    actions, onClose: null,
    close() { back.remove(); if (m.onClose) m.onClose(); },
  };
  return m;
}
function modal(title, body, buttons, onOpen) {
  return new Promise(res => {
    const m = openModal(title, body);
    buttons.forEach(b => {
      const bt = el('button', 'btn ' + (b.cls || '')); bt.textContent = b.label;
      bt.onclick = () => { m.close(); res(b.value); };
      m.actions.append(bt);
    });
    body.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); m.close(); res(buttons[buttons.length - 1].value); }
      if (e.key === 'Escape') { m.close(); res(buttons[0].value); }
    });
    if (onOpen) setTimeout(onOpen, 30);
  });
}
async function askText(title, value) {
  const body = el('div', 'field');
  const inp = el('input'); inp.type = 'text'; inp.value = value || ''; inp.maxLength = 60;
  body.append(inp);
  const ok = await modal(title, body, [{ label: 'Vazgeç', cls: 'ghost', value: false }, { label: 'Kaydet', cls: 'primary', value: true }],
    () => { inp.focus(); inp.select(); });
  return ok ? inp.value.trim() : null;
}
function confirmBox(msg, okLabel = 'Tamam') {
  const body = el('p'); body.textContent = msg;
  return modal('Emin misin?', body, [{ label: 'Vazgeç', cls: 'ghost', value: false }, { label: okLabel, cls: 'danger', value: true }]);
}

// ============================================================
//  Fotoğraf ekleme: seçilen fotoğraflar şu anki karenin aktif katmanına
// ============================================================
async function importPhotos(files) {
  if (!S.project) return;
  polyFinish();
  const imgs = [];
  for (const f of files) {
    try { imgs.push(await createImageBitmap(f, { imageOrientation: 'from-image' })); }
    catch (e) {
      try { imgs.push(await createImageBitmap(f)); } catch (e2) { console.warn('Fotoğraf açılamadı', f.name, e2); }
    }
  }
  if (!imgs.length) { toast('Fotoğraf açılamadı'); return; }
  // Birden çok fotoğrafı ızgaraya diz: en büyük toplam alanı veren sütun sayısını seç
  const n = imgs.length, pad = n > 1 ? Math.round(Math.min(W, H) * 0.015) : 0;
  let best = null;
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols), cw = (W - pad * (cols + 1)) / cols, ch = (H - pad * (rows + 1)) / rows;
    let area = 0;
    for (const im of imgs) { const k = Math.min(cw / im.width, ch / im.height); area += im.width * im.height * k * k; }
    if (!best || area > best.area) best = { cols, rows, cw, ch, area };
  }
  const before = ectx.getImageData(0, 0, W, H);
  ectx.save();
  ectx.imageSmoothingQuality = 'high';
  imgs.forEach((im, i) => {
    const c = i % best.cols, r = Math.floor(i / best.cols);
    const inRow = Math.min(best.cols, n - r * best.cols); // son satırı ortala
    const offX = (best.cols - inRow) * (best.cw + pad) / 2;
    const k = Math.min(best.cw / im.width, best.ch / im.height);
    const w = im.width * k, hh = im.height * k;
    const x = pad + offX + c * (best.cw + pad) + (best.cw - w) / 2;
    const y = pad + r * (best.ch + pad) + (best.ch - hh) / 2;
    ectx.drawImage(im, x, y, w, hh);
    im.close && im.close();
  });
  ectx.restore();
  pushUndo(curKey(), before);
  S.editDirty = true;
  serial(commitEdit);
  const L = layer();
  toast(n > 1 ? n + ' fotoğraf eklendi' : 'Fotoğraf eklendi' + (L && !L.visible ? ' (katman gizli!)' : ''));
}

// ============================================================
//  Uygulama olarak yükleme (PWA)
// ============================================================
let installEvt = null;
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function updateInstallBtn() { $('#btnInstall').hidden = isStandalone(); }
function setupInstall() {
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; updateInstallBtn(); });
  window.addEventListener('appinstalled', () => { installEvt = null; toast('Kare Kare yüklendi — ana ekrandan açabilirsin'); updateInstallBtn(); });
  $('#btnInstall').addEventListener('click', async () => {
    if (installEvt) {
      installEvt.prompt();
      const r = await installEvt.userChoice.catch(() => null);
      installEvt = null;
      if (r && r.outcome === 'accepted') $('#btnInstall').hidden = true;
      return;
    }
    const body = el('div', 'install-help');
    const steps = isIOS()
      ? ['Bu sayfayı <b>Safari</b>\'de aç.', 'Üst çubuktaki <b>Paylaş</b> düğmesine dokun <span class="ic-inline" data-ic="share"></span>', '<b>Ana Ekrana Ekle</b>\'yi seç.', 'Açılan pencerede <b>Web Uygulaması olarak aç</b> anahtarı <b>açık</b> olsun, sonra <b>Ekle</b>\'ye dokun.', 'Ana ekrandaki Kare Kare simgesinden aç: Safari olmadan, tam ekran uygulama olarak açılır ve internetsiz çalışır.', 'Daha önce eklediğin simge Safari\'de açılıyorsa onu silip bu adımlarla yeniden ekle.']
      : ['Tarayıcının menüsünü aç (<b>⋮</b>) ya da adres çubuğundaki <b>yükle</b> simgesine bas.', '<b>Uygulamayı yükle</b> / <b>Ana ekrana ekle</b>\'yi seç.', 'Kare Kare kendi penceresinde açılır, internetsiz de çalışır.'];
    const ol = el('ol'); steps.forEach(t => { const li = el('li'); li.innerHTML = t; ol.append(li); });
    const note = el('p', 'hint'); note.textContent = 'Projelerin cihazında saklanır; uygulama güncellemeleri kendiliğinden gelir.';
    body.append(ol, note);
    $$('[data-ic]', body).forEach(x => x.innerHTML = icon(x.dataset.ic));
    modal('Uygulamayı yükle', body, [{ label: 'Tamam', cls: 'primary', value: true }]);
  });
  updateInstallBtn();
}

function setupSegs(root) {
  $$('.seg', root).forEach(seg => seg.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', seg).forEach(x => x.classList.toggle('on', x === b));
    seg.dispatchEvent(new Event('change', { bubbles: true }));
  }));
}
const getSeg = seg => $('.on', seg).dataset.v;
function setSeg(seg, v) { $$('button', seg).forEach(x => x.classList.toggle('on', x.dataset.v === String(v))); }

function openPopover(pop, anchor, side) {
  const wasOpen = pop.classList.contains('open');
  closePopovers();
  if (wasOpen) return;
  pop.classList.add('open');
  const r = anchor.getBoundingClientRect();
  const pr = pop.getBoundingClientRect();
  let left, top;
  if (side === 'right') { left = r.right + 10; top = r.top; }
  else { left = r.right - pr.width; top = r.bottom + 8; }
  left = clamp(left, 8, innerWidth - pr.width - 8);
  top = clamp(top, 8, innerHeight - pr.height - 8);
  pop.style.left = left + 'px'; pop.style.top = top + 'px';
}
function closePopovers() { $$('.popover.open').forEach(p => p.classList.remove('open')); }
document.addEventListener('pointerdown', e => {
  if (e.target.closest('.popover') || e.target.closest('[data-pop]')) return;
  if ($('.popover.open')) {
    closePopovers();
    // tuvale dokunarak popover kapatıldıysa o dokunuş çizim yapmasın
    if (e.target.closest('#viewport')) e.stopPropagation();
  }
}, true);

// ============================================================
//  Araç paneli: fırça, silgi, kalınlık, renk
// ============================================================
function updateToolUI() {
  $$('.tool[data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === prefs.tool));
  const d = clamp(prefs.size, 3, 30);
  const dot = $('#sizeDot');
  dot.style.width = dot.style.height = d + 'px';
  $('#sizeLbl').textContent = prefs.size;
  const pv = $('#sizePreview');
  pv.style.width = pv.style.height = Math.min(prefs.size * view.bs, 96) + 'px';
  pv.style.background = prefs.color;
  pv.style.opacity = prefs.opacity;
  $('#sizeRange').value = prefs.size;
  const t = sizeToT(prefs.size);
  $('#ssFill').style.height = t * 100 + '%';
  $('#ssThumb').style.bottom = t * 100 + '%';
  $('#opRange').value = Math.round(prefs.opacity * 100);
  $('#opLbl').textContent = Math.round(prefs.opacity * 100) + '%';
  $('#pressChk').checked = prefs.pressure;
  const sm = prefs.tool === 'smudge', fill = prefs.tool === 'fill';
  $('#popSizeTitle').textContent = fill ? 'Kova ile doldurma' : sm ? 'Karıştırıcı boyutu' : prefs.tool === 'eraser' ? 'Silgi kalınlığı' : 'Fırça kalınlığı';
  $('#opBox').hidden = sm;
  $('#sizeBox').hidden = fill;
  $('#fillBox').hidden = !fill;
  $('#fillTol').value = prefs.fillTol;
  $('#fillAll').checked = prefs.fillAll;
  $('#fillTolLbl').textContent = prefs.fillTol;
  $('#sizeSlider').classList.toggle('off', fill || prefs.tool === 'picker');
  $('#editor').classList.toggle('picking', prefs.tool === 'picker');
  $('#stabBox').hidden = !(prefs.tool === 'brush' || prefs.tool === 'eraser');
  updateShapeUI();
  $('#stabRange').value = Math.round(prefs.stab * 100);
  $('#stabLbl').textContent = prefs.stab ? Math.round(prefs.stab * 100) + '%' : 'Kapalı';
  $('#smudgeBox').hidden = !sm;
  $('#smRange').value = Math.round(prefs.smudge * 100);
  $('#smLbl').textContent = Math.round(prefs.smudge * 100) + '%';
  $('#keepChk').checked = prefs.smudgeKeep;
  $('#softRange').value = Math.round(prefs.smudgeSoft * 100);
  $('#softLbl').textContent = Math.round(prefs.smudgeSoft * 100) + '%';
  if (sm) { pv.style.background = 'radial-gradient(circle, #e5484d 0%, #b05aa0 45%, #3e63dd 100%)'; pv.style.opacity = 1; }
  $('#colorDot').style.background = prefs.color;
  updatePicker();
  $$('#palette button').forEach(b => b.classList.toggle('on', b.dataset.c === prefs.color));
  updateCursorSize();
}
// ---------- dikey kalınlık kaydırıcısı ----------
// Kare kök eşleme: alt kısımda ince fırçalar için hassas ayar, üstte hızlıca kalınlaşır.
const SIZE_MAX = 150;
const sizeToT = s => Math.sqrt((clamp(s, 1, SIZE_MAX) - 1) / (SIZE_MAX - 1));
const tToSize = t => Math.round(1 + (SIZE_MAX - 1) * t * t);

function setupSizeSlider() {
  const sl = $('#sizeSlider'), track = $('.ss-track', sl), ghost = $('#sizeGhost');
  let drag = null;
  const apply = e => {
    const r = track.getBoundingClientRect();
    const t = clamp((r.bottom - e.clientY) / r.height, 0, 1);
    prefs.size = tToSize(t);
    updateToolUI();
    showGhost();
  };
  sl.addEventListener('pointerdown', e => {
    e.preventDefault();
    closePopovers();
    drag = e.pointerId;
    try { sl.setPointerCapture(e.pointerId); } catch (_) {}
    sl.classList.add('drag');
    apply(e);
  });
  sl.addEventListener('pointermove', e => { if (drag === e.pointerId) apply(e); });
  const end = e => {
    if (drag !== e.pointerId) return;
    drag = null; sl.classList.remove('drag');
    ghost.classList.remove('show');
    savePrefs();
  };
  sl.addEventListener('pointerup', end);
  sl.addEventListener('pointercancel', end);
}
// kaydırırken tuvalin ortasında gerçek boyutta fırça önizlemesi
function showGhost() {
  const g = $('#sizeGhost'), i = $('i', g);
  const d = Math.max(2, prefs.size * view.bs * view.z);
  i.style.width = i.style.height = d + 'px';
  i.style.background = prefs.tool === 'smudge' ? 'radial-gradient(circle, #e5484d, #3e63dd)' : prefs.tool === 'eraser' ? 'rgba(255,255,255,.85)' : prefs.color;
  i.style.opacity = prefs.tool === 'brush' ? prefs.opacity : 1;
  $('span', g).textContent = prefs.size + ' px';
  g.classList.add('show');
}

// her araç kendi kalınlığını hatırlar
function setTool(t) {
  polyFinish();
  if (t === prefs.tool) return updateToolUI();
  if (t === 'picker') prefs.prevTool = prefs.tool;
  prefs.toolSizes[prefs.tool] = prefs.size;
  prefs.tool = t;
  prefs.size = prefs.toolSizes[t] || prefs.size;
  savePrefs(); updateToolUI();
  if (t === 'smudge') toast('Karıştırıcı: iki rengin sınırında sürükle', 1800);
  if (t === 'picker') toast('Damlalık: almak istediğin renge dokun', 1600);
  if (t === 'shape') toast('Şekil: sürükleyerek çiz · ayarlar için düğmeye tekrar dokun', 2000);
}
function setColor(c, addRecent = true) {
  prefs.color = c.toLowerCase();
  if (prefs.tool === 'eraser' || prefs.tool === 'smudge') setTool('brush');
  if (addRecent) {
    prefs.recent = [prefs.color, ...prefs.recent.filter(x => x !== prefs.color)].slice(0, 8);
    buildRecent();
  }
  savePrefs(); updateToolUI();
}
// ---------- Tam renk seçici (HSV kutusu + ton şeridi + R/G/B + HEX) ----------
const cp = { h: 0, s: 0, v: 0, old: '#000000', internal: false };
const rgbHex = (r, g, b) => '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx];
}
function hsvToRgb(h, s, v) {
  const f = n => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return [f(5) * 255, f(3) * 255, f(1) * 255];
}
function updatePicker() {
  if (!cp.internal) {               // renk dışarıdan değiştiyse HSV'yi ondan hesapla (griyken tonu koru)
    const [h, s, v] = rgbToHsv(...hexToRgb(prefs.color));
    if (s > 0 && v > 0) cp.h = h;
    if (v > 0) cp.s = s;
    cp.v = v;
  }
  const c = $('#svCanvas'), x = c.getContext('2d');
  x.fillStyle = `hsl(${cp.h},100%,50%)`; x.fillRect(0, 0, c.width, c.height);
  let g = x.createLinearGradient(0, 0, c.width, 0); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
  g = x.createLinearGradient(0, 0, 0, c.height); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000');
  x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
  const sk = $('#svKnob');
  sk.style.left = cp.s * 100 + '%'; sk.style.top = (1 - cp.v) * 100 + '%'; sk.style.background = prefs.color;
  const hk = $('#hueKnob');
  hk.style.left = cp.h / 360 * 100 + '%'; hk.style.background = `hsl(${cp.h},100%,50%)`;
  const [R, G, B] = hexToRgb(prefs.color);
  const set = (k, v, from, to) => {
    $('#r' + k).value = v; if (document.activeElement !== $('#n' + k)) $('#n' + k).value = v;
    $('#r' + k).style.background = `linear-gradient(to right, ${from}, ${to})`;
  };
  set('R', R, `rgb(0,${G},${B})`, `rgb(255,${G},${B})`);
  set('G', G, `rgb(${R},0,${B})`, `rgb(${R},255,${B})`);
  set('B', B, `rgb(${R},${G},0)`, `rgb(${R},${G},255)`);
  if (document.activeElement !== $('#hexInput')) $('#hexInput').value = prefs.color.toUpperCase();
  $('#cpNew').style.background = prefs.color;
  $('#cpOld').style.background = cp.old;
}
function pickerSet(hex, commit, internal) {
  cp.internal = !!internal;
  setColor(hex, commit);
  cp.internal = false;
}
function dragArea(elm, onMove, onEnd) {
  let id = null;
  const at = e => { const r = elm.getBoundingClientRect(); onMove(clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)); };
  elm.addEventListener("pointerdown", e => { e.preventDefault(); id = e.pointerId; try { elm.setPointerCapture(id); } catch (_) {} at(e); });
  elm.addEventListener('pointermove', e => { if (e.pointerId === id) at(e); });
  const end = e => { if (e.pointerId !== id) return; id = null; onEnd(); };
  elm.addEventListener('pointerup', end); elm.addEventListener('pointercancel', end);
}
// ============================================================
//  Katman paneli
// ============================================================
function redrawThumbs() { for (const fid of scene().frames) drawThumb(fid); }
function buildLayerList() {
  if (!S.project) return;
  const sc = scene(), list = $('#layerList'), fid = curId();
  list.innerHTML = '';
  [...sc.layers].reverse().forEach(L => {
    const active = L.id === sc.activeLayer;
    const row = el('div', 'layer-row' + (active ? ' on' : ''));
    const c = document.createElement('canvas');
    c.height = 80; c.width = Math.round(80 * W / H);
    const cel = S.cels.get(celKey(fid, L.id));
    const src = active ? editCanvas : cel && cel.bitmap;
    if (src) c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
    const nm = el('div', 'lname');
    const b = el('b'); b.textContent = L.name;
    const sm = el('small'); sm.textContent = `%${Math.round(L.opacity * 100)}${L.visible ? '' : ' · gizli'}`;
    nm.append(b, sm);
    const eye = el('button', 'ib' + (L.visible ? '' : ' off'), icon(L.visible ? 'eye' : 'eyeoff'));
    eye.title = L.visible ? 'Gizle' : 'Göster';
    eye.onclick = e => { e.stopPropagation(); L.visible = !L.visible; renderLayers(); redrawThumbs(); buildLayerList(); scheduleSave(); };
    const ed = el('button', 'ib', icon('edit'));
    ed.title = 'Yeniden adlandır';
    ed.onclick = async e => {
      e.stopPropagation();
      const n = await askText('Katmanı yeniden adlandır', L.name);
      if (n) { L.name = n; renderLayers(); buildLayerList(); scheduleSave(); }
    };
    row.append(c, nm, eye, ed);
    row.onclick = () => { if (!active) selectLayer(L.id); };
    list.append(row);
  });
  const L = layer(), i = layerIdx(sc);
  $('#layerOp').value = Math.round(L.opacity * 100);
  $('#layerOpLbl').textContent = Math.round(L.opacity * 100) + '%';
  $('#btnLayerUp').disabled = i === sc.layers.length - 1;
  $('#btnLayerDown').disabled = i === 0;
  $('#btnLayerMerge').disabled = i === 0;
  $('#btnLayerDel').disabled = sc.layers.length === 1;
}
function afterLayerChange() { loadEdit(); renderOnion(); updateUndoBtns(); buildLayerList(); scheduleSave(); }
function selectLayer(id) {
  serial(async () => { if (S.playing) stopPlay(); await commitEdit(); scene().activeLayer = id; afterLayerChange(); });
}
function addLayer() {
  const sc = scene();
  if (sc.layers.length >= 12) return toast('En fazla 12 katman');
  serial(async () => {
    if (S.playing) stopPlay();
    await commitEdit();
    let n = sc.layers.length + 1;
    while (sc.layers.some(L => L.name === `Katman ${n}`)) n++;
    const L = newLayer(`Katman ${n}`);
    sc.layers.splice(layerIdx(sc) + 1, 0, L);
    sc.activeLayer = L.id;
    afterLayerChange();
    toast(`${L.name} eklendi`, 1200);
  });
}
async function deleteLayer() {
  const sc = scene();
  if (sc.layers.length === 1) return toast('En az bir katman olmalı');
  const L = layer();
  if (!await confirmBox(`"${L.name}" katmanı tüm karelerden silinsin mi?`, 'Sil')) return;
  serial(async () => {
    if (S.playing) stopPlay();
    S.editDirty = false;
    const i = layerIdx(sc);
    sc.frames.forEach(fid => dropCel(celKey(fid, L.id)));
    sc.layers.splice(i, 1);
    sc.activeLayer = sc.layers[Math.max(0, i - 1)].id;
    redrawThumbs(); afterLayerChange();
  });
}
function moveLayer(dir) {
  serial(async () => {
    const sc = scene(), i = layerIdx(sc), j = i + dir;
    if (j < 0 || j >= sc.layers.length) return;
    await commitEdit();
    [sc.layers[i], sc.layers[j]] = [sc.layers[j], sc.layers[i]];
    redrawThumbs(); afterLayerChange();
  });
}
async function mergeDown() {
  const sc = scene(), i = layerIdx(sc);
  if (i === 0) return;
  const up = sc.layers[i], lo = sc.layers[i - 1];
  if (!await confirmBox(`"${up.name}", "${lo.name}" ile tüm karelerde birleştirilsin mi?`, 'Birleştir')) return;
  serial(async () => {
    if (S.playing) stopPlay();
    await commitEdit();
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    for (const fid of sc.frames) {
      const ku = celKey(fid, up.id), kl = celKey(fid, lo.id);
      const cu = S.cels.get(ku), cl = S.cels.get(kl);
      if (cu && cu.bitmap && up.visible) {
        x.clearRect(0, 0, W, H);
        if (cl && cl.bitmap) { x.globalAlpha = lo.opacity; x.drawImage(cl.bitmap, 0, 0); }
        x.globalAlpha = up.opacity; x.drawImage(cu.bitmap, 0, 0); x.globalAlpha = 1;
        setCel(kl, await createImageBitmap(c));
      } else if (cl && cl.bitmap && lo.opacity < 1) {
        x.clearRect(0, 0, W, H); x.globalAlpha = lo.opacity; x.drawImage(cl.bitmap, 0, 0); x.globalAlpha = 1;
        setCel(kl, await createImageBitmap(c));
      }
      dropCel(ku);
      hist.u.delete(kl); hist.r.delete(kl); hist.order = hist.order.filter(k => k !== kl);
    }
    lo.opacity = 1; lo.visible = true;
    sc.layers.splice(i, 1);
    sc.activeLayer = lo.id;
    redrawThumbs(); afterLayerChange();
    toast('Katmanlar birleştirildi');
  });
}
function setupLayerUI() {
  $('#btnAddLayer').onclick = addLayer;
  $('#btnLayerDel').onclick = deleteLayer;
  $('#btnLayerUp').onclick = () => moveLayer(1);
  $('#btnLayerDown').onclick = () => moveLayer(-1);
  $('#btnLayerMerge').onclick = mergeDown;
  $('#layerOp').oninput = e => {
    layer().opacity = +e.target.value / 100;
    $('#layerOpLbl').textContent = e.target.value + '%';
    renderLayers();
  };
  $('#layerOp').onchange = () => { redrawThumbs(); buildLayerList(); scheduleSave(); };
}

const shapeName = () => ({ line: 'Çizgi', rect: 'Dikdörtgen', ellipse: 'Elips', poly: 'Çokgen' })[prefs.shape];
function updateShapeUI() {
  setSeg($('#shapeSeg'), prefs.shape);
  const ln = prefs.shape === 'line', pl = prefs.shape === 'poly';
  $('#shapeFill').checked = prefs.shapeFill; $('#shapeFillRow').hidden = ln;
  $('#shapeKeep').checked = prefs.shapeKeep; $('#shapeKeepRow').hidden = ln || pl;
  $('#shapeCenter').checked = prefs.shapeCenter; $('#shapeCenterRow').hidden = pl;
  $('#shapeSnap').checked = prefs.shapeSnap; $('#shapeSnapRow').hidden = !(ln || pl);
  $('#shapeHint').textContent = pl
    ? 'Köşelere tek tek dokun (sürükleyerek köşeyi kaydırabilirsin). Bitirmek için ilk noktaya dokun, son noktaya çift dokun ya da Enter. Geri al = son köşeyi sil, Esc = iptal.'
    : 'Sürükleyerek çiz. Kalınlık soldaki kaydırıcıdan, renk renk düğmesinden. Klavyede Shift = kare/daire/açı, Alt = merkezden.';
  $('#btnShape').innerHTML = icon(prefs.shape);
}
function setupShapeUI() {
  const btn = $('#btnShape');
  btn.dataset.pop = '1';
  btn.onclick = () => {
    if (prefs.tool === 'shape') openPopover($('#popShape'), btn, 'right');
    else setTool('shape');
  };
  $('#shapeSeg').addEventListener('change', e => { polyFinish(); prefs.shape = getSeg(e.currentTarget); savePrefs(); updateShapeUI(); });
  for (const [id, key] of [['#shapeFill', 'shapeFill'], ['#shapeKeep', 'shapeKeep'], ['#shapeCenter', 'shapeCenter'], ['#shapeSnap', 'shapeSnap']])
    $(id).onchange = e => { prefs[key] = e.target.checked; savePrefs(); };
}

function setupPicker() {
  const fromHsv = commit => pickerSet(rgbHex(...hsvToRgb(cp.h, cp.s, cp.v)), commit, true);
  dragArea($('#cpSV'), (u, v) => { cp.s = u; cp.v = 1 - v; fromHsv(false); }, () => fromHsv(true));
  dragArea($('#cpHue'), u => { cp.h = u * 359.9; fromHsv(false); }, () => fromHsv(true));
  const rgbNow = () => rgbHex(+$('#rR').value, +$('#rG').value, +$('#rB').value);
  for (const k of ['R', 'G', 'B']) {
    $('#r' + k).oninput = () => pickerSet(rgbNow(), false);
    $('#r' + k).onchange = () => pickerSet(rgbNow(), true);
    $('#n' + k).onchange = e => { $('#r' + k).value = clamp(+e.target.value || 0, 0, 255); pickerSet(rgbNow(), true); };
  }
  const hx = $('#hexInput');
  const readHex = () => {
    let v = hx.value.trim().replace(/^#/, '');
    if (/^[0-9a-f]{3}$/i.test(v)) v = v.split('').map(c => c + c).join('');
    return /^[0-9a-f]{6}$/i.test(v) ? '#' + v.toLowerCase() : null;
  };
  hx.oninput = () => { const v = readHex(); if (v) pickerSet(v, false); };
  hx.onchange = () => { const v = readHex(); if (v) pickerSet(v, true); hx.value = prefs.color.toUpperCase(); };
  hx.onkeydown = e => { if (e.key === 'Enter') hx.blur(); };
  $('#cpOld').onclick = () => pickerSet(cp.old, true);
  $('#btnEyedrop').onclick = () => { closePopovers(); setTool('picker'); };
}

function buildPalette() {
  const pal = $('#palette');
  pal.innerHTML = '';
  PALETTE.forEach(c => {
    const b = el('button'); b.style.background = c; b.dataset.c = c;
    b.onclick = () => setColor(c);
    pal.append(b);
  });
}
function buildRecent() {
  const r = $('#recent');
  r.innerHTML = '';
  prefs.recent.forEach(c => {
    const b = el('button'); b.style.background = c; b.dataset.c = c;
    b.onclick = () => setColor(c);
    r.append(b);
  });
}
function updatePenBtn() {
  const b = $('#btnPenOnly');
  b.classList.toggle('on-soft', prefs.pencilOnly);
  b.title = prefs.pencilOnly ? 'Sadece Apple Pencil çizer (parmak: yakınlaştır)' : 'Parmakla da çizilebilir';
}
function updateOnionUI() {
  $('#onionChk').checked = prefs.onion;
  $('#onionNextChk').checked = prefs.onionNext;
  setSeg($('#onionPrev'), prefs.onionPrev);
  $('#onionOp').value = Math.round(prefs.onionOp * 100);
  $('#onionOpLbl').textContent = Math.round(prefs.onionOp * 100) + '%';
}

// ============================================================
//  Bağlantılar
// ============================================================
function bindUI() {
  $('#btnNew').onclick = newProjectDialog;
  $('#btnHome').onclick = closeProject;
  $('#projName').onclick = async () => {
    const n = await askText('Projeyi yeniden adlandır', S.project.name);
    if (n) { S.project.name = n; $('#projName').textContent = n; scheduleSave(); }
  };
  $('#btnUndo').onclick = undo;
  $('#btnRedo').onclick = redo;
  $('#btnPlay').onclick = togglePlay;
  $('#btnPhoto').onclick = () => { if (S.playing) stopPlay(); $('#photoInput').click(); };
  $('#photoInput').onchange = e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) importPhotos(f); };
  $('#btnExport').onclick = exportDialog;
  $('#btnAddFrame').onclick = addFrame;
  $('#btnDupFrame').onclick = dupFrame;
  $('#btnDelFrame').onclick = delFrame;
  $('#btnMoveL').onclick = () => moveFrame(-1);
  $('#btnMoveR').onclick = () => moveFrame(1);
  $('#btnFit').onclick = resetView;
  $('#btnClear').onclick = clearFrame;
  $('#btnPenOnly').onclick = () => {
    prefs.pencilOnly = !prefs.pencilOnly; savePrefs(); updatePenBtn();
    toast(prefs.pencilOnly ? 'Sadece Apple Pencil çizer · parmaklar yakınlaştırır' : 'Parmakla da çizebilirsin');
  };
  $$('.tool[data-tool]').forEach(b => b.onclick = () => setTool(b.dataset.tool));

  // popover açıcılar
  for (const [btn, pop, side] of [['#btnSize', '#popSize', 'right'], ['#btnColor', '#popColor', 'right'], ['#btnOnion', '#popOnion', 'down'], ['#btnScenes', '#popScenes', 'down'], ['#btnLayers', '#popLayers', 'down']]) {
    const b = $(btn); b.dataset.pop = '1';
    b.onclick = () => {
      if (pop === '#popScenes') buildSceneList();
      if (pop === '#popLayers') buildLayerList();
      if (pop === '#popColor') { cp.old = prefs.color; updatePicker(); }
      openPopover($(pop), b, side);
    };
  }
  // hologram butonu: kısa dokunuş aç/kapa, uzun bas → ayarlar. Masaüstünde tıklama ayarları açar ve kapatma da oradan.
  const onionBtn = $('#btnOnion');
  let lp = null, lpFired = false;
  onionBtn.onclick = null;
  onionBtn.addEventListener('pointerdown', () => { lpFired = false; lp = setTimeout(() => { lpFired = true; openPopover($('#popOnion'), onionBtn, 'down'); }, 450); });
  onionBtn.addEventListener('pointerup', () => clearTimeout(lp));
  onionBtn.addEventListener('pointerleave', () => clearTimeout(lp));
  onionBtn.addEventListener('click', () => {
    if (lpFired) return;
    if ($('#popOnion').classList.contains('open')) return closePopovers();
    prefs.onion = !prefs.onion; savePrefs(); updateOnionUI(); renderOnion();
    toast(prefs.onion ? 'Hologram açık (ayarlar için basılı tut)' : 'Hologram kapalı', 1500);
  });
  onionBtn.addEventListener('contextmenu', e => { e.preventDefault(); openPopover($('#popOnion'), onionBtn, 'down'); });

  $('#sizeRange').oninput = e => { prefs.size = +e.target.value; savePrefs(); updateToolUI(); };
  $('#opRange').oninput = e => { prefs.opacity = +e.target.value / 100; savePrefs(); updateToolUI(); };
  $('#pressChk').onchange = e => { prefs.pressure = e.target.checked; savePrefs(); };
  $('#fillAll').onchange = e => { prefs.fillAll = e.target.checked; savePrefs(); };
  $('#fillTol').oninput = e => { prefs.fillTol = +e.target.value; savePrefs(); updateToolUI(); };
  $('#keepChk').onchange = e => { prefs.smudgeKeep = e.target.checked; savePrefs(); };
  $('#softRange').oninput = e => { prefs.smudgeSoft = +e.target.value / 100; savePrefs(); updateToolUI(); };
  $('#smRange').oninput = e => { prefs.smudge = +e.target.value / 100; savePrefs(); updateToolUI(); };
  setupPicker();
  setupShapeUI();
  setupLayerUI();
  $('#stabRange').oninput = e => { prefs.stab = +e.target.value / 100; savePrefs(); updateToolUI(); };

  setupSegs(document);
  $('#onionChk').onchange = e => { prefs.onion = e.target.checked; savePrefs(); renderOnion(); };
  $('#onionNextChk').onchange = e => { prefs.onionNext = e.target.checked; savePrefs(); renderOnion(); };
  $('#onionPrev').addEventListener('change', e => { prefs.onionPrev = +getSeg(e.currentTarget); savePrefs(); renderOnion(); });
  $('#onionOp').oninput = e => { prefs.onionOp = +e.target.value / 100; savePrefs(); updateOnionUI(); renderOnion(); };

  $('#btnAddScene').onclick = addScene;

  const fs = $('#fpsSel');
  fs.innerHTML = FPS_LIST.map(f => `<option>${f}</option>`).join('');
  fs.onchange = () => { S.project.fps = +fs.value; scheduleSave(); };
}

let spaceDown = false, shiftDown = false, altDown = false;
const trackMods = e => { shiftDown = e.shiftKey; altDown = e.altKey; if (stroke && stroke.tool === 'shape') renderShape(stroke); };
// (çokgende Shift bir sonraki köşeyi 15°'ye yaslar)
document.addEventListener('keydown', trackMods, true);
document.addEventListener('keyup', trackMods, true);
window.addEventListener('blur', () => { shiftDown = altDown = false; });
document.addEventListener('keydown', e => {
  if (!S.project || $('#modalRoot').children.length || e.target.matches('input, select, textarea')) return;
  const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
  if (mod && k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
  else if (mod && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
  else if (mod) return;
  else if (k === 'b') setTool('brush');
  else if (k === 'e') setTool('eraser');
  else if (k === 'm') setTool('smudge');
  else if (k === 'g' || k === 'f') setTool('fill');
  else if (k === 'i') setTool('picker');
  else if (k === 'l') { buildLayerList(); openPopover($('#popLayers'), $('#btnLayers'), 'down'); }
  else if (k === 'u') { if (prefs.tool === 'shape') { polyFinish(); const o = ['line', 'rect', 'ellipse', 'poly']; prefs.shape = o[(o.indexOf(prefs.shape) + 1) % 4]; savePrefs(); updateShapeUI(); toast(shapeName(), 900); } else setTool('shape'); }
  else if (poly && k === 'enter') { e.preventDefault(); polyFinish(); }
  else if (poly && k === 'escape') polyCancel();
  else if (poly && k === 'backspace') { e.preventDefault(); polyBack(); }
  else if (k === 'n') addFrame();
  else if (k === 'd') dupFrame();
  else if (k === 'o') $('#btnOnion').click();
  else if (k === 'arrowleft' || k === ',') gotoFrame(S.frameIdx - 1);
  else if (k === 'arrowright' || k === '.') gotoFrame(S.frameIdx + 1);
  else if (k === '[') { prefs.size = clamp(prefs.size - 2, 1, 150); updateToolUI(); savePrefs(); }
  else if (k === ']') { prefs.size = clamp(prefs.size + 2, 1, 150); updateToolUI(); savePrefs(); }
  else if (k === ' ') { e.preventDefault(); if (e.repeat) spaceDown = true; else { spaceDown = true; spaceTap = true; } }
  else if (k === '0') resetView();
});
let spaceTap = false;
document.addEventListener('keyup', e => {
  if (e.key === ' ') {
    spaceDown = false;
    if (spaceTap && !pan && S.project && !$('#modalRoot').children.length) togglePlay();
    spaceTap = false;
  }
});
viewport.addEventListener('pointerdown', () => { spaceTap = false; }, true);

// ============================================================
//  Başlat
// ============================================================
async function init() {
  fillIcons();
  buildPalette(); buildRecent(); setupSizeSlider();
  bindUI(); setupInstall();
  updateToolUI(); updatePenBtn(); updateOnionUI();
  try {
    await dbOpen();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    await renderMenu();
  } catch (e) {
    console.error(e);
    toast('Depolama açılamadı: ' + e.message, 5000);
  }
  if ('serviceWorker' in navigator && location.protocol !== 'file:' && window.isSecureContext) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}
init();

})();
