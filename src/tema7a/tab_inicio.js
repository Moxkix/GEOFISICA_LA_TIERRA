/* ===================== INICIO · TEMA 7a ===================== */
H.CORRECCIONES = [
  ['Historia (1.1)', 'Oldham descubrió en 1906 «un núcleo de naturaleza fluida»', 'Oldham (1906) detectó el núcleo; que es líquido lo demostró Jeffreys en 1926 con las mareas terrestres (la Tierra en conjunto es menos rígida que el manto); la ausencia de ondas S que lo crucen lo confirma', 'interior'],
  ['Discontinuidad de Lehmann (1.1)', 'Está «a algo más de 5.000 km» y es «en realidad una zona de transición»', 'Es un límite neto a 5150 km entre el núcleo externo líquido y el interno sólido', 'interior'],
  ['Corteza continental (1.1.1)', 'Espesor «de los 20 a los 50 km, e incluso hasta los 60 km»', 'Espesor más frecuente, unos 38 km; más de 70 km bajo el Tíbet y los Andes (CRUST1.0)', 'litosfera'],
  ['Base del manto (1.1.2)', 'Las ondas P viajan a «14 km/seg»', '13,7 km/s (PREM)', 'interior'],
  ['Capas del manto (1.1.2)', 'Según Bullen, el manto superior va «entre los 200 y los 400 km»', 'Del Moho a unos 410 km. Hoy: manto superior hasta 410 km, zona de transición de 410 a 660 km y manto inferior hasta 2891 km', 'interior'],
  ['Composición del manto (1.1.2)', '«Rocas ultrabásicas, gabros y peridotitas»', 'Peridotita; el gabro es una roca de la corteza oceánica', 'interior'],
  ['Núcleo (1.1.3)', 'Tres subzonas: núcleo externo, «zona de transición» y núcleo interno', 'Dos partes: el núcleo externo, líquido, y el interno, sólido', 'interior'],
  ['Composición del núcleo (1.1.3)', '«Hierro y níquel (80%) y ... silicio y azufre en un 20%»', 'Hierro con un 5 % de níquel y en torno a un 10 % en masa de elementos ligeros (oxígeno, silicio, azufre, carbono, hidrógeno)', 'interior'],
  ['Astenosfera (1.1.3)', 'Sus rocas están «prácticamente en estado de fusión»', 'Es sólida y dúctil: fluye muy despacio y tiene, como mucho, un 1-5 % de fundido', 'litosfera'],
  ['Fig. 7.2', 'Mapas «según la teoría de Wegener», con Laurasia y Gondwana; Pérmico, hace 225 Ma; Triásico, 200; Jurásico, 135; Cretácico, 65', 'Son reconstrucciones de los años setenta, basadas en Dietz y Holden (1970); la división en Laurasia y Gondwana es de du Toit (1937). Hoy el Pérmico acaba hace 252 Ma, el Triásico hace 201, el Jurásico hace 143 y el Cretácico hace 66 (ICS, 2026)', 'deriva'],
  ['Tectónica de placas (1.2.2)', 'La elaboró «el norteamericano Hoss»', 'Harry Hess (1962), con Vine y Matthews (1963), Wilson (1965), McKenzie y Parker (1967), Morgan y Le Pichon (1968)', 'fondo'],
  ['Dorsales (1.2.2)', '«Dos alineaciones montañosas paralelas que enmarcan un valle axial»', 'Solo las dorsales lentas (Atlántica) tienen valle; las rápidas (Pacífico oriental) tienen un abombamiento en el eje', 'fondo'],
  ['Velocidad de expansión (1.2.2)', 'La corteza oceánica se desplaza «entre 5 y 15 cm al año»', 'Separación total de menos de 2 cm/año (dorsales ultralentas) a unos 15 cm/año (Pacífico oriental); el Atlántico, 2-4 cm/año', 'fondo'],
  ['Causa del movimiento (1.2.2)', '«La causa fundamental de la expansión oceánica está en las corrientes de convección»', 'La fuerza principal es la tracción de la placa que se hunde en las zonas de subducción', 'placas'],
  ['Tipos de borde (1.2.2)', 'Fallas transformantes, «bordes pasivos»', 'Bordes conservativos; «margen pasivo» es un borde continental que no es límite de placa', 'placas'],
  ['Número de placas (1.2.2)', '«Las principales son seis»', 'Siete grandes y unas ocho medianas; el modelo PB2002 distingue 52', 'placas'],
  ['Placa Pacífica (1.2.2)', 'Se compone «sólo de corteza oceánica»', 'Lleva también Baja California, la franja de California al oeste de la falla de San Andrés y parte de Nueva Zelanda', 'placas'],
  ['Subducción (1.2.2)', '«Superficie de Benioff»', 'Plano de Wadati-Benioff: Wadati describió los terremotos profundos en 1928', 'bordes'],
];

