'use strict';
// Souřadnice předvoleb odpovídají mřížce 24 × 21.
const WIDGET_REFERENCE = {
  CENTER: [
    ['PHONE_DIAL4', 0, 0, 3, 18, 0, 'h41_0'],
    ['DOCK_BAR', 1, 18, 21, 3, 0, 'h41_7'],
    ['PEUGEOT_STATUS', 12, 12, 12, 9],
    ['DRIVE_NAV', 6, 3, 13, 9],
    ['CLOCK_FORECAST', 3, 0, 19, 3],
    ['WEATHER', 3, 12, 9, 9, 1]
  ],
  DOWN: [['M_BATTERY',2,0,9,5],['M_RPM',13,0,9,5],['M_BOOST',2,5,9,5],['M_COOLANT',13,5,9,5],['M_MAF',2,10,9,5],['M_MAP',13,10,9,5],['MONITORS',0,15,12,6],['DTC',12,15,12,6]]
};
function sameWidgetLayout(a,b) {
  function sig(xs) { return JSON.stringify((xs || []).map(x => [x.type,x.x,x.y,x.w,x.h,x.scale || 1,x.look || 0]).sort()); }
  return sig(a) === sig(b);
}
function referenceCells(slot) {
  const edge = y => Math.round(y * S.rows / 21);
  return WIDGET_REFERENCE[slot].map(([type, x, y, w, h, look = 0, id], i) => ({
    id: id || 'widget-ref-' + slot + '-' + i, type, x, y: edge(y), w, h: edge(y + h) - edge(y), look, scale: 1
  }));
}

// Jednou při prvním spuštění sestavení, včetně upgradu fungujícího offline.
function applyHomeAfterUpdate() {
  const home = Layout.page('CENTER');
  if (IS_PROPOSAL || !home) return;
  const previous = S.homeLayoutRelease;
  if (previous) {
    const versionDiff = cmpVer(previous.version, APP_VERSION);
    if (versionDiff > 0 || (versionDiff === 0 && previous.build >= APP_BUILD)) return;
  }
  const cells = referenceCells('CENTER');
  if (!sameWidgetLayout(home.cells, cells)) home.cells = cells;
  S.homeLayoutRelease = { version: APP_VERSION, build: APP_BUILD };
  save();
}

function applyWidgetReference(onlyDefaults) {
  if (IS_PROPOSAL) return;
  const source = S.baseline && Layout.fromBaseline(S.baseline);
  let changed = false;
  S.pages = S.pages.map(p => {
    const tmpl = WIDGET_REFERENCE[p.slot];
    const old = source && source.find(q => q.slot === p.slot);
    if (!tmpl || (onlyDefaults && (!old || !sameWidgetLayout(p.cells,old.cells)))) return p;
    const cells = referenceCells(p.slot);
    if (!cells.filter(c => visibleGridCell(c, cells)).every(c => Layout.fits(cells, c))) return p;
    if (sameWidgetLayout(p.cells,cells)) return p;
    changed = true;
    return Object.assign({},p,{cells});
  });
  if(changed) save();
}

function migrateWidgetLayout() {
  if (IS_PROPOSAL || !S.baseline || S.widgetLayoutVersion >= 3) return;
  if (!S.widgetLayoutVersion) {
    applyWidgetReference(true);
  } else if (S.widgetLayoutVersion === 1) {
    // Sestavení 4 nastavilo styl E jen tomuto rychloměru v předvolbě Domů.
    // Ponecháme rozměry, umístění i ostatní ručně vybrané styly.
    const gauge = Layout.page('CENTER')?.cells.find(c => c.id === 'widget-ref-CENTER-1' && c.type === 'SPEED_GAUGE');
    if (gauge?.look === 5) gauge.look = 1;
  }
  for (const page of S.pages) {
    for (const cell of page.cells) {
      if (cell.type === 'PEUGEOT_STATUS' && cell.w === 12 && cell.h === 11) cell.h = 7;
    }
  }
  S.widgetLayoutVersion = 3;
  save();
}

{
  const clock = W_RENDER.CLOCK;
  W_RENDER.CLOCK = (c,W,H,pv) => {
    if(c.look>0) return clock(c,W,H,pv);
    const now=new Date(), text=timeText(now,LOOK.seconds);
    const date=H>=60 ? `<div class="nowrap" style="font-size:${Math.min(H*.17,W/13,25)}px;padding-bottom:${H*.04}px;color:${P.Text}">${dateText(now)}</div>`:'';
    const size=Math.min(H*(date.length ? .64:.78),W/(text.length*.59),158);
    return `<div class="fill col" style="justify-content:space-around;text-align:center"><strong class="nowrap" style="font-size:${size}px;line-height:1.04;color:${P.Text};font-variant-numeric:tabular-nums">${text}</strong>${date}</div>`;
  };
}
