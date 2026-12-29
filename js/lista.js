'use strict';
/* Lišty Dash 407 (náhled): horní lišta se šesti tlačítky a spodní lišta s obrázkem tlačítek.
   Obě leží přes lišty rádia na stejném místě. Pozadí lišt je výřez stejného pozadí jako plocha aplikace
   (768 × 1024), takže mezi nimi není vidět přechod. 3.0.4: hlasitost a pět velkých tlačítek mají funkci
   (YouTube Music, Mapy.com, Auto a signály, Claude, Tankování); klimatizace jen ukazuje stav.
   Obrázek assets/spodni_lista.png je stejný jako v aplikaci v rádiu. */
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
    // 6.7: devět ukazatelů klimatizace jako v BottomBar.kt.
    ['A/C', 108, 28, 48, 40], ['Proud k nohám', 164.75, 28, 48, 40], ['Proud k obličeji a nohám', 221.5, 28, 48, 40], ['Proud k obličeji', 278.25, 28, 48, 40], ['Vyhřívání čelního skla', 335, 28, 48, 40], ['Vyhřívání zadního skla', 391.75, 28, 48, 40], ['Vnitřní cirkulace vzduchu', 448.5, 28, 48, 40], ['Venkovní vzduch', 505.25, 28, 48, 40], ['Ventilátor', 562, 28, 48, 40],
    ['YouTube Music', 126, 101, 88, 88, 'r'], ['Navigace', 239, 101, 88, 88, 'r'], ['Stav vozu', 352, 101, 88, 88, 'r'], ['Claude', 465, 101, 88, 88, 'r'], ['Kniha jízd', 578, 101, 88, 88, 'r']
  ];
  // Ukázkový stav ukazatelů (v rádiu ho posílá auto). Klepnutím si ho v náhledu přepneš.
  const CLIMATE = new Set([2, 4, 7, 9, 10]);
  const lights = () => [...CLIMATE].map(i => { const [, x, y, w, h] = KEYS[i]; return `<div class="on" style="left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px">${i === 10 ? '<b>4</b>' : ''}</div>`; }).join('');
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
          KEYS.map(([n, x, y, w, h, r], i) => `<button class="bk${r ? ' round' : ''}" data-act="bb:${i}" aria-label="${n}" title="${n}" style="left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px"></button>`).join('') +
          // 6.0.5: signalizace klimatizace a teploty jako v BottomBar.kt.
          lights() +
          '<div class="tc" style="left:6px">24°</div><div class="tc" style="left:580px">21°</div>';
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
      if (i === 0 || i === 1) { S.volume = Math.max(0, Math.min(30, (S.volume == null ? 12 : S.volume) + (i === 0 ? 1 : -1))); toast('Hlasitost ' + S.volume + ' (v rádiu hlasitost hudby)'); return; }
      if (i === 11) { toast('YouTube Music – v rádiu se otevře aplikace'); return; }
      if (i === 12) { toast('Mapy.com – v rádiu se otevře aplikace'); return; }
      if (i === 13) { U.dialog = null; openPanel('CAR'); return; }
      if (i === 14) { toast('Claude – v rádiu se otevře aplikace Claude (jinak claude.ai)'); return; }
      if (i === 15) { U.dialog = null; openPanel('FUEL'); return; }
      if (CLIMATE.has(i)) CLIMATE.delete(i);
      else {
        CLIMATE.add(i);
        // Najednou svítí jen jeden směr proudu a jen jeden zdroj vzduchu.
        for (const g of [[3, 4, 5], [8, 9]]) if (g.includes(i)) g.forEach(k => { if (k !== i) CLIMATE.delete(k); });
      }
      const bb = document.getElementById('bottombar'); bb.dataset.art = ''; renderBars();
      toast(KEYS[i][0] + ' – náhled, v rádiu svítí podle auta'); return;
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
