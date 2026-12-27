(() => {
'use strict';
const B = window.SITE_BASE || '';
const A = B + 'assets/img/';
// Each language has its own folder (/pt/, /es/ ...); the root is always English. The browser language is never used.
const LANGS = ['en', 'pt', 'es', 'zh', 'de', 'fr', 'ja', 'hi'];
const lang = LANGS.includes(window.FIXED_LANG) ? window.FIXED_LANG : 'en';
const t = (k, vars) => { let s = (I18N[lang] && I18N[lang][k]) ?? I18N.en[k] ?? k; if (vars) for (const [a, b] of Object.entries(vars)) s = s.replace('{' + a + '}', b); return s; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const codeify = s => esc(s).replace(/(config\/explorers_belt-server\.properties|explorers_belt:(?:tools|throwables|compasses))/g, '<code>$1</code>');
const $ = id => document.getElementById(id);

const BELTS = [
  {id: 'explorers_belt', name: "Explorer's Belt", slots: 3, cls: 'tier-alchemist'},
  {id: 'advanced_explorers_belt', name: "Advanced Explorer's Belt", slots: 4, cls: 'tier-master'},
  {id: 'master_explorers_belt', name: "Master Explorer's Belt", slots: 5, cls: 'tier-grandmaster'}];
const RECIPES = [
  ["Explorer's Belt", ['CLC', 'CFC', ' C '], {C: 'leather', L: 'string', F: 'iron_ingot'}, 'explorers_belt'],
  ["Advanced Explorer's Belt", ['KCK', 'CUC', 'KVK'], {K: 'copper_ingot', C: 'leather', V: 'green_dye', U: 'explorers_belt'}, 'advanced_explorers_belt'],
  ["Master Explorer's Belt", ['ODO', 'NAN', 'OCO'], {O: 'gold_ingot', D: 'diamond', N: 'netherite_scrap', A: 'advanced_explorers_belt', C: 'leather'}, 'master_explorers_belt']];

function rows(id, heads, data){
  $(id).innerHTML = `<thead><tr>${heads.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>` +
    data.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(heads[i])}">${c}</td>`).join('')}</tr>`).join('') + '</tbody>';
}
function renderTexts(){
  document.documentElement.lang = I18N[lang]._html;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = codeify(t(el.dataset.i18n)); });
  $('beltGrid').innerHTML = BELTS.map(b => `<div class="gui belt"><h3><img src="${A}${b.id}.png" alt="">${b.name}</h3>
    <div class="note">${esc(t('slots_n', {n: b.slots}))}</div><img class="scr" src="${A}gui_${b.id}.png" alt="" loading="lazy" width="352" height="316"></div>`).join('');
  const nm = k => k.replace(/_/g, ' ');
  $('recipeGrid').innerHTML = RECIPES.map(([title, pat, key, out]) => `<div class="gui recipe"><h3>${title}</h3>
    <div class="craft"><div class="grid9">${pat.join('').split('').map(ch => `<div class="cell">${ch.trim() ? `<img src="${A}${key[ch]}.png" alt="${nm(key[ch])}" title="${nm(key[ch])}">` : ''}</div>`).join('')}</div>
    <div class="arrow">→</div><div class="out"><img src="${A}${out}.png" alt="${title}"></div></div>
    <p class="note">${Object.entries(key).map(([k, v]) => `<b>${k}</b> ${nm(v)}`).join(' · ')}</p></div>`).join('');
  const kb = k => `<kbd>${k}</kbd>`;
  rows('keysT', [t('th_action'), t('th_key')], [
    [esc(t('k_slots')), ['Z','X','C','V','B'].map(kb).join(' ')], [esc(t('k_wheel')), kb('R')], [esc(t('k_open')), kb('U')],
    [esc(t('k_with')), esc(t('k_with_v')) + ' ' + ['H','J','K','N','M'].map(kb).join(' ')]]);
  rows('versT', [t('th_mc'), t('th_loader'), t('th_also')], [
    ['1.20.1', 'Forge', 'Curios API'], ['1.20.1, 1.21.1', 'Fabric', 'Fabric API, Trinkets'],
    ['1.21.1, 1.21.4, 1.21.5, 1.21.10, 1.21.11, 26.1 - 26.4', 'NeoForge', 'Curios API'], ['1.21.2, 1.21.3, 1.21.6 - 1.21.9', 'NeoForge', esc(t('dep_none'))],
    ['1.21.2 - 1.21.10', 'Fabric', 'Fabric API'], ['1.21.11, 26.1 - 26.4', 'Fabric', 'Fabric API, Trinkets Updated'],
    ['1.21.3 - 1.21.11, 26.1 - 26.4', 'Forge', esc(t('dep_none'))]]);
  $('demoKeys').innerHTML = DEMO_SLOTS.map((s, i) => `<button type="button" data-i="${i}"><span>${'ZXCVB'[i]}</span><img src="${A}${s.item}.png" alt="${nm(s.item)}"></button>`).join('');
  $('demoKeys').querySelectorAll('button').forEach(b => b.onclick = () => press(+b.dataset.i, 'tap'));
}
function links(){
  document.querySelectorAll('.cf-link').forEach(a => { a.href = SITE.curseforge; if (!SITE.approved) a.hidden = true; });
  document.querySelectorAll('.soon-note').forEach(p => p.hidden = !!SITE.approved);
  document.querySelectorAll('.patreon-link').forEach(a => a.href = SITE.patreon);
  document.querySelector('footer .ver').textContent = "Explorer's Belt v" + SITE.version;
  const sel = $('langSel');
  sel.innerHTML = LANGS.map(l => `<option value="${l}">${I18N[l]._name}</option>`).join('');
  sel.value = lang;
  sel.onchange = () => { location.href = B + (sel.value === 'en' ? '' : sel.value + '/') + location.hash; };
}
function spy(){
  const navLinks = [...document.querySelectorAll('.menu a')];
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id)); }), {rootMargin: '-45% 0px -50% 0px'});
  document.querySelectorAll('main section[id]').forEach(s => io.observe(s));
  const rv = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting){ en.target.classList.add('in'); rv.unobserve(en.target); } }), {threshold: 0.15});
  document.querySelectorAll('.reveal').forEach(el => rv.observe(el));
}

