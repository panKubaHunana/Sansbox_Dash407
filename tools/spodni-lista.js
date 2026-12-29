/* Vyrobí obrázky spodní lišty 6.8 podle Kubovy předlohy z 29. 12. 2026 (překreslené do vektorů).
   Použití: node tools/spodni-lista.js <cílová složka> <složka s carlito-latin-700-normal.woff2>
   spodni_lista.png  = 768 × 170 (3×): rámečky ukazatelů a čtyři tlačítka hlasitosti, průhledné pozadí
   spodni_lista_ikony.png = mřížka políček 52 × 38 (3×), 9 sloupců × 4 řádky, viz ROWS */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const [out, fonts] = process.argv.slice(2);
const G = '#0BB70F', W = '#FFFFFF', R = '#F4604F';
const K = 52 / 116; // předloha: políčko 116 × 84
const ICONS_X = [144, 202, 297, 355, 413, 471, 537, 595, 653], ICON_Y = 32;
const VOL = [[44, 52, 1], [44, 118, 0], [724, 52, 1], [724, 118, 0]];

const frame = `<rect x="0.8" y="1.2" width="114.4" height="82" rx="14" fill="#6b7880" opacity=".75"/>
  <rect x="0.8" y="0.4" width="114.4" height="80.6" rx="14" fill="#04090f"/>
  <rect x="4" y="3" width="108" height="75.5" rx="11.5" fill="url(#rim)"/>
  <rect x="5" y="4.4" width="106" height="73.6" rx="10.6" fill="url(#face)"/>`;
const person = (dx, c) => `<g transform="translate(${dx} 0)" fill="${c}"><circle cx="79.5" cy="21.3" r="5.5"/>
  <path d="M75.6 32.4a4.2 4.2 0 0 1 8 2.2L78.6 51a5 5 0 0 1-4.8 3.6H59.6L50.4 67.6a3.2 3.2 0 0 1-5.3-3.6L56 48.4a3.6 3.6 0 0 1 3-1.6h11.4z"/></g>`;
const screen = c => `<path d="M25.5 38 14 19.5Q38 5 62 19.5L50.6 38" fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>` +
  [30.8, 38.3, 45.8].map(x => `<path d="M${x - 1.3} 44V34.6h-2.2L${x} 28.8l3.5 5.8h-2.2V44z" fill="${c}"/>`).join('');
const right = (x, y, c) => `<path d="M${x} ${y - 2.7}h16v-5.4l8.4 8.1-8.4 8.1v-5.4h-16z" fill="${c}"/>`;
const fan = (x, y, c) => `<g transform="translate(${x} ${y})" fill="${c}">` + [0, 90, 180, 270].map(a =>
  `<path transform="rotate(${a})" d="M-1-.6C-1.4-4-6-4.6-6.4-8.6-6.8-13.2-1.6-15.8 2.8-14.8 7.4-13.8 8-9.2 5.4-6.8 3.4-5 1.2-4 1-.6z"/>`).join('') + '</g>';
const heat = (on, l) => { const c = on ? G : W, a = on ? R : W;
  return `<path d="M39.5 53.6H33.2a4.6 4.6 0 0 1-4.6-4.6V25a4.6 4.6 0 0 1 4.6-4.6h48.2A4.6 4.6 0 0 1 86 25v24a4.6 4.6 0 0 1-4.6 4.6h-6.3" fill="none" stroke="${c}" stroke-width="4.4"/>` +
    [46.1, 57.3, 68.5].map(x => `<path d="M${x} 66c-3.4-6 3.4-9.6.6-15.6-2-4.4-1.4-7-.6-12.4" fill="none" stroke="${a}" stroke-width="4"/><path d="M${x - 4.9} 38.6 ${x} 29.6l4.9 9z" fill="${a}"/>`).join('') +
    `<text x="99.6" y="66" text-anchor="middle" font-size="27" fill="${c}">${l}</text>`; };
const car = (c, a) => `<g fill="none" stroke="${c}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M38 38.4 26 42.4a6 6 0 0 0-4.2 5.6v5.4a3.3 3.3 0 0 0 3.3 3.3h3.4M43.6 56.7H72.6M87.4 56.7h4a3.3 3.3 0 0 0 3.3-3.3V44a5 5 0 0 0-2.6-4.4L86 36.4 75.4 26a6 6 0 0 0-4.2-1.7H55.4"/><circle cx="35.8" cy="56.7" r="6.4"/><circle cx="80" cy="56.7" r="6.4"/></g>
  <path d="M39.8 16.4C41 30 46 41.6 60 44.2" fill="none" stroke="${a}" stroke-width="4.4"/><path d="M58.6 36 69 45l-11.4 7.4z" fill="${a}"/>`;
