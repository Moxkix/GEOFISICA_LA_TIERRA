/* ===================== IDENTIFICA: ROCAS Y ESTRUCTURAS ===================== */
H.tab({
  id: 'identifica', nav: 'Identifica', title: 'Identifica',
  init(el) {
    el.append(H.intro('Síntesis', 'Identifica rocas y busca estructuras en España',
      'Haz pruebas de laboratorio a una muestra de roca y recórrela por una clave dicotómica hasta darle nombre. Después, localiza en el mapa dónde se pueden ver en España las rocas, los pliegues, las fallas y los diapiros del tema.',
      'Manual: apartados 2 y 4<br>Ilustraciones propias'));

    /* ---------- muestras de roca dibujadas por el programa ---------- */
    const R = T7R;
    const blobs = (ctx, w, h, n, rmin, rmax, cols, seed, round = true) => { const r = R.rng(seed); for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, s = rmin + r() * (rmax - rmin); ctx.fillStyle = cols[Math.floor(r() * cols.length)]; ctx.beginPath(); if (round) ctx.ellipse(x, y, s, s * (0.65 + r() * 0.35), r() * 3, 0, 7); else { const k = 5 + Math.floor(r() * 3); for (let j = 0; j < k; j++) { const a = j * 2 * Math.PI / k + r() * 0.6, rr = s * (0.6 + r() * 0.5); ctx.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); } ctx.closePath(); } ctx.fill(); ctx.strokeStyle = 'rgba(40,30,20,.3)'; ctx.lineWidth = 0.7; ctx.stroke(); } };
    const bands = (ctx, w, h, cols, amp, freq, th, seed, jitter = 0) => { const r = R.rng(seed); let y0 = -th; let i = 0; while (y0 < h + th) { const t = th * (0.6 + r() * 0.8), ph = r() * 6; ctx.fillStyle = cols[i % cols.length]; ctx.beginPath(); for (let x = 0; x <= w; x += 4) ctx.lineTo(x, y0 + amp * Math.sin(x * freq + ph) + (r() - 0.5) * jitter); for (let x = w; x >= 0; x -= 4) ctx.lineTo(x, y0 + t + amp * Math.sin(x * freq + ph + 0.3)); ctx.closePath(); ctx.fill(); y0 += t; i++; } };
    const speck = (ctx, w, h, n, col, s, seed) => { const r = R.rng(seed); ctx.fillStyle = col; for (let i = 0; i < n; i++) ctx.fillRect(r() * w, r() * h, s, s); };
    const ROCKS = {
      granito: ['Granito', 'ígnea plutónica', 'Cuarzo, feldespato y mica en cristales grandes que se formaron al enfriarse despacio un magma ácido en profundidad.', { lupa: 'Cristales grandes y entrelazados: unos grises y vítreos (cuarzo), otros rosados o blancos (feldespato) y láminas negras brillantes (biotita).', acido: 'No reacciona.', raya: 'Raya el vidrio (el cuarzo es más duro).', rompe: 'Rotura irregular, sin lajas.' }, (c, w, h) => R.igneous(c, w, h, 72, 'grueso', 3)],
      gabro: ['Gabro', 'ígnea plutónica', 'Equivalente plutónico del basalto: plagioclasa y piroxeno en cristales grandes. Forma la parte profunda de la corteza oceánica.', { lupa: 'Cristales grandes y entrelazados, oscuros (piroxeno) y blanquecinos (plagioclasa). Sin cuarzo.', acido: 'No reacciona.', raya: 'Raya el vidrio con dificultad.', rompe: 'Rotura irregular, sin lajas. Pesa bastante.' }, (c, w, h) => R.igneous(c, w, h, 48, 'grueso', 5)],
      basalto: ['Basalto', 'ígnea volcánica', 'Lava básica enfriada deprisa en superficie: la roca volcánica más abundante y la del fondo de los océanos.', { lupa: 'Masa oscura de cristales diminutos, apenas visibles; a veces algún cristal verde de olivino o huecos de gas (vacuolas).', acido: 'No reacciona.', raya: 'Raya el vidrio con dificultad.', rompe: 'Rotura irregular, sin lajas. Pesada.' }, (c, w, h) => R.igneous(c, w, h, 48, 'fino', 9)],
      riolita: ['Riolita', 'ígnea volcánica', 'Lava ácida, de la misma composición que el granito, enfriada deprisa. Muy viscosa: da erupciones explosivas.', { lupa: 'Masa clara, gris o rosada, de cristales diminutos, con algún cristal mayor de cuarzo o feldespato.', acido: 'No reacciona.', raya: 'Raya el vidrio.', rompe: 'Rotura irregular, sin lajas.' }, (c, w, h) => R.igneous(c, w, h, 74, 'fino', 11)],
      obsidiana: ['Obsidiana', 'ígnea volcánica (vidrio)', 'Lava que se enfrió tan deprisa que no llegó a formar cristales: es un vidrio volcánico.', { lupa: 'Sin cristales: aspecto de vidrio negro y brillante.', acido: 'No reacciona.', raya: 'Raya el vidrio.', rompe: 'Fractura concoidea, en forma de concha, con bordes cortantes.' }, (c, w, h) => R.igneous(c, w, h, 72, 'vitreo', 2)],
      conglomerado: ['Conglomerado', 'sedimentaria detrítica', 'Cantos rodados unidos por un cemento: depósitos de ríos torrenciales o abanicos aluviales.', { lupa: 'Cantos redondeados de varios centímetros, de distintas rocas, unidos por arena y cemento.', acido: 'El cemento puede reaccionar si es calcáreo, pero los cantos no.', raya: 'Depende de los cantos.', rompe: 'Se rompe rodeando los cantos.' }, (c, w, h) => { c.fillStyle = '#d9c59a'; c.fillRect(0, 0, w, h); speck(c, w, h, 900, 'rgba(90,70,40,.35)', 1.4, 4); blobs(c, w, h, 46, w / 30, w / 13, ['#a89a8a', '#8d8578', '#c9b996', '#7e6f62', '#d8cfb8', '#b88f6a', '#e2d2b0'], 6); }],
      arenisca: ['Arenisca', 'sedimentaria detrítica', 'Granos de arena (sobre todo de cuarzo) cementados: antiguas playas, dunas o cauces.', { lupa: 'Granos de arena bien visibles, de tamaño parecido, unidos por un cemento. Áspera al tacto, como papel de lija.', acido: 'No reacciona (salvo si el cemento es calcáreo).', raya: 'Los granos rayan el vidrio, pero la roca se desmenuza.', rompe: 'Rotura irregular; a veces en capas.' }, (c, w, h) => { c.fillStyle = '#e3cf9c'; c.fillRect(0, 0, w, h); blobs(c, w, h, 2600, 1.2, 2.6, ['#efe2bf', '#d4bb84', '#c9a96b', '#f5ecd2', '#b99a62'], 8); }],
      lutita: ['Lutita (arcilla compactada)', 'sedimentaria detrítica', 'Partículas de arcilla depositadas en aguas muy tranquilas: lagos, llanuras de inundación, fondos marinos.', { lupa: 'No se distinguen granos. Finas láminas. Al humedecerla huele a barro y se vuelve plástica.', acido: 'No reacciona.', raya: 'Se raya con la navaja e incluso con la uña si está poco compactada.', rompe: 'Se parte en láminas y fragmentos irregulares; no da lajas planas y regulares.' }, (c, w, h) => { c.fillStyle = '#8f8a7c'; c.fillRect(0, 0, w, h); bands(c, w, h, ['#8a8576', '#9a9584', '#7f7a6c', '#a19c8a'], 1.5, 0.02, h / 14, 12, 1); }],
      caliza: ['Caliza', 'sedimentaria química u orgánica', 'Carbonato cálcico precipitado en el mar o acumulado por conchas y esqueletos. Forma los paisajes kársticos.', { lupa: 'Grano muy fino, gris o crema; a veces se ven fósiles (conchas, corales).', acido: '<b>Hace efervescencia</b>: burbujea con el ácido.', raya: 'Se raya con la navaja, no con la uña.', rompe: 'Rotura irregular o en bloques.' }, (c, w, h) => { c.fillStyle = '#cfcbc0'; c.fillRect(0, 0, w, h); speck(c, w, h, 1500, 'rgba(110,105,95,.25)', 1.2, 14); const r = R.rng(15); c.strokeStyle = 'rgba(70,60,50,.7)'; c.lineWidth = 1.6; for (let i = 0; i < 9; i++) { const x = r() * w, y = r() * h, s = 8 + r() * 12; c.beginPath(); for (let a = 0; a < 14; a += 0.3) c.lineTo(x + Math.cos(a) * s * a / 14, y + Math.sin(a) * s * a / 14); c.stroke(); } }],
      marmol: ['Mármol', 'metamórfica', 'Caliza transformada por la temperatura: sus cristales de calcita han crecido y se han soldado.', { lupa: 'Cristales brillantes entrelazados, como azúcar; blanco o con vetas de colores.', acido: '<b>Hace efervescencia</b>: es calcita, como la caliza.', raya: 'Se raya con la navaja.', rompe: 'Rotura irregular; sin lajas.' }, (c, w, h) => { c.fillStyle = '#f2efe8'; c.fillRect(0, 0, w, h); blobs(c, w, h, 900, 3, 7, ['#f7f5f0', '#e9e5dc', '#fbfaf6', '#e2ddd2'], 16, false); c.strokeStyle = 'rgba(120,120,130,.35)'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= w; x += 6) c.lineTo(x, h * 0.6 + 20 * Math.sin(x / 40)); c.stroke(); }],
      yeso: ['Yeso', 'sedimentaria química (evaporita)', 'Sulfato cálcico precipitado al evaporarse el agua en lagunas y mares cerrados.', { lupa: 'Cristales blancos o transparentes, a veces fibrosos o en láminas.', acido: 'No reacciona.', raya: '<b>Se raya con la uña</b>: es muy blando.', rompe: 'Se exfolia en láminas finas si los cristales son grandes.' }, (c, w, h) => { c.fillStyle = '#efece4'; c.fillRect(0, 0, w, h); const r = R.rng(17); for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, l = 10 + r() * 26, a = -1.2 + r() * 0.4; c.strokeStyle = `rgba(${170 + r() * 60},${170 + r() * 60},${165 + r() * 60},.7)`; c.lineWidth = 1 + r() * 2.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l * Math.cos(a), y + l * Math.sin(a)); c.stroke(); } }],
      cuarcita: ['Cuarcita', 'metamórfica', 'Arenisca de cuarzo cuyos granos se han soldado por recristalización: una de las rocas más resistentes a la erosión.', { lupa: 'Granos de cuarzo soldados, de aspecto sacaroideo; blanca, gris o rosada.', acido: 'No reacciona.', raya: '<b>Raya el vidrio</b> con facilidad.', rompe: 'Se rompe atravesando los granos, no rodeándolos.' }, (c, w, h) => { c.fillStyle = '#e6d6cf'; c.fillRect(0, 0, w, h); blobs(c, w, h, 1400, 2, 5, ['#ece0da', '#dccbc2', '#f3ebe6', '#d3c0b6'], 19, false); }],
      carbon: ['Carbón', 'sedimentaria orgánica', 'Restos de plantas enterrados y calentados: turba, lignito, hulla y antracita según su grado de transformación.', { lupa: 'Negra, a veces con bandas brillantes y mates.', acido: 'No reacciona.', raya: 'Se raya con la navaja; <b>mancha los dedos</b>.', rompe: 'Se rompe en fragmentos cúbicos. Muy ligera: arde.' }, (c, w, h) => { c.fillStyle = '#1d1c1f'; c.fillRect(0, 0, w, h); bands(c, w, h, ['#232226', '#141316', '#2e2d33', '#18171a'], 2, 0.015, h / 10, 21); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; const r = R.rng(22); for (let i = 0; i < 30; i++) { const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20 + r() * 40, y + (r() - 0.5) * 4); c.stroke(); } }],
      pizarra: ['Pizarra', 'metamórfica', 'Arcilla transformada a poca temperatura y presión: sus minerales se orientan y se parte en lajas (pizarrosidad).', { lupa: 'Grano muy fino, mate o algo satinado, gris oscuro o azulado.', acido: 'No reacciona.', raya: 'Se raya con la navaja.', rompe: '<b>Se separa en lajas planas y finas</b>: por eso se usa en tejados.' }, (c, w, h) => { c.fillStyle = '#3e434a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,150,165,.35)'; c.lineWidth = 1; for (let y = 4; y < h; y += 7) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + 6); c.stroke(); } speck(c, w, h, 300, 'rgba(160,170,185,.2)', 1, 23); }],
      esquisto: ['Esquisto', 'metamórfica', 'Roca de grado medio con micas visibles alineadas que le dan brillo y la hacen partirse en láminas onduladas (esquistosidad).', { lupa: 'Láminas onduladas llenas de micas brillantes; a veces cristales de granate.', acido: 'No reacciona.', raya: 'Se raya con la navaja.', rompe: '<b>Se separa en láminas onduladas</b> y brillantes.' }, (c, w, h) => { c.fillStyle = '#8e8a7d'; c.fillRect(0, 0, w, h); bands(c, w, h, ['#9c9686', '#7f7a6d', '#a8a294', '#8a8577'], 5, 0.05, h / 9, 24); speck(c, w, h, 900, 'rgba(255,255,240,.55)', 1.6, 25); const r = R.rng(26); c.fillStyle = '#7a2b2b'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(r() * w, r() * h, 3 + r() * 3, 0, 7); c.fill(); } }],
      gneis: ['Gneis', 'metamórfica', 'Roca de grado alto en la que los minerales claros y oscuros se separan en bandas.', { lupa: 'Bandas alternas, claras (cuarzo y feldespato) y oscuras (biotita, anfíbol), con cristales visibles.', acido: 'No reacciona.', raya: 'Raya el vidrio.', rompe: '<b>Bandeado</b>: se rompe a lo largo de las bandas, aunque no en lajas finas.' }, (c, w, h) => { bands(c, w, h, ['#e8ddd2', '#3b3733', '#d9c8b8', '#4a4540', '#efe6dc'], 7, 0.03, h / 8, 27); speck(c, w, h, 1200, 'rgba(30,25,20,.35)', 1.8, 28); speck(c, w, h, 900, 'rgba(255,240,230,.4)', 1.8, 29); }],
    };
    const KEY = {
      q1: ['¿Se separa en lajas o tiene bandas de minerales orientados (foliación)?', [['Sí', 'q2'], ['No', 'q3']]],
      q2: ['¿Cómo es la foliación?', [['Lajas planas y finas; grano muy fino y mate', 'pizarra'], ['Láminas onduladas y brillantes, con micas visibles', 'esquisto'], ['Bandas claras y oscuras de cristales visibles', 'gneis']]],
      q3: ['¿Hace efervescencia con ácido clorhídrico diluido?', [['Sí, burbujea', 'q4'], ['No', 'q5']]],
      q4: ['¿Cómo son sus granos?', [['Cristales brillantes entrelazados, como azúcar', 'marmol'], ['Grano muy fino, a veces con fósiles', 'caliza']]],
      q5: ['¿Está formada por granos o cantos unidos por un cemento?', [['Sí', 'q6'], ['No', 'q7']]],
      q6: ['¿De qué tamaño son los granos?', [['Cantos de más de 2 mm', 'conglomerado'], ['Arena: de 1/16 a 2 mm, áspera al tacto', 'arenisca'], ['Invisibles; al humedecerla huele a barro', 'lutita']]],
      q7: ['¿Tiene cristales entrelazados o aspecto de vidrio?', [['Aspecto de vidrio, sin cristales', 'obsidiana'], ['Cristales grandes, visibles a simple vista', 'q8'], ['Cristales diminutos, apenas visibles', 'q9'], ['Ninguna de las dos cosas', 'q10']]],
      q8: ['¿De qué color es en conjunto?', [['Clara, con cuarzo', 'granito'], ['Oscura, sin cuarzo', 'gabro']]],
      q9: ['¿De qué color es en conjunto?', [['Oscura, negra o gris oscura', 'basalto'], ['Clara, gris o rosada', 'riolita']]],
      q10: ['¿Qué propiedad destaca?', [['Se raya con la uña', 'yeso'], ['Muy dura: raya el vidrio; granos de cuarzo soldados', 'cuarcita'], ['Negra, ligera y mancha los dedos', 'carbon']]],
    };
    const TESTS = [['lupa', '🔍 Mirar con lupa'], ['acido', '💧 Ácido clorhídrico'], ['raya', '✎ Rayar'], ['rompe', '⚒ Romper']];
    const st = { rock: null, node: 'q1', path: [], seen: new Set(), n: 0, ok: 0 };
    const card = H.h('div', { class: 'card' });
    const cv = H.h('canvas');
    const lab = H.h('div', { class: 'readouts' });
    const tbtn = H.h('div', { class: 'row', style: { justifyContent: 'flex-start', gap: '6px', flexWrap: 'wrap' } });
    const keyBox = H.h('div', { class: 'keybox' }), fb = H.h('div', { class: 'fb' }), score = H.h('span', { class: 'small' });
    const next = H.h('button', { class: 'btn acc sm', type: 'button', style: { flex: 'none' } }, 'Otra muestra');
    card.append(H.h('h3', {}, 'Laboratorio: clave dicotómica de rocas'), H.h('p', { class: 'sub' }, 'Haz las pruebas que necesites (mira la muestra con lupa, échale ácido, ráyala, rómpela) y responde a las preguntas de la clave hasta llegar a un nombre. Las muestras están dibujadas por el programa, a unos 5 cm de anchura.'),
      H.h('style', {}, '.keybox{border:1px solid var(--line);border-radius:10px;padding:10px 12px;background:#fff}.keybox .kq{font-weight:600;margin-bottom:6px}.keybox .kopts{display:flex;flex-direction:column;gap:6px}.keybox .path{font-size:.82rem;color:var(--muted);margin-top:8px}'),
      H.h('div', { class: 'grid2' }, H.h('div', {}, H.h('div', { class: 'viz framed' }, cv), H.h('div', { style: { marginTop: '8px' } }, tbtn), lab), H.h('div', {}, keyBox, fb, H.h('div', { class: 'row', style: { justifyContent: 'space-between', marginTop: '8px' } }, score, next))));
    el.append(card);
    const sample = H.autoCanvas(cv, (w) => w * 0.62, (ctx, w, h) => { if (!st.rock) return; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); ROCKS[st.rock][4](ctx, w, h); ctx.restore(); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(8, h - 24, w * 0.2 + 12, 18); ctx.fillStyle = '#1c2836'; ctx.fillRect(14, h - 12, w * 0.2, 3); ctx.font = '10px system-ui'; ctx.textAlign = 'left'; ctx.fillText('1 cm', 14, h - 15); });
    const renderTests = () => {
      tbtn.innerHTML = ''; lab.innerHTML = '';
      for (const [k, t] of TESTS) { const b = H.h('button', { class: 'btn ghost sm', type: 'button', style: { flex: 'none' } }, t); b.onclick = () => { st.seen.add(k); renderTests(); }; tbtn.append(b); }
      for (const [k, t] of TESTS) if (st.seen.has(k)) { const r = H.ro(t.slice(2), 'wide'); r.v.innerHTML = `<small>${ROCKS[st.rock][3][k]}</small>`; lab.append(r); }
    };
    const renderKey = () => {
      keyBox.innerHTML = '';
      const node = KEY[st.node];
      if (node) {
        keyBox.append(H.h('div', { class: 'kq' }, node[0]));
        const opts = H.h('div', { class: 'kopts' });
        for (const [t, to] of node[1]) { const b = H.h('button', { class: 'opt', type: 'button', html: `<span>${t}</span>` }); b.onclick = () => { st.path.push(t); st.node = to; renderKey(); }; opts.append(b); }
        keyBox.append(opts);
      } else {
        const got = st.node, good = got === st.rock, R0 = ROCKS[st.rock];
        keyBox.append(H.h('div', { class: 'kq', html: `Tu identificación: ${ROCKS[got][0]}` }));
        st.n++; if (good) st.ok++;
        fb.className = 'fb show ' + (good ? 'ok' : 'ko');
        fb.innerHTML = `<b>${good ? 'Correcto.' : `No es correcto: es ${R0[0].toLowerCase()}.`}</b> ${R0[0]}, roca ${R0[1]}. ${R0[2]}`;
        score.textContent = `Aciertos: ${st.ok} de ${st.n}`;
      }
      if (st.path.length) keyBox.append(H.h('div', { class: 'path' }, 'Tu camino: ' + st.path.join(' → ')));
      if (node && st.path.length) { const back = H.h('button', { class: 'btn ghost sm', type: 'button', style: { marginTop: '8px' } }, '← Volver a empezar la clave'); back.onclick = () => { st.node = 'q1'; st.path = []; renderKey(); }; keyBox.append(back); }
    };
    const keys = Object.keys(ROCKS); let bag = [];
    const newSample = () => { if (!bag.length) bag = keys.slice().sort(() => Math.random() - 0.5); st.rock = bag.pop(); st.node = 'q1'; st.path = []; st.seen = new Set(); fb.className = 'fb'; renderTests(); renderKey(); sample.redraw(); };
    next.onclick = newSample; newSample();

    /* ---------- dónde verlo ---------- */
    const c2 = H.h('div', { class: 'card' });
    const cvM = H.h('canvas');
    const on = new Set(Object.keys(R.CAT));
    const chips = H.h('div', { class: 'chipbar' });
    const info = H.h('div', { class: 'info' });
    const near = H.h('div', { class: 'readouts' });
    for (const [k, [n, col]] of Object.entries(R.CAT)) { const b = H.h('button', { class: 'chip sel', type: 'button', style: { borderColor: col } }, H.h('span', { style: { display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: col, marginRight: '6px' } }), n); b.onclick = () => { on.has(k) ? on.delete(k) : on.add(k); b.classList.toggle('sel'); map.redraw(); }; chips.append(b); }
    c2.append(H.h('h3', {}, 'Dónde verlo en España'), H.h('p', { class: 'sub' }, 'Afloramientos y paisajes de España con rocas y estructuras del tema. Pulsa un punto para leer qué se ve allí; los botones de colores muestran u ocultan cada tipo. Las Canarias, en el recuadro.'),
      chips, H.h('div', { class: 'viz framed', style: { marginTop: '8px', maxWidth: '860px' } }, cvM), info, H.h('div', { class: 'small', style: { margin: '8px 0 4px' } }, 'Lo más cercano a tu municipio'), near);
    el.append(c2);
    const BB = [-9.6, 4.6, 35.6, 44.0], BC = [-18.3, -13.2, 27.5, 29.5];
    let hits = [];
    const map = H.autoCanvas(cvM, (w) => w * T7.aspect(BB, true), (ctx, w, h) => {
      const P = T7.proj(BB, w, h); ctx.drawImage(T7.landRaster(P, w, h, (la, lo) => (H.land(la, lo) > 0.5 ? T7.LAND : T7.SEA), 520), 0, 0, w, h); T7.drawCoast(ctx, P);
      // recuadro de Canarias
      const iw = w * 0.3, ih = iw * T7.aspect(BC, true), ix = 6, iy = h - ih - 6; const Pc0 = T7.proj(BC, iw, ih), Pc = { ...Pc0, X: (lo) => ix + Pc0.X(lo), Y: (la) => iy + Pc0.Y(la) };
      ctx.drawImage(T7.landRaster(Pc0, iw, ih, (la, lo) => (H.land(la, lo) > 0.5 ? T7.LAND : T7.SEA), 260), ix, iy, iw, ih); ctx.save(); ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip(); ctx.translate(ix, iy); T7.drawCoast(ctx, Pc0); /* islas, esquemáticas */ for (const [la, lo, rx, ry, rot] of [[28.29, -16.6, 0.4, 0.17, -0.6], [27.96, -15.6, 0.22, 0.2, 0], [28.66, -17.86, 0.12, 0.24, 0], [28.11, -17.22, 0.12, 0.1, 0], [27.74, -18.02, 0.15, 0.09, 0.3], [28.38, -14.05, 0.42, 0.13, -0.75], [29.03, -13.64, 0.3, 0.1, -0.7]]) { const sx = iw / (BC[1] - BC[0]), sy = ih / (BC[3] - BC[2]); ctx.beginPath(); ctx.ellipse(Pc0.X(lo), Pc0.Y(la), rx * sx, ry * sy, rot, 0, 7); ctx.fillStyle = T7.css(T7.LAND); ctx.fill(); ctx.strokeStyle = 'rgba(28,40,54,.55)'; ctx.lineWidth = 0.7; ctx.stroke(); } ctx.restore(); ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 1; ctx.strokeRect(ix, iy, iw, ih); ctx.fillStyle = '#1c2836'; ctx.font = '10px system-ui'; ctx.textAlign = 'left'; ctx.fillText('Canarias', ix + 5, iy + 13);
      hits = [];
      for (const s of R.SITES) {
        if (!on.has(s[3])) continue; const can = s[1] < 30, PP = can ? Pc : P, x = PP.X(s[2]), y = PP.Y(s[1]);
        ctx.fillStyle = R.CAT[s[3]][1]; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 6.5, 0, 7); ctx.fill(); ctx.stroke(); hits.push([x, y, s]);
      }
      const p = H.place, PP = p.lat < 30 ? Pc : P; T7.marker(ctx, PP.X(p.lon), PP.Y(p.lat), '', '#1c2836');
    });
    const show = (s) => { const c = R.CAT[s[3]]; info.innerHTML = `<b>${s[0]}</b> · <span style="color:${H.legible(c[1], getComputedStyle(info).backgroundColor.match(/\d+/g).slice(0, 3).map((v) => (+v).toString(16).padStart(2, '0')).join(''))}">${c[0]}</span>. ${s[4]} `; const b = H.h('a', { href: '#' + c[2] }, 'Ver la pestaña →'); info.append(b); };
    cvM.addEventListener('click', (e) => { const [x, y] = map.pos(e); let best = null, bd = 14; for (const [hx, hy, s] of hits) { const d = Math.hypot(hx - x, hy - y); if (d < bd) { bd = d; best = s; } } if (best) show(best); });
    const upn = () => {
      const p = H.place; near.innerHTML = '';
      R.SITES.map((s) => [H.haversine(p.lat, p.lon, s[1], s[2]), s]).sort((a, b) => a[0] - b[0]).slice(0, 3).forEach(([d, s]) => { const r = H.ro(R.CAT[s[3]][0], 'wide'); r.v.innerHTML = `${s[0]} <small>· a ${H.f(d, 0)} km</small>`; near.append(r); });
      map.redraw();
    };
    show(R.SITES.find((s) => s[0].startsWith('Salinas'))); upn(); H.onPlace(upn);

    el.append(H.selfCheck([
      { q: 'Una roca hace efervescencia con ácido y está formada por cristales brillantes como de azúcar. Es…', opts: ['Mármol', 'Caliza', 'Cuarcita', 'Granito'], a: 0, ex: ' Las dos rocas que burbujean con el ácido son de calcita: la caliza (de grano fino) y el mármol (cristalino).' },
      { q: '¿Qué prueba distingue mejor una cuarcita de un mármol, si los dos son blancos y sacaroideos?', opts: ['El ácido: el mármol burbujea y la cuarcita no', 'La lupa: solo la cuarcita tiene cristales', 'El color: la cuarcita siempre es negra', 'El peso: el mármol flota en el agua'], a: 0, ex: ' Además, la cuarcita raya el vidrio y el mármol no.' },
      { q: 'Una roca oscura de cristales diminutos, apenas visibles, es probablemente…', opts: ['Basalto', 'Gabro', 'Granito', 'Pizarra'], a: 0, ex: ' Grano fino: se enfrió deprisa, en superficie. El gabro, de la misma composición, tiene cristales grandes.' },
      { q: 'Una roca que se parte en lajas planas y finas, de grano muy fino, es…', opts: ['Pizarra', 'Esquisto', 'Gneis', 'Lutita'], a: 0, ex: ' Es metamórfica de grado bajo. El esquisto se separa en láminas onduladas y brillantes, y el gneis tiene bandas.' },
    ]));
  },
});
