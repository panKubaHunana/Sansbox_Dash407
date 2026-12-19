'use strict';
/* 3.0.4: OBD widgety s živými hodnotami – kopie home/WidgetsObd.kt (převzato z 5.0, Premium.kt).
   Sandbox se k adaptéru nepřipojí (iPhone neumí Bluetooth SPP): Snímek = hodnoty z prvního testu v autě 15. 11.,
   Ukázková jízda = simulované hodnoty, Bez auta = adaptér odpojený. */
const OBDW = (function () {
  const PText = '#EEF2F6', PCap = '#B8C2CE', PSub = '#8D99A7', PBlue = '#6FA3E6', PAmber = '#F0904A', POk = '#34D06B', PBad = '#FF5A4E', POff = '#5D6773';
  document.head.insertAdjacentHTML('beforeend', `<style>
.pc{position:absolute;inset:0;overflow:hidden;color:${PText}}
.pc .cap{font-size:13px;letter-spacing:1.6px;color:${PCap};font-weight:500;text-transform:uppercase;white-space:nowrap}
.pc .num{font-variant-numeric:tabular-nums}
.pc .sub{color:${PSub};font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pc .btn4{border-radius:16px;display:grid;place-items:center;font-size:17px;font-weight:500;cursor:pointer;box-shadow:0 6px 14px rgba(0,0,0,.45)}
.pc .btn4.blue{background:linear-gradient(180deg,#5b8ff0,#3c6fd6);color:#fff}
.pc .btn4.dark{background:linear-gradient(180deg,#16243a,#0e1828);color:#cfe0ff;box-shadow:inset 0 0 0 1.5px #2f5da8,0 6px 14px rgba(0,0,0,.45)}
.pc .ld{width:12px;height:12px;border-radius:50%;flex:none}
</style>`);

  // ---------- data (Obd.kt: ObdLive + ObdHistory) ----------
  const hist = {};
  function push(k, v) { if (v == null) return; const a = hist[k] || (hist[k] = []); const now = Date.now(); if (a.length && now - a[a.length - 1][0] < 900) return; a.push([now, v]); if (a.length > 40) a.shift(); }
  function live() {
    const mode = S.prefs.dataMode;
    if (mode === 'off') { for (const k of Object.keys(hist)) delete hist[k]; return { connected: false }; }
    if (mode === 'snapshot') return { connected: true, rpm: 820, coolantC: 66, intakeC: 11, mapKpa: 100, loadPct: 100, throttlePct: 82, volts: 13.1 };
    const t = Date.now() / 1000, v = GPS.speed || 0;
    const rpm = Math.round(Math.max(800, v * 28) + Math.sin(t * 2.1) * 25);
    const o = {
      connected: true, rpm, speedKmh: v, coolantC: 88, intakeC: 24, loadPct: Math.round(25 + v / 3),
      throttlePct: Math.round(8 + v / 6 + Math.sin(t) * 4), mapKpa: Math.round(100 + v * 0.9 + Math.sin(t * 1.3) * 6), baroKpa: 98,
      volts: 14.1, ambientC: Weather.tempC != null ? Math.round(Weather.tempC) : 6,
      mafGs: Math.round((3 + rpm / 220 + Math.sin(t) * 0.4) * 10) / 10, railBar: Math.round(280 + v * 6 + Math.sin(t * 1.3) * 12)
    };
    for (const k of ['rpm', 'speedKmh', 'mapKpa', 'mafGs', 'railBar', 'intakeC']) push(k, o[k]);
    return o;
  }

  // ---------- dlaždice (enum ObdTile) ----------
  const TILE = {
    RPM: ['Otáčky', 'ot/min', 'wave', 'rpm', 0, o => o.rpm, v => v < 1000 ? 'Volnoběh' : v > 4000 ? 'Vysoké otáčky' : 'Jízda'],
    SPEED: ['Rychlost', 'km/h', 'line', 'speedKmh', 0, o => GPS.speed != null ? GPS.speed : o.speedKmh, v => v < 1 ? 'Vůz stojí' : 'Jízda'],
    COOLANT: ['Chladivo', '°C', 'ticks', null, 0, o => o.coolantC, v => v < 60 ? 'Studený motor' : v >= 108 ? 'Přehřátí!' : 'Provozní teplota'],
    BATTERY: ['Akumulátor', 'V', 'battery', null, 1, o => CAR.volts != null ? CAR.volts : o.volts, v => v < 12.2 ? 'Slabé dobíjení' : v > 14.8 ? 'Přebíjení' : v >= 13.2 ? 'Dobíjí' : 'V pořádku'],
    INTAKE: ['Nasávaný vzduch', '°C', 'line', 'intakeC', 0, o => o.intakeC, () => 'Teplota v sání'],
    MAP: ['Tlak v sání', 'kPa', 'wave', 'mapKpa', 0, o => o.mapKpa, () => 'Absolutní tlak'],
    LOAD: ['Zatížení motoru', '%', 'ring', null, 0, o => o.loadPct, () => 'Vypočtená zátěž'],
    MAF: ['Průtok vzduchu', 'g/s', 'wave', 'mafGs', 1, o => o.mafGs, v => v < 8 ? 'Volnoběh' : 'Jízda'],
    RAIL: ['Tlak v railu', 'bar', 'wave', 'railBar', 0, o => o.railBar, () => 'Common rail'],
    BOOST: ['Plnicí tlak turba', 'bar', 'line', 'mapKpa', 2, o => o.mapKpa == null ? null : Math.max(0, (o.mapKpa - (o.baroKpa || 100)) / 100), v => v < 0.05 ? 'Bez přetlaku' : v > 1.3 ? 'Vysoký přetlak' : 'Přeplňování'],
    AMBIENT: ['Venkovní teplota', '°C', 'none', null, 0, o => o.ambientC, v => v <= 3 ? 'Pozor, může klouzat' : 'Venku'],
    THROTTLE: ['Plyn', '%', 'ring', null, 0, o => o.throttlePct, v => v < 3 ? 'Plyn uvolněný' : v > 80 ? 'Plný plyn' : 'Sešlápnutý']
  };
  const DESC = {
    RPM: 'Otáčky motoru z OBD s průběhem', SPEED: 'Rychlost z GPS, bez GPS z OBD, s průběhem', COOLANT: 'Teplota chladicí kapaliny z OBD',
    BATTERY: 'Napětí palubní sítě a stav dobíjení', INTAKE: 'Teplota nasávaného vzduchu z OBD', MAP: 'Absolutní tlak v sacím potrubí (OBD)',
    LOAD: 'Vypočtené zatížení motoru z OBD', MAF: 'Hmotnostní průtok vzduchu (OBD)', RAIL: 'Tlak paliva v common railu (OBD)',
    BOOST: 'Přetlak turba nad atmosférickým tlakem (OBD)', AMBIENT: 'Venkovní teplota z OBD', THROTTLE: 'Poloha plynu (škrticí klapky) z OBD'
  };
  const warnOf = (k, v) => v != null && ((k === 'BATTERY' && (v < 12.2 || v > 14.8)) || (k === 'COOLANT' && v >= 108) || (k === 'RPM' && v > 4500));
  const fmt = (k, v) => v == null ? '–' : TILE[k][4] ? decimal(v, TILE[k][4]) : String(Math.round(v));

  /** DrawScope.gauge – graf vpravo nahoře. */
  function gauge(kind, k, v, w, h, col) {
    if (kind === 'none') return '';
    if (kind === 'ring') {
      const d = h * 0.8, sw = h * 0.09, r = d / 2, cx = w - d / 2 - sw / 2, cy = h / 2, p = clamp((v || 0) / 100, 0, 1);
      return `<svg width="${w}" height="${h}"><circle cx="${cx}" cy="${cy}" r="${r}" stroke="rgba(255,255,255,.12)" stroke-width="${sw}" fill="none"/><path d="${arcPath(cx, cy, r, -90, Math.max(2, 360 * p))}" stroke="${col}" stroke-width="${sw}" fill="none" stroke-linecap="round"/></svg>`;
    }
    if (kind === 'ticks') {
      const n = 17, p = clamp(((v == null ? 40 : v) - 40) / 80, 0, 1), cx = w - h, cy = h * 0.9; let s = '';
      for (let i = 0; i < n; i++) { const a = Math.PI * (1 + i / (n - 1)); s += `<line x1="${cx + Math.cos(a) * h * 0.72}" y1="${cy + Math.sin(a) * h * 0.72}" x2="${cx + Math.cos(a) * h * 0.92}" y2="${cy + Math.sin(a) * h * 0.92}" stroke="${i / (n - 1) <= p ? col : 'rgba(255,255,255,.18)'}" stroke-width="3" stroke-linecap="round"/>`; }
      return `<svg width="${w}" height="${h}">${s}</svg>`;
    }
    if (kind === 'battery') {
      const bw = h * 1.55, x0 = w - bw - 8, p = clamp(((v == null ? 12 : v) - 11.5) / 3, 0.06, 1);
      return `<svg width="${w}" height="${h}"><rect x="${x0}" y="2" width="${bw}" height="${h - 4}" rx="8" stroke="rgba(255,255,255,.35)" stroke-width="2" fill="none"/><rect x="${x0 + bw + 1}" y="${h * 0.32}" width="5" height="${h * 0.36}" rx="2" fill="rgba(255,255,255,.35)"/><rect x="${x0 + 6}" y="7" width="${Math.max(8, (bw - 12) * p)}" height="${Math.max(0, h - 14)}" rx="5" fill="${col}"/></svg>`;
    }
    let src = (hist[TILE[k][3]] || []).map(x => x[1]);
    if (src.length < 3) src = kind === 'wave' ? Array.from({ length: 24 }, (_, i) => Math.sin(i * 1.3)) : [];
    const mn = Math.min(...src), mx = Math.max(...src);
    if (!src.length || mx - mn < 1e-6) return `<svg width="${w}" height="${h}"><line x1="0" y1="${h / 2}" x2="${w}" y2="${h / 2}" stroke="${col}" stroke-width="2.6" stroke-linecap="round"/></svg>`;
    const pts = src.map((y, i) => (i / (src.length - 1) * w).toFixed(1) + ',' + (h * 0.15 + (1 - (y - mn) / (mx - mn)) * h * 0.7).toFixed(1)).join(' ');
    return `<svg width="${w}" height="${h}"><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  }
  const cardStyle = () => `border-radius:${LOOK.corner}px;background:${LOOK.bare ? 'transparent' : LOOK.card}`;

  /** ObdTileWidget – obsah se počítá z rozměru widgetu (roste s velikostí). */
  function tile(k, W, H, pv) {
    const m = TILE[k], o = live();
    const v = o.connected || k === 'BATTERY' || k === 'SPEED' ? m[5](o) : null;
    const warn = warnOf(k, v), col = warn ? PAmber : PBlue;
    const sub = v == null ? (o.connected ? 'bez dat' : 'OBD odpojeno') : m[6](v);
    const small = H < 130, narrow = W < 260; // úzká dlaždice: graf pod nadpisem, aby ho nepřekryl
    const fs = clamp(Math.min(H * (small ? 0.36 : 0.32), W * 0.2), 22, 72);
    const vh = clamp(H * (small || narrow ? 0.2 : 0.3), 18, 70), gw = W * (small ? 0.4 : 0.46);
    return `<div class="pc ${pv ? '' : 'clickable'}" ${pv ? '' : 'data-act="panel:OBD"'} style="${cardStyle()}">` +
      `<div class="cap" style="position:absolute;left:${W * 0.08}px;top:${H * 0.1}px">${m[0]}</div>` +
      `<div style="position:absolute;right:${W * 0.06}px;top:${small ? H * 0.4 : narrow ? H * 0.24 : H * 0.1}px;width:${gw}px;height:${vh}px">${gauge(m[2], k, v, gw, vh, col)}</div>` +
      `<div style="position:absolute;left:${W * 0.08}px;bottom:${H * 0.1}px;right:${W * 0.04}px">` +
      `<div style="display:flex;align-items:baseline;gap:8px;white-space:nowrap"><b class="num" style="font-size:${fs}px;font-weight:300;line-height:1;color:${warn ? PAmber : PText}">${fmt(k, v)}</b><span style="font-size:${fs * 0.42}px;color:#9AA6B4">${m[1]}</span></div>` +
      (small ? '' : `<div class="sub" style="color:${warn ? PAmber : PSub};margin-top:4px">${sub}</div>`) + `</div></div>`;
  }

  // ---------- Chybové kódy a monitory (Dtc.kt) ----------
  const DTC = { codes: null, at: 0, busy: null, message: null };
  const DTC_DB = {
    P0100: 'Okruh snímače průtoku vzduchu (MAF)', P0101: 'Snímač průtoku vzduchu – rozsah/výkon', P0105: 'Okruh snímače tlaku v sání (MAP)', P0115: 'Okruh snímače teploty chladicí kapaliny',
    P0190: 'Okruh snímače tlaku paliva v railu', P0234: 'Přeplňování motoru – překročen plnicí tlak', P0299: 'Turbodmychadlo – nízký plnicí tlak', P0380: 'Okruh žhavicích svíček',
    P0400: 'Recirkulace výfukových plynů (EGR) – průtok', P0401: 'Recirkulace výfukových plynů – nedostatečný průtok', P0403: 'Okruh ventilu EGR', P0420: 'Účinnost katalyzátoru pod mezí',
    P0560: 'Systémové napětí', P0562: 'Systémové napětí nízké', P2002: 'Filtr pevných částic (FAP) – účinnost pod mezí', P242F: 'Filtr pevných částic – zanesení popelem'
  };
  const dtcText = c => DTC_DB[c] || (c[0] === 'P' && c[1] !== '0' ? 'Kód výrobce (PSA) – popis není v databázi' : 'Popis není v databázi');
  const MON = [['Vynechávání', 'misfire'], ['Palivo', 'fuel'], ['Komponenty', 'comp'], ['Katalyzátor', 'cat'], ['Plnicí tlak', 'boost'], ['Výfuk. čidla', 'exh'], ['Filtr FAP', 'pm'], ['EGR', 'egr']];
  function monitors() {
    if (!DTC.at || !live().connected) return [];
    const bad = (DTC.codes || []).includes('P0401') ? ['egr'] : [];
    return MON.map(([n, k]) => [n, bad.includes(k) ? 'wait' : 'ok']);
  }
  function read() {
    if (!live().connected) { toast('OBD adaptér není připojený'); return; }
    DTC.busy = 'read'; render();
    setTimeout(() => { DTC.busy = null; DTC.codes = S.prefs.dataMode === 'demo' ? ['P0401'] : []; DTC.at = Date.now(); DTC.message = null; render(); }, 900);
  }
  function clear() {
    if (!live().connected) { toast('OBD adaptér není připojený'); return; }
    if (!confirm('Vymazat chybové kódy?\n\nVymaže kódy a zhasne kontrolku motoru. Zároveň se vynulují monitory emisí – před STK je pak potřeba pár dní jezdit. Mazej jen při vypnutém motoru a zapnutém zapalování.')) return;
    DTC.busy = 'clear'; render();
    setTimeout(() => { DTC.busy = null; DTC.codes = []; DTC.at = Date.now(); DTC.message = 'Kódy vymazány'; render(); }, 900);
  }
  const LC = { ok: POk, warn: PAmber, bad: PBad, none: POff };
  const NAMES = { frontLeft: 'levé přední dveře', frontRight: 'pravé přední dveře', rearLeft: 'levé zadní dveře', rearRight: 'pravé zadní dveře', tailgate: 'víko kufru', bonnet: 'kapota' };
  /** Obsah se kreslí v referenční velikosti a zvětší se koeficientem zoomOf (ObdZoom). */
  function zoomed(W, H, pv, act, inner) {
    const z = zoomOf(W, H), iw = W / z, ih = H / z;
    return `<div class="pc ${!pv && act ? 'clickable' : ''}" ${!pv && act ? `data-act="${act}"` : ''} style="${cardStyle()}"><div style="position:absolute;left:0;top:0;width:${iw}px;height:${ih}px;${z !== 1 ? `transform:scale(${z});transform-origin:0 0;` : ''}display:flex;flex-direction:column">${inner(iw, ih)}</div></div>`;
  }
  /* 3.0.4 (Kuba 19. 12.): Kontrola vozu a Chybové kódy se rozvrhnou podle skutečné velikosti widgetu –
     písmo a řádky se počítají z výšky, při malé výšce je řádek jednořádkový a tlačítko je malé kulaté v záhlaví.
     Stejně v home/WidgetsObd.kt. */
  const rbtn = (ic, sz, act, pv) => `<div class="${pv ? '' : 'clickable'}" ${pv ? '' : `data-act="${act}"`} style="width:${sz}px;height:${sz}px;border-radius:50%;display:grid;place-items:center;background:#0e1828;box-shadow:inset 0 0 0 1.5px #2f5da8;flex:none">${icon(ic, sz * 0.58, '#cfe0ff')}</div>`;
  function checkRows() {
    const o = live(), v = CAR.volts != null ? CAR.volts : o.volts, codes = DTC.codes || [];
    const cool = o.coolantC != null ? o.coolantC + ' °C' : '–';
    return [
      !o.connected ? ['Motor', 'OBD odpojeno', 'none'] : codes.length ? ['Motor', `Chladivo ${cool} · kódy: ${codes.join(', ')}`, 'warn'] : (o.coolantC || 0) >= 108 ? ['Motor', `Přehřátí: ${cool}`, 'bad'] : ['Motor', `Chladivo ${cool} · ${DTC.codes == null ? 'kódy nenačteny' : 'bez závad'}`, 'ok'],
      v == null ? ['Dobíjení', 'bez dat', 'none'] : v < 12.2 ? ['Dobíjení', `${decimal(v)} V – slabé (běžně 13,5–14,6 V)`, 'warn'] : ['Dobíjení', `Napětí ${decimal(v)} V`, 'ok'],
      (() => { const d = CAR.linked ? CAR.doors : null; if (!d) return ['Dveře a víka', 'bez dat z auta', 'none']; const op = Object.keys(NAMES).filter(k => d[k]); return op.length ? ['Dveře a víka', 'Otevřeno: ' + op.map(k => NAMES[k]).join(', '), 'warn'] : ['Dveře a víka', 'Vše zavřeno', 'ok']; })(),
      !CAR.linked ? ['Výstrahy', 'bez dat z auta', 'none'] : (CAR.warnings || []).length ? ['Výstrahy', CAR.warnings.map(w => (S.warningLabels || {})[w] || 'výstraha ' + w).join(', '), 'bad'] : ['Výstrahy', 'Žádné', 'ok']
    ];
  }
  function carCheck(c, W, H, pv) {
    const rows = checkRows(), bad = rows.filter(r => r[2] === 'warn' || r[2] === 'bad').length;
    const pad = clamp(Math.min(W, H) * 0.06, 8, 20), capFs = clamp(H * 0.05, 11, 13), headH = clamp(H * 0.11, 26, 42);
    const bigBtn = H >= 300, btnH = bigBtn ? clamp(H * 0.12, 40, 54) : 0;
    const rh = (H - 2 * pad - headH - (bigBtn ? btnH + 8 : 0)) / 4, two = rh >= 46;
    const tFs = two ? clamp(rh * 0.36, 14, 20) : clamp(rh * 0.5, 11, 17), dFs = two ? clamp(rh * 0.28, 12, 15) : tFs * 0.9, dot = clamp(rh * 0.22, 7, 12);
    const busy = !!DTC.busy, can = !pv && !busy;
    const list = rows.map(r => {
      const dc = r[2] === 'ok' || r[2] === 'none' ? PSub : LC[r[2]];
      const txt = two ? `<div style="min-width:0;flex:1"><div style="font-size:${tFs}px;line-height:1.2;color:${PText};white-space:nowrap">${r[0]}</div><div style="font-size:${dFs}px;line-height:1.25;color:${dc};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r[1])}</div></div>`
        : `<div style="min-width:0;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:${tFs}px"><span style="color:${PText}">${r[0]}</span><span style="color:${dc}"> · ${esc(r[1])}</span></div>`;
      return `<div style="height:${rh}px;display:flex;align-items:center;gap:${clamp(rh * 0.25, 8, 14)}px;border-top:1px solid rgba(255,255,255,.08)"><span class="ld" style="width:${dot}px;height:${dot}px;background:${LC[r[2]]};box-shadow:0 0 6px ${LC[r[2]]}"></span>${txt}</div>`;
    }).join('');
    return `<div class="pc" style="${cardStyle()}"><div style="position:absolute;inset:${pad}px;display:flex;flex-direction:column">` +
      `<div style="height:${headH}px;display:flex;align-items:center;gap:8px"><span class="cap" style="font-size:${capFs}px;flex:1;overflow:hidden">Kontrola vozu</span><span class="sub" style="font-size:${capFs + 1}px;color:${bad ? PAmber : POk}">${busy ? 'Kontroluji…' : bad ? 'Upozornění: ' + bad : 'Vše v pořádku'}</span>${bigBtn ? '' : rbtn('refresh', headH * 0.95, 'obd:read', !can)}</div>` +
      list + (bigBtn ? `<div class="btn4 blue ${can ? 'clickable' : ''}" ${can ? 'data-act="obd:read"' : ''} style="height:${btnH}px;margin-top:8px;font-size:${clamp(btnH * 0.34, 14, 17)}px">${busy ? 'Kontroluji…' : 'Zkontrolovat znovu'}</div>` : '') + `</div></div>`;
  }
  function dtcW(c, W, H, pv) {
    const o = live(), codes = DTC.codes, n = codes ? codes.length : null, busy = !!DTC.busy, can = !pv && !busy;
    const pad = clamp(Math.min(W, H) * 0.06, 8, 20), capFs = clamp(H * 0.05, 11, 13), headH = clamp(H * 0.13, 28, 42);
    const btnH = clamp(H * 0.15, 30, 48), numFs = clamp(H * 0.14, 22, 40), lineFs = clamp(H * 0.055, 12, 16);
    const listH = H - 2 * pad - headH - numFs * 1.15 - btnH - 8, lines = Math.max(0, Math.floor(listH / (lineFs * 1.45)));
    const label = DTC.busy === 'read' ? 'načítám…' : DTC.busy === 'clear' ? 'mažu…' : n == null ? 'nenačteno' : n === 1 ? 'kód' : n >= 2 && n <= 4 ? 'kódy' : 'kódů';
    const msg = DTC.message || (codes == null ? (o.connected ? 'Klepni na Načíst' : 'Připoj OBD adaptér') : n === 0 ? 'Bez závad' : null);
    const list = lines < 1 ? '' : msg ? `<div style="font-size:${lineFs}px;color:${PSub};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(msg)}</div>` :
      codes.slice(0, lines).map(k => `<div style="font-size:${lineFs}px;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b style="color:${PAmber};font-weight:600">${k}</b>&nbsp; ${esc(dtcText(k))}</div>`).join('');
    const b = (t, cls, act) => `<div class="btn4 ${cls} ${can ? 'clickable' : ''}" ${can ? `data-act="${act}"` : ''} style="flex:1;height:${btnH}px;font-size:${clamp(btnH * 0.36, 13, 17)}px">${t}</div>`;
    return `<div class="pc" style="${cardStyle()}"><div style="position:absolute;inset:${pad}px;display:flex;flex-direction:column">` +
      `<div style="height:${headH}px;display:flex;align-items:center;gap:8px"><span class="cap" style="font-size:${capFs}px;flex:1;overflow:hidden">Chybové kódy</span>${DTC.at && W >= 300 ? `<span class="sub" style="font-size:${capFs + 1}px">${hm(DTC.at)}</span>` : ''}${rbtn('search', headH * 0.95, 'obd:search', pv)}</div>` +
      `<div style="display:flex;align-items:baseline;gap:10px;line-height:1.1"><b class="num" style="font-size:${numFs}px;font-weight:300;color:${n == null ? PSub : n === 0 ? POk : PAmber}">${n == null ? '–' : n}</b><span style="font-size:${numFs * 0.45}px;color:${PSub}">${label}</span></div>` +
      `<div style="flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column;justify-content:center">${list}</div>` +
      `<div style="display:flex;gap:${clamp(W * 0.03, 8, 12)}px;margin-top:8px">${b('Načíst', 'blue', 'obd:read')}${b('Vymazat', 'dark', 'obd:clear')}</div></div></div>`;
  }
  function monW(c, W, H, pv) {
    const o = live(), m = monitors(), codes = DTC.codes || [];
    return zoomed(W, H, pv, 'obd:read', (iw, ih) => {
      const mil = DTC.at ? codes.length > 0 : null;
      const rows = !m.length ? `<div class="sub" style="font-size:15px">${o.connected ? 'Klepni pro načtení monitorů' : 'OBD odpojeno'}</div>` :
        `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px 10px">${m.map(([n, s]) => `<div style="display:flex;align-items:center;gap:8px;font-size:15px;color:#D5DCE4;white-space:nowrap;overflow:hidden"><span class="ld" style="width:9px;height:9px;background:${s === 'ok' ? POk : PAmber}"></span>${n}</div>`).join('')}</div>`;
      return `<div style="flex:1;display:flex;flex-direction:column;gap:6px;padding:12px 18px;min-height:0">` +
        `<div style="display:flex;align-items:center"><span class="cap" style="flex:1">Monitory</span>${mil == null ? '' : `<span style="font-size:15px;color:${mil ? PAmber : POk}">${mil ? 'Kontrolka motoru svítí' : 'Kontrolka motoru nesvítí'}</span>`}</div>${rows}` +
        (codes.length && ih > 140 ? `<div style="margin-top:auto;padding:6px 14px;border-radius:12px;background:rgba(255,255,255,.05);font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b style="color:${PAmber}">${codes[0]}</b>&nbsp; ${esc(dtcText(codes[0]))}</div>` : '') + `</div>`;
    });
  }
  function search() {
    const q = prompt('Databáze chybových kódů – zadej kód nebo slovo (např. P0401 nebo turbo):', '');
    if (q == null) return;
    const s = q.trim().toLowerCase();
    const hits = Object.entries(DTC_DB).filter(([k, t]) => !s || k.toLowerCase().includes(s) || t.toLowerCase().includes(s)).slice(0, 8);
    alert(hits.length ? hits.map(([k, t]) => k + ' – ' + t).join('\n') : 'Nic nenalezeno.');
  }

  // ---------- registrace (Widgets.kt) ----------
  CATEGORIES.DIAG = 'Diagnostika';
  for (const k of Object.keys(TILE)) { WT['M_' + k] = [TILE[k][0], DESC[k], 'DIAG', 2, 3, 1, 2]; W_RENDER['M_' + k] = (c, W, H, pv) => tile(k, W, H, pv); }
  WT.CAR_CHECK = ['Kontrola vozu', 'Motor, dobíjení, dveře a výstrahy na jednom místě; tlačítkem spustíš úplný test', 'DIAG', 2, 4, 2, 3];
  WT.DTC = ['Chybové kódy', 'Načtení a vymazání chybových kódů motoru (OBD) s popisem z databáze', 'DIAG', 2, 4, 2, 3];
  WT.MONITORS = ['Monitory', 'Připravenost testů emisí a kontrolka motoru (OBD)', 'DIAG', 3, 3, 2, 2];
  W_RENDER.CAR_CHECK = carCheck; W_RENDER.DTC = dtcW; W_RENDER.MONITORS = monW;

  const _act = act;
  act = function (name, el) {
    if (name === 'obd:read') return read();
    if (name === 'obd:clear') return clear();
    if (name === 'obd:search') return search();
    return _act.apply(this, arguments);
  };
  return { live, DTC };
})();