const bars = n => [[50.5, 50, 46], [64, 42.4, 38.4], [77.5, 35, 31], [91, 28.6, 24.6]].map(([x, l, r], i) => `<path d="M${x} 58.5V${l}L${x + 9.6} ${r}V58.5z" fill="${i < n ? G : W}"/>`).join('');
const ac = c => `<text x="14.5" y="51" font-size="30.5" textLength="50" lengthAdjust="spacingAndGlyphs" fill="${c}">A/C</text>${fan(84, 40, c)}`;
const fanLevel = n => fan(27, 42, n ? G : W) + bars(n);
const cloud = (dx, dy, s, c) => `<path transform="translate(${dx} ${dy}) scale(${s})" d="M-17 12a9 9 0 0 1-1.6-17.8A13 13 0 0 1 6-9.4 10.6 10.6 0 0 1 17 12z" fill="${c}"/>`;
const sun = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="${Array.from({ length: 32 }, (_, i) => { const a = i * Math.PI / 16, r = i % 2 ? 19.6 : 25; return (i ? 'L' : 'M') + (r * Math.sin(a)).toFixed(2) + ' ' + (-r * Math.cos(a)).toFixed(2); }).join('')}z" fill="#FBC712"/><circle r="16.4" fill="none" stroke="#FFF3C4" stroke-width="1.6"/></g>`;
const moon = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M6-20A21 21 0 1 0 20 8 17 17 0 0 1 6-20z" fill="#DCE4EE"/>`;
const drops = (c, n) => Array.from({ length: n }, (_, i) => `<path d="M${46 + i * 12} 58l-4 12" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`).join('');
const CL = '#D5DBE4';
const wx = {
  sun: sun(58, 42, 1.36), moon: moon(56, 42, 1.4), partly: sun(68, 32, 0.95) + cloud(54, 48, 1.35, CL), partlyNight: moon(70, 30, 0.95) + cloud(54, 48, 1.35, CL),
  cloud: cloud(58, 43, 1.7, CL), fog: cloud(58, 32, 1.3, CL) + '<path d="M32 58h52M38 68h40" stroke="#D5DBE4" stroke-width="5" stroke-linecap="round"/>',
  rain: cloud(58, 34, 1.45, CL) + drops('#5DA8F0', 3), snow: cloud(58, 34, 1.45, CL) + [44, 58, 72].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? 70 : 63}" r="4" fill="#fff"/>`).join(''),
  storm: cloud(58, 34, 1.45, CL) + '<path d="M62 50 48 66h9l-5 13 16-18h-9l5-11z" fill="#FBC712"/>'
};
const air = [on => screen(on ? G : W) + person(0, W), on => right(45, 18.6, on ? G : W) + right(29, 35.6, on ? G : W) + person(2.5, W),
  on => `<path d="M33.3 47h5.4v11.2h5L36 66.6l-7.7-8.4h5z" fill="${on ? G : W}"/>` + person(-1, W), on => screen(on ? G : W) + person(0, on ? G : W)];
