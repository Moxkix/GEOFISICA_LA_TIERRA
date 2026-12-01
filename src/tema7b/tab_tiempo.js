/* ===================== EL TIEMPO GEOLÓGICO ===================== */
H.tab({
  id: 'tiempo', nav: 'Tiempo geológico', title: 'El tiempo geológico',
  init(el) {
    el.append(H.intro('Unidades espacio-temporales · 3', 'El tiempo geológico: la escala, los relojes y el orden de los sucesos',
      'La historia de la Tierra se divide en eones, eras, períodos y épocas, con fechas que la Comisión Internacional de Estratigrafía revisa cada año. Explora la escala, compara sus fechas con las del manual, pon en marcha un reloj radiactivo y ordena los sucesos de un corte geológico.',
      'Manual: apartado 3<br>Cuadros 7.1, 7.2 y 7.3<br>Carta ICS v. 2026/06'));
    el.append(H.fix('el tiempo geológico', [
      'La vida no es exclusiva del Fanerozoico: hay estromatolitos de hace unos 3480 Ma. «Fanerozoico» significa «vida visible» (con conchas y esqueletos), y el término «Azoico», sin vida, ya no se usa.',
      'La unidad mayor no es la era, sino el <b>eón</b> (eonotema): Hádico, Arcaico, Proterozoico y Fanerozoico. El Precámbrico no es una era, sino un nombre informal para los tres primeros eones.',
      'El cuadro 7.3 tiene las fechas de hace medio siglo. Hoy (ICS, 2026): base del Cuaternario, 2,58 Ma (no 1); del Paleógeno, 66,0 Ma (no 70, y falta el Paleoceno); del Cretácico, 143,1; del Jurásico, 201,4; del Triásico, 251,9; del Pérmico, 298,9; del Cámbrico, 538,8 (no 600). Las rocas más antiguas tienen unos 4030 Ma (no 3100); la Tierra, unos 4540, y el sistema solar, 4567, la fecha que la escala toma como comienzo del Hádico.',
      'La lista de isótopos del manual mezcla los «padres» y los «hijos» y el cesio-137. La datación usa <b>pares</b>: uranio-plomo, potasio-argón, rubidio-estroncio, carbono-14 (solo hasta unos 50 000 años). El cesio-137 es artificial (ensayos nucleares) y solo sirve para fechar sedimentos de los últimos setenta años.',
      'El Terciario ya no es una unidad formal: se divide en Paleógeno y Neógeno. Los períodos no se definen por «perturbaciones de la corteza», sino por un estratotipo, el «clavo de oro» (GSSP), casi siempre con un cambio en los fósiles.',
      'Hitos de vida del cuadro 7.3: los primeros vertebrados son del Cámbrico (no del Ordovícico), las primeras plantas terrestres del Ordovícico (no del Silúrico), los primeros mamíferos del Triásico superior (no del Jurásico) y el género <i>Homo</i> tiene unos 2,8 Ma (no 1).',
    ]));
    const EONS = [['Hádico', 4031, 4567, [174, 2, 126]], ['Arcaico', 2500, 4031, [240, 4, 127]], ['Proterozoico', 538.8, 2500, [247, 53, 99]], ['Fanerozoico', 0, 538.8, [154, 217, 221]]];
    const ERAS = [['Eoarcaico', 3600, 4031, [218, 3, 127]], ['Paleoarcaico', 3200, 3600, [244, 68, 159]], ['Mesoarcaico', 2800, 3200, [247, 104, 169]], ['Neoarcaico', 2500, 2800, [249, 155, 193]],
      ['Paleoproterozoico', 1600, 2500, [247, 67, 112]], ['Mesoproterozoico', 1000, 1600, [253, 180, 98]], ['Neoproterozoico', 538.8, 1000, [254, 179, 66]],
      ['Paleozoico', 251.902, 538.8, [153, 192, 141]], ['Mesozoico', 66.0, 251.902, [103, 197, 202]], ['Cenozoico', 0, 66.0, [242, 249, 29]]];
    const PER = T7.PERIODS.filter((p) => p[1] < 540).map((p) => [p[0], p[1], p[2], p[3]]);
    const EPO = [['Paleoceno', 56.0, 66.0, [253, 167, 95]], ['Eoceno', 33.9, 56.0, [253, 180, 108]], ['Oligoceno', 23.04, 33.9, [254, 192, 122]], ['Mioceno', 5.333, 23.04, [255, 255, 0]], ['Plioceno', 2.58, 5.333, [255, 255, 153]], ['Pleistoceno', 0.0117, 2.58, [255, 242, 174]], ['Holoceno', 0, 0.0117, [254, 242, 224]]];
    const MAN = { Cuaternario: 1, Neógeno: 25, Paleógeno: 70, Cretácico: 135, Jurásico: 180, Triásico: 225, Pérmico: 270, Carbonífero: 350, Devónico: 400, Silúrico: 440, Ordovícico: 500, Cámbrico: 600, Plioceno: 11, Mioceno: 25, Oligoceno: 40, Eoceno: 70, Proterozoico: 2600, Fanerozoico: 600 };
    const ETY = { Cámbrico: 'De Cambria, nombre latino medieval del País de Gales.', Ordovícico: 'De los ordovicos, un pueblo celta del norte de Gales.', Silúrico: 'De los siluros, un pueblo celta del sur de Gales.', Devónico: 'Del condado de Devon (Inglaterra).',
      Carbonífero: 'De los grandes yacimientos de carbón de esa edad.', Pérmico: 'De la región de Perm (Rusia).', Triásico: 'De la división en tres de las rocas de esa edad en Alemania.', Jurásico: 'De los montes del Jura (Francia y Suiza).', Cretácico: 'De la creta (latín <i>creta</i>), una caliza blanca muy fina.',
      Paleógeno: '«Nacido antiguo».', Neógeno: '«Nacido nuevo».', Cuaternario: 'Resto de la vieja división en Primario, Secundario, Terciario y Cuaternario.' };
    const EVENTS = [[3480, 'Estromatolitos más antiguos', 'v'], [2400, 'Gran Oxidación: el oxígeno entra en la atmósfera', 'v'], [575, 'Fauna de Ediacara, los primeros animales grandes', 'v'], [538.8, 'Explosión cámbrica: animales con concha', 'v'],
      [518, 'Primeros vertebrados (peces sin mandíbulas)', 'v'], [470, 'Primeras plantas terrestres', 'v'], [375, 'Primeros tetrápodos', 'v'], [312, 'Primeros reptiles', 'v'], [251.9, 'Extinción del final del Pérmico, la mayor', 'x'], [233, 'Primeros dinosaurios', 'v'],
      [210, 'Primeros mamíferos (mamaliaformes)', 'v'], [150, 'Archaeopteryx, ave primitiva', 'v'], [66.0, 'Extinción de los dinosaurios no avianos', 'x'], [2.8, 'Género Homo', 'v'], [0.3, 'Homo sapiens', 'v'],
      [4030, 'Rocas más antiguas (gneis de Acasta)', 'g'], [335, 'Se forma Pangea', 'g'], [200, 'Pangea empieza a romperse', 'g']];
    const ORO = [['Orogenia caledoniana', 390, 490], ['Orogenia varisca (hercínica)', 280, 380], ['Orogenia alpina', 0, 100]];
    const VIEWS = [['all', 'Toda la historia', 4567], ['fan', 'Fanerozoico', 540], ['mz', 'Mesozoico y Cenozoico', 252], ['cz', 'Cenozoico', 66], ['q', 'Últimos 3 Ma', 3]];
    const S = { v: 'fan', sel: null, man: false };
    const card = H.h('div', { class: 'card' });
    const cv = H.h('canvas');
    const vseg = H.seg(VIEWS.map(([k, l]) => [k, l]), S.v, (v) => { S.v = v; sc.redraw(); });
    const mchk = H.h('label', { class: 'chk' }, H.h('input', { type: 'checkbox', onchange: (e) => { S.man = e.target.checked; sc.redraw(); } }), 'Comparar con las fechas del cuadro 7.3');
    const info = H.h('div', { class: 'readouts' }); const i1 = H.ro('Unidad', 'hl wide'), i2 = H.ro('Desde hace'), i3 = H.ro('Duración'), i4 = H.ro('En el «año geológico»'), i5 = H.ro('Qué pasó', 'wide');
    info.append(i1, i2, i3, i4, i5);
    card.append(H.h('h3', {}, 'La escala del tiempo geológico'), H.h('p', { class: 'sub' }, 'Cada fila es un nivel de la jerarquía: eón, era, período y época. Pulsa una unidad para ver sus datos. El «año geológico» comprime en un año los 4567 millones de años de la escala, desde la formación del sistema solar: el 1 de enero se forma el planeta y la medianoche del 31 de diciembre es hoy.'),
      H.h('div', { class: 'row', style: { justifyContent: 'space-between', gap: '8px' } }, vseg, mchk), H.h('div', { class: 'viz framed', style: { marginTop: '8px' } }, cv), info);
    el.append(card);
    const yearOf = (t) => { const f = 1 - t / 4567, d = new Date(Date.UTC(2025, 0, 1) + f * 365 * 864e5); const hh = d.getUTCHours(), mm = d.getUTCMinutes(); return `${d.getUTCDate()} de ${H.MESES[d.getUTCMonth()]}${f > 0.98 ? `, ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}` : ''}`; };
    let boxes = [];
    const sc = H.autoCanvas(cv, () => 4 * 34 + 6 + 36 + 6 * 13 + 34, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h); boxes = [];
      const V = VIEWS.find((x) => x[0] === S.v), T0 = V[2], L = 8, R = w - 8, X = (t) => R - t / T0 * (R - L);
      const rows = [['Eón', EONS], ['Era', ERAS], ['Período', PER], ['Época', EPO]];
      const rh = 34, top = 6; let y = top;
      for (const [nm, U] of rows) {
        ctx.font = '11px system-ui';
        for (const u of U) {
          const [n, a, b, c] = u; if (a >= T0) continue; const x0 = X(Math.min(b, T0)), x1 = X(a); if (x1 - x0 < 0.5) continue;
          ctx.fillStyle = T7.css(c); ctx.fillRect(x0, y, x1 - x0, rh - 2); ctx.strokeStyle = S.sel === n ? '#1c2836' : 'rgba(255,255,255,.8)'; ctx.lineWidth = S.sel === n ? 2.5 : 1; ctx.strokeRect(x0, y, x1 - x0, rh - 2);
          const lab = x1 - x0 > ctx.measureText(n).width + 8 ? n : x1 - x0 > 26 ? n.slice(0, 3) + '.' : '';
          ctx.fillStyle = '#1c2836'; ctx.font = '11px system-ui'; ctx.textAlign = 'center'; ctx.fillText(lab, (x0 + x1) / 2, y + rh / 2 + 3);
          boxes.push([x0, y, x1, y + rh, u, nm]);
        }
        y += rh;
      }
      // eje de tiempo
      ctx.strokeStyle = '#1c2836'; ctx.beginPath(); ctx.moveTo(L, y + 4); ctx.lineTo(R, y + 4); ctx.stroke();
      const step = T0 > 2000 ? 500 : T0 > 300 ? 50 : T0 > 100 ? 25 : T0 > 10 ? 10 : 0.5;
      ctx.fillStyle = '#5a6878'; ctx.font = '10px system-ui'; ctx.textAlign = 'center';
      for (let t = 0; t <= T0 + 1e-9; t += step) { const x = X(t); ctx.fillRect(x, y + 4, 1, 5); if (w > 500 || (t / step) % 2 === 0) ctx.fillText(H.f(t, step < 1 ? 1 : 0), x, y + 19); }
      ctx.textAlign = 'right'; ctx.fillText('millones de años', R, y + 32);
      // sucesos: cada rótulo baja al primer carril libre; si no cabe, solo se dibuja la marca
      const ye = y + 36, NL = 6, LH = 13, lanes = Array.from({ length: NL }, () => []), lines = [];
      ctx.font = '10px system-ui';
      for (const [t, n, k] of EVENTS.filter((e) => e[0] <= T0).sort((a, b) => b[0] - a[0])) {
        const x = X(t), tw = ctx.measureText(n).width, rt = x + 3 + tw > w - 4, x0 = rt ? Math.max(2, x - 3 - tw) : x + 3, x1 = x0 + tw;
        const col = k === 'x' ? '#b0393a' : k === 'g' ? '#7a4b2a' : '#2d7a4c';
        let L = 0;
        const free = (j) => !lanes[j].some(([a, b]) => x1 + 6 > a && x0 - 6 < b);
        while (L < NL && !free(L)) L++;
        ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1;
        if (L >= NL) { ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.lineTo(x, y + 12); ctx.stroke(); continue; }
        lanes[L].push([x0, x1]); lines.push([x, L, n, x0, col]);
        ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.lineTo(x, ye + L * LH + 2); ctx.stroke();
      }
      ctx.textAlign = 'left'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.92)';
      for (const [, L, n, x0, col] of lines) { ctx.strokeText(n, x0, ye + 10 + L * LH); ctx.fillStyle = col; ctx.fillText(n, x0, ye + 10 + L * LH); }
      ctx.lineWidth = 1;
      // orogenias
      const yo = h - 16; for (const [n, a, b] of ORO) { if (a >= T0) continue; const x0 = X(Math.min(b, T0)), x1 = X(a); ctx.fillStyle = 'rgba(122,75,42,.25)'; ctx.fillRect(x0, yo - 9, x1 - x0, 12); ctx.fillStyle = '#7a4b2a'; ctx.textAlign = 'center'; if (x1 - x0 > 60) ctx.fillText(n, (x0 + x1) / 2, yo); }
      // fechas del manual
      if (S.man) {
        ctx.save(); ctx.strokeStyle = '#b0393a'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.5; ctx.fillStyle = '#b0393a'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center';
        for (const [n, t] of Object.entries(MAN)) { if (t > T0) continue; const r = ['Plioceno', 'Mioceno', 'Oligoceno', 'Eoceno'].includes(n) ? 3 : ['Fanerozoico', 'Proterozoico'].includes(n) ? 0 : 2; const x = X(t); const yy = top + r * rh; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x, yy + rh - 2); ctx.stroke(); const lb = H.f(t), tw = ctx.measureText(lb).width + 6; ctx.fillStyle = '#fff'; ctx.fillRect(x - tw / 2, yy + 1, tw, 12); ctx.fillStyle = '#b0393a'; ctx.fillText(lb, x, yy + 11); }
        ctx.restore();
      }
    });
    const show = (u, nm) => {
      const [n, a, b] = u; S.sel = n; sc.redraw();
      i1.v.innerHTML = `${n} <small>· ${nm.toLowerCase()}</small>`; i2.v.innerHTML = `${H.f(b, b < 10 ? 2 : 1)} <small>hasta ${H.f(a, a < 10 ? 3 : 1)} Ma</small>`;
      i3.v.innerHTML = `${H.f(b - a, b - a < 10 ? 2 : 0)} <small>millones de años</small>`; i4.v.innerHTML = `<small>del ${yearOf(b)} al ${a < 0.001 ? '31 de diciembre a medianoche' : yearOf(a)}</small>`;
      const m = MAN[n]; const ev = EVENTS.filter((e) => e[0] <= b && e[0] >= a).map((e) => e[1]);
      i5.v.innerHTML = `<small>${ETY[n] ? 'Nombre: ' + ETY[n] + ' ' : ''}${ev.length ? 'Sucesos: ' + ev.join('; ') + '. ' : ''}${m ? `<b>Cuadro 7.3: comienza hace ${H.f(m)} Ma; hoy, ${H.f(b, b < 10 ? 2 : 1)} Ma.</b>` : ''}</small>`;
    };
    const pick = (e) => { const [x, y] = sc.pos(e); const b = boxes.find(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1); if (b) show(b[4], b[5]); };
    cv.addEventListener('click', pick);
    show(PER.find((p) => p[0] === 'Cretácico'), 'Período');

    /* ---------- reloj radiactivo ---------- */
    const c2 = H.h('div', { class: 'card' });
    const ISO = { c14: ['Carbono-14 → nitrógeno-14', 5730e-6, 'restos orgánicos de hasta unos 50 000 años'], k40: ['Potasio-40 → argón-40', 1250, 'rocas volcánicas de más de unos 100 000 años'], u238: ['Uranio-238 → plomo-206', 4468, 'circones de rocas de millones a miles de millones de años'], rb87: ['Rubidio-87 → estroncio-87', 49600, 'rocas antiguas, de cientos a miles de millones de años'] };
    const rs = { iso: 'k40', hl: 1 };
    const cvR = H.h('canvas');
    const iseg = H.seg(Object.entries(ISO).map(([k, v]) => [k, v[0].split(' →')[0]]), rs.iso, (v) => { rs.iso = v; rc.redraw(); rro(); });
    const hsl = H.slider('Tiempo transcurrido', 0, 5, 0.05, rs.hl, (v) => H.f(v, 2) + ' semividas', (v) => { rs.hl = v; rc.redraw(); rro(); });
    const rro2 = H.h('div', { class: 'readouts' }); const q1 = H.ro('Átomos padre que quedan', 'hl'), q2 = H.ro('Hijos / padres'), q3 = H.ro('Edad de la muestra'), q4 = H.ro('Sirve para', 'wide'); rro2.append(q1, q2, q3, q4);
    c2.append(H.h('h3', {}, 'El reloj radiactivo: datación absoluta'), H.h('p', { class: 'sub' }, 'Un isótopo inestable (padre) se transforma en otro estable (hijo) a un ritmo fijo: en cada semivida desaparece la mitad de los padres que quedaban. Midiendo la proporción hijos/padres en un mineral se calcula su edad.'),
      iseg, hsl, H.h('div', { class: 'grid2', style: { marginTop: '8px' } }, H.h('div', { class: 'viz framed' }, cvR), rro2));
    el.append(c2);
    const rc = H.autoCanvas(cvR, (w) => Math.min(260, w * 0.62), (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h); const N = 20, M = 12, cw = w / N, chh = h / M, frac = 0.5 ** rs.hl, r = T7R.rng(9);
      const order = Array.from({ length: N * M }, (_, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); const nP = Math.round(frac * N * M);
      const isP = new Set(order.slice(0, nP));
      for (let i = 0; i < N * M; i++) { const x = (i % N) * cw + cw / 2, y = Math.floor(i / N) * chh + chh / 2; ctx.fillStyle = isP.has(i) ? '#c2402e' : '#1f6f8b'; ctx.beginPath(); ctx.arc(x, y, Math.min(cw, chh) * 0.36, 0, 7); ctx.fill(); }
    });
    const rro = () => {
      const [n, hl, use] = ISO[rs.iso], frac = 0.5 ** rs.hl, age = rs.hl * hl;
      q1.v.innerHTML = `${H.f(frac * 100, 1)} % <small>(rojos)</small>`; q2.v.innerHTML = `${H.f((1 - frac) / frac, 2)}`;
      q3.v.innerHTML = age < 0.1 ? `${H.f(age * 1e6, 0)} <small>años</small>` : `${H.f(age, age < 10 ? 2 : 0)} <small>millones de años</small>`;
      q4.v.innerHTML = `<small>${n}. Semivida: ${hl < 0.01 ? H.f(hl * 1e6) + ' años' : H.f(hl) + ' millones de años'}. Sirve para ${use}. Edad = semivida / ln 2 × ln(1 + hijos/padres).</small>`;
    };
    rro();

    /* ---------- datación relativa ---------- */
    const c3 = H.h('div', { class: 'card' });
    const cvO = H.h('canvas');
    const ITEMS = { A: 'Estrato A', B: 'Estrato B', C: 'Estrato C', F: 'Falla F', G: 'Dique G', D: 'Discordancia D', H2: 'Estrato H', I: 'Estrato I' };
    const ORDER = ['A', 'B', 'C', 'F', 'G', 'D', 'H2', 'I'];
    let seq = [];
    const list = H.h('div', { class: 'sortlist' });
    const fb = H.h('div', { class: 'fb' });
    const chk = H.h('button', { class: 'btn sm', type: 'button' }, 'Comprobar'), rst = H.h('button', { class: 'btn ghost sm', type: 'button' }, 'Empezar de nuevo');
    c3.append(H.h('h3', {}, 'Datación relativa: ordena los sucesos'), H.h('p', { class: 'sub' }, 'Pulsa en el corte cada elemento, del más antiguo al más moderno. Aplica los principios de la estratigrafía: superposición (lo de abajo es más antiguo), horizontalidad original (los estratos se depositan horizontales) e intersección (lo que corta a algo es más moderno que lo cortado).'),
      H.h('div', { class: 'viz framed' }, cvO), H.h('p', { class: 'small', style: { margin: '8px 0 4px' } }, 'Tu orden (del más antiguo al más moderno):'), list, H.h('div', { class: 'row', style: { justifyContent: 'flex-start', marginTop: '8px' } }, chk, rst), fb);
    el.append(c3);
    let geo = null;
    const cs = H.autoCanvas(cvO, (w) => Math.min(330, Math.max(270, w * 0.5)), (ctx, w, h) => {
      ctx.fillStyle = '#eaf2f7'; ctx.fillRect(0, 0, w, h);
      const eY = h * 0.42, ang = -0.3, cx = w * 0.5, base = h, th = h * 0.13, fx = w * 0.62;
      const fX = (y) => fx + 40 - 80 * y / h; // traza de la falla
      const yL = (i, x) => base + (x - cx) * Math.tan(ang) - th * (i + 0.5) / Math.cos(ang); // centro del estrato i en la vertical x (bloque izquierdo)
      // estratos horizontales posteriores a la discordancia
      ctx.fillStyle = T7R.pattern(ctx, 'caliza2'); ctx.fillRect(0, eY - h * 0.15, w, h * 0.15);
      ctx.fillStyle = T7R.pattern(ctx, 'arenisca'); ctx.fillRect(0, eY - h * 0.28, w, h * 0.13);
      ctx.strokeStyle = 'rgba(40,40,40,.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, eY - h * 0.15); ctx.lineTo(w, eY - h * 0.15); ctx.moveTo(0, eY - h * 0.28); ctx.lineTo(w, eY - h * 0.28); ctx.stroke();
      // serie inclinada, cortada por la falla (bloque derecho desplazado)
      ctx.save(); ctx.beginPath(); ctx.rect(0, eY, w, h - eY); ctx.clip();
      const kinds = ['lutita', 'conglomerado', 'marga'];
      for (const side of [0, 1]) {
        ctx.save(); ctx.beginPath(); if (side === 0) { ctx.moveTo(0, 0); ctx.lineTo(fX(0), 0); ctx.lineTo(fX(h), h); ctx.lineTo(0, h); } else { ctx.moveTo(fX(0), 0); ctx.lineTo(w, 0); ctx.lineTo(w, h); ctx.lineTo(fX(h), h); } ctx.closePath(); ctx.clip();
        ctx.translate(cx, base); ctx.rotate(ang); ctx.translate(-cx, -base + (side ? -th * 0.6 : 0));
        for (let i = -4; i < 14; i++) { ctx.fillStyle = T7R.pattern(ctx, kinds[(i + 30) % 3]); ctx.fillRect(-w, base - th * (i + 1), 3 * w, th); ctx.strokeStyle = 'rgba(40,40,40,.45)'; ctx.strokeRect(-w, base - th * (i + 1), 3 * w, th); }
        ctx.restore();
      }
      ctx.restore();
      // la falla, y encima el dique que la atraviesa (es posterior)
      ctx.strokeStyle = '#b0393a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(fX(eY), eY); ctx.lineTo(fX(h), h); ctx.stroke();
      const dT = fX(eY) - 70, dB = fX(h) + 100, dw = 18;
      ctx.fillStyle = '#3f3b3a'; ctx.beginPath(); ctx.moveTo(dB, h); ctx.lineTo(dB + dw, h); ctx.lineTo(dT + dw, eY); ctx.lineTo(dT, eY); ctx.closePath(); ctx.fill();
      // discordancia
      ctx.strokeStyle = '#b4531d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, eY); ctx.lineTo(w, eY); ctx.stroke();
      // posiciones de las letras
      const xL = fX((eY + h) / 2) - 70; let i0 = -4; while (yL(i0, xL) > h - 13) i0++;
      const sF = 0.8, yF = eY + sF * (h - eY), yG = eY + 0.78 * (h - eY);
      geo = { lab: { A: [xL, yL(i0, xL)], B: [xL, yL(i0 + 1, xL)], C: [xL, yL(i0 + 2, xL)], F: [fX(yF), yF], G: [dT + 0.78 * (dB - dT) + dw / 2, yG],
        D: [w * 0.9, eY], H2: [w * 0.3, eY - h * 0.075], I: [w * 0.3, eY - h * 0.205] } };
      ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const [k, [x, y]] of Object.entries(geo.lab)) {
        const on = seq.includes(k); ctx.fillStyle = on ? '#2d7a4c' : 'rgba(255,255,255,.95)'; ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = on ? '#fff' : '#1c2836'; ctx.fillText(k === 'H2' ? 'H' : k, x, y + 1);
      }
      ctx.textBaseline = 'alphabetic';
    });
    const renderSeq = () => { list.innerHTML = ''; seq.forEach((k, i) => list.append(H.h('span', { class: 'chip' }, `${i + 1}. ${ITEMS[k]}`))); cs.redraw(); };
    cvO.addEventListener('click', (e) => { if (!geo) return; const [x, y] = cs.pos(e); let best = null, bd = 30; for (const [k, [lx, ly]] of Object.entries(geo.lab)) { const d = Math.hypot(lx - x, ly - y); if (d < bd) { bd = d; best = k; } } if (best && !seq.includes(best)) { seq.push(best); renderSeq(); fb.className = 'fb'; } });
    chk.onclick = () => {
      if (seq.length < ORDER.length) { fb.className = 'fb show ko'; fb.innerHTML = `<b>Faltan ${ORDER.length - seq.length} elementos.</b> Pulsa los círculos con letra.`; return; }
      const ok = seq.every((k, i) => k === ORDER[i]);
      fb.className = 'fb show ' + (ok ? 'ok' : 'ko');
      fb.innerHTML = ok ? '<b>Correcto.</b> A, B y C se depositaron horizontales y en ese orden (superposición); después se inclinaron. La falla F los corta, y el dique G corta a la falla: los dos son posteriores. La discordancia D trunca todo lo anterior, y sobre ella se depositaron H e I.'
        : `<b>Revisa el orden.</b> Pistas: lo de abajo es más antiguo; lo que corta es más moderno que lo cortado (¿qué corta a qué, la falla al dique o el dique a la falla?); la discordancia trunca la falla y el dique.`;
      list.innerHTML = ''; seq.forEach((k, i) => list.append(H.h('span', { class: 'chip ' + (k === ORDER[i] ? 'ok' : 'ko') }, `${i + 1}. ${ITEMS[k]}`)));
    };
    rst.onclick = () => { seq = []; renderSeq(); fb.className = 'fb'; };
    renderSeq();

    /* ---------- clavos de oro y nombres ---------- */
    const c4 = H.h('div', { class: 'card' });
    const cvG = H.h('canvas');
    const GS = [['Zumaia (Gipuzkoa)', 43.30, -2.26, 'Bases del Selandiense y del Thanetiense (Paleoceno). Los acantilados del flysch muestran también el límite Cretácico-Paleógeno, el de la extinción de los dinosaurios.'],
      ['Gorrondatxe, Getxo (Bizkaia)', 43.38, -3.01, 'Base del Luteciense (Eoceno medio).'], ['Olazagutía (Navarra)', 42.87, -2.19, 'Base del Santoniense (Cretácico superior), en una cantera.'], ['Fuentelsaz (Guadalajara)', 41.08, -1.83, 'Base del Aaleniense (Jurásico medio).'],
      ['Río Argos, cerca de Caravaca de la Cruz (Murcia)', 38.10, -1.89, 'Base del Barremiense (Cretácico inferior), ratificado en 2023.'], ['El Pintado, sierra Norte de Sevilla', 37.985, -5.929, 'Base del Telychiense (Silúrico inferior), ratificado en 2024.']];
    const NM = [['Cámbrico', 52.4, -3.8], ['Ordovícico', 53.0, -4.0, 1], ['Silúrico', 51.8, -3.3], ['Devónico', 50.7, -3.8], ['Carbonífero', 53.6, -1.6], ['Pérmico', 58.0, 56.2], ['Triásico', 49.4, 9.0], ['Jurásico', 46.8, 6.4], ['Cretácico', 49.0, 2.3]];
    const gro = H.h('div', { class: 'info' });
    c4.append(H.h('h3', {}, 'Dónde se definen las unidades: «clavos de oro» y nombres'), H.h('p', { class: 'sub' }, 'Cada límite de la escala se fija en un afloramiento de referencia (GSSP o «clavo de oro»). España tiene siete, en seis lugares; cuatro de ellos, en tres lugares del País Vasco y Navarra. Los nombres de los períodos vienen de los lugares donde se estudiaron primero.'),
      H.h('div', { class: 'viz framed', style: { maxWidth: '760px', margin: '0 auto' } }, cvG), gro);
    el.append(c4);
    const BBG = [-11, 30, 35.5, 57];
    const gm = H.autoCanvas(cvG, (w) => w * T7.aspect(BBG, true) * 0.95, (ctx, w, h) => {
      const P = T7.proj(BBG, w, h); ctx.drawImage(T7.landRaster(P, w, h, (la, lo) => (H.land(la, lo) > 0.5 ? T7.LAND : T7.SEA), 420), 0, 0, w, h); T7.drawCoast(ctx, P);
      ctx.font = 'bold 11px system-ui';
      for (const [n, la0, lo0] of NM) { const off = lo0 > BBG[1], lo = off ? BBG[1] - 1.2 : lo0, la = off ? Math.min(la0, BBG[3] - 2) : la0, x = P.X(lo), y = P.Y(la);
        if (off) { ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 8, y); ctx.lineTo(w - 4, y); ctx.lineTo(w - 10, y - 4); ctx.moveTo(w - 4, y); ctx.lineTo(w - 10, y + 4); ctx.stroke(); } ctx.fillStyle = T7.css(T7.PERIODS.find((p) => p[0] === n)[3]); ctx.strokeStyle = '#1c2836'; ctx.beginPath(); ctx.rect(x - 5, y - 5, 10, 10); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1c2836'; ctx.textAlign = 'left'; const lb = off ? n + ' (Perm, Rusia)' : n, tx = off || NM.find((q) => q[0] === n)[3] ? x - 7 - ctx.measureText(lb).width : x + 7; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.strokeText(lb, tx, y + 4); ctx.fillText(lb, tx, y + 4); }
      for (const [n, la, lo] of GS) { const x = P.X(lo), y = P.Y(la); ctx.fillStyle = '#d4a017'; ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 3 : 7; ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } ctx.closePath(); ctx.fill(); ctx.stroke(); void n; }
      ctx.font = 'bold 11px system-ui'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.fillStyle = '#1c2836';
      GS.forEach(([, la, lo], i) => { const dx = [10, -10, 10, 10, 10, -10][i], x = P.X(lo) + dx, y = P.Y(la) + [-4, -4, 8, 4, 4, 4][i]; ctx.textAlign = dx > 0 ? 'left' : 'right'; ctx.strokeText(String(i + 1), x, y); ctx.fillText(String(i + 1), x, y); });
      const p = H.place; T7.marker(ctx, P.X(p.lon), P.Y(p.lat), '', '#1f6f8b');
    });
    const near = () => { const p = H.place; let b = null, bd = 1e9; for (const g of GS) { const d = H.haversine(p.lat, p.lon, g[1], g[2]); if (d < bd) { bd = d; b = g; } } gro.innerHTML = `<b>Estrellas: los «clavos de oro» españoles</b> (${GS.map((g, i) => (i + 1) + ', ' + g[0]).join('; ')}). Pulsa una estrella o un cuadrado para ver su explicación. El más cercano a ${H.placeLabel()} es <b>${b[0]}</b>, a ${H.f(bd, 0)} km: ${b[3]}`; gm.redraw(); };
    near(); H.onPlace(near);
    cvG.addEventListener('click', (e) => { const [x, y] = gm.pos(e); const P = T7.proj(BBG, gm.w, gm.h); for (const [n, la0, lo0] of NM) if (Math.hypot(P.X(lo0 > BBG[1] ? BBG[1] - 1.2 : lo0) - x, P.Y(lo0 > BBG[1] ? Math.min(la0, BBG[3] - 2) : la0) - y) < 14) { gro.innerHTML = `<b>${n}.</b> ${ETY[n]}`; return; } for (const g of GS) if (Math.hypot(P.X(g[2]) - x, P.Y(g[1]) - y) < 14) { gro.innerHTML = `<b>${g[0]}.</b> ${g[3]}`; return; } });

    /* ---------- escalas espacio-temporales (cuadro 7.1) ---------- */
    const c5 = H.h('div', { class: 'card' });
    const cvE = H.h('canvas'); const chE = H.chart(cvE, 0.5);
    const ORD = [['I', 7, 9, 9, 'Continentes, placas, cuencas oceánicas'], ['II', 6, 8, 8, 'Escudos, macizos, cordilleras, depresiones tectónicas'], ['III', 5, 7, 7, 'Cuenca del Ebro, Meseta, Pirineos, Béticas'], ['IV', 4, 6, 6, 'Grandes valles, deltas; sierras de Espuña, Segundera, Mágina; fosa del Guadalentín'],
      ['V', 3, 4, 6, 'Pequeños valles, terrazas, conos aluviales, circos glaciares'], ['VI', 2, 3, 5, 'Badlands, lapiaces, anticlinales y sinclinales individuales, un volcán'], ['VII', 1, 3, 4, 'Colinas, cauces, umbría y solana'], ['VIII', 1, 2, 3, 'Ladera, tor, colada de barro, cárcava'],
      ['IX', -6, -1, 1, 'Ripples, suelos poligonales, lóbulos de solifluxión'], ['X', -12, -3, 0, 'Granos de arena, porosidad de un suelo']];
    c5.append(H.h('h3', {}, 'Escalas espaciales y temporales del relieve'), H.h('p', { class: 'sub' }, 'Cuadro 7.1 (López Bermúdez y otros, 1992) en un gráfico: cuanto mayor es una forma del relieve, más tiempo tarda en formarse y más dura. Cada barra va de la permanencia mínima a la máxima del cuadro; pasa el puntero para ver los ejemplos.'),
      H.h('div', { class: 'viz' }, cvE), H.h('p', { class: 'small' }, 'El cuadro parece tener erratas: los órdenes VII y VIII tienen la misma superficie (10 km²) y el X una permanencia máxima de un millón de años. Aquí se dibujan los valores tal cual.'));
    el.append(c5);
    chE.draw({ xMin: -13, xMax: 8, yMin: -4, yMax: 10, pad: { l: 50 }, xLabel: 'Superficie (km²), escala logarítmica', yLabel: 'Permanencia (años), escala logarítmica',
      xTicks: [-12, -9, -6, -3, 0, 3, 6].map((v) => ({ v, label: '10' + String(v).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]) })), yTicks: [-3, 0, 3, 6, 9].map((v) => ({ v, label: '10' + String(v).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]) })), series: [],
      after: (ctx, X, Y) => { for (const [o, a, t0, t1] of ORD) { ctx.strokeStyle = '#b4531d'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X(a), Y(t0)); ctx.lineTo(X(a), Y(t1 + 0.0001)); ctx.stroke(); ctx.fillStyle = '#1c2836'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'left'; ctx.fillText(o, X(a) + 7, Y((t0 + t1) / 2) + 4); } } });
    const etip = H.h('div', { class: 'tooltip' }); cvE.parentElement.append(etip);
    cvE.addEventListener('mousemove', (e) => { const [x, y] = chE.st.pos(e); const hit = ORD.find(([, a, t0, t1]) => Math.abs(chE.X(a) - x) < 12 && y <= chE.Y(t0) + 8 && y >= chE.Y(t1) - 8); if (!hit) { etip.style.display = 'none'; return; } etip.innerHTML = `Orden ${hit[0]} · ${hit[4]}`; etip.style.display = 'block'; etip.style.left = (x / chE.st.w * 100) + '%'; etip.style.top = (y / chE.st.h * 100) + '%'; etip.style.transform = `translate(${x / chE.st.w > 0.6 ? '-100%' : '0'}, -120%)`; });
    cvE.addEventListener('mouseleave', () => { etip.style.display = 'none'; });

    el.append(H.selfCheck([
      { q: '¿Cuál es la unidad mayor de la escala del tiempo geológico?', opts: ['El eón', 'La era', 'El período', 'La época'], a: 0, ex: ' Eón, era, período, época y edad (en el tiempo); eonotema, eratema, sistema, serie y piso (en las rocas).' },
      { q: '¿Cuándo empieza el Cámbrico según la ICS?', opts: ['Hace 538,8 Ma', 'Hace 600 Ma', 'Hace 252 Ma', 'Hace 4567 Ma'], a: 0, ex: ' El cuadro 7.3 da 600 ± 20 Ma, la cifra de hace medio siglo.' },
      { q: '¿Sirve el carbono-14 para fechar un fósil de dinosaurio?', opts: ['No: solo llega a unos 50 000 años', 'Sí: es el método más preciso que existe', 'Sí, si el fósil conserva la materia orgánica', 'No: solo sirve para rocas volcánicas'], a: 0, ex: ' Su semivida es de 5730 años. Para fechar rocas antiguas se usan potasio-argón, uranio-plomo o rubidio-estroncio.' },
      { q: 'Un dique corta a una falla. ¿Qué es más antiguo?', opts: ['La falla', 'El dique', 'Tienen la misma edad', 'No se puede saber'], a: 0, ex: ' Principio de intersección: lo que corta es más moderno que lo cortado.' },
      { q: 'Si toda la historia de la Tierra fuera un año, los dinosaurios se extinguirían…', opts: ['El 26 de diciembre', 'A finales de junio', 'El 1 de diciembre', 'El 31 de diciembre a mediodía'], a: 0, ex: ' 66 Ma de 4567 es el 1,4 % del año: unos cinco días antes del final.' },
    ]));
  },
});
