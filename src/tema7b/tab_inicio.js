/* ===================== INICIO · TEMA 7b ===================== */
H.CORRECCIONES = [
  ['Rocas ígneas: la sílice (2.1)', 'Ácidas, más del 60 %; intermedias, entre 60 y 50 %; básicas, «menos del 50 %»; ultrabásicas, «menos de un 45 %»', 'Límites de la IUGS: ácidas, más del 63 %; intermedias, 52-63 %; básicas, 45-52 %; ultrabásicas, menos del 45 %', 'igneas'],
  ['Rocas oscuras (2.1)', 'Incluye entre ellas la granodiorita, la sienita y «el peridotito»', 'La granodiorita y la sienita son claras; oscuras son el gabro y la peridotita', 'igneas'],
  ['Basalto (2.1)', '«También contiene minerales de color claro como el feldespato y el cuarzo»', 'Lleva plagioclasa, pero no cuarzo: plagioclasa y piroxeno, a menudo con olivino, que no convive con el cuarzo', 'igneas'],
  ['Batolitos (2.1)', '«Superan los 100 km»', 'Afloran en más de 100 km². Su espesor (de unos pocos a unos 15 km) se conoce por gravimetría y sísmica', 'igneas'],
  ['Pelitas (2.3)', '«Limonitas (1/16 a 1/64 mm)» y lutitas «(menos de 1/64)»', 'Limolitas (la limonita es un óxido de hierro). Escala de Wentworth: limo, de 1/16 a 1/256 mm; arcilla, menos de 1/256 mm', 'sedimentarias'],
  ['Carbones (2.3)', 'La hulla y la antracita, «del Primario»; el lignito, del Secundario y el Terciario', 'El rango del carbón depende del enterramiento y el calor, no de la edad: hay antracitas cretácicas y lignitos carboníferos', 'sedimentarias'],
  ['Pizarra y esquisto (2.4)', 'La pizarra es «un esquisto ya mucho más metamorfizado»', 'Al revés: la pizarra es de grado bajo y el esquisto, de grado medio (lutita → pizarra → filita → esquisto → gneis)', 'metamorficas'],
  ['Metamorfismo regional (2.4)', 'Afecta a las rocas que se hallan «en el fondo de un geosinclinal»', 'Ocurre en las raíces de los orógenos, en los bordes convergentes; el geosinclinal es un concepto abandonado', 'metamorficas'],
  ['Unidades de tiempo (3)', 'La unidad mayor es la era, y «la primera Era que se establece es el Precámbrico»', 'La unidad mayor es el eón (Hádico, Arcaico, Proterozoico y Fanerozoico). El Precámbrico es un nombre informal', 'tiempo'],
  ['Vida (3)', 'El Fanerozoico, con vida, y el «Azoico», sin ella', 'Hay vida desde hace al menos 3480 Ma (estromatolitos); «Fanerozoico» significa «vida visible»', 'tiempo'],
  ['Cuadro 7.3', 'Cuaternario desde hace 1 Ma; Paleógeno, desde 70 Ma; Cámbrico, desde 600 Ma', 'Carta ICS 2026: 2,58 Ma; 66,0 Ma; 538,8 Ma', 'tiempo'],
  ['Datación absoluta (3)', 'Una lista de isótopos que incluye el «cesio 137»', 'Se usan pares padre-hijo (U-Pb, K-Ar, Rb-Sr; el C-14, hasta unos 50 000 años). El cesio-137 es artificial', 'tiempo'],
  ['Eje del pliegue (4.1.1)', 'La intersección del plano axial con una superficie horizontal', 'Eso es la traza axial. El eje es la línea de charnela, que puede estar inclinada (inmersión)', 'pliegues'],
  ['Pliegues tumbados y volcados (4.1.2)', 'Tumbado: plano axial de más de 45°; volcado: de menos de 45°', 'Son nombres de Coque. En muchos textos, «volcado» es cualquier pliegue invertido y «tumbado» equivale a acostado', 'pliegues'],
  ['Fracturas (4.2)', 'Si los bloques «sólo se han roto, se denominan fracturas»', 'Son diaclasas; «fractura» es el término general', 'fallas'],
  ['Contactos por falla (4.2)', '«Contactos anómalos, o discordancias, por falla»', 'Contacto mecánico o tectónico. La discordancia es una superficie de erosión o de interrupción de la sedimentación', 'fallas'],
  ['Salto de falla (4.2.1)', '«La diferencia de altura existente entre el labio levantado y el labio hundido»', 'El desplazamiento de un mismo nivel de referencia a ambos lados. La erosión borra el escarpe, no el salto', 'fallas'],
];

