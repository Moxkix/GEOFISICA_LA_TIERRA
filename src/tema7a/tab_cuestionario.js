/* ===================== CUESTIONARIO FINAL ===================== */
H.tab({
  id: 'cuestionario', nav: 'Cuestionario', title: 'Cuestionario final',
  init(el) {
    el.append(H.intro('Repaso del tema', 'Cuestionario final',
      'Veinte preguntas sobre la primera parte del tema, en orden aleatorio. Responde todas y pulsa «Corregir»: verás la puntuación, la explicación de cada pregunta y un enlace al interactivo donde repasarla.',
      'Tema 7a completo'));
    const BANK = [
      ["interior", "El interior de la Tierra se conoce sobre todo gracias a…", ["Los sondeos más profundos", "La propagación de las ondas sísmicas", "Las lavas que salen de los volcanes", "Las fotografías de los satélites"], 1, "Ningún sondeo pasa de 12,3 km: casi todo lo sabemos por cómo viajan las ondas sísmicas."],
      ["interior", "La discontinuidad de Mohorovičić separa…", ["El manto del núcleo", "La corteza del manto", "El núcleo externo del interno", "La litosfera de la astenosfera"], 1, "En el Moho la velocidad de las ondas P salta de unos 7 a unos 8 km/s."],
      ["interior", "La discontinuidad de Gutenberg está a unos…", ["410 km", "2890 km", "660 km", "5150 km"], 1, "Es el límite entre el manto y el núcleo (2891 km en el PREM)."],
      ["interior", "La discontinuidad de Lehmann, a unos 5150 km, separa…", ["El manto superior del manto inferior", "El núcleo externo del núcleo interno", "La corteza oceánica de la continental", "La zona de transición del manto inferior"], 1, "El externo es líquido y el interno, sólido. El manual la sitúa «a algo más de 5.000 km» y la llama zona de transición."],
      ["interior", "Las ondas S no atraviesan el núcleo externo porque…", ["Es demasiado denso para ellas", "Es líquido y no tiene rigidez", "Está a más de 5000 °C", "Es de hierro y está imantado"], 1, "Las ondas S son de cizalla y un líquido no resiste la cizalla."],
      ["interior", "La zona de sombra de las ondas P se debe a que…", ["El núcleo las absorbe por completo y se pierden", "Al entrar en el núcleo se frenan y se desvían", "Rebotan en el Moho y vuelven a la superficie", "Solo pueden viajar por la corteza continental"], 1, "Su velocidad cae de 13,7 a 8,1 km/s y se refractan hacia dentro."],
      ["interior", "El manto está formado sobre todo por…", ["Gabro", "Peridotita", "Granodiorita", "Basalto"], 1, "El gabro y el basalto son rocas de la corteza oceánica."],
      ["interior", "El núcleo está formado por…", ["Hierro y níquel, con un 20 % de silicio y azufre", "Hierro con algo de níquel y un 10 % de ligeros", "Silicatos de hierro y de magnesio muy densos", "Níquel casi puro, con muy poco hierro"], 1, "Se deduce de que es un 10 % menos denso que el hierro puro: lleva oxígeno, silicio, azufre, carbono o hidrógeno."],
      ["litosfera", "La litosfera está formada por…", ["Solo la corteza, hasta el Moho", "La corteza y la parte alta del manto", "El manto superior y la astenosfera", "La corteza y toda la astenosfera"], 1, "Se define por su rigidez, no por su composición."],
      ["litosfera", "La astenosfera es…", ["Una capa de roca fundida", "Una capa sólida que fluye despacio", "La parte más rígida del manto", "La base de la corteza oceánica"], 1, "Como mucho tiene un pequeño porcentaje de fundido."],
      ["litosfera", "El espesor más frecuente de la corteza continental es de unos…", ["7 km", "38 km", "100 km", "150 km"], 1, "Bajo el Tíbet y los Andes supera los 70 km; la oceánica mide unos 7 km."],
      ["litosfera", "La curva hipsométrica tiene dos máximos porque…", ["El nivel del mar ha subido", "Hay dos tipos de corteza", "Las montañas ocupan la mitad", "La erosión iguala el relieve"], 1, "La continental flota más alta que la oceánica."],
      ["litosfera", "Según la isostasia, una cordillera se sostiene porque…", ["Está anclada en el núcleo terrestre", "Tiene una raíz ligera hundida en el manto", "La empuja hacia arriba el agua del mar", "Su corteza es más densa que el manto"], 1, "Como un iceberg: unos 5,6 km de raíz por cada kilómetro de altitud."],
      ["litosfera", "Al fundirse un casquete de hielo, la corteza que había debajo…", ["Se hunde todavía más", "Se eleva poco a poco", "Se queda igual que estaba", "Se rompe en placas nuevas"], 1, "Es el rebote isostático, que aún eleva Escandinavia cerca de 1 cm al año."],
      ["deriva", "Wegener expuso su teoría de la deriva continental en…", ["1912", "1962", "1858", "1936"], 0, "En una conferencia en 1912; el libro es de 1915."],
      ["deriva", "La teoría de Wegener se rechazó porque…", ["Los continentes no encajan bien", "No explicaba qué los movía", "No había fósiles en común", "Contradecía la edad de la Tierra"], 1, "Su «efecto de proa» (continentes surcando el fondo oceánico) era físicamente imposible."],
      ["deriva", "Los fósiles de Mesosaurus a ambos lados del Atlántico Sur indican que…", ["Nadaba entre los continentes", "Sudamérica y África estaban unidas", "El Atlántico Sur era un gran lago", "Había islas que hacían de puente"], 1, "Era un pequeño reptil de aguas someras: no cruzaba océanos."],
      ["deriva", "Pangea existió aproximadamente…", ["Del Cámbrico al Silúrico", "Del Carbonífero al Jurásico", "Durante todo el Cenozoico", "Solo en el Cretácico"], 1, "Se soldó hace unos 335 Ma y empezó a romperse hace unos 200 Ma."],
      ["deriva", "La división de Pangea en Laurasia y Gondwana la propuso…", ["Wegener", "Du Toit", "Hess", "Le Pichon"], 1, "Du Toit, en 1937; Wegener habló de Pangea."],
      ["deriva", "Hace 225 Ma (fig. 7.2) estábamos en el…", ["Pérmico", "Triásico", "Jurásico", "Cretácico"], 1, "El Pérmico acabó hace 252 Ma; 225 Ma es el Triásico superior."],
      ["deriva", "El golfo de Bizkaia se abrió porque…", ["África se separó de Europa", "Iberia giró en sentido antihorario", "Se hundió la plataforma francesa", "Lo excavaron los glaciares"], 1, "En el Cretácico inferior; después, el choque con Europa levantó los Pirineos."],
      ["fondo", "La expansión del fondo oceánico la propuso…", ["Alfred Wegener", "Harry Hess", "Keith Bullen", "Beno Gutenberg"], 1, "En 1962 (el manual escribe «Hoss»)."],
      ["fondo", "Las bandas magnéticas del fondo oceánico son…", ["Paralelas a las costas", "Simétricas respecto a la dorsal", "Más jóvenes junto a las fosas", "Iguales en todos los océanos"], 1, "Cada banda nació en el eje y se ha alejado de él."],
      ["fondo", "El fondo oceánico más antiguo tiene…", ["Cerca de 4000 Ma", "Menos de 200 Ma", "Alrededor de 540 Ma", "Más de 1000 Ma"], 1, "Se destruye en las zonas de subducción."],
      ["fondo", "Las dorsales están más altas que las llanuras abisales porque…", ["Acumulan más sedimentos", "Su litosfera es joven y caliente", "Son cordilleras plegadas", "Las empuja hacia arriba el agua"], 1, "Al enfriarse con la edad, la litosfera se contrae y se hunde."],
      ["fondo", "La dorsal Atlántica se abre a unos…", ["2-4 cm al año", "15 cm al año", "1 metro al año", "1 mm al año"], 0, "Separación total; la del Pacífico oriental llega a unos 15 cm/año."],
      ["placas", "Los bordes donde ni se crea ni se destruye litosfera se llaman…", ["Pasivos", "Conservativos", "Constructivos", "Destructivos"], 1, "Son las fallas transformantes; el manual los llama «pasivos»."],
      ["placas", "Las placas más rápidas son las que…", ["Tienen más superficie", "Más borde tienen en subducción", "Están más cerca del ecuador", "Llevan más corteza continental"], 1, "La placa que se hunde tira del resto: es la fuerza principal."],
      ["placas", "¿Cuántas placas grandes se reconocen hoy?", ["Seis", "Siete", "Tres", "Nueve"], 1, "Seis eran las de Le Pichon (1968), con una sola placa americana; PB2002 distingue 52 en total."],
      ["placas", "La Península Ibérica está en la placa…", ["Africana", "Euroasiática", "Ibérica", "Norteamericana"], 1, "Canarias, en cambio, está en la placa Africana."],
      ["placas", "La placa Euroasiática se mueve a unos…", ["2-3 cm al año", "2-3 m al año", "2-3 mm al siglo", "20-30 cm al año"], 0, "Unos 2,4 cm al año hacia el noreste en la Península."],
      ["bordes", "Los terremotos profundos (más de 300 km) se producen…", ["En las dorsales oceánicas", "En las zonas de subducción", "En los rifts continentales", "En las fallas transformantes"], 1, "Dibujan el plano de Wadati-Benioff, la placa que se hunde."],
      ["bordes", "En el choque de dos continentes, como en el Himalaya…", ["Uno subduce y forma volcanes", "Ninguno se hunde: se engrosan", "Se abre una dorsal entre ellos", "Se deslizan uno junto al otro"], 1, "La corteza continental es demasiado ligera para hundirse."],
      ["bordes", "Las islas de una cadena volcánica sobre un punto caliente…", ["Tienen todas la misma edad", "Envejecen al alejarse del volcán activo", "Rejuvenecen al alejarse del activo", "Se forman todas en una dorsal"], 1, "La placa las aleja del punto caliente: la pendiente edad-distancia da su velocidad."],
      ["bordes", "Los volcanes de los Andes se forman porque…", ["La placa que se hunde hidrata el manto", "Hay un punto caliente bajo cada uno", "Se está abriendo un rift en el continente", "Chocan allí dos placas continentales"], 0, "El agua liberada por la placa de Nazca al hundirse funde en parte el manto."],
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
