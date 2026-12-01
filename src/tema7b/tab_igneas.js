/* ===================== ROCAS ÍGNEAS ===================== */
H.tab({
  id: 'igneas', nav: 'Ígneas', title: 'Las rocas eruptivas o ígneas',
  init(el) {
    el.append(H.intro('Las rocas · 2.2', 'Rocas eruptivas: la sílice y la velocidad de enfriamiento',
      'Toda roca ígnea es magma enfriado. Dos datos bastan para ponerle nombre: cuánta sílice tenía el magma (decide los minerales y el color) y lo deprisa que se enfrió (decide el tamaño de los cristales). Prueba en el laboratorio y mira después dónde se enfría cada tipo.',
      'Manual: apartado 2.2<br>Figs. 7.5 y 7.7<br>Ilustraciones propias'));
    el.append(H.fix('las rocas eruptivas', [
      'Los límites de sílice del manual se solapan (básicas, «menos del 50 %»; ultrabásicas, «menos del 45 %»). Los de la IUGS son: <b>ácidas</b>, más del 63 %; <b>intermedias</b>, 52-63 %; <b>básicas</b>, 45-52 %; <b>ultrabásicas</b>, menos del 45 %.',
      'Entre las rocas oscuras (simáticas) el manual incluye la granodiorita y la sienita, que son <b>claras</b>. Oscuras son el gabro y la peridotita (no «peridotito»); la diorita es intermedia, gris. La granodiorita no es una «combinación de granito y diorita», sino una roca de composición intermedia entre ambas.',
      'El basalto no contiene cuarzo: lleva plagioclasa y piroxeno, a menudo con olivino, un mineral que no convive con el cuarzo. Y no todas las rocas volcánicas son oscuras: la riolita es clara.',
      'Los batolitos no «superan los 100 km»: se llaman así los que afloran en más de <b>100 km²</b> (los menores son troncos). Y sí se conoce su base: la gravimetría y la sísmica muestran que son cuerpos de unos pocos a unos 15 km de espesor.',
    ]));

    /* ---------- laboratorio del magma ---------- */
    const S = { si: 72, g: 'grueso' };
    const NAMES = [[45, { grueso: 'Peridotita', porfidico: 'Peridotita de grano fino', fino: 'Komatiita', vitreo: 'Vidrio ultrabásico' }],
      [52, { grueso: 'Gabro', porfidico: 'Diabasa (dolerita)', fino: 'Basalto', vitreo: 'Taquilita (vidrio basáltico)' }],
      [63, { grueso: 'Diorita', porfidico: 'Pórfido diorítico', fino: 'Andesita', vitreo: 'Vidrio andesítico' }],
      [68, { grueso: 'Granodiorita', porfidico: 'Pórfido granodiorítico', fino: 'Dacita', vitreo: 'Obsidiana' }],
      [101, { grueso: 'Granito', porfidico: 'Pórfido granítico', fino: 'Riolita', vitreo: 'Obsidiana o piedra pómez' }]];
    const EJ = { Peridotita: 'Serranía de Ronda (Málaga): un trozo del manto que aflora en superficie', Gabro: 'forma la parte baja de la corteza oceánica', Basalto: 'Canarias, Campo de Calatrava (Ciudad Real), la Garrotxa (Girona)',
      Diorita: 'diques y pequeños plutones en muchos macizos graníticos', Andesita: 'Cabo de Gata (Almería); es la roca típica de los Andes', Granodiorita: 'batolitos de la sierra de Gredos', Dacita: 'Cabo de Gata (Almería)',
      Granito: 'Sistema Central (Gredos, Guadarrama), Galicia, Pirineo axial', Riolita: 'domos volcánicos de magma viscoso', 'Diabasa (dolerita)': 'diques que cortan muchos macizos del Macizo Ibérico' };
    const nameOf = () => { const row = NAMES.find((r) => S.si < r[0]); return row[1][S.g]; };
    const type = (si) => (si > 63 ? ['ácida', 'más del 63 % de sílice'] : si > 52 ? ['intermedia', '52-63 % de sílice'] : si >= 45 ? ['básica', '45-52 % de sílice'] : ['ultrabásica', 'menos del 45 % de sílice']);
    const card = H.h('div', { class: 'card' });
    const cvT = H.h('canvas'), cvM = H.h('canvas');
    const sl = H.slider('Sílice (SiO₂) del magma', 42, 76, 1, S.si, (v) => v + ' %', (v) => { S.si = v; upd(); });
    const sg = H.seg([['grueso', 'Plutónica: a varios km, muy lenta'], ['porfidico', 'Filoniana: en diques'], ['fino', 'Volcánica: en superficie'], ['vitreo', 'Volcánica: enfriamiento brusco']], S.g, (v) => { S.g = v; upd(); });
    const ro = H.h('div', { class: 'readouts' }); const r1 = H.ro('Roca', 'hl wide'), r2 = H.ro('Tipo por la sílice'), r3 = H.ro('Minerales oscuros'), r4 = H.ro('Su magma', 'wide'), r5 = H.ro('Dónde verla', 'wide');
    ro.append(r1, r2, r3, r4, r5);
    const legM = H.h('div', { class: 'legend' }); for (const [k, [n, c]] of Object.entries(T7R.MIN)) legM.append(H.html(`<span><i style="background:${c};height:10px;width:10px;border:1px solid #999"></i>${n}</span>`));
    card.append(H.h('h3', {}, 'Laboratorio del magma'), H.h('p', { class: 'sub' }, 'Elige la sílice del magma y dónde se enfría. La muestra se dibuja con los minerales que le corresponden; la barra muestra su proporción aproximada.'),
      sl, H.h('div', { style: { margin: '0 0 10px' } }, sg),
      H.h('div', { class: 'grid2' }, H.h('div', {}, H.h('div', { class: 'viz framed' }, cvT), H.h('div', { class: 'viz', style: { marginTop: '8px' } }, cvM), legM), ro));
    el.append(card);
    const tex = H.autoCanvas(cvT, (w) => Math.min(300, w * 0.62), (ctx, w, h) => { T7R.igneous(ctx, w, h, S.si, S.g, 11); });
    const bar = H.autoCanvas(cvM, () => 44, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h); const m = T7R.mode(S.si); let x = 0;
      for (const k of ['qz', 'kfs', 'pl', 'bi', 'amp', 'px', 'ol']) { const ww = m[k] / 100 * w; if (ww <= 0) continue; ctx.fillStyle = T7R.MIN[k][1]; ctx.fillRect(x, 4, ww, 22); ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.strokeRect(x, 4, ww, 22); if (ww > 34) { ctx.fillStyle = ['bi', 'amp', 'px'].includes(k) ? '#fff' : '#1c2836'; ctx.font = '10px system-ui'; ctx.textAlign = 'center'; ctx.fillText(Math.round(m[k]) + ' %', x + ww / 2, 19); } x += ww; }
      ctx.fillStyle = '#5a6878'; ctx.font = '10px system-ui'; ctx.textAlign = 'left'; ctx.fillText('claros ←', 0, 40); ctx.textAlign = 'right'; ctx.fillText('→ oscuros (ferromagnesianos)', w, 40);
    });
    const upd = () => {
      const n = nameOf(), t = type(S.si), m = T7R.mode(S.si), mf = T7R.mafic(m);
      r1.v.innerHTML = `${n} <small>· ${S.g === 'grueso' ? 'cristales grandes, visibles a simple vista' : S.g === 'porfidico' ? 'cristales grandes en una pasta fina' : S.g === 'fino' ? 'cristales microscópicos' : 'sin cristales: vidrio'}</small>`;
      r2.v.innerHTML = `${t[0]} <small>· ${t[1]}</small>`;
      r3.v.innerHTML = `${H.f(mf, 0)} % <small>· ${mf < 35 ? 'roca clara' : mf < 65 ? 'roca gris' : 'roca oscura'}</small>`;
      r4.v.innerHTML = S.si > 63 ? 'Viscoso y rico en gases <small>· en superficie da erupciones explosivas</small>' : S.si > 52 ? 'Intermedio <small>· erupciones mixtas, típicas de los volcanes de subducción</small>' : 'Fluido <small>· en superficie da coladas de lava extensas</small>';
      const ej = EJ[n] || (S.g === 'vitreo' ? 'obsidianas de islas volcánicas como Lipari (Italia) o de Islandia' : 'véase la roca de grano grueso equivalente');
      r5.v.innerHTML = `<small>${ej}</small>`;
      tex.redraw(); bar.redraw();
    };
    upd();
    card.append(H.html('<p class="small">La <b>sienita</b> que cita el manual tiene la sílice de una roca intermedia, pero casi todo su feldespato es potásico y apenas lleva minerales oscuros: es una roca clara. Su equivalente volcánico es la traquita; las fonolitas del Teide son de esa familia, rica en álcalis.</p>'));

    /* ---------- formas de yacimiento ---------- */
    const c2 = H.h('div', { class: 'card' });
    const cvY = H.h('canvas'); let ero = 0;
    const esl = H.slider('Erosión', 0, 100, 1, 0, (v) => (v ? 'se han desgastado ' + H.f(v * 40) + ' m de relieve' : 'sin erosión'), (v) => { ero = v / 100; yac.redraw(); });
    const yinfo = H.h('div', { class: 'info' }, 'Pasa el puntero (o toca) cada cuerpo de roca para ver qué es.');
    c2.append(H.h('h3', {}, 'Dónde se enfría el magma: formas de yacimiento'), H.h('p', { class: 'sub' }, 'Corte geológico (fig. 7.5 redibujada). Los plutones se enfrían dentro de la corteza y solo afloran cuando la erosión desmantela las rocas que los cubrían. Mueve la erosión y verás aparecer el batolito.'),
      esl, H.h('div', { class: 'viz framed' }, cvY), yinfo);
    el.append(c2);
    let shapes = [];
    const yac = H.autoCanvas(cvY, (w) => Math.min(420, Math.max(300, w * 0.48)), (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h); shapes = [];
      const X = (u) => u * w, Y = (v) => v * h;
      const surf0 = 0.2, surf = surf0 + ero * 0.34; // nivel del terreno (fracción de alto)
      // estratos
      const lay = [['caliza', 0.2, 0.33], ['arenisca', 0.33, 0.46], ['marga', 0.46, 0.58], ['caliza2', 0.58, 0.7], ['lutita', 0.7, 1.01]];
      const dome = (u, v) => { const d = (u - 0.625) / 0.09; return Math.abs(d) < 1 && v < 0.66 ? -0.06 * (1 - d * d) * (v < 0.6 ? 1 : (0.66 - v) / 0.06) : 0; };
      for (const [k, a, b] of lay) {
        ctx.fillStyle = T7R.pattern(ctx, k); ctx.beginPath();
        for (let i = 0; i <= 100; i++) { const u = i / 100; ctx.lineTo(X(u), Y(a + dome(u, a))); }
        for (let i = 100; i >= 0; i--) { const u = i / 100; ctx.lineTo(X(u), Y(b + dome(u, b))); }
        ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(40,40,40,.35)'; ctx.lineWidth = 0.8; ctx.stroke();
      }
      // aureola de contacto
      const bat = [[0.04, 1.02], [0.06, 0.68], [0.12, 0.56], [0.2, 0.5], [0.28, 0.47], [0.36, 0.5], [0.44, 0.58], [0.48, 0.7], [0.5, 1.02]];
      ctx.fillStyle = 'rgba(150,70,110,.28)'; ctx.beginPath(); bat.forEach(([u, v], i) => { const uu = 0.27 + (u - 0.27) * 1.12, vv = v - 0.045; i ? ctx.lineTo(X(uu), Y(vv)) : ctx.moveTo(X(uu), Y(vv)); }); ctx.closePath(); ctx.fill();
      shapes.push(['Aureola de metamorfismo de contacto', 'Las rocas que rodean el plutón se «cuecen» con su calor y se transforman (corneanas, mármoles): metamorfismo de contacto.', (u, v) => v > 0.43 && u > 0.0 && u < 0.56 && !inPoly(bat, u, v)]);
      // batolito y tronco
      ctx.fillStyle = T7R.pattern(ctx, 'granito'); ctx.beginPath(); bat.forEach(([u, v], i) => (i ? ctx.lineTo(X(u), Y(v)) : ctx.moveTo(X(u), Y(v)))); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#7a3b4f'; ctx.lineWidth = 1.4; ctx.stroke();
      const tro = [[0.26, 0.5], [0.27, 0.36], [0.3, 0.33], [0.33, 0.36], [0.34, 0.5]];
      ctx.beginPath(); tro.forEach(([u, v], i) => (i ? ctx.lineTo(X(u), Y(v)) : ctx.moveTo(X(u), Y(v)))); ctx.closePath(); ctx.fill(); ctx.stroke();
      shapes.push(['Batolito', 'Gran masa de roca plutónica (aquí, granito) que aflora en más de 100 km². Se enfrió muy despacio a varios kilómetros de profundidad.', (u, v) => inPoly(bat, u, v)]);
      shapes.push(['Tronco', 'Plutón como un batolito pero más pequeño (menos de 100 km² de afloramiento).', (u, v) => inPoly(tro, u, v)]);
      // lacolito
      const lac = []; for (let i = 0; i <= 30; i++) { const u = 0.535 + 0.18 * i / 30; lac.push([u, 0.6 + dome(u, 0.6) * 0.98]); } for (let i = 30; i >= 0; i--) { const u = 0.535 + 0.18 * i / 30; lac.push([u, 0.62]); }
      ctx.fillStyle = T7R.pattern(ctx, 'granito'); ctx.beginPath(); lac.forEach(([u, v], i) => (i ? ctx.lineTo(X(u), Y(v)) : ctx.moveTo(X(u), Y(v)))); ctx.closePath(); ctx.fill(); ctx.stroke();
      shapes.push(['Lacolito', 'El magma se introduce entre dos estratos y los abomba: forma una lente de techo convexo (roca hipoabisal).', (u, v) => inPoly(lac, u, v)]);
      // sill
      const sill = [[0.72, 0.575], [0.98, 0.575], [0.98, 0.59], [0.72, 0.59]];
      ctx.fillStyle = '#5c5552'; ctx.beginPath(); sill.forEach(([u, v], i) => (i ? ctx.lineTo(X(u), Y(v)) : ctx.moveTo(X(u), Y(v)))); ctx.closePath(); ctx.fill();
      shapes.push(['Sill o manto', 'Lámina de magma enfriada entre dos estratos, paralela a ellos (concordante).', (u, v) => inPoly(sill, u, v)]);
      // dique y chimenea
      const dq = [[0.93, 1.02], [0.95, 1.02], [0.895, 0.2], [0.875, 0.2]];
      ctx.fillStyle = '#4b4644'; ctx.beginPath(); dq.forEach(([u, v], i) => (i ? ctx.lineTo(X(u), Y(v)) : ctx.moveTo(X(u), Y(v)))); ctx.closePath(); ctx.fill();
      shapes.push(['Dique', 'Lámina de magma que corta los estratos (discordante). Se enfría deprisa: roca filoniana de grano medio o porfídica.', (u, v) => inPoly(dq, u, v)]);
      const ch = [[0.775, 1.02], [0.805, 1.02], [0.8, 0.12], [0.785, 0.12]];
      ctx.fillStyle = '#3f3b3a'; ctx.beginPath(); ch.forEach(([u, v], i) => (i ? ctx.lineTo(X(u), Y(v)) : ctx.moveTo(X(u), Y(v)))); ctx.closePath(); ctx.fill();
      shapes.push(['Chimenea volcánica', 'Conducto por el que el magma llega a la superficie. Su relleno es duro: cuando la erosión desmantela el volcán, queda en pie como un pitón o «neck».', (u, v) => inPoly(ch, u, v)]);
      // superficie: volcán y coladas por encima del nivel del terreno inicial
      const cone = [[0.66, surf0], [0.75, 0.07], [0.835, 0.07], [0.93, surf0]];
      if (ero < 0.25) {
        const k = 1 - ero / 0.25;
        ctx.fillStyle = '#5a5250'; ctx.beginPath(); cone.forEach(([u, v], i) => { const vv = surf0 - (surf0 - v) * k; i ? ctx.lineTo(X(u), Y(vv)) : ctx.moveTo(X(u), Y(vv)); }); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#2f2b2a'; ctx.beginPath(); ctx.moveTo(X(0.6), Y(surf0)); ctx.lineTo(X(0.7), Y(surf0 - 0.03 * k)); ctx.lineTo(X(0.74), Y(surf0 - 0.05 * k)); ctx.lineTo(X(0.66), Y(surf0)); ctx.closePath(); ctx.fill();
      }
      shapes.push(['Volcán y coladas', 'El magma que sale se enfría deprisa: rocas volcánicas de grano fino (basalto, andesita…) en coladas, conos y cenizas.', (u, v) => v < surf0 && u > 0.6 && u < 0.93]);
      // erosión: se borra lo que queda por encima de la superficie actual (salvo el pitón, más resistente)
      const neckTop = surf - Math.min(0.08, ero * 0.25);
      ctx.fillStyle = '#eaf2f7'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, Y(surf)); ctx.lineTo(X(0.805), Y(surf)); ctx.lineTo(X(0.805), Y(ero > 0.25 ? neckTop : 0)); ctx.lineTo(X(0.78), Y(ero > 0.25 ? neckTop : 0)); ctx.lineTo(X(0.78), Y(surf)); ctx.lineTo(0, Y(surf)); ctx.closePath();
      if (ero > 0) ctx.fill(); else { ctx.fillRect(0, 0, w, Y(surf0)); }
      if (ero === 0) { ctx.fillStyle = '#5a5250'; ctx.beginPath(); cone.forEach(([u, v], i) => (i ? ctx.lineTo(X(u), Y(v)) : ctx.moveTo(X(u), Y(v)))); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#2f2b2a'; ctx.beginPath(); ctx.moveTo(X(0.6), Y(surf0)); ctx.lineTo(X(0.7), Y(surf0 - 0.03)); ctx.lineTo(X(0.74), Y(surf0 - 0.05)); ctx.lineTo(X(0.66), Y(surf0)); ctx.closePath(); ctx.fill(); }
      if (ero > 0) { ctx.setLineDash([4, 3]); ctx.strokeStyle = 'rgba(28,40,54,.5)'; ctx.beginPath(); ctx.moveTo(0, Y(surf0)); ctx.lineTo(w, Y(surf0)); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#5a6878'; ctx.font = '10.5px system-ui'; ctx.textAlign = 'left'; ctx.fillText('superficie original', 6, Y(surf0) - 4); }
      ctx.strokeStyle = '#3d5a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, Y(surf)); ctx.lineTo(w, Y(surf)); ctx.stroke();
      // rótulos
      ctx.font = 'bold 11px system-ui'; ctx.fillStyle = '#1c2836'; ctx.textAlign = 'center';
      const lab = (t, u, v) => { if (v * h > Y(surf) + 10 || t === 'Volcán') { ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.8)'; const tw = ctx.measureText(t).width; ctx.fillRect(X(u) - tw / 2 - 3, Y(v) - 11, tw + 6, 15); ctx.restore(); ctx.fillText(t, X(u), Y(v)); } };
      lab('Batolito', 0.24, 0.8); lab('Tronco', 0.3, 0.42); lab('Lacolito', 0.62, 0.6); lab('Sill', 0.86, 0.565); lab('Dique', 0.95, 0.42); lab('Chimenea', 0.79, 0.86);
      if (ero < 0.25) lab('Volcán', 0.79, 0.04);
      void neckTop;
    });
    const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c; } return c; };
    const hit = (e) => { const [x, y] = yac.pos(e); const u = x / yac.w, v = y / yac.h; const surf = 0.2 + ero * 0.34; if (v < surf && !(u > 0.6 && u < 0.93 && ero < 0.25)) { yinfo.textContent = 'Aire: aquí estaba el relieve que se ha erosionado.'; return; } for (let i = shapes.length - 1; i >= 0; i--) if (shapes[i][2](u, v)) { yinfo.innerHTML = `<b>${shapes[i][0]}.</b> ${shapes[i][1]}`; return; } yinfo.innerHTML = '<b>Rocas sedimentarias</b> en estratos, que el magma atraviesa o levanta.'; };
    cvY.addEventListener('mousemove', hit); cvY.addEventListener('click', hit);

    el.append(H.selfCheck([
      { q: '¿Qué decide el tamaño de los cristales de una roca ígnea?', opts: ['La velocidad a la que se enfrió el magma', 'La cantidad de sílice que tenía el magma', 'La edad de la roca, en millones de años', 'La presión del agua que la rodeaba'], a: 0, ex: ' Un enfriamiento lento (en profundidad) da tiempo a que crezcan cristales grandes; uno rápido (en superficie) los deja microscópicos o forma vidrio.' },
      { q: '¿Qué roca volcánica equivale al granito?', opts: ['La riolita, con la misma composición', 'El basalto, el más común en volcanes', 'La andesita, la de los volcanes andinos', 'La peridotita, la roca del manto'], a: 0, ex: ' Granito y riolita tienen la misma composición; el gabro equivale al basalto, y la diorita, a la andesita.' },
      { q: 'Un magma con más del 63 % de sílice es…', opts: ['Ácido, viscoso y da rocas claras', 'Básico, fluido y da rocas oscuras', 'Ultrabásico y forma el manto', 'Intermedio, como el de la diorita'], a: 0, ex: ' La sílice hace al magma viscoso; sus rocas son claras porque abundan el cuarzo y los feldespatos.' },
      { q: '¿Por qué hay granitos en la superficie, si se forman a kilómetros de profundidad?', opts: ['Porque la erosión ha quitado lo que tenían encima', 'Porque el magma granítico sale por los volcanes', 'Porque se forman al enfriarse las coladas de lava', 'Porque los terremotos los empujan hacia arriba'], a: 0, ex: ' Afloran cuando se desmantelan las rocas que los cubrían; el rebote isostático ayuda a subirlos.' },
      { q: '¿Qué es un dique?', opts: ['Una lámina de magma que corta los estratos', 'Una lente de magma que abomba los estratos', 'Una lámina de magma paralela a los estratos', 'Un batolito pequeño, de menos de 100 km²'], a: 0, ex: ' Es discordante; el sill es concordante, el lacolito abomba los estratos y el tronco es un batolito pequeño.' },
    ]));
  },
});
