'use strict';
/* Panely (Vzhled, Nastavení, Tankování, Kniha jízd, Auto…) a obsluha všech klepnutí. */

const PANEL_TITLES = { APPS: 'Aplikace', SETTINGS: 'Nastavení', FUEL: 'Tankování', CAR: 'Auto a signály', DESTINATION: 'Kam jedeme?', PICKER: 'Přidat na plochu', OBD: 'OBD adaptér', SERVICE: 'Servisní knížka', CARAPPS: 'Zvuk, volant a klimatizace', LOGBOOK: 'Kniha jízd' };
let panelKey = null;
const LIVE_PANELS = ['CAR'];

function openPanel(p) { U.panel = p; panelKey = null; render(); }
function closePanel() { U.panel = null; panelKey = null; render(); }
function refreshPanel() { panelKey = null; renderPanel(); }

function renderPanel() {
  const host = document.getElementById('panelHost');
  const p = U.panel;
  if (!p || p === 'PAGES') { if (p === 'PAGES') pagesDialog(); host.innerHTML = ''; panelKey = null; return; }
  const key = p + '|' + JSON.stringify(S.appearance) + (LIVE_PANELS.includes(p) ? Math.floor(Date.now() / 1000) : '');
  if (key === panelKey) return;
  panelKey = key;
  const prevScroll = host.querySelector('.pbody') ? host.querySelector('.pbody').scrollTop : 0;
  if (p === 'APPEARANCE') { host.innerHTML = appearanceHtml(); }
  else {
    host.innerHTML = `<div class="panel" style="background:${backgroundCss(LOOK.background, LOOK.light)};color:${P.Text}"><div class="phead"><div class="back clickable" data-act="close">${icon('arrow_back', 30, P.Text)}</div><div class="title">${PANEL_TITLES[p]}</div></div><div class="pbody">${panelBody(p)}</div></div>`;
  }
  const pb = host.querySelector('.pbody'); if (pb) pb.scrollTop = prevScroll;
}

const pill = (text, sel, act, extra = '') => `<div class="pill clickable" data-act="${act}" style="background:${sel ? rgba(LOOK.accentC, .28) : tA(.07)};box-shadow:inset 0 0 0 1px ${sel ? LOOK.accent : tA(.12)};color:${P.Text};${extra}">${text}</div>`;
const sect = t => `<div class="sect" style="color:${LOOK.accent}">${t}</div>`;
const sw = (label, on, act) => `<div class="srow clickable" data-act="${act}"><div class="lab">${label}</div><div class="switch${on ? ' on' : ''}" style="border-color:${on ? LOOK.accent : P.Muted};background:${on ? LOOK.accent : 'transparent'}"><i style="background:${on ? '#06121C' : P.Muted}"></i></div></div>`;
const slider = (label, value, v, min, max, step, key) => `<div><div class="row" style="font-size:16px"><div style="flex:1">${label}</div><div style="color:${P.Muted}">${value}</div></div><input type="range" min="${min}" max="${max}" step="${step}" value="${v}" data-ap="${key}"></div>`;
const tile = (title, body) => `<div class="tile" style="background:${P.Tile}"><div class="tt" style="color:${P.Muted}">${title}</div>${body}</div>`;
const tf = (label, key, value, type = 'text') => `<div class="tflabel">${label}</div><input class="tf" type="${type}" data-f="${key}" value="${esc(value == null ? '' : value)}" ${type === 'number' ? 'inputmode="decimal"' : ''}>`;
const btn = (t, a, filled) => `<div class="btn clickable ${filled ? '' : 'out'}" data-act="${a}" style="${filled ? `background:${LOOK.accent};color:#06121C` : `color:${LOOK.accent}`}">${t}</div>`;

/* ---------- Vzhled: spodní list přes plochu ---------- */
function appearanceHtml() {
  const a = S.appearance;
  let h = `<div class="fill" data-act="close" style="z-index:50"></div><div class="col" data-stop="1" style="position:absolute;left:0;right:0;bottom:0;height:62%;border-radius:26px 26px 0 0;background:${P.Sheet};color:${P.Text};z-index:51">` +
    `<div class="row" style="padding:8px 8px 0 20px"><div style="flex:1;font-size:22px;font-weight:500">Vzhled</div><div class="clickable" data-act="ap:reset" style="color:${LOOK.accent};font-size:16px;font-weight:500;padding:10px">Výchozí</div><div class="rbtn clickable" data-act="close" style="width:48px;height:48px">${icon('close', 28, P.Text)}</div></div>` +
    `<div class="pbody" style="padding:8px 20px 20px">`;
  h += sect('Barva zvýraznění') + `<div class="hscroll" style="gap:10px">` + ACCENTS.map(c => `<div class="rbtn clickable" data-act="ap:accent:${c}" style="width:44px;height:44px;background:${rgba(argb(c), 1)};${a.accent === c ? 'box-shadow:inset 0 0 0 3px #fff' : ''}">${a.accent === c ? icon('check', 24, '#06121C') : ''}</div>`).join('') + `</div>`;
  h += sect('Pozadí') + `<div class="hscroll" style="gap:10px">` + BACKGROUND_NAMES.map((n, i) => `<div class="col clickable" data-act="ap:bg:${i}" style="align-items:center"><div style="width:64px;height:86px;border-radius:12px;background:${backgroundCss(i, LOOK.light)};box-shadow:inset 0 0 0 ${a.background === i ? 3 : 1}px ${a.background === i ? LOOK.accent : tA(.2)}"></div><div style="color:${P.Muted};font-size:12px">${n}</div></div>`).join('') + `</div>`;
  h += `<div class="col" style="gap:14px;margin-top:14px">` +
    slider('Průhlednost karet', Math.round(a.cardAlpha * 100) + ' %', a.cardAlpha, 0.2, 1, 0.01, 'cardAlpha') +
    slider('Zaoblení rohů', a.corner + ' dp', a.corner, 0, 36, 1, 'corner') +
    slider('Mezery mezi widgety', a.gap + ' dp', a.gap, 0, 20, 1, 'gap') +
    slider('Velikost písma', Math.round(a.textScale * 100) + ' %', a.textScale, 0.8, 1.4, 0.05, 'textScale') + `</div>`;
  h += sw('Rámeček karet', a.border, 'ap:t:border') + sw('Karty podbarvené zvýrazněním', a.cardTint, 'ap:t:cardTint') + sw('Nadpisy widgetů', a.titles, 'ap:t:titles') + sw('Animace při přechodu mezi plochami', a.animations, 'ap:t:animations') + sw('Sekundy v hodinách', a.seconds, 'ap:t:seconds');
  h += sect('Motiv') + `<div class="hscroll">` + [['dark', 'Tmavý'], ['light', 'Světlý'], ['auto', 'Podle systému']].map(([id, n]) => pill(n, a.theme === id, 'ap:theme:' + id)).join('') + `</div><div style="color:${P.Muted};font-size:13px;margin-top:6px">Světlý motiv je pro den; v noci oslňuje, proto je výchozí tmavý. „Podle systému“ se řídí nastavením Androidu v rádiu.</div>`;
  h += sect('Písmo') + `<div class="hscroll">` + FONTS.map(([id, n]) => pill(n, a.font === id, 'ap:font:' + id)).join('') + `</div>`;
  h += sect('Úvodní animace') + sw('Zobrazit při spuštění', a.intro, 'ap:t:intro') + `<div class="hscroll">` + [['photo', 'Lev PEUGEOT'], ['modern', 'Moderní'], ['retro', 'Retro'], ['custom', 'Vlastní obrázek']].map(([id, n]) => pill(n, a.introStyle === id, 'ap:intro:' + id)).join('') + `</div>` + slider('Délka', decimal(a.introSeconds) + ' s', a.introSeconds, 2, 8, 0.5, 'introSeconds') + `<div class="hscroll" style="margin-top:6px">${pill('Přehrát náhled', true, 'intro:preview')}</div>`;
  h += sect('Mapa') + sw('Tmavá mapa', a.darkMap, 'ap:t:darkMap');
  let group = null;
  for (const m of MAP_SOURCES) {
    if (m[2] !== group) { if (group) h += `</div>`; group = m[2]; h += `<div style="color:${P.Muted};font-size:13px;margin:8px 0 4px">${group}${m[3] ? ' · potřebuje API klíč (v sandboxu se kreslí CARTO)' : ' · bez klíče'}</div><div class="hscroll">`; }
    h += pill(m[1], a.mapStyle === m[0], 'ap:map:' + m[0]);
  }
  h += `</div></div></div>`;
  return h;
}

/* ---------- Výběr plochy (PagesDialog) ---------- */
function pagesDialog() {
  let b = `Mezi plochami přejíždíš tahem prstu. Menu s nastavením je pod plochou dole. Klepni na plochu, na kterou chceš přejít.<div class="col" style="align-items:center;margin-top:12px;gap:8px">`;
  for (let row = -1; row <= 1; row++) {
    b += `<div class="row" style="gap:8px">`;
    for (let col = -1; col <= 1; col++) {
      const s = slotAt(col, row), p = s && S.pages.find(x => x.slot === s);
      if (!p) { b += `<div style="width:104px;height:72px"></div>`; continue; }
      const cur = s === U.slot;
      b += `<div class="col clickable" data-act="gopage:${s}" style="width:104px;height:72px;border-radius:14px;align-items:center;justify-content:center;background:${cur ? LOOK.accent : tA(p.enabled ? .12 : .04)}"><div style="color:${cur ? '#06121C' : P.Text};font-size:15px;font-weight:500">${esc(p.name)}</div>${p.enabled ? '' : `<div style="color:${P.Muted};font-size:12px">zapnout</div>`}</div>`;
    }
    b += `</div>`;
  }
  b += `<div class="col clickable" data-act="gopage:MENU" style="width:104px;height:56px;border-radius:14px;align-items:center;justify-content:center;background:${U.slot === 'MENU' ? LOOK.accent : tA(.12)};color:${U.slot === 'MENU' ? '#06121C' : P.Text};font-size:15px;font-weight:500">Menu</div></div>`;
  U.dialog = { title: 'Plochy', body: b, buttons: [['Zavřít', 'pages:close']] };
}

function panelBody(p) {
  switch (p) {
    case 'PICKER': return pickerBody();
    case 'SETTINGS': return settingsBody();
    case 'FUEL': return fuelBody();
    case 'LOGBOOK': return logbookBody();
    case 'CAR': return carBody();
    case 'SERVICE': return serviceBody();
    case 'DESTINATION': return destinationBody();
    case 'APPS': return appsBody(false);
    case 'CARAPPS': return carAppsBody();
    case 'OBD': return obdBody();
  }
  return '';
}

function pickerBody() {
  let h = `<div class="row" style="gap:8px">${pill('Widgety', U.pickerTab === 0, 'ptab:0')}${pill('Aplikace do doku', U.pickerTab === 1, 'ptab:1')}`;
  if (U.pickerTab === 0) h += `<input class="tf" style="flex:1;margin-left:8px" placeholder="Hledat" data-f="pickerQuery" value="${esc(U.pickerQuery)}">`;
  h += `</div>`;
  if (U.pickerTab === 1) return h + `<div style="height:8px"></div>` + appsBody(true);
  h += `<div class="hscroll" style="padding:12px 0">${pill('Vše', !U.pickerCat, 'pcat:')}${Object.keys(CATEGORIES).map(k => pill(CATEGORIES[k], U.pickerCat === k, 'pcat:' + k)).join('')}</div>`;
  const q = U.pickerQuery.toLowerCase();
  const list = Object.keys(WT).filter(t => !RETIRED.includes(t) && (!U.pickerCat || wt.cat(t) === U.pickerCat) && (!q || wt.title(t).toLowerCase().includes(q) || wt.desc(t).toLowerCase().includes(q)));
  h += `<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px 12px">`;
  const colW = (SCREEN_W - 32 - 12) / 2;
  for (const t of list) {
    const ratio = clamp(wt.h(t) / wt.w(t), 0.45, 1.6), ph = 170 * ratio;
    FS = LOOK.textScale;
    let prev = '';
    try { prev = W_RENDER[t]({ id: 'pv', type: t, scale: 1 }, colW, ph, true); } catch (e) { prev = ''; }
    h += `<div class="col clickable" data-act="add:${t}" style="border-radius:18px"><div style="position:relative;width:${colW}px;height:${ph}px;pointer-events:none">${prev}</div><div style="margin-top:6px;font-size:17px;font-weight:500">${wt.title(t)}</div><div style="color:${P.Muted};font-size:13px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${wt.desc(t)}</div><div style="color:${LOOK.accent};font-size:12px">${wt.w(t)} × ${wt.h(t)} · ${CATEGORIES[wt.cat(t)]}</div></div>`;
  }
  return h + `</div>`;
}

function appsBody(fav) {
  let h = fav ? `<div style="color:${P.Muted};font-size:14px;margin-bottom:8px">Klepnutím přidáš nebo odebereš aplikaci z doku. (V sandboxu jsou to zástupci aplikací z rádia.)</div>` : `<div style="color:${P.Muted};font-size:14px;margin-bottom:8px">V rádiu je tu seznam všech nainstalovaných aplikací. Sandbox je spustit neumí – ukazuje zástupce.</div>`;
  h += `<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:16px 8px">`;
  for (const a of APPS) {
    const on = S.favorites.includes(a.id);
    h += `<div class="col clickable" data-act="${fav ? 'fav:' : 'app:'}${a.id}" style="align-items:center;gap:6px"><div class="rbtn" style="width:72px;height:72px;background:rgba(255,255,255,.92);${fav && on ? `box-shadow:0 0 0 3px ${LOOK.accent}` : ''}">${appIcon(a, 52)}</div><div style="font-size:14px;text-align:center">${a.label}</div>${fav ? `<div style="font-size:12px;color:${on ? LOOK.accent : P.Muted}">${on ? 'v doku' : 'přidat'}</div>` : ''}</div>`;
  }
  return h + `</div>`;
}

function settingsBody() {
  const pr = S.prefs;
  let h = sect('Ukázkový režim a data z auta') + `<div style="color:${P.Muted};font-size:15px;margin-bottom:8px">V rádiu chodí data z CAN boxu. Sandbox je nemá, proto volíš zdroj:</div><div class="hscroll">${pill('Snímek z rádia (15. 11.)', pr.dataMode === 'snapshot', 'mode:snapshot')}${pill('Ukázková jízda', pr.dataMode === 'demo', 'mode:demo')}${pill('Bez auta', pr.dataMode === 'off', 'mode:off')}</div>`;
  h += `<div style="color:${P.Muted};font-size:13px;margin-top:6px">Ukázková jízda = vymyšlená jízda kolem Hradce Králové (stejná jako Ukázkový režim v rádiu). Rychlost a poloha jinak jdou z GPS telefonu.</div>`;
  h += sect('Barva rychlosti – typ silnice') + `<div class="hscroll">${pill('Podle mapy (jako rádio)', pr.testRoad === 'auto', 'road:auto')}${pill('V obci', pr.testRoad === 'town', 'road:town')}${pill('Mimo obec', pr.testRoad === 'rural', 'road:rural')}${pill('Dálnice', pr.testRoad === 'motorway', 'road:motorway')}</div><div style="color:${P.Muted};font-size:13px;margin-top:6px">Rádio pozná typ silnice z OpenStreetMap. Tady ho můžeš zvolit ručně a v Ukázkové jízdě (25–115 km/h) vyzkoušet zelenou, oranžovou a červenou. Teď: ${SPEED_ZONES[roadZone()][0]}.</div>`;
  h += sect('Navigace') + tf('Domů', 'homeAddress', pr.homeAddress) + tf('Práce', 'workAddress', pr.workAddress) + `<div style="color:${P.Muted};font-size:13px;margin-top:6px">Mapy.com a Google klíče se v sandboxu nezadávají – mapa používá CARTO bez klíče.</div>`;
  h += sect('Hudba') + `<div class="srow"><div class="lab">Výchozí přehrávač</div><div style="color:${P.Muted}">${esc(pr.musicApp)}</div></div>`;
  h += sect('Tankování') + sw('Automatické tankování (okno „Tankoval jsi?“ u pumpy)', pr.autoFuel, 'pref:autoFuel');
  h += sect('Lišty rádia') + sw('Horní a spodní lišta jednotky', pr.showBars, 'pref:showBars') + `<div style="color:${P.Muted};font-size:13px">Vypnuto = náhled, jak by vypadalo rádio se skrytými lištami (mřížka se přepočítá stejně jako v rádiu).</div>`;
  h += sect('Rozložení') + `<div class="row" style="gap:8px;flex-wrap:wrap">${btn('Obnovit výchozí rozložení ploch', 'layout:reset')}</div>`;
  h += sect('Aktualizace') + `<div class="srow"><div class="lab">Sandbox</div><div style="color:${P.Muted}">${APP_VERSION} (odpovídá rádiu ${S.baseline ? S.baseline.radioVersion : '?'})</div></div><div class="srow"><div class="lab">Rádio na GitHubu</div><div style="color:${P.Muted}">${Upd.radioLatest || 'zatím nezjištěno'}</div></div><div class="row" style="gap:8px">${btn('Zkontrolovat teď', 'upd:check', true)}</div>`;
  h += sect('O aplikaci') + `<div style="color:${P.Muted};font-size:14px;line-height:1.5">Sandbox Dash 407 – kopie launcheru z rádia Peugeot 407 SW (Hizpo, 768 × 1024). Změny tady se do rádia nedostanou samy: pošli je Claudovi tlačítkem „Odeslat změny“ pod obrazovkou.<br>Počasí: Open-Meteo, místa: © OpenStreetMap (Nominatim), mapy: © OpenStreetMap © CARTO.</div>`;
  return h;
}

