'use strict';
/* 6.0.9 (návrh): panel jasu – tah prstem dolů z horní lišty Dash 407, stejné rozměry a chování jako BrightnessView.kt v rádiu.
   Sandbox jas telefonu měnit neumí, proto jen ztmaví náhled rádia. */
(() => {
  const PULL = 36, IDLE = 6000;
  let timer = 0, pull = null, swallow = false;
  const jas = () => S.prefs.jas == null ? 100 : S.prefs.jas;
  const bar = () => { const b = document.getElementById('topbar'); return b && b.classList.contains('v41bar') ? b : null; };
  const zoom = () => $radio().getBoundingClientRect().width / SCREEN_W || 1;
  const sun = k => `<svg viewBox="-24 -24 48 48" style="width:${48 * k}px;height:${48 * k}px"><circle r="9" fill="#F3D46B"/><g stroke="#F3D46B" stroke-width="3.6" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M15 0H21" transform="rotate(${a})"/>`).join('')}</g></svg>`;

  function dim() {
    let v = document.getElementById('jasDim');
    if (!v) { v = document.createElement('div'); v.id = 'jasDim'; $radio().appendChild(v); }
    v.style.opacity = (0.75 * (1 - jas() / 100)).toFixed(3);
  }
  function set(p) {
    S.prefs.jas = Math.max(0, Math.min(100, Math.round(p)));
    dim(); draw();
  }
  function draw() {
    const el = document.getElementById('jas'); if (!el) return;
    el.querySelector('b').textContent = jas() + ' %';
    el.querySelector('.tr').style.setProperty('--p', jas() + '%');
  }
  const rest = () => { clearTimeout(timer); timer = setTimeout(close, IDLE); };
  function close() { clearTimeout(timer); const el = document.getElementById('jas'); if (el) el.remove(); }
  function open() {
    close();
    const el = document.createElement('div'); el.id = 'jas';
    el.style.top = (TOP_BAR + (document.getElementById('callbar') ? 124 : 0)) + 'px';
    el.innerHTML = `<button aria-label="Ubrat jas"><i>${sun(.68)}</i></button><div class="tr"><span>Jas obrazovky</span><b></b><div class="ln"><div class="fl"></div><div class="kn"></div></div></div><button aria-label="Přidat jas"><i>${sun(1)}</i></button>`;
    $radio().appendChild(el);
    const [minus, plus] = el.querySelectorAll('button'), tr = el.querySelector('.tr');
    minus.onclick = () => { set(jas() - 5); save(); rest(); };
    plus.onclick = () => { set(jas() + 5); save(); rest(); };
    const at = e => { const r = tr.querySelector('.ln').getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
    let d = null;
    el.addEventListener('pointerdown', e => { d = { x: e.clientX, y: e.clientY, tr: tr.contains(e.target), drag: false }; clearTimeout(timer); });
    el.addEventListener('pointermove', e => {
      if (!d) return;
      const z = zoom(), dx = (e.clientX - d.x) / z, dy = (e.clientY - d.y) / z;
      if (!d.drag && dy < -40 && -dy > Math.abs(dx)) { d = null; close(); return; }
      if (d.tr && !d.drag && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) { d.drag = true; el.setPointerCapture(e.pointerId); }
      if (d.drag) at(e);
    });
    el.addEventListener('pointerup', e => { if (d && d.tr) at(e); d = null; save(); rest(); });
    el.addEventListener('pointercancel', () => { d = null; rest(); });
    draw(); rest();
  }

  // Tah dolů odkudkoli z lišty (i přes tlačítko) otevře panel, tlačítko se pak nespustí. Klepnutí mimo panel ho zavře.
  document.addEventListener('pointerdown', e => {
    swallow = false; pull = null;
    const el = document.getElementById('jas');
    if (el && !el.contains(e.target)) close();
    const b = bar();
    if (b && b.contains(e.target)) pull = { x: e.clientX, y: e.clientY };
  }, true);
  document.addEventListener('pointermove', e => {
    if (!pull) return;
    const z = zoom(), dy = (e.clientY - pull.y) / z;
    if (dy > PULL && dy > Math.abs(e.clientX - pull.x) / z) { pull = null; swallow = true; open(); }
  }, true);
  document.addEventListener('pointerup', () => { pull = null; }, true);
  document.addEventListener('click', e => { if (swallow) { swallow = false; e.stopPropagation(); e.preventDefault(); } }, true);

  const _render = render;
  render = function () { _render.apply(this, arguments); dim(); };
})();