H.tab({
  id: 'inicio', nav: 'Inicio', title: 'Inicio',
  init(el) {
    el.append(H.intro('Diagrama conceptual del tema', 'La estructura y dinámica terrestres (Tema 7, primera parte)',
      'Interactivos organizados según el diagrama conceptual del tema: la estructura interna de la Tierra y su dinámica, desde la deriva continental hasta la tectónica de placas. Usan datos reales: el modelo sísmico PREM, la corteza de CRUST1.0, las placas de PB2002, la reconstrucción de Merdith y otros (2021) y los catálogos de terremotos y volcanes. Las rocas, el tiempo geológico y las deformaciones están en el Tema 7b.',
      'Geografía General I<br>UNED · Tema 7 (1.ª parte)<br>Material de tutoría'));

    /* ---------- diagrama conceptual ---------- */
    const N = {
      root: [500, 36, 140, 'La Tierra', 'interior'],
      est: [250, 106, 220, 'Su estructura interna', 'interior'], din: [750, 106, 210, 'La dinámica terrestre', 'deriva'],
      cor: [110, 180, 100, 'Corteza', 'litosfera'], man: [230, 180, 100, 'Manto', 'interior'], nuc: [350, 180, 100, 'Núcleo', 'interior'],
      lit: [230, 254, 240, 'Litosfera, astenosfera e isostasia', 'litosfera'],
      der: [610, 180, 180, 'La deriva continental', 'deriva'], tec: [880, 180, 200, 'La tectónica de placas', 'placas'],
      fon: [610, 254, 210, 'Expansión del fondo oceánico', 'fondo'], bor: [880, 254, 210, 'Bordes y puntos calientes', 'bordes'],
      t7b: [500, 330, 420, 'Rocas, tiempo geológico, pliegues y fallas', 'T7B'],
    };
    const E = [['root', 'est'], ['root', 'din'], ['est', 'cor'], ['est', 'man'], ['est', 'nuc'], ['man', 'lit'], ['cor', 'lit'], ['din', 'der'], ['din', 'tec'], ['der', 'fon'], ['fon', 'tec'], ['tec', 'bor'], ['root', 't7b']];
    let s = '<svg viewBox="0 0 1000 360" role="group" aria-label="Diagrama conceptual del Tema 7a"><defs><marker id="ar7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8a96a3"/></marker></defs>';
    for (const [a, b] of E) {
      const [x1, y1, w1] = N[a], [x2, y2, w2] = N[b];
      if (y1 === y2) { const d = x2 > x1 ? 1 : -1; s += `<path class="edge" d="M${x1 + d * w1 / 2} ${y1} L ${x2 - d * (w2 / 2 + 2)} ${y2}" marker-end="url(#ar7)"/>`; continue; }
      if (b === 't7b') { s += `<path class="edge thin" d="M${x1} ${y1 + 15} L ${x2} ${y2 - 17}" marker-end="url(#ar7)"/>`; continue; }
      s += `<path class="edge" d="M${x1} ${y1 + 15} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2 - 17}" marker-end="url(#ar7)"/>`;
    }
    for (const [k, [x, y, w, label, tab]] of Object.entries(N)) {
      const ext = tab === 'T7B', cls = k === 'root' ? 'root' : ['est', 'din'].includes(k) ? 'hub' : '';
      s += `<g class="node ${cls} ${ext ? 'ext' : ''}" data-tab="${tab}" tabindex="0" role="link"><rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="30" rx="8"/><text x="${x}" y="${y + 4.5}" text-anchor="middle">${label}</text>${ext ? `<text class="tag" x="${x + w / 2 + 4}" y="${y - 19}" text-anchor="end">TEMA 7b<tspan aria-hidden="true"> ↗</tspan></text>` : ''}</g>`;
    }
    s += '</svg>';
    const cmap = H.h('div', { class: 'card cmap wide-svg', html: s });
    H.$$('.node[data-tab]', cmap).forEach((n) => { const t = n.dataset.tab; const go = () => { if (t === 'T7B') location.href = H.T7B; else H.go(t); }; n.addEventListener('click', go); n.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); }); });
    cmap.append(H.html('<p class="hint">Diagrama del manual, ampliado con la expansión del fondo oceánico y los bordes de placa, que el texto trata dentro de la tectónica de placas. Pulsa un nodo para abrir su interactivo.</p>'));

    /* ---------- tu municipio ---------- */
    const card = H.h('div', { class: 'card' });
    const info = H.h('div');
    card.append(H.h('h3', {}, 'Bajo tu municipio'), info);
    const pl = T7.plates(), C = T7.D.CORTEZA, pg = T7.paleo(), IG = T7.D.IGN7;
    const gT = C ? T7.grid(C.th, C.g) : null;
    const upd = () => {
      const p = H.place; let h = `<p style="font-family:var(--serif);font-size:1.2rem;margin:.2em 0">${H.placeLabel()}</p><div class="readouts">`;
      if (pl) {
        const k = pl.at(p.lat, p.lon), v = pl.vel(k, p.lat, p.lon), other = pl.codes[k] === 'AF' ? pl.codes.indexOf('EU') : pl.codes.indexOf('AF');
        const vr = pl.vel(other, p.lat, p.lon, k); const { s: st, d } = pl.nearestStep(p.lat, p.lon); const cls = pl.D.cls[st.c];
        h += `<div class="ro hl wide"><div class="k">Placa</div><div class="v">${pl.D.es[k]}</div></div>`;
        h += `<div class="ro"><div class="k">Velocidad absoluta</div><div class="v">${H.f(v.s / 10, 1)} <small>cm/año hacia el ${T7.compass(v.az)}</small></div></div>`;
        h += `<div class="ro"><div class="k">La placa ${pl.D.es[other]}, respecto a la tuya</div><div class="v">${H.f(vr.s, 1)} <small>mm/año hacia el ${T7.compass(vr.az)}</small></div></div>`;
        h += `<div class="ro wide"><div class="k">Límite de placa más cercano</div><div class="v">${T7.CLS[cls][0]} <small>a ${H.f(d, 0)} km</small></div></div>`;
      }
      if (gT) h += `<div class="ro"><div class="k">Espesor de la corteza</div><div class="v">${T7.n(gT.nearest(p.lat, p.lon), 0)} <small>km</small></div></div>`;
      if (pg && p.es) {
        const i = H.MUNI.findIndex((m) => m.name === p.name && Math.abs(m.lat - p.lat) < 1e-6 && Math.abs(m.lon - p.lon) < 1e-6);
        if (i >= 0) { const pi = pg.D.muni[i], beg = pg.D.mbeg[String(i)] ?? 600; const lt = [100, 200, 300].map((t) => (t <= beg ? pg.rot(pi, t, p.lat, p.lon)[0] : null));
          h += `<div class="ro"><div class="k">Latitud hace 100 · 200 · 300 Ma</div><div class="v">${lt.map((x) => (x == null ? '—' : H.f(Math.abs(x), 0) + '°' + (x < 0 ? 'S' : 'N'))).join(' · ')}</div></div>`; }
      }
      if (IG && p.es) {
        const i = H.MUNI.findIndex((m) => m.name === p.name && Math.abs(m.lat - p.lat) < 1e-6);
        if (i >= 0 && IG.n) { const n = IG.n[i], mx = IG.mx[i]; h += `<div class="ro wide"><div class="k">Terremotos en 50 km (IGN, desde ${IG.y0})</div><div class="v">${H.f(n)} <small>de magnitud 3 o más${mx ? ' · el mayor: ' + mx : ''}</small></div></div>`; }
      }
      h += '</div>';
      info.innerHTML = h;
      const row = H.h('div', { class: 'row', style: { justifyContent: 'flex-start', marginTop: '10px' } });
      const b1 = H.h('button', { class: 'btn acc sm', type: 'button', style: { flex: 'none' } }, H.place.def ? 'Elegir mi municipio' : 'Cambiar municipio'); b1.onclick = H.openPlacePicker;
      const b2 = H.h('button', { class: 'btn ghost sm', type: 'button', style: { flex: 'none' } }, 'Ver en el mapa de placas →'); b2.onclick = () => H.go('placas');
      const b3 = H.h('button', { class: 'btn ghost sm', type: 'button', style: { flex: 'none' } }, 'Su viaje en el tiempo →'); b3.onclick = () => H.go('deriva');
      row.append(b1, b2, b3); info.append(row);
    };
    upd(); H.onPlace(upd);

    const items = [
      ['interior', '⊙', 'El interior de la Tierra', 'Viaje al centro con el PREM, las discontinuidades, los rayos sísmicos y las zonas de sombra.'],
      ['litosfera', '≈', 'Litosfera e isostasia', 'Corteza frente a litosfera, la curva hipsométrica, el espesor de la corteza y la isostasia.'],
      ['deriva', '↔', 'Deriva continental', '540 Ma de reconstrucciones, las pruebas de Wegener, el viaje de tu municipio y el giro de Iberia.'],
      ['fondo', '▥', 'Fondo oceánico', 'Simulador de bandas magnéticas, edad del fondo y profundidad según la edad.'],
      ['placas', '◍', 'Placas', 'Mapa de límites, terremotos, volcanes y velocidades; qué mueve las placas.'],
      ['bordes', '⋀', 'Bordes en sección', 'Cortes reales a través de dorsales, rifts, subducciones y colisiones; puntos calientes.'],
      ['cuestionario', '✓', 'Cuestionario final', '20 preguntas de repaso.'],
    ];
    const toc = H.h('div', { class: 'toc toc3' });
    for (const [id, i, t, d] of items) toc.append(H.html(`<a href="#${id}"><span class="i">${i}</span><span><b>${t}</b><br><span class="d">${d}</span></span></a>`));
    el.append(cmap, H.h('div', { class: 'hero' }, card, toc));

    const tbl = H.h('div', { class: 'card' });
    tbl.innerHTML = `<h3>Valores corregidos respecto al manual</h3>
      <p class="sub">Los interactivos usan valores y criterios actuales. Esta tabla recoge las diferencias con el texto de la Unidad Didáctica y por qué; cada pestaña repite las que le afectan.</p>
      <div style="overflow-x:auto"><table class="t"><thead><tr><th style="width:18%">Cuestión</th><th style="width:28%">Manual</th><th>Valor o formulación actual</th><th style="width:9%">Ver</th></tr></thead><tbody>
      ${H.CORRECCIONES.map(([a, b, c, t]) => `<tr><td><b>${a}</b></td><td class="bad">${b}</td><td>${c}</td><td><a href="#${t}">abrir →</a></td></tr>`).join('')}
      </tbody></table></div>`;
    el.append(tbl);

    const D = T7.D;
    const src = ['modelo sísmico PREM (Dziewonski y Anderson, 1981) y trayectorias calculadas con TauP (ObsPy)', 'corteza: CRUST1.0 (Laske y otros, 2013)',
      'placas: PB2002 (Bird, 2003; ODC-By) y polos de rotación NNR-NUVEL-1A (DeMets y otros, 1994)', 'reconstrucciones: Merdith y otros (2021; CC BY 4.0), con pygplates',
      D.SISMOS ? 'terremotos: catálogo ComCat del USGS' : null, D.VOLCANES ? 'volcanes: Global Volcanism Program, Smithsonian Institution' : null,
      D.EDAD ? 'edad del fondo oceánico: Seton y otros (2020)' : null, D.RELIEVE7 ? 'relieve: NOAA ETOPO1 (Amante y Eakins, 2009), procesado con Google Earth Engine' : null,
      D.IGN7 ? 'sismicidad de España: Catálogo de terremotos del Instituto Geográfico Nacional' : null, 'escala temporal: Carta Cronoestratigráfica Internacional (ICS, v. 2026/06)'].filter(Boolean);
    el.append(H.html(`<footer>Material de apoyo a la tutoría de Geografía General I (Geografía Física), Grado en Geografía e Historia, UNED. Datos: ${src.join('; ')}. Funciona sin conexión salvo la geolocalización.</footer>`));
  },
});
