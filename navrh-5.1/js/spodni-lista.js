'use strict';
/* Spodní lišta Dash 407 (náhled): obrázek s tlačítky leží přes původní lištu rádia (768 × 170).
   Pozadí lišty je výřez stejného pozadí jako plocha aplikace, takže mezi nimi není vidět přechod.
   Tlačítkům zatím není přiřazená žádná funkce. Stejný obrázek (assets/spodni_lista.png) používá i aplikace v rádiu. */
(() => {
  // Střed a velikost tlačítek v jednotkách lišty 768 × 170 (pro zvýraznění stisku).
  const KEYS = [
    ['Hlasitost +', 80, 39, 62, 62, 'r'], ['Hlasitost −', 80, 116, 60, 60, 'r'],
    ['A/C', 243, 28, 58, 40], ['Proud k nohám', 318.8, 28, 58, 40], ['Proud k obličeji a nohám', 394.6, 28, 58, 40], ['Proud k obličeji', 470.4, 28, 58, 40], ['Odmlžování čelního skla', 546.2, 28, 58, 40], ['Ventilátor', 622, 28, 58, 40],
    ['Přehrávač', 190, 99, 77, 77], ['Navigace', 303, 99, 77, 77], ['Auto a servis', 416, 99, 77, 77], ['Rychlá volba', 529, 99, 77, 77], ['Kniha vozu', 642, 99, 77, 77]
  ];
  const renderBarsBefore = renderBars;
  renderBars = function () {
    renderBarsBefore();
    const bar = document.getElementById('bottombar');
    if (!bottomShown() || barMode('bottom') !== 'dash') { bar.classList.remove('dash-art'); if (bar.dataset.art) { bar.dataset.art = ''; bar.dataset.ok = ''; bar.style.background = ''; } return; }
    bar.classList.add('dash-art');
    bar.style.background = backgroundCss(LOOK.background, LOOK.light);
    bar.style.backgroundSize = SCREEN_W + 'px ' + SCREEN_H + 'px';
    bar.style.backgroundPosition = '0 ' + (-(SCREEN_H - BOTTOM_BAR)) + 'px';
    if (bar.dataset.art !== '1') {
      bar.dataset.art = '1';
      bar.innerHTML = '<img class="art" src="assets/spodni_lista.png" width="768" height="170" alt="" draggable="false">' +
        KEYS.map(([n, x, y, w, h, r]) => `<button class="bk${r ? ' round' : ''}" aria-label="${n}" title="${n}" style="left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px"></button>`).join('');
    }
    bar.querySelectorAll('button').forEach(b => { b.disabled = !!(U.editing || U.panel || U.dialog); });
  };
})();