H.tab({
  id: 'inicio', nav: 'Inicio', title: 'Inicio',
  init(el) {
    el.append(H.intro('Diagrama conceptual del tema', 'Los componentes litológicos y tectónicos del relieve (Tema 7, segunda parte)',
      'Interactivos organizados según el diagrama conceptual del tema: las rocas y su ciclo, el tiempo geológico y las deformaciones de la corteza (pliegues y fallas), con ejemplos de toda España y, en especial, del País Vasco y Navarra.',
      'Geografía General I<br>UNED · Tema 7 (2.ª parte)<br>Material de tutoría'));

    /* ---------- diagrama conceptual ---------- */
    const N = {
      root: [500, 36, 260, 'Los componentes del relieve', 'igneas'],
      lit: [200, 106, 200, 'Las rocas', 'igneas'], tie: [500, 106, 220, 'El tiempo geológico', 'tiempo'], tec: [800, 106, 220, 'Las deformaciones', 'pliegues'],
      ign: [74, 180, 108, 'Ígneas', 'igneas'], sed: [196, 180, 126, 'Sedimentarias', 'sedimentarias'], met: [324, 180, 122, 'Metamórficas', 'metamorficas'],
      cic: [200, 254, 220, 'El ciclo de las rocas', 'metamorficas'], dat: [500, 180, 200, 'Escala, datación, estratos', 'tiempo'],
      ple: [720, 180, 130, 'Pliegues', 'pliegues'], fal: [880, 180, 130, 'Fallas', 'fallas'], rel: [800, 254, 260, 'Relieve conforme e invertido', 'pliegues'],
      ide: [500, 254, 220, 'Identifica y localiza', 'identifica'],
      t7a: [500, 330, 420, 'Estructura interna, deriva y placas (7a)', 'T7A'],
    };
    const E = [['root', 'lit'], ['root', 'tie'], ['root', 'tec'], ['lit', 'ign'], ['lit', 'sed'], ['lit', 'met'], ['ign', 'cic'], ['sed', 'cic'], ['met', 'cic'], ['tie', 'dat'], ['tec', 'ple'], ['tec', 'fal'], ['ple', 'rel'], ['dat', 'ide'], ['root', 't7a']];
    let s = '<svg viewBox="0 0 1000 360" role="group" aria-label="Diagrama conceptual del Tema 7b"><defs><marker id="ar7b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8a96a3"/></marker></defs>';
    for (const [a, b] of E) {
      const [x1, y1] = N[a], [x2, y2] = N[b];
      if (b === 't7a') { s += `<path class="edge thin" d="M${x1 + 130} ${y1} H 960 Q 978 ${y1} 978 ${y1 + 18} V ${y2 - 18} Q 978 ${y2} 960 ${y2} H ${x2 + 214}" marker-end="url(#ar7b)"/>`; continue; }
      s += `<path class="edge" d="M${x1} ${y1 + 15} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2 - 17}" marker-end="url(#ar7b)"/>`;
    }
    for (const [k, [x, y, w, label, tab]] of Object.entries(N)) {
      const ext = tab === 'T7A', cls = k === 'root' ? 'root' : ['lit', 'tie', 'tec'].includes(k) ? 'hub' : '';
      s += `<g class="node ${cls} ${ext ? 'ext' : ''}" data-tab="${tab}" tabindex="0" role="link"><rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="30" rx="8"/><text x="${x}" y="${y + 4.5}" text-anchor="middle">${label}</text>${ext ? `<text class="tag" x="${x + w / 2 + 4}" y="${y - 19}" text-anchor="end">TEMA 7a<tspan aria-hidden="true"> ↗</tspan></text>` : ''}</g>`;
    }
    s += '</svg>';
    const cmap = H.h('div', { class: 'card cmap wide-svg', html: s });
    H.$$('.node[data-tab]', cmap).forEach((n) => { const t = n.dataset.tab; const go = () => { if (t === 'T7A') location.href = H.T7A; else H.go(t); }; n.addEventListener('click', go); n.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); }); });
    cmap.append(H.html('<p class="hint">Diagrama del manual, ampliado con el ciclo de las rocas y la inversión del relieve. Pulsa un nodo para abrir su interactivo; el último lleva a la primera parte del tema.</p>'));

    /* ---------- tu municipio ---------- */
    const card = H.h('div', { class: 'card' });
    const info = H.h('div');
    card.append(H.h('h3', {}, 'Cerca de tu municipio'), info);
    const GS = T7R.SITES.filter((x) => x[3] === 'gss');
    const upd = () => {
      const p = H.place; let h = `<p style="font-family:var(--serif);font-size:1.2rem;margin:.2em 0">${H.placeLabel()}</p><div class="readouts">`;
      const by = (cat) => T7R.SITES.filter((x) => cat.includes(x[3])).map((x) => [H.haversine(p.lat, p.lon, x[1], x[2]), x]).sort((a, b) => a[0] - b[0])[0];
      for (const [k, cats] of [['Rocas', ['ign', 'sed', 'met']], ['Pliegues y diapiros', ['ple', 'dia']], ['Fallas', ['fal']]]) { const [d, x] = by(cats); h += `<div class="ro wide"><div class="k">${k}: lo más cercano</div><div class="v">${x[0]} <small>· a ${H.f(d, 0)} km · ${T7R.CAT[x[3]][0].toLowerCase()}</small></div></div>`; }
      const g = GS.map((x) => [H.haversine(p.lat, p.lon, x[1], x[2]), x]).sort((a, b) => a[0] - b[0])[0];
      h += `<div class="ro wide"><div class="k">«Clavo de oro» más cercano</div><div class="v">${g[1][0]} <small>· a ${H.f(g[0], 0)} km</small></div></div></div>`;
      info.innerHTML = h;
      const row = H.h('div', { class: 'row', style: { justifyContent: 'flex-start', marginTop: '10px' } });
      const b1 = H.h('button', { class: 'btn acc sm', type: 'button', style: { flex: 'none' } }, H.place.def ? 'Elegir mi municipio' : 'Cambiar municipio'); b1.onclick = H.openPlacePicker;
      const b2 = H.h('button', { class: 'btn ghost sm', type: 'button', style: { flex: 'none' } }, 'Ver el mapa de lugares →'); b2.onclick = () => H.go('identifica');
      row.append(b1, b2); info.append(row);
    };
    upd(); H.onPlace(upd);

    const items = [
      ['igneas', '◆', 'Rocas ígneas', 'Laboratorio de magmas: sílice, enfriamiento y textura; yacimientos y erosión.'],
      ['sedimentarias', '≡', 'Rocas sedimentarias', 'El tamiz de Wentworth, series de estratos y discordancias, y el rango del carbón.'],
      ['metamorficas', '≋', 'Metamórficas y ciclo', 'Diagrama presión-temperatura, el ciclo de las rocas y su resistencia.'],
      ['tiempo', '⌛', 'Tiempo geológico', 'La escala ICS frente al cuadro 7.3, el reloj radiactivo y la datación relativa.'],
      ['pliegues', '∿', 'Pliegues', 'Construye pliegues, erosiónalos e invierte el relieve; las clasificaciones del manual.'],
      ['fallas', '⫽', 'Fallas', 'Diagrama de bloques con saltos, horst y graben, y la relación con los estratos.'],
      ['identifica', '?', 'Identifica', 'Clave dicotómica de rocas y mapa de lugares de España.'],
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

    const src = ['escala temporal: Carta Cronoestratigráfica Internacional (ICS, v. 2026/06)', 'clasificación de rocas ígneas: IUGS (Le Maitre y otros, 2002)', 'tamaños de grano: escala de Wentworth (1922)',
      'clasificación de pliegues por el ángulo entre flancos: Fleuty (1964)', 'figuras del manual (R. Coque, «Geomorfología») redibujadas', 'lugares y estratotipos: IUGS-ICS y fuentes geológicas regionales'];
    el.append(H.html(`<footer>Material de apoyo a la tutoría de Geografía General I (Geografía Física), Grado en Geografía e Historia, UNED. Todas las ilustraciones son propias y están generadas por el programa. Referencias: ${src.join('; ')}. Funciona sin conexión salvo la geolocalización.</footer>`));
  },
});
