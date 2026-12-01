/* ===================== DERIVA CONTINENTAL ===================== */
H.tab({
  id: 'deriva', nav: 'Deriva continental', title: 'La deriva continental',
  init(el) {
    el.append(H.intro('Dinámica terrestre · 1.2.1', 'La deriva de los continentes: 540 millones de años en movimiento',
      'Wegener (1912) defendió que los continentes habían estado unidos en uno solo, Pangea, y se habían separado. No supo explicar qué los movía, y la idea se rechazó hasta los años sesenta. Aquí ves la reconstrucción de Merdith y otros (2021), sus pruebas y el viaje de tu municipio.',
      'Manual: apartado 1.2.1<br>Fig. 7.2<br>Datos: modelo de Merdith y otros (2021)'));
    const pg = T7.paleo();
    if (!pg) { el.append(H.info('Faltan los datos de las reconstrucciones (paleo.json).')); return; }
    el.append(H.fix('la deriva continental', [
      'Los mapas de la fig. 7.2 no son de Wegener: son reconstrucciones de los años setenta, basadas en Dietz y Holden (1970). Wegener dibujó Pangea; la división en <b>Laurasia</b> y <b>Gondwana</b> se debe a du Toit (1937).',
      'Las fechas de la fig. 7.2 son las de 1970. Hace 225 Ma no es el Pérmico, sino el Triásico superior: hoy el Pérmico acaba hace <b>252 Ma</b>, el Triásico hace <b>201</b>, el Jurásico hace <b>143</b> y el Cretácico hace <b>66</b> (ICS, 2026).',
      'El «efecto de proa» de Wegener (los continentes surcando el fondo oceánico como barcos) era físicamente imposible y fue la causa del rechazo de su teoría. Hoy se sabe que los continentes no se abren paso entre el fondo oceánico: viajan con él, dentro de placas de litosfera.',
    ]));
    const D = pg.D, IDX = (id) => D.pids.indexOf(id);
    const KIND = { meso: ['Mesosaurus (reptil acuático, Pérmico inferior)', '#c2402e', 'o'], glos: ['Glossopteris (helecho con semilla, Pérmico)', '#2d7a4c', 'o'], lyst: ['Lystrosaurus (reptil terrestre, Triásico inferior)', '#1f6f8b', 'o'],
      cyno: ['Cynognathus (reptil terrestre, Triásico)', '#8a4fb5', 'o'], glac: ['Depósitos glaciares del Carbonífero y el Pérmico', '#3aa7c9', 's'] };
    const STAGES = [
      [0, 20, 'El mundo actual toma forma: el Atlántico sigue abriéndose unos centímetros al año, el Mediterráneo se cierra y la India sigue empujando contra Asia.'],
      [20, 66, 'Cenozoico: la India choca con Asia hace unos 50 Ma y se levanta el Himalaya; Australia se separa de la Antártida; África se acerca a Europa (orogenia alpina: Pirineos, Béticas, Alpes).'],
      [66, 140, 'Cretácico: se abre el Atlántico Sur (desde hace unos 130 Ma) y la India viaja sola hacia el norte. Iberia gira y abre el golfo de Bizkaia.'],
      [140, 200, 'Jurásico: Pangea se rompe. Se abre el Atlántico central entre Norteamérica y África y quedan Laurasia al norte y Gondwana al sur, separadas por el mar de Tetis.'],
      [200, 335, 'Pangea: casi toda la tierra emergida forma un solo continente, rodeado por el océano Panthalassa, con el mar de Tetis abierto al este. La orogenia varisca (hercínica) que lo soldó levantó las montañas cuyos restos forman hoy el Macizo Ibérico.'],
      [335, 420, 'Devónico y Carbonífero: Gondwana, al sur, se acerca a Laurussia (Laurentia, Báltica y Avalonia ya unidas por la orogenia caledoniana) y se cierra el océano Rheico.'],
      [420, 490, 'Ordovícico y Silúrico: el océano Iapetus se cierra entre Laurentia, Báltica y Avalonia (orogenia caledoniana). Gondwana se extiende hasta el polo sur, con la glaciación de finales del Ordovícico.'],
      [490, 541, 'Cámbrico: Gondwana ya está reunido en el hemisferio sur; Laurentia, Báltica y Siberia son continentes separados.'],
    ];
    const stage = (t) => (STAGES.find((s) => t >= s[0] && t < s[1]) || STAGES[STAGES.length - 1])[2];

    /* ---------- mapa de la reconstrucción ---------- */
    const st = { t: 250, ev: true, belts: true, labs: true, mun: true };
    const card = H.h('div', { class: 'card' });
    const cv = H.h('canvas');
    const tsl = H.slider('Hace', 0, 540, 5, st.t, (v) => H.f(v) + ' millones de años', (v) => { st.t = v; draw(); });
    const play = H.h('button', { class: 'btn acc sm', type: 'button', style: { flex: 'none' } }, '▶ Animar de 540 Ma a hoy');
    let anim = null; play.onclick = () => {
      if (anim) { cancelAnimationFrame(anim); anim = null; play.textContent = '▶ Animar de 540 Ma a hoy'; return; }
      if (st.t <= 0) st.t = 540; play.textContent = '❚❚ Pausa'; let last = 0;
      const step = (ts) => { if (ts - last > 70) { last = ts; st.t = Math.max(0, st.t - 2); tsl.set(st.t); draw(); } if (st.t > 0 && card.isConnected) anim = requestAnimationFrame(step); else { anim = null; play.textContent = '▶ Animar de 540 Ma a hoy'; } };
      anim = requestAnimationFrame(step);
    };
    const keys = H.h('div', { class: 'row', style: { gap: '5px', justifyContent: 'flex-start', margin: '4px 0 8px' } });
    for (const t of [0, 50, 100, 150, 200, 250, 300, 400, 500]) { const b = H.h('button', { class: 'btn ghost sm', type: 'button', style: { flex: 'none' } }, t + ' Ma'); b.onclick = () => { st.t = t; tsl.set(t); draw(); }; keys.append(b); }
    const lay = H.h('div', { class: 'row', style: { gap: '4px 14px', justifyContent: 'flex-start' } });
    for (const [k, l] of [['ev', 'Pruebas de Wegener'], ['belts', 'Cordilleras caledonianas'], ['labs', 'Nombres actuales'], ['mun', 'Tu municipio']]) {
      const c = H.h('input', { type: 'checkbox' }); c.checked = st[k]; c.onchange = () => { st[k] = c.checked; draw(); }; lay.append(H.h('label', { class: 'chk', style: { flex: 'none' } }, c, l));
    }
    const info = H.h('div', { class: 'info', style: { marginTop: '10px' } });
    const leg = H.h('div', { class: 'legend' });
    for (const [k, [n, c, s]] of Object.entries(KIND)) leg.append(H.html(`<span><i style="background:${c};width:10px;height:10px;border-radius:${s === 'o' ? '50%' : '2px'}"></i>${n}</span>`));
    leg.append(H.html('<span><i style="background:#7a4b2a"></i>Cordilleras caledonianas y Apalaches</span>'));
    card.append(H.h('h3', {}, 'Los continentes en el tiempo'), H.h('p', { class: 'sub' }, 'Costas actuales de los continentes llevadas a su posición pasada. Las latitudes son reales (el modelo usa el paleomagnetismo de las rocas); las longitudes antiguas son aproximadas, porque el paleomagnetismo no las fija.'),
      tsl, H.h('div', { class: 'row', style: { justifyContent: 'space-between', gap: '8px' } }, keys, play), lay, H.h('div', { class: 'viz framed', style: { marginTop: '8px' } }, cv), leg, info);
    el.append(card);
    const muniIdx = () => { const p = H.place; if (!p.es) return -1; return H.MUNI.findIndex((m) => m.name === p.name && Math.abs(m.lat - p.lat) < 1e-6 && Math.abs(m.lon - p.lon) < 1e-6); };
    const munPlate = () => { const i = muniIdx(); if (i < 0) return null; const pi = D.muni[i]; const beg = D.mbeg[String(i)] ?? 600; return { pi, beg }; };
    const map = H.autoCanvas(cv, (w) => w * 0.5, (ctx, w, h) => {
      const P = T7.proj([-180, 180, -90, 90], w, h); map.P = P;
      ctx.fillStyle = '#dce9f1'; ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.strokeStyle = 'rgba(28,40,54,.18)'; ctx.setLineDash([3, 4]); ctx.lineWidth = 0.8;
      for (const lat of [-66.6, -23.4, 23.4, 66.6]) { ctx.beginPath(); ctx.moveTo(0, P.Y(lat)); ctx.lineTo(w, P.Y(lat)); ctx.stroke(); }
      ctx.setLineDash([]); ctx.strokeStyle = 'rgba(28,40,54,.35)'; ctx.beginPath(); ctx.moveTo(0, P.Y(0)); ctx.lineTo(w, P.Y(0)); ctx.stroke(); ctx.restore();
      ctx.fillStyle = 'rgba(28,40,54,.5)'; ctx.font = '10px system-ui'; ctx.textAlign = 'left'; ctx.fillText('ecuador', 4, P.Y(0) - 3); ctx.fillText('trópico', 4, P.Y(23.4) - 3); ctx.fillText('círculo polar', 4, P.Y(66.6) - 3);
      pg.draw(ctx, P, st.t, { fill: '#d6bd8a', stroke: 'rgba(140,110,70,.45)', lw: 0.4 });
      const pt = (pi, b, lat, lon) => (st.t <= b + 1e-6 ? pg.rot(pi, st.t, lat, lon) : null);
      if (st.belts) {
        ctx.save(); ctx.strokeStyle = '#7a4b2a'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.globalAlpha = 0.85;
        for (const [, pts] of D.belts) { const q = pts.map(([la, lo, pi, b]) => pt(pi, b, la, lo)).filter(Boolean); if (q.length > 1) { ctx.beginPath(); T7.path(ctx, P, q); ctx.stroke(); } }
        ctx.restore();
      }
      if (st.ev) for (const [k, , la, lo, pi, b] of D.ev) {
        const q = pt(pi, b, la, lo); if (!q) continue; const [, c, s] = KIND[k]; const x = P.X(q[1]), y = P.Y(q[0]);
        ctx.fillStyle = c; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.beginPath(); if (s === 'o') ctx.arc(x, y, 4.2, 0, 7); else ctx.rect(x - 4, y - 4, 8, 8); ctx.fill(); ctx.stroke();
      }
      if (st.labs) { ctx.font = '600 11px system-ui'; ctx.textAlign = 'center'; for (const [n, la, lo, pi, b] of D.labs) { const q = pt(pi, b, la, lo); if (!q) continue; const x = P.X(q[1]), y = P.Y(q[0]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.strokeText(n, x, y); ctx.fillStyle = '#5a3d1e'; ctx.fillText(n, x, y); } }
      if (st.mun) { const m = munPlate(); if (m && st.t <= m.beg) { const q = pg.rot(m.pi, st.t, H.place.lat, H.place.lon); T7.marker(ctx, P.X(q[1]), P.Y(q[0]), H.place.name); } }
      const per = T7.period(st.t), era = T7.era(st.t);
      ctx.fillStyle = T7.css(per[3]); ctx.fillRect(w - 170, 8, 162, 24); ctx.fillStyle = '#1c2836'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center'; ctx.fillText(`${per[0]} · ${era[0]}`, w - 89, 24);
    });
    const draw = () => {
      map.redraw();
      const per = T7.period(st.t);
      info.innerHTML = `<b>Hace ${H.f(st.t)} Ma · ${per[0]}.</b> ${stage(st.t)}`;
    };
    T7.hover(cv, map, (lat, lon, x, y) => {
      if (!st.ev) return null; let best = null, bd = 9;
      for (const [k, n, la, lo, pi, b] of D.ev) { if (st.t > b) continue; const q = pg.rot(pi, st.t, la, lo); const d = Math.hypot(map.P.X(q[1]) - x, map.P.Y(q[0]) - y); if (d < bd) { bd = d; best = n; void k; } }
      return best;
    });

    /* ---------- paleolatitud del municipio ---------- */
    const c2 = H.h('div', { class: 'card' });
    const cvL = H.h('canvas'); const chL = H.chart(cvL, 0.42);
    const lro = H.h('div', { class: 'readouts' }); const l1 = H.ro('Paleolatitud', 'hl'), l2 = H.ro('Franja climática aproximada'), l3 = H.ro('Bloque del modelo'); lro.append(l1, l2, l3);
    const msg = H.h('p', { class: 'small' });
    c2.append(H.h('h3', {}, 'El viaje de tu municipio'), H.h('p', { class: 'sub' }, 'Latitud que tenía el suelo de tu municipio en cada momento, según el bloque al que pertenece en el modelo. El cursor de tiempo es el del mapa de arriba. Las bandas marcan, de forma orientativa, las franjas de latitud de los climas actuales.'),
      H.h('div', { class: 'viz' }, cvL), lro, msg);
    el.append(c2);
    const zone = (lat) => { const a = Math.abs(lat); return a < 10 ? 'ecuatorial' : a < 23.4 ? 'tropical' : a < 35 ? 'subtropical (desiertos)' : a < 55 ? 'templada' : a < 66.6 ? 'subpolar' : 'polar'; };
    const drawL = () => {
      const m = munPlate();
      if (!m) { chL.draw({ xMin: 0, xMax: 540, yMin: -90, yMax: 90, series: [] }); l1.v.textContent = '—'; l2.v.textContent = '—'; l3.v.textContent = '—'; msg.innerHTML = 'Elige un municipio español con el botón «Cambiar» de la cabecera.'; return; }
      const pts = []; for (let t = 0; t <= 540; t += 5) pts.push([t, t <= m.beg ? pg.rot(m.pi, t, H.place.lat, H.place.lon)[0] : null]);
      const cur = st.t <= m.beg ? pg.rot(m.pi, st.t, H.place.lat, H.place.lon)[0] : null;
      chL.draw({ xMin: 0, xMax: 540, yMin: -90, yMax: 90, pad: { l: 46 }, xLabel: 'Hace … millones de años', yLabel: 'Latitud (°)',
        xTicks: [0, 66, 143, 201, 252, 299, 359, 420, 487, 539].map((v) => ({ v, label: H.f(v) })), yTicks: [-90, -60, -30, 0, 30, 60, 90].map((v) => ({ v, label: v + '°' })),
        bands: T7.PERIODS.filter((p) => p[1] < 540).map((p) => ({ x0: p[1], x1: Math.min(540, p[2]), color: T7.css(p[3], 0.18) })),
        hlines: [{ y: 23.4, color: '#c2402e', label: 'trópico' }, { y: -23.4, color: '#c2402e' }, { y: 66.6, color: '#1f6f8b', label: 'círculo polar' }, { y: -66.6, color: '#1f6f8b' }, { y: 0, color: '#888', dash: [] }],
        vlines: [{ x: st.t, color: '#1c2836', dash: [] }], series: [{ pts, color: '#b4531d', width: 2.5 }],
        markers: cur != null ? [{ x: st.t, y: cur, color: '#b4531d' }] : [],
        after: (ctx, X, Y) => { ctx.fillStyle = '#5a6878'; ctx.font = '10px system-ui'; ctx.textAlign = 'center'; for (const p of T7.PERIODS) if (p[1] < 540 && X(Math.min(540, p[2])) - X(p[1]) > 26) ctx.fillText(p[0].slice(0, 4) + '.', (X(p[1]) + X(Math.min(540, p[2]))) / 2, Y(84)); } });
      l1.v.innerHTML = cur != null ? `${H.f(Math.abs(cur), 0)}° <small>${cur < 0 ? 'sur' : 'norte'} · hoy ${H.f(H.place.lat, 0)}° N</small>` : '—';
      l2.v.textContent = cur != null ? zone(cur) : '—';
      l3.v.textContent = D.pname ? (D.pname[D.pids[m.pi]] || '') : '';
      const minL = Math.min(...pts.filter((p) => p[1] != null).map((p) => p[1]));
      const tMin = pts.find((p) => p[1] === minL)?.[0];
      msg.innerHTML = cur == null ? `Hace ${H.f(st.t)} Ma aún no existía el fondo oceánico sobre el que se levanta ${H.place.name}: se formó hace unos ${H.f(m.beg, 0)} Ma, cuando se abría el Atlántico central. Las islas volcánicas son mucho más jóvenes (menos de 25 Ma).`
        : `Hace unos ${H.f(tMin)} Ma, el suelo de ${H.place.name} estuvo a ${H.f(Math.abs(minL), 0)}° de latitud ${minL < 0 ? 'sur' : 'norte'}. ${minL < -55 ? 'Iberia formaba parte del borde de Gondwana, cerca del polo sur.' : ''}`;
    };
    const blockName = { 304: 'Iberia', 329: 'Béticas', 3201: 'Menorca', 3202: 'Mallorca', 3203: 'Ibiza', 714: 'Noroeste de África', 720: 'Alborán', 721: 'Rif' };
    l3.v.textContent = '—';
    const drawL2 = () => { drawL(); const m = munPlate(); l3.v.textContent = m ? (blockName[D.pids[m.pi]] || 'placa ' + D.pids[m.pi]) : '—'; };
    const draw0 = draw; const drawAll = () => { draw0(); drawL2(); };
    tsl.input.addEventListener('input', drawL2);
    H.onPlace(() => { map.redraw(); drawL2(); });

    /* ---------- Iberia y el golfo de Bizkaia ---------- */
    const c3 = H.h('div', { class: 'card' });
    const cvB = H.h('canvas'); const EU = IDX(302), IB = IDX(304);
    const bst = { t: 120 };
    const bro = H.h('div', { class: 'readouts' }); const b1 = H.ro('Giro de Iberia desde entonces', 'hl'), b2 = H.ro('Período'); bro.append(b1, b2);
    const bsl = H.slider('Hace', 0, 200, 5, bst.t, (v) => H.f(v) + ' Ma', (v) => { bst.t = v; ib.redraw(); });
    c3.append(H.h('h3', {}, 'Iberia gira: el golfo de Bizkaia y los Pirineos'),
      H.h('p', { class: 'sub' }, 'La misma reconstrucción, con Europa fija. En el Cretácico inferior Iberia giró en sentido antihorario y abrió el golfo de Bizkaia como un abanico; después, al empujar África, se cerró la cuña oriental y chocó con Europa: así se levantaron los Pirineos (sobre todo hace 55-25 Ma). La línea discontinua es la costa actual.'),
      bsl, H.h('div', { class: 'grid2' }, H.h('div', { class: 'viz framed' }, cvB), H.h('div', {}, bro, H.h('p', { class: 'small' }, 'El paleomagnetismo de las rocas ibéricas del Cretácico inferior registra ese giro: sus brújulas fósiles apuntan unos 35° más al este que las de Europa de la misma edad.'))));
    el.append(c3);
    const BB = [-20, 16, 31, 54];
    const ib = H.autoCanvas(cvB, (w) => w * T7.aspect(BB, true), (ctx, w, h) => {
      const P = T7.proj(BB, w, h); ctx.fillStyle = '#dce9f1'; ctx.fillRect(0, 0, w, h);
      pg.draw(ctx, P, bst.t, { anchor: EU, fill: '#d6bd8a', stroke: 'rgba(140,110,70,.5)', lw: 0.5 });
      ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(28,40,54,.6)'; ctx.lineWidth = 0.8; T7.drawCoast(ctx, P, { color: 'rgba(28,40,54,.55)', width: 0.8 }); ctx.restore();
      /* flecha norte-sur de Iberia */
      const a = pg.rot(IB, bst.t, 39, -4, EU), b = pg.rot(IB, bst.t, 42.5, -4, EU);
      T7.arrow(ctx, P.X(a[1]), P.Y(a[0]), P.X(b[1]) - P.X(a[1]), P.Y(b[0]) - P.Y(a[0]), '#b4531d', 8, 2.5);
      const az = Math.atan2((b[1] - a[1]) * Math.cos(a[0] * H.D2R), b[0] - a[0]) * H.R2D;
      b1.v.innerHTML = `${H.f(Math.abs(az), 0)}° <small>${az > 0.5 ? 'en sentido antihorario' : az < -0.5 ? 'en sentido horario' : ''}</small>`;
      b2.v.textContent = T7.period(bst.t)[0];
      ctx.fillStyle = '#1c2836'; ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillText('Hace ' + H.f(bst.t) + ' Ma · Europa fija', 6, 14);
      ctx.fillStyle = '#b4531d'; ctx.fillText('norte de Iberia', P.X(b[1]) + 6, P.Y(b[0]));
    });

    /* ---------- puzle del Atlántico Sur ---------- */
    const c4 = H.h('div', { class: 'card' });
    const cvZ = H.h('canvas'); const AF = IDX(701);
    const zst = { t: 0 };
    const zsl = H.slider('Cierra el Atlántico Sur: hace', 0, 150, 5, 0, (v) => H.f(v) + ' Ma', (v) => { zst.t = v; pz.redraw(); });
    c4.append(H.h('h3', {}, 'El puzle de Wegener: Sudamérica y África'),
      H.h('p', { class: 'sub' }, 'Es la actividad complementaria del tema: comprobar en un mapa cómo encajan los continentes. Con África fija, retrocede en el tiempo hasta cerrar el Atlántico Sur y mira dónde quedan los fósiles de Mesosaurus y Glossopteris, que no podían cruzar un océano.'),
      zsl, H.h('div', { class: 'viz framed' }, cvZ), H.h('p', { class: 'hint' }, 'El Atlántico Sur empezó a abrirse hace unos 130 Ma. El encaje es todavía mejor si se usa el borde de la plataforma continental (la isóbata de 500 brazas, unos 900 m) en vez de la línea de costa, como hicieron Bullard y otros en 1965.'));
    el.append(c4);
    const ZB = [-80, 45, -60, 15];
    const pz = H.autoCanvas(cvZ, (w) => Math.min(w * T7.aspect(ZB, true), 560), (ctx, w, h) => {
      const P = T7.proj(ZB, w, h); ctx.fillStyle = '#dce9f1'; ctx.fillRect(0, 0, w, h);
      pg.draw(ctx, P, zst.t, { anchor: AF, fill: '#d6bd8a', stroke: 'rgba(140,110,70,.5)', lw: 0.5 });
      for (const [k, n, la, lo, pi, b] of D.ev) {
        if (!['meso', 'glos', 'glac'].includes(k) || zst.t > b) continue; const q = pg.rot(pi, zst.t, la, lo, AF); const x = P.X(q[1]), y = P.Y(q[0]);
        if (x < 0 || x > w || y < 0 || y > h) continue; const [, c, s] = KIND[k];
        ctx.fillStyle = c; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.beginPath(); if (s === 'o') ctx.arc(x, y, 5, 0, 7); else ctx.rect(x - 5, y - 5, 10, 10); ctx.fill(); ctx.stroke(); void n;
      }
      ctx.fillStyle = '#1c2836'; ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillText('África fija · hace ' + H.f(zst.t) + ' Ma', 6, 14);
    });

    drawAll();
    el.append(H.selfCheck([
      { q: '¿Por qué se rechazó la teoría de Wegener durante medio siglo?', opts: ['Porque no explicaba de forma convincente qué movía los continentes', 'Porque nadie había observado que las costas encajaban', 'Porque los fósiles de ambos lados del Atlántico eran distintos', 'Porque Wegener negaba que hubiera existido un supercontinente'], a: 0, ex: ' Sus pruebas eran sólidas, pero su mecanismo (continentes surcando el fondo oceánico) era imposible. La expansión del fondo oceánico dio el mecanismo en los años sesenta.' },
      { q: '¿Qué prueba aporta el Mesosaurus a la deriva continental?', opts: ['Vivía en aguas dulces y aparece a ambos lados del Atlántico Sur', 'Era un gran reptil marino capaz de cruzar los océanos', 'Sus fósiles solo se encuentran en el fondo del Atlántico', 'Indica que el clima de Brasil era polar en el Pérmico'], a: 0, ex: ' Un pequeño reptil de lagos y mares someros no podía cruzar un océano: Sudamérica y África tenían que estar unidas.' },
      { q: 'Los depósitos glaciares del Carbonífero y el Pérmico están hoy en la India, Sudáfrica, Brasil y Australia. ¿Qué indican?', opts: ['Que esas tierras estaban juntas y cerca del polo sur', 'Que el planeta entero estaba cubierto de hielo', 'Que el ecuador pasaba entonces por la Antártida', 'Que esas regiones eran entonces altas montañas aisladas'], a: 0, ex: ' Reconstruido Gondwana, los depósitos glaciares se reúnen en torno al polo sur de entonces.' },
      { q: '¿Cuándo existió Pangea como supercontinente?', opts: ['Del final del Carbonífero al Jurásico', 'Desde el Cámbrico hasta el Silúrico', 'Durante todo el Cenozoico, hasta hoy', 'Solo en el Cretácico superior'], a: 0, ex: ' Se soldó con la orogenia varisca (unos 335 Ma) y empezó a romperse hace unos 200 Ma, al abrirse el Atlántico central.' },
      { q: '¿Qué ocurrió con Iberia en el Cretácico inferior?', opts: ['Giró en sentido antihorario y abrió el golfo de Bizkaia', 'Chocó con la India y levantó el Himalaya', 'Se separó de África y abrió el Atlántico Sur', 'Se hundió bajo el mar de Tetis hasta el Cenozoico'], a: 0, ex: ' Un giro de unos 35° abrió el golfo de Bizkaia; el posterior choque con Europa levantó los Pirineos.' },
    ]));
  },
});
