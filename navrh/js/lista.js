'use strict';
/* Lišty Dash 407 (náhled): horní lišta se šesti tlačítky a spodní lišta s obrázkem tlačítek.
   Obě leží přes lišty rádia na stejném místě. Pozadí lišt je výřez stejného pozadí jako plocha aplikace
   (768 × 1024), takže mezi nimi není vidět přechod. 3.0.4: hlasitost a pět velkých tlačítek mají funkci
   (YouTube Music, Mapy.com, Auto a signály, Claude, Tankování); klimatizace jen ukazuje stav.
   6.6: velká tlačítka ovládají klimatizaci (jako ClimateControl.kt), zkratky vrátí Nastavení › Lišty.
   Obrázky assets/spodni_lista.png a spodni_lista_klima.png jsou stejné jako v aplikaci v rádiu. */
(() => {
  const SV = {
    apps: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6" stroke="#7ED68F"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" stroke="#7FB2F0"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" stroke="#F07A74"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" stroke="#F3D46B"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 11l8-7 8 7v9H4z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M6 5v14M19 5L9 12l10 7z"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M18 5v14M5 5l10 7-10 7z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>'
  };
  // Střed a velikost tlačítek spodní lišty v jednotkách 768 × 170 (jen pro zvýraznění stisku).
  const KEYS = [
    ['Hlasitost +', 688, 39, 66, 66, 'r'], ['Hlasitost −', 688, 118, 66, 66, 'r'],
    ['A/C', 157, 28, 58, 40], ['Proud k nohám', 232.8, 28, 58, 40], ['Proud k obličeji a nohám', 308.6, 28, 58, 40], ['Proud k obličeji', 384.4, 28, 58, 40], ['Odmlžování čelního skla', 460.2, 28, 58, 40], ['Ventilátor', 536, 28, 58, 40],
    ['YouTube Music', 126, 101, 88, 88, 'r'], ['Navigace', 239, 101, 88, 88, 'r'], ['Stav vozu', 352, 101, 88, 88, 'r'], ['Claude', 465, 101, 88, 88, 'r'], ['Kniha jízd', 578, 101, 88, 88, 'r']
  ];
  // 6.6: tlačítka klimatizace; „air“ se dělí na levou a pravou polovinu, ostatní na horní a dolní.
  const CLIMATE = [['left', 'Teplota vlevo'], ['air', 'Směr vzduchu'], ['fan', 'Ventilátor'], ['air', 'Směr vzduchu'], ['right', 'Teplota vpravo']];
  const climateKeys = () => S.prefs.climateKeys !== false;
  // Ukázkový stav klimatizace: výchozí je proudění ze všech výdechů a ventilátor 2.
  const K = { left: 24, right: 21, fan: 2, air: 'bhf' }; // b = tělo, h = hlava, f = nohy
  const AIR_NAME = { bhf: 'ze všech výdechů', bf: 'tělo + nohy', f: 'nohy', bh: 'tělo + hlava', h: 'hlava' };
  const nextAir = first => { const both = first ? 'bf' : 'bh', one = first ? 'f' : 'h'; return K.air === both ? one : K.air === one ? 'bhf' : both; };
  const degrees = t => String(t).replace('.', ',') + '°';
  const climateState = () => {
    const feet = K.air.includes('f'), body = K.air.includes('b');
    const on = [[2, '']];
    if (feet && !body) on.push([3, '']); else if (feet) on.push([4, '']); else if (body) on.push([5, '']);
    if (K.fan > 0) on.push([7, K.fan]);
    return on.map(([i, t]) => { const [, x, y, w, h] = KEYS[i]; return `<div class="on" style="left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px">${t ? `<b>${t}</b>` : ''}</div>`; }).join('') +
      `<div class="tc" style="left:44px">${degrees(K.left)}</div><div class="tc" style="left:574px">${degrees(K.right)}</div>`;
  };
  const climateButtons = () => CLIMATE.map(([k, n], i) => {
    const [, x, y, w, h] = KEYS[8 + i], side = k === 'air';
    return [1, 0].map(first => {
      const label = n + (side ? (first ? ' – levá polovina' : ' – pravá polovina') : first ? ' +' : ' −');
      const box = side ? `left:${first ? x - w / 2 : x}px;top:${y - h / 2}px;width:${w / 2}px;height:${h}px;border-radius:${first ? '44px 0 0 44px' : '0 44px 44px 0'}`
        : `left:${x - w / 2}px;top:${first ? y - h / 2 : y}px;width:${w}px;height:${h / 2}px;border-radius:${first ? '44px 44px 0 0' : '0 0 44px 44px'}`;
      return `<button class="bk" data-act="klima:${k}:${first}" aria-label="${label}" title="${label}" style="${box}"></button>`;
    }).join('');
  }).join('');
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
      const art = climateKeys() ? 'klima' : 'zkratky';
      if (bb.dataset.art !== art) {
        bb.dataset.art = art;
        const plain = climateKeys() ? KEYS.slice(0, 8) : KEYS;
        bb.innerHTML = `<img class="art" src="assets/${climateKeys() ? 'spodni_lista_klima' : 'spodni_lista'}.png" width="768" height="170" alt="" draggable="false">` +
          plain.map(([n, x, y, w, h, r], i) => `<button class="bk${r ? ' round' : ''}" data-act="bb:${i}" aria-label="${n}" title="${n}" style="left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px"></button>`).join('') +
          (climateKeys() ? climateButtons() : '') + '<div class="kstav"></div>';
      }
      // 6.0.5: signalizace klimatizace a teploty jako v BottomBar.kt, ukázkové hodnoty.
      bb.querySelector('.kstav').innerHTML = climateState();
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
    if (a === 'climatekeys') { S.prefs.climateKeys = b === '1'; save(); render(); refreshPanel(); return; }
    if (a === 'klima') { // ClimateControl.press
      const first = c === '1', step = first ? 1 : -1;
      if (b === 'air') { K.air = nextAir(first); toast('Vzduch: ' + AIR_NAME[K.air]); }
      else if (b === 'fan') K.fan = first && K.fan === 0 ? 2 : Math.max(0, Math.min(8, K.fan + step));
      else K[b] = Math.max(16, Math.min(28, K[b] + step * 0.5));
      renderBars(); return;
    }
    if (a === 'bb') { // spodní lišta (BottomBar.kt action)
      const i = +b;
      if (i === 0 || i === 1) { S.volume = Math.max(0, Math.min(30, (S.volume == null ? 12 : S.volume) + (i === 0 ? 1 : -1))); toast('Hlasitost ' + S.volume + ' (v rádiu hlasitost hudby)'); return; }
      if (i === 8) { toast('YouTube Music – v rádiu se otevře aplikace'); return; }
      if (i === 9) { toast('Mapy.com – v rádiu se otevře aplikace'); return; }
      if (i === 10) { U.dialog = null; openPanel('CAR'); return; }
      if (i === 11) { toast('Claude – v rádiu se otevře aplikace Claude (jinak claude.ai)'); return; }
      if (i === 12) { U.dialog = null; openPanel('FUEL'); return; }
      toast('Zeleně ukazuje, co je v klimatizaci zapnuté'); return;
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
})();
