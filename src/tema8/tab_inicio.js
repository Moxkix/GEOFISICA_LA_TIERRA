/* ===================== INICIO · TEMA 8 ===================== */
H.CORRECCIONES = [
  ['Cañones y arrecifes (1.1.1)', 'Son «accidentes muy característicos» de los bordes de tipo pacífico', 'Hay cañones submarinos en todos los márgenes (Capbreton, Hudson). Los arrecifes dependen del clima: la Gran Barrera está en un margen pasivo', 'unidades'],
  ['Bordes de tipo pacífico (1.1.1)', 'Siempre con arco insular y cuenca marginal', 'También hay márgenes activos de tipo andino, con la cordillera y los volcanes sobre el continente (Chile, Perú)', 'unidades'],
  ['Dorsales (1.1.3)', 'Una cadena continua de unos 60 000 km', 'Precisión: hoy se suelen dar unos 65 000 km', 'unidades'],
  ['Cratones (1.2.1)', 'Rocas de más de 2000 millones de años', 'Precisión: los núcleos arcaicos superan los 2500 millones de años, el final del Arcaico', 'unidades'],
  ['Volcanes (1.2.4)', '«Coladas basálticas» que ascienden en los puntos calientes «empujando a la corteza»', 'Asciende magma; la colada es la lava en superficie. La mayoría de los volcanes está en los límites de placa, no en puntos calientes', 'unidades'],
  ['Hog-back (2.2)', 'Cuesta de 2° a 20°, cresta de más de 20°, hog-back cerca de 90°', 'Son los límites del manual; otros autores llaman hog-back a cualquier cresta de más de 30°-45° y «barra» a la capa casi vertical', 'cuestas'],
  ['Antecedencia (3.1.4)', 'La red discordante por antecedencia «es muy poco frecuente»', 'Es frecuente en las cordilleras activas (por ejemplo, el Arun, que atraviesa el Himalaya), aunque cada caso se discute', 'plegado'],
  ['Concordancia de cimas (3.2)', 'Resto de una penillanura levantada', 'Es la explicación clásica (Davis); una erosión prolongada y equilibrada también iguala las cumbres (Hack, 1960)', 'apalachense'],
  ['Rift valley (3.3)', 'Trinchera de las fallas de desgarre', 'Fosa de extensión limitada por fallas normales (Rift de África oriental, fosa del Rin)', 'fallado'],
  ['Red concordante (3.3.4)', 'Los escarpes que delimitan el valle «conforman el horst»', 'Son los escarpes de la fosa (graben); los horsts quedan a los lados', 'fallado'],
  ['Figura 8.23a', '«Côte d’Borgoña»', 'Côte-d’Or, en Borgoña (Francia)', 'fallado'],
  ['Tipos de volcanes (3.4.3)', 'Estromboliano = estratovolcán; vulcaniano = cono de cenizas', 'Son estilos de erupción. El estromboliano levanta conos de escorias y el vulcaniano es propio de estratovolcanes. Falta el pliniano', 'volcanico'],
  ['Domos de lava (3.4.2)', 'Se forman en erupciones tranquilas, como los escudos', 'Son de lava muy viscosa y suelen acompañarse de nubes ardientes; la lava fluida forma escudos', 'volcanico'],
  ['Calderas (3.4.2)', 'No se conoce cómo se forman', 'Por hundimiento del techo de la cámara magmática al vaciarse (observado en el Pinatubo, 1991, y el Kīlauea, 2018)', 'volcanico'],
  ['Riolitas (3.4.5)', '«Mucho más duras que los basaltos»', 'Buena parte del volcanismo riolítico da tobas e ignimbritas blandas; las coladas basálticas son las que suelen quedar en resalte', 'volcanico'],
  ['Fondos oceánicos (3.4)', 'Las estructuras volcánicas ocupan «casi el 70 % de los fondos marinos»', 'La corteza oceánica, de origen magmático (basaltos y gabros), forma más del 80 % de los fondos marinos y cerca del 60 % de la superficie terrestre', 'volcanico'],
];

