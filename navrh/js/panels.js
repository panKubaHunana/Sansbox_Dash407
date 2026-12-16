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
  h += sect('Aktualizace') + `<div class="srow"><div class="lab">Sandbox</div><div style="color:${P.Muted}">${APP_VERSION} · TEST build ${APP_BUILD} (odpovídá rádiu ${S.baseline ? S.baseline.radioVersion : '?'})</div></div><div class="srow"><div class="lab">Rádio na GitHubu</div><div style="color:${P.Muted}">${Upd.radioLatest || 'zatím nezjištěno'}</div></div><div class="row" style="gap:8px">${btn('Zkontrolovat teď', 'upd:check', true)}</div>`;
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
  h += tile('Právě teď', `<div class="row" style="gap:16px;flex-wrap:wrap;font-size:15px"><div>${S.prefs.dataMode === 'demo' ? 'Demo – evidence pozastavena' : t.active ? 'Jízda probíhá' : 'Auto stojí'}</div><div>Ujeto ${decimal(t.distanceM / 1000)} km</div><div>Začátek ${hm(t.startedAt)}</div><div>Dnes jízd: ${t.drives}</div></div><div class="row" style="margin-top:8px">${btn('Ukončit jízdu', 'trip:end')}</div>`);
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

/* Pouze simulace nativního BT telefonu. Nikdy nespouští tel: ani nevolá skutečná čísla. */
let phoneSimulation = { phase: 'idle', label: '' };
function showPhoneSimulation(action, label) {
  if (action === 'dial' && phoneSimulation.phase === 'idle') phoneSimulation = { phase: 'outgoing', label: label || 'Ukázkový kontakt' };
  if (action === 'incoming' && phoneSimulation.phase === 'idle') phoneSimulation = { phase: 'incoming', label: 'Ukázkový příchozí hovor' };
  if (action === 'connect' && ['outgoing', 'incoming'].includes(phoneSimulation.phase)) phoneSimulation.phase = 'connected';
  if (action === 'end' || action === 'remote') {
    phoneSimulation = { phase: 'idle', label: '' };
    closeDialog();
    toast(action === 'remote' ? 'Simulace: druhý účastník ukončil hovor' : 'Simulace: hovor ukončen');
    return;
  }
  const state = phoneSimulation.phase;
  const desc = '<div style="font-size:13px;color:#E6B756;margin-bottom:12px">SIMULACE · Skutečné ovládání a vzhled závisí na firmwaru rádia.</div>';
  if (state === 'idle') {
    dialog('Telefon rádia', desc + 'Žádný probíhající hovor. Vyzkoušej příchozí hovor nebo se vrať do Rychlé volby.', [['Příchozí hovor', 'simphone:incoming', true], ['Zavřít', 'dlgclose']]);
    return;
  }
  const title = state === 'incoming' ? 'Příchozí hovor' : state === 'outgoing' ? 'Vytáčení' : 'Probíhající hovor';
  const actions = state === 'incoming' ? [['Přijmout', 'simphone:connect', true], ['Odmítnout', 'simphone:end']] :
    state === 'outgoing' ? [['Simulovat přijetí', 'simphone:connect', true], ['Ukončit', 'simphone:end']] :
    [['Ukončit hovor', 'simphone:end', true]];
  actions.push(['Ukončí druhý účastník', 'simphone:remote'], ['Zavřít okno', 'dlgclose']);
  dialog(title, desc + '<div style="text-align:center;padding:20px"><div style="display:flex;justify-content:center;align-items:center;height:48px;margin-bottom:8px">' + icon('phone', 36, '#3DDC84') + '</div><div style="font-size:22px;color:' + P.Text + '">' + esc(phoneSimulation.label) + '</div><div style="margin-top:8px">' + esc(title) + '</div></div>', actions);
}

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
      if (S.prefs.dataMode === 'demo') { toast('Demo: skutečná kniha jízd je pozastavena'); return; }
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
    case 'simphone': showPhoneSimulation(b || 'open'); return;
    case 'dial': {
      const k = S.quickDial[+b];
      if (!k || !k.number) { act('dialedit:' + b); return; }
      showPhoneSimulation('dial', k.name);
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
  WT.CLOCK_FORECAST = ['Hodiny a předpověď', 'Čas, datum, počasí a výhled na pět dní', 'INFO', 5, 4, 3, 2];
  WT.CLOCK_FORECAST.grid = [13, 6];
  W_RENDER.CLOCK_FORECAST = (c,W,H) => {
    const now = new Date(), time = timeText(now, LOOK.seconds);
    const compact = W/H > 3.6, width = compact ? 560 : 392;
    const half = width*.49, step = (width-half)/5;
    const label = (x,y,size,value,max,weight=400,color='currentColor') =>
      `<text x="${x}" y="${y}" font-size="${Math.min(size,max/(value.length*.56))}" font-weight="${weight}" fill="${color}">${esc(value)}</text>`;
    const sky = (x,y,code,size,day=true) => code == null ? '' :
      wIcon(code,day)==='grain' ? `<g transform="translate(${x} ${y-size*.57}) scale(${size/24})"><path fill="#aec5da" d="M-6 2a4 4 0 0 1-1-8 6 6 0 0 1 11-2 5 5 0 0 1 1 10Z"/><path stroke="#64bfff" stroke-width="2" d="M-4 4l-2 4m6-4-2 4m6-4-2 4"/></g>` :
      `<text x="${x}" y="${y}" class="mi" style="font-size:${size}px;fill:${LOOK.light?'#465e75':'#b0c5d8'}">${wIcon(code,day)}</text>`;
    const days = Array.from({length:5}, (_,i) => {
      const d = Weather.days?.[i], date = new Date(now);
      date.setDate(now.getDate()+i);
      const x = half + step*(i+.5);
      return label(x,compact?57:92,compact?16:13,cap(DAYS_SHORT[(d?.date || date).getDay()]),step) +
        sky(x,compact?81:116,d?.code,24) + label(x-step*.18,compact?101:137,compact?18:14,deg(d?.maxC),step*.58,700) +
        label(x+step*.25,compact?101:137,compact?14:11,deg(d?.minC),step*.43,400,LOOK.light?"#444":"#c3d0df");
    }).join('');
    return `<svg width="${W}" height="${H}" viewBox="0 0 ${width} ${compact?106:158}" text-anchor="middle" style="color:${P.Text};font-family:Roboto,sans-serif">
      ${label(half/2,compact?72:88,91,time,half-8,700)}
      ${label(half/2,compact?99:119,compact?20:17,dateText(now),half-6)}
      ${label(half+step*.83,compact?35:56,compact?40:49,deg(Weather.tempC),step*1.6,300)}
      ${sky(half+step*2.15,compact?35:49,Weather.code,39,Weather.isDay)}
      ${label(half+step*3.76,compact?26:39,compact?19:16,describe(Weather.code),step*2.38,500)}
      ${days}</svg>`;
  };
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

  WT.DRIVE_NAV = ['Jízda + Navigace', 'Rychlost, tachometr s ruční korekcí, dojezd a průměry Trip 1 a Trip 2', 'DRIVING', 2, 6, 1, 2];
  WT.DRIVE_NAV.exactSize = [8, 11];
  W_RENDER.DRIVE_NAV = (c, W, H, preview) => {
    setTrip(c.id);
    const tab = n => {
      const action = preview ? '' : `data-act="tripselect:${esc(c.id)}:${n}"`;
      return `<button class="dn-tab" type="button" aria-pressed="${TRIPN === n}" ${action}>Trip ${n}</button>`;
    };
    const km = driveOdometerKm();
    const values = [['Dojezd', RANGE, 'km'], T[1], T[2]].map(([label, value, unit]) =>
      `<div><div class="dn-label">${label}</div><span class="dn-value">${esc(value)}</span> <small>${unit}</small></div>`
    ).join('');
    const scale = Math.min(W / 400, H / 316);
    return `<div class="drive-nav"><div class="dn-face" style="transform:translate(-50%, -50%) scale(${scale})">
      <div class="dn-speed" aria-label="Rychlost v km/h">${GPS.speed == null ? DASH : Math.round(GPS.speed)}</div>
      <div class="dn-controls">${tab(1)}<button class="dn-odometer" type="button" ${preview ? '' : 'data-act="odoedit"'} aria-label="Upravit stav tachometru v kilometrech">Tachometr
      <strong>${km == null ? DASH : km.toLocaleString('cs-CZ')}</strong></button>${tab(2)}</div>
      <div class="dn-values">${values}</div></div></div>`;
  };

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
    PHONE_DIAL4: ['Rychlá volba 4×', 'Čtyři kontakty s kovovým rámečkem, volání jedním klepnutím', 'PHONE', 1, 7, 1, 2],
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
    if (U.float && ((U.slot !== 'CENTER' && (!bottomDockActive() || U.float === 'QUICK')) || U.editing || U.panel)) U.float = null;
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
      case 'reportwin': toast('V rádiu se otevře okno Nahlásit problém – popis se odešle jako hlášení'); return;
      case 'dnavoff': if (S.mapyWin) { S.mapyWin = false; render(); toast('Navigace v okně vypnutá'); } return;
      case 'odoedit': {
        const km = driveOdometerKm();
        U.dlg = { odoKm: km == null ? '' : String(km) };
        dialog('Korekce tachometru', `<label>Stav tachometru (km)<input class="tf" type="text" inputmode="numeric" data-f="dlg.odoKm" value="${esc(U.dlg.odoKm)}"></label>`,
          [['Zrušit', 'dlgclose'], ['Uložit', 'odosave', true]]);
        return;
      }
      case 'odosave': {
        const input = (U.dlg.odoKm || '').trim().replace(/\s/g, '');
        const km = Number(input);
        if (!/^\d+$/.test(input) || !Number.isSafeInteger(km)) { toast('Zadej celé nezáporné číslo v kilometrech.'); return; }
        S.prefs[odometerCalibrationKey()] = { km, raw: canOdometerKm() };
        save(); closeDialog(); render(); return;
      }
      case 'tripselect': tripPage[b] = Number(c); render(); return;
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

/* ================= Dash 4.0 – připomínky 13. 12. (Premium.kt, Diagnostics.kt, SettingsScreen.kt) ================= */
const V41 = (function () {
  const css = `
.v4 .frame.A,.v4 .frame.C,.v4 .frame.E{border:0!important;box-shadow:0 14px 30px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.1)!important}
.cell .card{box-shadow:0 12px 26px rgba(0,0,0,.5),0 2px 4px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.08)!important}
.pc{position:absolute;inset:0;overflow:hidden;color:#EEF2F6;font-family:Roboto,system-ui,sans-serif;
 background:linear-gradient(180deg,rgba(32,39,49,.9),rgba(14,18,24,.93));
 box-shadow:0 14px 30px rgba(0,0,0,.55),0 2px 5px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.1),inset 0 -1px 0 rgba(0,0,0,.5)}
.pc:after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:linear-gradient(135deg,rgba(255,255,255,.07),transparent 38%)}
.pc .cap{font-size:13px;letter-spacing:1.6px;color:#B8C2CE;font-weight:500;text-transform:uppercase;white-space:nowrap}
.pc .num{font-variant-numeric:tabular-nums}
.pc .sub{color:#8D99A7;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pc .btn4{border-radius:16px;display:grid;place-items:center;font-size:17px;font-weight:500;cursor:pointer;box-shadow:0 6px 14px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.18)}
.pc .btn4.blue{background:linear-gradient(180deg,#5b8ff0,#3c6fd6);color:#fff}
.pc .btn4.dark{background:linear-gradient(180deg,#16243a,#0e1828);color:#cfe0ff;box-shadow:inset 0 0 0 1.5px #2f5da8,0 6px 14px rgba(0,0,0,.45)}
.pc .ld{width:12px;height:12px;border-radius:50%;flex:none}
#topbar.v41bar{border-radius:0;display:flex;align-items:center;justify-content:space-between;padding:0 30px;box-shadow:none}
#topbar.v41bar .sb{width:88px;height:88px;border-radius:50%;padding:6px;cursor:pointer;
 background:conic-gradient(from 210deg,#f7f8fa,#8b929b 18%,#e6e9ed 32%,#5f656d 50%,#eef0f3 66%,#7c838c 82%,#f7f8fa);
 box-shadow:0 10px 18px rgba(0,0,0,.65),0 2px 3px rgba(0,0,0,.6)}
#topbar.v41bar .sb:active{transform:scale(.94)}
#topbar.v41bar .sb .in{width:100%;height:100%;border-radius:50%;display:grid;place-items:center;
 background:radial-gradient(circle at 50% 28%,#30353c,#0a0b0d 70%);box-shadow:inset 0 2px 4px rgba(255,255,255,.14),inset 0 -3px 6px rgba(0,0,0,.8)}
#topbar.v41bar .sb svg{width:34px;height:34px;color:#fff;filter:drop-shadow(0 1px 2px rgba(0,0,0,.8))}
#topbar.v41bar .sb .mi{font-size:36px;color:#fff;filter:drop-shadow(0 1px 2px rgba(0,0,0,.8))}
.dk5{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-evenly}
.dk5 .ic{position:relative;overflow:hidden;cursor:pointer;box-shadow:0 12px 22px rgba(0,0,0,.6),0 3px 5px rgba(0,0,0,.5)}
.dk5 .ic:after{content:"";position:absolute;inset:0;border-radius:inherit;background:radial-gradient(120% 70% at 50% 0%,rgba(255,255,255,.35),rgba(255,255,255,0) 55%);pointer-events:none}
.dk5 .ic:before{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 -6px 12px rgba(0,0,0,.35);z-index:1;pointer-events:none}
.dk5 .ic svg{width:100%;height:100%;display:block}
.dk5 .ic.on{outline:3px solid rgba(255,255,255,.85);outline-offset:3px}
.qn{position:absolute;inset:0;display:grid;gap:12px}
.qn .t{display:flex;align-items:center;gap:14px;padding:0 20px;border-radius:18px;cursor:pointer;font-size:19px;color:#E6EBF1;
 background:linear-gradient(180deg,rgba(40,47,58,.92),rgba(22,27,34,.94));box-shadow:0 10px 22px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.09)}
.qn .t svg{width:30px;height:30px;flex:none}
#floatHost .map4{height:330px;border-radius:20px;overflow:hidden;position:relative;background:#dfe6d9}
`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
  DEFAULT_APPEARANCE.border = false;

  // ---------- data: OBD (Obd.kt 4.0 – rozšířené PID, chybové kódy, monitory) ----------
  const hist = {};
  function push(k, v) { if (v == null) return; const a = hist[k] || (hist[k] = []); const now = Date.now(); if (a.length && now - a[a.length - 1][0] < 900) return; a.push([now, v]); if (a.length > 40) a.shift(); }
  function obd2() {
    const o = V40.obd();
    if (!o.connected) { for (const k of Object.keys(hist)) delete hist[k]; return o; }
    const v = o.speedKmh || 0, t = Date.now() / 1000;
    const r = Object.assign({ baroKpa: 100, ambientC: Weather.tempC != null ? Math.round(Weather.tempC) : 8, mafGs: Math.round((3 + (o.rpm || 800) / 220 + Math.sin(t) * 0.4) * 10) / 10, railBar: Math.round(280 + v * 6 + Math.sin(t * 1.3) * 12) }, o);
    if (S.prefs.dataMode === 'demo') r.rpm = Math.round(r.rpm + Math.sin(t * 2.1) * 25);
    for (const k of ['rpm', 'speedKmh', 'mapKpa', 'mafGs', 'railBar', 'intakeC']) push(k, r[k]);
    return r;
  }
  const DTC = { codes: null, at: 0, mil: false, sample: false };
  const MONITORS = [['Vynechávání', 'misfire'], ['Palivo', 'fuel'], ['Komponenty', 'comp'], ['Katalyzátor', 'cat'], ['Plnicí tlak', 'boost'], ['Výfuk. čidla', 'exh'], ['Filtr FAP', 'pm'], ['EGR', 'egr']];
  function monitors() {
    const o = V40.obd();
    if (!o.connected) return null;
    const bad = DTC.codes && DTC.codes.some(c => c === 'P0401') ? ['egr'] : [];
    return MONITORS.map(([n, k]) => [n, bad.includes(k) ? 'warn' : 'ok']);
  }

  // Databáze chybových kódů (Dtc.kt): obecné kódy SAE J2012 / ISO 15031-6.
  const DTC_DB = {
    P0100: 'Okruh snímače průtoku vzduchu (MAF)', P0101: 'Snímač průtoku vzduchu – rozsah/výkon', P0102: 'Snímač průtoku vzduchu – nízký signál', P0103: 'Snímač průtoku vzduchu – vysoký signál',
    P0105: 'Okruh snímače tlaku v sání (MAP)', P0106: 'Snímač tlaku v sání – rozsah/výkon', P0107: 'Snímač tlaku v sání – nízký signál', P0108: 'Snímač tlaku v sání – vysoký signál',
    P0110: 'Okruh snímače teploty nasávaného vzduchu', P0115: 'Okruh snímače teploty chladicí kapaliny', P0116: 'Snímač teploty chladicí kapaliny – rozsah/výkon', P0117: 'Snímač teploty chladicí kapaliny – nízký signál', P0118: 'Snímač teploty chladicí kapaliny – vysoký signál',
    P0128: 'Termostat – teplota chladicí kapaliny pod regulační teplotou', P0180: 'Okruh snímače teploty paliva', P0190: 'Okruh snímače tlaku paliva v railu',
    P0191: 'Snímač tlaku paliva v railu – rozsah/výkon', P0192: 'Snímač tlaku paliva v railu – nízký signál', P0193: 'Snímač tlaku paliva v railu – vysoký signál',
    P0200: 'Okruh vstřikovačů', P0201: 'Vstřikovač válce 1 – okruh', P0202: 'Vstřikovač válce 2 – okruh', P0203: 'Vstřikovač válce 3 – okruh', P0204: 'Vstřikovač válce 4 – okruh',
    P0230: 'Okruh palivového čerpadla', P0234: 'Přeplňování motoru – překročen plnicí tlak', P0235: 'Okruh snímače plnicího tlaku turba', P0299: 'Turbodmychadlo – nízký plnicí tlak',
    P0300: 'Zjištěno náhodné vynechávání zapalování', P0301: 'Vynechávání – válec 1', P0302: 'Vynechávání – válec 2', P0303: 'Vynechávání – válec 3', P0304: 'Vynechávání – válec 4',
    P0335: 'Okruh snímače polohy klikového hřídele', P0340: 'Okruh snímače polohy vačkového hřídele', P0380: 'Okruh žhavicích svíček', P0381: 'Okruh kontrolky žhavení',
    P0400: 'Recirkulace výfukových plynů (EGR) – průtok', P0401: 'Recirkulace výfukových plynů – nedostatečný průtok', P0402: 'Recirkulace výfukových plynů – nadměrný průtok', P0403: 'Okruh ventilu EGR',
    P0420: 'Účinnost katalyzátoru pod mezí', P0470: 'Snímač tlaku výfukových plynů', P0480: 'Okruh ventilátoru chlazení 1',
    P0500: 'Snímač rychlosti vozidla', P0560: 'Systémové napětí', P0561: 'Systémové napětí nestabilní', P0562: 'Systémové napětí nízké', P0563: 'Systémové napětí vysoké',
    P0600: 'Sériová komunikační linka', P0603: 'Chyba paměti KAM řídicí jednotky', P0606: 'Procesor řídicí jednotky', P0670: 'Okruh řídicí jednotky žhavení',
    P0704: 'Spínač spojky – okruh', P1351: 'Žhavení – okruh (výrobce)',
    P2002: 'Filtr pevných částic (FAP) – účinnost pod mezí', P2031: 'Snímač teploty výfukových plynů 2 – okruh', P2135: 'Snímače polohy plynu A/B – nesouhlas',
    P2263: 'Systém přeplňování – výkon', P242F: 'Filtr pevných částic – zanesení popelem', P2452: 'Snímač tlaku filtru pevných částic – okruh', P2453: 'Snímač tlaku filtru pevných částic – rozsah/výkon',
    U0001: 'Komunikace CAN – vysoká rychlost', U0100: 'Ztráta komunikace s řídicí jednotkou motoru', U0121: 'Ztráta komunikace s ABS', U0155: 'Ztráta komunikace s přístrojovou deskou'
  };
  const dtcText = c => DTC_DB[c] || (c[0] === 'P' && c[1] !== '0' ? 'Kód výrobce (PSA) – popis není v databázi' : 'Popis není v databázi');

  // ---------- horní lišta: stříbrná, rovnoměrně, ozubené kolo ----------
  const SV = {
    apps: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 11l8-7 8 7v9H4z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M6 5v14M19 5L9 12l10 7z"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M18 5v14M5 5l10 7-10 7z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>'
  };
  // pozadí jako jeden celek: lišta i plocha ukazují výřez z obrazu přes celou obrazovku 768 × 1024
  function seamless(el, top) {
    el.style.background = backgroundCss(LOOK.background, LOOK.light);
    el.style.backgroundSize = '768px 1024px';
    el.style.backgroundPosition = `0 ${-top}px`;
  }
  const _render41 = render;
  render = function () {
    _render41.apply(this, arguments);
    const area = document.getElementById('area'), bg = area && area.querySelector('.bg');
    const on = document.getElementById('topbar').className === 'v41bar';
    if (bg && on) seamless(bg, area.offsetTop);
    // podklad celého rádia stejný – na hraně lišty a plochy pak není vidět žádná linka
    if (on) seamless($radio(), 0); else $radio().style.background = '';
  };
  const _bars = renderBars;
  renderBars = function () {
    _bars();
    const tb = document.getElementById('topbar');
    if (!S.prefs.showBars) return;
    if (S.prefs.dashBar === false) { tb.className = ''; tb.style.background = ''; return; }
    tb.className = 'v41bar';
    // pozadí lišty = pozadí aplikace (mění se spolu s ním), jen lehce ztmavené
    seamless(tb, 0);
    const b = (inner, a) => `<div class="sb" data-act="tb:${a}"><div class="in">${inner}</div></div>`;
    tb.innerHTML = b(SV.apps, 'apps') + b(SV.home, 'home') + b(SV.prev, 'prev') + b(SV.next, 'next') + b('<span class="mi">settings</span>', 'set') + b(SV.back, 'back');
  };

  // ---------- rychlá volba: sloupec 3 × 12, šedá = volné, barevné písmeno = kontakt (jako Android) ----------
  const CPAL = ['#DB4437','#E91E63','#9C27B0','#673AB7','#3F51B5','#4285F4','#039BE5','#0097A7','#009688','#0F9D58','#689F38','#EF6C00','#FF5722','#757575'];
  const cColor = n => { let h = 0; for (const ch of String(n)) h = (h * 31 + ch.charCodeAt(0)) | 0; return CPAL[((h % CPAL.length) + CPAL.length) % CPAL.length]; };
  WT.PHONE_DIAL4[3] = 0.5; WT.PHONE_DIAL4[4] = 7;
  WT.PHONE_DIAL4.grid = [3, 12];
  W_RENDER.PHONE_DIAL4 = (c, W, H, pv) => {
    const vertical = H >= W, footer = H >= 124 ? 36 : 0, bodyH = H - footer, cell = (vertical ? bodyH : W) / 4;
    const disc = Math.max(28, Math.min(vertical ? W * 0.8 : bodyH - 34, cell - 25, 88));
    const PH = '<svg viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" fill="FILL" stroke="STROKE" stroke-width="SW" stroke-linejoin="round"/></svg>';
    const lab = Math.round(clamp(disc * 0.2, 11, 17));
    const item = i => {
      const q = S.quickDial[i], k = q && q.number ? q : null; // bez čísla = nezadaný kontakt
      const ic = k ? PH.replace('FILL', '#fff').replace('STROKE', 'none').replace('SW', '0') : PH.replace('FILL', '#009600').replace('STROKE', '#006400').replace('SW', '.4');
      return `<div class="col" style="align-items:center;width:${vertical ? '100%' : disc + 16 + 'px'}"><div class="nowrap" style="height:22px;max-width:100%;overflow:hidden;text-overflow:ellipsis;font-size:${lab}px;font-weight:600;color:${k ? '#fff' : '#7A828C'}">${k ? esc(k.name) : 'Nezadáno'}</div><div class="rbtn dial-metal ${k ? "assigned" : ""} ${pv ? '' : 'clickable'}" ${pv ? '' : `data-act="dial:${i}" data-long="dialedit:${i}"`} title="${k ? '' : 'Volné – podržením přiřadíš kontakt'}" style="width:${disc}px;height:${disc}px"><span style="width:${disc * 0.5}px;height:${disc * 0.5}px;display:block">${ic}</span></div></div>`;
    };
    return `<div class="${vertical ? 'col' : 'row'}" style="position:absolute;inset:0 0 ${footer}px;border-radius:22px;background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,255,255,.02));box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 12px 24px rgba(0,0,0,.35);justify-content:space-evenly;align-items:center">${[0, 1, 2, 3].map(item).join('')}</div>${footer ? `<div ${pv ? '' : 'data-act="simphone:open"'} class="${pv ? '' : 'clickable'}" style="position:absolute;bottom:0;left:0;right:0;height:${footer}px;display:flex;align-items:center;justify-content:center;border-radius:8px;background:#302E9A2E;background:rgba(46,154,46,.2);color:white;font-weight:600;font-size:13px">Telefon</div>` : ''}`;
  };

  // ---------- dok: jeden widget 21 × 3 s pěti tlačítky ----------
  const MIC = `<svg viewBox="0 0 100 100"><defs><linearGradient id="iv5" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7b5cff"/><stop offset=".55" stop-color="#3d7bff"/><stop offset="1" stop-color="#1ec8e0"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#iv5)"/><rect x="40" y="22" width="20" height="36" rx="10" fill="#fff"/><path d="M30 48a20 20 0 0 0 40 0M50 68v10M38 80h24" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
  const DOCK5 = [['PHONE', 'Telefon'], ['MUSIC', 'YouTube Music'], ['NAV', 'Navigace'], ['WEATHER', 'Počasí'], ['VOICE', 'Gemini'], ['REPORT', 'Nahlásit problém']];
  // 4.3: lesklé kulaté tlačítka s kovovým rámem (podle přiloženého obrázku)
  const GL = [['#3FE04B', '#16A82C', '#063D0C'], ['#adff2d', '#20a000', '#002400'], ['#F4C51C', '#C59A10', '#4A3604'], ['#DC4A2C', '#9E1E12', '#2A0A06'], ['#3B50F0', '#1B2FC0', '#080F3D'], ['#B07BFF', '#7A3FD6', '#260F4A']];
  const GI = [
    c => `<rect x="35" y="20" width="30" height="60" rx="5" fill="none" stroke="#fff" stroke-width="3.5"/><rect x="45" y="72" width="10" height="2.5" rx="1" fill="#fff"/>`,
    c => `<circle cx="50" cy="50" r="31" fill="#fff"/><circle cx="50" cy="50" r="24" fill="none" stroke="${c[1]}" stroke-width="2.5"/><path d="M44 38l20 12-20 12z" fill="${c[1]}"/>`,
    c => `<circle cx="50" cy="40" r="19" fill="#fff"/><path d="M33 47h34L50 72z" fill="#fff"/><circle cx="50" cy="40" r="12" fill="none" stroke="${c[1]}" stroke-width="2.5"/><circle cx="50" cy="40" r="5.5" fill="none" stroke="${c[1]}" stroke-width="2.5"/><path d="M26 80h48l-9-11H35z" fill="#fff"/>`,
    c => `<circle cx="37" cy="38" r="8" fill="#fff"/>` + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="${37 + 11.5 * Math.cos(a * Math.PI / 180)}" y1="${38 + 11.5 * Math.sin(a * Math.PI / 180)}" x2="${37 + 16 * Math.cos(a * Math.PI / 180)}" y2="${38 + 16 * Math.sin(a * Math.PI / 180)}" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`).join('') + `<circle cx="46" cy="52" r="10" fill="#fff"/><circle cx="58" cy="46" r="13" fill="#fff"/><circle cx="68" cy="53" r="9" fill="#fff"/><rect x="45" y="51" width="24" height="11" rx="4" fill="#fff"/>` + [47, 56, 65].map(x => `<line x1="${x}" y1="67" x2="${x - 2}" y2="75" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`).join(''),
    c => `<path d="M50 17Q53 47 83 50Q53 53 50 83Q47 53 17 50Q47 47 50 17Z" fill="#fff"/>`,
    c => `<rect x="26" y="28" width="48" height="36" rx="8" fill="#fff"/><path d="M38 62l-8 16 22-16z" fill="#fff"/><line x1="50" y1="36" x2="50" y2="50" stroke="${c[1]}" stroke-width="4.5" stroke-linecap="round"/><circle cx="50" cy="57" r="2.8" fill="${c[1]}"/>`
  ];
  const glossy = k => { const i = DOCK5.findIndex(d => d[0] === k), g = GL[i]; return `<svg viewBox="0 0 100 100"><defs><linearGradient id="gb${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E2E2E2"/><stop offset=".5" stop-color="#6E6E6E"/><stop offset="1" stop-color="#C4C4C4"/></linearGradient><linearGradient id="gf${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset=".5" stop-color="${g[1]}"/><stop offset="1" stop-color="${g[2]}"/></linearGradient><linearGradient id="gh${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity=".02"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#gb${i})"/><circle cx="50" cy="50" r="46.5" fill="#3C3C3C"/><circle cx="50" cy="50" r="44.5" fill="url(#gf${i})"/>${GI[i](g)}<ellipse cx="50" cy="29" rx="33" ry="19" fill="url(#gh${i})"/></svg>`; };
  // Lokální simulace, bez zápisu do CAN nebo systémového zvuku.
  const air = {fan:5, front:true, rear:false, loop:true, flow:'body', volume:2};
  function adjustConsole(k) {
    if (k === 'plus' || k === 'minus') {
      air.volume = clamp(air.volume + (k === 'plus' ? 1 : -1),0,30);
      toast('Simulace hlasitosti · ' + air.volume);
    } else if (k === 'fan') air.fan = (air.fan + 1) % 7;
    else if (k === 'loop' || k === 'outside') air.loop = k === 'loop';
    else if (k === 'front' || k === 'rear') air[k] = !air[k];
    else air.flow = k;
    render();
  }
  WT.DOCK_BAR = ['Spodní lišta DASH', 'Pět zkratek, simulace ventilace a hlasitosti. Podržením hudby otevřeš telefon.', 'DOCK', 3.5, 2, 2, 1];
  WT.DOCK_BAR.grid = [21, 3];
  W_RENDER.DOCK_BAR = (c, W, H, pv, fixed = false) => {
    const s = Math.min(W/768,H/170);
    const key = (k,title,x,y,w,h,body,cls='',lit=false) =>
      `<div class="key407 ${cls}${lit?' lit407':''}" title="${title}" aria-label="${title}" ${pv?'':'data-act="console407:'+k+'"'} style="left:${x-w/2}px;top:${y-h/2}px;width:${w}px;height:${h}px">${body}</div>`;
    const svg = (body,box='0 0 64 44') => `<svg viewBox="${box}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
    const volume = [44,724].map(x => [true,false].map(up =>
      key(up?'plus':'minus',up?'Zesílit':'Ztlumit',x,48+(up?0:65),60,60,
        svg(`<path stroke-width="6" d="M19 22h26${up?'M32 9v26':''}"/>`+
          [2,3,5,4,2].map((n,i)=>`<path stroke="${up&&i===3?'#5ad4e4':'white'}" stroke-width="6" stroke-dasharray="3 1" stroke-linecap="butt" d="M${16+i*8} 53v-${n*4}"/>`).join(''),'0 0 64 64'),'vol407')).join('')).join('');
    const glass = ['front','rear'].map((k,i)=>key(k,i?'Výhřev zadního okna':'Odmlžení čelního skla',i?106:124,i?103:50,48,44,
      svg(`<path d="${i?'M14 34H7V6h50v28h-7':'M15 33L5 11Q32 -5 59 11L49 33'}"/>`+
        [21,32,43].map(x=>`<path stroke="#ff4336" d="M${x} 40c-5-10 5-10 0-23m-3 5 3-7 3 7"/>`).join('')),'',air[k])).join('');
    const intake = ['loop','outside'].map((k,i)=>key(k,i?'Venkovní vzduch':'Recirkulace',i?655:636,i?103:50,57,44,
      svg(`<path d="M7 32H3V21L14 18 24 10H43L53 19 61 22V32H56a6 6 0 0 1-12 0H19a6 6 0 0 1-12 0Z"/><path d="${i?'M1 24h21l-5-5m5 5-5 5':'M24 21q7-9 17-2l-1-4m1 4h-5m5 5q-7 7-17 1'}"/>`),'',air.loop===!i)).join('');
    const fan = key('fan','Ventilátor · '+air.fan,384,27,118,45,svg(
      [0,90,180,270].map(a=>`<path transform="rotate(${a} 22 21)" fill="white" stroke="none" d="M22 21C-1 13 22 -6 25 10Z"/>`).join('')+
      Array.from({length:6},(_,i)=>`<path stroke="${i<air.fan?'#13ef00':'#eee'}" stroke-width="7" stroke-linecap="butt" d="M${48+i*10} 35v-${7+i*2.7}"/>`).join('')+
      `<text x="94" y="12" stroke="none" fill="#13ef00" font-size="14" font-weight="bold">${air.fan}</text>`,'0 0 110 40'),'plate407');
    const flow = ['feet','body','head'].map((k,i)=>key(k,['Na nohy','Na tělo','Na hlavu'][i],[240,384,528][i],147,64,36,
      svg(`<circle cx="48" cy="8" r="4" fill="currentColor"/><path stroke-width="7" d="M45 18l-5 11H26l-9 11"/><path d="${['M10 19v16l-4-5m4 5 4-5','M5 13h21l-5-5m5 5-5 5M3 26h12l-3-3m3 3-3 3','M9 19Q16 8 33 8l-6-4m6 4-5 6'][i]}"/>`),'plate407',air.flow===k)).join('');
    const side = 76;
    const apps = DOCK5.slice(1).map(([k,n],i) => {
      const on = k === 'NAV' ? !!S.mapyWin : U.float === k;
      const act = pv ? '' : k === 'NAV' ? 'data-act="dnav" data-long="dnavoff"' : k === 'VOICE' ? 'data-act="voice"' : k === 'REPORT' ? 'data-act="reportwin"' : k === 'MUSIC' ? 'data-act="float:MUSIC" data-long="float:PHONE"' : 'data-act="float:WEATHER"';
      const tag = fixed ? 'button' : 'div';
      const title = i ? n : n+' · podrž pro telefon';
      const art = glossy(k).replace(/(id="|url\(#)/g, '$1'+(fixed?'fixed':pv?'preview':c.id)+'-');
      return `<${tag} aria-label="${title}" class="ic${on?' on':''}" ${act} title="${title}" style="position:absolute;left:${154+i*96}px;top:51px;width:${side}px;height:${side}px;border-radius:50%">${art}</${tag}>`;
    }).join('');
    return `<div class="dk5 console407"><div style="position:absolute;left:50%;top:50%;width:768px;height:170px;transform:translate(-50%,-50%) scale(${s})">${volume+glass+intake+fan+flow+apps}</div></div>`;
  };

  const beforeConsole = act;
  act = function(action, el, e) {
    if (action.startsWith('console407:')) return adjustConsole(action.split(':')[1]);
    return beforeConsole(action, el, e);
  };

  const renderExistingBars = renderBars;
  renderBars = function () {
    renderExistingBars();
    if (!bottomDockActive()) return;
    const bar = document.getElementById('bottombar');
    bar.classList.add('dash-bottom');
    seamless(bar, SCREEN_H - BOTTOM_BAR);
    const markup = W_RENDER.DOCK_BAR(null, SCREEN_W, BOTTOM_BAR, false, true);
    if (!bar.querySelector('.dk5') || bar._dockMarkup !== markup) bar.innerHTML = markup;
    bar._dockMarkup = markup;
    bar.querySelector('.dk5').inert = !!(U.editing || U.panel || U.dialog);
  };

  // ---------- rychloměr (obrázek 3712) ----------
  function speedP(c, W, H, pv) {
    const o = obd2(), v = GPS.speed != null ? GPS.speed : o.speedKmh;
    const txt = v == null ? '–' : String(Math.round(v)), lim = SpeedLimit.value;
    const col = v == null ? '#F4F7FA' : speedColor(v, '#F4F7FA');
    const fs = Math.min(H * (H >= 200 ? 0.34 : 0.5), W * 0.34, 150), sign = clamp(Math.min(W, H) * 0.24, 40, 86);
    const br = Math.min(W, H) * 0.09;
    const bars = H >= 200, mid = bars ? '30%' : '50%';
    const corner = (pos) => `<i style="position:absolute;${pos};width:${br}px;height:${br}px;border-color:#6D9EEB;border-style:solid;border-width:0"></i>`;
    return `<div class="pc ${pv ? '' : 'clickable'}" ${pv ? '' : 'data-act="panel:CAR"'} style="border-radius:${LOOK.corner}px;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(180deg,rgba(52,60,72,.92),rgba(26,31,39,.95));background-size:${W / 12}px ${W / 12}px,${W / 12}px ${W / 12}px,auto">` +
      corner(`left:16px;top:16px;border-left-width:3px;border-top-width:3px;border-top-left-radius:6px`) + corner(`right:16px;bottom:16px;border-right-width:3px;border-bottom-width:3px;border-bottom-right-radius:6px`) +
      (lim ? `<div style="position:absolute;right:${W * 0.07}px;top:${H * 0.08}px;width:${sign}px;height:${sign}px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 ${sign * 0.11}px #D3382F,0 6px 14px rgba(0,0,0,.5);display:grid;place-items:center;color:#111;font-weight:700;font-size:${sign * 0.4}px">${lim}</div>` : '') +
      `<div style="position:absolute;left:${W * 0.07}px;top:${mid};transform:translateY(-55%);display:flex;align-items:baseline;gap:${fs * 0.12}px"><b class="num" style="font-size:${fs}px;font-weight:700;line-height:1;color:#fff;text-shadow:0 0 ${fs * 0.18}px rgba(255,255,255,.45),0 4px 10px rgba(0,0,0,.6)">${txt}</b></div>` +
      `<div style="position:absolute;left:${W * 0.07}px;top:calc(${mid} + ${fs * 0.42}px);width:${fs * (txt.length * 0.55)}px;height:${Math.max(3, fs * 0.04)}px;border-radius:3px;background:${col === '#F4F7FA' ? '#E8B931' : col};box-shadow:0 0 12px ${col === '#F4F7FA' ? '#E8B931' : col}"></div>` + (bars ? speedBars(W, H, v) : '') + `</div>`;
  }

  // proužky Spotřeba | Dojezd dole v rychloměru (podle Meridianu)
  function speedBars(W, H, v) {
    const t1 = CAR.trip1, t2 = CAR.trip2, stand = !v;
    const fs = clamp(H * 0.055, 11, 17), pad = W * 0.08;
    const km = t => t && t.distanceKm != null ? t.distanceKm + ' km' : '–', av = t => t && t.avgL100 != null ? decimal(t.avgL100) + ' l/100' : '–';
    const row = (lab, a, b, ca, cb) => `<div class="row" style="align-items:baseline"><span style="flex:1.2;font-size:${fs}px;letter-spacing:.06em;font-weight:600;color:#C9D1DA">${lab}</span><b class="nowrap" style="flex:1;text-align:right;font-size:${fs * 1.15}px;color:${ca || '#fff'}">${a}</b><b class="nowrap" style="flex:1;text-align:right;font-size:${fs * 1.15}px;color:${cb || '#fff'}">${b}</b></div>`;
    return `<div class="col" style="position:absolute;left:${pad}px;right:${pad}px;bottom:${H * 0.07}px;gap:${H * 0.022}px">` +
      row('', 'TRIP 1', 'TRIP 2', '#3FD0C9', '#7AA6FF') + `<div style="height:1px;background:rgba(255,255,255,.12)"></div>` +
      row('VZDÁLENOST', km(t1), km(t2)) + row('PRŮMĚR', av(t1), av(t2)) +
      `<div class="row" style="align-items:baseline"><span style="flex:1;font-size:${fs}px;letter-spacing:.06em;font-weight:600;color:#C9D1DA">OKAMŽITÁ</span><b class="nowrap" style="font-size:${fs * 1.15}px;color:#fff">${stand ? 'stojí' : CAR.instantL100 != null ? decimal(CAR.instantL100) + ' l/100' : '–'}</b></div></div>`;
  }

  // ---------- stav vozu (obrázek 3711) ----------
  const SPOTS = [['bonnet', 50, 8.5], ['frontLeft', 3, 29], ['frontRight', 97, 29], ['rearLeft', 3, 45], ['rearRight', 97, 45], ['tailgate', 50, 67]];
  const NAMES = { frontLeft: 'levé přední dveře', frontRight: 'pravé přední dveře', rearLeft: 'levé zadní dveře', rearRight: 'pravé zadní dveře', tailgate: 'víko kufru', bonnet: 'kapota' };
  // Stav vozu (připomínky 13. 12.): jen model vozu, u každých dveří jemná záře – zelená zavřeno, červená otevřeno
  function carP(c, W, H, pv) {
    const d = CAR.linked ? (CAR.doors || {}) : null;
    const ih = H * 0.9, iw = ih * 439 / 973, ix = (W - iw) / 2, iy = (H - ih) / 2;
    const g = clamp(iw * 0.42, 30, 90);
    const glow = SPOTS.filter(([k]) => k !== 'bonnet').map(([k, x, y]) => {
      const col = !d ? '140,150,165' : d[k] ? '255,70,60' : '52,208,107', a = !d ? 0.25 : d[k] ? 0.85 : 0.55;
      const w = k === 'tailgate' ? g * 1.5 : g, h = k === 'tailgate' ? g * 0.8 : g * 1.3;
      return `<i style="position:absolute;left:${ix + iw * x / 100 - w / 2}px;top:${iy + ih * y / 100 * 1.36 - h / 2}px;width:${w}px;height:${h}px;border-radius:50%;background:radial-gradient(closest-side,rgba(${col},${a}),rgba(${col},${a * 0.35}) 55%,rgba(${col},0));pointer-events:none"></i>`;
    }).join('');
    const title = !d ? 'Bez dat z auta' : Object.keys(NAMES).filter(k => d[k]).map(k => NAMES[k]).join(', ') || 'Vše zavřeno';
    // záře pod autem (okolí dveří) + slabší odlesk přes karoserii (mix-blend screen)
    return `<div class="pc ${pv ? '' : 'clickable'}" ${pv ? '' : 'data-act="panel:CAR"'} title="${title}" style="border-radius:${LOOK.corner}px">${glow}` +
      `<img src="assets/car_407sw.png" style="position:absolute;left:${ix}px;top:${iy}px;width:${iw}px;height:${ih}px;filter:drop-shadow(0 16px 20px rgba(0,0,0,.7))">` +
      `<div style="position:absolute;inset:0;mix-blend-mode:screen;opacity:.6;pointer-events:none">${glow}</div></div>`;
  }
  for (const [t, fn] of [['SPEED_GAUGE', speedP], ['DOORS', carP]]) {
    const base = W_RENDER[t];
    W_RENDER[t] = (c, W, H, pv) => c.look === 1 ? fn(c, W, H, pv) : base(c, W, H, pv);
  }

  // ---------- rychlá navigace 18 × 5 (obrázek 3708) ----------
  const NAVI = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="#4CC46B" stroke-width="2" stroke-linejoin="round"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>',
    work: '<svg viewBox="0 0 24 24" fill="none" stroke="#5AA8E6" stroke-width="2" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/></svg>',
    fuel: '<svg viewBox="0 0 24 24" fill="none" stroke="#E0B23C" stroke-width="2" stroke-linejoin="round"><path d="M5 20V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v15M4 20h11M5 10h9M14 9h2l2 2v6a1.5 1.5 0 0 0 3 0V9l-3-3"/></svg>',
    park: '<svg viewBox="0 0 24 24" fill="none" stroke="#9B7BEA" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M10 16V8h3a2.5 2.5 0 0 1 0 5h-3"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="#E86A8A" stroke-width="2" stroke-linejoin="round"><path d="M12 4l2.4 5 5.6.6-4.2 3.8 1.2 5.6L12 16.3 7 19l1.2-5.6L4 9.6 9.6 9z"/></svg>'
  };
  const NAV_DEF = [{ name: 'Domů', icon: 'home', addr: '' }, { name: 'Práce', icon: 'work', addr: '' }, { name: 'Čerpací stanice', icon: 'fuel', addr: 'čerpací stanice' }, { name: 'Parkoviště', icon: 'park', addr: 'parkoviště' }];
  const navT = () => { const l = S.prefs.navTargets || NAV_DEF; return l.map((t, i) => Object.assign({}, t, { addr: i === 0 ? S.prefs.homeAddress : i === 1 ? S.prefs.workAddress : t.addr })); };
  WT.QUICK_NAV = ['Rychlá navigace', 'Domů | Práce (volitelně další dva cíle); otevře navigaci Mapy.com v plovoucím okně. Rozložení 1 × 2 nebo 2 × 2 přepneš tlačítkem Vzhled', 'NAVIGATION', 3, 3, 2, 1];
  WT.QUICK_NAV.grid = [18, 5];
  W_RENDER.QUICK_NAV = (c, W, H, pv) => {
    const four = c.look === 1, list = navT().slice(0, four ? 4 : 2);
    return `<div class="qn" style="grid-template-columns:1fr 1fr;grid-template-rows:${four ? '1fr 1fr' : '1fr'}">${list.map((t, i) => `<div class="t" ${pv ? '' : `data-act="qnav:${i}" data-long="qnavedit:${i}"`} style="${four ? '' : 'font-size:22px'}">${NAVI[t.icon] || NAVI.star}<span class="nowrap" style="overflow:hidden;text-overflow:ellipsis">${esc(t.name)}</span></div>`).join('')}</div>`;
  };

  // ---------- OBD dlaždice 9 × 6 (obrázek 3713/3714) ----------
  const TILE = {
    BOOST: ['Plnicí tlak turba', 'bar', o => o.mapKpa == null ? null : Math.max(0, (o.mapKpa - (o.baroKpa || 100)) / 100), v => v < 0.05 ? 'Bez přetlaku' : v > 1.3 ? 'Vysoký přetlak' : 'Přeplňování', 'line', 'mapKpa', 2],
    AMBIENT: ['Venkovní teplota', '°C', o => o.ambientC, v => v <= 3 ? 'Pozor, může klouzat' : 'Venku', 'none', null, 0],
    THROTTLE: ['Plyn', '%', o => o.throttlePct, v => v < 3 ? 'Plyn uvolněný' : v > 80 ? 'Plný plyn' : 'Sešlápnutý', 'ring', null, 0],
    RPM: ['Otáčky', 'ot/min', o => o.rpm, v => v < 1000 ? 'Volnoběh' : v > 4000 ? 'Vysoké otáčky' : 'Jízda', 'spark', 'rpm', 0],
    SPEED: ['Rychlost', 'km/h', o => GPS.speed != null ? GPS.speed : o.speedKmh, v => v < 1 ? 'Vůz stojí' : 'Jízda', 'line', 'speedKmh', 0],
    COOLANT: ['Chladivo', '°C', o => o.coolantC, v => v < 60 ? 'Studený motor' : v >= 108 ? 'Přehřátí!' : 'Provozní teplota', 'ticks', null, 0],
    BATTERY: ['Akumulátor', 'V', o => CAR.volts != null ? CAR.volts : o.volts, v => v < 12.2 ? 'Slabé dobíjení' : v > 14.8 ? 'Přebíjení' : v >= 13.2 ? 'Dobíjí' : 'V pořádku', 'battery', null, 1],
    INTAKE: ['Nasávaný vzduch', '°C', o => o.intakeC, () => 'Teplota v sání', 'line', 'intakeC', 0],
    MAP: ['Tlak v sání', 'kPa', o => o.mapKpa, () => 'Absolutní tlak', 'wave', 'mapKpa', 0],
    LOAD: ['Zatížení motoru', '%', o => o.loadPct, () => 'Vypočtená zátěž', 'ring', null, 0],
    MAF: ['Průtok vzduchu', 'g/s', o => o.mafGs, v => v < 8 ? 'Volnoběh' : 'Jízda', 'wave', 'mafGs', 1],
    RAIL: ['Tlak v railu', 'bar', o => o.railBar, () => 'Common rail', 'wave', 'railBar', 0]
  };
  const BLUE = '#6FA3E6', AMBER = '#F0904A';
  const warnOf = (k, v) => v != null && ((k === 'BATTERY' && (v < 12.2 || v > 14.8)) || (k === 'COOLANT' && v >= 108) || (k === 'RPM' && v > 4500));
  function viz(kind, k, v, w, h, warn) {
    const col = warn ? AMBER : BLUE;
    if (kind === 'none') return '';
    if (kind === 'ring') { if (v == null || v <= 0) return ''; const r = h * 0.4, p = clamp((v || 0) / 100, 0, 1); return `<svg width="${h}" height="${h}"><circle cx="${h / 2}" cy="${h / 2}" r="${r}" stroke="rgba(255,255,255,.12)" stroke-width="${h * 0.09}" fill="none"/><path d="${arcPath(h / 2, h / 2, r, -90, Math.max(2, 360 * p))}" stroke="${col}" stroke-width="${h * 0.09}" fill="none" stroke-linecap="round"/></svg>`; }
    if (kind === 'ticks') { const n = 17, p = clamp(((v || 40) - 40) / 80, 0, 1); let s = ''; for (let i = 0; i < n; i++) { const a = Math.PI * (1 + i / (n - 1)), x0 = h + Math.cos(a) * h * 0.72, y0 = h * 0.9 + Math.sin(a) * h * 0.72, x1 = h + Math.cos(a) * h * 0.92, y1 = h * 0.9 + Math.sin(a) * h * 0.92; s += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${v != null && p > 0 && i / (n - 1) <= p ? col : 'rgba(255,255,255,.18)'}" stroke-width="3" stroke-linecap="round"/>`; } return `<svg width="${h * 2}" height="${h}">${s}</svg>`; }
    if (kind === 'battery') { const p = clamp(((v ?? 11.5) - 11.5) / 3, 0, 1), bw = h * 1.55; return `<svg width="${bw + 8}" height="${h}"><rect x="1" y="2" width="${bw}" height="${h - 4}" rx="8" stroke="rgba(255,255,255,.35)" stroke-width="2" fill="none"/><rect x="${bw + 2}" y="${h * 0.32}" width="5" height="${h * 0.36}" rx="2" fill="rgba(255,255,255,.35)"/><rect x="7" y="8" width="${Math.max(0, (bw - 12) * p)}" height="${h - 16}" rx="5" fill="${col}" style="filter:drop-shadow(0 0 6px ${col})"/></svg>`; }
    if (!Number.isFinite(v)) return '';
    const src = (hist[TILE[k][5]] || []).map(x => x[1]).filter(Number.isFinite);
    if (src.length < 2) return '';
    const mn = Math.min(...src), mx = Math.max(...src);
    const pts = src.map((y,i) => [i/(src.length-1)*Math.max(0,w-4)+2,
      mx-mn<1e-6 ? h/2 : h*.15+(1-(y-mn)/(mx-mn))*h*.7]);
    return `<svg width="${w}" height="${h}"><polyline points="${pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  }
  const fmt = (k, v) => v == null ? '–' : TILE[k][6] ? decimal(v, k === 'BOOST' ? 2 : 1) : String(Math.round(v));
  function obdTile(k, W, H, pv) {
    const m = TILE[k], o = obd2(), v = o.connected || k === 'BATTERY' || k === 'SPEED' ? m[2](o) : null, warn = warnOf(k, v);
    const small = H < 130, fs = clamp(Math.min(H * .45, W * .27), 8, 92), vh = clamp(H * (small ? 0.22 : 0.3), 18, 70);
    const sub = v == null ? (o.connected ? 'bez dat' : 'OBD odpojeno') : m[3](v);
    return `<div class="pc ${pv ? '' : 'clickable'}" ${pv ? '' : 'data-act="panel:OBD"'} style="border-radius:${LOOK.corner}px;padding:${H * 0.1}px ${W * 0.08}px">` +
      `<div class="cap" style="position:absolute;left:${W * 0.08}px;top:${H * 0.1}px">${m[0]}</div>` +
      `<div style="position:absolute;right:${W * 0.04}px;top:${H * 0.06}px">${W >= 140 && H >= 90 ? viz(m[4], k, v, W * .39, vh * .85, warn) : ''}</div>` +
      `<div style="position:absolute;left:${W * 0.08}px;bottom:${H * 0.1}px;right:${W * 0.06}px"><div style="display:flex;align-items:baseline;gap:8px"><b class="num" style="font-size:${fs}px;font-weight:650;line-height:1;color:${warn ? AMBER : '#F0F3F6'}">${fmt(k, v)}</b><span style="font-size:${fs * 0.42}px;color:#9AA6B4">${m[1]}</span></div>${small ? '' : `<div class="sub" style="color:${warn ? AMBER : '#8D99A7'};margin-top:4px">${sub}</div>`}</div></div>`;
  }
  const OLD = { M_RPM: 'RPM', M_COOLANT: 'COOLANT', M_INTAKE: 'INTAKE', M_LOAD: 'LOAD', M_THROTTLE: 'THROTTLE', M_BOOST: 'BOOST' };
  for (const k of Object.keys(TILE)) {
    const t = 'M_' + k;
    if (!WT[t]) WT[t] = [m0(k), '', 'VEHICLE', 1.5, 3, 1, 2];
    WT[t][0] = TILE[k][0]; WT[t][1] = ({ BOOST: 'Přetlak turba nad atmosférickým tlakem (OBD)', AMBIENT: 'Venkovní teplota z OBD', SPEED: 'Rychlost z GPS, bez GPS z OBD', BATTERY: 'Napětí palubní sítě a stav dobíjení', MAP: 'Absolutní tlak v sacím potrubí (OBD)', MAF: 'Hmotnostní průtok vzduchu (OBD)', RAIL: 'Tlak paliva v common railu (OBD)' })[k] || WT[t][1];
    WT[t][3] = 1.5; WT[t][4] = 3; WT[t].grid = [9, 6];
    W_RENDER[t] = (c, W, H, pv) => obdTile(k, W, H, pv);
  }
  function m0(k) { return TILE[k][0]; }
  // Spotřeba a dojezd z palubního počítače jsou nově v proužku Spotřeba | Dojezd.
  RETIRED.push('M_INSTANT', 'M_RANGE', 'OBD_ALL', 'DOCK_PHONE', 'DOCK_MUSIC', 'DOCK_NAV', 'DOCK_WEATHER');

  // ---------- Spotřeba | Dojezd (proužek 6 × 2) ----------
  WT.ECON = ['Spotřeba | Dojezd', 'Proužek s okamžitou spotřebou a dojezdem z palubního počítače (CAN box)', 'VEHICLE', 1, 1, 1, 1];
  WT.ECON.grid = [6, 2];
  W_RENDER.ECON = (c, W, H, pv) => {
    const fs = clamp(Math.min(H * 0.42, W * 0.1), 14, 40);
    const half = (l, v, u, warn) => `<div class="col" style="flex:1;min-width:0;justify-content:center;padding:0 ${W * 0.04}px"><div class="cap" style="font-size:${clamp(fs * 0.42, 9, 13)}px">${l}</div><div class="nowrap"><b class="num" style="font-size:${fs}px;font-weight:300;color:${warn ? AMBER : '#F0F3F6'}">${v}</b> <span style="font-size:${fs * 0.45}px;color:#9AA6B4">${u}</span></div></div>`;
    return `<div class="pc ${pv ? '' : 'clickable'}" ${pv ? '' : 'data-act="panel:CAR"'} style="border-radius:${Math.min(LOOK.corner, H / 2)}px;display:flex;align-items:stretch">${half('Spotřeba', CAR.instantL100 != null ? decimal(CAR.instantL100) : '–', 'l/100', CAR.instantL100 > 12)}<div style="width:1px;margin:${H * 0.2}px 0;background:rgba(255,255,255,.12)"></div>${half('Dojezd', CAR.rangeKm != null ? CAR.rangeKm : '–', 'km', CAR.rangeKm != null && CAR.rangeKm < 80)}</div>`;
  };

  WT.PEUGEOT_STATUS = ['Peugeot 407 – stav vozidla', 'Výstrahy vozidla, napětí, ruční brzda a světla', 'VEHICLE', 2, 4, 1, 2];
  WT.PEUGEOT_STATUS.exactSize = [12, 7];
  W_RENDER.PEUGEOT_STATUS = (cell, W, H, preview) => {
    const linked = CAR.linked;
    const volts = linked ? CAR.volts : null;
    const warnings = linked && Array.isArray(CAR.warnings) ? CAR.warnings : null;
    const messages = (warnings || []).map(code => S.warningLabels[code] ||
      (typeof code === 'number' ? 'Výstraha 0x' + code.toString(16).toUpperCase().padStart(2, '0') : String(code)));
    if (V40.obd().connected && DTC.sample === (S.prefs.dataMode === 'demo')) {
      for (const code of DTC.codes || []) messages.push(code + ' – ' + dtcText(code));
    }
    const warning = messages.length ? messages[0] + (messages.length > 1 ? ' (+' + (messages.length - 1) + ')' : '')
      : warnings ? 'Žádné výstrahy' : 'Bez dat z auta';
    const field = (name, value, state) => `<div><div>${name}</div><strong data-state="${state}">${esc(value)}</strong></div>`;
    const flag = (name, value, on, off, good) => {
      if (!linked || typeof value !== 'boolean') return field(name, DASH, 'unknown');
      return field(name, value ? on : off, value === good ? 'ok' : 'bad');
    };
    const scale = Math.min(W / 380, H / 216);
    return `<div class="peugeot-status" ${preview ? '' : 'data-act="panel:CAR"'}><div class="ps-face" style="transform:translate(-50%,-50%) scale(${scale})">
      <div class="ps-warnings" title="${esc(messages.join(' · '))}">${field('Výstrahy vozidla', warning, messages.length ? 'bad' : warnings ? 'ok' : 'unknown')}</div>
      <svg class="ps-car" viewBox="60 302 1140 500" aria-hidden="true"><image href="assets/peugeot_status.webp" width="1295" height="1214" preserveAspectRatio="none"/></svg>
      <div class="ps-readings">${field('Napětí', Number.isFinite(volts) ? decimal(volts) + ' V' : DASH, voltageStatus(volts))}
      ${flag('Ruční brzda', CAR.handbrake, 'Zataženo', 'Povoleno', false)}
      ${flag('Světla', CAR.headlights, 'Zapnuto', 'Vypnuto', true)}</div>
      </div></div>`;
  };

  // ---------- Kontrola vozu 9 × 12 ----------
  function checks() {
    const o = obd2(), v = CAR.volts != null ? CAR.volts : o.volts, d = CAR.linked ? (CAR.doors || {}) : null, open = d ? Object.keys(NAMES).filter(k => d[k]) : [];
    const codes = DTC.codes || [], warns = (CAR.warnings || []);
    const motor = !o.connected ? ['Motor', 'OBD odpojeno', 'none'] : codes.length ? ['Motor', `Chladivo ${o.coolantC != null ? o.coolantC + ' °C' : '–'} · kódy závad: ${codes.join(', ')}`, 'warn'] : o.coolantC >= 108 ? ['Motor', `Přehřátí: ${o.coolantC} °C`, 'bad'] : ['Motor', `Chladivo ${o.coolantC != null ? o.coolantC + ' °C' : '–'} · bez závad`, 'ok'];
    const charge = v == null ? ['Dobíjení', 'bez dat', 'none'] : v < 12.2 ? ['Dobíjení', `Napětí ${decimal(v)} V${o.rpm ? ` při ${o.rpm} ot/min` : ''} (běžně 13,5–14,6 V)`, 'warn'] : ['Dobíjení', `Napětí ${decimal(v)} V`, 'ok'];
    const doors = !d ? ['Dveře a víka', 'bez dat z auta', 'none'] : open.length ? ['Dveře a víka', 'Otevřeno: ' + open.map(k => NAMES[k]).join(', '), 'warn'] : ['Dveře a víka', 'Vše zavřeno', 'ok'];
    const wr = !CAR.linked ? ['Výstrahy', 'bez dat z auta', 'none'] : warns.length ? ['Výstrahy', warns.map(w => (S.warningLabels || {})[w] || 'výstraha ' + w).join(', '), 'bad'] : ['Výstrahy', 'Žádné', 'ok'];
    return [motor, charge, doors, wr];
  }
  const LC = { ok: '#34D06B', warn: AMBER, bad: '#FF5A4E', none: '#5D6773' };
  WT.CAR_CHECK = ['Kontrola vozu', 'Motor, dobíjení, dveře a výstrahy na jednom místě; tlačítkem spustíš úplný test (chybové kódy)', 'VEHICLE', 1.5, 7, 1, 3];
  WT.CAR_CHECK.grid = [9, 12];
  W_RENDER.CAR_CHECK = (c, W, H, pv) => {
    const l = checks(), bad = l.filter(x => x[2] === 'warn' || x[2] === 'bad').length;
    const rows = l.map((r, i) => `<div style="flex:1;display:flex;gap:14px;align-items:center;border-top:1px solid rgba(255,255,255,.07);min-height:0"><span class="ld" style="background:${LC[r[2]]};box-shadow:0 0 10px ${LC[r[2]]}"></span><div style="min-width:0"><div style="font-size:20px;color:#EEF2F6">${r[0]}</div><div class="sub" style="color:${r[2] === 'ok' || r[2] === 'none' ? '#8D99A7' : LC[r[2]]};font-size:15px">${esc(r[1])}</div></div></div>`).join('');
    return `<div class="pc" style="border-radius:${LOOK.corner}px;display:flex;flex-direction:column;padding:18px 20px">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><span class="cap">Kontrola vozu</span><span class="sub">${bad ? 'Upozornění: ' + bad : 'Vše v pořádku'}</span></div>${rows}` +
      `<div class="btn4 blue ${pv ? '' : 'clickable'}" ${pv ? '' : 'data-act="diag:run"'} style="height:54px;margin-top:10px">Zkontrolovat znovu</div></div>`;
  };

  // ---------- Chybové kódy 15 × 7 ----------
  WT.DTC = ['Chybové kódy', 'Načtení a vymazání chybových kódů motoru (OBD režim 03/04) s popisem z databáze', 'VEHICLE', 2.5, 4, 2, 3];
  WT.DTC.grid = [15, 7];
  W_RENDER.DTC = (c, W, H, pv) => {
    const o = V40.obd(), codes = DTC.codes, n = codes ? codes.length : null;
    const compact = H < 190;
    const list = codes ? codes.slice(0, H > 260 ? 3 : 2).map(k => `<div class="nowrap" style="font-size:16px;overflow:hidden;text-overflow:ellipsis"><b style="color:${AMBER};font-weight:600">${k}</b>&nbsp; ${esc(dtcText(k))}</div>`).join('') : `<div class="sub">${o.connected ? 'Klepni na Načíst' : 'Připoj OBD adaptér'}</div>`;
    return `<div class="pc" style="border-radius:${LOOK.corner}px;display:flex;flex-direction:column;padding:${compact ? 6 : 16}px ${compact ? 10 : 20}px">` +
      `<div style="display:flex;align-items:center;gap:10px;flex-shrink:0"><span class="cap" style="flex:1">Chybové kódy</span>${DTC.at ? `<span class="sub">načteno ${hm(DTC.at)}${DTC.sample ? ' · ukázka' : ''}</span>` : ''}<div class="rbtn ${pv ? '' : 'clickable'}" ${pv ? '' : 'data-act="dtc:search"'} style="width:${compact ? 30 : 42}px;height:${compact ? 30 : 42}px;flex-shrink:0;box-shadow:inset 0 0 0 1.5px #2f5da8;background:#0e1828">${icon('search', compact ? 19 : 26, '#cfe0ff')}</div></div>` +
      `<div style="display:flex;align-items:baseline;gap:10px;margin-top:2px"><b class="num" style="font-size:${compact ? 24 : 40}px;line-height:1.1;font-weight:300;color:${n ? AMBER : n === 0 ? '#34D06B' : '#8D99A7'}">${n == null ? '–' : n}</b><span class="sub" style="font-size:${compact ? 14 : 18}px">${n == null ? 'nenačteno' : n === 1 ? 'kód' : n >= 2 && n <= 4 ? 'kódy' : 'kódů'}</span></div>` +
      `<div style="flex:1;min-height:0;display:flex;flex-direction:column;gap:6px;overflow:hidden">${list}</div>` +
      `<div style="display:flex;gap:12px;margin-top:${compact ? 2 : 10}px;flex-shrink:0"><div class="btn4 blue ${pv ? '' : 'clickable'}" ${pv ? '' : 'data-act="dtc:read"'} style="flex:1;height:${compact ? 30 : 48}px">Načíst</div><div class="btn4 dark ${pv ? '' : 'clickable'}" ${pv ? '' : 'data-act="dtc:clear"'} style="flex:1;height:${compact ? 30 : 48}px">Vymazat</div></div></div>`;
  };

  // ---------- Monitory 15 × 5 ----------
  WT.MONITORS = ['Monitory', 'Připravenost testů emisí (OBD režim 01, PID 01) a kontrolka motoru', 'VEHICLE', 2.5, 3, 2, 2];
  WT.MONITORS.grid = [15, 5];
  W_RENDER.MONITORS = (c, W, H, pv) => {
    const m = monitors(), codes = DTC.codes || [];
    const mil = codes.length > 0;
    const grid = m ? m.map(([n, s]) => `<div class="nowrap" style="display:flex;align-items:center;gap:8px;font-size:15px;line-height:22px;color:#D5DCE4"><span class="ld" style="width:9px;height:9px;background:${s === 'ok' ? '#34D06B' : AMBER}"></span>${n}</div>`).join('') : `<div class="sub" style="grid-column:1/-1">OBD odpojeno</div>`;
    return `<div class="pc ${pv ? '' : 'clickable'}" ${pv ? '' : 'data-act="diag:run"'} style="border-radius:${LOOK.corner}px;display:flex;flex-direction:column;padding:12px 18px;gap:6px">` +
      `<div style="display:flex;justify-content:space-between"><span class="cap">Monitory</span><span style="font-size:15px;color:${mil ? AMBER : '#34D06B'}">${m ? (mil ? 'Kontrolka motoru svítí' : 'Kontrolka motoru nesvítí') : ''}</span></div>` +
      `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0 10px">${grid}</div>` +
      (codes.length && H > 140 ? `<div style="margin-top:auto;padding:6px 0;font-size:15px;overflow:hidden;text-overflow:ellipsis" class="nowrap"><b style="color:${AMBER}">${codes[0]}</b>&nbsp; ${esc(dtcText(codes[0]))}</div>` : '') + `</div>`;
  };

  CATEGORIES.DIAG = 'Diagnostika';
  for (const t of ['CAR_CHECK', 'DTC', 'MONITORS']) WT[t][2] = 'DIAG';
  for (const k of Object.keys(TILE)) WT['M_' + k][2] = 'DIAG';

  // Velikosti v mřížce 24 × 21 přesně podle Kuby (Widgets.kt gridW/gridH).
  const _w = wt.w, _h = wt.h;
  wt.w = t => WT[t].exactSize?.[0] ?? (WT[t].grid ? WT[t].grid[0] : _w(t));
  wt.h = t => WT[t].exactSize?.[1] ?? (WT[t].grid ? Math.max(1, Math.round(WT[t].grid[1] * S.rows / 21)) : _h(t));

  // Lišta úprav: Vzhled přepíná i rozložení rychlé navigace.
  const _eb = editBarHtml;
  editBarHtml = function () {
    const sel = Layout.page(U.slot).cells.find(c => c.id === U.selected);
    let h = _eb();
    if (sel && sel.type === 'QUICK_NAV') h = h.replace(/(data-act="look"[^>]*>)([\s\S]*?)(<\/div>)/, `$1${icon('palette', 26, P.Text)}<span style="font-size:17px;font-weight:600">${sel.look === 1 ? '2 × 2' : '1 × 2'}</span>$3`);
    return h;
  };

  // ---------- plovoucí okno navigace ----------
  const _fl = render;
  render = function () {
    _fl();
    if (U.float !== 'NAVWIN') return;
    const host = document.getElementById('floatHost'), t = navT()[U.navIdx || 0];
    const html = `<div class="scrim" data-act="float:close"></div><div class="win" data-stop="1" style="--b:#4FA3FF;top:40px"><div class="wh"><div><b>Navigace – ${esc(t.name)}</b><small>Mapy.com v plovoucím okně · ${esc(t.addr || 'adresa není zadaná')}</small></div><div class="x" data-act="float:close">${icon('close', 30, '#F2F5F9')}</div></div>` +
      `<div class="map4"><svg width="100%" height="100%" viewBox="0 0 552 330"><rect width="552" height="330" fill="#e8ede3"/><g stroke="#fff" stroke-width="14"><path d="M0 90h552M0 240h552M140 0v330M400 0v330"/></g><path d="M60 300C140 240 160 150 260 140S380 60 470 40" stroke="#2f7df6" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="60" cy="300" r="11" fill="#2f7df6" stroke="#fff" stroke-width="4"/><path d="M470 40c-10-18-24-26-24-40a24 24 0 0 1 48 0c0 14-14 22-24 40z" transform="translate(0 22)" fill="#e5342f"/></svg><div style="position:absolute;left:14px;top:14px;background:#fff;color:#123;border-radius:12px;padding:8px 12px;font-size:15px;box-shadow:0 4px 12px rgba(0,0,0,.25)">V rádiu tu poběží aplikace Mapy.com</div></div></div>`;
    if (host._last !== html) { host.innerHTML = html; host._last = html; }
  };

  // ---------- nastavení: nové členění ----------
  const D = { soundAlerts: true, diagAuto: true, diagNotify: true, logAuto: true, logMinM: 100, exportEvery: 'off', ghExport: false, ghRepo: '', ghToken: '', fuelRise: true, serviceWatch: true, stkDate: '', serviceDate: '', obdAuto: true, obdInterval: 500, dashBar: true };
  for (const k of Object.keys(D)) if (S.prefs[k] === undefined) S.prefs[k] = D[k];
  const note = t => `<div style="color:${P.Muted};font-size:13px;margin:-2px 0 8px;line-height:1.4">${t}</div>`;
  const H2 = (t, ic) => `<div class="row" style="align-items:center;gap:10px;margin:26px 0 6px">${icon(ic, 26, LOOK.accent)}<div style="font-size:19px;font-weight:700;letter-spacing:1.5px;color:${LOOK.accent}">${t}</div></div>`;
  const choice = (label, opts, cur, key) => `<div class="srow"><div class="lab">${label}</div></div><div class="hscroll" style="margin:-4px 0 8px">${opts.map(([v, n]) => pill(n, String(cur) === String(v), `sp:${key}:${v}`)).join('')}</div>`;
  const _sb = settingsBody;
  settingsBody = function () {
    const pr = S.prefs, a = S.appearance, o = V40.obd();
    let h = `<div style="color:${P.Muted};font-size:14px;line-height:1.45">Nastavení je rozdělené do pěti částí. U každé volby je krátce vysvětleno, co dělá.</div>`;
    h += H2('WIDGETY', 'widgets');
    h += `<div class="hscroll" style="gap:10px;margin-bottom:8px">` + BACKGROUND_NAMES.map((n, i) => `<div class="col clickable" data-act="ap:bg:${i}" style="align-items:center"><div style="width:56px;height:74px;border-radius:12px;background:${backgroundCss(i, LOOK.light)};box-shadow:inset 0 0 0 ${a.background === i ? 3 : 1}px ${a.background === i ? LOOK.accent : tA(.2)}"></div><div style="color:${P.Muted};font-size:12px">${n}</div></div>`).join('') + `</div>`;
    h += `<div class="col" style="gap:12px">` + slider('Průhlednost oken a karet', Math.round(a.cardAlpha * 100) + ' %', a.cardAlpha, 0.2, 1, 0.01, 'cardAlpha') + slider('Zaoblené rohy', a.corner + ' dp', a.corner, 0, 36, 1, 'corner') + slider('Mezery mezi widgety', a.gap + ' dp', a.gap, 0, 20, 1, 'gap') + slider('Velikost písma', Math.round(a.textScale * 100) + ' %', a.textScale, 0.8, 1.4, 0.05, 'textScale') + `</div>`;
    h += choice('Písmo', FONTS, a.font, 'font') + choice('Motiv', [['dark', 'Tmavý'], ['light', 'Světlý'], ['auto', 'Podle systému']], a.theme, 'theme');
    h += note('Barvu zvýraznění, rámečky a mapy najdeš v Menu › Vzhled.');
    h += H2('CHOVÁNÍ APLIKACE', 'tune');
    h += sw('Horní lišta Dash 407', pr.dashBar, 'pref:dashBar') + note('Vlastní lišta s tlačítky Aplikace, Domů, skladby, Nastavení a Zpět místo lišty rádia. V rádiu je potřeba jednou povolit službu přístupnosti „Horní lišta Dash 407“ (Nastavení Androidu › Přístupnost) a oprávnění přes adb. Pojistka: podržením Domů na 3 s se lišta vypne.');
    h += tf('Mapy.com API klíč', 'mapyKeyFake', '') + note('Klíč získáš zdarma na developer.mapy.com (Můj účet › API klíče). Zůstává jen v rádiu, do GitHubu se nikdy nenahraje. V sandboxu se nezadává.');
    h += tf('Adresa Domů', 'homeAddress', pr.homeAddress) + tf('Adresa Práce', 'workAddress', pr.workAddress) + note('Cíle pro widget Rychlá navigace. Stačí ulice a město, Mapy.com adresu dohledají.');
    h += slider('Délka úvodní animace', decimal(a.introSeconds) + ' s', a.introSeconds, 2, 8, 0.5, 'introSeconds');
    h += sw('Zvukové výstrahy', pr.soundAlerts, 'pref:soundAlerts') + note('Krátké pípnutí při otevřených dveřích za jízdy, přehřátí motoru, nízkém napětí a nové chybě motoru.');
    h += H2('OBD', 'bluetooth');
    h += `<div class="srow"><div class="lab">Zařízení</div><div style="color:${P.Muted}">OBDII (ELM327 v2.1)</div></div><div class="srow"><div class="lab">Stav spojení</div><div style="color:${o.connected ? '#34D06B' : P.Muted}">${o.connected ? 'Připojeno · čtu data' : 'Odpojeno'}</div></div>`;
    h += choice('Frekvence obnovení dat', [[250, '4× za s'], [500, '2× za s'], [1000, '1× za s'], [2000, 'každé 2 s']], pr.obdInterval, 'obdInterval') + note('Častější čtení = plynulejší ručičky, ale levný adaptér ELM327 může nestíhat. Doporučeno 2× za sekundu.');
    h += sw('Připojit automaticky po spuštění', pr.obdAuto, 'pref:obdAuto') + `<div class="row" style="gap:8px;margin:4px 0">${btn('Vybrat adaptér a podrobnosti', 'panel:OBD')}</div>`;
    h += H2('DIAGNOSTIKA', 'build');
    h += sw('Automatická kontrola 10 s po nastartování', pr.diagAuto, 'pref:diagAuto') + note('Po nastartování motoru Dash 407 načte chybové kódy a monitory. Výsledek ukáže widget Kontrola vozu.');
    h += sw('Upozornění na výstrahy', pr.diagNotify, 'pref:diagNotify') + note('Když přibude chybový kód nebo výstraha z CAN, objeví se upozornění nahoře na ploše.');
    h += `<div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0">${btn('Databáze kódů / hledání', 'dtc:search')}${btn('Spustit úplný test', 'diag:run', true)}</div>`;
    h += H2('KNIHA JÍZD', 'menu_book');
    h += sw('Zapisovat jízdy automaticky', pr.logAuto, 'pref:logAuto') + note('Jízda = od nastartování do vypnutí motoru (otáčky z OBD), bez OBD podle GPS.');
    h += choice('Nejkratší délka pro zápis', [[100, '100 m'], [300, '300 m'], [500, '500 m'], [1000, '1 km']], pr.logMinM, 'logMinM');
    h += choice('Automatický export do Excelu', [['off', 'Vypnuto'], ['day', 'Denně'], ['week', 'Týdně'], ['month', 'Měsíčně']], pr.exportEvery, 'exportEvery') + note('Soubor .xlsx se uloží do Stažené/Dash407.');
    h += sw('Export na GitHub po nastartování', pr.ghExport, 'pref:ghExport') + note('Nahraje Excel do tvého <b>soukromého</b> repozitáře. Token (fine-grained, jen Contents: read/write pro to jedno repo) zůstává jen v rádiu.');
    if (pr.ghExport) h += tf('Repozitář (uživatel/název)', 'ghRepo', pr.ghRepo) + tf('Token', 'ghTokenFake', '');
    h += `<div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0">${btn('Otevřít knihu jízd', 'panel:LOGBOOK')}${btn('Sdílet / odeslat', 'share:log')}</div>`;
    h += sw('Zapisovat tankování automaticky', pr.autoFuel, 'pref:autoFuel') + note('U čerpací stanice (podle OpenStreetMap) se po minutě stání nabídne zápis tankování.');
    h += sw('Upozornění na nárůst spotřeby', pr.fuelRise, 'pref:fuelRise') + note('Když je poslední nádrž o 15 % horší než dlouhodobý průměr.');
    h += sect('Servis') + sw('Hlídat servisní prohlídky', pr.serviceWatch, 'pref:serviceWatch') + note('Upozorní 30 dní nebo 1 000 km před termínem oleje, filtrů, brzd a STK.');
    h += tf('Nejbližší servis (datum)', 'serviceDate', pr.serviceDate, 'date') + tf('STK platí do', 'stkDate', pr.stkDate, 'date');
    h += `<div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0">${btn('Otevřít servisní knížku', 'panel:SERVICE')}${btn('Export do Excelu', 'share:svcx')}${btn('Sdílet / odeslat', 'share:svc')}</div>`;
    h += H2('SANDBOX A SYSTÉM', 'settings');
    return h + _sb();
  };
  const _in = onInput;
  onInput = function (e, final) {
    const f = e.target.dataset && e.target.dataset.f;
    if (f === 'ghRepo' || f === 'serviceDate' || f === 'stkDate') { S.prefs[f] = e.target.value; save(); return; }
    if (f === 'mapyKeyFake' || f === 'ghTokenFake') return; // klíče se v sandboxu neukládají (veřejné repo)
    return _in(e, final);
  };

  // ---------- akce ----------
  function readDtc() {
    const o = V40.obd();
    if (!o.connected) { toast('OBD adaptér není připojený'); return; }
    DTC.codes = S.prefs.dataMode === 'demo' ? ['P0401'] : []; DTC.at = Date.now(); DTC.sample = S.prefs.dataMode === 'demo';
    toast(DTC.codes.length ? `Načteno: ${DTC.codes.length} kód (ukázka)` : 'Bez chybových kódů'); render();
  }
  function searchDialog() {
    const q = (U.dtcQ || '').trim().toUpperCase();
    const hits = Object.keys(DTC_DB).filter(k => !q || k.includes(q) || DTC_DB[k].toUpperCase().includes(q)).slice(0, 30);
    dialog('Databáze chybových kódů', `<div class="row" style="gap:8px"><input class="tf" style="flex:1" data-f="dlg.q" placeholder="Kód nebo slovo, např. P0401 nebo turbo" value="${esc(U.dtcQ || '')}">${btn('Hledat', 'dtc:find', true)}</div><div style="max-height:380px;overflow:auto;margin-top:10px">${hits.map(k => `<div style="padding:8px 2px;border-bottom:1px solid ${P.Line}"><b style="color:${AMBER}">${k}</b> ${esc(DTC_DB[k])}</div>`).join('') || `<div style="color:${P.Muted}">Nic nenalezeno.</div>`}</div><div style="color:${P.Muted};font-size:12px;margin-top:8px">Obecné kódy podle normy SAE J2012. Kódy výrobce (P1xxx) popisuje jen diagnostika PSA.</div>`, [['Zavřít', 'dlgclose']]);
  }
  const _act2 = act;
  act = function (name, el, e) {
    const [a, b, c] = name.split(':');
    switch (a) {
      case 'voice': toast('V rádiu se spustí hlasový asistent (Google)'); return;
      case 'qnav': { const t = navT()[+b]; if (!t.addr) { toast(`Nejdřív zadej adresu – podrž tlačítko ${t.name}`); return; } U.navIdx = +b; U.float = 'NAVWIN'; render(); return; }
      case 'qnavedit': {
        const t = navT()[+b]; U.dlg = { name: t.name, addr: t.addr, i: +b };
        dialog('Cíl navigace', `<div class="tflabel">Název</div><input class="tf" data-f="dlg.name" maxlength="20" value="${esc(t.name)}"><div class="tflabel">Adresa nebo hledání</div><input class="tf" data-f="dlg.addr" value="${esc(t.addr || '')}"><div class="hscroll" style="margin-top:10px">${Object.keys(NAVI).map(k => `<div class="pill clickable" data-act="qnicon:${k}" style="background:${tA(.07)}">${NAVI[k].replace('<svg', '<svg width="24" height="24"')}</div>`).join('')}</div>`, [['Zrušit', 'dlgclose'], ['Uložit', 'qnavsave']]);
        return;
      }
      case 'qnicon': U.dlg.icon = b; toast('Ikona vybrána'); return;
      case 'qnavsave': {
        const l = (S.prefs.navTargets || NAV_DEF).map(x => Object.assign({}, x)), i = U.dlg.i;
        l[i].name = (U.dlg.name || l[i].name).slice(0, 20); if (U.dlg.icon) l[i].icon = U.dlg.icon;
        if (i === 0) S.prefs.homeAddress = U.dlg.addr || ''; else if (i === 1) S.prefs.workAddress = U.dlg.addr || ''; else l[i].addr = U.dlg.addr || '';
        S.prefs.navTargets = l; save(); closeDialog(); render(); return;
      }
      case 'look': {
        const page = Layout.page(U.slot), sel = page.cells.find(x => x.id === U.selected);
        if (sel && sel.type === 'QUICK_NAV') { U.undo.push([U.slot, page.cells]); Layout.setCells(U.slot, page.cells.map(x => x.id === sel.id ? Object.assign({}, x, { look: sel.look === 1 ? 0 : 1 }) : x)); toast(sel.look === 1 ? 'Rozložení 1 × 2' : 'Rozložení 2 × 2'); render(); return; }
        break;
      }
      case 'dtc':
        if (b === 'read') { readDtc(); return; }
        if (b === 'clear') { if (S.prefs.dataMode !== 'demo') { toast('Sandbox nemůže mazat závady skutečného auta.'); return; } dialog('Vymazat ukázkové kódy?', 'Změní se pouze simulace v Sandboxu, ne skutečné auto.', [['Zrušit', 'dlgclose'], ['Vymazat', 'dtc:clearok']]); return; }
        if (b === 'clearok' && S.prefs.dataMode === 'demo') { DTC.codes = []; DTC.at = Date.now(); closeDialog(); toast('Ukázkové kódy vymazány'); render(); return; }
        if (b === 'search') { U.dtcQ = ''; searchDialog(); return; }
        if (b === 'find') { U.dtcQ = (U.dlg && U.dlg.q) || ''; searchDialog(); return; }
        return;
      case 'diag': readDtc(); return;
      case 'sp': { const v = isNaN(+c) ? c : +c; if (b === 'font' || b === 'theme') S.appearance[b] = c; else S.prefs[b] = v; save(); render(); refreshPanel(); return; }
      case 'share': toast(b === 'svcx' ? 'V rádiu se uloží Excel servisní knížky do Stažené/Dash407' : 'V rádiu se otevře nabídka Sdílet (e-mail, Disk…)'); return;
      case 'pref': if (['dashBar', 'soundAlerts', 'diagAuto', 'diagNotify', 'logAuto', 'ghExport', 'fuelRise', 'serviceWatch', 'obdAuto'].includes(b)) { S.prefs[b] = !S.prefs[b]; save(); render(); refreshPanel(); return; } break;
    }
    return _act2(name, el, e);
  };
  setInterval(() => { if (!U.editing && !U.panel && document.querySelector('[data-cell]')) obd2(); }, 1000);
  return { DTC_DB, dtcText };
})();