const ROWS = [
  [ac(W), ...air.map(f => f(false)), heat(false, 'P'), heat(false, 'Z'), car(W, W), fanLevel(0)],
  [ac(G), ...air.map(f => f(true)), heat(true, 'P'), heat(true, 'Z'), car(W, G), fanLevel(1)],
  [fanLevel(2), fanLevel(3), fanLevel(4), car(G, W)],
  [wx.sun, wx.moon, wx.partly, wx.partlyNight, wx.cloud, wx.fog, wx.rain, wx.snow, wx.storm]
];
/** Tlačítko hlasitosti: + tmavé s černým chromem, − broušený kov se světlým rámečkem. */
const vol = ([x, y, plus], i) => { const g = plus ? 'd' : 'l', c = plus ? '#45AEF0' : '#7ADBFF';
  return `<g transform="translate(${x} ${y}) scale(.48)"><circle cy="2.5" r="57.5" fill="#000" opacity=".45" filter="url(#soft)"/><circle r="57" fill="url(#ring-${g})"/><circle r="56.3" fill="none" stroke="#fff" stroke-opacity="${plus ? .12 : .35}" stroke-width="1.2"/>
  <circle r="49" fill="#08080c"/><circle r="46.4" fill="url(#edge-${g})"/><circle r="45.4" fill="url(#in-${g})"/>${plus ? '' : '<g clip-path="url(#disc)"><rect x="-46" y="-46" width="92" height="92" filter="url(#brush)" opacity=".22"/></g>'}
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">${[['#0A6FD0', 9, .55, 'glow'], [c, 3.4, 1, '']].map(([s, w, o, f]) => `<path d="M-26.5-7.4h8.6L-1.6-18.4v36.4L-17.9 7h-8.6zM8.4-.4H28.6${plus ? 'M18.5-10.5V9.7' : ''}" stroke="${s}" stroke-width="${w}" opacity="${o}" ${f ? `filter="url(#${f})"` : ''}/>`).join('')}</g></g>`; };
const defs = `<defs>
  <linearGradient id="rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#69757d"/><stop offset=".12" stop-color="#36424b"/><stop offset="1" stop-color="#1b242b"/></linearGradient>
  <linearGradient id="face" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#27313a"/><stop offset=".6" stop-color="#242e37"/><stop offset="1" stop-color="#1c252d"/></linearGradient>
  <linearGradient id="ring-d" x1=".25" y1="0" x2=".75" y2="1"><stop offset="0" stop-color="#77767b"/><stop offset=".22" stop-color="#3a393f"/><stop offset=".45" stop-color="#26262b"/><stop offset=".62" stop-color="#7d7c82"/><stop offset=".78" stop-color="#58575c"/><stop offset="1" stop-color="#2a2a2f"/></linearGradient>
  <linearGradient id="ring-l" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#8f8f9a"/><stop offset=".3" stop-color="#c9c8d0"/><stop offset=".55" stop-color="#a7a7b0"/><stop offset=".8" stop-color="#eeeef2"/><stop offset="1" stop-color="#9c9ca6"/></linearGradient>
  <linearGradient id="edge-d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e6d72"/><stop offset=".5" stop-color="#26262b"/><stop offset="1" stop-color="#1a191e"/></linearGradient>
  <linearGradient id="edge-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a5a5ac"/><stop offset="1" stop-color="#6a696f"/></linearGradient>
  <linearGradient id="in-d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#434247"/><stop offset=".45" stop-color="#1b1b21"/><stop offset="1" stop-color="#0c0b10"/></linearGradient>
  <linearGradient id="in-l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#434247"/><stop offset=".48" stop-color="#85858b"/><stop offset=".56" stop-color="#85858b"/><stop offset="1" stop-color="#3f3e43"/></linearGradient>
  <clipPath id="disc"><circle r="45.4"/></clipPath>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.5"/></filter>
  <filter id="brush"><feTurbulence type="fractalNoise" baseFrequency=".012 .55" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .1  0 0 0 0 .12  1.6 0 0 0 -.45"/></filter></defs>`;
const svg = (w, h, body) => `<svg id="s" xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Carlito" font-weight="700">${defs}${body}</svg>`;
const at = (x, y, body) => `<g transform="translate(${x} ${y}) scale(${K})">${body}</g>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ deviceScaleFactor: 3, viewport: { width: 800, height: 200 } });
  const font = fs.readFileSync(path.join(fonts, 'carlito-latin-700-normal.woff2')).toString('base64');
  for (const [name, s] of [
    ['spodni_lista.png', svg(768, 170, ICONS_X.map(x => at(x - 26, ICON_Y - 19, frame)).join('') + VOL.map(vol).join(''))],
    ['spodni_lista_ikony.png', svg(468, 152, ROWS.map((r, y) => r.map((g, x) => at(x * 52, y * 38, g)).join('')).join(''))]
  ]) {
    await p.setContent(`<style>@font-face{font-family:Carlito;font-weight:700;src:url(data:font/woff2;base64,${font})}body{margin:0;background:transparent}svg{display:block}</style>${s}`);
    await p.evaluate(() => document.fonts.load('700 20px Carlito').then(() => document.fonts.ready));
    await p.locator('#s').screenshot({ path: path.join(out, name), omitBackground: true });
  }
  await b.close();
})();
