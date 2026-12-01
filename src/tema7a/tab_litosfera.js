/* ===================== LITOSFERA, CORTEZA E ISOSTASIA ===================== */
H.tab({
  id: 'litosfera', nav: 'Litosfera e isostasia', title: 'Corteza, litosfera e isostasia',
  init(el) {
    el.append(H.intro('Estructura interna · 1.1.1 y 1.1.3', 'Corteza y litosfera no son lo mismo: dos cortezas que flotan',
      'La corteza se define por su composición; la litosfera, por su comportamiento rígido. Aquí ves por qué la Tierra tiene dos niveles de relieve (continentes y fondos oceánicos), cuánto mide la corteza en cada lugar y por qué las montañas tienen raíces.',
      'Manual: apartados 1.1.1 y 1.1.3<br>Autoevaluación, pregunta 3<br>Datos: CRUST1.0'));
    const C = T7.D.CORTEZA;
    if (!C) { el.append(H.info('Faltan los datos de la corteza (corteza.json).')); return; }
    el.append(H.fix('corteza y litosfera', [
      'La corteza continental no mide «de 20 a 50 km, e incluso hasta 60»: su espesor más frecuente ronda los 38 km, y bajo el Tíbet y los Andes supera los 70 km.',
      'La astenosfera no está «prácticamente en estado de fusión»: es <b>sólida</b>. Como está cerca de su temperatura de fusión (unos 1300 °C), se deforma y fluye muy despacio. Como mucho tiene un 1-5 % de fundido entre los granos.',
      'La división de la corteza en una capa «granítica» (SIAL) y otra «basáltica» (SIMA) es antigua: la parte baja de la corteza continental no es basalto, sino rocas metamórficas ricas en minerales oscuros.',
    ]));

    /* ---------- corteza frente a litosfera ---------- */
    const c1 = H.h('div', { class: 'card' });
    const cv1 = H.h('canvas');
    c1.append(H.h('h3', {}, '¿Es lo mismo corteza que litosfera?'), H.h('p', { class: 'sub' }, 'No. La corteza acaba en el Moho, donde cambia la composición. La litosfera incluye la corteza y la parte alta del manto, que es igual de rígida. Por debajo, la astenosfera tiene la misma composición que ese manto, pero está más caliente y fluye.'),
      H.h('div', { class: 'viz framed' }, cv1));
    el.append(c1);
    H.autoCanvas(cv1, (w) => Math.min(340, Math.max(300, w * 0.36)), (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const small = w < 520, fs = small ? 10 : 11.5, top = 30, bot = 34, Z = 260, Y = (z) => top + z / Z * (h - top - bot);
      const L0 = small ? 34 : 60, gap = small ? 14 : Math.max(30, w * 0.08), cw = (w - L0 - gap - 8) / 2;
      const fit = (t, maxw) => { ctx.font = `${fs}px system-ui`; return ctx.measureText(t).width < maxw; };
      const col = (x0, s) => {
        const x1 = x0 + cw;
        if (s.water) { ctx.fillStyle = '#cfe3ef'; ctx.fillRect(x0, Y(-s.water), cw, Y(0) - Y(-s.water)); }
        for (const [z0, z1, c, lab] of [[s.top, s.moho, s.crust, 'Corteza'], [s.moho, s.lab, '#8a6d4c', 'Manto litosférico'], [s.lab, Z, '#d58552', 'Astenosfera']]) {
          ctx.fillStyle = c; ctx.fillRect(x0, Y(z0), cw, Y(z1) - Y(z0));
          if (Y(z1) - Y(z0) > 16 && fit(lab, cw - 8)) { ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lab, x0 + cw / 2, (Y(z0) + Y(z1)) / 2); }
        }
        ctx.setLineDash([5, 4]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2;
        for (const z of [s.moho, s.lab]) { ctx.beginPath(); ctx.moveTo(x0, Y(z)); ctx.lineTo(x1, Y(z)); ctx.stroke(); }
        ctx.setLineDash([]);
        // corchete de la litosfera a la derecha de la columna
        ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x1 - 5, Y(s.top)); ctx.lineTo(x1 - 1, Y(s.top)); ctx.lineTo(x1 - 1, Y(s.lab)); ctx.lineTo(x1 - 5, Y(s.lab)); ctx.stroke();
        ctx.fillStyle = '#1c2836'; ctx.font = `bold ${fs + 0.5}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s.n, x0 + cw / 2, 18);
        ctx.font = `${fs}px system-ui`; ctx.fillText(`corteza ${s.moho} km · litosfera ${s.lab} km`, x0 + cw / 2, h - 18);
        ctx.fillStyle = '#5a6878'; ctx.fillText(small ? 'base: ≈ 1300 °C' : 'base de la litosfera: ≈ 1300 °C', x0 + cw / 2, h - 5);
      };
      col(L0, { n: 'Océano antiguo', top: 0, water: 4.5, moho: 7, lab: 95, crust: '#4b5a6a' });
      col(L0 + cw + gap, { n: 'Escudo continental', top: -0.8, moho: 38, lab: 170, crust: '#9c7b55' });
      ctx.fillStyle = '#5a6878'; ctx.font = '10px system-ui'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      for (const z of [0, 50, 100, 150, 200, 250]) ctx.fillText(z + (small ? '' : ' km'), L0 - 5, Y(z));
      if (small) { ctx.save(); ctx.translate(9, (Y(0) + Y(250)) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText('km', 0, 0); ctx.restore(); }
    });

    /* ---------- curva hipsométrica ---------- */
    const c2 = H.h('div', { class: 'card' });
    const cvH = H.h('canvas'), cvB = H.h('canvas');
    const hyp = (T7.D.RELIEVE7 && T7.D.RELIEVE7.hyp) || C.hyp; const NB = hyp.f.length; const elev = (i) => hyp.e0 + (i + 0.5) * hyp.de;
    const above = []; { let s = 0; for (let i = NB - 1; i >= 0; i--) { s += hyp.f[i]; above[i] = s; } }
    let eSel = 0;
    const hsl = H.slider('Altitud o profundidad', -10000, 8000, 100, 0, (v) => (v < 0 ? H.f(-v) + ' m de profundidad' : H.f(v) + ' m de altitud'), (v) => { eSel = v; drawH(); });
    const hro = H.h('div', { class: 'readouts' }); const r1 = H.ro('Superficie terrestre por encima', 'hl'), r2 = H.ro('Por debajo'); hro.append(r1, r2);
    c2.append(H.h('h3', {}, 'Dos niveles de relieve: la curva hipsométrica'),
      H.h('p', { class: 'sub' }, 'Cuánta superficie de la Tierra hay a cada altitud. Si el relieve fuera fruto del azar, habría un solo máximo; hay dos, porque hay dos tipos de corteza: la continental, gruesa y ligera, flota más alta que la oceánica, delgada y densa.'),
      H.h('div', { class: 'grid2' }, H.h('div', { class: 'viz' }, cvH), H.h('div', {}, H.h('div', { class: 'viz' }, cvB), hsl, hro)),
      H.h('p', { class: 'small' }, `Calculada con ${hyp.src}. Las cumbres y las fosas más extremas no aparecen porque cada celda es una media.`));
    el.append(c2);
    const ch = H.chart(cvH, 0.62), cb = H.chart(cvB, 0.62);
    const drawH = () => {
      const pts = []; for (let i = NB - 1; i >= 0; i--) pts.push([above[i] * 100, elev(i) / 1000]);
      const k = Math.round((eSel - hyp.e0) / hyp.de); const pa = k <= 0 ? 1 : k >= NB ? 0 : above[k];
      ch.draw({ xMin: 0, xMax: 100, yMin: -11, yMax: 9, pad: { l: 44 }, xLabel: '% de la superficie terrestre por encima', yLabel: 'Altitud (km)',
        xTicks: [0, 20, 29, 40, 60, 80, 100].map((v) => ({ v, label: v + '%' })), yTicks: [-10, -8, -6, -4, -2, 0, 2, 4, 6, 8].map((v) => ({ v })),
        hlines: [{ y: 0, color: '#1f6f8b', label: 'nivel del mar', dash: [] }],
        series: [{ pts, color: '#8a6512', fill: 'rgba(196,160,100,.25)' }], markers: [{ x: pa * 100, y: eSel / 1000, color: '#b4531d', label: H.f(pa * 100, 1) + ' %' }] });
      const bars = []; const step = 5; // agrupa de 500 en 500 m
      for (let i = 0; i < NB; i += step) { let s = 0; for (let j = i; j < Math.min(NB, i + step); j++) s += hyp.f[j]; bars.push([elev(i) - hyp.de / 2, s * 100]); }
      cb.draw({ xMin: -11000, xMax: 9000, yMin: 0, yMax: Math.ceil(Math.max(...bars.map((b) => b[1])) + 1), pad: { l: 40 }, xLabel: 'Altitud (m)', yLabel: '% de la superficie',
        xTicks: [-10000, -6000, -4000, -2000, 0, 2000, 4000, 8000].map((v) => ({ v, label: H.f(v / 1000) + ' km' })), yTicks: [0, 5, 10, 15, 20].map((v) => ({ v })),
        vlines: [{ x: eSel, color: '#b4531d', dash: [] }], series: [],
        after: (ctx, X, Y) => { for (const [e, v] of bars) { ctx.fillStyle = e < 0 ? '#5c8fb8' : '#b99a5e'; ctx.fillRect(X(e) + 0.5, Y(v), X(e + 500) - X(e) - 1, Y(0) - Y(v)); } } });
      r1.v.innerHTML = `${H.f(pa * 100, 1)} <small>%</small>`; r2.v.innerHTML = `${H.f((1 - pa) * 100, 1)} <small>%</small>`;
    };
    drawH();

    /* ---------- mapa del espesor de la corteza ---------- */
    const c3 = H.h('div', { class: 'card' });
    const cvM = H.h('canvas'); const gT = T7.grid(C.th, C.g), gM = T7.grid(C.mo, C.g), gE = T7.grid(C.el, C.g);
    const ramp = T7.ramp([[0, [32, 58, 120]], [8, [78, 128, 184]], [15, [150, 196, 210]], [25, [236, 232, 190]], [35, [236, 196, 120]], [45, [214, 136, 74]], [55, [176, 70, 48]], [70, [110, 24, 40]], [80, [70, 10, 40]]]);
    const mro = H.h('div', { class: 'readouts' }); const m1 = H.ro('Espesor de la corteza', 'hl'), m2 = H.ro('Profundidad del Moho'), m3 = H.ro('Altitud media de la celda'); mro.append(m1, m2, m3);
    c3.append(H.h('h3', {}, 'Cuánto mide la corteza en cada lugar'), H.h('p', { class: 'sub' }, 'Espesor de la corteza (con los sedimentos) en el modelo CRUST1.0, en celdas de 1°. Pasa el puntero por el mapa. Las raíces más gruesas están bajo las cordilleras jóvenes; la corteza más fina, en las dorsales.'),
      H.h('div', { class: 'viz framed' }, cvM), T7.legendBar(ramp, 0, 80, [0, 10, 20, 30, 40, 50, 60, 70, 80], 'Espesor de la corteza (km)'), mro);
    el.append(c3);
    const map = T7.map(cvM, { bbox: [-180, 180, -80, 85], coast: true, grid: 30, rasterW: 720, color: (lat, lon) => ramp(gT.nearest(lat, lon)),
      after: (ctx, P) => { const p = H.place; T7.marker(ctx, P.X(p.lon), P.Y(p.lat), p.name || 'Tu punto'); } });
    const showCell = (lat, lon) => {
      const t = gT.nearest(lat, lon), m = gM.nearest(lat, lon), e = gE.nearest(lat, lon);
      m1.v.innerHTML = `${T7.n(t, 1)} <small>km</small>`; m2.v.innerHTML = `${T7.n(m, 1)} <small>km</small>`; m3.v.innerHTML = `${T7.n(e * 1000, 0)} <small>m</small>`;
      return `${T7.ll(lat, lon, 0)} · corteza ${T7.n(t, 0)} km · Moho a ${T7.n(m, 0)} km`;
    };
    T7.hover(cvM, map, (lat, lon) => showCell(lat, lon));
    const myCell = () => { showCell(H.place.lat, H.place.lon); map.redraw(); };
    myCell(); H.onPlace(myCell);

    /* ---------- isostasia ---------- */
    const c4 = H.h('div', { class: 'card' });
    const cvI = H.h('canvas'), cvS = H.h('canvas');
    const RC = 2.8, RM = 3.3, RI = 0.92, T0 = 33;
    const st = { h: 3, ero: 0, ice: 0, mode: 'mont', melted: false };
    const ihs = H.slider('Altitud de la cordillera', 0, 6, 0.1, st.h, (v) => H.f(v, 1) + ' km', (v) => { st.h = v; st.ero = 0; drawI(); });
    const ice = H.slider('Espesor del casquete de hielo', 0, 3, 0.1, 0, (v) => H.f(v, 1) + ' km', (v) => { st.ice = v; drawI(); });
    const bEro = H.h('button', { class: 'btn sm', type: 'button' }, 'Erosionar 1 km de roca'); bEro.onclick = () => { if (st.h - (st.ero + 1) * (RM - RC) / RM < 0.05) return; st.ero++; drawI(); };
    const bRes = H.h('button', { class: 'btn ghost sm', type: 'button' }, 'Volver a empezar'); bRes.onclick = () => { st.ero = 0; drawI(); };
    const iro = H.h('div', { class: 'readouts' }); const i1 = H.ro('Raíz bajo la cordillera', 'hl'), i2 = H.ro('Espesor total de la corteza'), i3 = H.ro('Erosión acumulada'), i4 = H.ro('Altitud actual'); iro.append(i1, i2, i3, i4);
    const mseg = H.seg([['mont', 'Una cordillera que se erosiona'], ['ice', 'Un casquete de hielo']], 'mont', (v) => { st.mode = v; ctlM.style.display = v === 'mont' ? '' : 'none'; ctlI.style.display = v === 'ice' ? '' : 'none'; drawI(); });
    const ctlM = H.h('div', {}, ihs, H.h('div', { class: 'row', style: { justifyContent: 'flex-start' } }, bEro, bRes));
    const ctlI = H.h('div', { style: { display: 'none' } }, ice, H.h('p', { class: 'small' }, 'Al fundirse el hielo, la corteza recupera poco a poco su altura: en el golfo de Botnia (Escandinavia) aún se eleva cerca de 1 cm al año desde que desapareció el casquete de la última glaciación.'));
    c4.append(H.h('h3', {}, 'La isostasia: la corteza flota en el manto'),
      H.h('p', { class: 'sub' }, 'Como un iceberg, una cordillera solo puede sostenerse con una raíz de corteza ligera que se hunde en el manto, más denso. Con densidades de 2,8 (corteza) y 3,3 g/cm³ (manto), por cada kilómetro de altitud hacen falta unos 5,6 km de raíz (modelo de Airy).'),
      H.h('div', { class: 'grid2' }, H.h('div', { class: 'viz framed' }, cvI), H.h('div', {}, H.h('div', { style: { marginBottom: '10px' } }, mseg), ctlM, ctlI, iro, H.h('p', { class: 'small', id: 'iso-msg' }))));
    el.append(c4);
    const isoV = H.autoCanvas(cvI, (w) => Math.min(380, w * 0.85), (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const zTop = -8, zBot = 80, Y = (z) => 10 + (z - zTop) / (zBot - zTop) * (h - 20); // z en km, positivo hacia abajo
      ctx.fillStyle = '#e9f2f7'; ctx.fillRect(0, 0, w, Y(0));
      ctx.fillStyle = '#d58552'; ctx.fillRect(0, Y(0), w, h - Y(0));
      ctx.fillStyle = '#fff'; ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillText('Manto (3,3 g/cm³)', 8, h - 12);
      const x0 = w * 0.08, x1 = w * 0.36, x2 = w * 0.64, x3 = w * 0.92;
      let elevC, root, thick, iceH = 0;
      if (st.mode === 'mont') { thick = T0 + st.h * RM / (RM - RC) - st.ero; elevC = (thick - T0) * (RM - RC) / RM; root = thick - T0 - elevC; }
      else { iceH = st.ice; const dep = iceH * RI / RM; thick = T0; elevC = -dep; root = dep; }
      const draw = (xa, xb, el2, base, col, lab) => { ctx.fillStyle = col; ctx.fillRect(xa, Y(-el2), xb - xa, Y(base) - Y(-el2)); ctx.strokeStyle = 'rgba(28,40,54,.4)'; ctx.strokeRect(xa, Y(-el2), xb - xa, Y(base) - Y(-el2)); if (lab) { ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(lab, (xa + xb) / 2, Y(base) - 10); } };
      draw(x0, x1, 0, T0, '#9c7b55', 'llanura'); draw(x2, x3, 0, T0, '#9c7b55', 'llanura');
      draw(x1, x2, elevC, T0 + root, '#b08a5e', st.mode === 'mont' ? 'raíz' : '');
      if (iceH > 0) { ctx.fillStyle = 'rgba(230,244,252,.95)'; ctx.fillRect(x1, Y(-elevC - iceH), x2 - x1, Y(-elevC) - Y(-elevC - iceH)); ctx.strokeStyle = '#7fb2c6'; ctx.strokeRect(x1, Y(-elevC - iceH), x2 - x1, Y(-elevC) - Y(-elevC - iceH)); ctx.fillStyle = '#1f6f8b'; ctx.textAlign = 'center'; ctx.fillText('hielo', (x1 + x2) / 2, Y(-elevC - iceH / 2) + 4); }
      if (st.ero > 0) { const orig = st.h; ctx.setLineDash([4, 3]); ctx.strokeStyle = '#b4531d'; ctx.strokeRect(x1, Y(-orig), x2 - x1, Y(T0 + st.h * RC / (RM - RC)) - Y(-orig)); ctx.setLineDash([]); }
      ctx.strokeStyle = '#1f6f8b'; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(0, Y(0)); ctx.lineTo(w, Y(0)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#1f6f8b'; ctx.textAlign = 'right'; ctx.fillText('nivel del mar', w - 6, Y(0) - 4);
      ctx.strokeStyle = '#1c2836'; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(0, Y(T0 + Math.max(root, 0) + 2)); ctx.lineTo(w, Y(T0 + Math.max(root, 0) + 2)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#1c2836'; ctx.textAlign = 'left'; ctx.fillText('nivel de compensación: igual presión en toda la línea', 8, Y(T0 + Math.max(root, 0) + 2) + 13);
      i1.v.innerHTML = `${H.f(root, 1)} <small>km</small>`; i2.v.innerHTML = `${H.f(thick + (st.mode === 'mont' ? 0 : 0), 1)} <small>km</small>`;
      i3.v.innerHTML = st.mode === 'mont' ? `${H.f(st.ero)} <small>km de roca</small>` : '—'; i4.v.innerHTML = `${H.fs(elevC * 1000, 0)} <small>m</small>`;
      const msg = H.$('#iso-msg', c4);
      if (msg) msg.innerHTML = st.mode === 'mont' ? (st.ero ? `Se han erosionado <b>${st.ero} km</b> de roca, pero la cordillera solo ha bajado <b>${H.f(st.ero * (RM - RC) / RM * 1000, 0)} m</b>: al quitar peso, la raíz sube y repone casi todo lo perdido (rebote isostático). Por eso hay rocas formadas a 20-30 km de profundidad que hoy afloran en las cumbres.` : 'Pulsa «Erosionar» para ver el rebote isostático.')
        : `${H.f(st.ice, 1)} km de hielo hunden la corteza unos <b>${H.f(st.ice * RI / RM * 1000, 0)} m</b>.`;
    });
    const drawI = () => isoV.redraw();
    drawI();

    /* ---------- comprobación con datos ---------- */
    const c5 = H.h('div', { class: 'card' });
    c5.append(H.h('h3', {}, '¿Se cumple con los datos reales?'), H.h('p', { class: 'sub' }, 'Cada punto es una celda continental de CRUST1.0 (sin la Antártida ni Groenlandia, cuyo hielo falsearía la altitud): su altitud media y la profundidad de su Moho. La línea es lo que predice el modelo de Airy. La nube sigue la tendencia, aunque no exactamente: la densidad de la corteza y del manto no es igual en todas partes.'),
      H.h('div', { class: 'viz' }, cvS));
    el.append(c5);
    const sc = H.chart(cvS, 0.5);
    const cells = []; { const oc = C.oc; for (let i = 0; i < gT.data.length; i++) { const la = 89.5 - Math.floor(i / 360), lo = -179.5 + (i % 360); const ice = la < -60 || (la > 59 && lo > -75 && lo < -10); if (oc[i] < 0.5 && gE.data[i] > -0.2 && !ice) cells.push([gE.data[i], gM.data[i], i]); } }
    const near0 = cells.filter((c) => Math.abs(c[0]) < 0.3).map((c) => c[1]).sort((a, b) => a - b); const M0 = near0[Math.floor(near0.length / 2)] || T0;
    const drawS = () => {
      const k = gT.cell(H.place.lat, H.place.lon);
      sc.draw({ xMin: -0.2, xMax: 6, yMin: 0, yMax: 80, pad: { l: 46 }, xLabel: 'Altitud media de la celda (km)', yLabel: 'Profundidad del Moho (km)',
        xTicks: [0, 1, 2, 3, 4, 5, 6].map((v) => ({ v })), yTicks: [0, 20, 40, 60, 80].map((v) => ({ v })),
        series: [{ pts: [[0, M0], [6, M0 + 6 * RC / (RM - RC)]], color: '#b4531d', width: 2 }],
        after: (ctx, X, Y) => {
          ctx.fillStyle = 'rgba(31,111,139,.28)'; for (const [e, m] of cells) ctx.fillRect(X(e) - 1, Y(m) - 1, 2.2, 2.2);
          ctx.fillStyle = '#b4531d'; ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillText('Airy: Moho = ' + H.f(M0, 0) + ' km + 5,6 × altitud', X(3.1), Y(M0 + 3.1 * 5.6) + 18);
          ctx.fillStyle = '#5a6878'; ctx.fillText('Tíbet', X(4.6), Y(72)); ctx.fillText('Andes', X(3.6), Y(66));
          if (k >= 0 && C.oc[k] < 0.5) { T7.marker(ctx, X(gE.data[k]), Y(gM.data[k]), H.place.name || 'tu punto'); }
        } });
    };
    drawS(); H.onPlace(drawS);

    el.append(H.selfCheck([
      { q: '¿Es lo mismo corteza que litosfera?', opts: ['No: la litosfera incluye la corteza y la parte alta del manto, rígida', 'Sí: son dos nombres de la capa que queda por encima del Moho', 'No: la litosfera es la parte de la corteza que forma los continentes', 'Sí, salvo en los océanos, donde la litosfera es solo agua y sedimento'], a: 0, ex: ' La corteza se define por su composición (acaba en el Moho); la litosfera, por su rigidez (acaba donde el manto se calienta a unos 1300 °C).' },
      { q: '¿Cómo está la astenosfera?', opts: ['Sólida, pero tan caliente que fluye muy despacio', 'Fundida casi por completo, como un mar de magma', 'Sólida y más rígida que la litosfera que tiene encima', 'Líquida en los océanos y sólida bajo los continentes'], a: 0, ex: ' Las ondas S la atraviesan, así que es sólida; se frenan algo porque está cerca de fundir y tiene, como mucho, un pequeño porcentaje de fundido.' },
      { q: '¿Por qué la curva hipsométrica tiene dos máximos?', opts: ['Porque hay dos tipos de corteza, de distinto espesor y densidad', 'Porque el nivel del mar ha subido después de las glaciaciones', 'Porque las montañas ocupan tanta superficie como las llanuras', 'Porque la erosión rebaja los continentes hasta el nivel del mar'], a: 0, ex: ' La continental, gruesa y ligera, flota a unos cientos de metros sobre el mar; la oceánica, fina y densa, queda a unos 4-5 km de profundidad.' },
      { q: 'Si una cordillera se erosiona 1 km, ¿cuánto baja su altitud?', opts: ['Unos 150 m: la raíz sube y compensa casi todo', 'Exactamente 1 km, lo mismo que se ha erosionado', 'Nada, porque la isostasia la mantiene siempre igual', 'Unos 5,6 km, porque la raíz se pierde al mismo tiempo'], a: 0, ex: ' Al quitar peso, la corteza flota más alta: solo se pierde la fracción (3,3 − 2,8)/3,3 ≈ 15 % de lo erosionado.' },
      { q: '¿Dónde es más gruesa la corteza?', opts: ['Bajo el Tíbet y los Andes, con más de 70 km', 'Bajo las dorsales, donde se forma la corteza nueva', 'Bajo las llanuras abisales, donde hay más sedimentos', 'Bajo los polos, por el peso del hielo acumulado'], a: 0, ex: ' Las cordilleras jóvenes tienen raíces gruesas. En las dorsales la corteza oceánica mide unos 6-7 km.' },
    ]));
  },
});
