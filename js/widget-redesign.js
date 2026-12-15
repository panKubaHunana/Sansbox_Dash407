'use strict';
// Reference layout. Stored personal layouts are not overwritten unless the user chooses the preset.
const WIDGET_REFERENCE = {
  CENTER: [['PHONE_DIAL4',0,0,3,14],['SPEED_GAUGE',3,0,14,11,5],['TRIP_COMPUTER',3,11,14,7],['CLOCK',17,0,7,5],['DOORS',17,5,7,13,1],['DOCK_BAR',0,18,24,3]],
  DOWN: [['M_BATTERY',2,0,9,5],['M_RPM',13,0,9,5],['M_BOOST',2,5,9,5],['M_COOLANT',13,5,9,5],['M_MAF',2,10,9,5],['M_MAP',13,10,9,5],['MONITORS',0,15,12,6],['DTC',12,15,12,6]]
};
function sameWidgetLayout(a,b) {
  function sig(xs) { return JSON.stringify((xs || []).map(x => [x.type,x.x,x.y,x.w,x.h,x.scale || 1,x.look || 0]).sort()); }
  return sig(a) === sig(b);
}
function applyWidgetReference(onlyDefaults) {
  if (IS_PROPOSAL) return;
  const source = S.baseline && Layout.fromBaseline(S.baseline);
  let changed = false;
  S.pages = S.pages.map(p => {
    const tmpl = WIDGET_REFERENCE[p.slot];
    const old = source && source.find(q => q.slot === p.slot);
    if (!tmpl || (onlyDefaults && (!old || !sameWidgetLayout(p.cells,old.cells)))) return p;
    const edge = y => Math.round(y*S.rows/21);
    const cells = tmpl.map(([type,x,y,w,h,look],i) => ({
      id: 'widget-ref-'+p.slot+'-'+i,type,x,y:edge(y),w,h:edge(y+h)-edge(y),look:look || 0,scale:1
    }));
    if (!cells.every(c => Layout.fits(cells,c))) return p;
    if (sameWidgetLayout(p.cells,cells)) return p;
    changed = true;
    return Object.assign({},p,{cells});
  });
  if(changed) save();
}
function renderAuroraGauge(c,W,H,pv) {
  const snapshot = V40.obd();
  const raw = Number.isFinite(GPS.speed) ? GPS.speed : snapshot.connected ? snapshot.speedKmh : null;
  const speed = Number.isFinite(raw) && raw >= 0 ? Math.round(raw) : null;
  const txt = speed == null ? DASH : String(speed);
  const meta = W >= 150 && H >= 110;
  const plotH = H * (meta ? .84 : 1);
  const plotW = Math.min(W*.94,plotH*1.9);
  const digit = Math.min(plotH*.45,plotW/(Math.max(2,txt.length)*.68),154);
  const unit = clamp(digit*.22,7,24);
  const safe = String(c.id || 'preview').replace(/[^a-zA-Z0-9_-]/g,'-');
  const id = 'wg-'+safe;
  const radii = [45,42], cx=50, cy=50;
  const point = (angle,m=1) => {const a=angle*Math.PI/180;return [cx+Math.cos(a)*radii[0]*m,cy+Math.sin(a)*radii[1]*m];};
  const arc = sweep => {const [x0,y0]=point(135),[x1,y1]=point(135+sweep);return `M${x0} ${y0} A45 42 0 ${sweep>180?1:0} 1 ${x1} ${y1}`;};
  let svg='';
  const trace = LOOK.light ? 'rgba(0,0,0,.24)' : 'rgba(255,255,255,.25)';
  if(plotH>=46) {
    const ticks = Array.from({length:12},(_,i) => {
      const [x0,y0]=point(135+270*i/11,.86),[x1,y1]=point(135+270*i/11,.93);
      return `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${trace}" stroke-width="1"/>`;
    }).join('');
    const part=clamp(speed == null ? 0 : speed/220,0,1);
    svg=`<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><defs><linearGradient id="${id}" x1="0%" y1="80%" x2="100%" y2="0%"><stop stop-color="#44dcde"/><stop offset="50%" stop-color="#7869ff"/><stop offset="100%" stop-color="#ff5595"/></linearGradient></defs><path d="${arc(270)}" fill="none" stroke="${trace}" stroke-width="5.6" stroke-linecap="round"/>${ticks}${part>0?`<path d="${arc(part*270)}" fill="none" stroke="url(#${id})" stroke-width="5.6" stroke-linecap="round"/>`:''}</svg>`;
  }
  const limit=Number.isFinite(SpeedLimit.value) && SpeedLimit.value > 0 ? SpeedLimit.value : null;
  const detail = `Limit ${limit == null ? DASH : limit + ' km/h'}` + (snapshot.connected && Number.isFinite(snapshot.rpm) ? `   ·   ${snapshot.rpm} ot/min` : speed==null ? '   ·   Bez dat o rychlosti' : '');
  const detailFs = Math.min(H*.104,W/(pv?18:14),24);
  const click = pv ? '' : U.slot === 'CENTER' ? ' data-act="bgtap" data-long="editmode"' : ' data-act="panel:CAR"';
  return `<div class="wg fill"${click}>`+
    `<div class="wgplot" style="width:${plotW}px;height:${plotH}px">${svg}<div class="wgvalue" style="font-size:${digit}px;color:${LOOK.light ? P.Text : '#efeaff'}">${txt}${plotH>=41?`<small style="font-size:${unit}px;color:${P.Text}">km/h</small>`:''}</div></div>`+
    (meta?`<div class="wgmeta nowrap" style="font-size:${detailFs}px;color:${P.Text};bottom:${pv?7:2}px">${esc(detail)}</div>`:'')+`</div>`;
}
{
  const gauge = W_RENDER.SPEED_GAUGE;
  W_RENDER.SPEED_GAUGE = (c,W,H,pv) => c.look === 5 || (U.slot === 'CENTER' && !pv && (c.look || 0) <= 1)
    ? renderAuroraGauge(c,W,H,pv) : gauge(c,W,H,pv);
  const clock = W_RENDER.CLOCK;
  W_RENDER.CLOCK = (c,W,H,pv) => {
    if(c.look>0) return clock(c,W,H,pv);
    const now=new Date(), text=timeText(now,LOOK.seconds);
    const date=H>=60 ? `<div class="nowrap" style="font-size:${Math.min(H*.17,W/13,25)}px;padding-bottom:${H*.04}px;color:${P.Text}">${dateText(now)}</div>`:'';
    const size=Math.min(H*(date.length ? .64:.78),W/(text.length*.59),158);
    return `<div class="fill col" style="justify-content:space-around;text-align:center"><strong class="nowrap" style="font-size:${size}px;line-height:1.04;color:${P.Text};font-variant-numeric:tabular-nums">${text}</strong>${date}</div>`;
  };
}
