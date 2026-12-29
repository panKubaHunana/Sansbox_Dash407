'use strict';
/* Lišty Dash 407 (náhled): horní lišta se šesti tlačítky a spodní lišta s obrázkem tlačítek.
   Obě leží přes lišty rádia na stejném místě. Pozadí lišt je výřez stejného pozadí jako plocha aplikace
   (768 × 1024), takže mezi nimi není vidět přechod. 6.8: hlasitost po obou stranách, hodiny a počasí uprostřed,
   klimatizace jen ukazuje stav. Obrázky assets/spodni_lista*.png jsou stejné jako v aplikaci v rádiu
   (vyrábí je tools/spodni-lista.js). */
(() => {
  const SV = {
    apps: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6" stroke="#7ED68F"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" stroke="#7FB2F0"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" stroke="#F07A74"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" stroke="#F3D46B"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 11l8-7 8 7v9H4z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M6 5v14M19 5L9 12l10 7z"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M18 5v14M5 5l10 7-10 7z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>'
  };
  // Střed a velikost tlačítek spodní lišty v jednotkách 768 × 170, stejné jako v BottomBar.kt (6.8).
  // Osy: skupiny ukazatelů a teploty 173 / 384 / 595, mezera ve skupině 6, hlasitost zrcadlově u krajů.
  const ICONS_X = [144, 202, 297, 355, 413, 471, 537, 595, 653];
  const KEYS = [
    ['Hlasitost +', 44, 43, 88, 84], ['Hlasitost −', 44, 127, 88, 84], ['Hlasitost +', 724, 43, 88, 84], ['Hlasitost −', 724, 127, 88, 84],
    ...['A/C', 'Ventilátor', 'Vzduch na okno', 'Vzduch na hlavu a tělo', 'Vzduch na nohy', 'Vzduch – kombinace směrů', 'Vyhřívání předního okna', 'Vyhřívání zadního okna', 'Cirkulace vzduchu'].map((n, i) => [n, ICONS_X[i], 32, 52, 38]),
    ['Teplota vlevo', 173, 90, 100, 44], ['Teplota vpravo', 595, 90, 100, 44]
  ];
  // Ukázkový stav klimatizace (v rádiu ho posílá auto). Klepnutím si ho v náhledu měníš. t: 0 = LO, 31 = HI.
  const CL = { ac: true, fan: 3, up: false, face: true, down: false, front: true, rear: false, inside: false, left: 24, right: 18 };
  const tText = t => t <= 0 ? 'LO' : t > 30 ? 'HI' : t + '°';
  /** Políčka obrázku spodni_lista_ikony.png [sloupec, řádek] pro devět ukazatelů (stejně jako cells v BottomBar.kt). */
  const cells = c => {
    const mix = [c.up, c.face, c.down].filter(Boolean).length > 1, on = v => v ? 1 : 0;
    return [[0, on(c.ac)], c.fan >= 2 ? [c.fan - 2, 2] : [8, c.fan], [1, on(c.up && !mix)], [2, on(c.face && !mix)], [3, on(c.down && !mix)], [4, on(mix)],
      [5, on(c.front)], [6, on(c.rear)], c.inside == null ? [7, 0] : c.inside ? [3, 2] : [7, 1]];
  };
  const cell = ([x, y], left, top) => `<div class="ic" style="left:${left}px;top:${top}px;background-position:${-x * 52}px ${-y * 38}px"></div>`;
  const wxCell = (code, day) => code === 0 || code === 1 ? (day ? 0 : 1) : code === 2 ? (day ? 2 : 3) : code === 45 || code === 48 ? 5 : [71, 73, 75, 77, 85, 86].includes(code) ? 7 : [95, 96, 99].includes(code) ? 8 : code >= 51 && code <= 82 ? 6 : 4;
  const wxText = (code, day) => code === 0 && day ? 'slunečno' : wText(code).toLowerCase();
  const live = () => {
    const wx = Weather.tempC == null ? '' : `<span class="wt">${Math.round(Weather.tempC) || 0}°</span>${cell([wxCell(Weather.code, Weather.isDay), 3], 0, 0)}<span class="wd">${wxText(Weather.code, Weather.isDay)}</span>`;
    return `<div class="ck">${timeText(new Date())}</div><div class="wx">${wx}</div>`;
  };
  const temp = (t, x) => `<div class="tc ${t < 21 ? 'cold' : 'hot'}" style="left:${x - 60}px">${tText(t)}</div>`;
  const dynamic = () => cells(CL).map((c, i) => cell(c, ICONS_X[i] - 26, 13)).join('') + temp(CL.left, 173) + temp(CL.right, 595);
  const slice = (el, top) => {
    el.style.background = backgroundCss(LOOK.background, LOOK.light);
    el.style.backgroundSize = SCREEN_W + 'px ' + SCREEN_H + 'px';
    el.style.backgroundPosition = '0 ' + (-top) + 'px';
  };
  const anyDash = () => barMode('top') === 'dash' || barMode('bottom') === 'dash';

  const _renderBars = renderBars;
  renderBars = function () {
    _renderBars();
    const tb = document.getElementById('topbar'), bb = document.getElementById('bottombar');
    if (topShown() && barMode('top') === 'dash') {
      tb.className = 'v41bar';
      slice(tb, 0);
      // 3.0.4: barevné ikony (stejné barvy jako TopBar.kt v rádiu).
      tb.innerHTML = [['apps', SV.apps, '#FFFFFF'], ['home', SV.home, '#F3D46B'], ['prev', SV.prev, '#7FB2F0'], ['next', SV.next, '#7FB2F0'], ['set', '<span class="mi">settings</span>', '#D2693C'], ['back', SV.back, '#F0504A']]
        .map(([a, inner, col]) => `<div class="sb" data-act="tb:${a}" style="--ic:${col}"><div class="in">${inner}</div></div>`).join('');
    } else { tb.className = ''; tb.style.background = ''; }
    if (bottomShown() && barMode('bottom') === 'dash') {
      bb.classList.add('dash-art');
      slice(bb, SCREEN_H - BOTTOM_BAR);
      if (bb.dataset.art !== '1') {
        bb.dataset.art = '1';
        bb.innerHTML = '<img class="art" src="assets/spodni_lista.png" width="768" height="170" alt="" draggable="false">' +
          `<div class="dyn">${dynamic()}</div><div class="live">${live()}</div>` +
          KEYS.map(([n, x, y, w, h], i) => `<button class="bk${i < 4 ? ' vol' : ''}" data-act="bb:${i}" aria-label="${n}" title="${n}" style="left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px"></button>`).join('');
      }
      bb.querySelectorAll('button').forEach(b => { b.disabled = !!(U.editing || U.dialog); });
    } else if (bb.classList.contains('dash-art') || bb.dataset.art) {
      bb.classList.remove('dash-art'); bb.dataset.art = ''; bb.dataset.ok = ''; bb.style.background = ''; bb.innerHTML = '';
      _renderBars();
    }
  };

  const _render = render;
  render = function () {
    _render.apply(this, arguments);
    const area = document.getElementById('area'), bg = area && area.querySelector('.bg');
    if (anyDash()) {
      if (bg) slice(bg, area.offsetTop);
      slice($radio(), 0);
    } else $radio().style.background = '';
  };

  const _act = act;
  act = function (name, el, e) {
    const [a, b, c] = name.split(':');
    if (a === 'barmode') { S.prefs[b === 'top' ? 'topBar' : 'bottomBar'] = c; save(); render(); refreshPanel(); return; }
    if (a === 'bb') { // spodní lišta (BottomBar.kt action)
      const i = +b;
      if (i < 4) { const up = i % 2 === 0; S.volume = Math.max(0, Math.min(30, (S.volume == null ? 12 : S.volume) + (up ? 1 : -1))); toast('Hlasitost ' + S.volume + ' (v rádiu hlasitost hudby)'); return; }
      const only = (u, f, d) => { const same = CL.up === u && CL.face === f && CL.down === d; CL.up = u && !same; CL.face = f && !same; CL.down = d && !same; };
      const warm = t => t <= 0 ? 16 : t > 30 ? 0 : t + 1;
      [() => { CL.ac = !CL.ac; }, () => { CL.fan = (CL.fan + 1) % 5; }, () => only(true, false, false), () => only(false, true, false), () => only(false, false, true), () => only(true, true, true),
        () => { CL.front = !CL.front; }, () => { CL.rear = !CL.rear; }, () => { CL.inside = !CL.inside; }, () => { CL.left = warm(CL.left); }, () => { CL.right = warm(CL.right); }][i - 4]();
      document.querySelector('#bottombar .dyn').innerHTML = dynamic();
      toast((i === 12 ? (CL.inside ? 'Vnitřní okruh' : 'Vnější okruh') : KEYS[i][0]) + ' – náhled, v rádiu svítí podle auta'); return;
    }
    if (a === 'tb') {
      if (b === 'apps') { openPanel('APPS'); return; }
      if (b === 'home') { home(); return; }
      if (b === 'set') { toast('V rádiu se otevře Nastavení Androidu'); return; }
      if (b === 'prev' || b === 'next') { toast(b === 'next' ? 'Další skladba' : 'Předchozí skladba'); return; }
      if (b === 'back') { _act('back', el, e); return; }
      return;
    }
    return _act(name, el, e);
  };
  let shown = '';
  setInterval(() => { const el = document.querySelector('#bottombar .live'); if (!el) return; const h = live(); if (h !== shown || !el.firstChild) { shown = h; el.innerHTML = h; } }, 1000);
})();