H.tab({
  id: 'inicio', nav: 'Inicio', title: 'Inicio',
  init(el) {
    el.append(H.intro('Diagrama conceptual del tema', 'Los relieves estructurales (Tema 8)',
      'Interactivos organizados según el diagrama conceptual del tema: las grandes unidades de la corteza, los relieves de las cuencas sedimentarias, los de los orógenos y los volcánicos. Los bloques diagrama se erosionan con un modelo de evolución del relieve, y hay ejemplos de toda España y, en especial, de Navarra y Álava.',
      'Geografía General I<br>UNED · Tema 8<br>Material de tutoría'));

    /* ---------- diagrama conceptual ---------- */
    const N = {
      root: [500, 36, 280, 'Los relieves estructurales', 'unidades'],
      uni: [150, 106, 200, 'Grandes unidades', 'unidades'], cue: [430, 106, 220, 'En cuencas sedimentarias', 'horizontal'], oro: [720, 106, 150, 'En orógenos', 'plegado'], vol: [915, 106, 130, 'Volcánicos', 'volcanico'],
      sum: [80, 180, 130, 'Áreas sumergidas', 'unidades'], eme: [222, 180, 130, 'Áreas emergidas', 'unidades'],
      hor: [362, 180, 130, 'Horizontales', 'horizontal'], inc: [500, 180, 130, 'Inclinados', 'cuestas'],
      ple: [622, 180, 100, 'Plegados', 'plegado'], apa: [737, 180, 120, 'Apalachense', 'apalachense'], fal: [852, 180, 100, 'Fallados', 'fallado'],
      ide: [500, 254, 260, 'Identifica y localiza en España', 'identifica'],
      t7: [500, 330, 440, 'Rocas, pliegues y fallas (tema 7b)', 'T7B'],
    };
    const E = [['root', 'uni'], ['root', 'cue'], ['root', 'oro'], ['root', 'vol'], ['uni', 'sum'], ['uni', 'eme'], ['cue', 'hor'], ['cue', 'inc'], ['oro', 'ple'], ['oro', 'apa'], ['oro', 'fal'], ['inc', 'ide'], ['ple', 'ide'], ['root', 't7']];
    let s = '<svg viewBox="0 0 1000 360" role="group" aria-label="Diagrama conceptual del Tema 8"><defs><marker id="ar8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8a96a3"/></marker></defs>';
    for (const [a, b] of E) {
      const [x1, y1] = N[a], [x2, y2] = N[b];
      if (b === 't7') { s += `<path class="edge thin" d="M${x1 - 140} ${y1} H 40 Q 22 ${y1} 22 ${y1 + 18} V ${y2 - 18} Q 22 ${y2} 40 ${y2} H ${x2 - 224}" marker-end="url(#ar8)"/>`; continue; }
      s += `<path class="edge" d="M${x1} ${y1 + 15} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2 - 17}" marker-end="url(#ar8)"/>`;
    }
    for (const [k, [x, y, w, label, tab]] of Object.entries(N)) {
      const ext = tab === 'T7B', cls = k === 'root' ? 'root' : ['uni', 'cue', 'oro', 'vol'].includes(k) ? 'hub' : '';
      s += `<g class="node ${cls} ${ext ? 'ext' : ''}" data-tab="${tab}" tabindex="0" role="link"><rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="30" rx="8"/><text x="${x}" y="${y + 4.5}" text-anchor="middle">${label}</text>${ext ? `<text class="tag" x="${x + w / 2 + 4}" y="${y - 19}" text-anchor="end">TEMA 7b<tspan aria-hidden="true"> ↗</tspan></text>` : ''}</g>`;
    }
    s += '</svg>';
    const cmap = H.h('div', { class: 'card cmap wide-svg', html: s });
    H.$$('.node[data-tab]', cmap).forEach((n) => { const t = n.dataset.tab; const go = () => { if (t === 'T7B') location.href = T8.T7B; else H.go(t); }; n.addEventListener('click', go); n.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); }); });
    cmap.append(H.html('<p class="hint">Diagrama del manual, con el relieve apalachense separado del plegado. Pulsa un nodo para abrir su interactivo; el último lleva a la segunda parte del tema 7, donde están las rocas, los pliegues y las fallas.</p>'));

    /* ---------- tu municipio ---------- */
    const card = H.h('div', { class: 'card' });
    const info = H.h('div');
    card.append(H.h('h3', {}, 'Tu municipio'), info);
    const CLN = { E: 'escudo', P: 'plataforma', C: 'cuenca sedimentaria', A: 'orógeno antiguo', O: 'orógeno reciente (alpino)', V: 'arco volcánico', R: 'rift', M: 'gran provincia magmática', S: 'margen pasivo' };
    const ins = (lat, lon, r) => { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const xi = r[i], yi = r[i + 1], xj = r[j], yj = r[j + 1]; if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) c = !c; } return c; };
    const upd = () => {
      const p = H.place; let h = `<p style="font-family:var(--serif);font-size:1.2rem;margin:.2em 0">${H.placeLabel()}</p><div class="readouts">`;
      const pv = PROV8.find((q) => ins(p.lat, p.lon, q[3]));
      h += `<div class="ro wide hl"><div class="k">Gran unidad (mapa mundial, escala gruesa)</div><div class="v">${pv ? `${CLN[pv[0]][0].toUpperCase() + CLN[pv[0]].slice(1)} <small>· provincia «${pv[1]}» de Hasterok</small>` : 'Sin dato a esta escala'}</div></div>`;
      for (const [k, cats] of [['Relieves de cuenca sedimentaria', ['hor', 'cue']], ['Relieves de orógeno', ['ple', 'apa', 'fal']], ['Relieve volcánico', ['vol']]]) {
        const [d, x] = T8.SITES.filter((q) => cats.includes(q[3])).map((q) => [H.haversine(p.lat, p.lon, q[1], q[2]), q]).sort((a, b) => a[0] - b[0])[0];
        h += `<div class="ro wide"><div class="k">${k}: lo más cercano</div><div class="v">${x[0]} <small>· a ${H.f(d, 0)} km · ${T8.CAT[x[3]][0].toLowerCase()}</small></div></div>`;
      }
      info.innerHTML = h + '</div>';
      const row = H.h('div', { class: 'row', style: { justifyContent: 'flex-start', marginTop: '10px' } });
      const b1 = H.h('button', { class: 'btn acc sm', type: 'button', style: { flex: 'none' } }, H.place.def ? 'Elegir mi municipio' : 'Cambiar municipio'); b1.onclick = H.openPlacePicker;
      const b2 = H.h('button', { class: 'btn ghost sm', type: 'button', style: { flex: 'none' } }, 'Ver el mapa de lugares →'); b2.onclick = () => H.go('identifica');
      row.append(b1, b2); info.append(row);
    };
    upd(); H.onPlace(upd);

    const items = [
      ['unidades', '◐', 'Grandes unidades', 'El perfil de una cuenca oceánica y el mapa mundial de escudos, plataformas y orógenos.'],
      ['horizontal', '▭', 'Relieve horizontal', 'Erosiona un páramo hasta dejar mesas, cerros testigo y antecerros.'],
      ['cuestas', '◿', 'Cuestas', 'Del buzamiento a la forma: cuesta, cresta y hog-back; ríos cataclinales y ortoclinales.'],
      ['plegado', '∿', 'Relieve plegado', 'Relieve conforme, derivado e invertido; mantos de corrimiento; antecedencia y sobreimposición.'],
      ['apalachense', '⩘', 'Relieve apalachense', 'Plegamiento, arrasamiento, levantamiento y erosión diferencial; gargantas y capturas.'],
      ['fallado', '⫽', 'Relieve fallado', 'Siete tipos de escarpe paso a paso y un relieve de estilo germánico con facetas.'],
      ['volcanico', '▲', 'Relieve volcánico', 'Construye un volcán, sus partes, coladas, la erosión de un volcán y el mapa mundial.'],
      ['identifica', '?', 'Identifica', 'Mapa de relieves estructurales de España y prueba de reconocimiento.'],
      ['cuestionario', '✓', 'Cuestionario final', '20 preguntas de repaso.'],
    ];
    const toc = H.h('div', { class: 'toc toc3' });
    for (const [id, i, t, d] of items) toc.append(H.html(`<a href="#${id}"><span class="i" aria-hidden="true">${i}</span><span><b>${t}</b><br><span class="d">${d}</span></span></a>`));
    el.append(cmap, H.h('div', { class: 'hero' }, card, toc));

    el.append(H.html(`<div class="card"><h3>Cómo funcionan los bloques diagrama</h3><p>Los bloques de las pestañas de relieve no son dibujos fijos: un pequeño <b>modelo de evolución del relieve</b> calcula, paso a paso, cómo se encajan los ríos (más deprisa donde reciben más agua y donde la roca es blanda) y cómo retroceden las laderas (más deprisa en las rocas blandas). Las formas (cornisas, combes o crestas) salen solas de la estructura y de la erosión diferencial. Es una simplificación: el tiempo y las alturas son orientativos.</p></div>`));

    const tbl = H.h('div', { class: 'card' });
    tbl.innerHTML = `<h3>Correcciones respecto al manual</h3>
      <p class="sub">Los interactivos usan valores y criterios actuales. Esta tabla recoge las diferencias con el texto de la Unidad Didáctica y por qué; cada pestaña repite las que le afectan.</p>
      <div style="overflow-x:auto"><table class="t"><thead><tr><th style="width:18%">Cuestión</th><th style="width:28%">Manual</th><th>Valor o formulación actual</th><th style="width:9%">Ver</th></tr></thead><tbody>
      ${H.CORRECCIONES.map(([a, b, c, t]) => `<tr><td><b>${a}</b></td><td class="bad">${b}</td><td>${c}</td><td><a href="#${t}">abrir →</a></td></tr>`).join('')}
      </tbody></table></div>`;
    el.append(tbl);

    const src = ['provincias geológicas: Hasterok y otros (2022), Earth-Science Reviews 231, 104069 (CC BY 4.0)', 'volcanes: Global Volcanism Program, Volcanoes of the World, Smithsonian Institution', 'relieve real: Copernicus DEM GLO-30 y NOAA ETOPO, a través de Google Earth Engine', 'modelo de erosión: ley de incisión fluvial (stream power) resuelta como en Braun y Willett (2013), con difusión de laderas', 'figuras del manual redibujadas (algunas tomadas de R. Coque, «Geomorfología»)'];
    el.append(H.html(`<footer>Material de apoyo a la tutoría de Geografía General I (Geografía Física), Grado en Geografía e Historia, UNED. Todas las ilustraciones son propias y están generadas por el programa. Referencias: ${src.join('; ')}. Funciona sin conexión salvo la geolocalización.</footer>`));
  },
});
