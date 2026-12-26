'use strict';
/* 6.0.4 (návrh): okno probíhajícího hovoru pod horní lištou – stejné rozměry a barvy jako CallBarView.kt v rádiu.
   V Sandboxu je to jen ukázka: nikam se nevolá, hovor se „spojí“ po 3 s. */
const Call = {
  info: null, timers: [],
  start(phase, name, number) {
    this.stop();
    this.info = { phase, name, number, at: 0 };
    if (phase === 'DIALING') this.timers.push(setTimeout(() => this.connect(), 3000));
    this.draw();
  },
  connect() { if (this.info) { this.info.phase = 'ACTIVE'; this.info.at = Date.now(); this.timers.push(setInterval(() => this.draw(), 1000)); this.draw(); } },
  stop() { this.timers.forEach(t => { clearTimeout(t); clearInterval(t); }); this.timers = []; this.info = null; this.draw(); },
  duration(ms) { const s = Math.max(0, Math.floor(ms / 1000)), z = n => String(n).padStart(2, '0'); return s >= 3600 ? `${Math.floor(s / 3600)}:${z(Math.floor(s / 60) % 60)}:${z(s % 60)}` : `${Math.floor(s / 60)}:${z(s % 60)}`; },
  draw() {
    let el = document.getElementById('callbar');
    const c = this.info;
    if (!c) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'callbar'; $radio().appendChild(el); }
    el.style.top = (topShown() ? TOP_BAR : 0) + 'px';
    const ring = c.phase === 'RINGING', letter = (c.name || '').match(/\p{L}/u);
    const status = ring ? 'Příchozí hovor' : c.phase === 'DIALING' ? 'Vytáčím…' : 'Hovor ' + this.duration(Date.now() - c.at);
    const ic = n => `<span class="mi">${n}</span>`;
    const html = `<div class="who${ring ? ' ring' : ''}"><i>${letter ? esc(letter[0].toUpperCase()) : ic('call')}</i></div>` +
      `<div class="txt"><b>${esc(c.name || c.number || 'Neznámé číslo')}</b><span class="st"></span></div>` +
      `<button class="x" data-act="call:end" aria-label="Schovat okno">${ic('close')}</button>` +
      (ring ? `<button class="ans" data-act="call:answer" aria-label="Přijmout hovor"><i>${ic('call')}</i></button>` : '') +
      `<button class="end" data-act="call:end" aria-label="Ukončit hovor"><i>${ic('call_end')}</i></button>`;
    // Tlačítka se překreslí jen při změně stavu, jinak by se klepnutí mohlo ztratit při tiknutí času.
    const key = c.phase + '|' + c.name + '|' + c.number;
    if (el.dataset.key !== key) { el.dataset.key = key; el.innerHTML = html; }
    el.querySelector('.st').textContent = status;
  }
};
(() => {
  const _act = act;
  act = function (name, el, e) {
    const [a, b] = name.split(':');
    // Rychlá volba: číslo dál vytočí telefon (tel:), okno hovoru se k tomu ukáže jako v rádiu.
    if (a === 'dial' && S.quickDial[+b] && S.quickDial[+b].number) { const k = S.quickDial[+b]; Call.start('DIALING', k.name, k.number); return _act(name, el, e); }
    if (a === 'call') {
      if (b === 'demoOut' || b === 'demoIn') { closePanel(); Call.start(b === 'demoIn' ? 'RINGING' : 'DIALING', 'Ukázka kontaktu', ''); }
      else if (b === 'answer') Call.connect();
      else Call.stop();
      return;
    }
    return _act(name, el, e);
  };
})();