// 4.2: na Domů rychloměr a stav vozu na dotyk nereagují – klepnutí otevře rychlé nastavení (jako volné místo)
(function () {
  for (const t of ['SPEED_GAUGE', 'DOORS']) {
    const base = W_RENDER[t];
    W_RENDER[t] = (c, W, H, pv) => {
      const h = base(c, W, H, pv);
      if (pv || U.slot !== 'CENTER') return h;
      return h.replace(/data-act="[^"]*"/g, '').replace(/data-long="[^"]*"/g, '').replace(/\bclickable\b/g, '') +
        `<div data-act="bgtap" data-long="editmode" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px"></div>`;
    };
  }
})();

// 4.2: na Domů rychlá volba, rychloměr a stav vozu bez rámečku (přímo na pozadí) – jako LocalBare v rádiu
(function () {
  const st = document.createElement('style');
  st.textContent = '.bare>div,.bare .card,.bare .pc{background:none!important;box-shadow:none!important;border:none!important}.bare .pc>i[style*="border-style"]{display:none}.bare .pc:after,.bare .card:after,.bare .card:before{display:none}';
  document.head.appendChild(st);
  for (const t of ['PHONE_DIAL4', 'SPEED_GAUGE', 'DOORS']) {
    const base = W_RENDER[t];
    W_RENDER[t] = (c, W, H, pv) => {
      const h = base(c, W, H, pv);
      return U.slot === 'CENTER' ? `<div class="bare" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px">${h}</div>` : h;
    };
  }
})();

