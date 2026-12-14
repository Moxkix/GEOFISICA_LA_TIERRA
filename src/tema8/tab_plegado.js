/* ===================== RELIEVE PLEGADO ===================== */
H.tab({
  id: 'plegado', nav: 'Plegado', title: 'Los relieves plegados',
  init(el) {
    el.append(H.intro('Orógenos · 3.1', 'Relieve conforme, derivado e invertido',
      'Los pliegues son la estructura de los orógenos, pero el relieve que vemos depende de cuánto los haya trabajado la erosión. Al principio el relieve copia la estructura (<b>conforme</b>); la erosión abre después ruces, cluses y combes (<b>derivado</b>) y, con tiempo, puede dar la vuelta al relieve: los sinclinales quedan arriba y los anticlinales abajo (<b>invertido</b>).',
      'Manual: apartado 3.1<br>Figs. 8.11 a 8.18<br>Ilustraciones propias'));
    el.append(H.fix('los relieves plegados', [
      'El manual afirma que la red discordante por <b>antecedencia</b> «es muy poco frecuente». Hoy se considera frecuente en las cordilleras activas: se ha propuesto, por ejemplo, para el Arun, que corta el Himalaya porque ya corría allí antes de que se levantara (aunque cada caso se discute), y se encajan al mismo ritmo que el relieve sube. La <b>sobreimposición</b> sigue siendo la explicación más frecuente en los macizos antiguos.',
      'En el estilo alpino, el manual habla de pliegues «oblicuos, plegados o acostados»: se refiere a pliegues inclinados, tumbados y acostados, a los que se suman los cabalgamientos y los mantos de corrimiento.',
    ]));

    el.append(H.html(`<p class="small">La geometría de los pliegues (plano axial, flancos, clasificaciones) está en el tema 7, con un simulador: ${T8.link7('pliegues', 'Tema 7b · Pliegues')}. Aquí se estudia el relieve que producen.</p>`));
    /* ---------- 1. modelo: un tren de pliegues erosionado ---------- */
    const card = H.h('div', { class: 'card' });
    const cv = H.h('canvas', { role: 'img', 'aria-label': 'Bloque diagrama de un relieve plegado' });
    const NX = 90, NY = 52, LX = 14000, LY = 8000, LAM = 7000, AMP = 200, NZ = T8.noise(NX, NY, 31, 3);
    const Sf = (x) => AMP * Math.cos(2 * Math.PI * (x - 3500) / LAM);
    const hinge = (x) => { const p = (((x - 3500) / LAM) % 1 + 1) % 1; return Math.min(p, 1 - p) * LAM < 650; };
    const lith = (x, y, z) => { const d = 900 + Sf(x) - z; if (d < 150) return hinge(x) && d > -50 ? 'calizaF' : 'caliza'; if (d < 1100) return 'marga'; return 'caliza'; };
    const cell = (x, y) => Math.min(NY - 1, Math.max(0, Math.floor(y / LY * NY))) * NX + Math.min(NX - 1, Math.max(0, Math.floor(x / LX * NX)));
    let MP = null;
    const model = () => MP || (MP = T8.lem({ nx: NX, ny: NY, Lx: LX, Ly: LY, steps: 380, save: Array.from({ length: 20 }, (_, i) => i * 20), outlets: ['front'], Kd: 20, K: 2.2,
      z0: (x, y) => 900 + Sf(x) - 2 + NZ[cell(x, y)] * 5 - y * 0.004, lith, baseRate: 4, baseMin: 250 }));
    const S = { f: 0, lab: true, rios: false };
    const AX = [['Anticlinal', 3500], ['Sinclinal', 7000], ['Anticlinal', 10500]];
    const tsl = H.slider('Tiempo de erosión', 0, 19, 0.05, 0, (v) => (v < 0.05 ? 'inicio' : `fase ${H.f(v, 1)} de 19`), (v) => { S.f = v; upd(); });
    const chkL = H.h('label', { class: 'chk' }, H.h('input', { type: 'checkbox', checked: true, onchange: (e) => { S.lab = e.target.checked; blk.redraw(); } }), 'Nombres de las formas');
    const chkR = H.h('label', { class: 'chk' }, H.h('input', { type: 'checkbox', onchange: (e) => { S.rios = e.target.checked; blk.redraw(); } }), 'Ríos');
    const ro = H.h('div', { class: 'readouts' }); const rE = H.ro('Relieve', 'hl wide'), rA = H.ro('Charnela del anticlinal'), rS = H.ro('Eje del sinclinal'), rC = H.ro('Roca en la charnela anticlinal');
    ro.append(rE, rA, rS, rC);
    const desc = H.h('p', { class: 'small', 'aria-live': 'polite' });
    let cur = null, st = {};
    const axisZ = (F, M, x) => { const i = Math.round(x / M.Lx * M.nx - 0.5); let s = 0, n = 0; for (let j = 4; j < M.ny - 4; j++) { s += F.z[j * M.nx + i]; n++; } return [s / n, F.L[Math.round(M.ny * 0.55) * M.nx + i], i]; };
    const upd = () => {
      const M = model(); cur = { M, F: T8.frameAt(M, S.f) };
      const [zA, lA] = axisZ(cur.F, M, 10500), [zS] = axisZ(cur.F, M, 7000);
      const breached = !T8.LITH[lA].hard;
      st = { zA, zS, breached, kind: zA < zS - 15 ? 'inv' : breached ? 'der' : S.f < 0.6 ? 'con0' : 'con' };
      rA.v.innerHTML = `${H.f(zA)} m`; rS.v.innerHTML = `${H.f(zS)} m`; rC.v.textContent = T8.LITH[lA].n;
      const K = { con0: ['Conforme (original)', 'El relieve copia la estructura: el anticlinal es un <b>mont</b> y el sinclinal un <b>val</b>.'],
        con: ['Conforme con formas incipientes', 'Los barrancos empiezan a rayar los flancos del mont: son las <b>ruces</b>. Entre ellas quedan restos triangulares de la capa dura, los <b>chevrons</b>. El relieve aún es conforme.'],
        der: ['Derivado', 'La erosión ha abierto la charnela del anticlinal, más fisurada, y vacía las margas del núcleo: es una <b>combe</b>, rodeada por dos <b>crestas</b> de caliza. Topografía y estructura ya no coinciden del todo.'],
        inv: ['Invertido', 'El fondo de la combe ha bajado más que el sinclinal, que sigue protegido por la caliza: el sinclinal ha quedado <b>colgado</b> por encima de los valles anticlinales. Topografía y estructura son opuestas.'] }[st.kind];
      rE.v.innerHTML = `${K[0]}`; desc.innerHTML = K[1];
      cv.setAttribute('aria-label', `Bloque diagrama de un tren de pliegues erosionado. Relieve ${K[0].toLowerCase()}. ${desc.textContent}`);
      blk.redraw();
    };
    const blk = T8.block(cv, () => cur && { ...cur, ve: 2.4, zBot: 150, zTop: 1100, rivers: S.rios ? 4e6 : 0 }, (ctx, P) => {
      if (!S.lab || !cur) return; const { M, F } = cur; const jm = Math.round(M.ny * 0.62);
      const nameA = st.kind === 'con0' || st.kind === 'con' ? 'Mont' : st.kind === 'der' ? 'Combe' : 'Valle anticlinal (combe)';
      const nameS = st.kind === 'inv' ? 'Sinclinal colgado' : 'Val';
      for (const [n, x] of AX) {
        const i = Math.round(x / M.Lx * M.nx - 0.5), z = F.z[jm * M.nx + i]; const [px, py] = P(M.X(i), M.Y(jm), z);
        T8.tag(ctx, px, py - 46, n === 'Sinclinal' ? nameS : nameA, { line: [px, py], bold: true, size: 10.5 });
      }
      if (st.kind === 'der' || st.kind === 'inv') {
        for (const dxs of [-1, 1]) { const x = 10500 + dxs * 1250, i = Math.round(x / M.Lx * M.nx - 0.5); let zm = -1e9, im = i; for (let a = i - 8; a <= i + 8; a++) { const zz = F.z[jm * M.nx + H.clamp(a, 0, M.nx - 1)]; if (zz > zm) { zm = zz; im = a; } } const [px, py] = P(M.X(im), M.Y(jm), zm); T8.tag(ctx, px, py - 26, 'Cresta', { line: [px, py], size: 10 }); }
      }
      ctx.fillStyle = '#1c2836'; ctx.font = '10.5px system-ui'; ctx.textAlign = 'left'; ctx.fillText('Corte de los pliegues en la cara delantera', 10, 16);
    });
    card.append(H.h('h3', {}, 'Erosiona un tren de pliegues (fig. 8.17)'),
      H.h('p', { class: 'sub' }, 'Dos anticlinales y un sinclinal de 14 km de longitud de onda, con una capa de caliza de 150 m sobre más de 900 m de margas. La caliza de la charnela anticlinal está más fisurada y se erosiona antes. Los ríos desaguan por el borde delantero y se encajan más deprisa donde la roca es blanda. Mueve el tiempo.'),
      H.h('div', { class: 'grid2 even' }, tsl, H.h('div', { style: { paddingTop: '14px' } }, chkL, ' ', chkR)),
      H.h('div', { class: 'viz framed', style: { marginTop: '6px' } }, cv), T8.legend(['caliza', 'calizaF', 'marga']), desc, ro,
      H.h('p', { class: 'hint' }, 'Modelo simplificado. El primer cálculo tarda un par de segundos. Exageración vertical × 2,4.'));
    el.append(card);
    setTimeout(upd, 30);

    /* ---------- 2. las formas del relieve plegado ---------- */
    const FORMS = [
      ['Mont', 'conforme', 'Relieve alargado que coincide con la charnela de un anticlinal; sus laderas son los flancos.'],
      ['Val', 'conforme', 'Depresión alargada que coincide con un sinclinal; su fondo es la zona de charnela.'],
      ['Ruz', 'conforme (incipiente) o derivado', 'Barranco que nace cerca de la charnela y baja por el flanco del anticlinal. Plural: ruces.'],
      ['Chevron', 'derivado', 'Resto triangular de la capa dura que queda en el flanco entre dos ruces.'],
      ['Cluse', 'derivado', 'Valle estrecho y transversal que atraviesa un anticlinal de lado a lado. En castellano, hoz o foz (Lumbier, Arbayún, Pancorbo).'],
      ['Combe', 'derivado', 'Valle abierto en la charnela del anticlinal, en la roca blanda del núcleo, cerrado por dos crestas. Nace de la unión de varias ruces o del ensanchamiento de una cluse.'],
      ['Cresta', 'derivado', 'Relieve alargado en la capa dura de un flanco que bordea una combe: una cresta monoclinal.'],
      ['Sinclinal colgado', 'invertido', 'Sinclinal que queda más alto que los anticlinales vecinos, vaciados por la erosión. Ejemplos: Peña Oroel, Alhama de Aragón, Urbasa, San Donato.'],
      ['Combe de flanco', 'estilo alpino', 'En los pliegues tumbados o acostados, la combe se abre en el flanco, que es la parte más alta, y no en la charnela.'],
    ];
    const tbl = H.h('div', { class: 'card' });
    tbl.innerHTML = `<h3>Las formas del relieve plegado (figs. 8.12 a 8.15)</h3><p class="sub">Los nombres vienen del Jura franco-suizo, donde se estudiaron por primera vez: por eso son franceses. Busca cada forma en el bloque de arriba moviendo el tiempo.</p>
      <div style="overflow-x:auto"><table class="t"><thead><tr><th style="width:18%">Forma</th><th style="width:20%">Tipo de relieve</th><th>Qué es</th></tr></thead><tbody>${FORMS.map(([a, b, c]) => `<tr><td><b>${a}</b></td><td>${b}</td><td>${c}</td></tr>`).join('')}</tbody></table></div>
      <p class="small">El modelo paso a paso del tema 7, con el perfil de un pliegue que se erosiona hasta el sinclinal colgado: ${T8.link7('pliegues', 'Tema 7b · Pliegues')}.</p>`;
    el.append(tbl);

    /* ---------- 3. estilo alpino: manto de corrimiento ---------- */
    const c3 = H.h('div', { class: 'card' });
    const cv3 = H.h('canvas', { role: 'img', 'aria-label': 'Corte de un manto de corrimiento erosionado' });
    const S3 = { e: 0.35 };
    const s3 = H.slider('Erosión', 0, 1, 0.01, S3.e, (v) => H.f(v * 100) + ' %', (v) => { S3.e = v; man.redraw(); });
    const info3 = H.h('p', { class: 'small', 'aria-live': 'polite' });
    const man = H.autoCanvas(cv3, (w) => Math.min(320, Math.max(200, w * 0.36)), (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const X = (x) => 6 + x / 100 * (w - 12), Y = (z) => h - 8 - z / 60 * (h - 20);
      /* superficie de cabalgamiento ondulada (plegada después del corrimiento) */
      const thr = (x) => 22 + 7 * Math.sin((x - 18) / 100 * 2 * Math.PI * 1.6);
      const front = 92 - 8 * S3.e; // el frente retrocede
      const top = (x) => thr(x) + 15; // techo del manto
      const surf = (x) => { const z0 = 48 - S3.e * 30 + 3 * Math.sin(x * 0.35) * 0.4; return Math.min(x < front ? top(x) + 4 : 20, z0); };
      const prof = []; for (let i = 0; i <= 400; i++) { const x = i / 4; prof.push([x, Math.max(surf(x), x < front ? 0 : 16)]); }
      ctx.save(); ctx.beginPath(); ctx.moveTo(X(0), Y(0)); prof.forEach(([x, z]) => ctx.lineTo(X(x), Y(z))); ctx.lineTo(X(100), Y(0)); ctx.closePath(); ctx.clip();
      /* autóctono: pizarras; manto: calizas */
      ctx.fillStyle = T7R.pattern(ctx, 'esquisto'); ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(130,132,140,.45)'; ctx.fillRect(0, 0, w, h);
      ctx.beginPath(); ctx.moveTo(X(0), Y(thr(0))); for (let x = 0; x <= front; x += 0.5) ctx.lineTo(X(x), Y(thr(x))); for (let x = front; x >= 0; x -= 0.5) ctx.lineTo(X(x), Y(top(x) + 30)); ctx.closePath();
      ctx.fillStyle = T7R.pattern(ctx, 'caliza'); ctx.fill(); ctx.fillStyle = 'rgba(196,208,222,.55)'; ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#b4531d'; ctx.lineWidth = 2; ctx.setLineDash([7, 4]); ctx.beginPath(); for (let x = 0; x <= front; x += 0.5) (x ? ctx.lineTo(X(x), Y(thr(x))) : ctx.moveTo(X(x), Y(thr(x)))); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 1.6; ctx.beginPath(); prof.forEach(([x, z], i) => (i ? ctx.lineTo(X(x), Y(z)) : ctx.moveTo(X(x), Y(z)))); ctx.stroke();
      /* qué aflora: tramos del manto y ventanas */
      const segs = []; let inN = null;
      prof.forEach(([x, z]) => { const nap = x < front && z > thr(x) + 0.3; if (nap && inN == null) inN = x; if (!nap && inN != null) { segs.push([inN, x]); inN = null; } }); if (inN != null) segs.push([inN, Math.min(front, 100)]);
      const wins = []; for (let i = 0; i < segs.length - 1; i++) wins.push([segs[i][1], segs[i + 1][0]]);
      ctx.font = '10.5px system-ui';
      segs.forEach(([a, b], i) => { const xm = (a + b) / 2; const nm = i === 0 && a < 1 ? 'Manto de corrimiento (alóctono)' : 'Klippe'; T8.tag(ctx, X(xm), Y(surf(xm)) - 38, nm, { line: [X(xm), Y(surf(xm))], bold: true, size: 10 }); });
      wins.forEach(([a, b]) => { const xm = (a + b) / 2; T8.tag(ctx, X(xm), Y(surf(xm)) - 24, 'Ventana tectónica', { line: [X(xm), Y(surf(xm))], size: 10, color: '#7a2f10' }); });
      const lastSeg = segs[segs.length - 1]; if (lastSeg && lastSeg[1] >= front - 0.6) T8.tag(ctx, X(front), Y(top(front)) - 34, 'Escarpe del frente de corrimiento', { line: [X(front), Y(Math.min(surf(front - 1), top(front)))], size: 10 });
      T8.tag(ctx, X(97), Y(6), 'Autóctono', { align: 'right', size: 10 });
      ctx.fillStyle = '#b4531d'; ctx.textAlign = 'left'; ctx.fillText('- - superficie de cabalgamiento', 10, 14);
      info3.innerHTML = `${wins.length ? `La erosión ha perforado el manto en ${wins.length === 1 ? 'una ventana tectónica' : wins.length + ' ventanas tectónicas'}: por ellas asoma el autóctono, debajo. ` : 'El manto cubre todavía el autóctono, salvo en el frente. '}${segs.length > 1 ? `Hay ${segs.length - 1} ${segs.length - 1 === 1 ? 'retazo aislado' : 'retazos aislados'} del manto sobre el autóctono: ${segs.length - 1 === 1 ? 'un klippe' : 'klippes'}.` : ''}`;
      cv3.setAttribute('aria-label', 'Corte de un manto de corrimiento. ' + info3.textContent);
    });
    c3.append(H.h('h3', {}, 'Estilo alpino: ventanas tectónicas y klippes (fig. 8.18)'),
      H.h('p', { class: 'sub' }, 'Un manto de corrimiento (calizas) ha cabalgado sobre el autóctono (pizarras) y después se ha plegado. Al erosionarse, en los abombamientos se abren ventanas tectónicas y en las depresiones quedan retazos aislados del manto, los klippes. Es el caso del manto del Esla (León), sobre el autóctono de Valdoré; ese manto es varisco: «estilo alpino» describe el estilo tectónico, no la edad.'),
      s3, H.h('div', { class: 'viz framed', style: { marginTop: '6px' } }, cv3), info3);
    el.append(c3);

    /* ---------- 4. la red hidrográfica: antecedencia y sobreimposición ---------- */
    const c4 = H.h('div', { class: 'card' });
    const cv4 = H.h('canvas', { role: 'img', 'aria-label': 'Corte de un anticlinal atravesado por un río' });
    const S4 = { m: 'ante', s: 0 };
    const STEPS = {
      ante: ['El río ya existe y corre por una llanura.', 'Empieza el plegamiento: el anticlinal crece despacio bajo el río.', 'El río se encaja al mismo ritmo que el anticlinal se levanta y mantiene su trazado.', 'Resultado: una cluse que corta el anticlinal. El río es <b>antecedente</b>: es anterior al pliegue.'],
      sobre: ['El anticlinal ya existía y quedó fosilizado bajo una cobertera horizontal.', 'Sobre la cobertera se instala un río, ajeno a la estructura enterrada.', 'El río se encaja, atraviesa la cobertera y llega al anticlinal, en el que sigue encajándose.', 'Resultado: la cobertera ha desaparecido y el río corta el anticlinal en una cluse. El río está <b>sobreimpuesto</b>.'],
    };
    const segM = H.seg([['ante', 'Antecedencia'], ['sobre', 'Sobreimposición']], 'ante', (v) => { S4.m = v; red.redraw(); });
    const s4 = H.slider('Paso', 0, 3, 1, 0, (v) => `${v + 1} de 4`, (v) => { S4.s = v; red.redraw(); });
    const t4 = H.h('p', { class: 'small', 'aria-live': 'polite' });
    const red = H.autoCanvas(cv4, (w) => Math.min(300, Math.max(190, w * 0.34)), (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h); const m = S4.m, s = S4.s;
      const X = (x) => 6 + x / 100 * (w - 12), Y = (z) => h - 8 - z / 60 * (h - 20);
      const amp = m === 'ante' ? [0, 6, 16, 22][s] : 22;
      const fold = (x) => 16 + amp * Math.exp(-(((x - 50) / 22) ** 2));
      const cover = m === 'sobre' ? [46, 46, 41, 0][s] : 0;
      const river = m === 'ante' ? [12, 14, 14, 14][s] : [48, 48, 27, 14][s];
      const surfF = (x) => (m === 'sobre' && s < 3 ? Math.max(cover && x >= 0 ? (s === 2 ? Math.max(fold(x), 30 - 0) : cover) : fold(x), fold(x)) : fold(x));
      /* capas del pliegue */
      ctx.save(); ctx.beginPath(); ctx.moveTo(X(0), Y(0)); for (let x = 0; x <= 100; x += 0.5) ctx.lineTo(X(x), Y(fold(x))); ctx.lineTo(X(100), Y(0)); ctx.closePath(); ctx.clip();
      for (let k = 0; k < 8; k++) { const kind = k % 2 ? 'marga' : 'caliza'; ctx.beginPath(); for (let x = 0; x <= 100; x += 0.5) { const z = fold(x) - k * 4; x ? ctx.lineTo(X(x), Y(z)) : ctx.moveTo(X(x), Y(z)); } for (let x = 100; x >= 0; x -= 0.5) ctx.lineTo(X(x), Y(fold(x) - (k + 1) * 4)); ctx.closePath(); ctx.fillStyle = T8.css(T8.LITH[kind].c, 1); ctx.fill(); }
      ctx.restore();
      if (m === 'sobre' && s < 3) {
        const ct = s === 2 ? 41 : cover; ctx.fillStyle = T8.css(T8.LITH.aluvion.c, 1);
        ctx.beginPath(); ctx.moveTo(X(0), Y(ct)); ctx.lineTo(X(100), Y(ct)); for (let x = 100; x >= 0; x -= 0.5) ctx.lineTo(X(x), Y(fold(x))); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(0), Y(ct)); ctx.lineTo(X(100), Y(ct)); ctx.stroke();
        T8.tag(ctx, X(12), Y(ct) + 6, 'Cobertera discordante', { size: 10, align: 'left' });
      }
      ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 1.4; ctx.beginPath(); for (let x = 0; x <= 100; x += 0.5) (x ? ctx.lineTo(X(x), Y(fold(x))) : ctx.moveTo(X(x), Y(fold(x)))); ctx.stroke();
      /* el río: perfil longitudinal (línea azul) que cruza el pliegue */
      ctx.strokeStyle = '#1f6f8b'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(X(0), Y(river + 1)); ctx.lineTo(X(100), Y(river - 1)); ctx.stroke();
      if ((m === 'ante' && s > 0) || (m === 'sobre' && s >= 2)) { ctx.save(); ctx.beginPath(); ctx.moveTo(X(0), Y(river)); ctx.lineTo(X(100), Y(river)); ctx.lineTo(X(100), 0); ctx.lineTo(X(0), 0); ctx.closePath(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.62)'; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); for (let x = 0; x <= 100; x += 0.5) ctx.lineTo(X(x), Y(Math.max(fold(x), m === 'sobre' && s === 2 ? 41 : 0))); ctx.lineTo(X(100), Y(0)); ctx.closePath(); ctx.fill(); ctx.restore(); T8.tag(ctx, X(50), Y((fold(50) + river) / 2) - 8, 'Laderas de la cluse, al fondo', { size: 9.5, color: '#445' }); T8.tag(ctx, X(50), Y(fold(50)) - 26, 'Cluse', { size: 10.5, bold: true }); }
      T8.tag(ctx, X(88), Y(river) - 26, 'Perfil del río', { size: 10, color: '#1f4e8b' });
      t4.innerHTML = STEPS[m][s];
      cv4.setAttribute('aria-label', `Corte de un anticlinal atravesado por un río, ${m === 'ante' ? 'antecedencia' : 'sobreimposición'}, paso ${s + 1}: ${t4.textContent}`);
    });
    c4.append(H.h('h3', {}, 'La red hidrográfica: concordante y discordante (3.1.4)'),
      H.html('<p class="sub">Una red es <b>concordante</b> si corre paralela a los ejes de los pliegues: <b>simple</b> si va solo por los sinclinales (valles tectónicos) y <b>compleja</b> si va también por las combes de los anticlinales (valles erosivos). Es <b>discordante</b> si los corta. Hay dos maneras de que un río llegue a atravesar un anticlinal. El corte sigue el curso del río.</p>'),
      segM, s4, H.h('div', { class: 'viz framed', style: { marginTop: '6px' } }, cv4), t4);
    el.append(c4);

    el.append(T8.realCard(['sandonato', 'oroel', 'alhama', 'urbasa', 'pancorbo', 'lumbier', 'cantabria', 'esla'], 'Relieves plegados reales'));
    el.append(H.selfCheck([
      { q: 'En un relieve conforme, el anticlinal forma…', opts: ['Un mont', 'Un val', 'Una combe', 'Un sinclinal colgado'], a: 0, ex: ' Y el sinclinal, un val: topografía y estructura coinciden.' },
      { q: '¿Por qué la erosión ataca antes la charnela de los anticlinales?', opts: ['Porque es la parte más alta y la más fisurada', 'Porque allí la roca es siempre más blanda', 'Porque los sinclinales están cubiertos de agua', 'Porque allí no llueve'], a: 0, ex: ' Es la zona de máxima flexión de las capas: se agrieta más.' },
      { q: 'Una combe es…', opts: ['Un valle abierto en la charnela de un anticlinal', 'Un valle que coincide con un sinclinal', 'Un valle estrecho que corta un anticlinal de lado a lado', 'Un retazo aislado de un manto de corrimiento'], a: 0, ex: ' El valle transversal es la cluse; el retazo de manto, el klippe.' },
      { q: 'En un relieve invertido…', opts: ['Los sinclinales quedan más altos', 'Los anticlinales quedan más altos', 'Los pliegues están tumbados o acostados', 'Las fallas han borrado los pliegues'], a: 0, ex: ' La forma típica es el sinclinal colgado.' },
      { q: 'Un río sobreimpuesto es el que…', opts: ['Se instaló sobre una cobertera que ocultaba los pliegues', 'Ya corría allí antes de que se formaran los pliegues', 'Corre a lo largo del eje de un sinclinal colgado', 'Nace en la charnela de un anticlinal y baja por su flanco'], a: 0, ex: ' El que ya corría antes del pliegue es antecedente.' },
      { q: 'Por una ventana tectónica se ve…', opts: ['El autóctono, bajo el manto de corrimiento', 'Un retazo del manto aislado por la erosión', 'El núcleo de un sinclinal', 'El plano de una falla normal'], a: 0, ex: ' El retazo aislado del manto es el klippe.' },
    ]));
  },
});
