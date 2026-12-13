/* ===================== ROCAS METAMÓRFICAS, CICLO Y PROPIEDADES ===================== */
H.tab({
  id: 'metamorficas', nav: 'Metamórficas y ciclo', title: 'Rocas metamórficas, ciclo de las rocas y propiedades',
  init(el) {
    el.append(H.intro('Las rocas · 2.4, 2.5 y 2.6', 'Rocas que cambian sin fundirse, el ciclo de las rocas y cómo responden a los esfuerzos',
      'Una roca sometida a más presión y temperatura de las que conoció al formarse recristaliza sin llegar a fundirse: es el metamorfismo. Coloca una roca en el diagrama presión-temperatura, recorre el ciclo de las rocas y comprueba por qué unas se pliegan y otras se rompen.',
      'Manual: apartados 2.4-2.6<br>Figs. 7.7 y 7.8<br>Ilustraciones propias'));
    el.append(H.fix('las rocas metamórficas', [
      'El orden del manual está invertido: la <b>pizarra</b> es la de menor grado (arcilla apenas transformada, con pizarrosidad) y el <b>esquisto</b>, de grado medio, con micas visibles. La serie de una arcilla es lutita → pizarra → filita → esquisto → gneis → migmatita.',
      'El gneis no procede solo del granito (ortogneis): también de rocas sedimentarias arcillosas o arenosas (paragneis).',
      'El metamorfismo regional no ocurre en el fondo de un «geosinclinal» (concepto abandonado con la tectónica de placas), sino en las raíces de los orógenos, en los bordes convergentes, donde las rocas se entierran y se deforman.',
      'Puede metamorfizarse cualquier roca, no solo las sedimentarias y las plutónicas: un basalto se convierte en esquisto verde o anfibolita, y una roca metamórfica puede volver a transformarse.',
      'La resistencia a la erosión no depende solo de que la roca sea homogénea: el manual pone la arenisca como más resistente que el granito y dos párrafos después dice que las ígneas son las más resistentes. Cuentan el cemento, las diaclasas y el clima.',
    ]));

    /* ---------- diagrama P-T ---------- */
    const S = { T: 450, z: 18, prot: 'lutita' };
    const PROT = { lutita: 'Lutita (arcilla)', arenisca: 'Arenisca de cuarzo', caliza: 'Caliza', basalto: 'Basalto', granito: 'Granito' };
    const outcome = () => {
      const T = S.T, z = S.z, grad = T / Math.max(z, 0.5); const hp = grad < 13 && z > 15, contact = z < 7 && T > 300, melt = T > 680 - Math.min(40, z) && z > 8;
      const zone = T < 200 ? 'diag' : melt ? 'fus' : hp ? 'hp' : contact ? 'con' : 'reg';
      let r;
      if (zone === 'diag') r = { lutita: 'Lutita', arenisca: 'Arenisca', caliza: 'Caliza', basalto: 'Basalto (algo alterado)', granito: 'Granito' }[S.prot];
      else if (S.prot === 'lutita') r = zone === 'fus' ? 'Migmatita' : zone === 'con' ? 'Corneana' : zone === 'hp' ? 'Esquisto azul (de alta presión)' : T < 320 ? 'Pizarra' : T < 420 ? 'Filita' : T < 600 ? 'Esquisto' : 'Gneis (paragneis)';
      else if (S.prot === 'arenisca') r = zone === 'fus' ? 'Migmatita' : 'Cuarcita';
      else if (S.prot === 'caliza') r = 'Mármol';
      else if (S.prot === 'basalto') r = zone === 'hp' ? (z > 38 && T > 450 ? 'Eclogita' : 'Esquisto azul') : zone === 'fus' ? 'Migmatita' : zone === 'con' ? 'Corneana' : T < 500 ? 'Esquisto verde' : T < 750 ? 'Anfibolita' : 'Granulita';
      else r = zone === 'fus' ? 'Migmatita' : zone === 'con' ? 'Granito (casi sin cambios)' : T < 450 ? 'Granito deformado' : 'Ortogneis';
      const ZN = { diag: ['Diagénesis', 'Aún no hay metamorfismo: compactación y cementación de los sedimentos.'], con: ['Metamorfismo de contacto', 'Mucho calor y poca presión, junto a un plutón: la roca se «cuece» sin deformarse, por eso no tiene foliación.'],
        reg: ['Metamorfismo regional', 'Presión y temperatura altas en la raíz de una cordillera: la roca se deforma y sus minerales se alinean (foliación).'], hp: ['Alta presión y baja temperatura', 'Típico de las zonas de subducción: la placa fría se hunde deprisa y la roca no tiene tiempo de calentarse.'],
        fus: ['Fusión parcial (anatexis)', 'La roca empieza a fundir: las partes claras funden primero y quedan mezcladas con las oscuras. Si funde del todo, se forma un magma granítico: vuelve a empezar el ciclo.'] };
      return { zone, rock: r, zn: ZN[zone] };
    };
    const card = H.h('div', { class: 'card' });
    const cvP = H.h('canvas'), cvR = H.h('canvas');
    const pseg = H.seg(Object.entries(PROT), S.prot, (v) => { S.prot = v; draw(); });
    const ro = H.h('div', { class: 'readouts' }); const r1 = H.ro('Roca resultante', 'hl wide'), r2 = H.ro('Tipo de metamorfismo', 'wide'), r3 = H.ro('Condiciones'); ro.append(r1, r2, r3);
    card.append(H.h('h3', {}, 'El diagrama presión-temperatura'), H.h('p', { class: 'sub' }, 'Elige la roca de partida y arrastra el punto (o pulsa en el diagrama). La profundidad equivale a la presión: cada 3,3 km, unos 0,1 GPa (mil atmósferas).'),
      pseg, H.h('div', { class: 'grid2', style: { marginTop: '10px' } }, H.h('div', { class: 'viz framed' }, cvP), H.h('div', {}, H.h('div', { class: 'viz framed' }, cvR), ro)));
    el.append(card);
    const PX = { l: 44, r: 12, t: 12, b: 34 };
    const pt = H.autoCanvas(cvP, (w) => Math.min(420, w * 0.82), (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h); const X = (T) => PX.l + T / 1000 * (w - PX.l - PX.r), Y = (z) => PX.t + z / 45 * (h - PX.t - PX.b); pt.X = X; pt.Y = Y;
      const poly = (pts, col, lab, lx, ly) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([T, z], i) => (i ? ctx.lineTo(X(T), Y(z)) : ctx.moveTo(X(T), Y(z)))); ctx.closePath(); ctx.fill(); if (lab) { ctx.fillStyle = '#1c2836'; ctx.font = '11px system-ui'; ctx.textAlign = 'center'; ctx.fillText(lab, X(lx), Y(ly)); } };
      poly([[0, 0], [200, 0], [200, 45], [0, 45]], 'rgba(200,200,190,.35)', 'diagénesis', 100, 3);
      poly([[300, 0], [1000, 0], [1000, 7], [300, 7]], 'rgba(214,136,74,.35)', 'contacto', 620, 4.5);
      poly([[200, 45], [200, 15.4], [500, 38.5], [580, 45]], 'rgba(31,111,139,.25)', 'alta presión', 300, 38);
      poly([[680, 7], [1000, 7], [1000, 45], [640, 45]], 'rgba(194,64,46,.28)', 'fusión parcial', 840, 30);
      poly([[200, 0], [300, 0], [300, 7], [680, 7], [640, 45], [580, 45], [500, 38.5], [200, 15.4]], 'rgba(122,160,86,.22)', 'metamorfismo regional', 440, 22);
      ctx.strokeStyle = 'rgba(28,40,54,.25)'; ctx.setLineDash([4, 4]); ctx.font = '10px system-ui'; ctx.fillStyle = '#5a6878';
      for (const g of [10, 30, 60]) { ctx.beginPath(); ctx.moveTo(X(0), Y(0)); const z1 = Math.min(45, 1000 / g); ctx.lineTo(X(g * z1), Y(z1)); ctx.stroke(); ctx.textAlign = 'left'; ctx.fillText(g + ' °C/km', X(g * z1 * 0.82) + 3, Y(z1 * 0.82)); }
      ctx.setLineDash([]); ctx.strokeStyle = '#1c2836'; ctx.strokeRect(X(0), Y(0), X(1000) - X(0), Y(45) - Y(0));
      ctx.fillStyle = '#5a6878'; ctx.textAlign = 'center'; for (let T = 0; T <= 1000; T += 200) ctx.fillText(T + ' °C', X(T), h - 18);
      ctx.textAlign = 'right'; for (let z = 0; z <= 45; z += 10) ctx.fillText(z + ' km', PX.l - 4, Y(z) + 3);
      ctx.textAlign = 'center'; ctx.fillText('Temperatura', (X(0) + X(1000)) / 2, h - 4);
      ctx.fillStyle = '#b4531d'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(X(S.T), Y(S.z), 8, 0, 7); ctx.fill(); ctx.stroke();
    });
    const setFrom = (e) => { const [x, y] = pt.pos(e); S.T = H.clamp((x - PX.l) / (pt.w - PX.l - PX.r) * 1000, 0, 1000); S.z = H.clamp((y - PX.t) / (pt.h - PX.t - PX.b) * 45, 0, 45); draw(); };
    H.drag(cvP, { down: setFrom, move: setFrom });
    /* texturas metamórficas dibujadas */
    const rockTex = H.autoCanvas(cvR, (w) => Math.min(170, w * 0.5), (ctx, w, h) => {
      const o = outcome(), rk = o.rock, r = T7R.rng(3); ctx.clearRect(0, 0, w, h);
      const base = { Pizarra: '#4d5257', Filita: '#6c7470', Esquisto: '#8b8778', 'Gneis (paragneis)': '#a69b8c', Migmatita: '#b0a497', Corneana: '#3f3d3a', Cuarcita: '#e8e2d4', Mármol: '#f1efe9', 'Esquisto verde': '#6e8a62', Anfibolita: '#33392f', Granulita: '#8d8270', Eclogita: '#5f7d4f', 'Esquisto azul': '#56708c', 'Esquisto azul (de alta presión)': '#56708c', Ortogneis: '#cdb3a4', 'Granito deformado': '#d7c1b4' }[rk];
      if (!base) { // sin metamorfismo: textura de partida
        if (S.prot === 'granito') T7R.igneous(ctx, w, h, 72, 'grueso', 4); else if (S.prot === 'basalto') T7R.igneous(ctx, w, h, 49, 'fino', 4); else { ctx.fillStyle = T7R.pattern(ctx, { lutita: 'lutita', arenisca: 'arenisca', caliza: 'caliza' }[S.prot]); ctx.fillRect(0, 0, w, h); }
      } else {
        ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
        const fol = ['Pizarra', 'Filita', 'Esquisto', 'Esquisto verde', 'Anfibolita', 'Esquisto azul', 'Esquisto azul (de alta presión)', 'Granito deformado'].includes(rk);
        if (fol) { const gap = rk === 'Pizarra' ? 4 : rk === 'Filita' ? 5 : 7; ctx.strokeStyle = rk === 'Filita' ? 'rgba(220,230,220,.55)' : 'rgba(255,255,255,.35)'; ctx.lineWidth = rk === 'Pizarra' ? 0.8 : 1.2; for (let y = 0; y < h + 20; y += gap) { ctx.beginPath(); for (let x = 0; x <= w; x += 8) ctx.lineTo(x, y - x * 0.18 + (rk === 'Pizarra' ? 0 : Math.sin(x / 14 + y) * (rk === 'Filita' ? 1.5 : 2.5))); ctx.stroke(); }
          if (['Esquisto', 'Esquisto verde', 'Anfibolita', 'Esquisto azul', 'Esquisto azul (de alta presión)'].includes(rk)) { for (let i = 0; i < 90; i++) { ctx.fillStyle = r() < 0.5 ? 'rgba(30,30,30,.55)' : 'rgba(255,255,255,.6)'; ctx.save(); ctx.translate(r() * w, r() * h); ctx.rotate(-0.18); ctx.fillRect(-5, -1, 10, 2); ctx.restore(); } }
          if (rk === 'Esquisto') for (let i = 0; i < 8; i++) { ctx.fillStyle = '#8f2f2f'; ctx.beginPath(); ctx.arc(r() * w, r() * h, 3.5, 0, 7); ctx.fill(); } }
        if (['Gneis (paragneis)', 'Ortogneis', 'Migmatita'].includes(rk)) { for (let y = -10; y < h + 20; y += 14) { ctx.fillStyle = rk === 'Ortogneis' ? 'rgba(80,60,55,.7)' : 'rgba(45,40,38,.7)'; ctx.beginPath(); for (let x = 0; x <= w; x += 6) ctx.lineTo(x, y - x * 0.18 + Math.sin(x / (rk === 'Migmatita' ? 9 : 20) + y) * (rk === 'Migmatita' ? 6 : 2)); for (let x = w; x >= 0; x -= 6) ctx.lineTo(x, y + 5 - x * 0.18 + Math.sin(x / (rk === 'Migmatita' ? 9 : 20) + y + 0.5) * (rk === 'Migmatita' ? 6 : 2)); ctx.fill(); } }
        if (['Cuarcita', 'Mármol', 'Corneana', 'Granulita', 'Eclogita'].includes(rk)) { for (let i = 0; i < w * h / 60; i++) { const s = rk === 'Corneana' ? 1.5 : 5 + r() * 4; ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.fillStyle = `rgba(255,255,255,${rk === 'Corneana' ? 0.08 : 0.2 * r()})`; ctx.beginPath(); ctx.rect(r() * w, r() * h, s, s * (0.7 + r() * 0.5)); ctx.fill(); ctx.stroke(); }
          if (rk === 'Eclogita') for (let i = 0; i < 30; i++) { ctx.fillStyle = '#9e2f35'; ctx.beginPath(); ctx.arc(r() * w, r() * h, 3, 0, 7); ctx.fill(); } }
      }
      ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.fillRect(0, h - 22, w, 22); ctx.fillStyle = '#1c2836'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'left'; ctx.fillText(rk, 8, h - 7);
    });
    const draw = () => { const o = outcome(); pt.redraw(); rockTex.redraw(); r1.v.innerHTML = `${o.rock} <small>(de ${PROT[S.prot].toLowerCase()})</small>`; r2.v.innerHTML = `${o.zn[0]} <small>· ${o.zn[1]}</small>`; r3.v.innerHTML = `${H.f(S.T, 0)} °C <small>· ${H.f(S.z, 0)} km · ${H.f(S.z / 33, 2)} GPa</small>`; };
    draw();
    card.append(H.h('p', { class: 'small' }, 'Esquema simplificado: los límites entre campos son aproximados y dependen de la composición y del agua presente. La migmatita marca el paso a la fusión: la frontera entre las rocas metamórficas y las ígneas.'));

    /* ---------- ciclo de las rocas ---------- */
    const c2 = H.h('div', { class: 'card' });
    const N = { mag: [500, 50, 'Magma'], eru: [180, 140, 'Rocas eruptivas'], met: [820, 140, 'Rocas metamórficas'], sed: [180, 300, 'Sedimentos'], sr: [820, 300, 'Rocas sedimentarias'] };
    const E = [['mag', 'eru', 'Cristalización', 'El magma se enfría y cristaliza: en profundidad da rocas plutónicas; en superficie, volcánicas. Ocurre en dorsales, zonas de subducción, puntos calientes y raíces de cordilleras.'],
      ['eru', 'sed', 'Meteorización, erosión y transporte', 'En la superficie, el agua, el hielo, el viento y los seres vivos rompen y disuelven las rocas; los ríos, glaciares y el viento llevan los fragmentos hasta mares y lagos.'],
      ['sed', 'sr', 'Litificación o diagénesis', 'Enterrados bajo nuevas capas, los sedimentos se compactan y se cementan: se convierten en roca. Ocurre en cuencas sedimentarias, sobre todo marinas.'],
      ['sr', 'met', 'Metamorfismo', 'Si las rocas se entierran más o las alcanza un plutón, recristalizan sin fundirse. Ocurre en las raíces de los orógenos y junto a los plutones.'],
      ['met', 'mag', 'Fusión', 'A más de unos 650-700 °C, con agua, las rocas empiezan a fundir y forman un magma nuevo: el ciclo se cierra.'],
      ['eru', 'met', 'Metamorfismo (atajo)', 'Una roca ígnea puede metamorfizarse sin pasar por la superficie: un granito se convierte en ortogneis; un basalto, en anfibolita.'],
      ['met', 'sed', 'Erosión (atajo)', 'Una roca metamórfica que aflora se erosiona como cualquier otra y da nuevos sedimentos.'],
      ['sr', 'sed', 'Erosión (atajo)', 'Una roca sedimentaria que emerge vuelve a erosionarse y da sedimentos nuevos.']];
    let sel = 0;
    let svg = '<svg viewBox="0 0 1000 360" role="group" aria-label="Ciclo de las rocas"><defs><marker id="arc7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8a6512"/></marker></defs>';
    E.forEach(([a, b, l], i) => {
      const [x1, y1] = N[a], [x2, y2] = N[b]; const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy); const off = i >= 5 ? 26 : 0; const nx = -dy / L * off, ny = dx / L * off;
      const sx = x1 + dx * 0.16 + nx, sy = y1 + dy * 0.16 + ny, ex = x2 - dx * 0.16 + nx, ey = y2 - dy * 0.16 + ny; const f = a === 'met' && b === 'sed' ? 0.7 : 0.5, lx = sx + (ex - sx) * f, ly = sy + (ey - sy) * f, pw = Math.max(150, l.length * 7.4 + 24);
      svg += `<g class="cyc" data-i="${i}" tabindex="0" role="button" style="cursor:pointer"><path d="M${sx} ${sy} L${ex} ${ey}" stroke="${i >= 5 ? '#c9b37a' : '#8a6512'}" stroke-width="${i >= 5 ? 2 : 3}" ${i >= 5 ? 'stroke-dasharray="6 4"' : ''} fill="none" marker-end="url(#arc7)"/><rect x="${lx - pw / 2}" y="${ly - 13}" width="${pw}" height="24" rx="12" fill="#f6eecf" stroke="#c9b37a"/><text x="${lx}" y="${ly + 4}" text-anchor="middle" font-size="12" font-style="italic" fill="#5a4410">${l}</text></g>`;
    });
    for (const [k, [x, y, l]] of Object.entries(N)) svg += `<g><rect x="${x - 100}" y="${y - 18}" width="200" height="36" rx="6" fill="${k === 'mag' ? '#c2402e' : '#9ec3c3'}" stroke="#1c2836"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="600" fill="${k === 'mag' ? '#fff' : '#1c2836'}">${l}</text></g>`;
    svg += '</svg>';
    const cyc = H.h('div', { class: 'cmap wide-svg', html: svg });
    const cinfo = H.h('div', { class: 'info' });
    const showE = (i) => { sel = i; cinfo.innerHTML = `<b>${E[i][2]}.</b> ${E[i][3]}`; H.$$('.cyc rect', cyc).forEach((r, k) => r.setAttribute('fill', k === i ? '#f1c76b' : '#f6eecf')); };
    H.$$('.cyc', cyc).forEach((g) => { g.addEventListener('click', () => showE(+g.dataset.i)); g.addEventListener('keydown', (e) => { if (e.key === 'Enter') showE(+g.dataset.i); }); });
    const walk = H.h('button', { class: 'btn acc sm', type: 'button' }, 'El viaje de un grano de cuarzo');
    const story = H.h('ol', { class: 'small', style: { margin: '8px 0 0', paddingLeft: '1.3em' } });
    walk.onclick = () => {
      const r = Math.random; story.innerHTML = '';
      const steps = ['Cristaliza en un granito, a 8 km de profundidad, en la raíz de una cordillera.', 'La erosión desmantela la cordillera y el granito aflora (y el rebote isostático lo eleva).',
        'El agua altera los feldespatos en arcilla, pero el cuarzo resiste: el grano se suelta.', 'Un río lo arrastra y lo redondea hasta una playa.', 'Queda enterrado bajo otras arenas y se cementa: ahora forma parte de una arenisca.'];
      if (r() < 0.5) steps.push('Una colisión entre placas entierra la arenisca a 15 km: recristaliza y se convierte en cuarcita.', r() < 0.5 ? 'La cordillera se erosiona y la cuarcita, muy resistente, forma crestas que destacan en el relieve.' : 'Se entierra todavía más, se funde en parte y el grano acaba disuelto en un magma granítico: el ciclo vuelve a empezar.');
      else steps.push('La zona emerge y la arenisca se erosiona: el mismo grano vuelve a la playa, más redondeado aún. Un grano de cuarzo puede pasar por varios ciclos sedimentarios.');
      steps.forEach((t) => story.append(H.h('li', {}, t)));
    };
    c2.append(H.h('h3', {}, 'El ciclo de las rocas'), H.h('p', { class: 'sub' }, 'Fig. 7.8 redibujada. Pulsa cada proceso para ver qué ocurre y dónde. Las flechas discontinuas son los atajos: no hace falta recorrer el ciclo completo.'), cyc, cinfo, walk, story);
    el.append(c2); showE(0);

    /* ---------- esfuerzo y deformación ---------- */
    const c3 = H.h('div', { class: 'card' });
    const cvE = H.h('canvas'); const chE = H.chart(cvE, 0.5);
    const est = { rock: 'gran', deep: false, s: 40 };
    const RK = { gran: ['Granito', 72, 0.8], arc: ['Arcilla o marga', 25, 6.5] }; // [nombre, límite elástico, deformación plástica hasta la rotura]
    const curve = () => { const [, y0, pl] = RK[est.rock]; const yl = est.deep ? y0 * 0.55 : y0, plas = est.deep ? pl * 2.6 + 3 : pl, E0 = 20; const pts = []; for (let e = 0; e <= yl / E0; e += 0.05) pts.push([e, E0 * e]); const e0 = yl / E0; for (let e = e0; e <= e0 + plas; e += 0.05) pts.push([e, yl + (1 - Math.exp(-(e - e0))) * yl * 0.25]); return { pts, yl, e0, eR: e0 + plas, sR: pts[pts.length - 1][1] }; };
    const sseg = H.seg([['gran', 'Granito'], ['arc', 'Arcilla o marga']], 'gran', (v) => { est.rock = v; drawE(); });
    const dseg = H.seg([[false, 'Cerca de la superficie'], [true, 'A gran profundidad (más presión y temperatura)']], false, (v) => { est.deep = v; drawE(); });
    const ssl = H.slider('Esfuerzo aplicado', 0, 100, 1, est.s, (v) => H.f(v) + ' %', (v) => { est.s = v; drawE(); });
    const eo = H.h('div', { class: 'readouts' }); const e1 = H.ro('Dominio', 'hl'), e2 = H.ro('Qué estructura da', 'wide'); eo.append(e1, e2);
    c3.append(H.h('h3', {}, 'Esfuerzo y deformación: ¿pliegue o falla?'), H.h('p', { class: 'sub' }, 'Curva esquemática esfuerzo-deformación. En el dominio elástico la roca recupera su forma; en el plástico se deforma para siempre; al final, se rompe. Las rocas blandas tienen un dominio plástico amplio y se pliegan; las rígidas se rompen enseguida y se fallan. Con la profundidad, el calor y la presión hacen dúctil incluso al granito.'),
      H.h('div', { class: 'row', style: { gap: '8px', justifyContent: 'flex-start' } }, sseg, dseg), ssl, H.h('div', { class: 'viz' }, cvE), eo);
    el.append(c3);
    const drawE = () => {
      const c = curve(); const maxE = Math.max(9, c.eR + 0.5); const sA = est.s / 100 * c.sR * 1.05;
      let dom, st2, mk; if (sA <= c.yl) { dom = 'Elástico'; st2 = 'Ninguna permanente: si cesa el esfuerzo, la roca recupera su forma.'; mk = [sA / 20, sA]; }
      else if (sA < c.sR) { dom = 'Plástico'; st2 = 'Un pliegue: la roca se dobla y no recupera su forma.'; const p = c.pts.find((q) => q[0] > c.e0 && q[1] >= sA) || c.pts[c.pts.length - 1]; mk = p; }
      else { dom = 'Rotura'; st2 = 'Una fractura: diaclasa si los bloques no se mueven, falla si se desplazan.'; mk = [c.eR, c.sR]; }
      chE.draw({ xMin: 0, xMax: maxE, yMin: 0, yMax: 100, pad: { l: 46 }, xLabel: 'Deformación', yLabel: 'Esfuerzo', xTicks: [], yTicks: [0, 25, 50, 75, 100].map((v) => ({ v, label: '' })),
        bands: [{ x0: 0, x1: c.e0, color: 'rgba(31,111,139,.1)' }, { x0: c.e0, x1: c.eR, color: 'rgba(122,160,86,.12)' }],
        series: [{ pts: c.pts, color: '#1c2836', width: 2.5 }], markers: [{ x: mk[0], y: mk[1], color: dom === 'Rotura' ? '#b0393a' : '#b4531d', label: dom }],
        after: (ctx, X, Y) => { ctx.strokeStyle = '#b0393a'; ctx.lineWidth = 2.5; const x = X(c.eR), y = Y(c.sR); ctx.beginPath(); ctx.moveTo(x - 6, y - 6); ctx.lineTo(x + 6, y + 6); ctx.moveTo(x + 6, y - 6); ctx.lineTo(x - 6, y + 6); ctx.stroke();
          ctx.fillStyle = '#5a6878'; ctx.font = '11px system-ui'; ctx.textAlign = 'center'; ctx.fillText('elástico', X(c.e0 / 2), Y(96)); if (X(c.eR) - X(c.e0) > 60) ctx.fillText('plástico', (X(c.e0) + X(c.eR)) / 2, Y(96)); ctx.fillStyle = '#b0393a'; ctx.fillText('rotura', x, y - 12); } });
      e1.v.textContent = dom; e2.v.innerHTML = `<small>${st2}</small>`;
    };
    drawE();

    el.append(H.selfCheck([
      { q: '¿Qué roca resulta de metamorfizar una caliza?', opts: ['Mármol', 'Cuarcita', 'Pizarra', 'Gneis'], a: 0, ex: ' La calcita recristaliza en granos más grandes; la arenisca de cuarzo da cuarcita.' },
      { q: '¿Cuál es el orden de grado metamórfico creciente de una arcilla?', opts: ['Pizarra, filita, esquisto, gneis', 'Esquisto, pizarra, filita, gneis', 'Gneis, esquisto, filita, pizarra', 'Filita, gneis, pizarra, esquisto'], a: 0, ex: ' El manual lo da al revés: la pizarra es la de menor grado.' },
      { q: 'Junto a un plutón, sin apenas presión, las rocas sufren metamorfismo…', opts: ['De contacto, sin foliación', 'Regional, con foliación', 'De alta presión, típico de subducción', 'De enterramiento, por diagénesis'], a: 0, ex: ' El calor del magma «cuece» la roca de alrededor (aureola de contacto) sin deformarla.' },
      { q: 'En el ciclo de las rocas, ¿qué proceso convierte los sedimentos en roca?', opts: ['La litificación o diagénesis', 'La meteorización y la erosión', 'La cristalización del magma', 'La fusión parcial (anatexis)'], a: 0, ex: ' Compactación y cementación de los sedimentos enterrados.' },
      { q: '¿Por qué las arcillas y margas tienden a dar relieves plegados?', opts: ['Porque tienen un dominio plástico amplio', 'Porque son las rocas más duras', 'Porque se rompen antes de deformarse', 'Porque solo se forman en las cordilleras'], a: 0, ex: ' Con poco esfuerzo pasan al dominio plástico y se doblan sin romperse; el granito, en superficie, se rompe.' },
    ]));
  },
});
