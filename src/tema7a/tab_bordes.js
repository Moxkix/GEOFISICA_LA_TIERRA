/* ===================== BORDES DE PLACA EN SECCIÓN Y PUNTOS CALIENTES ===================== */
const T7B = (() => {
  const B = {};
  /* esquemas propios de cada tipo de borde (corte vertical, sin escala) */
  B.KIND = {
    dorsal: 'Borde divergente: dorsal oceánica', rift: 'Borde divergente: rift continental', suboc: 'Borde convergente: subducción bajo un continente',
    suboo: 'Borde convergente: subducción bajo otra placa oceánica', col: 'Borde convergente: colisión de dos continentes', trans: 'Borde transformante',
  };
  B.sketch = (ctx, w, h, kind) => {
    ctx.clearRect(0, 0, w, h);
    const sea = h * 0.3, C = { sea: '#cfe3ef', oc: '#4b5a6a', ct: '#b08a5e', lm: '#8a6d4c', as: '#e3a676', mag: '#d2452f', ink: '#1c2836' };
    ctx.fillStyle = '#eef4f8'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = C.as; ctx.fillRect(0, h * 0.62, w, h * 0.38);
    const lab = (t, x, y, col = '#fff', al = 'center') => { ctx.fillStyle = col; ctx.font = '11px system-ui'; ctx.textAlign = al; ctx.fillText(t, x, y); };
    const poly = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
    const arr = (x, y, dx) => T7.arrow(ctx, x, y, dx, 0, C.ink, 7, 2);
    if (kind === 'dorsal') {
      ctx.fillStyle = C.sea; ctx.fillRect(0, sea, w, h * 0.12);
      poly([[0, sea + h * 0.12], [w * 0.47, sea], [w * 0.5, sea + 6], [w * 0.53, sea], [w, sea + h * 0.12], [w, h * 0.62], [w * 0.5, h * 0.5], [0, h * 0.62]], C.lm);
      poly([[0, sea + h * 0.12], [w * 0.47, sea], [w * 0.5, sea + 6], [w * 0.53, sea], [w, sea + h * 0.12], [w, sea + h * 0.17], [w * 0.5, sea + 10], [0, sea + h * 0.17]], C.oc);
      poly([[w * 0.46, h], [w * 0.49, sea + 12], [w * 0.51, sea + 12], [w * 0.54, h]], C.mag);
      arr(w * 0.38, sea + h * 0.14, -w * 0.18); arr(w * 0.62, sea + h * 0.14, w * 0.18);
      lab('valle del rift (dorsales lentas)', w * 0.5, sea - 8, C.ink); lab('litosfera oceánica', w * 0.2, sea + h * 0.27); lab('el manto sube y funde en parte', w * 0.5, h * 0.88, C.ink); lab('cada vez más vieja, fría y gruesa →', w * 0.78, sea + h * 0.27);
    } else if (kind === 'rift') {
      poly([[0, sea - 10], [w * 0.38, sea - 22], [w * 0.44, sea + 18], [w * 0.56, sea + 18], [w * 0.62, sea - 22], [w, sea - 10], [w, h * 0.62], [0, h * 0.62]], C.ct);
      poly([[0, h * 0.5], [w * 0.35, h * 0.48], [w * 0.5, h * 0.4], [w * 0.65, h * 0.48], [w, h * 0.5], [w, h * 0.62], [0, h * 0.62]], C.lm);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2; for (const [a, b] of [[0.38, 0.44], [0.62, 0.56]]) { ctx.beginPath(); ctx.moveTo(w * a, sea - 22); ctx.lineTo(w * (b + (b - a) * 1.5), sea + h * 0.2); ctx.stroke(); }
      poly([[w * 0.47, h], [w * 0.49, sea + 30], [w * 0.51, sea + 30], [w * 0.53, h]], C.mag);
      arr(w * 0.3, sea + h * 0.12, -w * 0.16); arr(w * 0.7, sea + h * 0.12, w * 0.16);
      lab('fosa tectónica (graben)', w * 0.5, sea + 10, C.ink); lab('hombreras del rift', w * 0.2, sea - 18, C.ink); lab('corteza continental que se estira', w * 0.2, sea + h * 0.08); lab('volcanes y lagos alargados', w * 0.8, sea - 26, C.ink);
    } else if (kind === 'suboc' || kind === 'suboo') {
      const isC = kind === 'suboc';
      ctx.fillStyle = C.sea; ctx.fillRect(0, sea, w * 0.62, h * 0.12);
      poly([[0, sea + h * 0.12], [w * 0.5, sea + h * 0.13], [w * 0.95, h * 0.95], [w * 0.85, h], [w * 0.45, sea + h * 0.22], [0, sea + h * 0.2]], C.oc);
      if (isC) poly([[w * 0.5, sea + h * 0.13], [w * 0.62, sea], [w * 0.75, sea - 38], [w * 0.85, sea - 30], [w, sea - 26], [w, h * 0.6], [w * 0.62, sea + h * 0.2]], C.ct);
      else { ctx.fillStyle = C.sea; ctx.fillRect(w * 0.62, sea, w * 0.38, h * 0.12); poly([[w * 0.5, sea + h * 0.13], [w * 0.68, sea - 22], [w * 0.74, sea - 22], [w * 0.8, sea + h * 0.1], [w, sea + h * 0.12], [w, sea + h * 0.2], [w * 0.62, sea + h * 0.2]], C.oc); }
      poly([[w * 0.69, sea - (isC ? 34 : 18)], [w * 0.72, sea + h * 0.35], [w * 0.75, sea + h * 0.35], [w * 0.735, sea - (isC ? 40 : 24)]], C.mag);
      ctx.fillStyle = '#f2c14e'; for (const [x, y] of [[0.52, 0.47], [0.6, 0.55], [0.68, 0.64], [0.76, 0.74], [0.83, 0.83], [0.89, 0.9], [0.56, 0.5], [0.64, 0.6]]) { ctx.beginPath(); ctx.arc(w * x, h * y, 3.5, 0, 7); ctx.fill(); }
      arr(w * 0.15, sea + h * 0.26, w * 0.2);
      lab('fosa', w * 0.5, sea + h * 0.11 + 14, C.ink); lab(isC ? 'cordillera volcánica (Andes)' : 'arco de islas volcánicas', w * 0.73, sea - (isC ? 46 : 30), C.ink);
      lab('litosfera oceánica que se hunde', w * 0.22, sea + h * 0.2 - 4); lab('plano de Wadati-Benioff: terremotos', w * 0.66, h * 0.72, C.ink, 'right');
      lab('el agua liberada funde el manto', w * 0.86, h * 0.48, C.ink);
    } else if (kind === 'col') {
      poly([[0, sea], [w * 0.4, sea - 4], [w * 0.5, sea - 46], [w * 0.62, sea - 56], [w, sea - 50], [w, h * 0.66], [w * 0.5, h * 0.66], [0, sea + h * 0.2]], C.ct);
      poly([[0, sea + h * 0.2], [w * 0.5, h * 0.62], [w * 0.62, h * 0.9], [w * 0.5, h * 0.95], [0, sea + h * 0.32]], C.lm);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(w * 0.42, sea); ctx.lineTo(w * 0.6, h * 0.66); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#f2c14e'; for (const [x, y] of [[0.45, 0.33], [0.52, 0.4], [0.6, 0.38], [0.7, 0.36], [0.48, 0.45], [0.55, 0.36]]) { ctx.beginPath(); ctx.arc(w * x, h * y, 3.5, 0, 7); ctx.fill(); }
      arr(w * 0.12, sea + h * 0.1, w * 0.18);
      lab('cordillera (Himalaya) y meseta (Tíbet)', w * 0.66, sea - 64, C.ink); lab('raíz de corteza engrosada (70 km)', w * 0.78, h * 0.56); lab('el continente no subduce: es ligero', w * 0.2, sea + h * 0.12); lab('terremotos superficiales y sin volcanes', w * 0.5, h * 0.97, C.ink);
    } else {
      ctx.fillStyle = '#d8c79c'; ctx.fillRect(w * 0.08, h * 0.15, w * 0.84, h * 0.7);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.1); ctx.lineTo(w * 0.5, h * 0.9); ctx.stroke();
      T7.arrow(ctx, w * 0.35, h * 0.3, 0, h * 0.35, C.ink, 9, 2.5); T7.arrow(ctx, w * 0.65, h * 0.65, 0, -h * 0.35, C.ink, 9, 2.5);
      ctx.strokeStyle = '#6a8a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * 0.15, h * 0.4); ctx.lineTo(w * 0.5, h * 0.4); ctx.moveTo(w * 0.5, h * 0.62); ctx.lineTo(w * 0.85, h * 0.62); ctx.stroke();
      lab('vista en planta: un río desplazado por la falla', w * 0.5, h * 0.97, C.ink); lab('falla transformante', w * 0.5, h * 0.07, C.ink); lab('ni se crea ni se destruye litosfera', w * 0.27, h * 0.8, C.ink); lab('terremotos superficiales', w * 0.75, h * 0.25, C.ink);
    }
  };
  return B;
})();