// ------------------------------------------------------------ demo: a small model of the game screen
const DEMO_SLOTS = [
  {item: 'shears', kind: 'tool', count: 1}, {item: 'ender_pearl', kind: 'throw', count: 16}, {item: 'fire_charge', kind: 'fire', count: 16},
  {item: 'spyglass', kind: 'zoom', count: 1}, {item: 'compass_16', kind: 'compass', count: 1}];
const IMG = {};
const need = ['v_hotbar', 'v_hotbar_selection', 'v_hotbar_offhand_left', 'v_ascii', 'diamond_sword', 'iron_pickaxe', 'bread', 'shears', 'ender_pearl', 'fire_charge', 'spyglass', 'compass_16'];
const st = {belt: DEMO_SLOTS.map(s => ({...s})), hotbar: ['diamond_sword', 'iron_pickaxe', 'bread'], swapped: false, cd: [0, 0, 0, 0, 0], zoom: false, zoomHold: false, compass: false, shots: [], visible: false};
function press(i, how){
  const s = st.belt[i], spec = DEMO_SLOTS[i] || {};
  if (spec.kind === 'tool'){
    if (st.swapped){ st.hotbar[0] = s.item; s.item = 'shears'; st.swapped = false; }
    else { s.item = st.hotbar[0]; st.hotbar[0] = 'shears'; st.swapped = true; }
  } else if (spec.kind === 'throw' || spec.kind === 'fire'){
    if (st.cd[i] > 0 || s.count <= 0) return;
    s.count--; st.cd[i] = 1; st.shots.push({kind: spec.kind, t: 0});
  } else if (spec.kind === 'zoom'){
    if (how === 'down') st.zoomHold = true; else if (how === 'up') st.zoomHold = false; else st.zoom = !st.zoom;
  } else if (spec.kind === 'compass') st.compass = !st.compass;
  document.querySelectorAll('#demoKeys button').forEach((b, k) => b.setAttribute('aria-pressed', (k === 3 && (st.zoom || st.zoomHold)) || (k === 4 && st.compass) || (k === 0 && st.swapped)));
}
const glyphW = [];
function font(){
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(IMG.v_ascii, 0, 0);
  const d = x.getImageData(0, 0, 128, 128).data;
  for (let ch = 0; ch < 256; ch++){ const gx = (ch % 16) * 8, gy = Math.floor(ch / 16) * 8; let w = 0;
    for (let px = 0; px < 8; px++) for (let py = 0; py < 8; py++) if (d[((gy + py) * 128 + gx + px) * 4 + 3]) w = Math.max(w, px + 1);
    glyphW[ch] = ch === 32 ? 3 : w; }
}
const tint = {};
function fontIn(col){ if (tint[col]) return tint[col]; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.drawImage(IMG.v_ascii, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, 128, 128); return tint[col] = c; }
const tw = s => [...s].reduce((a, ch) => a + glyphW[ch.charCodeAt(0)] + 1, 0) - 1;
function txt(x, s, px, py, col = '#ffffff'){
  const draw = (xx, yy, c) => { const f = fontIn(c); for (const ch of s){ const n = ch.charCodeAt(0); x.drawImage(f, (n % 16) * 8, Math.floor(n / 16) * 8, 8, 8, xx, yy, 8, 8); xx += glyphW[n] + 1; } };
  draw(px + 1, py + 1, '#3f3f3f'); draw(px, py, col);
}
function draw(){
  const c = $('demoCanvas'), x = c.getContext('2d'), W = 480, H = 200; x.imageSmoothingEnabled = false;
  x.setTransform(c.width / W, 0, 0, c.height / H, 0, 0);
  const z = st.zoom || st.zoomHold;
  // world
  x.save();
  if (z){ x.translate(W / 2, H * 0.45); x.scale(2.4, 2.4); x.translate(-W / 2, -H * 0.45); }
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#78a7e6'); g.addColorStop(.55, '#b9d6f5'); g.addColorStop(.551, '#6aa24a'); g.addColorStop(1, '#4f8a36');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#3f6e2c'; for (let i = 0; i < 9; i++){ const tx = 30 + i * 55, ty = H * .55; x.fillRect(tx, ty - 26, 18, 18); x.fillStyle = '#6b4a2e'; x.fillRect(tx + 7, ty - 8, 4, 8); x.fillStyle = '#3f6e2c'; }
  x.fillStyle = '#c9c2b0'; x.fillRect(W / 2 - 4, H * .45 - 6, 8, 12); x.fillStyle = '#8a7d63'; x.fillRect(W / 2 - 4, H * .45 + 2, 8, 4);
  for (const s of st.shots){ const p = s.t, sx = W - 90 - p * 150, sy = H - 70 - Math.sin(p * Math.PI) * 50 - p * 30;
    if (s.kind === 'fire'){ x.fillStyle = '#ffb22e'; x.fillRect(sx - 4, sy - 4, 8, 8); x.fillStyle = '#ff5a1a'; x.fillRect(sx - 2, sy - 2, 4, 4); }
    else { x.fillStyle = '#1e5e52'; x.fillRect(sx - 3, sy - 3, 6, 6); x.fillStyle = '#5fd0b2'; x.fillRect(sx - 1, sy - 2, 2, 2); } }
  x.restore();
  if (z){ // spyglass vignette
    x.fillStyle = '#000'; x.beginPath(); x.rect(0, 0, W, H); x.arc(W / 2, H / 2 - 6, 78, 0, Math.PI * 2, true); x.fill('evenodd');
    return;
  }
  // held item, first person
  const held = st.hotbar[0];
  x.save(); x.translate(W - 70, H - 20); x.rotate(-0.5); x.drawImage(IMG[held], -40, -70, 64, 64); x.restore();
  // hotbar
  const cx = W / 2, hy = H - 22;
  x.drawImage(IMG.v_hotbar, cx - 91, hy);
  st.hotbar.forEach((it, i) => x.drawImage(IMG[it], cx - 91 + 3 + i * 20, hy + 3));
  txt(x, '12', cx - 91 + 3 + 2 * 20 + 17 - tw('12'), hy + 12);
  x.drawImage(IMG.v_hotbar_selection, cx - 92, hy - 1);
  x.drawImage(IMG.v_hotbar_offhand_left, cx - 91 - 29, H - 23);
  if (st.compass){ x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(cx - 91 - 52, H - 22, 20, 20); x.drawImage(IMG.compass_16, cx - 91 - 50, H - 20); }
  // belt HUD above the right end of the hotbar
  const n = st.belt.length, bw = n * 20 + 2, bx = cx + 91 - bw, by = hy - 27;
  x.drawImage(IMG.v_hotbar, 0, 0, 21, 22, bx, by, 21, 22);
  for (let k = 1; k < n; k++) x.drawImage(IMG.v_hotbar, 21, 0, 20, 22, bx + 1 + k * 20, by, 20, 22);
  x.drawImage(IMG.v_hotbar, 181, 0, 1, 22, bx + 1 + n * 20, by, 1, 22);
  st.belt.forEach((s, k) => {
    const ix = bx + 3 + k * 20, iy = by + 3;
    if (s.count > 0){ x.drawImage(IMG[s.item], ix, iy); if (s.count > 1) txt(x, String(s.count), ix + 17 - tw(String(s.count)), iy + 9); }
    if (st.cd[k] > 0){ const h = Math.ceil(16 * st.cd[k]); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(ix, iy + 16 - h, 16, h); }
    const key = 'ZXCVB'[k]; txt(x, key, ix + 8 - Math.floor(tw(key) / 2), by - 10, '#aaaaaa');
  });
}
let last = performance.now();
function loop(now){
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  st.cd = st.cd.map(v => Math.max(0, v - dt));
  st.shots.forEach(s => s.t += dt * 1.6); st.shots = st.shots.filter(s => s.t < 1);
  if (st.visible) draw();
  requestAnimationFrame(loop);
}
addEventListener('keydown', e => {
  if (!st.visible || e.repeat || /input|select|textarea/i.test(document.activeElement.tagName)) return;
  const i = 'zxcvb'.indexOf(e.key.toLowerCase()); if (i < 0) return;
  e.preventDefault(); press(i, i === 3 ? 'down' : 'key');
});
addEventListener('keyup', e => { if (e.key.toLowerCase() === 'v') press(3, 'up'); });
$('refill').onclick = () => { st.belt = DEMO_SLOTS.map(s => ({...s})); st.hotbar[0] = 'diamond_sword'; st.swapped = false; press(-1); };
new IntersectionObserver(es => es.forEach(en => st.visible = en.isIntersecting)).observe($('demoCanvas'));

links(); renderTexts(); spy();
Promise.all(need.map(n => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => r(); i.src = A + n + '.png'; IMG[n] = i; }))).then(() => { font(); requestAnimationFrame(loop); });
})();