function fuelBody() {
  const st = FuelLog.stats(S.fuel), f = U.fuelForm;
  let h = `<div class="row" style="gap:12px">${['Průměr l/100 km', 'Poslední nádrž', 'Tankování', 'Celkem Kč'].map((l, i) => `<div class="tile" style="flex:1;background:${P.Tile}"><div class="tt" style="color:${P.Muted}">${l}</div><div style="font-size:26px;font-weight:700">${[st.averageL100 != null ? decimal(st.averageL100) : DASH, st.lastL100 != null ? decimal(st.lastL100) : DASH, String(st.count), Math.round(st.totalPrice).toLocaleString('cs')][i]}</div></div>`).join('')}</div>`;
  if (f) {
    h += tile('Nové tankování', tf('Stav tachometru (km)', 'fuel.odometer', f.odometer, 'number') + tf('Litry', 'fuel.litres', f.litres, 'number') + tf('Cena celkem (Kč)', 'fuel.price', f.price, 'number') + (f.litres > 0 && f.price > 0 ? `<div style="color:${LOOK.accent};margin-top:6px">${decimal(f.price / f.litres, 2)} Kč/l</div>` : '') + sw('Plná nádrž', f.full, 'fuel:full') + `<div class="row" style="gap:8px;justify-content:flex-end">${btn('Zrušit', 'fuel:cancel')}${btn('Uložit', 'fuel:save', true)}</div>`);
  } else h += `<div class="row" style="margin-bottom:12px">${btn(icon('add', 20, '#06121C') + ' Zapsat tankování', 'fuel:new', true)}</div>`;
  h += tile('Kniha tankování', S.fuel.length ? `<table class="tb"><tr style="color:${P.Muted}"><th>Datum</th><th>Tachometr</th><th>Litry</th><th>Kč</th><th>Kč/l</th><th></th></tr>` + S.fuel.map((r, i) => `<tr><td>${new Date(r.date).toLocaleDateString('cs')}</td><td>${r.odometer.toLocaleString('cs')}</td><td>${decimal(r.litres, 2)}${r.full ? '' : ' *'}</td><td>${Math.round(r.price)}</td><td>${r.litres ? decimal(r.price / r.litres, 2) : DASH}</td><td><span class="mi clickable" data-act="fuel:del:${i}" style="font-size:22px;color:${P.Muted}">delete</span></td></tr>`).join('') + `</table><div style="color:${P.Muted};font-size:13px;margin-top:6px">* nebyla plná nádrž</div>` : `<div style="color:${P.Muted}">Zatím žádné tankování.</div>`);
  return h;
}

function logbookBody() {
  const t = Trip.s;
  let h = `<div class="row" style="gap:8px;margin-bottom:12px">${pill('Jízdy', U.logTab === 0, 'log:0')}${pill('Statistika', U.logTab === 1, 'log:1')}</div>`;
  if (U.logTab === 1) {
    const now = new Date(), d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const wk = d0 - ((now.getDay() + 6) % 7) * 86400000, mo = new Date(now.getFullYear(), now.getMonth(), 1).getTime(), yr = new Date(now.getFullYear(), 0, 1).getTime();
    const sum = from => { const l = S.drives.filter(d => d.start >= from); return [l.length, l.reduce((s, d) => s + d.distanceM, 0) / 1000, l.reduce((s, d) => s + d.movingMs, 0)]; };
    return h + `<div class="row" style="gap:12px">${[['Dnes', d0], ['Tento týden', wk], ['Tento měsíc', mo], ['Letos', yr]].map(([n, f]) => { const [c, km, ms] = sum(f); return `<div class="tile" style="flex:1;background:${P.Tile}"><div class="tt" style="color:${P.Muted}">${n}</div><div style="font-size:24px;font-weight:700">${decimal(km)} km</div><div style="color:${P.Muted};font-size:14px">${c} jízd · ${formatDuration(ms)}</div></div>`; }).join('')}</div>`;
  }
  h += tile('Právě teď', `<div class="row" style="gap:16px;flex-wrap:wrap;font-size:15px"><div>${t.active ? 'Jízda probíhá' : 'Auto stojí'}</div><div>Ujeto ${decimal(t.distanceM / 1000)} km</div><div>Začátek ${hm(t.startedAt)}</div><div>Dnes jízd: ${t.drives}</div></div><div class="row" style="margin-top:8px">${btn('Ukončit jízdu', 'trip:end')}</div>`);
  h += tile('Jízdy', S.drives.length ? `<table class="tb"><tr style="color:${P.Muted}"><th>Datum</th><th>Začátek</th><th>Konec</th><th>km</th><th>Ø km/h</th><th>Max</th></tr>` + S.drives.slice(0, 100).map(d => `<tr><td>${new Date(d.start).toLocaleDateString('cs')}</td><td>${hm(d.start)}</td><td>${hm(d.end)}</td><td>${decimal(d.distanceM / 1000)}</td><td>${Math.round(d.avgKmh)}</td><td>${Math.round(d.topKmh)}</td></tr>`).join('') + `</table>` : `<div style="color:${P.Muted}">Zatím žádná jízda. Jízda začne rozjezdem (GPS ≥ 3 km/h) a skončí po stání delším než 5 minut; kratší než 300 m se nezapisují.</div>`);
  h += `<div style="color:${P.Muted};font-size:13px">V rádiu je navíc trasa na mapě, teplotní mapa, stav tachometru a export do Excelu – v sandboxu zatím zjednodušeně.</div>`;
  return h;
}

function carBody() {
  const t1 = CAR.trip1, t2 = CAR.trip2;
  const tp = (n, t) => tile(n, t ? `<div class="row" style="gap:12px">${reading(decimal(t.avgL100), 'průměr l/100 km')}${reading(String(t.avgKmh || DASH), 'průměr km/h')}${reading(String(t.distanceKm), 'ujeto km')}</div>` : `<div style="color:${P.Muted}">Bez dat</div>`);
  let h = `<div class="row" style="gap:12px;align-items:stretch"><div style="flex:1">${tp('Trip 1', t1)}</div><div style="flex:1">${tp('Trip 2', t2)}</div></div>`;
  h += tile('Stav vozu', `<div class="row" style="gap:16px">${reading(CAR.instantL100 != null ? decimal(CAR.instantL100) : DASH, 'okamžitá l/100 km')}${reading(CAR.rangeKm != null ? CAR.rangeKm + ' km' : DASH, 'dojezd')}${reading(CAR.volts != null ? decimal(CAR.volts) + ' V' : DASH, 'napětí')}${reading(CAR.linked ? 'spojeno' : 'nespojeno', 'CAN box', CAR.linked ? P.Good : P.Muted)}</div>`);
  const now = Date.now();
  const raw = CAR.linked ? [['0x33 okamžitá/dojezd', '33 06 ' + (CAR.instantL100 != null ? Math.round(CAR.instantL100 * 10).toString(16).toUpperCase().padStart(4, '0') : 'FFFF') + ' ' + (CAR.rangeKm || 0).toString(16).toUpperCase().padStart(4, '0')], ['0x34 Trip 1', '34 06 ' + (t1 ? Math.round(t1.avgL100 * 10).toString(16).toUpperCase().padStart(4, '0') : '0000')], ['0x35 Trip 2', '35 06 ' + (t2 ? Math.round(t2.avgL100 * 10).toString(16).toUpperCase().padStart(4, '0') : '0000')], ['0x38 dveře', '38 01 ' + (CAR.doors && CAR.doors.tailgate ? '08' : '00')], ['0x3A výstrahy', '3A 02 00 00']] : [];
  h += tile('Signály z MCU / CAN (ukázka formátu)', raw.length ? `<table class="tb">${raw.map(([k, v]) => `<tr><td>${k}</td><td style="font-family:'Roboto Mono',monospace">${v}</td><td style="color:${P.Muted}">${hm(now)}</td></tr>`).join('')}</table>` : `<div style="color:${P.Muted}">Bez dat z auta.</div>`);
  return h + `<div style="color:${P.Muted};font-size:13px">Skutečné rámce chodí jen v rádiu ze služby mcu_service. Sandbox ukazuje data podle zvoleného zdroje (Nastavení).</div>`;
}

function serviceBody() {
  const f = U.svcForm;
  let h = '';
  const due = Service.mostUrgent();
  h += tile('Nejbližší termín', due ? `<div style="font-size:20px;font-weight:500">${esc(due.label)}</div><div style="color:${due.color};font-weight:700">${due.level}</div><div style="color:${P.Muted}">${due.line}</div>` : `<div style="color:${P.Muted}">Servisní knížka je prázdná.</div>`);
  if (f) h += tile('Nový záznam', `<div class="hscroll">${SERVICE_KINDS.map(k => pill(k[1], f.kind === k[0], 'svc:kind:' + k[0])).join('')}</div>` + tf('Stav tachometru (km)', 'svc.km', f.km, 'number') + tf('Datum', 'svc.date', f.date, 'date') + `<div class="row" style="gap:8px;justify-content:flex-end;margin-top:10px">${btn('Zrušit', 'svc:cancel')}${btn('Uložit', 'svc:save', true)}</div>`);
  else h += `<div class="row" style="margin-bottom:12px">${btn(icon('add', 20, '#06121C') + ' Zapsat servis', 'svc:new', true)}</div>`;
  h += tile('Historie', S.service.length ? `<table class="tb">${S.service.map((s, i) => `<tr><td>${new Date(s.date).toLocaleDateString('cs')}</td><td>${esc((SERVICE_KINDS.find(k => k[0] === s.kind) || [0, s.kind])[1])}</td><td>${s.km ? s.km.toLocaleString('cs') + ' km' : DASH}</td><td><span class="mi clickable" data-act="svc:del:${i}" style="font-size:22px;color:${P.Muted}">delete</span></td></tr>`).join('')}</table>` : `<div style="color:${P.Muted}">Zatím nic.</div>`);
  return h;
}

function destinationBody() {
  let h = `<div class="row" style="gap:8px"><input class="tf" style="flex:1" placeholder="Adresa, město nebo místo" data-f="destQuery" value="${esc(U.destQuery || '')}">${btn('Hledat', 'dest:search', true)}</div>`;
  if (U.destLoading) h += `<div style="color:${LOOK.accent};margin-top:10px">Hledám…</div>`;
  for (const [i, p] of (U.destResults || []).entries()) h += `<div class="row clickable" data-act="dest:pick:${i}" style="padding:12px 4px;border-bottom:1px solid ${P.Line};gap:12px">${icon('place', 28, LOOK.accent)}<div class="col"><div style="font-size:17px">${esc(p.name)}</div><div style="color:${P.Muted};font-size:13px">${esc(p.sub)}</div></div></div>`;
  h += `<div style="color:${P.Muted};font-size:13px;margin-top:12px">V rádiu se trasa plánuje přes Mapy.com a navigace jede krok za krokem. Sandbox ukáže cíl a vzdálenost (odhad), bez navigace.</div>`;
  return h;
}

function carAppsBody() {
  return `<div style="color:${P.Muted};font-size:15px;margin-bottom:12px">Zkratky na původní aplikace jednotky. V sandboxu je nejde otevřít.</div><div class="row" style="gap:12px">` + [['DSP a ekvalizér', 'graphic_eq'], ['Učení tlačítek na volantu', 'touch_app'], ['Klimatizace', 'ac_unit'], ['Nastavení vozu', 'directions_car']].map(([n, ic]) => `<div class="tile col clickable" data-act="radioapp:${n}" style="flex:1;background:${P.Tile};align-items:center;gap:8px">${icon(ic, 40, LOOK.accent)}<div style="text-align:center">${n}</div></div>`).join('') + `</div>`;
}
function obdBody() {
  return tile('Adaptér', `<div style="font-size:17px">OBDII (ELM327 v2.1) · Bluetooth</div><div style="color:${P.Muted};font-size:14px;margin-top:4px">V sandboxu se k adaptéru nepřipojíš (iPhone neumí Bluetooth SPP). Hodnoty níže jsou z prvního testu v autě 15. 11.</div>`) +
    tile('Živá data (volnoběh 15. 11.)', `<table class="tb">${[['Otáčky', '820 ot/min'], ['Chladicí kapalina', '66 °C'], ['Sání', '11 °C'], ['MAP', '100 kPa'], ['Zatížení', '100 %'], ['Plyn', '82 %'], ['Napětí', '13,1 V']].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>`);
}