H.tab({
  id: 'bordes', nav: 'Bordes en sección', title: 'Los bordes de placa en sección',
  init(el) {
    el.append(H.intro('Dinámica terrestre · 1.2.2', 'Los bordes de placa vistos en corte, y los puntos calientes',
      'Cortes reales del relieve a través de siete bordes de placa, con los terremotos proyectados según su profundidad, junto a un esquema de lo que ocurre en cada uno. Al final, los puntos calientes: volcanes lejos de los bordes cuyas islas envejecen en la dirección en que se mueve la placa.',
      'Manual: apartado 1.2.2<br>Figs. 7.3 y 7.3a<br>Datos: ETOPO1, USGS, Smithsonian'));
    el.append(H.fix('los bordes de placa', [
      'El plano inclinado de terremotos de las zonas de subducción no es solo «de Benioff»: se llama <b>plano de Wadati-Benioff</b>, porque Kiyoo Wadati describió los terremotos profundos en 1928, veinte años antes que Hugo Benioff.',
      'En las fosas, la corteza que se hunde no se reabsorbe «en profundidad» de inmediato: la placa sigue hundiéndose en el manto como una lámina rígida, y los terremotos la siguen hasta unos 670 km de profundidad.',
    ]));

    /* ---------- perfiles ---------- */
    const R = T7.D.RELIEVE7;
    const c1 = H.h('div', { class: 'card' });
    c1.append(H.h('h3', {}, 'Siete cortes a través de bordes de placa'));
    el.append(c1);
    const cvK = H.h('canvas');
    if (!R || !R.prof) {
      c1.append(H.info('Pendiente: los perfiles del relieve (ETOPO1) y los terremotos (USGS). Mientras tanto, estos son los esquemas de cada tipo de borde.'));
      const ks = Object.keys(T7B.KIND); let kk = ks[0];
      const sg = H.seg(ks.map((k) => [k, T7B.KIND[k].split(': ')[1] || T7B.KIND[k]]), kk, (v) => { kk = v; sk.redraw(); });
      c1.append(sg, H.h('div', { class: 'viz framed', style: { marginTop: '8px' } }, cvK));
      const sk = H.autoCanvas(cvK, (w) => Math.min(300, w * 0.45), (ctx, w, h) => T7B.sketch(ctx, w, h, kk));
    } else {
      const P = R.prof; let pi = 0, exag = 20;
      const cvP = H.h('canvas'), cvL = H.h('canvas');
      const sg = H.seg(P.map((p, i) => [i, p.n]), 0, (v) => { pi = v; drawAll(); });
      const ex = H.slider('Exageración vertical del relieve', 1, 250, 1, exag, (v) => '× ' + v, (v) => { exag = v; prof.redraw(); });
      const fitEx = () => { const p = P[pi], w = prof.w || 600, h = prof.h || 520, L = p.d[p.d.length - 1], topoH = h * 0.32; const zT = Math.max(...p.z, 0), zB = Math.min(...p.z, 0); return Math.max(1, Math.min(250, Math.floor((topoH - 14) / Math.max(1, zT - zB) * L * 1000 / (w - 44)))); };
      const txt = H.h('div', { class: 'info' });
      c1.append(H.h('p', { class: 'sub' }, 'Relieve de ETOPO1 cada 5 minutos de arco (unos 9 km), terremotos de magnitud 5 o más (USGS, 1973-2025) a menos de 150 km de la línea del corte, y volcanes activos en el Holoceno a menos de 75 km (triángulos). Las marcas de color de arriba son los límites de placa de PB2002 que cruza el corte.'),
        sg, H.h('div', { class: 'grid2', style: { marginTop: '10px' } }, H.h('div', {}, H.h('div', { class: 'viz framed' }, cvP), ex), H.h('div', {}, H.h('div', { class: 'viz framed' }, cvL), H.h('div', { class: 'viz framed', style: { marginTop: '8px' } }, cvK))), txt);
      const prof = H.autoCanvas(cvP, (w) => Math.min(520, w * 0.9), (ctx, w, h) => {
        const p = P[pi]; ctx.clearRect(0, 0, w, h);
        const L = p.d[p.d.length - 1], zMax = p.zmax || 700, top = 46, topoH = h * 0.32, X = (d) => 34 + d / L * (w - 44);
        const eMin = Math.min(...p.z), eMax = Math.max(...p.z), zT = Math.max(eMax, 0), zB = Math.min(eMin, 0); const ky = Math.min(exag * (w - 44) / L / 1000, (topoH - 14) / Math.max(1, zT - zB)); const ref = top + 8 + zT * ky; const exEff = ky * L * 1000 / (w - 44);
        const Yt = (z) => ref - z * ky; const yQ0 = top + topoH + 14, Yq = (dep) => yQ0 + dep / zMax * (h - yQ0 - 18);
        ctx.fillStyle = '#eef4f8'; ctx.fillRect(34, top, w - 44, topoH); ctx.fillStyle = '#bcd8ea'; ctx.fillRect(34, Yt(0), w - 44, top + topoH - Yt(0));
        ctx.beginPath(); ctx.moveTo(X(0), Yt(0)); p.d.forEach((d, i) => ctx.lineTo(X(d), Yt(Math.max(p.z[i], 0)))); ctx.lineTo(X(L), Yt(0)); ctx.closePath(); ctx.fillStyle = '#c9b48a'; ctx.fill();
        ctx.beginPath(); p.d.forEach((d, i) => (i ? ctx.lineTo(X(d), Yt(p.z[i])) : ctx.moveTo(X(d), Yt(p.z[i])))); ctx.lineTo(X(L), top + topoH); ctx.lineTo(X(0), top + topoH); ctx.closePath();
        ctx.save(); ctx.clip(); ctx.fillStyle = '#7d6a55'; ctx.fillRect(0, 0, w, h); ctx.restore();
        ctx.strokeStyle = '#1f6f8b'; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(34, Yt(0)); ctx.lineTo(w - 10, Yt(0)); ctx.stroke(); ctx.setLineDash([]);
        for (const [d] of p.v || []) { const x = X(d), y = Yt(p.z[Math.min(p.z.length - 1, Math.round(d / L * (p.z.length - 1)))]) - 2; ctx.fillStyle = '#c2402e'; ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x + 5, y); ctx.lineTo(x - 5, y); ctx.closePath(); ctx.fill(); }
        let lastBX = -1e9, lv = 0; for (const [d, c] of p.b || []) { const x = X(d); lv = x - lastBX < 150 ? lv + 1 : 0; lastBX = x; ctx.strokeStyle = T7.CLS[c] ? T7.CLS[c][1] : '#1c2836'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, top - 6); ctx.lineTo(x, top + 6); ctx.stroke(); ctx.fillStyle = ctx.strokeStyle; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center'; ctx.fillText(T7.CLS[c] ? T7.CLS[c][0] : c, x, top - 10 - lv * 12); }
        // terremotos
        ctx.fillStyle = '#f7f4ec'; ctx.fillRect(34, yQ0, w - 44, h - yQ0 - 18);
        ctx.strokeStyle = 'rgba(28,40,54,.12)'; ctx.fillStyle = '#5a6878'; ctx.font = '10px system-ui'; ctx.textAlign = 'right';
        for (let z = 0; z <= zMax; z += zMax > 400 ? 100 : 50) { const y = Yq(z); ctx.beginPath(); ctx.moveTo(34, y); ctx.lineTo(w - 10, y); ctx.stroke(); ctx.fillText(H.f(z), 30, y + 3); }
        for (const [d, z, m] of p.q || []) { ctx.fillStyle = z < 70 ? 'rgba(242,193,78,.85)' : z < 300 ? 'rgba(224,112,58,.85)' : 'rgba(123,45,139,.85)'; ctx.beginPath(); ctx.arc(X(d), Yq(z), Math.max(1.5, (m - 4.5) * 1.6), 0, 7); ctx.fill(); }
        ctx.save(); ctx.translate(10, (yQ0 + h - 18) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillStyle = '#5a6878'; ctx.fillText('profundidad de los terremotos (km)', 0, 0); ctx.restore();
        ctx.textAlign = 'center'; for (let d = 0; d <= L; d += L > 2500 ? 500 : 250) ctx.fillText(H.f(d) + ' km', X(d), h - 4);
        ctx.textAlign = 'left'; ctx.fillStyle = '#1c2836'; ctx.font = '11px system-ui'; ctx.fillText(`Relieve (exageración vertical × ${H.f(exEff, exEff < 10 ? 1 : 0)})`, 38, 12);
        ctx.fillText(p.w || '', 38, top + topoH - 6); ctx.textAlign = 'right'; ctx.fillText(p.e || '', w - 12, top + topoH - 6);
      });
      const loc = H.autoCanvas(cvL, (w) => w * 0.5, (ctx, w, h) => {
        const p = P[pi]; const lat0 = (p.a[0] + p.c[0]) / 2, lonc = (p.a[1] + ((p.c[1] - p.a[1] + 540) % 360 - 180) / 2);
        const span = Math.max(16, p.d[p.d.length - 1] / 111 * 1.4); const bb = [lonc - span, lonc + span, lat0 - span / 2, lat0 + span / 2];
        const Pr = T7.proj(bb, w, h); ctx.drawImage(T7.landRaster(Pr, w, h, (la, lo) => (H.land(la, lo) > 0.5 ? T7.LAND : T7.SEA), 360), 0, 0, w, h);
        T7.drawCoast(ctx, Pr); T7.drawBoundaries(ctx, Pr, { width: 1.5, tooth: 3 });
        ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 2.5; ctx.beginPath(); T7.path(ctx, Pr, p.line); ctx.stroke();
        ctx.fillStyle = '#1c2836'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText(p.w || 'A', Pr.X(p.a[1]), Pr.Y(p.a[0]) - 6); ctx.fillText(p.e || 'B', Pr.X(p.c[1]), Pr.Y(p.c[0]) - 6);
      });
      const sk = H.autoCanvas(cvK, (w) => w * 0.55, (ctx, w, h) => T7B.sketch(ctx, w, h, P[pi].k));
      const drawAll = () => { exag = fitEx(); ex.set(exag); prof.redraw(); loc.redraw(); sk.redraw(); txt.innerHTML = `<b>${T7B.KIND[P[pi].k]}.</b> ${P[pi].t}`; };
      drawAll();
    }

    /* ---------- puntos calientes ---------- */
    const c2 = H.h('div', { class: 'card' });
    const HAW = [['Kīlauea', 19.42, -155.28, 0], ['Kohala', 20.09, -155.72, 0.43], ['Maui oeste', 20.9, -156.62, 1.32], ['Molokaʻi este', 21.12, -156.85, 1.76], ['Koʻolau (Oʻahu)', 21.32, -157.77, 2.7], ['Waiʻanae (Oʻahu)', 21.5, -158.15, 3.7],
      ['Niʻihau', 21.9, -160.17, 4.89], ['Kauaʻi', 22.08, -159.5, 5.1], ['Nihoa', 23.05, -161.92, 7.2], ['Necker', 23.58, -164.7, 10.3], ['Gardner', 25.02, -167.98, 12.3], ['Laysan', 25.77, -171.73, 19.9],
      ['Pearl y Hermes', 27.8, -175.85, 20.6], ['Midway', 28.2, -177.35, 27.7], ['Colahan', 31.25, 176.0, 38.7], ['Daikakuji (codo)', 32.08, 172.3, 46.7], ['Koko', 35.25, 171.58, 48.1], ['Ojin', 37.97, 170.38, 55.2],
      ['Nintoku', 41.08, 170.57, 56.2], ['Suiko', 44.58, 170.33, 60.9], ['Detroit', 51.48, 167.6, 81], ['Meiji', 53.2, 164.5, 85]];
    const CAN = [['El Hierro', 27.75, -18.0, 1.1], ['La Palma', 28.67, -17.86, 1.7], ['La Gomera', 28.1, -17.22, 9.4], ['Tenerife', 28.27, -16.6, 11.9], ['Gran Canaria', 27.96, -15.6, 14.6], ['Fuerteventura', 28.4, -14.0, 20.2]];
    const iB = HAW.findIndex((p) => p[0].startsWith('Daikakuji')), dB = H.haversine(HAW[0][1], HAW[0][2], HAW[iB][1], HAW[iB][2]);
    const hw = HAW.map((p, i) => [p[0], i <= iB ? H.haversine(HAW[0][1], HAW[0][2], p[1], p[2]) : dB + H.haversine(HAW[iB][1], HAW[iB][2], p[1], p[2]), p[3], p[1], p[2]]);
    const cn = CAN.map((p) => [p[0], H.haversine(CAN[0][1], CAN[0][2], p[1], p[2]), p[3], p[1], p[2]]);
    /* regresión de la edad sobre la distancia: edad = a0 + distancia / v (v en km/Ma = mm/año) */
    const fit = (pts) => { const n = pts.length; let sx = 0, sy = 0, sxx = 0, sxy = 0; for (const [, x, y] of pts) { sx += x; sy += y; sxx += x * x; sxy += x * y; } const b = (n * sxy - sx * sy) / (n * sxx - sx * sx); return { v: 1 / b, a0: (sy - b * sx) / n }; };
    const fH = fit(hw.slice(0, iB + 1)), fE = fit(hw.slice(iB)), fC = fit(cn); const vH = fH.v, vE = fE.v, vC = fC.v;
    let which = 'haw';
    const cvH = H.h('canvas'), cvM = H.h('canvas');
    const hsg = H.seg([['haw', 'Hawái-Emperador'], ['can', 'Canarias']], which, (v) => { which = v; drawHS(); });
    const hro = H.h('div', { class: 'readouts' }); const h1 = H.ro('Velocidad de la placa sobre el punto caliente', 'hl wide'), h2 = H.ro('Volcán activo hoy', 'wide'); hro.append(h1, h2);
    c2.append(H.h('h3', {}, 'Puntos calientes: volcanes que fechan el movimiento de la placa'),
      H.h('p', { class: 'sub' }, 'Bajo algunos volcanes alejados de los bordes asciende material caliente del manto profundo. La placa se desplaza por encima y deja una hilera de volcanes cada vez más viejos: la pendiente de la gráfica edad-distancia da la velocidad de la placa.'),
      hsg, H.h('div', { class: 'grid2', style: { marginTop: '8px' } }, H.h('div', { class: 'viz' }, cvH), H.h('div', {}, H.h('div', { class: 'viz framed' }, cvM), hro)), H.h('p', { class: 'small', id: 'hs-note' }));
    el.append(c2);
    const chH = H.chart(cvH, 0.62);
    const mapH = H.autoCanvas(cvM, (w) => w * 0.62, (ctx, w, h) => {
      const L = which === 'haw' ? hw : cn; const bb = which === 'haw' ? [158, 214, 14, 58] : [-19, -12.5, 26.8, 30];
      const P = T7.proj(bb, w, h); ctx.drawImage(T7.landRaster(P, w, h, (la, lo) => (H.land(la, lo) > 0.5 ? T7.LAND : T7.SEA), 360), 0, 0, w, h); T7.drawCoast(ctx, P);
      for (const [n, , a, la, lo] of L) { const x = P.X(lo), y = P.Y(la); const c = T7.ramp([[0, [194, 64, 46]], [20, [246, 160, 70]], [50, [120, 170, 120]], [90, [60, 90, 160]]])(a); ctx.fillStyle = T7.css(c); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); ctx.stroke(); if (which === 'can' || ['Kīlauea', 'Midway', 'Daikakuji (codo)', 'Suiko', 'Meiji', 'Kauaʻi'].includes(n)) { ctx.fillStyle = '#1c2836'; ctx.font = '10.5px system-ui'; const rt = x > w * 0.72; ctx.textAlign = rt ? 'right' : 'left'; ctx.fillText(`${n} · ${H.f(a, 1)} Ma`, x + (rt ? -8 : 8), y + (n === 'Kauaʻi' ? -6 : 4)); } }
    });
    const drawHS = () => {
      const L = which === 'haw' ? hw : cn;
      const xMax = which === 'haw' ? 6000 : 500, yMax = which === 'haw' ? 90 : 25;
      const ln = (f, x0, x1, col) => ({ pts: [[x0, f.a0 + x0 / f.v], [x1, f.a0 + x1 / f.v]], color: col, dash: [5, 4] });
      const fitL = which === 'haw' ? [ln(fH, 0, hw[iB][1], '#b4531d'), ln(fE, hw[iB][1], hw[hw.length - 1][1], '#1f6f8b')] : [ln(fC, 0, 450, '#b4531d')];
      chH.draw({ xMin: 0, xMax, yMin: 0, yMax, pad: { l: 46 }, xLabel: which === 'haw' ? 'Distancia a lo largo de la cadena desde Kīlauea (km)' : 'Distancia desde El Hierro (km)', yLabel: 'Edad (Ma)',
        xTicks: Array.from({ length: 7 }, (_, i) => ({ v: xMax * i / 6, label: H.f(xMax * i / 6) })), yTicks: Array.from({ length: 6 }, (_, i) => ({ v: yMax * i / 5, label: H.f(yMax * i / 5) })),
        series: fitL, markers: L.map(([n, d, a]) => ({ x: d, y: a, r: 4, color: '#1c2836', label: which === 'can' || ['Midway', 'Daikakuji (codo)', 'Detroit'].includes(n) ? n : '' })) });
      h1.v.innerHTML = which === 'haw' ? `${H.f(vH / 10, 1)} <small>cm/año en la cadena de Hawái (0-47 Ma) · ${H.f(vE / 10, 1)} cm/año en la del Emperador</small>` : `${H.f(vC / 10, 1)} <small>cm/año (ajuste de las seis islas)</small>`;
      h2.v.innerHTML = which === 'haw' ? 'Kīlauea <small>· uno de los volcanes más activos del mundo</small>' : 'La Palma y El Hierro <small>· erupciones de 2021 (Tajogaite) y 2011 (submarina)</small>';
      H.$('#hs-note', c2).innerHTML = which === 'haw' ? 'El codo de la cadena, hace unos 47 Ma, se interpretó como un cambio de rumbo de la placa Pacífica; hoy se sabe que en parte se debe a que el propio punto caliente se desplazó hacia el sur. Edades: Clague y Dalrymple (1987) y otros, recopiladas por el USGS.'
        : 'Las edades son las de las rocas volcánicas emergidas más antiguas de cada isla. La progresión de este a oeste encaja con una placa Africana que se mueve muy despacio sobre un punto caliente bajo La Palma y El Hierro, aunque la explicación aún se discute (también se han propuesto fracturas ligadas al Atlas).';
      mapH.redraw();
    };
    drawHS();

    el.append(H.selfCheck([
      { q: '¿Qué indica el plano inclinado de terremotos bajo los Andes o el Japón?', opts: ['La placa oceánica que se hunde en el manto', 'La raíz de corteza engrosada bajo la cordillera', 'El ascenso del magma desde el núcleo', 'Una falla transformante que corta el continente'], a: 0, ex: ' Es el plano de Wadati-Benioff: la litosfera fría que subduce sigue rompiéndose hasta unos 670 km de profundidad.' },
      { q: '¿Por qué en el Himalaya no hay subducción ni volcanes como en los Andes?', opts: ['Porque chocan dos continentes, demasiado ligeros para hundirse', 'Porque la placa India se mueve demasiado despacio', 'Porque la erosión destruye los volcanes en cuanto se forman', 'Porque bajo Asia el manto está más frío'], a: 0, ex: ' La corteza continental es poco densa: se engrosa, se pliega y forma una gran raíz en lugar de hundirse.' },
      { q: 'En un rift continental como el de África oriental…', opts: ['un continente se estira y se hunde en fosas', 'dos continentes chocan y levantan montañas', 'una placa oceánica se hunde bajo otra', 'dos placas se deslizan de lado sin relieve'], a: 0, ex: ' Es un borde divergente en un continente: si sigue abriéndose acabará formando una dorsal, como ocurrió en el mar Rojo.' },
      { q: 'Las islas de Hawái son más viejas hacia el noroeste. ¿Qué indica?', opts: ['Que la placa Pacífica se mueve hacia el noroeste sobre un punto caliente', 'Que el punto caliente se mueve hacia el noroeste bajo una placa fija', 'Que las islas se forman en una dorsal que se abre hacia el sureste', 'Que el volcanismo empezó en Kīlauea y se extendió hacia el oeste'], a: 0, ex: ' El punto caliente está casi fijo en el manto: las islas se alejan de él con la placa, unos 8-9 cm al año.' },
      { q: '¿Por qué hay volcanes activos en Canarias si están lejos de cualquier límite de placa?', opts: ['Porque bajo ellas hay, probablemente, un punto caliente', 'Porque están sobre una zona de subducción del Atlántico', 'Porque son parte de la dorsal Mesoatlántica', 'Porque las empuja la colisión entre África y Europa'], a: 0, ex: ' Su edad disminuye de este a oeste, de Fuerteventura (20 Ma) a El Hierro (1 Ma), como en Hawái pero mucho más despacio.' },
    ]));
  },
});
