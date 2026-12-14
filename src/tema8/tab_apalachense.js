/* ===================== RELIEVE APALACHENSE ===================== */
H.tab({
  id: 'apalachense', nav: 'Apalachense', title: 'El relieve apalachense',
  init(el) {
    el.append(H.intro('Orógenos · 3.2', 'El relieve apalachense',
      'Es el relieve de los macizos antiguos plegados. Tras el plegamiento, una larga erosión arrasó la cordillera hasta dejar una <b>penillanura</b> que cortaba los pliegues. Al levantarse de nuevo el conjunto, los ríos se encajaron y la erosión diferencial vació las rocas blandas: las <b>cuarcitas</b> quedaron como crestas alargadas de altura parecida, separadas por surcos en <b>pizarras</b>.',
      'Manual: apartado 3.2<br>Fig. 8.19<br>Ilustraciones propias'));
    el.append(H.fix('el relieve apalachense', [
      'La igualdad de altura de las crestas se explica tradicionalmente como el resto de una penillanura levantada, según el ciclo de Davis, que es la versión del manual. Hoy se sabe que no siempre hace falta: una erosión prolongada y equilibrada también tiende a igualar las cumbres de una misma roca (Hack, 1960). En las Villuercas y en los Montes de Toledo la superficie de erosión antigua sí está bien documentada.',
      'Los nombres en inglés <i>water gap</i> y <i>wind gap</i> se traducen como <b>garganta</b> o portillo (con río) y <b>garganta seca</b> o collado de viento (abandonada por el río).',
    ]));

    /* ---------- modelo en cuatro fases ---------- */
    const NX = 96, NY = 56, LX = 14000, LY = 8000, LAM = 4600, AMP = 900, TH = 80, PER = 380, UP = 400, NZ = T8.noise(NX, NY, 17, 3);
    const Sf = (x, y) => AMP * Math.cos(2 * Math.PI * (x - 1200) / LAM) * (0.85 + 0.15 * Math.cos(y / LY * Math.PI));
    const lith = (x, y, z) => (((z - Sf(x, y)) % PER + PER) % PER < TH ? 'cuarcita' : 'pizarra');
    const lithOld = (x, y, z) => lith(x, y, z + UP); // antes del levantamiento la estructura estaba 400 m más baja
    const cell = (x, y) => Math.min(NY - 1, Math.max(0, Math.floor(y / LY * NY))) * NX + Math.min(NX - 1, Math.max(0, Math.floor(x / LX * NX)));
    const J0 = Math.round(NY * 0.45);
    let MA = null;
    const model = () => MA || (MA = T8.lem({ nx: NX, ny: NY, Lx: LX, Ly: LY, steps: 400, save: Array.from({ length: 21 }, (_, i) => i * 20), outlets: [],
      outletMask: (i, j) => i === NX - 1 && Math.abs(j - J0) < 1.5, Kd: 20, K: 2.2,
      z0: (x, y) => 700 - x * 0.006 + NZ[cell(x, y)] * 4 + 0.0015 * Math.abs(y - LY * 0.45), lith, base: (t) => Math.max(200, 616 - 3 * t) }));
    /* fases 1 a 3: superficies sintéticas sobre la misma estructura */
    const synth = (fz, lf) => { const M = model(); const z = new Float32Array(NX * NY), L = []; for (let k = 0; k < z.length; k++) { const x = M.X(k % NX), y = M.Y(Math.floor(k / NX)); z[k] = fz(x, y, k); L.push(lf(x, y, z[k] - 0.5)); } return { M: { ...M, lith: lf }, F: { z, A: new Float32Array(z.length), L, rec: new Int32Array(z.length) } }; };
    const PH = [
      ['Plegamiento', 'Los empujes orogénicos pliegan una serie de cuarcitas y pizarras. Se forma una cordillera con un relieve conforme: los anticlinales son monts.'],
      ['Arrasamiento', 'Durante decenas de millones de años la erosión desmantela la cordillera hasta dejar una penillanura, casi plana, que corta las capas plegadas sin respetar su estructura.'],
      ['Levantamiento', 'Un nuevo empuje, a menudo muy posterior, levanta la penillanura en bloque. Los ríos, rejuvenecidos, tienen de nuevo energía para encajarse.'],
      ['Erosión diferencial', ''],
    ];
    const S = { p: 0, f: 20, lab: true, rios: true };
    const segP = H.seg(PH.map((p, i) => [i, `${i + 1}. ${p[0]}`]), 0, (v) => { S.p = v; tsl.style.display = v === 3 ? '' : 'none'; upd(); });
    const tsl = H.slider('Tiempo de erosión tras el levantamiento', 0, 20, 0.05, 20, (v) => (v < 0.05 ? 'inicio' : `fase ${H.f(v, 1)} de 20`), (v) => { S.f = v; upd(); });
    tsl.style.display = 'none';
    const chkL = H.h('label', { class: 'chk' }, H.h('input', { type: 'checkbox', checked: true, onchange: (e) => { S.lab = e.target.checked; blk.redraw(); } }), 'Nombres de las formas');
    const chkR = H.h('label', { class: 'chk' }, H.h('input', { type: 'checkbox', checked: true, onchange: (e) => { S.rios = e.target.checked; blk.redraw(); } }), 'Ríos');
    const ro = H.h('div', { class: 'readouts' }); const rF = H.ro('Fase', 'hl wide'), rC = H.ro('Cumbres (las más altas)'), rV = H.ro('Fondos (los más bajos)'), rR = H.ro('Desnivel');
    ro.append(rF, rC, rV, rR);
    const desc = H.h('p', { class: 'small', 'aria-live': 'polite' });
    let cur = null, gaps = [];
    const upd = () => {
      const M = model();
      if (S.p === 0) cur = synth((x, y, k) => 700 + UP * 0 + Sf(x, y) * 0.75 + 320 + NZ[k] * 10, lithOld);
      else if (S.p === 1) cur = synth((x, y, k) => 300 - x * 0.006 + NZ[k] * 4, lithOld);
      else if (S.p === 2) cur = { M, F: M.frames[0] };
      else cur = { M, F: T8.frameAt(M, S.f) };
      const { F } = cur; const zs = Array.from(F.z).sort((a, b) => a - b), pc = (q) => zs[Math.floor(q * (zs.length - 1))];
      const zc = pc(0.95), zv = pc(0.05);
      rF.v.textContent = `${S.p + 1}. ${PH[S.p][0]}`; rC.v.textContent = `${H.f(zc)} m`; rV.v.textContent = `${H.f(zv)} m`; rR.v.textContent = `${H.f(Math.round(zc) - Math.round(zv))} m`;
      /* gargantas: el río principal cruza una cresta de cuarcita */
      gaps = [];
      if (S.p === 3) {
        let run = null;
        for (let i = 1; i < NX - 1; i++) {
          const k = J0 * NX + i; let side = -1e9, hard = false;
          for (let d = 5; d <= 9; d++) for (const jj of [J0 - d, J0 + d]) { const kk = jj * NX + i; if (F.L[kk] === 'cuarcita' && F.z[kk] > side) { side = F.z[kk]; hard = true; } }
          const ok = hard && F.A[k] > 8e6 && side - F.z[k] > 90;
          if (ok && !run) run = [i, i]; else if (ok) run[1] = i; else if (run) { gaps.push(run); run = null; }
        }
        if (run) gaps.push(run);
        gaps = gaps.filter((g, n, a) => !n || g[0] - a[n - 1][1] > 12);
      }
      const txt = S.p < 3 ? PH[S.p][1] : S.f < 2 ? 'Los ríos empiezan a encajarse en la superficie levantada. Todavía apenas notan la diferencia entre las rocas.'
        : `Las pizarras se vacían en surcos y las cuarcitas quedan en crestas alargadas, paralelas a la dirección de las capas. Las cumbres conservan una altura parecida: es la huella de la penillanura. ${gaps.length ? `El río principal, heredado de la penillanura, atraviesa las crestas en ${gaps.length === 1 ? 'una garganta' : gaps.length + ' gargantas'}: es un río sobreimpuesto.` : ''}`;
      desc.textContent = txt;
      cv.setAttribute('aria-label', `Bloque diagrama del relieve apalachense, fase ${S.p + 1}, ${PH[S.p][0].toLowerCase()}. ${txt}`);
      blk.redraw();
    };
    const cv = H.h('canvas', { role: 'img', 'aria-label': 'Bloque diagrama del relieve apalachense' });
    const blk = T8.block(cv, () => cur && { ...cur, ve: 2.2, zBot: -300, zTop: 1400, rivers: S.rios && S.p === 3 ? 3e6 : 0 }, (ctx, P) => {
      if (!S.lab || !cur) return; const { M, F } = cur;
      if (S.p === 1 || S.p === 2) { const [px, py] = P(M.Lx * 0.35, M.Ly * 0.7, F.z[Math.round(NY * 0.7) * NX + Math.round(NX * 0.35)]); T8.tag(ctx, px, py - 40, S.p === 1 ? 'Penillanura' : 'Penillanura levantada', { line: [px, py], bold: true }); }
      if (S.p === 2) { const [px, py] = P(M.Lx, 0, 700); T8.tag(ctx, px - 6, py - 60, '↑ +400 m', { align: 'right', bold: true, color: '#7a2f10' }); }
      if (S.p === 3 && S.f >= 2) {
        const jt = Math.round(NY * 0.82); let best = null;
        for (let i = 3; i < NX - 3; i++) { const k = jt * NX + i; if (F.L[k] === 'cuarcita' && F.z[k] > F.z[k - 2] && F.z[k] > F.z[k + 2] && (!best || F.z[k] > best[1])) best = [i, F.z[k]]; }
        if (best) { const [px, py] = P(M.X(best[0]), M.Y(jt), best[1]); T8.tag(ctx, px, py - 34, 'Cresta de cuarcita', { line: [px, py], bold: true, size: 10.5 }); }
        let bv = null; const jv = Math.round(NY * 0.68);
        for (let i = 3; i < NX - 3; i++) { const k = jv * NX + i; if (F.L[k] === 'pizarra' && F.z[k] < F.z[k - 3] - 40 && F.z[k] < F.z[k + 3] - 40 && (!bv || F.z[k] < bv[1])) bv = [i, F.z[k]]; }
        if (bv) { const [px, py] = P(M.X(bv[0]), M.Y(jv), bv[1]); T8.tag(ctx, px + 30, py - 22, 'Surco en pizarras', { line: [px, py], size: 10.5 }); }
        gaps.slice(0, 2).forEach(([a, b], n) => { const i = Math.round((a + b) / 2); const [px, py] = P(M.X(i), M.Y(J0), F.z[J0 * NX + i]); T8.tag(ctx, px, py + 18, 'Garganta', { line: [px, py], size: 10.5, color: '#1f4e8b' }); });
      }
    });
    el.append(H.h('div', { class: 'card' }, H.h('h3', {}, 'Cuatro fases para un relieve apalachense (fig. 8.19)'),
      H.h('p', { class: 'sub' }, 'Capas de cuarcita, duras, de 80 m de espesor, alternan con pizarras blandas. Recorre las cuatro fases y, en la última, mueve el tiempo. El único desagüe está en el borde derecho, donde corre el río heredado de la penillanura.'),
      segP, tsl, H.h('div', { style: { margin: '4px 0' } }, chkL, ' ', chkR),
      H.h('div', { class: 'viz framed', style: { marginTop: '6px' } }, cv), T8.legend(['cuarcita', 'pizarra']), desc, ro,
      H.h('p', { class: 'hint' }, 'Modelo simplificado. Exageración vertical × 2,2. Las cuatro fases tienen la misma escala de alturas, para que se vean el arrasamiento y el levantamiento.')));
    setTimeout(upd, 30);

    /* ---------- garganta y garganta seca (captura) ---------- */
    const c2 = H.h('div', { class: 'card' });
    const cv2 = H.h('canvas', { role: 'img', 'aria-label': 'Mapa esquemático de una captura fluvial' });
    const S2 = { s: 0 };
    const ST = [
      'Un río sobreimpuesto (A) cruza dos crestas de cuarcita por dos gargantas. Un afluente (B) se encaja deprisa en el surco de pizarras y su cabecera retrocede por erosión remontante.',
      'La cabecera de B llega hasta A por el surco blando: es la captura. El codo de captura marca el punto en que el río A cambia de dirección.',
      'Aguas abajo del codo, la segunda garganta se queda sin río: es una garganta seca o collado de viento. El tramo de A que queda aguas abajo es un río decapitado, demasiado pequeño para su valle.',
    ];
    const s2 = H.slider('Paso', 0, 2, 1, 0, (v) => `${v + 1} de 3`, (v) => { S2.s = v; cap.redraw(); });
    const t2 = H.h('p', { class: 'small', 'aria-live': 'polite' });
    const cap = H.autoCanvas(cv2, (w) => Math.min(340, Math.max(220, w * 0.42)), (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h); const s = S2.s; const X = (x) => 10 + x / 100 * (w - 20), Y = (y) => 10 + y / 60 * (h - 20);
      /* crestas: bandas verticales */
      ctx.fillStyle = T8.css(T8.LITH.pizarra.c, 0.35); ctx.fillRect(X(0), Y(0), X(100) - X(0), Y(60) - Y(0));
      for (const x0 of [30, 62]) { ctx.fillStyle = T7R.pattern(ctx, 'arenisca'); ctx.fillRect(X(x0), Y(0), X(x0 + 8) - X(x0), Y(60) - Y(0)); ctx.fillStyle = T8.css(T8.LITH.cuarcita.c, 0.6); ctx.fillRect(X(x0), Y(0), X(x0 + 8) - X(x0), Y(60) - Y(0)); ctx.strokeStyle = '#8a7a55'; ctx.strokeRect(X(x0), Y(0), X(x0 + 8) - X(x0), Y(60) - Y(0)); }
      ctx.fillStyle = '#5b4a2a'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Cresta', X(34), Y(4)); ctx.fillText('Cresta', X(66), Y(4)); ctx.fillStyle = '#444'; ctx.font = '10px system-ui'; ctx.fillText('Surco', X(48), Y(4));
      const line = (pts, wd, dash) => { ctx.strokeStyle = '#1f6f8b'; ctx.lineWidth = wd; ctx.setLineDash(dash || []); ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)))); ctx.stroke(); ctx.setLineDash([]); };
      /* río A: de izquierda a derecha por y = 34 */
      const A1 = [[0, 32], [20, 34], [34, 34], [46, 35]], A2 = [[46, 35], [66, 34], [82, 36], [100, 35]];
      line(A1, 4); if (s < 2) line(A2, 4); else { ctx.save(); ctx.globalAlpha = 0.7; ctx.strokeStyle = '#7a6a50'; ctx.lineWidth = 1.4; ctx.setLineDash([3, 4]); ctx.beginPath(); [[48.5, 35], [66, 34], [74, 35]].forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)))); ctx.stroke(); ctx.restore(); line([[74, 35], [82, 36], [100, 35]], 1.8); }
      /* afluente B: por el surco (x≈49) desde el sur */
      const bTop = [56, 38, 35][s];
      line([[49, 60], [49, 50], [48.5, bTop]], s ? 4 : 2.5);
      if (s) line([[46, 35], [48.5, 35]], 4);
      ctx.fillStyle = '#1c2836'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'left'; ctx.fillText('A', X(2), Y(29)); ctx.fillText('B', X(51), Y(57));
      T8.tag(ctx, X(34), Y(40), 'Garganta', { size: 10, color: '#1f4e8b' });
      T8.tag(ctx, X(66), Y(40), s === 2 ? 'Garganta seca' : 'Garganta', { size: 10, color: s === 2 ? '#7a2f10' : '#1f4e8b', bold: s === 2 });
      if (s) T8.tag(ctx, X(48), Y(22), 'Codo de captura', { size: 10, line: [X(48), Y(34)] });
      if (s === 0) { ctx.fillStyle = '#7a2f10'; ctx.font = '10px system-ui'; ctx.textAlign = 'center'; ctx.fillText('↑ erosión remontante', X(49), Y(bTop) - 4); }
      if (s === 2) T8.tag(ctx, X(88), Y(46), 'Río decapitado', { size: 10 });
      ctx.fillStyle = '#1c2836'; ctx.font = '10px system-ui'; ctx.textAlign = 'right'; ctx.fillText('Vista en planta. El agua corre hacia la derecha y, en B, hacia el sur.', X(100), Y(60) - 2);
      t2.textContent = ST[s]; cv2.setAttribute('aria-label', `Mapa esquemático de una captura fluvial, paso ${s + 1} de 3. ${ST[s]}`);
    });
    c2.append(H.h('h3', {}, 'Gargantas y gargantas secas'),
      H.h('p', { class: 'sub' }, 'Los ríos sobreimpuestos cortan las crestas en gargantas. Pero los afluentes que se adaptan a la estructura, por los surcos blandos, se encajan más deprisa y pueden capturarlos.'),
      s2, H.h('div', { class: 'viz framed', style: { marginTop: '6px' } }, cv2), t2);
    el.append(c2);

    el.append(T8.realCard(['villuercas', 'apalaches'], 'Relieves apalachenses reales'));
    el.append(H.html(`<div class="card"><h3>En la península Ibérica</h3><p>El relieve apalachense es propio del <b>Macizo Ibérico</b>, plegado en la orogenia varisca (hace unos 300 millones de años), arrasado después y levantado de nuevo en la orogenia alpina. Las crestas suelen ser de <b>cuarcita armoricana</b> (Ordovícico): Villuercas, Montes de Toledo, Sierra de San Pedro, sierras de Sierra Morena, la sierra do Courel y las sierras que rodean el Bierzo.</p></div>`));
    el.append(H.selfCheck([
      { q: '¿Qué hace falta para que se forme un relieve apalachense?', opts: ['Pliegues arrasados por una penillanura que luego se levanta', 'Capas horizontales de distinta dureza que nunca se deformaron', 'Una colada de lava que cubre un valle y lo fosiliza', 'Una falla normal reciente con un escarpe muy nítido'], a: 0, ex: ' Después, la erosión diferencial vacía las rocas blandas.' },
      { q: 'En un relieve apalachense, las crestas son de…', opts: ['Rocas duras, como la cuarcita', 'Rocas blandas, como la pizarra', 'Cualquier roca: dependen de la estructura', 'Sedimentos recientes del río'], a: 0, ex: ' Las pizarras, blandas, forman los surcos.' },
      { q: 'Según la explicación clásica, ¿por qué las crestas tienen una altura parecida?', opts: ['Porque son restos de una misma superficie de erosión', 'Porque todas son charnelas de anticlinales', 'Porque los pliegues tenían la misma amplitud', 'Porque se formaron al mismo tiempo por volcanismo'], a: 0, ex: ' Es la concordancia de cimas, la huella de la penillanura.' },
      { q: 'Una garganta seca es…', opts: ['Un paso por una cresta que ha perdido su río por una captura', 'Un valle excavado por el viento en el desierto', 'Una garganta excavada en caliza, sin agua por el karst', 'Un surco de pizarras en el que no corre ningún río'], a: 0, ex: ' En inglés, wind gap.' },
      { q: 'El río que cruza las crestas por gargantas es…', opts: ['Sobreimpuesto: heredado de la penillanura', 'Antecedente: anterior al plegamiento', 'Subsecuente: adaptado a las rocas blandas', 'Obsecuente: contrario al buzamiento de las capas'], a: 0, ex: ' Se instaló sobre la penillanura, que ocultaba la estructura.' },
    ]));
  },
});
