/* ===================== TECTÓNICA DE PLACAS: EL MAPA ===================== */
H.tab({
  id: 'placas', nav: 'Placas', title: 'La tectónica de placas',
  init(el) {
    el.append(H.intro('Dinámica terrestre · 1.2.2', 'Las placas: límites, terremotos, volcanes y velocidades',
      'La litosfera está rota en placas que se mueven unos centímetros al año. Casi toda la actividad sísmica y volcánica se concentra en sus bordes. Activa las capas del mapa y pulsa en cualquier punto para saber en qué placa está, a qué velocidad se mueve y qué ocurre en su borde más cercano.',
      'Manual: apartado 1.2.2<br>Figs. 7.3 y 7.3a<br>Datos: PB2002, USGS, Smithsonian'));
    const pl = T7.plates();
    if (!pl) { el.append(H.info('Faltan los datos de las placas (placas.json).')); return; }
    el.append(H.fix('la tectónica de placas', [
      'Las placas principales no son «seis» (africana, euroasiática, indoaustraliana, pacífica, americana y antártica, como propuso Le Pichon en 1968): hoy se cuentan <b>siete grandes</b> (la Norteamericana y la Sudamericana se separan) y unas ocho medianas; el modelo PB2002 distingue 52.',
      'La placa Pacífica no es solo oceánica: lleva la península de Baja California, la franja de California al oeste de la falla de San Andrés y parte de Nueva Zelanda.',
      'Los bordes transformantes no se llaman «pasivos», sino <b>conservativos</b>: en ellos no se crea ni se destruye litosfera. «Margen pasivo» es un borde continental que no coincide con un límite de placa, como la costa atlántica de África.',
      'La fuerza principal que mueve las placas no son «las corrientes de convección» bajo las dorsales: es la <b>tracción de la placa que se hunde</b> en las zonas de subducción. Las dorsales se abren porque las placas se separan, y el manto asciende a rellenar el hueco.',
    ]));

    const S = { ctr: 'pac', plates: true, bounds: true, quakes: !!T7.D.SISMOS, volc: !!T7.D.VOLCANES, vel: true, ref: -1, sel: null };
    const card = H.h('div', { class: 'card' });
    const cv = H.h('canvas');
    const iEU = pl.codes.indexOf('EU'), iAF = pl.codes.indexOf('AF'), iNA = pl.codes.indexOf('NA'), iPA = pl.codes.indexOf('PA');
    const ctr = H.seg([['pac', 'Centrado en el Pacífico'], ['atl', 'Centrado en el Atlántico']], S.ctr, (v) => { S.ctr = v; map.setBBox(v === 'pac' ? [20, 380, -75, 80] : [-160, 200, -75, 80]); });
    const ref = H.h('select', { 'aria-label': 'Marco de referencia de las velocidades' },
      H.h('option', { value: -1 }, 'Velocidades absolutas (marco NNR)'), H.h('option', { value: iEU }, 'Respecto a Eurasia fija'), H.h('option', { value: iAF }, 'Respecto a África fija'), H.h('option', { value: iNA }, 'Respecto a Norteamérica fija'), H.h('option', { value: iPA }, 'Respecto al Pacífico fijo'));
    ref.onchange = () => { S.ref = +ref.value; map.redraw(); if (S.sel) query(...S.sel); };
    const lay = H.h('div', { class: 'row', style: { gap: '4px 14px', justifyContent: 'flex-start' } });
    const L = [['plates', 'Placas'], ['bounds', 'Límites'], ['quakes', 'Terremotos M ≥ 5,5'], ['volc', 'Volcanes activos'], ['vel', 'Velocidades']];
    for (const [k, l] of L) {
      const dis = (k === 'quakes' && !T7.D.SISMOS) || (k === 'volc' && !T7.D.VOLCANES);
      const c = H.h('input', { type: 'checkbox', disabled: dis }); c.checked = S[k] && !dis; c.onchange = () => { S[k] = c.checked; map.invalidate(); };
      lay.append(H.h('label', { class: 'chk', style: { flex: 'none', opacity: dis ? 0.5 : 1 }, title: dis ? 'Datos pendientes' : '' }, c, l));
    }
    const leg = H.h('div', { class: 'legend' });
    for (const [k, [n, c]] of Object.entries(T7.CLS)) leg.append(H.html(`<span><i style="background:${c};height:4px"></i>${n}</span>`));
    const tri = (c) => `<i style="background:transparent;width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-bottom:9px solid ${c};border-radius:0"></i>`;
    const vpct = (k) => { const V = T7.D.VOLCANES; return V ? ' (' + H.f(100 * [...V.ts].filter((x) => x === k).length / V.ts.length, 0) + ' %)' : ''; };
    const qleg = H.html(`<div class="legend"><span><i style="background:#f2c14e;width:9px;height:9px;border-radius:50%"></i>Sismo superficial (&lt; 70 km)</span><span><i style="background:#e0703a;width:9px;height:9px;border-radius:50%"></i>Intermedio (70-300 km)</span><span><i style="background:#7b2d8b;width:9px;height:9px;border-radius:50%"></i>Profundo (&gt; 300 km)</span></div><div class="legend"><span>${tri('#c2402e')}Volcán de subducción${vpct('s')}</span><span>${tri('#1f6f8b')}De rift o dorsal${vpct('r')}</span><span>${tri('#2d7a4c')}De intraplaca: puntos calientes${vpct('i')}</span></div>`);
    const ro = H.h('div', { class: 'readouts', style: { marginTop: '10px' } });
    const r1 = H.ro('Placa', 'hl wide'), r2 = H.ro('Velocidad'), r3 = H.ro('Hacia'), r4 = H.ro('Límite más cercano', 'wide'), r5 = H.ro('Movimiento en ese límite', 'wide');
    ro.append(r1, r2, r3, r4, r5);
    card.append(H.h('h3', {}, 'El mapa de las placas'), H.h('div', { class: 'row', style: { justifyContent: 'space-between', gap: '8px' } }, ctr, ref), H.h('div', { style: { margin: '8px 0' } }, lay),
      H.h('div', { class: 'viz framed' }, cv), leg, qleg, H.h('p', { class: 'hint' }, 'Terremotos de magnitud 5,5 o más de 1973 a 2025 (USGS) y volcanes activos en el Holoceno, los últimos 11 700 años (Global Volcanism Program), según su contexto tectónico. Pulsa en el mapa para consultar un punto. Las flechas muestran hacia dónde y a qué velocidad se mueve cada placa (la flecha de la leyenda equivale a 5 cm/año).'), ro);
    el.append(card);

    /* colores de las placas: tonos suaves distintos para las vecinas */
    const PAL = [[233, 214, 168], [206, 223, 196], [214, 206, 230], [240, 205, 190], [200, 220, 232], [236, 226, 190], [222, 200, 214], [210, 230, 214], [238, 214, 214], [214, 224, 240], [228, 236, 200], [230, 210, 196]];
    const pcol = (k) => PAL[(k * 7) % PAL.length];
    const SI = T7.D.SISMOS, VO = T7.D.VOLCANES;
    const qcol = (z) => (z < 70 ? '#f2c14e' : z < 300 ? '#e0703a' : '#7b2d8b');
    const VCOL = { s: '#c2402e', r: '#1f6f8b', i: '#2d7a4c' };
    const map = T7.map(cv, { bbox: [20, 380, -75, 80], coast: true, grid: 30, gridLabels: false, rasterW: 900,
      key: () => (S.plates ? 'p' : 'n'),
      color: (lat, lon) => { if (!S.plates) return H.land(lat, lon) > 0.5 ? T7.LAND : T7.SEA; const k = pl.at(lat, lon); const c = pcol(k); return H.land(lat, lon) > 0.5 ? H.mix(c, [150, 130, 100], 0.25) : c; },
      after: (ctx, P, w, h) => {
        if (S.quakes && SI) { const n = SI.lat.length; for (let i = 0; i < n; i++) { const m = SI.mag[i]; if (m < 5.5 && i % 2) continue; ctx.fillStyle = qcol(SI.dep[i]); ctx.globalAlpha = 0.6; const r = Math.max(0.8, (m - 4.6) * 1.2); ctx.fillRect(P.X(SI.lon[i]) - r / 2, P.Y(SI.lat[i]) - r / 2, r, r); } ctx.globalAlpha = 1; }
        if (S.bounds) T7.drawBoundaries(ctx, P, { width: 1.6 });
        if (S.volc && VO) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.6; for (let i = 0; i < VO.lat.length; i++) { ctx.fillStyle = VCOL[VO.ts[i]] || '#8a96a3'; const x = P.X(VO.lon[i]), y = P.Y(VO.lat[i]); ctx.beginPath(); ctx.moveTo(x, y - 3.6); ctx.lineTo(x + 3, y + 2.2); ctx.lineTo(x - 3, y + 2.2); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
        if (S.vel) {
          const sc = Math.max(1.5, w / 300); // px por cm/año
          for (let lat = -60; lat <= 70; lat += 15) for (let lon = P.bbox[0] + 10; lon < P.bbox[1]; lon += 15) {
            const L0 = ((lon + 540) % 360) - 180, k = pl.at(lat, L0); if (S.ref === k) continue; const v = pl.vel(k, lat, L0, S.ref);
            T7.arrow(ctx, P.X(L0), P.Y(lat), v.e / 10 * sc, -v.n / 10 * sc, 'rgba(28,40,54,.8)', 4, 1.3);
          }
          T7.arrow(ctx, w - 12 - 5 * sc, h - 14, 5 * sc, 0, '#1c2836', 4, 1.6); ctx.fillStyle = '#1c2836'; ctx.font = '10px system-ui'; ctx.textAlign = 'right'; ctx.fillText('5 cm/año', w - 12, h - 20);
        }
        if (S.sel) T7.marker(ctx, P.X(S.sel[1]), P.Y(S.sel[0]), '', '#b4531d');
        const p = H.place; T7.marker(ctx, P.X(p.lon), P.Y(p.lat), p.name || '', '#1f6f8b');
      } });
    const BT = { OSR: 'divergente: las placas se separan y se crea litosfera', CRB: 'divergente: un continente se estira y se abre', SUB: 'convergente: una placa se hunde bajo la otra (subducción)', OCB: 'convergente entre placas oceánicas', CCB: 'convergente: dos continentes chocan', OTF: 'transformante: las placas se deslizan de lado', CTF: 'transformante continental: las placas se deslizan de lado' };
    const query = (lat, lon) => {
      S.sel = [lat, lon]; const k = pl.at(lat, lon); const v = pl.vel(k, lat, lon, S.ref);
      r1.v.innerHTML = `${pl.name(k)} <small>· ${T7.ll(lat, lon, 1)}</small>`;
      r2.v.innerHTML = S.ref === k ? '0 <small>(placa de referencia)</small>' : `${H.f(v.s / 10, 1)} <small>cm/año · ${H.f(v.s, 0)} km en un millón de años</small>`;
      r3.v.innerHTML = S.ref === k ? '—' : `${T7.compass(v.az)} <small>(${H.f(v.az, 0)}°)</small>`;
      const { s, d } = pl.nearestStep(lat, lon); const cls = pl.D.cls[s.c];
      const [a, b] = s.b.split(/[\\/-]/); const ia = pl.codes.indexOf(a), ib = pl.codes.indexOf(b);
      r4.v.innerHTML = `${T7.CLS[cls][0]} <small>a ${H.f(d, 0)} km · entre la placa ${pl.D.es[ia]} y la ${pl.D.es[ib]}</small>`;
      const conv = s.dv < 0, comp = Math.abs(s.dv), lat2 = Math.abs(s.rl);
      r5.v.innerHTML = `${H.f(s.v / 10, 1)} <small>cm/año entre ambas placas: ${H.f(comp / 10, 1)} cm/año de ${conv ? 'acercamiento' : 'separación'} y ${H.f(lat2 / 10, 1)} de desplazamiento lateral · ${BT[cls]}</small>`;
      map.redraw();
    };
    cv.addEventListener('click', (e) => { if (!map.P) return; const [x, y] = map.pos(e); const [la, lo] = map.P.inv(x, y); query(la, lo); });
    T7.hover(cv, map, (lat, lon) => { const k = pl.at(lat, lon); return pl.name(k); });
    query(H.place.lat, H.place.lon); H.onPlace(() => query(H.place.lat, H.place.lon));

    /* ---------- tipos de límites ---------- */
    const c2 = H.h('div', { class: 'card' });
    const tot = {}; for (const s of pl.steps) { const c = pl.D.cls[s.c]; const L2 = H.haversine(s.y1, s.x1, s.y2, s.x2); tot[c] = tot[c] || { L: 0, v: 0 }; tot[c].L += L2; tot[c].v += Math.abs(s.v) * L2; }
    const rows = [['Divergentes o constructivos', ['OSR', 'CRB'], 'Se crea litosfera nueva', 'Dorsal Mesoatlántica, Islandia, Rift de África oriental'],
      ['Convergentes o destructivos', ['SUB', 'OCB', 'CCB'], 'Una placa se hunde o dos continentes chocan', 'Andes, Japón, Marianas; Himalaya y Alpes'],
      ['Transformantes o conservativos', ['OTF', 'CTF'], 'Ni se crea ni se destruye: las placas se deslizan', 'Falla de San Andrés, falla de Anatolia del Norte, fallas de las dorsales']];
    c2.append(H.h('h3', {}, 'Tres tipos de límites'), H.h('p', { class: 'sub' }, 'Longitud de cada tipo de límite en el modelo PB2002 y velocidad relativa media entre las placas. La subducción sola suma más de 40 000 km.'));
    c2.append(H.html(`<div style="overflow-x:auto"><table class="t"><thead><tr><th>Tipo</th><th>Qué ocurre</th><th>Subtipos en PB2002 (longitud)</th><th>Velocidad media</th><th>Ejemplos</th></tr></thead><tbody>
      ${rows.map(([n, cs, q, ex]) => { const Lt = cs.reduce((a, c) => a + (tot[c]?.L || 0), 0), vm = cs.reduce((a, c) => a + (tot[c]?.v || 0), 0) / Lt;
        return `<tr><td><b>${n}</b></td><td>${q}</td><td>${cs.map((c) => `<span style="color:${H.legible(T7.CLS[c][1])};font-weight:600">${T7.CLS[c][0]}</span> ${H.f(Math.round((tot[c]?.L || 0) / 1000) * 1000)} km`).join('<br>')}</td><td>${H.f(vm / 10, 1)} cm/año</td><td>${ex}</td></tr>`; }).join('')}
      </tbody></table></div>`));
    el.append(c2);

    /* ---------- fuerzas motrices ---------- */
    const c3 = H.h('div', { class: 'card' });
    const cvF = H.h('canvas'); const chF = H.chart(cvF, 0.5);
    c3.append(H.h('h3', {}, '¿Qué mueve las placas?'), H.h('p', { class: 'sub' }, 'Si las placas las arrastrara la convección del manto, todas deberían ir más o menos igual de rápidas. Pero las más rápidas son las que tienen buena parte de su borde hundiéndose en una zona de subducción: la placa que se hunde, fría y densa, tira del resto (cf. Forsyth y Uyeda, 1975). Datos: velocidades absolutas y límites del modelo PB2002.'),
      H.h('div', { class: 'grid2' }, H.h('div', { class: 'viz' }, cvF), H.h('div', {}, H.html(`<div class="readouts">
        <div class="ro hl wide"><div class="k">Tracción de la placa que subduce</div><div class="v"><small>La fuerza principal. La litosfera oceánica vieja es más densa que la astenosfera y, al hundirse, arrastra a la placa.</small></div></div>
        <div class="ro wide"><div class="k">Empuje de la dorsal</div><div class="v"><small>Secundario: la litosfera desliza desde la dorsal, más alta, hacia los lados.</small></div></div>
        <div class="ro wide"><div class="k">Convección del manto</div><div class="v"><small>Existe, pero las placas forman parte de ella: son la capa fría de arriba que se hunde. No es una cinta transportadora bajo las placas.</small></div></div></div>`))));
    el.append(c3);
    const ST = pl.D.stats; const big = ['PA', 'NZ', 'CO', 'AU', 'IN', 'PS', 'NA', 'SA', 'EU', 'AF', 'AN', 'AR', 'SO', 'CA', 'SU', 'JF', 'SC'];
    chF.draw({ xMin: 0, xMax: 45, yMin: 0, yMax: 9, pad: { l: 46 }, xLabel: '% del borde de la placa que se hunde en subducción', yLabel: 'Velocidad media (cm/año)',
      xTicks: [0, 10, 20, 30, 40].map((v) => ({ v, label: v + ' %' })), yTicks: [0, 2, 4, 6, 8].map((v) => ({ v })), series: [],
      after: (ctx, X, Y) => {
        for (const c of big) { const s = ST[c]; if (!s) continue; const k = pl.codes.indexOf(c); const area = pl.D.area[k];
          const r = 3 + Math.sqrt(area) * 7; ctx.fillStyle = s.slab > 15 ? 'rgba(31,78,139,.55)' : 'rgba(180,83,29,.5)'; ctx.beginPath(); ctx.arc(X(s.slab), Y(s.v), r, 0, 7); ctx.fill();
          const OFF = { EU: [0, 1], SA: [0, 1], AN: [1, 0], SO: [-1, 0], SC: [-1, 0], CA: [1, 0], NA: [1, 0] }[c] || [0, -1];
          ctx.fillStyle = '#1c2836'; ctx.font = '10.5px system-ui'; ctx.textAlign = OFF[0] > 0 ? 'left' : OFF[0] < 0 ? 'right' : 'center'; ctx.textBaseline = OFF[1] > 0 ? 'top' : OFF[1] < 0 ? 'bottom' : 'middle';
          ctx.fillText(pl.D.es[k].replace(/^de (la |las |los )?|^del /, ''), X(s.slab) + OFF[0] * (r + 3), Y(s.v) + OFF[1] * (r + 3)); }
      } });
    c3.append(H.h('p', { class: 'small' }, 'El tamaño de cada círculo es proporcional al de la placa. Hay excepciones: la de Juan de Fuca es lenta porque subduce una litosfera muy joven y poco densa, y la India sigue avanzando después de chocar con Asia.'));

    el.append(H.selfCheck([
      { q: '¿Dónde se concentran casi todos los terremotos y volcanes?', opts: ['En los límites entre las placas', 'En el centro de los continentes más antiguos', 'Repartidos al azar por toda la superficie', 'En las llanuras abisales, lejos de las costas'], a: 0, ex: ' Es la observación que dibuja las placas: los terremotos marcan sus bordes.' },
      { q: '¿Cómo se llama un borde donde ni se crea ni se destruye litosfera?', opts: ['Transformante o conservativo', 'Divergente o constructivo', 'Convergente o destructivo', 'Pasivo, como el margen atlántico'], a: 0, ex: ' En las fallas transformantes las placas se deslizan de lado. Un margen pasivo es un borde continental sin límite de placa.' },
      { q: '¿Qué placas se mueven más deprisa?', opts: ['Las que tienen mucho borde hundiéndose en subducción', 'Las que tienen más superficie de corteza continental', 'Las que están más cerca del ecuador', 'Las más grandes, porque tienen más dorsal'], a: 0, ex: ' Pacífica, Nazca, Cocos o Australiana superan los 6 cm/año; Eurasia, África o Antártida, sin apenas subducción propia, van a 1-3 cm/año.' },
      { q: '¿A qué velocidad se mueve la placa Euroasiática?', opts: ['Unos 2-3 cm al año, como crecen las uñas', 'Unos 2-3 m al año, como un glaciar lento', 'Unos 2-3 mm al siglo, casi nada', 'Unos 20-30 cm al año, como el bambú'], a: 0, ex: ' En el marco absoluto, unos 2,4 cm/año hacia el noreste en la Península.' },
      { q: '¿En qué placa está Canarias?', opts: ['En la Africana, como el resto del noroeste de África', 'En la Euroasiática, como el resto de España', 'En una placa canaria independiente', 'En el límite entre la Africana y la Sudamericana'], a: 0, ex: ' Las Canarias se levantan sobre litosfera oceánica de la placa Africana, lejos de cualquier límite de placa.' },
    ]));
  },
});