/* ---------- Vstupy (pole a posuvníky) ---------- */
function onInput(e, final) {
  const el = e.target;
  if (el.dataset.ap) {
    const k = el.dataset.ap, v = parseFloat(el.value);
    S.appearance[k] = (k === 'corner' || k === 'gap') ? Math.round(v) : k === 'textScale' ? Math.round(v * 20) / 20 : k === 'introSeconds' ? Math.round(v * 2) / 2 : v;
    save();
    const lab = el.parentElement.querySelector('.row div:last-child');
    if (lab) lab.textContent = k === 'cardAlpha' ? Math.round(v * 100) + ' %' : k === 'textScale' ? Math.round(v * 100) + ' %' : k === 'introSeconds' ? decimal(v) + ' s' : Math.round(v) + ' dp';
    panelKey = 'APPEARANCE|' + JSON.stringify(S.appearance); // posuvník nepřekreslovat
    computeLook();
    const ab = areaBox();
    const wr = document.querySelector('#area .pagewrap'); wr.innerHTML = `<div class="page">${pageHtml(U.slot, ab)}</div>`; wr._last = null;
    return;
  }
  const f = el.dataset.f;
  if (!f) return;
  const val = el.value;
  if (f === 'pickerQuery') { U.pickerQuery = val; if (final) refreshPanel(); else debounce('pq', () => { const pos = el.selectionStart; refreshPanel(); const n = document.querySelector('[data-f="pickerQuery"]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } }, 400); return; }
  if (f === 'destQuery') { U.destQuery = val; return; }
  if (f === 'homeAddress' || f === 'workAddress') { S.prefs[f] = val; save(); return; }
  if (f.startsWith('fuel.')) { U.fuelForm[f.slice(5)] = parseFloat(String(val).replace(',', '.')) || 0; return; }
  if (f.startsWith('svc.')) { U.svcForm[f.slice(4)] = f === 'svc.date' ? val : parseFloat(val) || 0; return; }
  if (f.startsWith('dlg.')) { U.dlg = U.dlg || {}; U.dlg[f.slice(4)] = val; return; }
}
const debTimers = {};
function debounce(k, fn, ms) { clearTimeout(debTimers[k]); debTimers[k] = setTimeout(fn, ms); }

/* ---------- Akce ---------- */
function act(name, el) {
  const [a, b, c] = name.split(':');
  switch (a) {
    case 'home': home(); return;
    case 'back':
      if (U.dialog) closeDialog(); else if (U.panel) closePanel(); else if (U.editing) { U.editing = false; U.selected = null; render(); } else if (U.slot !== 'CENTER') goSlot('CENTER');
      return;
    case 'unitapp': toast('Aplikace jednotky – v sandboxu se neotevře'); return;
    case 'panel': openPanel(b); return;
    case 'close': closePanel(); return;
    case 'deselect': U.selected = null; render(); return;
    case 'editpage': U.selected = null; U.slot = b; U.editing = true; render(); return;
    case 'gopage': {
      const p = S.pages.find(x => x.slot === b);
      if (p && !p.enabled) Layout.setEnabled(b, true);
      U.panel = null; U.dialog = null; goSlot(b); render(); return;
    }
    case 'pages': U.panel = null; U.dialog = null; render(); return;
    case 'dialog': if (b === 'dismiss') { if (U.panel === 'PAGES') U.panel = null; closeDialog(); } return;
    /* úpravy */
    case 'picker': U.pickerTab = 0; openPanel('PICKER'); return;
    case 'undo': { const l = U.undo.pop(); if (l) Layout.setCells(l[0], l[1]); render(); return; }
    case 'togglegrid': U.showGrid = !U.showGrid; render(); return;
    case 'textsize': {
      const page = Layout.page(U.slot), sel = page.cells.find(x => x.id === U.selected);
      if (!sel) { toast('Nejdřív klepni na widget'); return; }
      const steps = [0.85, 1, 1.15, 1.3, 1.5], i = steps.findIndex(s => Math.abs(s - (sel.scale || 1)) < 0.01), next = steps[(i + 1) % steps.length];
      U.undo.push([U.slot, page.cells]);
      Layout.setCells(U.slot, page.cells.map(x => x.id === sel.id ? Object.assign({}, x, { scale: next }) : x));
      toast(`Velikost textu ${Math.round(next * 100)} %`); render(); return;
    }
    case 'delete': {
      const page = Layout.page(U.slot), sel = page.cells.find(x => x.id === U.selected);
      if (!sel) { toast('Nejdřív klepni na widget'); return; }
      U.undo.push([U.slot, page.cells]); Layout.setCells(U.slot, page.cells.filter(x => x.id !== sel.id)); U.selected = null; render(); return;
    }
    case 'copy': {
      const page = Layout.page(U.slot), sel = page.cells.find(x => x.id === U.selected);
      if (!sel) { toast('Nejdřív klepni na widget'); return; }
      const spot = Layout.findSpace(page.cells, sel.w, sel.h);
      if (!spot) { toast('Na ploše není místo pro kopii'); return; }
      const cp = Object.assign({}, sel, { id: newId(), x: spot[0], y: spot[1] });
      U.undo.push([U.slot, page.cells]); Layout.setCells(U.slot, page.cells.concat([cp])); U.selected = cp.id; render(); return;
    }
    case 'done': U.editing = false; U.selected = null; U.undo = []; render(); return;
    case 'rename': {
      U.dlg = { name: Layout.page(U.slot).name };
      dialog('Název plochy', `<input class="tf" data-f="dlg.name" maxlength="20" value="${esc(U.dlg.name)}">`, [['Zrušit', 'dlgclose'], ['Uložit', 'renamesave']]);
      return;
    }
    case 'renamesave': Layout.rename(U.slot, (U.dlg.name || '').slice(0, 20)); closeDialog(); return;
    case 'dlgclose': closeDialog(); return;
    case 'add': addWidget(b); return;
    case 'ptab': U.pickerTab = +b; refreshPanel(); return;
    case 'pcat': U.pickerCat = b || null; refreshPanel(); return;
    case 'fav': S.favorites = S.favorites.includes(b) ? S.favorites.filter(x => x !== b) : S.favorites.concat([b]); save(); refreshPanel(); return;
    case 'dock': U.pickerTab = 1; openPanel('PICKER'); return;
    case 'app': toast((APPS.find(x => x.id === b) || {}).label + ' – v rádiu se otevře aplikace'); return;
    case 'radioapp': toast(b + ' – původní aplikace rádia, v sandboxu se neotevře'); return;
    /* vzhled */
    case 'ap': {
      const A = S.appearance;
      if (b === 'reset') S.appearance = Object.assign({}, DEFAULT_APPEARANCE);
      else if (b === 'accent') A.accent = +c; else if (b === 'bg') A.background = +c; else if (b === 't') A[c] = !A[c];
      else if (b === 'theme') A.theme = c; else if (b === 'font') A.font = c; else if (b === 'intro') A.introStyle = c; else if (b === 'map') A.mapStyle = c;
      save(); render(); return;
    }
    case 'intro': if (b === 'preview') { closePanel(); showIntro(true); } return;
    /* widgety */
    case 'trip':
      if (b === 'confirm') dialog('Ukončit jízdu?', 'Jízda se zapíše do Knihy jízd. Při dalším rozjezdu začne nová jízda a ujeto, průměr, maximum a začátek se vynulují.', [['Zrušit', 'dlgclose'], ['Ukončit', 'trip:end']]);
      else if (b === 'end') { Trip.endDrive(); S.trip = Trip.fresh(Date.now()); save(); U.dialog = null; render(); refreshPanel(); }
      return;
    case 'g': if (b === 'enable') enableMotion(); else { GF.base = null; GF.peakSide = GF.peakBrake = 0; } render(); return;
    case 'perf': Perf.reset(); render(); return;
    case 'weather': refreshWeather(true); return;
    case 'media':
      if (b === 'play') { Media.playing = !Media.playing; Media.forced = true; }
      else if (b === 'next') Media.idx++; else if (b === 'prev') Media.idx = Math.max(0, Media.idx - 1);
      else if (b === 'open') toast(S.prefs.musicApp + ' – v rádiu se otevře přehrávač');
      render(); return;
    case 'mapywin':
      if (b === 'toggle') { S.mapyWin = !S.mapyWin; render(); if (S.mapyWin) toast('V rádiu se otevře Mapy.com v plovoucím okně'); }
      else if (S.mapyWin) toast('V rádiu klepnutí okno Mapy.com znovu ukáže');
      return;
    case 'map': toast('Mapa sleduje auto – v rádiu klepnutí otevře Kam jedeme?'); return;
    case 'dial': {
      const k = S.quickDial[+b];
      if (!k) { act('dialedit:' + b); return; }
      if (k.number) location.href = 'tel:' + k.number.replace(/\s/g, '');
      else toast(`${k.name}: číslo doplň podržením kolečka`);
      return;
    }
    case 'dialedit': {
      const i = +b, k = S.quickDial[i] || { name: '', number: '' };
      U.dlg = { name: k.name, number: k.number };
      dialog('Kontakt ' + (i + 1), tf('Jméno', 'dlg.name', k.name) + tf('Telefonní číslo', 'dlg.number', k.number, 'tel') + `<div style="font-size:12px;margin-top:8px">Uloží se jen v tomto telefonu (repozitář je veřejný).</div>`, [['Smazat', 'dialdel:' + i], ['Zrušit', 'dlgclose'], ['Uložit', 'dialsave:' + i]]);
      return;
    }
    case 'dialsave': { const n = (U.dlg.number || '').trim(); S.quickDial[+b] = { name: (U.dlg.name || '').trim() || n || 'Kontakt', number: n }; save(); closeDialog(); render(); return; }
    case 'dialdel': S.quickDial[+b] = null; save(); closeDialog(); render(); return;
    case 'contacts': toast('Kontakty – v rádiu se otevře aplikace telefonu'); return;
    case 'route':
      if (b === 'clear') Route.current = null;
      else { const q = b === 'home' ? S.prefs.homeAddress : S.prefs.workAddress; geocode(q).then(r => { if (r[0]) setRoute(r[0]); }); }
      render(); return;
    /* nastavení */
    case 'mode': S.prefs.dataMode = b; demoT = 0; save(); carTick(); render(); refreshPanel(); return;
    case 'road': S.prefs.testRoad = b; save(); render(); refreshPanel(); return;
    case 'pref': S.prefs[b] = !S.prefs[b]; save(); render(); refreshPanel(); return;
    case 'layout':
      dialog('Obnovit rozložení?', 'Všechny plochy dostanou rozložení, které je teď v rádiu. Tvoje úpravy rozložení v sandboxu se ztratí.', [['Zrušit', 'dlgclose'], ['Obnovit', 'layoutreset']]);
      return;
    case 'layoutreset': if (S.baseline) { S.pages = Layout.fromBaseline(S.baseline); save(); } U.slot = 'CENTER'; closeDialog(); return;
    case 'upd': Upd.check(true); return;
    case 'updinstall': Upd.install(); return;
    case 'updlater': closeDialog(); return;
    /* tankování */
    case 'fuel':
      if (b === 'new') U.fuelForm = { odometer: Service.currentKm() || '', litres: '', price: '', full: true };
      else if (b === 'cancel') U.fuelForm = null;
      else if (b === 'full') U.fuelForm.full = !U.fuelForm.full;
      else if (b === 'save') { const f = U.fuelForm; if (!(f.odometer > 0 && f.litres > 0)) { toast('Vyplň tachometr a litry'); return; } S.fuel.unshift({ date: Date.now(), odometer: +f.odometer, litres: +f.litres, price: +f.price || 0, full: f.full, lat: GPS.real ? GPS.real.lat : null, lon: GPS.real ? GPS.real.lon : null }); U.fuelForm = null; save(); }
      else if (b === 'del') { S.fuel.splice(+c, 1); save(); }
      refreshPanel(); render(); return;
    case 'svc':
      if (b === 'new') U.svcForm = { kind: 'oil', km: Service.currentKm() || '', date: new Date().toISOString().slice(0, 10) };
      else if (b === 'cancel') U.svcForm = null;
      else if (b === 'kind') U.svcForm.kind = c;
      else if (b === 'save') { const f = U.svcForm; S.service.unshift({ kind: f.kind, km: +f.km || 0, date: new Date(f.date).getTime() || Date.now() }); U.svcForm = null; save(); }
      else if (b === 'del') { S.service.splice(+c, 1); save(); }
      refreshPanel(); render(); return;
    case 'log': U.logTab = +b; refreshPanel(); return;
    case 'dest':
      if (b === 'search') { U.destLoading = true; refreshPanel(); geocode(U.destQuery).then(r => { U.destResults = r; U.destLoading = false; refreshPanel(); }); }
      else if (b === 'pick') { setRoute(U.destResults[+c]); closePanel(); }
      return;
  }
  if (window.sandboxAct) window.sandboxAct(a, b, c);
}

async function geocode(q) {
  if (!q) return [];
  try {
    const j = await (await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&accept-language=cs&countrycodes=cz,sk,de,at,pl&q=' + encodeURIComponent(q))).json();
    return j.map(p => ({ name: p.name || p.display_name.split(',')[0], sub: p.display_name, lat: +p.lat, lon: +p.lon }));
  } catch (e) { toast('Hledání nefunguje – chybí internet?'); return []; }
}
function setRoute(p) {
  const f = GPS.fix || { lat: HK_LAT, lon: HK_LON };
  Route.current = { name: p.name, lat: p.lat, lon: p.lon, lengthM: haversine(f.lat, f.lon, p.lat, p.lon) * 1.3 };
  render();
}

/* =====================================================================================
   Dash 407 4.0 (návrh) – Domů podle Meridianu: horní lišta Dashe, dok se 4 plovoucími okny,
   rychlá volba 4×, rychlé nastavení, styly A–E, hodnoty z OBD. Zrcadlí home/Styles.kt,
   home/Floating.kt, home/Metrics.kt a bar/TopBar.kt v rádiu.
   ===================================================================================== */
const V40 = (function () {
  const css = `
.v4{position:absolute;inset:0;font-family:Roboto,system-ui,sans-serif;color:#F4F7FA}
.v4 .w{position:relative;width:340px;border-radius:20px;overflow:hidden}
.v4 .frame{position:absolute;inset:0;border-radius:20px;overflow:hidden}
.v4 .inner{position:absolute;left:0;top:0;transform-origin:0 0}
.v4 .inner .w{background:none!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important}
.v4 .inner .w:before{display:none}
.v4 .A{background:linear-gradient(180deg,rgba(34,42,52,.78),rgba(18,23,30,.82));border:1px solid rgba(255,255,255,.09);box-shadow:0 14px 34px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.08)}
.v4 .B{background:repeating-linear-gradient(45deg,rgba(255,255,255,.028) 0 2px,transparent 2px 6px),repeating-linear-gradient(-45deg,rgba(255,255,255,.028) 0 2px,transparent 2px 6px),linear-gradient(160deg,#17181b,#0c0d0f);border:1px solid #2a2b2f}
.v4 .B:before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:linear-gradient(#ff2a2a,#8a0000);z-index:1}
.v4 .C{background:#0c0d0f;border:1px solid #17191c}
.v4 .D{background:radial-gradient(130% 100% at 50% 0%,#24272b,#121416);box-shadow:inset 0 0 0 2px #8d939a,inset 0 0 0 3px #2b2e32,inset 0 0 0 5px #c9ced4}
.v4 .E{background:radial-gradient(80% 70% at 15% 10%,rgba(58,42,120,.35) 0%,transparent 60%),radial-gradient(70% 70% at 90% 90%,rgba(11,107,116,.3) 0%,transparent 60%),linear-gradient(150deg,rgba(255,255,255,.14),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.18)}
.v4 .cap{font-size:11px;letter-spacing:2.2px;text-transform:uppercase;color:#93A1B0;font-weight:600}
.v4 .num{font-variant-numeric:tabular-nums}
.v4 .dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#2fe39a;box-shadow:0 0 8px #2fe39a;flex:none}
.v4 svg{display:block}
#topbar.v4bar{background:#20262e url(assets/brushed_metal.jpg) center top/cover;border-radius:0 0 26px 26px;display:flex;align-items:center;gap:16px;padding:0 18px;box-shadow:inset 0 -2px 0 rgba(255,255,255,.08),0 8px 24px rgba(0,0,0,.6);color:#fff}
#topbar.v4bar .sp{flex:1}
#topbar.v4bar .rb{width:96px;height:96px;border-radius:50%;display:grid;place-items:center;cursor:pointer;background:radial-gradient(circle at 50% 35%,#2a3038,#11151a 70%);box-shadow:0 0 0 5px #0d1014,0 0 0 8px var(--c),0 0 18px 6px color-mix(in srgb,var(--c) 45%,transparent),inset 0 2px 3px rgba(255,255,255,.12),0 10px 18px rgba(0,0,0,.6)}
#topbar.v4bar .rb:active{transform:scale(.94)}
#topbar.v4bar .rb svg{width:38px;height:38px;color:var(--c);filter:drop-shadow(0 0 6px color-mix(in srgb,var(--c) 70%,transparent))}
.v4dock{position:absolute;inset:0;display:grid;place-items:center}
.v4dock .ic{position:relative;overflow:hidden;box-shadow:0 10px 24px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.25);cursor:pointer}
.v4dock .ic svg{width:100%;height:100%}
.v4dock .ic.on{box-shadow:0 0 0 3px rgba(255,255,255,.85),0 0 26px 4px var(--g)}
#floatHost{position:absolute;inset:0;z-index:30;pointer-events:none}
#floatHost .scrim{position:absolute;inset:0;background:rgba(0,0,0,.35);pointer-events:auto;animation:v4fade .18s}
#floatHost .win{position:absolute;left:84px;width:600px;border-radius:30px;padding:24px;pointer-events:auto;background:linear-gradient(180deg,rgba(28,34,42,.94),rgba(13,17,22,.96));border:1.5px solid var(--b);box-shadow:0 30px 70px rgba(0,0,0,.7),0 0 30px color-mix(in srgb,var(--b) 30%,transparent),inset 0 1px 0 rgba(255,255,255,.1);color:#F2F5F9;animation:v4pop .22s}
#floatHost .wh{display:flex;align-items:center;gap:12px;margin-bottom:18px}
#floatHost .wh b{font-size:22px;font-weight:600}
#floatHost .wh small{display:block;color:#93A1B0;font-size:13px;margin-top:2px}
#floatHost .x{margin-left:auto;width:56px;height:56px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.08);cursor:pointer}
#floatHost .pill4{position:relative;height:74px;border-radius:40px;background:#12161b;box-shadow:inset 0 2px 6px rgba(0,0,0,.6);overflow:hidden;display:flex;align-items:center;padding:0 26px;gap:14px;cursor:pointer}
#floatHost .pill4 .f{position:absolute;inset:0 auto 0 0;border-radius:40px;background:linear-gradient(90deg,#b07a1c,#f0b43c);box-shadow:0 0 22px rgba(240,180,60,.35)}
#floatHost .pill4>*:not(.f){position:relative;pointer-events:none}
#floatHost .pill4 b{margin-left:auto;font-size:26px;font-weight:400}
#floatHost .chip{border-radius:20px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);padding:10px 16px;font-size:15px;cursor:pointer}
#floatHost .chip.on{border-color:#3d8bff;color:#cfe0ff;background:rgba(61,139,255,.12)}
#floatHost .tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:12px}
#floatHost .t4{border-radius:20px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);padding:14px 16px;cursor:pointer}
#floatHost .t4 small{display:block;font-size:11px;letter-spacing:1.8px;color:#8E9BAA;font-weight:600}
#floatHost .t4 b{display:block;font-size:24px;font-weight:400;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#floatHost .t4 b u{text-decoration:none;font-size:14px;color:#9AA6B4;margin-left:3px}
#floatHost .t4 .st{display:flex;align-items:center;gap:7px;font-size:13px;color:#A9B6C3;margin-top:4px;white-space:nowrap;overflow:hidden}
#floatHost .dot{width:9px;height:9px;border-radius:50%;flex:none}
#floatHost .ctl{width:84px;height:84px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.08);cursor:pointer}
#floatHost .ctl.main{width:108px;height:108px;background:#FF3B4E;box-shadow:0 0 24px rgba(255,59,78,.5)}
#floatHost .auto{height:3px;border-radius:2px;background:rgba(255,255,255,.08);margin-top:18px;overflow:hidden}
#floatHost .auto i{display:block;height:100%;background:#3d8bff;animation:v4auto 8s linear forwards}
@keyframes v4fade{from{opacity:0}}
@keyframes v4pop{from{opacity:0;transform:scale(.94)}}
@keyframes v4auto{from{width:100%}to{width:0}}
`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
  const PT = (cx, cy, r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
  const arc = (cx, cy, r, a0, a1) => { const [x0, y0] = PT(cx, cy, r, a0), [x1, y1] = PT(cx, cy, r, a1); return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
  let SPD = 0, SPDT = '–', LIM = 0, LIMT = '–', RPM = 0, RPMT = '–', SCOL = '#F4F7FA'; const MAX = 220;
  const A0 = 150, SW = 240, ang = v => A0 + SW * Math.min(v, MAX) / MAX;
  let days = [], TMP = '–°', TMPN = null, TMPS = '– °C', WXN = 'cloud', WXD = '', FEEL = '', WIND = '', PLACE = 'Poloha vozu', UPD = '', MAXMIN = '', TIME = '', DATE = '', SEC = 0, HH = 0, MM = 0, DSHORT = '';
  
  // --- ikony počasí ---
  function wi(k, s = 40, mono) {
    const sun = c => `<circle cx="20" cy="20" r="7.5" fill="${c}"/>${[0,45,90,135,180,225,270,315].map(a => { const [x0,y0]=PT(20,20,11,a),[x1,y1]=PT(20,20,14.5,a); return `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`; }).join('')}`;
    const cl = (c, o = 1) => `<path d="M12 33h17a7 7 0 0 0 0-14 9.5 9.5 0 0 0-18 2.2A6 6 0 0 0 12 33z" fill="${c}" opacity="${o}"/>`;
    const Y = mono || '#FFC531', Cc = mono || '#E8EEF5', G = mono || '#9FB0C2';
    let b = '';
    if (k === 'sun') b = sun(Y);
    if (k === 'pc') b = `<g transform="translate(-5 -6) scale(.8)">${sun(Y)}</g>` + cl(Cc);
    if (k === 'cloud') b = cl(G);
    if (k === 'rain') b = cl(G) + [14, 20, 26].map(x => `<path d="M${x} 36l-2 4" stroke="${mono || '#4FA3FF'}" stroke-width="2.2" stroke-linecap="round"/>`).join('');
    if (k === 'snow') b = cl(G) + [14, 20, 26].map(x => `<circle cx="${x}" cy="38" r="1.7" fill="${mono || '#fff'}"/>`).join('');
    return `<svg viewBox="0 0 40 42" width="${s}" height="${s}">${b}</svg>`;
  }
  
  // ================= RYCHLOMĚR =================
  function spdA() {
    const ticks = []; for (let v = 0; v <= MAX; v += 10) { const big = v % 40 === 0, [x0,y0] = PT(170,165,128,ang(v)), [x1,y1] = PT(170,165,big?112:120,ang(v)); ticks.push(`<path d="M${x0} ${y0}L${x1} ${y1}" stroke="#AFBACA" stroke-width="${big?3:1.5}" opacity="${big?.9:.5}"/>`); if (big) { const [tx,ty] = PT(170,165,96,ang(v)); ticks.push(`<text x="${tx}" y="${ty+5}" fill="#AFBACA" font-size="14" text-anchor="middle">${v}</text>`); } }
    return `<div class="w A" style="height:300px"><svg viewBox="0 0 340 300"><defs><linearGradient id="ga" x1="0" x2="1"><stop offset="0" stop-color="#2fe39a"/><stop offset=".7" stop-color="#ffd25a"/><stop offset="1" stop-color="#ff6a3d"/></linearGradient><filter id="gl"><feGaussianBlur stdDeviation="4"/></filter></defs>
    <path d="${arc(170,165,140,A0,A0+SW)}" stroke="rgba(255,255,255,.08)" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="${arc(170,165,140,A0,ang(SPD))}" stroke="url(#ga)" stroke-width="12" fill="none" stroke-linecap="round" filter="url(#gl)" opacity=".7"/>
    <path d="${arc(170,165,140,A0,ang(SPD))}" stroke="url(#ga)" stroke-width="10" fill="none" stroke-linecap="round"/>${ticks.join('')}
    <text x="170" y="182" fill="${SCOL}" font-size="78" font-weight="200" text-anchor="middle" class="num">${SPDT}</text><text x="170" y="208" fill="#9AA6B4" font-size="15" text-anchor="middle">km/h</text>
    <circle cx="170" cy="250" r="22" fill="#fff" stroke="#E5383B" stroke-width="6"/><text x="170" y="257" font-size="18" font-weight="700" text-anchor="middle" fill="#111">${LIMT}</text></svg></div>`;
  }
  function spdB() {
    const seg = []; const n = 44; for (let i = 0; i < n; i++) { const a0 = A0 + SW * i / n + .9, a1 = A0 + SW * (i + 1) / n - .9, on = (i + .5) / n * MAX <= SPD, c = i / n > .75 ? '#ff2a2a' : i / n > .55 ? '#ff7a1a' : '#ff3d3d';
      seg.push(`<path d="${arc(170,170,132,a0,a1)}" stroke="${on ? c : '#2a2b2f'}" stroke-width="20" fill="none" ${on ? 'filter="url(#gb)"' : ''}/>`); }
    const rp = RPM / 6000;
    return `<div class="w B" style="height:300px"><svg viewBox="0 0 340 300"><defs><filter id="gb"><feDropShadow dx="0" dy="0" stdDeviation="2.5" flood-color="#ff2020" flood-opacity=".8"/></filter></defs>${seg.join('')}
    <text x="168" y="178" fill="#fff" font-size="92" font-weight="700" font-style="italic" text-anchor="middle" class="num" font-family="Roboto Condensed">${SPDT}</text>
    <text x="170" y="204" fill="#ff4b4b" font-size="14" letter-spacing="3" text-anchor="middle" font-weight="700" font-family="Roboto Condensed">KM/H</text>
    <rect x="80" y="236" width="180" height="8" rx="4" fill="#26272b"/><rect x="80" y="236" width="${180*rp}" height="8" rx="4" fill="#ff2a2a"/>
    <text x="80" y="266" fill="#8d8f96" font-size="13" font-family="Roboto Condensed" letter-spacing="1.5">OTÁČKY</text><text x="260" y="266" fill="#fff" font-size="15" text-anchor="end" font-family="Roboto Condensed" font-weight="700">${RPMT} <tspan fill="#8d8f96" font-weight="400">ot/min</tspan></text>
    <g transform="translate(286 30)"><rect width="40" height="40" rx="8" fill="#fff"/><rect x="3" y="3" width="34" height="34" rx="6" fill="none" stroke="#d40000" stroke-width="4"/><text x="20" y="27" font-size="16" font-weight="700" text-anchor="middle" fill="#111" font-family="Roboto Condensed">${LIMT}</text></g></svg></div>`;
  }
  function spdC() {
    return `<div class="w C" style="height:300px;padding:26px 28px;display:flex;flex-direction:column;justify-content:space-between">
    <div style="display:flex;justify-content:space-between" class="cap"><span>Rychlost</span><span style="color:#5ad1ff">limit ${LIMT}</span></div>
    <div style="display:flex;align-items:baseline;gap:10px"><b class="num" style="font-size:150px;font-weight:200;line-height:.9;letter-spacing:-4px;color:${SCOL}">${SPDT}</b><span style="color:#7b8794;font-size:18px">km/h</span></div>
    <div><div style="position:relative;height:4px;background:#1c1f23;border-radius:2px"><div style="position:absolute;inset:0 auto 0 0;width:${SPD/MAX*100}%;background:#5ad1ff;border-radius:2px"></div><div style="position:absolute;left:${LIM/MAX*100}%;top:-6px;width:2px;height:16px;background:#fff"></div></div>
    <div style="display:flex;justify-content:space-between;color:#5d6773;font-size:12px;margin-top:8px"><span>0</span><span>${RPMT} ot/min</span><span>${MAX}</span></div></div></div>`;
  }
  function spdD() {
    const t = []; for (let v = 0; v <= MAX; v += 5) { const big = v % 20 === 0, mid = v % 10 === 0, [x0,y0] = PT(170,160,122,ang(v)), [x1,y1] = PT(170,160,big?102:mid?110:115,ang(v)); t.push(`<path d="M${x0} ${y0}L${x1} ${y1}" stroke="#f2f2f2" stroke-width="${big?3.2:mid?1.8:1}"/>`); if (big) { const [tx,ty] = PT(170,160,86,ang(v)); t.push(`<text x="${tx}" y="${ty+6}" fill="#f4f4f4" font-size="17" text-anchor="middle" font-family="Roboto Condensed">${v}</text>`); } }
    const a = ang(SPD), [nx, ny] = PT(170,160,118,a), [bx, by] = PT(170,160,-18,a);
    return `<div class="w D" style="height:300px"><svg viewBox="0 0 340 300"><defs><radialGradient id="dd" cx=".5" cy=".4"><stop offset="0" stop-color="#1d2126"/><stop offset="1" stop-color="#06080a"/></radialGradient>
    <linearGradient id="chr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".45" stop-color="#7f868e"/><stop offset=".55" stop-color="#c5cbd1"/><stop offset="1" stop-color="#5b6168"/></linearGradient></defs>
    <circle cx="170" cy="160" r="138" fill="url(#chr)"/><circle cx="170" cy="160" r="130" fill="url(#dd)"/>${t.join('')}
    <path d="${arc(170,160,126,ang(130),ang(MAX))}" stroke="#d62f1e" stroke-width="4" fill="none"/>
    <rect x="135" y="200" width="70" height="30" rx="5" fill="#120b02" stroke="#3a2a10"/><text x="170" y="222" fill="#ffb340" font-size="20" text-anchor="middle" font-family="Roboto Mono" class="num">${SPDT}</text>
    <path d="M${bx} ${by}L${nx} ${ny}" stroke="#ff7a00" stroke-width="5" stroke-linecap="round" style="filter:drop-shadow(0 0 4px #ff7a00)"/>
    <circle cx="170" cy="160" r="15" fill="url(#chr)"/><circle cx="170" cy="160" r="9" fill="#14171a"/>
    <text x="170" y="122" fill="#9aa0a6" font-size="12" text-anchor="middle" letter-spacing="2">km/h</text></svg></div>`;
  }
  function spdE() {
    const a1 = 135, sw = 270, v = SPD / MAX;
    return `<div class="w E" style="height:300px"><svg viewBox="0 0 340 300"><defs><linearGradient id="ge" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#36f1cd"/><stop offset=".5" stop-color="#7c5cff"/><stop offset="1" stop-color="#ff4fa3"/></linearGradient>
    <linearGradient id="gt" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#c9c2ff"/></linearGradient><filter id="ge2"><feGaussianBlur stdDeviation="7"/></filter></defs>
    <path d="${arc(170,152,118,a1,a1+sw)}" stroke="rgba(255,255,255,.12)" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="${arc(170,152,118,a1,a1+sw*v)}" stroke="url(#ge)" stroke-width="18" fill="none" stroke-linecap="round" filter="url(#ge2)" opacity=".85"/>
    <path d="${arc(170,152,118,a1,a1+sw*v)}" stroke="url(#ge)" stroke-width="14" fill="none" stroke-linecap="round"/>
    <text x="170" y="172" fill="url(#gt)" font-size="80" font-weight="300" text-anchor="middle" class="num">${SPDT}</text><text x="170" y="198" fill="rgba(255,255,255,.7)" font-size="14" text-anchor="middle" letter-spacing="2">KM/H</text>
    <g transform="translate(118 240)"><rect width="104" height="34" rx="17" fill="rgba(255,255,255,.14)" stroke="rgba(255,255,255,.25)"/><text x="52" y="22" fill="#fff" font-size="14" text-anchor="middle">limit ${LIMT} · ${RPMT} ot</text></g></svg></div>`;
  }
  
  // ================= POČASÍ =================
  function wxA() {
    return `<div class="w A" style="height:300px;padding:22px">
    <div style="display:flex;align-items:center;gap:16px"><b class="num" style="font-size:72px;font-weight:200;line-height:1">${TMP}</b>${wi(WXN,74)}<div><b style="font-size:20px;font-weight:500">${WXD}</b><div style="color:#9AA6B4;font-size:13px;margin-top:3px">${[FEEL ? 'pocitově ' + FEEL : '', WIND].filter(Boolean).join(' · ')}</div></div></div>
    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-top:22px">${days.map(d => `<div style="background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:10px 0;text-align:center"><div style="font-size:13px;color:#C8D2DE">${d[0]}</div><div style="display:grid;place-items:center;margin:6px 0">${wi(d[1],30)}</div><b style="font-size:16px;font-weight:500">${d[2]}°</b> <span style="color:#7d8a98;font-size:12px">${d[3]}°</span></div>`).join('')}</div>
    <div style="color:#7d8a98;font-size:12px;margin-top:12px">${[PLACE, UPD].filter(Boolean).join(' · ')}</div></div>`;
  }
  function wxB() {
    const nums = days.flatMap(d => [d[2], d[3]]).filter(v => typeof v === 'number'); const lo = nums.length ? Math.min(...nums) : 0, hi = Math.max(lo + 1, nums.length ? Math.max(...nums) : 1);
    return `<div class="w B" style="height:300px;padding:22px 22px 18px 26px">
    <div style="display:flex;justify-content:space-between;align-items:flex-start"><div><div style="font-family:'Roboto Condensed';color:#ff4b4b;letter-spacing:3px;font-size:13px;font-weight:700">POČASÍ</div><b class="num" style="font-family:'Roboto Condensed';font-size:84px;font-style:italic;font-weight:700;line-height:1">${TMP}</b></div>
    <div style="text-align:right">${wi(WXN,64)}<div style="font-family:'Roboto Condensed';font-size:16px;margin-top:2px">${WXD.toUpperCase()}</div><div style="color:#8d8f96;font-size:13px">${WIND}</div></div></div>
    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-top:16px;font-family:'Roboto Condensed'">${days.map(d => `<div style="text-align:center"><div style="font-size:13px;color:#8d8f96">${d[0].toUpperCase()}</div><div style="height:56px;position:relative;margin:6px auto;width:8px;background:#222327;border-radius:4px"><div style="position:absolute;left:0;right:0;border-radius:4px;background:linear-gradient(#ff3d3d,#ff8a3d);bottom:${typeof d[3] === 'number' ? (d[3]-lo)/(hi-lo)*100 : 0}%;top:${typeof d[2] === 'number' ? 100-(d[2]-lo)/(hi-lo)*100 : 100}%"></div></div><b style="font-size:16px">${d[2]}°</b><div style="font-size:12px;color:#8d8f96">${d[3]}°</div></div>`).join('')}</div></div>`;
  }
  function wxC() {
    return `<div class="w C" style="height:300px;padding:26px 28px;display:flex;flex-direction:column;justify-content:space-between">
    <div class="cap">${PLACE === 'Poloha vozu' ? 'Venku' : PLACE}</div>
    <div style="display:flex;align-items:center;gap:18px"><b class="num" style="font-size:110px;font-weight:200;line-height:.9;letter-spacing:-3px">${TMP}</b><div style="color:#9aa4ae;font-size:17px;line-height:1.5">${WXD}<br><span style="color:#5d6773;font-size:14px">${FEEL ? 'pocitově ' + FEEL : ''}</span></div></div>
    <div style="display:flex;justify-content:space-between;color:#cfd6dd;font-size:15px">${days.map(d => `<div style="text-align:center"><div style="color:#5d6773;font-size:12px;margin-bottom:6px">${d[0]}</div>${wi(d[1],24,'#8fd8ff')}<div style="margin-top:6px">${d[2]}°</div></div>`).join('')}</div></div>`;
  }
  function wxD() {
    // teploměr jako budík
    const tA = t => 150 + 240 * (t + 20) / 60; const t = TMPN == null ? -20 : Math.max(-20, Math.min(40, TMPN)); const [nx, ny] = PT(120,150,82,tA(t));
    const tk = []; for (let v = -20; v <= 40; v += 5) { const big = v % 10 === 0, [x0,y0] = PT(120,150,96,tA(v)), [x1,y1] = PT(120,150,big?84:90,tA(v)); tk.push(`<path d="M${x0} ${y0}L${x1} ${y1}" stroke="#eee" stroke-width="${big?2.4:1}"/>`); if (big) { const [tx,ty] = PT(120,150,72,tA(v)); tk.push(`<text x="${tx}" y="${ty+5}" fill="#ddd" font-size="12" text-anchor="middle" font-family="Roboto Condensed">${v}</text>`); } }
    return `<div class="w D" style="height:300px"><svg viewBox="0 0 340 300"><defs><linearGradient id="chr2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".45" stop-color="#7f868e"/><stop offset=".55" stop-color="#c5cbd1"/><stop offset="1" stop-color="#5b6168"/></linearGradient></defs>
    <circle cx="120" cy="150" r="110" fill="url(#chr2)"/><circle cx="120" cy="150" r="103" fill="#0b0d0f"/>${tk.join('')}
    <path d="${arc(120,150,99,tA(-20),tA(0))}" stroke="#3f8cff" stroke-width="4" fill="none"/>
    <path d="M120 150L${nx} ${ny}" stroke="#ff7a00" stroke-width="4" stroke-linecap="round"/><circle cx="120" cy="150" r="9" fill="url(#chr2)"/>
    <text x="120" y="205" fill="#ffb340" font-family="Roboto Mono" font-size="22" text-anchor="middle">${TMPS}</text>
    <g transform="translate(250 40)">${days.slice(0,4).map((d,i) => `<g transform="translate(0 ${i*58})"><text x="0" y="14" fill="#c9ced4" font-size="13" font-family="Roboto Condensed">${d[0]}</text><g transform="translate(22 -4)">${wi(d[1],28)}</g><text x="78" y="16" fill="#fff" font-size="15" text-anchor="end" font-family="Roboto Condensed">${d[2]}°</text><text x="78" y="32" fill="#8b9198" font-size="12" text-anchor="end">${d[3]}°</text></g>`).join('')}</g></svg></div>`;
  }
  function wxE() {
    return `<div class="w E" style="height:300px;padding:22px;background:linear-gradient(165deg,#3d9bff 0%,#2b6fe0 55%,#1d4fb0 100%);border-color:rgba(255,255,255,.3)">
    <div style="position:absolute;right:-10px;top:-14px;opacity:.95">${weatherBig()}</div>
    <div style="font-size:15px;opacity:.9">${PLACE}</div><b class="num" style="font-size:86px;font-weight:200;line-height:1.05">${TMP}</b><div style="font-size:17px">${WXD}</div><div style="font-size:13px;opacity:.8">${MAXMIN}</div>
    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:7px;margin-top:16px">${days.map(d => `<div style="background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.25);border-radius:16px;padding:8px 0;text-align:center;backdrop-filter:blur(6px)"><div style="font-size:12px">${d[0]}</div><div style="display:grid;place-items:center;margin:3px 0">${wi(d[1],24,'#fff')}</div><b style="font-size:14px;font-weight:500">${d[2]}°</b></div>`).join('')}</div></div>`;
  }
  function weatherBig() {
    return `<svg viewBox="0 0 160 130" width="170" height="138"><defs><radialGradient id="sunE" cx=".4" cy=".35"><stop offset="0" stop-color="#ffe066"/><stop offset="1" stop-color="#ffa800"/></radialGradient><linearGradient id="clE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfe2ff"/></linearGradient></defs>
    <circle cx="104" cy="44" r="30" fill="url(#sunE)"/><path d="M36 104h70a24 24 0 0 0 0-48 34 34 0 0 0-64 6A21 21 0 0 0 36 104z" fill="url(#clE)" opacity=".93" stroke="rgba(255,255,255,.6)"/></svg>`;
  }
  
  // ================= STAV VOZU =================
  const CARIMG = 'assets/car_407sw.png';
  let rowsCar = [], SUM = '', ALLOK = true, DOORS = null, VOLTS = null, COOL = null, NWARN = 0;
  const LVC = { ok: '#2fe39a', warn: '#ffb020', bad: '#ff3b30', none: '#5d6773', info: '#5ad1ff' };
  const DOORSPOTS = [['bonnet', 50, 12], ['frontLeft', 12, 40], ['frontRight', 88, 40], ['rearLeft', 12, 58], ['rearRight', 88, 58], ['tailgate', 50, 95]];
  function carDots(bars) {
    if (!DOORS) return '';
    return DOORSPOTS.map(([k, x, y]) => {
      const open = !!DOORS[k];
      if (bars) return open ? `<i style="position:absolute;left:${x}%;top:${y}%;width:${y < 20 || y > 90 ? 46 : 6}px;height:${y < 20 || y > 90 ? 6 : 46}px;transform:translate(-50%,-50%);border-radius:3px;background:#ff2a2a;box-shadow:0 0 12px #ff2a2a"></i>` : '';
      const c = open ? '#ff3b30' : '#2fe3c6';
      return `<i style="position:absolute;left:${x}%;top:${y}%;width:11px;height:11px;margin:-5px;border-radius:50%;background:${c};box-shadow:0 0 10px ${c}"></i>`;
    }).join('');
  }
  const CHIPI = ['M6 3h10l2 3v15H6zM14 12h1', 'M12 3a9 9 0 1 0 .01 0zM12 7v6M12 16v.5', 'M9 6a6 6 0 0 0 0 12h2V6zM15 7l5-2M15 12h6M15 17l5 2', 'M12 4l9 16H3zM12 10v4M12 17v.5', 'M13 3l-7 11h5l-1 7 7-11h-5z', 'M12 3v10M9 6h3M9 9h3M8 17a4 4 0 0 0 8 0 4 4 0 0 0-8 0z'];
  function carA() {
    return `<div class="w A" style="height:380px;padding:18px;display:grid;grid-template-columns:118px 1fr;gap:14px;align-items:center">
    <div style="position:relative"><img src="${CARIMG}" style="width:100%;display:block;margin:auto;filter:drop-shadow(0 10px 14px rgba(0,0,0,.6))">${carDots(false)}</div>
    <div><div class="cap" style="letter-spacing:4px;color:#d7dee6">MODEL 407</div><div style="color:${ALLOK ? '#7d8a98' : '#ff3b30'};font-size:12px;margin:3px 0 10px;white-space:nowrap;overflow:hidden">Peugeot 407 SW · ${SUM.charAt(0).toLowerCase() + SUM.slice(1)}</div>
    ${rowsCar.map(r => `<div style="display:flex;align-items:center;gap:9px;padding:8px 0;border-top:1px solid rgba(255,255,255,.07);font-size:13.5px;white-space:nowrap"><span class="dot" style="background:${LVC[r[2]]};box-shadow:0 0 8px ${LVC[r[2]]}"></span>${r[0]}<b style="margin-left:auto;font-weight:600;color:${r[2] === 'bad' ? '#ff3b30' : '#F4F7FA'}">${r[1]}</b></div>`).join('')}</div></div>`;
  }
  function carB() {
    return `<div class="w B" style="height:380px;padding:18px 18px 18px 22px;display:grid;grid-template-columns:112px 1fr;gap:12px">
    <div style="position:relative;align-self:center"><img src="${CARIMG}" style="width:100%;display:block;filter:drop-shadow(0 0 18px rgba(255,30,30,.25)) grayscale(.4)">${carDots(true)}</div>
    <div style="display:flex;flex-direction:column"><div style="font-family:'Roboto Condensed';color:#ff4b4b;letter-spacing:3px;font-size:13px;font-weight:700">STAV VOZU</div><div style="font-family:'Roboto Condensed';font-size:18px;font-weight:700;margin:2px 0 10px;line-height:1.15">${SUM}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;flex:1">${rowsCar.map((r, i) => { const bad = r[2] === 'bad'; return `<div style="background:#141518;border:1px solid ${bad ? '#ff2a2a' : '#26272b'};border-radius:10px;padding:9px 10px;font-family:'Roboto Condensed'"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="${bad ? '#ff3d3d' : '#9a9ca3'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${CHIPI[i]}"/></svg><div style="font-size:11px;color:#8d8f96;letter-spacing:1.5px;margin-top:4px">${r[3]}</div><b style="font-size:17px;color:${bad ? '#ff4b4b' : '#fff'}">${r[1].toUpperCase()}</b></div>`; }).join('')}</div></div></div>`;
  }
  function carC() {
    const open = DOORS && Object.values(DOORS).some(Boolean);
    return `<div class="w C" style="height:380px;padding:26px 28px;display:flex;gap:20px">
    <svg viewBox="0 0 100 220" width="70" style="flex:none"><path d="M30 12q20-10 40 0l8 30v130l-6 30q-22 8-44 0l-6-30V42z" fill="none" stroke="#3a4048" stroke-width="2"/><path d="M30 70h40M28 150h44M33 50q17-8 34 0" stroke="#3a4048" stroke-width="2" fill="none"/><circle cx="50" cy="110" r="4" fill="${open ? '#ff3b30' : '#5ad1ff'}"/></svg>
    <div style="flex:1;display:flex;flex-direction:column"><div class="cap">Vůz</div><div style="font-size:26px;font-weight:300;margin:8px 0 14px;line-height:1.15;color:${ALLOK || SUM === 'Bez dat z auta' ? '#fff' : '#ff3b30'}">${SUM}</div>
    ${rowsCar.map(r => `<div style="display:flex;justify-content:space-between;padding:7px 0;color:#7b8794;font-size:15px"><span>${r[0]}</span><span style="color:${r[2] === 'bad' ? '#ff3b30' : '#e8edf2'}">${r[1]}</span></div>`).join('')}</div></div>`;
  }
  function carD() {
    const open = DOORS && Object.values(DOORS).some(Boolean);
    const tl = [['#2fd36b', CHIPI[5], COOL != null && COOL >= 60 && COOL < 108], ['#ff3b30', CHIPI[1], rowsCar[1][2] === 'warn'], ['#2fd36b', CHIPI[2], rowsCar[2][2] === 'ok'], ['#ffb020', 'M4 8h16v11H4zM8 8V6M16 8V6M7 13h3M14 13h3M15.5 11.5v3', VOLTS != null && VOLTS < 12.2], ['#ff3b30', CHIPI[0], !!open], ['#ffb020', CHIPI[3], NWARN > 0]];
    const line = r => { const v = r[1].toUpperCase().replace('ZAVŘENÉ', 'ZAVŘ.').replace('OTEVŘENÉ', 'OTEVŘ.').replace(',', '.'); return `<span style="color:${r[2] === 'bad' ? '#ff6a3d' : '#ffb340'}">${r[3]} ${'.'.repeat(Math.max(2, 21 - r[3].length - v.length))} ${v}</span>`; };
    return `<div class="w D" style="height:380px;padding:20px">
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">${tl.map(t => `<div style="height:74px;border-radius:12px;background:#07090a;display:grid;place-items:center;box-shadow:inset 0 2px 8px #000"><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="${t[2] ? t[0] : '#2a2d31'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="${t[2] ? `filter:drop-shadow(0 0 6px ${t[0]})` : ''}"><path d="${t[1]}"/></svg></div>`).join('')}</div>
    <div style="margin-top:16px;border-radius:10px;background:#120b02;border:1px solid #3a2a10;padding:14px 16px;font-family:'Roboto Mono';color:#ffb340;font-size:16px;line-height:1.7;box-shadow:inset 0 0 20px rgba(255,140,0,.08);white-space:pre">${[rowsCar[0], rowsCar[4], rowsCar[5], rowsCar[3]].map(line).join('<br>')}</div></div>`;
  }
  function carE() {
    const ring = (v, c, l, t) => `<div style="text-align:center"><svg viewBox="0 0 64 64" width="70" height="70"><circle cx="32" cy="32" r="26" stroke="rgba(255,255,255,.15)" stroke-width="6" fill="none"/><circle cx="32" cy="32" r="26" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="${163 * Math.max(0, Math.min(1, v))} 200" transform="rotate(-90 32 32)" style="filter:drop-shadow(0 0 4px ${c})"/><text x="32" y="37" fill="#fff" font-size="13" text-anchor="middle">${t}</text></svg><div style="font-size:12px;opacity:.75;margin-top:2px">${l}</div></div>`;
    const open = DOORS && Object.values(DOORS).some(Boolean);
    return `<div class="w E" style="height:380px;padding:18px;display:grid;grid-template-columns:120px 1fr;gap:12px;align-items:center">
    <div style="position:relative;height:320px;display:flex;align-items:center"><div style="position:absolute;inset:20% 10%;background:radial-gradient(closest-side,rgba(124,92,255,.55),transparent);filter:blur(10px)"></div><div style="position:relative;width:100%"><img src="${CARIMG}" style="width:100%;display:block">${open ? carDots(false) : ''}</div></div>
    <div><div style="font-size:13px;opacity:.75">Peugeot 407 SW</div><div style="font-size:24px;font-weight:300;margin:4px 0 14px">${ALLOK && SUM === 'Vše v pořádku' ? 'Připraveno k jízdě' : SUM}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">${ring(VOLTS == null ? 0 : (VOLTS - 11) / 4, '#36f1cd', 'Napětí', VOLTS == null ? '–' : decimal(VOLTS))}${ring(COOL == null ? 0 : COOL / 120, '#7c5cff', 'Motor', COOL == null ? '–' : COOL + '°')}${ring(DOORS ? 1 : 0, open ? '#ff4fa3' : '#36f1cd', 'Dveře', !DOORS ? '–' : open ? 'OTEV.' : 'OK')}${ring(rowsCar[3][2] === 'none' ? 0 : 1, NWARN ? '#ff3b30' : '#ff4fa3', 'Výstrahy', rowsCar[3][2] === 'none' ? '–' : NWARN)}</div></div></div>`;
  }
  
  // ================= HODINY =================
  function clkA() { return `<div class="w A" style="height:170px;padding:20px 24px;display:flex;align-items:center;gap:20px"><div style="flex:1"><b class="num" style="font-size:76px;font-weight:200;line-height:1">${TIME}</b><div style="color:#C8D2DE;font-size:16px;margin-top:4px">${DATE}</div></div><div style="border-left:1px solid rgba(255,255,255,.1);padding-left:18px;text-align:center">${wi(WXN, 56)}<b style="font-size:22px;font-weight:300">${TMP}</b></div></div>`; }
  function clkB() { return `<div class="w B" style="height:170px;padding:18px 24px 18px 28px;font-family:'Roboto Condensed'"><div style="color:#ff4b4b;letter-spacing:3px;font-size:13px;font-weight:700">${DSHORT.toUpperCase()}</div><b class="num" style="font-size:88px;font-style:italic;font-weight:700;line-height:1">${TIME}<span style="font-size:34px;color:#ff3d3d">:${pad2(SEC)}</span></b><div style="height:4px;background:#222327;border-radius:2px;margin-top:6px"><div style="width:${SEC / 59 * 100}%;height:100%;background:#ff2a2a;border-radius:2px"></div></div></div>`; }
  function clkC() { return `<div class="w C" style="height:170px;padding:22px 28px;display:flex;flex-direction:column;justify-content:center"><b class="num" style="font-size:96px;font-weight:200;line-height:.95;letter-spacing:-3px">${TIME}</b><div style="color:#5d6773;font-size:15px;margin-top:6px">${DATE}${TMPN != null ? ' · ' + TMP : ''}</div></div>`; }
  function clkD() {
    const ha = (HH % 12 + MM / 60) * 30 - 90, ma = (MM + SEC / 60) * 6 - 90, sa = SEC * 6 - 90; const tk = []; for (let i = 0; i < 60; i++) { const big = i % 5 === 0, [x0,y0] = PT(80,80,64,i*6), [x1,y1] = PT(80,80,big?54:60,i*6); tk.push(`<path d="M${x0} ${y0}L${x1} ${y1}" stroke="#eee" stroke-width="${big?2.6:.8}"/>`); }
    const [hx,hy] = PT(80,80,34,ha), [mx,my] = PT(80,80,52,ma), [sx,sy] = PT(80,80,58,sa), [sx0,sy0] = PT(80,80,-10,sa);
    return `<div class="w D" style="height:170px;padding:5px 20px;display:flex;align-items:center;gap:18px"><svg viewBox="0 0 160 160" width="160"><defs><linearGradient id="chr3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".45" stop-color="#7f868e"/><stop offset=".55" stop-color="#c5cbd1"/><stop offset="1" stop-color="#5b6168"/></linearGradient></defs><circle cx="80" cy="80" r="74" fill="url(#chr3)"/><circle cx="80" cy="80" r="68" fill="#0b0d0f"/>${tk.join('')}<path d="M80 80L${hx} ${hy}" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M80 80L${mx} ${my}" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M${sx0} ${sy0}L${sx} ${sy}" stroke="#ff7a00" stroke-width="1.5" stroke-linecap="round"/><circle cx="80" cy="80" r="5" fill="#ff7a00"/></svg>
    <div><div style="font-family:'Roboto Mono';color:#ffb340;font-size:30px;background:#120b02;border:1px solid #3a2a10;border-radius:8px;padding:6px 12px;text-shadow:0 0 8px rgba(255,160,40,.5)">${TIME}</div><div style="color:#c9ced4;font-size:14px;margin-top:10px">${DSHORT}${TMPN != null ? ' · ' + TMPS : ''}</div></div></div>`;
  }
  function clkE() { return `<div class="w E" style="height:170px;padding:20px 24px;display:flex;flex-direction:column;justify-content:center"><b class="num" style="font-size:84px;font-weight:300;line-height:1;background:linear-gradient(90deg,#fff,#b9a8ff 60%,#7ff3dd);-webkit-background-clip:text;background-clip:text;color:transparent">${TIME}</b><div style="font-size:16px;opacity:.8;margin-top:6px">${DATE}${TMPN != null ? ' · ' + TMP + ' ' + WXD.toLowerCase() : ''}</div></div>`; }
  
  // ================= PALUBNÍ POČÍTAČ =================
  let T = [], TRIPN = 1, INST = '–', RANGE = '–', AVGN = 0, TPARTS = [0, 0, 0];
  const tchip = (n, col) => TRIPN === n ? `<span style="border:1.5px solid ${col};color:${col};border-radius:10px;padding:5px 12px;font-size:13px;font-weight:600;box-shadow:0 0 10px ${col}55">Trip ${n}</span>` : `<span style="color:${col};opacity:.7;padding:5px 12px;font-size:13px;font-weight:600">Trip ${n}</span>`;
  function tripA() { return `<div class="w A" style="height:240px;padding:20px 22px"><div style="display:flex;justify-content:space-between;align-items:center"><span class="cap" style="color:#d7dee6">Palubní počítač</span><div style="display:flex;gap:6px">${tchip(1, '#2fe39a')}${tchip(2, '#7aa6ff')}</div></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);margin-top:22px">${T.map(t => `<div><div style="color:#9AA6B4;font-size:13px">${t[0]}</div><b class="num" style="font-size:38px;font-weight:300">${t[1]}</b> <span style="color:#7d8a98;font-size:13px">${t[2]}</span></div>`).join('')}</div>
    <div style="display:flex;justify-content:space-between;border-top:1px solid rgba(255,255,255,.08);margin-top:20px;padding-top:14px;font-size:14px;color:#C8D2DE"><span>Okamžitě <b style="color:#fff">${INST} l</b></span><span>Dojezd <b style="color:#fff">${RANGE} km</b></span></div></div>`; }
  function tripB() { return `<div class="w B" style="height:240px;padding:18px 20px 18px 26px;font-family:'Roboto Condensed'"><div style="display:flex;justify-content:space-between"><span style="color:#ff4b4b;letter-spacing:3px;font-size:13px;font-weight:700">TRIP ${TRIPN}</span><span style="color:#8d8f96;font-size:13px">DOJEZD <b style="color:#fff;font-size:16px">${RANGE} KM</b></span></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:16px">${T.map((t,i) => `<div><b class="num" style="font-size:46px;font-style:italic;font-weight:700;line-height:1">${t[1]}</b><div style="font-size:13px;color:#8d8f96;letter-spacing:1px;margin-top:4px">${t[2].toUpperCase()}</div><div style="height:4px;background:#222327;margin-top:10px;border-radius:2px"><div style="height:100%;width:${Math.round(Math.max(0, Math.min(1, TPARTS[i])) * 100)}%;background:#ff2a2a;border-radius:2px"></div></div><div style="font-size:12px;color:#6d6f76;margin-top:6px">${t[0].toUpperCase()}</div></div>`).join('')}</div>
    <div style="margin-top:14px;font-size:13px;color:#8d8f96">OKAMŽITĚ <b style="color:#fff;font-size:15px">${INST} L/100</b></div></div>`; }
  function tripC() { return `<div class="w C" style="height:240px;padding:24px 28px"><div class="cap"><span style="color:${TRIPN === 1 ? '#93A1B0' : '#3a4048'}">Trip 1</span> <span style="color:${TRIPN === 2 ? '#93A1B0' : '#3a4048'};margin-left:10px">Trip 2</span></div>${[...T, ['Dojezd', RANGE, 'km']].map(t => `<div style="display:flex;justify-content:space-between;align-items:baseline;padding:9px 0;border-bottom:1px solid #15171a"><span style="color:#7b8794;font-size:15px">${t[0]}</span><span><b class="num" style="font-size:24px;font-weight:300">${t[1]}</b> <span style="color:#5d6773;font-size:13px">${t[2]}</span></span></div>`).join('')}</div>`; }
  function tripD() { return `<div class="w D" style="height:240px;padding:18px"><div style="height:100%;border-radius:10px;background:#120b02;border:1px solid #3a2a10;box-shadow:inset 0 0 26px rgba(255,140,0,.1);padding:14px 18px;font-family:'Roboto Mono';color:#ffb340">
    <div style="display:flex;justify-content:space-between;font-size:13px"><span style="opacity:${TRIPN === 1 ? .9 : .45}">${TRIPN === 1 ? '▮ ' : ''}TRIP 1</span><span style="opacity:${TRIPN === 2 ? .9 : .45}">${TRIPN === 2 ? '▮ ' : ''}TRIP 2</span></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);margin-top:14px;text-align:center">${T.map(t => `<div><b class="num" style="font-size:34px;font-weight:400;text-shadow:0 0 8px rgba(255,160,40,.6)">${String(t[1]).replace(',', '.')}</b><div style="font-size:12px;opacity:.75">${t[2]}</div></div>`).join('')}</div>
    <div style="margin-top:16px;font-size:14px;display:flex;justify-content:space-between;border-top:1px dashed #5a3e12;padding-top:10px"><span>OKAMŽ. ${INST.replace(',', '.')} L</span><span>DOJEZD ${RANGE} KM</span></div></div></div>`; }
  function tripE() {
    return `<div class="w E" style="height:240px;padding:18px 20px;display:grid;grid-template-columns:130px 1fr;gap:16px;align-items:center">
    <svg viewBox="0 0 120 120" width="130"><defs><linearGradient id="gt2" x1="0" x2="1"><stop offset="0" stop-color="#36f1cd"/><stop offset="1" stop-color="#7c5cff"/></linearGradient></defs><circle cx="60" cy="60" r="48" stroke="rgba(255,255,255,.14)" stroke-width="10" fill="none"/><circle cx="60" cy="60" r="48" stroke="url(#gt2)" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="${302 * Math.max(0, Math.min(1, AVGN / 10))} 400" transform="rotate(-90 60 60)" style="filter:drop-shadow(0 0 6px #7c5cff)"/><text x="60" y="64" fill="#fff" font-size="26" text-anchor="middle" font-weight="300">${T[1] ? T[1][1] : '–'}</text><text x="60" y="82" fill="rgba(255,255,255,.7)" font-size="10" text-anchor="middle">l/100 km</text></svg>
    <div><div style="display:flex;gap:6px;margin-bottom:12px"><span style="${TRIPN === 1 ? 'background:rgba(255,255,255,.22);' : 'opacity:.6;'}border-radius:999px;padding:5px 12px;font-size:13px;white-space:nowrap">Trip 1</span><span style="${TRIPN === 2 ? 'background:rgba(255,255,255,.22);' : 'opacity:.6;'}border-radius:999px;padding:5px 12px;font-size:13px;white-space:nowrap">Trip 2</span></div>
    ${[T[0], T[2], ['Dojezd', RANGE, 'km'], ['Okamžitě', INST, 'l/100']].map(t => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;font-size:14px;white-space:nowrap"><span style="opacity:.75">${t[0]}</span><b style="font-weight:500">${t[1]} <span style="opacity:.6;font-weight:400;font-size:12px">${t[2]}</span></b></div>`).join('')}</div></div>`;
  }

  // ---------------- data pro styly (stejná logika jako Styles.kt) ----------------
  const WX_DESC = { 0: 'Jasno', 1: 'Skoro jasno', 2: 'Polojasno', 3: 'Zataženo', 45: 'Mlha', 48: 'Mlha', 51: 'Mrholení', 53: 'Mrholení', 55: 'Mrholení', 56: 'Mrznoucí mrholení', 57: 'Mrznoucí mrholení', 61: 'Slabý déšť', 63: 'Déšť', 65: 'Silný déšť', 66: 'Mrznoucí déšť', 67: 'Mrznoucí déšť', 71: 'Slabé sněžení', 73: 'Sněžení', 75: 'Silné sněžení', 77: 'Sněhová zrna', 80: 'Přeháňky', 81: 'Přeháňky', 82: 'Silné přeháňky', 85: 'Sněhové přeháňky', 86: 'Sněhové přeháňky', 95: 'Bouřka', 96: 'Bouřka s kroupami', 99: 'Bouřka s kroupami' };
  const describe = c => c == null ? 'Bez údajů' : (WX_DESC[c] || 'Počasí');
  const wxk = c => c == null ? 'cloud' : [0, 1].includes(c) ? 'sun' : c === 2 ? 'pc' : [3, 45, 48].includes(c) ? 'cloud' : [71, 73, 75, 77, 85, 86].includes(c) ? 'snow' : 'rain';
  const deg = v => v == null ? '–°' : (Math.round(v) + '°').replace('-', '−');
  const signed = v => { if (v == null) return '– °C'; const r = Math.round(v); return (r > 0 ? '+' + r : String(r).replace('-', '−')) + ' °C'; };

  /** Simulace OBD adaptéru (sandbox nemá auto): podle režimu dat. */
  function obd() {
    const m = S.prefs.dataMode, v = GPS.speed == null ? 0 : GPS.speed;
    if (m === 'off') return { connected: false };
    if (m === 'snapshot') return { connected: true, rpm: 2400, speedKmh: v, coolantC: 89, intakeC: 14, mapKpa: 118, loadPct: 42, throttlePct: 23, volts: 14.1 };
    return { connected: true, rpm: Math.round(800 + v * 28), speedKmh: v, coolantC: 88, intakeC: 16, mapKpa: Math.round(95 + v * 0.4), loadPct: Math.round(20 + v * 0.4), throttlePct: Math.round(10 + v * 0.25), volts: 14.1 };
  }

  function setSpeed() {
    const o = obd(), v = GPS.speed != null ? GPS.speed : o.speedKmh;
    SPD = v == null ? 0 : Math.max(0, Math.min(MAX, v)); SPDT = v == null ? '–' : String(Math.round(v));
    LIM = SpeedLimit.value || 0; LIMT = SpeedLimit.value ? String(SpeedLimit.value) : '–';
    RPM = o.rpm || 0; RPMT = o.rpm != null ? String(o.rpm) : '–';
    SCOL = v == null ? '#F4F7FA' : speedColor(v, '#F4F7FA');
  }
  function setWeather() {
    const w = Weather, now = new Date();
    TMPN = w.tempC; TMP = deg(w.tempC); TMPS = signed(w.tempC); WXN = wxk(w.code); WXD = w.tempC == null && w.error ? w.error : describe(w.code);
    FEEL = ''; WIND = ''; PLACE = w.place || 'Poloha vozu'; UPD = w.at ? 'aktualizováno ' + hm(w.at) : '';
    const ds = (w.days || []).slice(0, 5);
    days = ds.map(d => [cap(DAYS_SHORT[d.date.getDay()]), wxk(d.code), d.maxC == null ? '–' : Math.round(d.maxC), d.minC == null ? '–' : Math.round(d.minC)]);
    MAXMIN = ds[0] ? `max ${deg(ds[0].maxC)} · min ${deg(ds[0].minC)}` : '';
    TIME = timeText(now, false); DATE = dateText(now); SEC = now.getSeconds(); HH = now.getHours(); MM = now.getMinutes();
    DSHORT = cap(DAYS_SHORT[now.getDay()]) + ' ' + now.getDate() + '. ' + (now.getMonth() + 1) + '.';
  }
  function setCar() {
    const c = CAR, o = obd(), d = c.doors || null;
    const names = { frontLeft: 'levé přední dveře', frontRight: 'pravé přední dveře', rearLeft: 'levé zadní dveře', rearRight: 'pravé zadní dveře', tailgate: 'pátá dveře', bonnet: 'kapota' };
    const open = d ? Object.keys(names).filter(k => d[k]).map(k => names[k]) : [];
    const volts = c.volts != null ? c.volts : o.volts, cool = o.coolantC, warns = (c.warnings || []).length;
    DOORS = c.linked ? (d || {}) : null; VOLTS = volts == null ? null : volts; COOL = cool == null ? null : cool; NWARN = warns;
    rowsCar = [
      !DOORS ? ['Dveře', '–', 'none', 'DVEŘE'] : !open.length ? ['Dveře', 'zavřené', 'ok', 'DVEŘE'] : ['Dveře', open.length === 1 ? 'otevřené' : 'otevřené ' + open.length, 'bad', 'DVEŘE'],
      c.handbrake === true ? ['Ruční brzda', 'zatažená', 'warn', 'BRZDA'] : c.handbrake === false ? ['Ruční brzda', 'uvolněná', 'ok', 'BRZDA'] : ['Ruční brzda', '–', 'none', 'BRZDA'],
      c.headlights === true ? ['Světla', 'zapnutá', 'ok', 'SVĚTLA'] : c.headlights === false ? ['Světla', 'vypnutá', 'info', 'SVĚTLA'] : ['Světla', '–', 'none', 'SVĚTLA'],
      !c.linked ? ['Výstrahy', '–', 'none', 'VÝSTRAHY'] : !warns ? ['Výstrahy', 'žádné', 'ok', 'VÝSTRAHY'] : ['Výstrahy', String(warns), 'bad', 'VÝSTRAHY'],
      volts == null ? ['Napětí', '– V', 'none', 'NAPĚTÍ'] : [ 'Napětí', decimal(volts) + ' V', volts < 11.8 ? 'bad' : volts < 12.2 ? 'warn' : 'ok', 'NAPĚTÍ'],
      cool == null ? ['Motor', '– °C', 'none', 'MOTOR'] : ['Motor', cool + ' °C', cool >= 108 ? 'bad' : cool < 60 ? 'info' : 'ok', 'MOTOR']
    ];
    SUM = open.length === 1 ? cap(open[0]) + (open[0] === 'kapota' ? ' otevřená' : ' otevřené') : open.length > 1 ? `Otevřeno: ${open.length}×`
      : warns === 1 ? ((S.warningLabels || {})[c.warnings[0]] || 'Auto hlásí výstrahu') : warns > 1 ? `Výstrahy: ${warns}`
      : volts != null && volts < 11.8 ? 'Nízké napětí baterie' : cool != null && cool >= 108 ? 'Vysoká teplota motoru'
      : !c.linked && !o.connected ? 'Bez dat z auta' : 'Vše v pořádku';
    ALLOK = !rowsCar.some(r => r[2] === 'bad') && (c.linked || o.connected);
  }
  const tripPage = {};
  function setTrip(id) {
    const n = tripPage[id] || 1; TRIPN = n;
    const tp = (n === 1 ? CAR.trip1 : CAR.trip2) || {};
    T = [['Vzdálenost', tp.distanceKm != null ? tp.distanceKm : '–', 'km'], ['Průměr', tp.avgL100 != null ? decimal(tp.avgL100) : '–', 'l/100'], ['Rychlost', tp.avgKmh != null ? tp.avgKmh : '–', 'km/h']];
    INST = CAR.instantL100 != null ? decimal(CAR.instantL100) : '–'; RANGE = CAR.rangeKm != null ? String(CAR.rangeKm) : '–';
    AVGN = tp.avgL100 || 0; TPARTS = [(tp.distanceKm || 0) / 1000, (tp.avgL100 || 0) / 12, (tp.avgKmh || 0) / 130];
  }

  const LETTERS = ['', 'A', 'B', 'C', 'D', 'E'];
  const NAMES = ['Původní', 'A · Meridian', 'B · Carbon Sport', 'C · Minimal', 'D · Chrom klasik', 'E · Aurora sklo'];
  const REF = { SPEED_GAUGE: 300, WEATHER: 300, DOORS: 380, CLOCK: 170, TRIP_COMPUTER: 240 };
  const FN = {
    SPEED_GAUGE: [null, spdA, spdB, spdC, spdD, spdE], WEATHER: [null, wxA, wxB, wxC, wxD, wxE], DOORS: [null, carA, carB, carC, carD, carE],
    CLOCK: [null, clkA, clkB, clkC, clkD, clkE], TRIP_COMPUTER: [null, tripA, tripB, tripC, tripD, tripE]
  };
  /** Widget ve stylu A–E: rámeček vyplní buňku, návrh (340 px) se zvětší nebo zmenší, aby se vešel. */
  function styled(type, c, W, H, pv) {
    const look = c.look, refH = REF[type];
    if (type === 'SPEED_GAUGE') setSpeed();
    if (type === 'WEATHER' || type === 'CLOCK') setWeather();
    if (type === 'DOORS') setCar();
    if (type === 'TRIP_COMPUTER') setTrip(c.id);
    const s = Math.max(0.2, Math.min(W / 340, H / refH));
    const act = pv ? '' : type === 'SPEED_GAUGE' || type === 'DOORS' ? 'panel:CAR' : type === 'WEATHER' ? 'weather' : type === 'TRIP_COMPUTER' ? 'trip4:' + c.id : '';
    const fill = type === 'WEATHER' && look === 5 ? 'background:linear-gradient(165deg,#3d9bff 0%,#2b6fe0 55%,#1d4fb0 100%);border-color:rgba(255,255,255,.3)' : '';
    return `<div class="v4${act ? ' clickable' : ''}" ${act ? `data-act="${act}"` : ''} style="width:${W}px;height:${H}px"><div class="frame w ${LETTERS[look]}" style="width:${W}px;height:${H}px;${fill}"></div>` +
      `<div class="inner" style="left:${(W - 340 * s) / 2}px;top:${(H - refH * s) / 2}px;transform:scale(${s})">${FN[type][look]()}</div></div>`;
  }
  for (const t of Object.keys(FN)) {
    const base = W_RENDER[t];
    W_RENDER[t] = (c, W, H, pv) => c.look >= 1 && c.look <= 5 ? styled(t, c, W, H, pv) : base(c, W, H, pv);
  }

  // ---------------- nové widgety (Widgets.kt 4.0) ----------------
  CATEGORIES.DOCK = 'Dok a okna';
  Object.assign(WT, {
    PHONE_DIAL4: ['Rychlá volba 4×', 'Čtyři kontakty v zelených kruzích (jako v Meridianu), volání jedním klepnutím', 'PHONE', 1, 7, 1, 2],
    DOCK_PHONE: ['Dok: Telefon', 'Ikona, která otevře plovoucí okno s rychlou volbou a kontakty', 'DOCK', 1, 3, 1, 1],
    DOCK_MUSIC: ['Dok: YouTube Music', 'Ikona, která otevře plovoucí okno přehrávače', 'DOCK', 1, 3, 1, 1],
    DOCK_NAV: ['Dok: Navigace', 'Ikona, která otevře Mapy.com v plovoucím okně (podržením zavřeš)', 'DOCK', 1, 3, 1, 1],
    DOCK_WEATHER: ['Dok: Počasí', 'Ikona, která otevře plovoucí okno s předpovědí', 'DOCK', 1, 3, 1, 1],
    OBD_ALL: ['Motor (OBD)', 'Otáčky, teploty, zatížení, plyn a tlak v sání najednou', 'VEHICLE', 2, 4, 2, 2],
    M_RPM: ['Otáčky', 'Otáčky motoru z OBD na oblouku', 'VEHICLE', 1, 3, 1, 2],
    M_COOLANT: ['Teplota motoru', 'Teplota chladicí kapaliny z OBD', 'VEHICLE', 1, 3, 1, 2],
    M_INTAKE: ['Teplota sání', 'Teplota nasávaného vzduchu z OBD', 'VEHICLE', 1, 3, 1, 2],
    M_LOAD: ['Zatížení motoru', 'Vypočtené zatížení motoru z OBD', 'VEHICLE', 1, 3, 1, 2],
    M_THROTTLE: ['Plyn', 'Poloha škrticí klapky z OBD', 'VEHICLE', 1, 3, 1, 2],
    M_BOOST: ['Tlak v sání', 'Absolutní tlak v sání (plnicí tlak) z OBD', 'VEHICLE', 1, 3, 1, 2],
    M_INSTANT: ['Okamžitá spotřeba', 'Okamžitá spotřeba z palubního počítače (CAN box)', 'VEHICLE', 1, 3, 1, 2],
    M_RANGE: ['Dojezd', 'Dojezd z palubního počítače (CAN box)', 'VEHICLE', 1, 3, 1, 2]
  });

  const GREEN = '#3DDC84';
  W_RENDER.PHONE_DIAL4 = (c, W, H, pv) => {
    const vertical = H >= W, label = 18, cell = (vertical ? H : W) / 4;
    const disc = Math.max(28, Math.min(vertical ? W * 0.86 : H - label - 6, cell - label - 8, 96));
    const item = i => {
      const k = S.quickDial[i];
      return `<div class="col" style="align-items:center;gap:4px;width:${vertical ? W : cell}px"><div class="rbtn ${pv ? '' : 'clickable'}" ${pv ? '' : `data-act="dial:${i}" data-long="dialedit:${i}"`} style="width:${disc}px;height:${disc}px;background:radial-gradient(circle at 50% 30%,#1d3a2c,#0c1712 70%);box-shadow:0 0 0 3px ${k ? GREEN : 'rgba(61,220,132,.55)'},0 0 16px 3px rgba(61,220,132,.35)">${k ? `<span style="color:#D9FFE9;font-size:${disc * 0.34}px;font-weight:600">${esc(initials(k.name))}</span>` : icon('add', disc * 0.36, GREEN)}</div><div class="nowrap" style="color:${k ? '#D6E3DB' : '#93A1B0'};font-size:13px;max-width:100%;overflow:hidden;text-overflow:ellipsis">${esc(k ? k.name : 'Volné')}</div></div>`;
    };
    return `<div class="${vertical ? 'col' : 'row'}" style="position:absolute;inset:0;justify-content:space-evenly;align-items:center">${[0, 1, 2, 3].map(item).join('')}</div>`;
  };

  const ICON = {
    PHONE: `<svg viewBox="0 0 100 100"><defs><radialGradient id="ip4" cx=".5" cy=".3"><stop offset="0" stop-color="#8fe85a"/><stop offset="1" stop-color="#4cbf22"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#ip4)"/><path d="M33 24c3-2 6-1 8 2l5 8c1 2 1 5-1 7l-3 3c3 7 8 12 15 15l3-3c2-2 5-2 7-1l8 5c3 2 4 5 2 8l-3 4c-3 4-8 5-13 3-16-6-28-18-34-34-2-5-1-10 3-13z" fill="#fff"/></svg>`,
    MUSIC: `<svg viewBox="0 0 100 100"><defs><radialGradient id="im4" cx=".5" cy=".3"><stop offset="0" stop-color="#ff3b4e"/><stop offset="1" stop-color="#e0001b"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#im4)"/><circle cx="50" cy="50" r="25" fill="none" stroke="#fff" stroke-width="4"/><path d="M43 38v24l20-12z" fill="#fff"/></svg>`,
    NAV: `<svg viewBox="0 0 100 100"><defs><linearGradient id="in4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2f36"/><stop offset="1" stop-color="#14171b"/></linearGradient></defs><rect width="100" height="100" fill="url(#in4)"/><g stroke="#3b424b" stroke-width="5" fill="none"><path d="M0 30h100M0 72h100M28 0v100M74 0v100"/></g><rect x="36" y="38" width="12" height="10" fill="#2f5a3a"/><rect x="80" y="80" width="14" height="14" fill="#2f5a3a"/><rect x="6" y="80" width="14" height="12" fill="#2f5a3a"/><path d="M0 52c20-4 30 6 50 0s30-8 50-2" stroke="#d9a520" stroke-width="5" fill="none"/><g transform="translate(50 50)"><path d="M0 34C-6 22-22 8-22-8a22 22 0 0 1 44 0C22 8 6 22 0 34z" fill="#3a8bff"/><path d="M0 34C-6 22-22 8-22-8 -22-14-19-20-15-24L0-6z" fill="#2fb34f"/><path d="M-15-24a22 22 0 0 1 22-7L0-6z" fill="#ff4a3a"/><path d="M7-31a22 22 0 0 1 15 23H0z" fill="#ffc21a"/><circle cx="0" cy="-8" r="8" fill="#1b1f24"/></g></svg>`,
    WEATHER: `<svg viewBox="0 0 100 100"><defs><linearGradient id="iw4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#46a6ff"/><stop offset="1" stop-color="#1f6fe6"/></linearGradient><radialGradient id="iws4" cx=".4" cy=".35"><stop offset="0" stop-color="#ffd84a"/><stop offset="1" stop-color="#ffa400"/></radialGradient><linearGradient id="iwc4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f9ff"/><stop offset="1" stop-color="#b9d6ff"/></linearGradient></defs><rect width="100" height="100" fill="url(#iw4)"/><circle cx="63" cy="40" r="18" fill="url(#iws4)"/><path d="M26 74h40a15 15 0 0 0 0-30 21 21 0 0 0-40 4 13 13 0 0 0 0 26z" fill="url(#iwc4)" opacity=".92"/></svg>`
  };
  const GLOW = { PHONE: '#3DDC84', MUSIC: '#FF3B4E', NAV: '#4FA3FF', WEATHER: '#FFC531' };
  for (const k of Object.keys(ICON)) {
    W_RENDER['DOCK_' + k] = (c, W, H, pv) => {
      const side = Math.min(W, H) * 0.84, round = k === 'PHONE' || k === 'MUSIC';
      const on = k === 'NAV' ? !!S.mapyWin : U.float === k;
      const act = pv ? '' : k === 'NAV' ? 'data-act="dnav" data-long="dnavoff"' : `data-act="float:${k}"`;
      return `<div class="v4dock"><div class="ic${on ? ' on' : ''}" ${act} style="--g:${GLOW[k]};width:${side}px;height:${side}px;border-radius:${round ? '50%' : side * 0.24 + 'px'}">${ICON[k]}</div></div>`;
    };
  }

  // Hodnoty z OBD a CAN (Metrics.kt).
  const METRIC = {
    RPM: ['Otáčky', 'ot/min', 0, 6000, 4500, '#FF4F6E', true, o => o.rpm],
    COOLANT: ['Teplota motoru', '°C', 40, 130, 105, '#FF9F43', true, o => o.coolantC],
    INTAKE: ['Teplota sání', '°C', -20, 80, 60, '#4FA3FF', true, o => o.intakeC],
    LOAD: ['Zatížení motoru', '%', 0, 100, 90, '#A86BFF', true, o => o.loadPct],
    THROTTLE: ['Plyn', '%', 0, 100, null, '#21D1B0', true, o => o.throttlePct],
    BOOST: ['Tlak v sání', 'kPa', 0, 250, null, '#3D8BFF', true, o => o.mapKpa],
    INSTANT: ['Okamžitá spotřeba', 'l/100', 0, 20, 12, '#2FE39A', false, () => CAR.instantL100],
    RANGE: ['Dojezd', 'km', 0, 900, null, '#FFC531', false, () => CAR.rangeKm]
  };
  const mText = (k, v) => v == null ? '–' : k === 'INSTANT' ? decimal(v) : String(Math.round(v));
  const mWarn = (k, v) => v != null && (k === 'RANGE' ? v < 80 : METRIC[k][4] != null && v >= METRIC[k][4]);
  const mPart = (k, v) => v == null ? 0 : Math.max(0, Math.min(1, (v - METRIC[k][2]) / (METRIC[k][3] - METRIC[k][2])));
  const MCARD = 'background:linear-gradient(180deg,rgba(34,42,52,.78),rgba(18,23,30,.82));box-shadow:inset 0 0 0 1px rgba(255,255,255,.09);border-radius:20px';
  for (const k of Object.keys(METRIC)) {
    W_RENDER['M_' + k] = (c, W, H, pv) => {
      const m = METRIC[k], o = obd(), v = m[7](o), warn = mWarn(k, v), col = warn ? '#FFB020' : m[5];
      const src = m[6] && !o.connected ? 'OBD odpojeno' : !m[6] && !CAR.linked ? 'bez dat z auta' : '';
      const side = Math.min(W - 24, H - 24 - 18 - (src ? 16 : 0)), sw = Math.max(5, side * 0.08), d = side - sw * 2.4, r = d / 2, cx = side / 2;
      const part = mPart(k, v);
      const act = pv ? '' : `data-act="panel:${m[6] ? 'OBD' : 'CAR'}"`;
      return `<div class="col${pv ? '' : ' clickable'}" ${act} style="position:absolute;inset:0;${MCARD};padding:12px;align-items:center;color:#F4F7FA"><div class="nowrap" style="color:#9AA6B4;font-size:12px;font-weight:600;letter-spacing:1.6px">${m[0].toUpperCase()}</div>
        <div style="position:relative;flex:1;width:100%;display:grid;place-items:center"><svg width="${side}" height="${side}" style="position:absolute"><path d="${arcPath(cx, cx, r, 135, 270)}" stroke="rgba(255,255,255,.08)" stroke-width="${sw}" fill="none" stroke-linecap="round"/>${part > 0 ? `<path d="${arcPath(cx, cx, r, 135, 270 * part)}" stroke="${col}" stroke-opacity=".2" stroke-width="${sw * 2.2}" fill="none" stroke-linecap="round"/><path d="${arcPath(cx, cx, r, 135, 270 * part)}" stroke="${col}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>` : ''}</svg>
        <div class="col" style="align-items:center;position:relative"><div style="font-size:${clamp(side * 0.26, 18, 72)}px;font-weight:300;color:${warn ? '#FFB020' : '#F4F7FA'}">${mText(k, v)}</div><div style="font-size:${clamp(side * 0.08, 11, 18)}px;color:#9AA6B4">${m[1]}</div></div></div>${src ? `<div style="color:#9AA6B4;font-size:12px">${src}</div>` : ''}</div>`;
    };
  }
  W_RENDER.OBD_ALL = (c, W, H, pv) => {
    const o = obd(), list = ['RPM', 'COOLANT', 'INTAKE', 'LOAD', 'THROTTLE', 'BOOST'];
    const tile = k => { const m = METRIC[k], v = m[7](o), warn = mWarn(k, v); return `<div class="col" style="flex:1;min-width:0;border-radius:12px;background:rgba(255,255,255,.05);padding:6px 10px;justify-content:space-between"><div class="nowrap" style="color:#9AA6B4;font-size:12px">${m[0]}</div><div class="row" style="align-items:baseline;gap:3px"><span style="font-size:24px;font-weight:300;color:${warn ? '#FFB020' : '#F4F7FA'}">${mText(k, v)}</span><span style="font-size:12px;color:#9AA6B4">${m[1]}</span></div><div style="height:3px;border-radius:2px;background:rgba(255,255,255,.08)"><div style="height:3px;width:${mPart(k, v) * 100}%;background:${warn ? '#FFB020' : m[5]}"></div></div></div>`; };
    return `<div class="col${pv ? '' : ' clickable'}" ${pv ? '' : 'data-act="panel:OBD"'} style="position:absolute;inset:0;${MCARD};padding:12px;gap:6px;color:#F4F7FA"><div class="row" style="align-items:center"><span style="color:#D7DEE6;font-size:12px;font-weight:600;letter-spacing:2px">MOTOR · OBD</span><span style="flex:1"></span><span class="dot" style="width:9px;height:9px;border-radius:50%;background:${o.connected ? '#2FE39A' : '#5D6773'}"></span><span style="color:#9AA6B4;font-size:12px;margin-left:6px">${o.connected ? 'připojeno' : 'odpojeno'}</span></div>` +
      [0, 1, 2].map(r => `<div class="row" style="flex:1;gap:6px">${tile(list[r * 2])}${tile(list[r * 2 + 1])}</div>`).join('') + `</div>`;
  };

  // ---------------- horní lišta Dashe (TopBar.kt) ----------------
  const BI = {
    apps: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 11l8-7 8 7v9H4z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M6 5v14M19 5L9 12l10 7z"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M18 5v14M5 5l10 7-10 7z"/></svg>',
    set: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>'
  };
  const _renderBars = renderBars;
  renderBars = function () {
    _renderBars();
    const tb = document.getElementById('topbar');
    if (!S.prefs.showBars) return;
    tb.className = 'v4bar';
    const b = (k, c, a) => `<div class="rb" style="--c:${c}" data-act="tb:${a}">${BI[k]}</div>`;
    const html = b('apps', '#a86bff', 'apps') + b('home', '#aab2bc', 'home') + b('prev', '#ff3d6e', 'prev') + b('next', '#ff3d6e', 'next') + '<div class="sp"></div>' + b('set', '#21d1b0', 'set') + b('back', '#3d8bff', 'back');
    tb.innerHTML = html; // renderBars rádia obsah přepsal
  };

  // ---------------- pozadí Kartáčovaný kov (Theme.kt BG_METAL = 7) ----------------
  BACKGROUND_NAMES.push('Kartáčovaný kov');
  DEFAULT_APPEARANCE.background = 7;
  const _bg = backgroundCss;
  backgroundCss = function (i, light) {
    if (i === 7) return light ? 'linear-gradient(rgba(255,255,255,.55),rgba(255,255,255,.55)),#cfd4da url(assets/brushed_metal.jpg) center/cover' : '#1b222b url(assets/brushed_metal.jpg) center/cover';
    return _bg(i, light);
  };

  // ---------------- plovoucí okna a rychlé nastavení (Floating.kt) ----------------
  U.float = null;
  let qsTimer = null;
  function armQuick() { clearTimeout(qsTimer); if (U.float === 'QUICK') qsTimer = setTimeout(() => { if (U.float === 'QUICK') { U.float = null; render(); } }, 8000); }
  const X = `<div class="x" data-act="float:close">${icon('close', 30, '#F2F5F9')}</div>`;
  function head(title, sub) { return `<div class="wh"><div><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</div>${X}</div>`; }
  function floatHtml() {
    const f = U.float; if (!f) return '';
    const ab = areaBox();
    let body = '', border = '#3d8bff', top = 60;
    if (f === 'PHONE') {
      border = '#3DDC84';
      body = head('Rychlá volba', 'Klepnutím zavoláš, podržením změníš') + `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">${[0, 1, 2, 3].map(i => { const k = S.quickDial[i]; return `<div class="t4 clickable" data-act="dial:${i}" data-long="dialedit:${i}" style="display:flex;align-items:center;gap:14px"><div class="rbtn" style="width:58px;height:58px;background:radial-gradient(circle at 50% 30%,#1d3a2c,#0c1712 70%);box-shadow:0 0 0 3px #3DDC84">${k ? `<span style="color:#D9FFE9;font-size:20px;font-weight:600">${esc(initials(k.name))}</span>` : icon('add', 26, '#3DDC84')}</div><div style="min-width:0"><b style="font-size:18px;margin:0">${esc(k ? k.name : 'Volné')}</b><div style="color:#93A1B0;font-size:13px">${k ? 'zavolat' : 'nastavit kontakt'}</div></div></div>`; }).join('')}</div><div class="row" style="gap:12px;margin-top:14px"><div class="chip clickable" data-act="contacts">${icon('contacts', 20, '#F2F5F9', 'vertical-align:-4px;margin-right:6px')}Kontakty</div><div class="chip clickable" data-act="contacts">${icon('dialpad', 20, '#F2F5F9', 'vertical-align:-4px;margin-right:6px')}Klávesnice</div></div>`;
    } else if (f === 'MUSIC') {
      border = '#FF3B4E';
      const m = mediaState();
      body = head(esc(S.prefs.musicApp || 'YouTube Music'), 'Právě hraje') + `<div class="row" style="gap:18px;align-items:center"><div style="width:120px;height:120px;border-radius:18px;background:linear-gradient(135deg,#ff3b4e,#7a0010);display:grid;place-items:center;flex:none">${icon('music_note', 64, '#fff')}</div><div style="min-width:0"><div style="font-size:24px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m.title)}</div><div style="color:#93A1B0;font-size:16px;margin-top:4px">${esc(m.artist || '')}</div></div></div>` +
        `<div class="row" style="justify-content:center;gap:28px;margin-top:22px;align-items:center"><div class="ctl clickable" data-act="media:prev">${icon('skip_previous', 44, '#fff')}</div><div class="ctl main clickable" data-act="media:play">${icon(m.playing ? 'pause' : 'play_arrow', 60, '#fff')}</div><div class="ctl clickable" data-act="media:next">${icon('skip_next', 44, '#fff')}</div></div>` +
        `<div class="chip clickable" data-act="media:open" style="margin-top:18px;text-align:center">Otevřít aplikaci</div>`;
    } else if (f === 'WEATHER') {
      border = '#FFC531'; setWeather();
      body = head('Počasí', esc(PLACE)) + `<div class="row" style="align-items:center;gap:18px"><div style="font-size:72px;font-weight:200">${TMP}</div>${wi(WXN, 80)}<div style="font-size:20px">${esc(WXD)}</div></div>` +
        `<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-top:16px">${days.map(d => `<div class="t4" style="text-align:center;padding:12px 4px"><small>${d[0]}</small><div style="display:grid;place-items:center;margin:6px 0">${wi(d[1], 36)}</div><b style="font-size:18px;margin:0">${d[2]}°</b><div style="color:#93A1B0;font-size:13px">${d[3]}°</div></div>`).join('')}</div>` +
        `<div class="chip clickable" data-act="weather" style="margin-top:16px;text-align:center">Obnovit</div>`;
    } else if (f === 'QUICK') {
      setCar();
      const br = S.prefs.bright == null ? 78 : S.prefs.bright, th = S.appearance.theme, o = obd();
      const svc = typeof Service !== 'undefined' && Service.mostUrgent ? Service.mostUrgent() : null;
      const tl = (lbl, val, unit, st, col, act) => `<div class="t4 clickable" data-act="${act}"><small>${lbl}</small><b>${val}${unit ? `<u>${unit}</u>` : ''}</b><div class="st"><span class="dot" style="background:${col};box-shadow:0 0 8px ${col}"></span>${st}</div></div>`;
      const v = VOLTS, cool = COOL, open = DOORS && Object.values(DOORS).some(Boolean);
      body = `<div class="wh"><div><b>Rychlé nastavení</b><small>Jas a přehled vozu</small></div><span style="margin-left:auto;color:#8E9BAA;font-size:14px">${timeText(new Date(), false)}${Weather.tempC != null ? ' · ' + deg(Weather.tempC) : ''}</span>${X}</div>` +
        `<div class="pill4" data-act="qs:bright"><div class="f" style="width:${br}%"></div>${icon('light_mode', 30, '#fff')}<span style="letter-spacing:3px;font-size:14px;font-weight:600">JAS</span><b>${br} %</b></div>` +
        `<div class="row" style="gap:10px;margin-top:12px">${[['light', '☀ Den'], ['auto', 'Automaticky'], ['dark', '☾ Noc']].map(([k, l]) => `<div class="chip${th === k ? ' on' : ''}" data-act="qs:theme:${k}">${l}</div>`).join('')}</div>` +
        `<div class="cap" style="margin-top:20px;font-size:11px;letter-spacing:2.2px;color:#93A1B0;font-weight:600">STAV VOZU</div><div class="tiles">` +
        tl('NAPĚTÍ', v == null ? '–' : decimal(v), 'V', v == null ? 'bez dat' : v >= 13.2 ? 'dobíjí' : v >= 12.2 ? 'v pořádku' : 'nízké', v == null ? '#5d6773' : v >= 12.2 ? '#2fe39a' : '#ffb020', 'panel:CAR') +
        tl('MOTOR', cool == null ? '–' : cool, '°C', cool == null ? (o.connected ? 'bez dat' : 'OBD odpojeno') : cool < 60 ? 'studený' : cool >= 108 ? 'přehřátý' : 'zahřátý', cool == null ? '#5d6773' : cool >= 108 ? '#ff3b30' : cool < 60 ? '#5ad1ff' : '#2fe39a', 'panel:OBD') +
        tl('DOJEZD', CAR.rangeKm == null ? '–' : CAR.rangeKm, 'km', CAR.rangeKm == null ? 'bez dat' : CAR.rangeKm < 80 ? 'natankuj' : 'palivo OK', CAR.rangeKm == null ? '#5d6773' : CAR.rangeKm < 80 ? '#ffb020' : '#2fe39a', 'panel:FUEL') +
        tl('DVEŘE', !DOORS ? '–' : open ? 'otevřené' : 'zavřené', '', rowsCar[1][1] === '–' ? 'ruční brzda –' : 'ruční brzda ' + rowsCar[1][1], !DOORS ? '#5d6773' : open ? '#ff3b30' : '#2fe39a', 'panel:CAR') +
        tl('VÝSTRAHY', rowsCar[3][1], '', CAR.linked ? 'CAN box spojen' : 'CAN box nespojen', rowsCar[3][2] === 'bad' ? '#ff3b30' : CAR.linked ? '#2fe39a' : '#5d6773', 'panel:CAR') +
        tl('SERVIS', svc ? esc(svc.level) : '–', '', svc ? esc(svc.label) : 'knížka je prázdná', svc ? svc.color : '#5d6773', 'panel:SERVICE') +
        `</div><div class="auto"><i></i></div>`;
    }
    return `<div class="scrim" data-act="float:close"></div><div class="win" data-stop="1" style="--b:${border};top:${top}px">${body}</div>`;
  }

  const _render = render;
  render = function () {
    if (U.float && (U.slot !== 'CENTER' || U.editing || U.panel)) U.float = null;
    _render();
    const area = document.getElementById('area');
    let host = document.getElementById('floatHost');
    if (!host) { host = document.createElement('div'); host.id = 'floatHost'; area.insertBefore(host, document.getElementById('panelHost')); }
    const html = floatHtml();
    if (host._last !== html || (U.float === 'QUICK' && host._f !== 'QUICK')) { host.innerHTML = html; host._last = html; }
    host._f = U.float;
  };

  // Klepnutí do volného místa na ploše: na Domů rychlé nastavení, podržení = úprava ploch.
  const _pageHtml = pageHtml;
  pageHtml = function (slot, ab) {
    const h = _pageHtml(slot, ab);
    if (slot === 'MENU' || U.editing) return h;
    return h.replace('data-grid="1"', 'data-grid="1" data-act="bgtap" data-long="editmode"');
  };

  // Lišta úprav: tlačítko Vzhled (styly A–E).
  const _editBar = editBarHtml;
  editBarHtml = function () {
    const sel = Layout.page(U.slot).cells.find(c => c.id === U.selected), styledSel = sel && FN[sel.type];
    const btn = `<div class="ebtn clickable" data-act="look" style="display:flex;align-items:center;gap:6px">${icon('palette', 26, P.Text)}${styledSel ? `<span style="font-size:17px;font-weight:600">Vzhled${sel.look ? ' ' + LETTERS[sel.look] : ''}</span>` : ''}</div>`;
    return _editBar().replace('<div class="ebtn clickable" data-act="delete">', btn + '<div class="ebtn clickable" data-act="delete">');
  };

  // Výběr widgetů: záložka Styly A–E.
  function addWithLook(type, look) {
    addWidget(type);
    if (look) {
      const page = Layout.page(U.slot);
      Layout.setCells(U.slot, page.cells.map(c => c.id === U.selected ? Object.assign({}, c, { look }) : c));
      toast(`${wt.title(type)} · ${NAMES[look]} přidán na plochu ${page.name}`);
      render();
    }
  }
  function stylesPicker() {
    const colW = (SCREEN_W - 32 - 12) / 2;
    let h = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px 12px">`;
    for (const t of Object.keys(FN)) for (let k = 1; k <= 5; k++) {
      const ratio = clamp(wt.h(t) / wt.w(t), 0.45, 1.6), ph = 170 * ratio;
      let prev = ''; try { prev = W_RENDER[t]({ id: 'pv', type: t, scale: 1, look: k }, colW, ph, true); } catch (e) { prev = ''; }
      h += `<div class="col clickable" data-act="addl:${t}:${k}" style="border-radius:18px"><div style="position:relative;width:${colW}px;height:${ph}px;pointer-events:none">${prev}</div><div style="margin-top:6px;font-size:17px;font-weight:500">${wt.title(t)} · ${NAMES[k]}</div><div style="color:${LOOK.accent};font-size:12px">${wt.w(t)} × ${wt.h(t)} · styl ${LETTERS[k]}</div></div>`;
    }
    return h + `</div>`;
  }
  const _picker = pickerBody;
  pickerBody = function () {
    let h = _picker();
    if (U.pickerTab !== 0) return h;
    const pillS = pill('Styly A–E', !!U.pickerStyles, 'pstyles');
    const vi = h.indexOf('data-act="pcat:"');
    if (vi >= 0) { const end = h.indexOf('</div>', vi) + 6; h = h.slice(0, end) + pillS + h.slice(end); }
    if (U.pickerStyles) {
      const i = h.indexOf('<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px 12px">');
      if (i >= 0) h = h.slice(0, i) + stylesPicker();
    }
    return h;
  };

  // ---------------- akce ----------------
  const _act = act;
  act = function (name, el, e) {
    const [a, b, c] = name.split(':');
    switch (a) {
      case 'bgtap':
        if (U.editing) { U.selected = null; render(); return; }
        U.float = U.slot === 'CENTER' && U.float !== 'QUICK' ? 'QUICK' : null; armQuick(); render(); return;
      case 'editmode': U.float = null; U.selected = null; U.editing = true; render(); return;
      case 'float': U.float = b === 'close' || U.float === b ? null : b; armQuick(); render(); return;
      case 'dnav': U.float = null; S.mapyWin = true; render(); toast('Navigace: v rádiu se otevře Mapy.com v plovoucím okně'); return;
      case 'dnavoff': if (S.mapyWin) { S.mapyWin = false; render(); toast('Navigace v okně vypnutá'); } return;
      case 'trip4': tripPage[b] = tripPage[b] === 2 ? 1 : 2; render(); return;
      case 'look': {
        const page = Layout.page(U.slot), sel = page.cells.find(x => x.id === U.selected);
        if (!sel) { toast('Nejdřív klepni na widget'); return; }
        if (!FN[sel.type]) { toast('Styly A–E má rychloměr, počasí, stav vozu, hodiny a palubní počítač'); return; }
        const next = ((sel.look || 0) + 1) % 6;
        U.undo.push([U.slot, page.cells]);
        Layout.setCells(U.slot, page.cells.map(x => x.id === sel.id ? Object.assign({}, x, { look: next }) : x));
        toast('Vzhled: ' + NAMES[next]); render(); return;
      }
      case 'pstyles': U.pickerStyles = true; U.pickerCat = null; refreshPanel(); return;
      case 'pcat': U.pickerStyles = false; break;
      case 'addl': addWithLook(b, +c); return;
      case 'qs': {
        armQuick();
        if (b === 'bright') {
          const r = el.getBoundingClientRect(), x = e ? (e.clientX - r.left) / r.width : 0.5;
          S.prefs.bright = clamp(Math.round(x * 100), 5, 100); save(); render(); return;
        }
        if (b === 'theme') { S.appearance.theme = c; save(); render(); return; }
        return;
      }
      case 'tb':
        if (b === 'apps') { U.float = null; openPanel('APPS'); return; }
        if (b === 'home') { U.float = null; home(); return; }
        if (b === 'prev' || b === 'next') { _act('media:' + b, el, e); toast(b === 'next' ? 'Další skladba' : 'Předchozí skladba'); return; }
        if (b === 'set') { toast('V rádiu se otevře Nastavení Androidu'); return; }
        if (b === 'back') { if (U.float) { U.float = null; render(); return; } _act('back', el, e); return; }
        return;
    }
    if (U.float === 'QUICK') armQuick();
    return _act(name, el, e);
  };

  return { styled, obd, NAMES };
})();
