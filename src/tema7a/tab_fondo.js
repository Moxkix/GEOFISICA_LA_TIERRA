/* ===================== EXPANSIÓN DEL FONDO OCEÁNICO ===================== */
H.tab({
  id: 'fondo', nav: 'Fondo oceánico', title: 'La expansión del fondo oceánico',
  init(el) {
    el.append(H.intro('Dinámica terrestre · 1.2.2', 'El fondo oceánico se renueva: bandas magnéticas y edad de la corteza',
      'Hess (1962) propuso que el fondo oceánico nace en las dorsales y se aleja de ellas a ambos lados. Vine y Matthews (1963) lo comprobaron: las rocas del fondo guardan la polaridad del campo magnético de cuando se enfriaron, y forman bandas simétricas respecto a la dorsal. Fue la prueba que resucitó la deriva continental.',
      'Manual: apartado 1.2.2<br>Fig. 7.3<br>Datos: Seton y otros (2020), ETOPO1'));
    el.append(H.fix('la expansión oceánica', [
      'La teoría no la desarrolló «el norteamericano Hoss», sino <b>Harry Hess</b> (1962). Le siguieron Vine y Matthews (1963), Wilson (1965), McKenzie y Parker (1967), Morgan (1968) y Le Pichon (1968).',
      'No todas las dorsales tienen «dos alineaciones montañosas paralelas que enmarcan un valle axial»: ese valle (rift) solo aparece en las dorsales lentas, como la Atlántica. Las rápidas, como la del Pacífico oriental, tienen en el eje un abombamiento suave, sin valle.',
      'El fondo no se aleja «entre 5 y 15 cm al año»: la separación total entre las dos placas va de menos de 2 cm/año en las dorsales ultralentas (Gakkel, en el Ártico, o la del suroeste del Índico) a unos 15 cm/año en el Pacífico oriental. La Atlántica se abre a 2-4 cm/año: cada lado se aleja la mitad.',
    ]));

    /* ---------- escala de polaridad (últimos 6 Ma; épocas Brunhes, Matuyama, Gauss y Gilbert) ---------- */
    const NORM = [[0, 0.773], [0.990, 1.070], [1.775, 1.934], [2.595, 3.032], [3.116, 3.207], [3.330, 3.596], [4.187, 4.300], [4.493, 4.631], [4.799, 4.896], [4.997, 5.235]];
    const EPOCH = [['Brunhes', 0, 0.773, 1], ['Matuyama', 0.773, 2.595, -1], ['Gauss', 2.595, 3.596, 1], ['Gilbert', 3.596, 6.0, -1]];
    const pol = (t) => (NORM.some(([a, b]) => t >= a && t < b) ? 1 : -1);
    const st = { v: 2.5, T: 5.5, ex: false };
    const card = H.h('div', { class: 'card' });
    const cvS = H.h('canvas');
    const vs = H.slider('Velocidad de expansión de cada lado', 0.5, 8, 0.1, st.v, (v) => H.f(v, 1) + ' cm/año (' + H.f(v * 2, 1) + ' en total)', (v) => { st.v = v; sim.redraw(); });
    const ts = H.slider('Tiempo transcurrido', 0, 5.5, 0.05, st.T, (v) => (v >= 5.5 ? 'desde hace 5,5 Ma hasta hoy' : 'hasta hace ' + H.f(5.5 - v, 2) + ' Ma'), (v) => { st.T = v; sim.redraw(); });
    const play = H.h('button', { class: 'btn acc sm', type: 'button', style: { flex: 'none' } }, '▶ Ver cómo se forma');
    let an = null; play.onclick = () => { if (an) return; st.T = 0; let last = 0; const step = (t) => { if (t - last > 40) { last = t; st.T = Math.min(5.5, st.T + 0.04); ts.set(st.T); sim.redraw(); } if (st.T < 5.5 && card.isConnected) an = requestAnimationFrame(step); else an = null; }; an = requestAnimationFrame(step); };
    const presets = H.h('div', { class: 'row', style: { gap: '6px', justifyContent: 'flex-start' } });
    for (const [l, v] of [['Dorsal de Reykjanes (Atlántico Norte)', 1.0], ['Dorsal Mesoatlántica Sur', 1.7], ['Pacífico oriental (≈ 15° S)', 7.5]]) { const b = H.h('button', { class: 'btn ghost sm', type: 'button', style: { flex: 'none' } }, l); b.onclick = () => { st.v = v; vs.set(v); sim.redraw(); }; presets.append(b); }
    card.append(H.h('h3', {}, 'Simulador de bandas magnéticas'),
      H.h('p', { class: 'sub' }, 'En la dorsal, el magma que se enfría registra el campo magnético de cada momento. El campo se invierte cada cierto tiempo (escala de polaridad real de los últimos 5,5 Ma). Como el fondo se aleja a ambos lados, las bandas salen simétricas, y su anchura depende de la velocidad.'),
      vs, ts, H.h('div', { class: 'row', style: { justifyContent: 'space-between', gap: '8px', margin: '0 0 8px' } }, presets, play), H.h('div', { class: 'viz framed' }, cvS),
      H.html('<div class="legend"><span><i style="background:#1c2836;height:10px"></i>Polaridad normal (como hoy)</span><span><i style="background:#fff;border:1px solid #999;height:10px"></i>Polaridad invertida</span><span><i style="background:#b4531d"></i>Anomalía magnética medida por un barco</span></div>'));
    el.append(card);
    const sim = H.autoCanvas(cvS, (w) => Math.max(240, Math.min(360, w * 0.42)), (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, halfKm = Math.max(60, Math.ceil(st.v * 10 * 5.5 / 20) * 20 + 10), px = (w / 2 - 14) / halfKm; // km a cada lado
      const top = 22, bH = h * 0.5, yP = top + bH + 18, pH = h - yP - 24;
      const age = (d) => d / (st.v * 10); // Ma; v en cm/año → km/Ma = v·10
      const t0 = 5.5 - st.T; // edad mínima de la corteza que ya se ha formado antes del «ahora» simulado
      // corteza formada: edades de t0 (eje) a 5,5 Ma (bordes)
      for (let i = 0; i < w; i++) {
        const d = Math.abs(i - cx) / px; const a = t0 + age(d);
        if (a > 5.5) { ctx.fillStyle = '#e9e2d2'; ctx.fillRect(i, top, 1, bH); continue; }
        ctx.fillStyle = pol(a) > 0 ? '#1c2836' : '#ffffff'; ctx.fillRect(i, top, 1, bH);
      }
      ctx.strokeStyle = '#c2402e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, top - 4); ctx.lineTo(cx, top + bH + 4); ctx.stroke();
      ctx.fillStyle = '#c2402e'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText('eje de la dorsal', cx, 14);
      // perfil de la anomalía: polaridad suavizada con un núcleo gaussiano (≈ 4 km)
      const N = 400, xs = [], ys = [];
      for (let k = 0; k <= N; k++) { const x = -halfKm + 2 * halfKm * k / N; let s = 0, ws = 0; for (let j = -12; j <= 12; j++) { const xx = x + j * 0.8, a = t0 + age(Math.abs(xx)); const g = Math.exp(-((j * 0.8) ** 2) / 32); s += (a > 5.5 ? 0 : pol(a)) * g; ws += g; } xs.push(x); ys.push(s / ws); }
      ctx.strokeStyle = 'rgba(28,40,54,.25)'; ctx.beginPath(); ctx.moveTo(0, yP + pH / 2); ctx.lineTo(w, yP + pH / 2); ctx.stroke();
      ctx.strokeStyle = '#b4531d'; ctx.lineWidth = 1.8; ctx.beginPath(); xs.forEach((x, k) => { const X = cx + x * px, Y = yP + pH / 2 - ys[k] * pH / 2 * 0.9; k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke();
      // escala de distancias
      ctx.fillStyle = '#5a6878'; ctx.font = '10px system-ui'; ctx.textAlign = 'center';
      const stp = halfKm > 300 ? 100 : halfKm > 120 ? 50 : 20;
      for (let d = -Math.floor(halfKm / stp) * stp; d <= halfKm; d += stp) { const X = cx + d * px; ctx.fillRect(X, top + bH, 1, 5); ctx.fillText(H.f(Math.abs(d)) + ' km', X, top + bH + 15); }
      // épocas en el lado derecho
      ctx.textAlign = 'left'; ctx.font = '10.5px system-ui';
      for (const [n, a, b] of EPOCH) { const d0 = (a - t0) * st.v * 10, d1 = (Math.min(b, 5.5) - t0) * st.v * 10; if (d1 <= 0) continue; const X0 = cx + Math.max(0, d0) * px, X1 = cx + d1 * px; if (X1 - X0 > 40) { ctx.fillStyle = '#b4531d'; ctx.fillText(n, X0 + 3, top + bH - 5); } }
      ctx.fillStyle = '#5a6878'; ctx.textAlign = 'left'; ctx.fillText('Anomalía magnética', 6, yP + 2);
    });

    /* ---------- edad del fondo oceánico ---------- */
    const E = T7.D.EDAD;
    const c2 = H.h('div', { class: 'card' });
    c2.append(H.h('h3', {}, 'La edad del fondo oceánico'));
    el.append(c2);
    const ageRamp = T7.ramp([[0, [176, 30, 40]], [10, [228, 84, 50]], [25, [246, 160, 70]], [45, [248, 220, 110]], [70, [170, 214, 120]], [100, [80, 170, 160]], [130, [60, 120, 190]], [160, [80, 70, 160]], [200, [70, 30, 110]]]);
    if (!E) c2.append(H.info('Pendiente: la rejilla de edades de Seton y otros (2020).'));
    else {
      const g = T7.grid(E.a, E.g), gd = E.d ? T7.grid(E.d, E.g) : null;
      const cvA = H.h('canvas'), cvP = H.h('canvas');
      const PR = E.prof; // perfiles precalculados: {n, lat/lon de los extremos, dist, edad, prof}
      let pi = 0;
      const pseg = H.seg(PR.map((p, i) => [i, p.n]), 0, (v) => { pi = v; mapA.redraw(); drawP(); });
      const aro = H.h('div', { class: 'readouts' }); const a1 = H.ro('Edad del fondo', 'hl'), a2 = H.ro('Profundidad'), a3 = H.ro('Período'); aro.append(a1, a2, a3);
      c2.append(H.h('p', { class: 'sub' }, `Edad de la corteza oceánica según las anomalías magnéticas (Seton y otros, 2020). El fondo más joven está en las dorsales; el más antiguo, junto a las fosas o en los márgenes de los continentes. Casi nada supera los ${H.f(E.p99, 0)} Ma: el fondo oceánico se recicla en las zonas de subducción, mientras que hay rocas continentales de más de 4000 Ma.`),
        H.h('div', { class: 'viz framed' }, cvA), T7.legendBar(ageRamp, 0, 200, [0, 25, 50, 75, 100, 125, 150, 175, 200], 'Edad de la corteza oceánica (millones de años)'), aro,
        H.h('h4', { style: { marginTop: '14px' } }, 'Perfiles a través de las dorsales'), pseg, H.h('div', { class: 'viz', style: { marginTop: '6px' } }, cvP), H.h('p', { class: 'small', id: 'f-rate' }));
      const mapA = T7.map(cvA, { bbox: [-180, 180, -78, 85], grid: 30, rasterW: 720,
        color: (lat, lon) => { if (H.land(lat, lon) > 0.5) return T7.LAND; const a = g.nearest(lat, lon); return a === a ? ageRamp(a) : [222, 222, 214]; },
        after: (ctx, P) => { const p = PR[pi]; ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 2.5; ctx.setLineDash([]); ctx.beginPath(); T7.path(ctx, P, p.pts); ctx.stroke(); } });
      T7.hover(cvA, mapA, (lat, lon) => { const a = g.nearest(lat, lon); if (!(a === a)) return null; const d = gd ? gd.nearest(lat, lon) : NaN;
        a1.v.innerHTML = `${H.f(a, 1)} <small>Ma</small>`; a2.v.innerHTML = d === d ? `${H.f(-d)} <small>m</small>` : '—'; a3.v.textContent = T7.period(a)[0]; return `${H.f(a, 0)} Ma${d === d ? ' · ' + H.f(-d) + ' m' : ''}`; });
      const chP = H.chart(cvP, 0.36);
      const drawP = () => {
        const p = PR[pi]; const xs = p.dist, ag = p.age;
        const pts = xs.map((x, i) => [x, ag[i]]);
        const xMin = xs[0], xMax = xs[xs.length - 1];
        chP.draw({ xMin, xMax, yMin: 0, yMax: Math.max(20, Math.ceil(Math.max(...ag.filter((v) => v === v)) / 20) * 20), pad: { l: 46 }, xLabel: 'Distancia al eje de la dorsal (km)', yLabel: 'Edad (Ma)',
          xTicks: Array.from({ length: 9 }, (_, i) => xMin + (xMax - xMin) * i / 8).map((v) => ({ v, label: H.f(Math.round(v / 100) * 100) })), yTicks: [0, 20, 40, 60, 80, 100, 120, 140, 160, 180].map((v) => ({ v })),
          vlines: [{ x: 0, color: '#c2402e', label: 'dorsal', dash: [] }], series: [{ pts, color: '#1f4e8b' }] });
        H.$('#f-rate', c2).innerHTML = `Pendiente de la gráfica: el fondo se aleja de la dorsal a unos <b>${H.f(p.vL, 1)} cm/año</b> hacia un lado y <b>${H.f(p.vR, 1)} cm/año</b> hacia el otro (ajuste de los primeros 10 Ma desde el eje). ${p.note || ''}`;
      };
      drawP();

      /* ---------- profundidad frente a edad ---------- */
      if (E.dva) {
        const c3 = H.h('div', { class: 'card' });
        const cvD = H.h('canvas'); const chD = H.chart(cvD, 0.45);
        let aSel = 30;
        const asl = H.slider('Edad de la litosfera oceánica', 0, 180, 1, aSel, (v) => H.f(v) + ' Ma', (v) => { aSel = v; drawD(); });
        const dro = H.h('div', { class: 'readouts' }); const d1 = H.ro('Profundidad mediana', 'hl'), d2 = H.ro('Espesor de la litosfera ≈'); dro.append(d1, d2);
        c3.append(H.h('h3', {}, 'Por qué las dorsales son montañas: el fondo se hunde al envejecer'),
          H.h('p', { class: 'sub' }, 'Profundidad mediana del fondo oceánico según su edad (cada punto reúne miles de celdas). La litosfera recién formada está caliente y dilatada; al alejarse de la dorsal se enfría, se contrae, se hace más densa y más gruesa, y se hunde: primero deprisa y luego cada vez más despacio, en proporción a la raíz cuadrada de la edad.'),
          asl, H.h('div', { class: 'viz' }, cvD), dro);
        el.append(c3);
        const drawD = () => {
          const D2 = E.dva; const k = D2.findIndex((r) => r[0] >= aSel); const r = D2[Math.max(0, k)];
          chD.draw({ xMin: 0, xMax: 180, yMin: -6500, yMax: -2000, pad: { l: 56 }, xLabel: 'Edad del fondo (Ma)', yLabel: 'Profundidad (m)',
            xTicks: [0, 20, 40, 60, 80, 100, 120, 140, 160, 180].map((v) => ({ v })), yTicks: [-6000, -5000, -4000, -3000, -2000].map((v) => ({ v, label: H.f(v) })),
            vlines: [{ x: aSel, color: '#1c2836', dash: [] }],
            series: [{ pts: D2.map((q) => [q[0], -q[3]]), color: 'rgba(31,78,139,.35)', width: 1 }, { pts: D2.map((q) => [q[0], -q[1]]), color: 'rgba(31,78,139,.35)', width: 1 },
              { pts: D2.map((q) => [q[0], -q[2]]), color: '#1f4e8b', width: 2.5 },
              { pts: Array.from({ length: 71 }, (_, i) => [i, -(2500 + 350 * Math.sqrt(i))]), color: '#b4531d', dash: [5, 4], width: 2 }],
            after: (ctx, X, Y) => { ctx.fillStyle = '#b4531d'; ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillText('2500 + 350 √edad (Parsons y Sclater, 1977)', X(14), Y(-5200)); } });
          d1.v.innerHTML = r ? `${H.f(r[2])} <small>m</small>` : '—';
          d2.v.innerHTML = `${H.f(Math.min(110, 11 * Math.sqrt(Math.max(aSel, 0.1))), 0)} <small>km</small>`;
        };
        drawD();
        c3.append(H.h('p', { class: 'small' }, 'Las líneas finas encierran la mitad central de las celdas (profundidad de ETOPO1 cada 5\'). A partir de unos 80-100 Ma la curva deja de bajar e incluso sube: la litosfera ya no se enfría mucho más, y el fondo más antiguo, en el Pacífico occidental, está salpicado de mesetas y montes submarinos volcánicos. El espesor de la litosfera se estima como 11 × √edad (km), hasta unos 100 km en el fondo más antiguo, donde deja de crecer.'));
      }
    }

    el.append(H.selfCheck([
      { q: '¿Qué demostraron las bandas magnéticas del fondo oceánico?', opts: ['Que el fondo nace en las dorsales y se aleja a ambos lados', 'Que el campo magnético terrestre no ha cambiado nunca', 'Que los continentes flotan sobre un manto líquido', 'Que las fosas oceánicas son las zonas más jóvenes'], a: 0, ex: ' Las bandas de polaridad normal e invertida son simétricas respecto a la dorsal: cada franja nació en el eje y se ha alejado (Vine y Matthews, 1963).' },
      { q: 'Si las bandas magnéticas son más anchas en un océano que en otro, ¿qué significa?', opts: ['Que allí la dorsal se abre más deprisa', 'Que allí el campo magnético era más intenso', 'Que el fondo de ese océano es más antiguo', 'Que allí hay más sedimentos sobre la corteza'], a: 0, ex: ' Cada inversión dura lo mismo en todo el planeta: si en ese tiempo se forma más fondo, la banda es más ancha.' },
      { q: '¿Por qué casi no hay fondo oceánico de más de 200 Ma?', opts: ['Porque se destruye en las zonas de subducción', 'Porque se erosiona hasta desaparecer', 'Porque los océanos se formaron hace solo 200 Ma', 'Porque se transforma en corteza continental en las dorsales'], a: 0, ex: ' La litosfera oceánica vieja, fría y densa se hunde en el manto. Los océanos existen desde hace más de 4000 Ma, pero su fondo se renueva.' },
      { q: '¿Por qué las dorsales están más altas que las llanuras abisales?', opts: ['Porque la litosfera joven está caliente y dilatada, y pesa menos', 'Porque en ellas se acumulan más sedimentos', 'Porque son cordilleras plegadas por la colisión de dos placas', 'Porque las empuja hacia arriba el agua del océano'], a: 0, ex: ' Al enfriarse con la edad, la litosfera se contrae y se hunde: unos 2500 m en el eje y más de 5000 m en el fondo de 100 Ma.' },
      { q: '¿Tienen todas las dorsales un valle central (rift)?', opts: ['No: solo las lentas, como la Atlántica', 'Sí: el valle es lo que define una dorsal', 'No: solo las rápidas, como la del Pacífico oriental', 'Sí, salvo donde emergen, como en Islandia'], a: 0, ex: ' En las dorsales rápidas, el magma abundante forma un abombamiento en el eje en lugar de un valle.' },
    ]));
  },
});
