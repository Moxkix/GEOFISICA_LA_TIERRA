/* ===================== CUESTIONARIO FINAL · TEMA 8 ===================== */
H.tab({
  id: 'cuestionario', nav: 'Cuestionario', title: 'Cuestionario final',
  init(el) {
    el.append(H.intro('Repaso del tema', 'Cuestionario final',
      'Veinte preguntas elegidas al azar entre las del banco del tema. Responde todas y pulsa «Corregir»: verás la puntuación, la explicación de cada pregunta y un enlace al interactivo donde repasarla.',
      'Tema 8 completo'));
    const BANK = [
      ['unidades', 'La plataforma y el talud continentales son, desde el punto de vista estructural…', ['Parte del continente, aunque estén sumergidos', 'Parte de la cuenca oceánica, por estar bajo el mar', 'Restos de dorsales oceánicas ya inactivas', 'Fosas oceánicas rellenas de sedimentos'], 0, ' Están sobre corteza continental.'],
      ['unidades', 'Un margen continental de tipo atlántico se caracteriza por…', ['Plataforma ancha, talud y apenas terremotos', 'Una fosa profunda junto a un arco de islas', 'Volcanes activos alineados junto a la costa', 'Cordilleras recientes que se levantan deprisa'], 0, ' Es un margen pasivo: no coincide con un límite de placa.'],
      ['unidades', 'Las mayores profundidades oceánicas se alcanzan en…', ['Las fosas de las zonas de subducción', 'El valle central de las dorsales', 'Las llanuras abisales más antiguas', 'Los cañones submarinos del talud'], 0, ' Más de 10 000 m en la fosa de las Marianas.'],
      ['unidades', 'Una plataforma, como unidad del continente, es…', ['Un cratón cubierto por sedimentos horizontales', 'Un zócalo precámbrico que aflora en superficie', 'Una cordillera reciente aún en levantamiento', 'La parte sumergida del borde continental'], 0, ' Si el zócalo aflora sin cobertera, es un escudo.'],
      ['unidades', 'Los orógenos recientes, como los Alpes o los Andes, son…', ['Cordilleras plegadas que siguen activas', 'Restos arrasados de cordilleras paleozoicas', 'Escudos levantados por fallas normales', 'Grandes acumulaciones de coladas basálticas'], 0, ' Los antiguos, como el Macizo Ibérico, están arrasados y rejuvenecidos.'],
      ['horizontal', 'La cornisa de un valle en cornisa está formada por…', ['La capa dura, con una pendiente muy fuerte', 'Las margas blandas, con una pendiente suave', 'Los derrubios acumulados al pie de la ladera', 'Los aluviones del fondo del valle actual'], 0, ' Debajo, en las rocas blandas, está el talud.'],
      ['horizontal', 'De mayor a menor tamaño, los relieves tabulares son…', ['Páramo, mesa, cerro testigo y antecerro', 'Mesa, páramo, antecerro y cerro testigo', 'Cerro testigo, mesa, páramo y antecerro', 'Antecerro, cerro testigo, mesa y páramo'], 0, ' El antecerro ya ha perdido la capa dura.'],
      ['horizontal', 'Un antecerro es…', ['Un relieve de rocas blandas que ha perdido la capa dura', 'Un cerro testigo más alto que el páramo de origen', 'Una mesa rodeada por un valle en cornisa', 'Un resalte de caliza que sobresale dentro del talud'], 0, ' Es la última etapa antes de desaparecer el relieve.'],
      ['horizontal', 'Una superficie estructural derivada es…', ['Una capa dura exhumada al erosionarse las de encima', 'La superficie de una capa dura que nunca se cubrió', 'Una llanura formada por los aluviones de un río', 'Un relieve plegado erosionado hasta quedar llano'], 0, ' Si la capa dura es la última depositada, la superficie es primitiva.'],
      ['cuestas', 'Una cuesta tiene…', ['Un frente abrupto y un dorso suave', 'Dos laderas iguales y simétricas', 'Un frente suave y un dorso abrupto', 'Una cima plana y ningún escarpe'], 0, ' El dorso sigue, más o menos, la inclinación de la capa dura.'],
      ['cuestas', 'Un río ortoclinal o subsecuente corre…', ['Paralelo al frente, por la depresión blanda', 'En el mismo sentido que el buzamiento', 'En sentido contrario al buzamiento', 'Sin relación con la estructura de las capas'], 0, ' Los que van según el buzamiento son cataclinales; al revés, anaclinales u obsecuentes.'],
      ['cuestas', 'Si los estratos buzan casi 90°, la erosión diferencial forma…', ['Una barra o hog-back', 'Una cuesta de dorso amplio', 'Un páramo con cerros testigo', 'Un relieve apalachense'], 0, ' Con buzamientos medios, una cresta monoclinal.'],
      ['plegado', 'En un relieve conforme, el sinclinal forma…', ['Un val', 'Un mont', 'Una combe', 'Una cluse'], 0, ' El anticlinal forma un mont.'],
      ['plegado', 'Una cluse es…', ['Un valle que atraviesa un anticlinal de lado a lado', 'Un valle abierto en la charnela de un anticlinal', 'Un barranco en el flanco de un anticlinal', 'Un retazo aislado de un manto de corrimiento'], 0, ' En castellano, hoz o foz: Lumbier, Arbayún, Pancorbo.'],
      ['plegado', 'Las ruces son…', ['Barrancos que bajan por los flancos de un anticlinal', 'Crestas de caliza que rodean por los lados una combe', 'Valles que siguen el eje de un sinclinal', 'Escarpes que limitan un manto de corrimiento'], 0, ' Al unirse y ensancharse pueden abrir una combe.'],
      ['plegado', 'Un sinclinal colgado indica un relieve…', ['Invertido', 'Conforme', 'Original', 'Apalachense'], 0, ' El sinclinal queda más alto que los anticlinales vaciados.'],
      ['plegado', 'Un klippe es…', ['Un retazo del manto aislado por la erosión', 'Un hueco en el manto por el que asoma lo de abajo', 'El frente de un manto de corrimiento', 'Un pliegue acostado bajo el manto'], 0, ' El hueco por el que asoma el autóctono es una ventana tectónica.'],
      ['plegado', 'Un río antecedente…', ['Ya corría antes de que se formara el pliegue', 'Se instaló sobre una cobertera que lo ocultaba', 'Corre siempre por el eje de un sinclinal', 'Nace en la charnela de un anticlinal'], 0, ' Se encaja al mismo ritmo que se levanta el pliegue.'],
      ['apalachense', 'El orden de las fases del relieve apalachense es…', ['Plegamiento, arrasamiento, levantamiento y erosión', 'Arrasamiento, plegamiento, erosión y levantamiento', 'Levantamiento, plegamiento, erosión y arrasamiento', 'Plegamiento, levantamiento, arrasamiento y erosión'], 0, ' La penillanura corta los pliegues antes de levantarse.'],
      ['apalachense', 'En un relieve apalachense, los surcos se abren en…', ['Las rocas blandas, como las pizarras', 'Las rocas duras, como las cuarcitas', 'Las charnelas de todos los anticlinales', 'Los ejes de todos los sinclinales'], 0, ' La estructura plegada importa menos que la dureza de la roca.'],
      ['apalachense', 'Una garganta seca o collado de viento se forma cuando…', ['Una captura deja la garganta sin su río', 'El viento excava un paso en la cresta', 'El río se seca por el clima árido', 'La cresta se hunde por una falla normal'], 0, ' En inglés, wind gap.'],
      ['fallado', 'En un escarpe de falla original, el desnivel topográfico…', ['Coincide con el salto de falla', 'Es siempre menor que el salto de falla', 'No guarda relación con la falla', 'Depende solo de la dureza de las rocas'], 0, ' Y la ladera es el propio plano de falla.'],
      ['fallado', 'Un escarpe de línea de falla invertido mira hacia…', ['El bloque levantado, más blando', 'El bloque hundido, más blando', 'El bloque hundido, más duro', 'Ninguno: no tiene orientación'], 0, ' Es una inversión del relieve por erosión diferencial.'],
      ['fallado', 'Para que haya un escarpe de línea de falla, antes la falla tuvo que…', ['Quedar nivelada por la erosión o fosilizada', 'Moverse otra vez en sentido contrario', 'Convertirse en una falla de desgarre', 'Abrir una fosa que después ocupó un gran lago'], 0, ' Después, la erosión diferencial vuelve a crear el desnivel.'],
      ['fallado', 'Un escarpe exhumado se diferencia de uno revelado en que…', ['La cobertera se depositó después de la falla', 'La cobertera se depositó mientras la falla se movía', 'El exhumado no tiene ninguna cobertera', 'El revelado tiene siempre facetas triangulares'], 0, ' Por eso el exhumado es un escarpe antiguo que resurge.'],
      ['fallado', 'Un relieve de estilo germánico está formado por…', ['Horsts y fosas entre fallas normales', 'Pliegues tumbados y mantos de corrimiento', 'Crestas de cuarcita y surcos de pizarra', 'Cuestas y depresiones ortoclinales'], 0, ' Es propio de los macizos antiguos rotos en bloques: la fosa del Rin, por ejemplo.'],
      ['fallado', 'Un rift como el de África oriental es…', ['Una fosa de extensión entre fallas normales', 'Una trinchera de una falla de desgarre', 'Un cabalgamiento con ventanas tectónicas', 'Un pliegue acostado y erosionado'], 0, ' El manual lo atribuye a las fallas de desgarre; es un error: el rift es extensional.'],
      ['volcanico', 'Lo que más influye en la explosividad de un volcán es…', ['La viscosidad del magma y sus gases', 'La altura del edificio volcánico', 'La latitud a la que se encuentra', 'La edad de las rocas que atraviesa'], 0, ' Más sílice, más viscosidad: los gases no escapan y la presión crece.'],
      ['volcanico', 'Un volcán en escudo, como el Mauna Loa, se forma con…', ['Lava basáltica muy fluida', 'Lava riolítica muy viscosa', 'Piroclastos de explosiones plinianas', 'Cenizas de erupciones vulcanianas'], 0, ' Las coladas fluidas se apilan con pendientes muy suaves.'],
      ['volcanico', 'Las explosiones estrombolianas suelen levantar…', ['Conos de escorias, como el Tajogaite', 'Domos de lava, como el Pelée', 'Grandes calderas, como el Tambora', 'Volcanes en escudo, como el Mauna Loa'], 0, ' Los piroclastos caen cerca de la boca y forman un cono de unos 30°.'],
      ['volcanico', 'Una caldera es…', ['Una gran depresión por hundimiento de la cima', 'El cráter de cualquier volcán que esté activo', 'Un lago de lava en un volcán en escudo', 'Un cono secundario en la ladera'], 0, ' Mide kilómetros: Crater Lake (EE. UU.) o la caldera del Pinatubo (1991).'],
      ['volcanico', 'Un neck o pitón es…', ['La lava de una chimenea exhumada por la erosión', 'Una lámina de magma metida entre dos estratos', 'Una colada que quedó colgada sobre un valle', 'Una aguja de lava que sale en una erupción'], 0, ' Roque Cano (La Gomera) o Ship Rock (EE. UU.).'],
      ['volcanico', 'La disyunción columnar se forma al…', ['Contraerse la lava al enfriarse', 'Plegarse una colada ya sólida', 'Erosionar el viento una colada', 'Explotar un domo de lava'], 0, ' Los prismas, a menudo hexagonales, son perpendiculares a la superficie de enfriamiento.'],
      ['identifica', 'Las Bardenas Reales (Navarra) son un ejemplo de relieve…', ['Horizontal, con cerros testigo', 'Plegado, con cluses y combes', 'Volcánico, con coladas colgadas', 'Apalachense, con crestas de cuarcita'], 0, ' Castildetierra: arenisca sobre arcillas casi horizontales.'],
    ];
    const box = H.h('div');
    let qs = [], answers = [];
    const build = () => {
      qs = [...BANK].sort(() => Math.random() - 0.5).slice(0, 20).map(([tab, q, opts, a, ex]) => { const idx = opts.map((_, i) => i).sort(() => Math.random() - 0.5); return { tab, q, opts: idx.map((i) => opts[i]), a: idx.indexOf(a), ex }; });
      answers = new Array(qs.length).fill(null);
      box.innerHTML = '';
      const prog = H.h('p', { class: 'small', 'aria-live': 'polite' }, `0 de ${qs.length} respondidas`);
      const list = H.h('div', { class: 'card' });
      qs.forEach((q, i) => {
        const opts = H.h('div', { class: 'opts', role: 'group', 'aria-label': `Pregunta ${i + 1}` });
        q.opts.forEach((o, j) => { const b = H.h('button', { class: 'opt', type: 'button', 'aria-pressed': 'false', html: `<span class="l">${'abcd'[j]})</span><span>${o}</span>` }); b.onclick = () => { if (box.dataset.done) return; answers[i] = j; H.$$('.opt', opts).forEach((x, k) => { x.setAttribute('aria-pressed', k === j); x.style.borderColor = k === j ? 'var(--ink)' : ''; x.style.background = k === j ? 'var(--soft)' : ''; }); prog.textContent = `${answers.filter((x) => x !== null).length} de ${qs.length} respondidas`; }; opts.append(b); });
        list.append(H.h('div', { class: 'q' }, H.h('div', { class: 'qt', html: `<span class="n">${i + 1}.</span>${q.q}` }), opts, H.h('div', { class: 'fb', 'aria-live': 'polite' })));
      });
      const corr = H.h('button', { class: 'btn acc', type: 'button' }, 'Corregir');
      const again = H.h('button', { class: 'btn ghost', type: 'button', style: { display: 'none' } }, 'Nuevo cuestionario');
      const result = H.h('div', { 'aria-live': 'polite' });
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
