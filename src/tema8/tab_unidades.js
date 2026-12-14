/* ===================== GRANDES UNIDADES ESTRUCTURALES ===================== */
H.tab({
  id: 'unidades', nav: 'Grandes unidades', title: 'Las grandes unidades estructurales',
  init(el) {
    el.append(H.intro('Apartado 1', 'Las grandes unidades estructurales de la corteza',
      'A escala de toda la Tierra hay dos grandes unidades: las <b>cuencas oceánicas</b>, sobre corteza oceánica, y los <b>continentes</b>, sobre corteza continental, que incluyen también la plataforma y el talud sumergidos. Dentro de los continentes se distinguen escudos, plataformas y orógenos.',
      'Manual: apartado 1<br>Figs. 8.1 a 8.3<br>Datos: Hasterok y otros (2022)'));
    el.append(H.fix('las grandes unidades', [
      'Los <b>cañones submarinos</b> no son propios de los bordes de tipo pacífico: los hay en todos los márgenes (el de Capbreton, en el golfo de Vizcaya, o el del Hudson, en el Atlántico). Los <b>arrecifes de barrera</b> dependen del clima y de la luz, no del tipo de margen: la Gran Barrera de Australia está en un margen pasivo.',
      'En los bordes activos hay dos variantes: con <b>arco insular</b> y cuenca marginal (Japón, las Marianas) y de <b>tipo andino</b>, con la cordillera y los volcanes sobre el propio continente (Chile, Perú).',
      'Los márgenes de tipo atlántico son <b>pasivos</b> porque no coinciden con un límite de placa y apenas tienen terremotos; pero sí se mueven: se hunden lentamente (subsidencia) bajo el peso de los sedimentos.',
      'Precisión: hoy se suele dar a las dorsales una longitud de unos <b>65 000 km</b>.',
      'En el apartado 1.2.4, el magma que asciende en los puntos calientes no va «empujando a la corteza» como si fueran «coladas basálticas»: las coladas son la lava ya en superficie. Además, la mayoría de los volcanes no está en puntos calientes, sino en los límites de placa (zonas de subducción y dorsales).',
      'Precisión: los núcleos arcaicos de los cratones tienen más de <b>2500 millones de años</b>, el final del Arcaico; muchos cratones incluyen además rocas del Proterozoico inferior.',
    ]));
    el.append(H.html(`<p class="small">La edad del fondo oceánico, los perfiles de las dorsales y la hipsometría de la Tierra están en el tema 7: ${T8.link7('fondo', 'Tema 7a · El fondo oceánico', 'a')}.</p>`));

    /* ---------- 1. perfil ideal de una cuenca oceánica (fig. 8.2) ---------- */
    const PARTS = [
      ['a', 'Plataforma continental', 0, 70, 'Prolongación sumergida del continente, hasta unos 200 m de profundidad, con pendientes de en torno al 1 por mil. Rica en pesca e hidrocarburos.'],
      ['b', 'Talud continental', 70, 120, 'Pendiente más fuerte (en torno al 1 por 40): es el borde real del continente. Lo cortan los cañones submarinos.'],
      ['c', 'Llanura abisal', 170, 420, 'Fondo casi plano, entre 4000 y 6000 m, porque los sedimentos tapan el relieve volcánico de debajo.'],
      ['d', 'Colinas submarinas', 420, 520, 'Relieves volcánicos que asoman sobre la llanura abisal; algunos llegan a ser islas o atolones.'],
      ['e', 'Guyot', 520, 600, 'Monte submarino volcánico de cima plana: la erosión del oleaje lo arrasó cuando estaba en superficie y después se hundió.'],
      ['f', 'Dorsal oceánica', 600, 900, 'Cordillera submarina por la que se crea corteza oceánica. En las de expansión lenta, como la atlántica, tiene un valle central (rift).'],
      ['g', 'Fosa oceánica', 1000, 1080, 'Donde una placa oceánica se hunde bajo otra: las mayores profundidades (más de 10 000 m en las Marianas).'],
      ['h', 'Arco insular', 1080, 1160, 'Cadena de islas volcánicas sobre la zona de subducción.'],
      ['i', 'Cuenca marginal', 1160, 1260, 'Mar entre el arco y el continente (mar del Japón, mar de China).'],
    ];
    const prof = (x) => {
      if (x < 70) return -20 - x * 2.6;
      if (x < 120) return -200 - (x - 70) / 50 * 2600;
      if (x < 170) return -2800 - (x - 120) / 50 * 1700 + 300 * Math.sin((x - 120) / 50 * Math.PI) * 0;
      if (x < 420) return -4500 - (x - 170) * 1.2 + 25 * Math.sin(x / 7);
      if (x < 520) return -4800 + 900 * Math.max(0, Math.sin((x - 420) / 100 * Math.PI * 2)) ** 2;
      if (x < 600) { const u = (x - 520) / 80; return u > 0.3 && u < 0.7 ? -1600 : u <= 0.3 ? -4800 + 3200 * (u / 0.3) : -1600 - 3200 * ((u - 0.7) / 0.3); }
      if (x < 900) { const u = (x - 750) / 150, b = -2600 - 2100 * Math.abs(u) ** 1.3 + 120 * Math.sin(x / 4); return Math.abs(x - 750) < 12 ? b - 1300 * (1 - Math.abs(x - 750) / 12) : b; }
      if (x < 1000) return -4700 - (x - 900) * 3;
      if (x < 1040) return -5000 - (x - 1000) / 40 * 5800;
      if (x < 1080) return -10800 + (x - 1040) / 40 * 8000;
      if (x < 1160) { const u = (x - 1120) / 40; return -2800 + 3600 * Math.max(0, 1 - u * u) ** 1.5; }
      if (x < 1260) return -3200 + 400 * Math.sin((x - 1160) / 100 * Math.PI) - 0;
      return -1200 + (x - 1260) * 40;
    };
    const S = { p: null };
    const cv = H.h('canvas', { role: 'img', 'aria-label': 'Perfil ideal de una cuenca oceánica' });
    const desc = H.h('p', { class: 'small', 'aria-live': 'polite' }, 'Pulsa una letra para ver qué es cada parte.');
    const pr = H.autoCanvas(cv, (w) => Math.min(300, Math.max(200, w * 0.3)), (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h); const X = (x) => 52 + x / 1320 * (w - 62), Y = (z) => 14 + (1500 - z) / 13000 * (h - 30);
      ctx.fillStyle = '#e6f0f5'; ctx.fillRect(X(0), Y(0), X(1320) - X(0), Y(-11500) - Y(0));
      ctx.beginPath(); ctx.moveTo(X(0), Y(-11500)); for (let x = 0; x <= 1320; x += 1) ctx.lineTo(X(x), Y(Math.min(prof(x), x < 2 ? 300 : 1e9))); ctx.lineTo(X(1320), Y(-11500)); ctx.closePath();
      ctx.fillStyle = '#c8b89c'; ctx.fill(); ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#c8b89c'; ctx.fillRect(X(0), Y(400), X(30) - X(0), Y(-20) - Y(400)); ctx.fillRect(X(1300), Y(400), X(1320) - X(1300), Y(-400) - Y(400));
      ctx.strokeStyle = '#1f6f8b'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(1320), Y(0)); ctx.stroke();
      ctx.fillStyle = '#1c2836'; ctx.font = '10px system-ui'; ctx.textAlign = 'right';
      for (const z of [0, -2000, -4000, -6000, -8000, -10000]) { ctx.fillText(H.f(Math.abs(z)), X(0) - 4, Y(z) + 3); ctx.strokeStyle = 'rgba(28,40,54,.12)'; ctx.beginPath(); ctx.moveTo(X(0), Y(z)); ctx.lineTo(X(1320), Y(z)); ctx.stroke(); }
      ctx.save(); ctx.translate(10, Y(-5000)); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText('Profundidad (m)', 0, 0); ctx.restore();
      for (const [k, n, a, b] of PARTS) {
        const xm = (a + b) / 2, sel = S.p === k; let zt = -1e9; for (let x = a; x <= b; x += 2) zt = Math.max(zt, prof(x));
        if (sel) { ctx.fillStyle = 'rgba(180,83,29,.16)'; ctx.fillRect(X(a), Y(1500), X(b) - X(a), Y(-11500) - Y(1500)); }
        T8.tag(ctx, X(xm), Math.max(2, Y(Math.max(zt, 0)) - 26), sel ? `${k}) ${n}` : k, { size: sel ? 11 : 10.5, bold: true, color: sel ? '#7a2f10' : '#1c2836' });
      }
      ctx.fillStyle = '#1c2836'; ctx.font = '10px system-ui'; ctx.textAlign = 'left'; ctx.fillText('Continente', X(2), Y(400) + 22); ctx.textAlign = 'right'; ctx.fillText('Continente', X(1318), Y(400) + 22);
      ctx.textAlign = 'center'; ctx.fillText('← margen pasivo (atlántico)', X(200), h - 4); ctx.fillText('margen activo (pacífico) →', X(1120), h - 4);
    });
    const seg = H.h('div', { class: 'seg', role: 'group', 'aria-label': 'Partes del perfil', style: { flexWrap: 'wrap' } });
    for (const [k, n, , , t] of PARTS) seg.append(H.h('button', { type: 'button', 'aria-pressed': 'false', onclick: (e) => { S.p = k; seg.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget)); desc.innerHTML = `<b>${k}) ${n}.</b> ${t}`; cv.setAttribute('aria-label', `Perfil ideal de una cuenca oceánica; resaltada: ${n.toLowerCase()}. ${t}`); pr.redraw(); } }, `${k}) ${n}`));
    el.append(H.h('div', { class: 'card' }, H.h('h3', {}, 'Perfil ideal de una cuenca oceánica (fig. 8.2)'),
      H.h('p', { class: 'sub' }, 'De izquierda a derecha: un margen continental pasivo, la llanura abisal, una dorsal y un margen activo con fosa, arco insular y cuenca marginal. Profundidades reales; distancias muy acortadas.'),
      seg, H.h('div', { class: 'viz framed', style: { marginTop: '6px' } }, cv), desc));

    /* ---------- 2. perfiles reales (ETOPO 2022, exportados con GEE) ---------- */
    const PR = typeof PERF8 !== 'undefined' && PERF8 && Object.keys(PERF8).length ? PERF8 : null;
    const c2 = H.h('div', { class: 'card' }, H.h('h3', {}, 'Perfiles reales del fondo oceánico'));
    if (!PR) c2.append(H.h('p', { class: 'small' }, 'Los perfiles reales (Galicia, Cantábrico, Japón, Marianas, Chile, dorsal atlántica y Hawái) se añadirán en cuanto estén los datos de relieve.'));
    else {
      const keys = Object.keys(PR); const S2 = { k: keys[0] };
      const cvP = H.h('canvas', { role: 'img', 'aria-label': 'Perfil real del fondo oceánico' });
      const inf = H.h('p', { class: 'small', 'aria-live': 'polite' });
      const sg = H.seg(keys.map((k) => [k, PR[k].n]), S2.k, (v) => { S2.k = v; pp.redraw(); });
      const pp = H.autoCanvas(cvP, (w) => Math.min(280, Math.max(190, w * 0.3)), (ctx, w, h) => {
        const p = PR[S2.k], d = p.d; ctx.clearRect(0, 0, w, h); let lo = 0, hi = 0; for (const [, z] of d) { lo = Math.min(lo, z); hi = Math.max(hi, z); } lo = Math.floor(lo / 1000) * 1000 - 500; hi = Math.max(500, hi + 300);
        const km = d[d.length - 1][0], X = (x) => 40 + x / km * (w - 50), Y = (z) => 10 + (hi - z) / (hi - lo) * (h - 32);
        ctx.fillStyle = '#e6f0f5'; ctx.fillRect(X(0), Y(0), X(km) - X(0), Y(lo) - Y(0));
        ctx.beginPath(); ctx.moveTo(X(0), Y(lo)); for (const [x, z] of d) ctx.lineTo(X(x), Y(z)); ctx.lineTo(X(km), Y(lo)); ctx.closePath(); ctx.fillStyle = '#c8b89c'; ctx.fill(); ctx.strokeStyle = '#1c2836'; ctx.stroke();
        ctx.fillStyle = '#1c2836'; ctx.font = '10px system-ui'; ctx.textAlign = 'right';
        for (let z = Math.ceil(lo / 2000) * 2000; z <= hi; z += 2000) ctx.fillText(H.f(z), X(0) - 3, Y(z) + 3);
        ctx.textAlign = 'center'; for (let x = 0; x <= km; x += km > 1500 ? 500 : 200) ctx.fillText(H.f(x) + ' km', X(x), h - 6);
        let zmin = d[0]; for (const q of d) if (q[1] < zmin[1]) zmin = q; T8.tag(ctx, X(zmin[0]), Y(zmin[1]) - 26, `${H.f(zmin[1])} m`, { line: [X(zmin[0]), Y(zmin[1])], size: 10 });
        inf.innerHTML = `${p.t} Punto más profundo: ${H.f(-zmin[1])} m.`; cvP.setAttribute('aria-label', `Perfil real: ${p.n}. ${p.t} Punto más profundo ${H.f(-zmin[1])} m.`);
      });
      c2.append(H.h('p', { class: 'sub' }, 'Perfiles extraídos del modelo de relieve ETOPO de la NOAA. Exageración vertical muy grande.'), sg, H.h('div', { class: 'viz framed', style: { marginTop: '6px' } }, cvP), inf);
    }
    if (PR) el.append(c2);

    /* ---------- 3. mapa de unidades de los continentes ---------- */
    const CL = {
      E: ['Escudos', '#b4531d', 'Zócalo precámbrico de rocas cristalinas que aflora en superficie (Canadá, Báltico, Brasil, África).'],
      P: ['Plataformas', '#c59d2e', 'Cratón cubierto por una cobertera sedimentaria horizontal (llanura rusa, Grandes Llanuras).'],
      C: ['Cuencas sedimentarias', '#d2b679', 'Grandes depresiones rellenas de sedimentos (cuencas del Duero, del Ebro o del Guadalquivir; Paraná, Congo).'],
      A: ['Orógenos antiguos', '#6b8e5a', 'Cordilleras paleozoicas o más antiguas, arrasadas y rejuvenecidas: Macizo Ibérico, Apalaches, Urales.'],
      O: ['Orógenos recientes', '#2f5d43', 'Cordilleras alpinas y andinas, aún activas: Alpes, Pirineos, Béticas, Himalaya, Andes, Rocosas.'],
      V: ['Arcos volcánicos', '#a33b3b', 'Cadenas volcánicas sobre zonas de subducción (Japón, Indonesia, Antillas Menores).'],
      R: ['Rifts', '#6b4f8f', 'Fosas de extensión continental: Rift de África oriental, fosa del Rin.'],
      M: ['Grandes provincias magmáticas', '#5b5458', 'Apilamientos de coladas basálticas: trapps del Decán y de Siberia, basaltos del Columbia.'],
      S: ['Márgenes pasivos', '#3d6b8f', 'Bordes continentales sumergidos de tipo atlántico, con potentes rellenos sedimentarios.'],
    };
    const D2R = Math.PI / 180;
    const area = {}; let atot = 0;
    for (const [k, , , r] of PROV8) { let a = 0; for (let i = 0; i < r.length - 2; i += 2) { const x1 = r[i] * D2R, y1 = Math.sin(r[i + 1] * D2R), x2 = r[i + 2] * D2R, y2 = Math.sin(r[i + 3] * D2R); a += x1 * y2 - x2 * y1; } a = Math.abs(a) / 2 * 6371 * 6371; area[k] = (area[k] || 0) + a; atot += a; }
    const S3 = { f: 'todas' };
    const cvM = H.h('canvas', { role: 'img', 'aria-label': 'Mapa de las unidades estructurales de los continentes' });
    const map = T7.map(cvM, { bbox: [-180, 180, -60, 82], grid: 30, rasterW: 720, coast: true,
      after: (ctx, P) => {
        for (const [k, , , r] of PROV8) {
          const on = S3.f === 'todas' || S3.f === k; ctx.beginPath(); let px = null;
          for (let i = 0; i < r.length; i += 2) { const x = P.X(r[i]), y = P.Y(r[i + 1]); if (px == null || Math.abs(x - px) > P.w / 2) ctx.moveTo(x, y); else ctx.lineTo(x, y); px = x; }
          ctx.closePath(); ctx.fillStyle = on ? T8.hexA(CL[k][1], S3.f === 'todas' ? 0.78 : 0.92) : 'rgba(200,200,200,.35)'; ctx.fill();
          if (on && S3.f !== 'todas') { ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 0.8; ctx.stroke(); }
        }
        T7.drawCoast(ctx, P, { color: 'rgba(28,40,54,.6)', width: 0.6 });
      } });
    const ins = (lat, lon, r) => { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const xi = r[i], yi = r[i + 1], xj = r[j], yj = r[j + 1]; if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) c = !c; } return c; };
    T7.hover(cvM, map, (lat, lon) => { for (const [k, n, o, r] of PROV8) if (ins(lat, lon, r)) return `<b>${n}</b><br>${CL[k][0]}${o && o !== 'none' && (k === 'A' || k === 'O') ? ` · última orogenia: ${o}` : ''}`; return null; });
    const inf3 = H.h('p', { class: 'small', 'aria-live': 'polite' });
    const segM = H.h('div', { class: 'seg', role: 'group', 'aria-label': 'Unidad que se destaca', style: { flexWrap: 'wrap' } });
    const pick = (f) => { S3.f = f; segM.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === f)); inf3.innerHTML = f === 'todas' ? 'Todas las unidades a la vez. Elige una para destacarla y ver su descripción.' : `<b>${CL[f][0]}</b> (${H.f(area[f] / atot * 100, 0)} % de la corteza continental cartografiada). ${CL[f][2]}`; cvM.setAttribute('aria-label', `Mapa de las unidades estructurales de los continentes. ${f === 'todas' ? 'Se muestran todas.' : 'Destacadas: ' + CL[f][0].toLowerCase() + '.'}`); map.redraw(); };
    segM.append(H.h('button', { type: 'button', 'data-f': 'todas', 'aria-pressed': 'true', onclick: () => pick('todas') }, 'Todas'));
    for (const k of Object.keys(CL)) { const sw = H.h('span', { 'aria-hidden': 'true', style: { display: 'inline-block', width: '11px', height: '11px', borderRadius: '2px', background: CL[k][1], marginRight: '5px', verticalAlign: '-1px' } }); segM.append(H.h('button', { type: 'button', 'data-f': k, 'aria-pressed': 'false', onclick: () => pick(k) }, sw, CL[k][0])); }
    const rows = Object.keys(CL).sort((a, b) => area[b] - area[a]).map((k) => `<tr><td><span aria-hidden="true" style="display:inline-block;width:11px;height:11px;border-radius:2px;background:${CL[k][1]};margin-right:6px"></span>${CL[k][0]}</td><td style="text-align:right">${H.f(area[k] / 1e6, 1)}</td><td style="text-align:right">${H.f(area[k] / atot * 100, 0)} %</td></tr>`).join('');
    el.append(H.h('div', { class: 'card' }, H.h('h3', {}, 'Escudos, plataformas y orógenos (fig. 8.3)'),
      H.h('p', { class: 'sub' }, 'Las provincias geológicas de los continentes, agrupadas según las unidades del manual. Elige una unidad para destacarla; pasa el puntero por el mapa para ver el nombre de cada provincia.'),
      segM, H.h('div', { class: 'viz framed', style: { marginTop: '6px' } }, cvM), inf3,
      H.html(`<details><summary>Superficie de cada unidad (tabla)</summary><div style="overflow-x:auto"><table class="t"><thead><tr><th>Unidad</th><th style="text-align:right">Millones de km²</th><th style="text-align:right">Proporción</th></tr></thead><tbody>${rows}</tbody></table></div><p class="hint">Calculado sobre los polígonos simplificados del mapa; incluye la parte sumergida de los continentes. Valores aproximados.</p></details>`),
      H.html('<p class="hint">Datos: D. Hasterok y otros (2022), «New maps of global geological provinces and tectonic plates», <i>Earth-Science Reviews</i> 231, 104069 (CC BY 4.0). Agrupación propia en las unidades del manual.</p>')));
    pick('todas');

    el.append(H.html(`<div class="card"><h3>En la península Ibérica</h3><p>En la Península no hay escudos. El <b>Macizo Ibérico</b>, en el oeste, es un orógeno antiguo (varisco) arrasado que hace de zócalo; sobre él se rellenaron las <b>cuencas cenozoicas</b> del Duero y del Tajo, con relieves horizontales y cuestas. El Ebro y el Guadalquivir son <b>cuencas de antepaís</b> de los orógenos alpinos (Pirineos, Cordillera Ibérica, Béticas y montes vascos), que tienen los relieves plegados. El volcanismo aparece en Canarias, la Garrotxa (Olot), el Campo de Calatrava, Cabo de Gata y Murcia.</p><p class="hint">El mapa mundial, a su escala, incluye en el Macizo Ibérico las cuencas de la Meseta.</p></div>`));
    el.append(H.selfCheck([
      { q: '¿Qué parte del fondo marino es estructuralmente continental?', opts: ['La plataforma y el talud continentales', 'La llanura abisal y las colinas submarinas', 'Las dorsales oceánicas y su valle central', 'Las fosas y los arcos de islas volcánicas'], a: 0, ex: ' Son la prolongación sumergida del continente.' },
      { q: 'Un escudo es…', opts: ['Un área de zócalo precámbrico que aflora en superficie', 'Un cratón cubierto por sedimentos horizontales', 'Una cordillera plegada en la orogenia alpina', 'Un volcán de pendientes suaves'], a: 0, ex: ' Si el zócalo está cubierto por sedimentos horizontales, es una plataforma.' },
      { q: 'Las fosas oceánicas se encuentran…', opts: ['En los bordes activos, junto a las zonas de subducción', 'En el centro de las dorsales, en su valle central de rift', 'Al pie del talud de los márgenes pasivos', 'En medio de las llanuras abisales más antiguas'], a: 0, ex: ' Allí se alcanzan las mayores profundidades.' },
      { q: 'Un guyot es…', opts: ['Un monte submarino volcánico de cima plana', 'Un cañón que corta el talud continental', 'El valle central de una dorsal', 'Un arrecife de coral alrededor de una isla'], a: 0, ex: ' La cima se arrasó cuando estaba en superficie y después se hundió.' },
      { q: 'El Macizo Ibérico es…', opts: ['Un orógeno antiguo (varisco) arrasado', 'Un orógeno alpino todavía activo', 'Un escudo precámbrico sin cobertera', 'Una gran provincia magmática basáltica'], a: 0, ex: ' Plegado hace unos 300 millones de años; sus relieves son apalachenses y fallados.' },
    ]));
  },
});