// ---------- 4.4: plocha Diagnostika = Kniha vozu podle Meridianu ----------
{
  WT.BOOK_OVERVIEW = ['Kniha vozu', 'Stav tachometru, dnešní jízdy, poslední tankování a příští servis; tlačítka otevřou knihu jízd, tankování a servis (jako v Meridianu)', 'VEHICLE', 4, 12, 2, 4];
  WT.BOOK_OVERVIEW.grid = [24, 21];
  const grp = n => Number(n).toLocaleString('cs-CZ');
  W_RENDER.BOOK_OVERVIEW = (c, W, H, pv) => {
    const compact = H < 420, km = Service.currentKm();
    const today = new Date().toDateString(), td = S.drives.filter(d => new Date(d.start).toDateString() === today);
    const act = S.trip && S.trip.active ? 1 : 0, cnt = td.length + act, m = td.reduce((s, d) => s + d.distanceM, 0) + (act ? S.trip.distanceM : 0);
    const word = cnt === 1 ? 'jízda' : cnt >= 2 && cnt <= 4 ? 'jízdy' : 'jízd';
    const lf = S.fuel.slice().sort((a, b) => b.date - a.date)[0];
    const due = Service.mostUrgent();
    const dueT = due ? due.label + ' · ' + (due.line || '').split('<br>')[0].replace('zbývá ', '') : '–';
    const row = (col, lab, val) => `<div class="row" style="align-items:center;gap:18px;padding:${compact ? 10 : 18}px 22px;border-radius:0"><i style="width:14px;height:14px;border-radius:50%;background:${col};box-shadow:0 0 12px ${col};flex:none"></i><span style="flex:1;font-size:${compact ? 12 : 14}px;letter-spacing:.08em;color:#AEB8C5">${lab}</span><b class="nowrap" style="flex:1.4;text-align:right;font-size:${compact ? 15 : 20}px;font-weight:500;color:#EEF2F6;overflow:hidden;text-overflow:ellipsis">${val}</b></div>`;
    const d = compact ? 64 : 96;
    const btn = (ic, col, act2, t) => `<div class="${pv ? '' : 'clickable'}" ${pv ? '' : `data-act="${act2}"`} title="${t}" style="width:${d}px;height:${d}px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 35%,#2A3038,#11151A);box-shadow:inset 0 0 0 2.5px ${col}CC,0 0 20px ${col}55">${icon(ic, Math.round(d * 0.42), col)}</div>`;
    return `<div class="col" style="position:absolute;inset:0;padding:12px 20px;color:#EEF2F6">` +
      `<div style="font-size:${compact ? 24 : 38}px;font-weight:500;letter-spacing:1px">KNIHA VOZU</div><div style="font-size:${compact ? 12 : 15}px;color:#AEB8C5">Peugeot 407 SW · kniha jízd, tankování, servis</div>` +
      `<div style="flex:.5"></div><div class="col" style="align-items:center"><small style="font-size:${compact ? 11 : 13}px;letter-spacing:.14em;color:#AEB8C5">STAV TACHOMETRU</small><div style="display:flex;align-items:baseline;gap:6px"><b class="num" style="font-size:${compact ? 30 : 52}px;font-weight:300">${km == null ? '—' : grp(km)}</b><span style="font-size:${compact ? 14 : 20}px;color:#AEB8C5">km</span></div></div>` +
      `<div class="col" style="gap:${compact ? 8 : 14}px;margin:${compact ? 8 : 18}px ${compact ? 4 : 28}px 0">${row('#4FA3FF', 'DNES', cnt + ' ' + word + ' · ' + decimal(m / 1000) + ' km')}${row('#FFB020', 'POSLEDNÍ TANKOVÁNÍ', lf ? new Date(lf.date).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric' }) + ' · ' + decimal(lf.litres) + ' l' : '–')}${row('#B48CFF', 'PŘÍŠTÍ SERVIS', dueT)}</div>` +
      `<div style="flex:1"></div><div class="row" style="justify-content:center;gap:${compact ? 18 : 34}px;margin-bottom:${compact ? 4 : 16}px">${btn('menu_book', '#4FA3FF', 'panel:LOGBOOK', 'Kniha jízd')}${btn('local_gas_station', '#FFB020', 'panel:FUEL', 'Tankování')}${btn('build', '#B48CFF', 'panel:SERVICE', 'Servis')}</div></div>`;
  };
}

// 4.6: výchozí stav vypínače Navigace je „Vypnuto“ – po odchodu z plochy Navigace se vrací do vypnuto (jako v rádiu)
{ let prev = null; setInterval(() => { try { if (prev === 'UP' && U.slot !== 'UP' && S.mapyWin) { S.mapyWin = false; render(); } prev = U.slot; } catch (e) {} }, 250); }
