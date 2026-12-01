/* ===================== CUESTIONARIO FINAL · TEMA 7b ===================== */
H.tab({
  id: 'cuestionario', nav: 'Cuestionario', title: 'Cuestionario final',
  init(el) {
    el.append(H.intro('Repaso del tema', 'Cuestionario final',
      'Veinte preguntas sobre la segunda parte del tema, en orden aleatorio. Responde todas y pulsa «Corregir»: verás la puntuación, la explicación de cada pregunta y un enlace al interactivo donde repasarla.',
      'Tema 7b completo'));
    const BANK = [
      ["igneas", "Las rocas ígneas plutónicas tienen cristales grandes porque…", ["Su magma se enfrió despacio en profundidad", "Su magma era más rico en sílice que otros", "Se formaron por acumulación de cristales", "Se calentaron después de solidificarse"], 0, "Con tiempo, los cristales crecen; las volcánicas se enfrían deprisa y tienen grano fino o son vítreas."],
      ["igneas", "Una roca ígnea con más del 63 % de sílice se llama…", ["Ácida", "Básica", "Intermedia", "Ultrabásica"], 0, "Límite de la IUGS; el manual da el 60 %. Granito y riolita son ácidas."],
      ["igneas", "El equivalente volcánico del granito es…", ["La riolita", "El basalto", "La andesita", "La peridotita"], 0, "Tienen la misma composición; cambia el enfriamiento."],
      ["igneas", "El basalto está formado sobre todo por…", ["Plagioclasa y piroxeno", "Cuarzo y feldespato potásico", "Calcita y dolomita", "Micas y granate"], 0, "No lleva cuarzo, a diferencia de lo que dice el manual."],
      ["igneas", "Un batolito es un cuerpo de roca plutónica que aflora en…", ["Más de 100 km²", "Más de 100 km de longitud", "Menos de 1 km²", "Una chimenea volcánica"], 0, "Los menores se llaman troncos. El manual dice «superan los 100 km»."],
      ["igneas", "Un dique es una intrusión…", ["Que corta los estratos", "Paralela a los estratos", "En forma de hongo", "Que sale a la superficie"], 0, "La que se mete entre los estratos, paralela a ellos, es un sill o manto."],
      ["sedimentarias", "Una arenisca tiene granos de entre…", ["1/16 y 2 mm", "2 y 64 mm", "1/256 y 1/16 mm", "64 y 256 mm"], 0, "Escala de Wentworth; por encima de 2 mm, gravas (ruditas)."],
      ["sedimentarias", "Los cantos redondeados de un conglomerado indican…", ["Transporte largo por el agua", "Un depósito de un glaciar", "Una erupción explosiva", "Precipitación química"], 0, "Si son angulosos, la roca es una brecha: transporte corto."],
      ["sedimentarias", "La caliza es una roca formada sobre todo por…", ["Carbonato cálcico", "Sulfato cálcico", "Cloruro sódico", "Sílice"], 0, "El sulfato cálcico es el yeso y el cloruro sódico, la sal."],
      ["sedimentarias", "El yeso y la sal son rocas…", ["Evaporíticas", "Detríticas", "Metamórficas", "Orgánicas"], 0, "Precipitan al evaporarse el agua en lagunas y mares cerrados."],
      ["sedimentarias", "El rango de un carbón (lignito, hulla, antracita) depende de…", ["Lo que se haya enterrado y calentado", "Su edad: los más antiguos, mejores", "El tipo de planta que lo formó", "La profundidad del agua donde se formó"], 0, "Hay antracitas del Cretácico y lignitos del Carbonífero."],
      ["sedimentarias", "Una discordancia angular indica que…", ["Hubo plegamiento y erosión antes de seguir", "Los estratos se depositaron inclinados", "Una falla ha cortado la serie de estratos", "La serie se depositó sin interrupciones"], 0, "Debajo, estratos inclinados y erosionados; encima, horizontales."],
      ["metamorficas", "El metamorfismo transforma las rocas…", ["En estado sólido, por presión y temperatura", "Fundiéndolas por completo y enfriándolas", "Disolviéndolas en el agua subterránea", "Rompiéndolas en fragmentos y cementándolas"], 0, "Si se funden, se forma magma: es el límite con las rocas ígneas."],
      ["metamorficas", "De menor a mayor grado, una arcilla se transforma en…", ["Pizarra, esquisto y gneis", "Esquisto, pizarra y gneis", "Gneis, esquisto y pizarra", "Mármol, cuarcita y pizarra"], 0, "El manual invierte la pizarra y el esquisto."],
      ["metamorficas", "El mármol procede de…", ["La caliza", "La arenisca", "El granito", "La arcilla"], 0, "La cuarcita procede de la arenisca."],
      ["metamorficas", "El metamorfismo de contacto se produce…", ["Junto a una intrusión de magma", "En las raíces de las cordilleras", "En el fondo de los océanos", "Por el impacto de meteoritos"], 0, "Es una aureola de pocos metros a algunos kilómetros alrededor de la intrusión."],
      ["metamorficas", "El metamorfismo regional se produce sobre todo…", ["En los bordes convergentes de placa", "En el fondo de los geosinclinales", "En las dorsales de los océanos", "Bajo las grandes cuencas sedimentarias"], 0, "El geosinclinal es un concepto abandonado con la tectónica de placas."],
      ["metamorficas", "En el ciclo de las rocas, una roca metamórfica puede…", ["Fundirse, erosionarse o metamorfizarse más", "Transformarse solo en una roca ígnea", "Volver directamente a ser un sedimento suelto", "Convertirse solo en otra roca metamórfica"], 0, "Todas las rocas pueden pasar a cualquier otro tipo."],
      ["tiempo", "La unidad mayor de la escala del tiempo geológico es…", ["El eón", "La era", "El período", "La época"], 0, "Hádico, Arcaico, Proterozoico y Fanerozoico."],
      ["tiempo", "El Cuaternario comenzó hace…", ["2,58 Ma", "1 Ma", "66 Ma", "11 700 años"], 0, "El manual da 1 Ma, una cifra antigua; hace 11 700 años empezó el Holoceno."],
      ["tiempo", "Los dinosaurios no avianos se extinguieron hace…", ["66 Ma", "252 Ma", "2,58 Ma", "540 Ma"], 0, "Es el límite entre el Cretácico y el Paleógeno, bien visible en Zumaia."],
      ["tiempo", "En la datación relativa, una falla que corta unos estratos es…", ["Más moderna que ellos", "Más antigua que ellos", "De la misma edad", "De edad indeterminable"], 0, "Principio de intersección."],
      ["tiempo", "El carbono-14 sirve para fechar…", ["Restos orgánicos de hasta unos 50 000 años", "Rocas volcánicas de millones de años", "Los minerales más antiguos de la Tierra", "Cualquier fósil, sea cual sea su edad"], 0, "Su semivida es de 5730 años."],
      ["tiempo", "Un «clavo de oro» (GSSP) es…", ["El afloramiento que define un límite", "Un fósil que marca una extinción", "Un mineral que permite la datación", "Un yacimiento de oro de cierta edad"], 0, "En el País Vasco y Navarra hay cuatro: tres en Zumaia y Gorrondatxe, y uno en Olazagutía."],
      ["pliegues", "En el núcleo de un sinclinal están las rocas…", ["Más modernas", "Más antiguas", "Metamórficas", "Volcánicas"], 0, "En el anticlinal, las más antiguas."],
      ["pliegues", "La charnela de un pliegue es…", ["La zona de máxima curvatura", "El plano que divide el pliegue", "La superficie entre dos charnelas", "La línea de máxima pendiente"], 0, "El flanco une dos charnelas; el plano axial divide el pliegue en dos."],
      ["pliegues", "Un pliegue con el plano axial casi horizontal es…", ["Acostado", "Recto", "Inclinado", "En rodilla"], 0, "En muchos textos, «tumbado» es sinónimo de acostado."],
      ["pliegues", "Un relieve invertido es aquel en que…", ["Los sinclinales quedan en alto", "Los anticlinales forman montes", "Los estratos están volcados", "Los ríos fluyen hacia el interior"], 0, "La erosión vacía los núcleos blandos de los anticlinales: sinclinales colgados."],
      ["pliegues", "Un diapiro se forma porque la sal…", ["Es menos densa que las rocas de encima", "Se funde con el calor del interior", "Se disuelve y deja huecos que se hunden", "Se comprime y se convierte en yeso"], 0, "Como Salinas de Añana o Estella."],
      ["pliegues", "Un domo anticlinal se reconoce en el mapa por…", ["Anillos con lo más antiguo en el centro", "Bandas largas paralelas a la costa", "Anillos con lo más moderno en el centro", "Un único estrato muy inclinado"], 0, "Si el centro tiene lo más moderno, es una cubeta sinclinal."],
      ["fallas", "En una falla normal, el plano buza hacia…", ["El bloque hundido", "El bloque levantado", "Ninguno: es vertical", "El bloque más antiguo"], 0, "La originan esfuerzos de tensión que alargan la corteza."],
      ["fallas", "Las fallas inversas se forman por…", ["Compresión", "Tensión", "Cizalla vertical", "El peso de las rocas"], 0, "Acortan la corteza; si el plano es tendido, son cabalgamientos."],
      ["fallas", "Un graben o fosa tectónica es…", ["Un bloque hundido entre fallas", "Un bloque elevado entre fallas", "Una falla de desgarre", "Un anticlinal fallado"], 0, "Un bloque elevado entre fallas es un horst o pilar."],
      ["fallas", "En una falla de desgarre, los bloques…", ["Se desplazan en horizontal", "Se separan dejando un hueco", "Suben y bajan en vertical", "Se pliegan sin romperse"], 0, "No hay labio levantado ni hundido."],
      ["fallas", "El salto de falla se mide…", ["Con un mismo estrato a ambos lados", "Con la altura actual de los labios", "Con la longitud del plano de falla", "Con la anchura de la zona rota"], 0, "La erosión puede borrar el escarpe, pero no el salto."],
      ["identifica", "Una roca que burbujea con ácido clorhídrico diluido es…", ["Caliza o mármol", "Granito o gneis", "Cuarcita o arenisca", "Pizarra o esquisto"], 0, "Las dos están hechas de calcita."],
      ["identifica", "Una roca que se raya con la uña es…", ["El yeso", "El sílex", "El gneis", "El cuarzo"], 0, "El sílex, el gneis y el cuarzo, en cambio, rayan el vidrio."],
    ];
    const box = H.h('div');
    let qs = [], answers = [];
    const build = () => {
      qs = [...BANK].sort(() => Math.random() - 0.5).slice(0, 20).map(([tab, q, opts, a, ex]) => { const idx = opts.map((_, i) => i).sort(() => Math.random() - 0.5); return { tab, q, opts: idx.map((i) => opts[i]), a: idx.indexOf(a), ex }; });
      answers = new Array(qs.length).fill(null);
      box.innerHTML = '';
      const prog = H.h('p', { class: 'small' }, `0 de ${qs.length} respondidas`);
      const list = H.h('div', { class: 'card' });
      qs.forEach((q, i) => {
        const opts = H.h('div', { class: 'opts' });
        q.opts.forEach((o, j) => { const b = H.h('button', { class: 'opt', type: 'button', html: `<span class="l">${'abcd'[j]})</span><span>${o}</span>` }); b.onclick = () => { if (box.dataset.done) return; answers[i] = j; H.$$('.opt', opts).forEach((x, k) => { x.style.borderColor = k === j ? 'var(--ink)' : ''; x.style.background = k === j ? 'var(--soft)' : ''; }); prog.textContent = `${answers.filter((x) => x !== null).length} de ${qs.length} respondidas`; }; opts.append(b); });
        list.append(H.h('div', { class: 'q' }, H.h('div', { class: 'qt', html: `<span class="n">${i + 1}.</span>${q.q}` }), opts, H.h('div', { class: 'fb' })));
      });
      const corr = H.h('button', { class: 'btn acc', type: 'button' }, 'Corregir');
      const again = H.h('button', { class: 'btn ghost', type: 'button', style: { display: 'none' } }, 'Nuevo cuestionario');
      const result = H.h('div');
      corr.onclick = () => {
        const pend = answers.filter((x) => x === null).length;
        if (pend && !confirm(`Te faltan ${pend} preguntas. ¿Corregir de todos modos?`)) return;
        box.dataset.done = '1'; let ok = 0; const weak = {};
        H.$$('.q', list).forEach((qe, i) => {
          const q = qs[i], good = answers[i] === q.a; if (good) ok++; else weak[q.tab] = (weak[q.tab] || 0) + 1;
          H.$$('.opt', qe).forEach((x, k) => { x.disabled = true; x.style.background = ''; x.style.borderColor = ''; if (k === q.a) x.classList.add('ok'); else if (k === answers[i]) x.classList.add('ko'); });
          const t = H.TABS.find((x) => x.id === q.tab);
          const fb = H.$('.fb', qe); fb.className = 'fb show ' + (good ? 'ok' : 'ko'); fb.innerHTML = `<b>${good ? 'Correcto.' : answers[i] === null ? 'Sin responder.' : 'No es correcto.'}</b>${q.ex} <a href="#${q.tab}">Repasar en «${t.nav}» →</a>`;
        });
        const nota = ok / qs.length * 10;
        const wk = Object.entries(weak).sort((a, b) => b[1] - a[1]).map(([k, n]) => { const t = H.TABS.find((x) => x.id === k); return `<a href="#${k}">${t.nav}</a> (${n})`; });
        result.innerHTML = `<div class="result-box"><div class="big">${H.f(nota, 1)}</div><div>${ok} aciertos de ${qs.length}</div>${wk.length ? `<p class="small">Conviene repasar: ${wk.join(' · ')}</p>` : '<p class="small">Ningún fallo. Tema dominado.</p>'}</div>`;
        corr.style.display = 'none'; again.style.display = ''; result.scrollIntoView({ behavior: 'smooth', block: 'center' });
      };
      again.onclick = () => { delete box.dataset.done; build(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
      box.append(prog, list, result, H.h('div', { class: 'exam-nav' }, corr, again));
    };
    build();
    el.append(box);
  },
});
