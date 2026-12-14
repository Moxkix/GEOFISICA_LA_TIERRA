/* ===================== RELIEVE HORIZONTAL (ACLINAL) ===================== */
H.tab({
  id: 'horizontal', nav: 'Horizontal', title: 'Relieve en estructura horizontal',
  init(el) {
    el.append(H.intro('Cuencas sedimentarias · 2.1', 'Páramos, mesas y cerros testigo: el relieve aclinal',
      'En el centro de las cuencas sedimentarias los estratos siguen casi horizontales. No hay tectónica que los deforme: el relieve nace de la <b>erosión diferencial</b>, que vacía las rocas blandas y respeta las duras. Erosiona una serie horizontal y mira cómo una superficie estructural se trocea en páramos, mesas, cerros testigo y antecerros.',
      'Manual: apartado 2.1<br>Figs. 8.4 a 8.7b<br>Ilustraciones propias'));
    el.append(H.info('<b>El tamaño da el nombre.</b> Superficie estructural, páramo, mesa, muela, cerro testigo y antecerro son fases de una misma forma, la capa dura que protege a las blandas de debajo, a distinta escala y en distinta fase de desmantelamiento; el antecerro ya ha perdido la capa dura. «Páramo» (Castilla y León), «alcarria» (Guadalajara) y «muela» (Aragón, Valencia) son nombres populares que la Geomorfología ha adoptado.'));

    /* ---------- 1. bloque diagrama con el modelo de erosión ---------- */
    const card = H.h('div', { class: 'card' });
    const cv = H.h('canvas', { role: 'img', 'aria-label': 'Bloque diagrama de una serie sedimentaria horizontal erosionada' });
    const S = { cap: 'fina', f: 0, rios: true, nombres: true };
    const NX = 84, NY = 56, NZ = T8.noise(NX, NY, 11, 3), NC = T8.noise(NX, NY, 5, 2);
    const cell = (x, y) => Math.min(NY - 1, Math.max(0, Math.floor(y / 8000 * NY))) * NX + Math.min(NX - 1, Math.max(0, Math.floor(x / 12000 * NX)));
    const CAP = { fina: 465, gruesa: 440 };
    const lithOf = (cap) => (x, y, z) => { if (z >= CAP[cap] + 10 * NC[cell(x, y)]) return 'caliza'; if (z >= 330) return 'marga'; if (z >= 300) return 'arenisca'; return 'arcilla'; };
    /* desagües: puntos de los bordes por donde salen los ríos (delante, detrás, a los lados) */
    const OUT = [[0, 0.3], [0, 0.72], [1, 0.45], [2, 0.6], [3, 0.35]];
    const om = (i, j) => OUT.some(([e, f]) => (e === 0 && j === 0 && Math.abs(i - NX * f) < 1.5) || (e === 1 && j === NY - 1 && Math.abs(i - NX * f) < 1.5) || (e === 2 && i === 0 && Math.abs(j - NY * f) < 1.5) || (e === 3 && i === NX - 1 && Math.abs(j - NY * f) < 1.5));
    const cache = {};
    const model = () => {
      if (cache[S.cap]) return cache[S.cap];
      const steps = 300, save = []; for (let t = 0; t <= steps; t += 20) save.push(t);
      const M = T8.lem({ nx: NX, ny: NY, Lx: 12000, Ly: 8000, steps, save, outlets: [], outletMask: om, Kd: 20, K: 2.2,
        z0: (x, y) => 482 + NZ[cell(x, y)] * 4, lith: lithOf(S.cap), base: (t) => Math.max(240, 478 - t * 1.6) });
      return (cache[S.cap] = M);
    };
    const tsl = H.slider('Tiempo de erosión', 0, 15, 0.05, 0, (v) => (v < 0.05 ? 'inicio' : `fase ${H.f(v, 1)} de 15`), (v) => { S.f = v; draw(); });
    const capSeg = H.seg([['fina', 'Capa dura fina'], ['gruesa', 'Capa dura gruesa']], 'fina', (v) => { S.cap = v; draw(); });
    const chkR = H.h('label', { class: 'chk' }, H.h('input', { type: 'checkbox', checked: true, onchange: (e) => { S.rios = e.target.checked; blk.redraw(); } }), 'Ríos');
    const chkN = H.h('label', { class: 'chk' }, H.h('input', { type: 'checkbox', checked: true, onchange: (e) => { S.nombres = e.target.checked; blk.redraw(); } }), 'Nombres de las formas');
    const ro = H.h('div', { class: 'readouts' });
    const r1 = H.ro('Páramo o superficie estructural (más de 10 km², umbral orientativo)'), r2 = H.ro('Mesas y muelas (1-10 km², orientativo)'), r3 = H.ro('Cerros testigo (menos de 1 km², orientativo)'), r4 = H.ro('Antecerros (sin capa dura)'), r5 = H.ro('Encajamiento del río principal', 'wide');
    ro.append(r1, r2, r3, r4, r5);
    const desc = H.h('p', { class: 'small', 'aria-live': 'polite' });
    let forms = [];
    /* reconoce las formas en la imagen actual */
    const detect = (M, F) => {
      const nx = M.nx, ny = M.ny, cellKm = M.dx * M.dy / 1e6;
      const mask = F.L.map((k) => k === 'caliza');
      const { comps, lab } = T8.components(mask, nx, ny), out = [];
      for (const c of comps) {
        const a = c.cells.length * cellKm; if (c.cells.length < 3) continue;
        let sx = 0, sy = 0, zm = -1e9; for (const k of c.cells) { sx += k % nx; sy += Math.floor(k / nx); zm = Math.max(zm, F.z[k]); }
        const typ = a > 10 ? 'paramo' : a >= 1 ? 'mesa' : 'cerro';
        out.push({ typ, a, i: sx / c.cells.length, j: sy / c.cells.length, z: zm });
      }
      /* antecerros: cumbres de roca blanda que destacan sobre su entorno, lejos de la capa dura */
      for (let j = 3; j < ny - 3; j++) for (let i = 3; i < nx - 3; i++) {
        const k = j * nx + i; if (F.L[k] === 'caliza') continue; let isMax = true, mn = 1e9, nearCap = false;
        for (let b = -4; b <= 4 && isMax; b++) for (let a = -4; a <= 4; a++) { const ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii >= nx || jj >= ny) continue; const kk = jj * nx + ii; if (F.z[kk] > F.z[k]) { isMax = false; break; } mn = Math.min(mn, F.z[kk]); if (lab[kk] >= 0 && Math.abs(a) <= 2 && Math.abs(b) <= 2) nearCap = true; }
        if (isMax && !nearCap && F.z[k] - mn > 22 && F.z[k] > 300) out.push({ typ: 'ante', a: 0, i, j, z: F.z[k] });
      }
      return out;
    };
    const NAME = { paramo: 'Páramo', mesa: 'Mesa', cerro: 'Cerro testigo', ante: 'Antecerro' };
    let cur = null;
    const draw = () => {
      const M = model(); cur = { M, F: T8.frameAt(M, S.f) };
      forms = detect(M, cur.F);
      const n = (t) => forms.filter((f) => f.typ === t).length;
      r1.v.textContent = n('paramo'); r2.v.textContent = n('mesa'); r3.v.textContent = n('cerro'); r4.v.textContent = n('ante');
      let zr = 1e9; for (let i = 0; i < M.nx; i++) zr = Math.min(zr, cur.F.z[i]); r5.v.innerHTML = `${H.f(482 - zr)} m <small>bajo la superficie inicial</small>`;
      const st = S.f < 1 ? 'La superficie estructural primitiva está intacta: la capa de caliza forma el techo de toda la serie.' : n('paramo') ? 'Los ríos han abierto <b>valles en cornisa</b>: arriba, la cornisa de caliza; abajo, el talud de margas. Entre ellos queda el páramo.' : n('mesa') ? 'El páramo se ha troceado en <b>mesas</b> y <b>muelas</b> aisladas.' : n('cerro') ? 'Solo quedan <b>cerros testigo</b>: atestiguan que la caliza cubría toda la región.' : 'La caliza ha desaparecido: los cerros sin capa dura (<b>antecerros</b>) se rebajan deprisa hasta la siguiente capa resistente, la arenisca, que forma una nueva superficie estructural derivada.';
      desc.innerHTML = st;
      cv.setAttribute('aria-label', `Bloque diagrama de una serie horizontal erosionada. ${desc.textContent}`);
      blk.redraw();
    };
    const blk = T8.block(cv, () => cur && { ...cur, ve: 3.2, zBot: 160, zTop: 500, rivers: S.rios ? 6e6 : 0 }, (ctx, P) => {
      if (!S.nombres || !cur) return; const M = cur.M; const used = [];
      forms.sort((a, b) => b.a - a.a).forEach((f) => {
        const [x, y] = P(M.X(f.i), M.Y(f.j), f.z); if (used.some(([a, b]) => Math.abs(a - x) < 70 && Math.abs(b - y) < 22)) return; used.push([x, y]);
        T8.tag(ctx, x, y - 34, NAME[f.typ], { line: [x, y], bold: f.typ !== 'ante', size: 10.5 });
      });
    });
    card.append(H.h('h3', {}, 'Erosiona una serie horizontal'),
      H.h('p', { class: 'sub' }, 'Bloque de 12 × 8 km con una capa de caliza (dura) sobre margas (blandas), una capa de arenisca y arcillas. El modelo hace que los ríos se encajen a medida que baja su nivel de base y que las vertientes retrocedan más deprisa en la roca blanda. Mueve el tiempo: el programa reconoce y rotula las formas según su tamaño.'),
      H.h('div', { class: 'grid2 even' }, H.h('div', {}, tsl), H.h('div', { style: { paddingTop: '6px' } }, capSeg, H.h('div', { style: { marginTop: '8px' } }, chkR, ' ', chkN))),
      H.h('div', { class: 'viz framed', style: { marginTop: '8px' } }, cv), T8.legend(['caliza', 'marga', 'arenisca', 'arcilla']), desc, ro,
      H.h('p', { class: 'hint' }, 'Modelo simplificado de evolución del relieve: incisión de los ríos proporcional al caudal y a la pendiente, y retroceso de las vertientes, más rápido en la roca blanda. Las cifras de tiempo no son años: solo ordenan las fases. Exageración vertical × 3.'));
    el.append(card);

    /* ---------- 2. el perfil de un valle en cornisa y la formación de un cerro testigo ---------- */
    const c2 = H.h('div', { class: 'card' });
    const cv2 = H.h('canvas', { role: 'img', 'aria-label': 'Perfil de una plataforma estructural con su cornisa y su talud' });
    const S2 = { s: 0.25, sel: null };
    const TERMS = [
      ['sup', 'Superficie del páramo', 'Parte culminante de la plataforma estructural: la superficie llana de la capa dura. Es una superficie estructural derivada si la erosión ha quitado las capas que la cubrían.'],
      ['cor', 'Cornisa', 'Parte alta de la vertiente, casi vertical, labrada en la roca dura (caliza). Retrocede por desplome cuando la roca blanda de debajo se erosiona.'],
      ['tal', 'Talud', 'Parte baja de la vertiente, de pendiente más suave, en la roca blanda (margas, arcillas), cubierta a menudo por los derrubios caídos de la cornisa.'],
      ['val', 'Valle en cornisa', 'Valle con las dos vertientes en cornisa y talud. Separa dos plataformas estructurales.'],
      ['mes', 'Mesa', 'Plataforma aislada, todavía extensa, separada del páramo por valles en cornisa.'],
      ['cer', 'Cerro testigo', 'Pequeño cerro coronado por un resto de la capa dura: «atestigua» la extensión antigua de la plataforma.'],
      ['ant', 'Antecerro', 'Cerro de roca blanda que ha perdido su capa dura. Sin protección, se rebaja y redondea deprisa.'],
    ];
    const tbtn = H.h('div', { class: 'chipbar', role: 'group', 'aria-label': 'Partes del perfil' });
    TERMS.forEach(([k, n]) => { const b = H.h('button', { class: 'chip', type: 'button', 'aria-pressed': 'false' }, n); b.onclick = () => { S2.sel = S2.sel === k ? null : k; H.$$('button', tbtn).forEach((x) => x.setAttribute('aria-pressed', x === b && S2.sel === k)); tinfo.innerHTML = S2.sel ? `<b>${n}.</b> ${TERMS.find((t) => t[0] === k)[2]}` : 'Pulsa un término para verlo en el perfil.'; prof.redraw(); }; tbtn.append(b); });
    const tinfo = H.h('p', { class: 'small', 'aria-live': 'polite' }, 'Pulsa un término para verlo en el perfil.');
    const s2 = H.slider('Retroceso de las vertientes', 0, 1, 0.01, S2.s, (v) => (v < 0.34 ? 'mesa' : v < 0.7 ? 'cerro testigo' : 'antecerro'), (v) => { S2.s = v; prof.redraw(); });
    /* perfil: suma de «cerros con capa dura» que retroceden con s */
    const capTop = 88, capBot = 79, floor = 40, talS = 1.05;
    const hills = () => [[-60, 75], [56 + 10, 15 - 16 * S2.s], [86, 6.5 - 12 * S2.s]]; // [centro, semianchura de la capa]
    const zAt = (x) => {
      let z = floor;
      for (const [c, w] of hills()) {
        const d = Math.abs(x - c);
        if (w > 0) { if (d <= w) z = Math.max(z, capTop); else if (d <= w + 1.2) z = Math.max(z, capTop - (d - w) / 1.2 * (capTop - capBot)); else z = Math.max(z, capBot - (d - w - 1.2) * talS); }
        else { const hgt = Math.max(0, capBot - 4 + w * 2.8); z = Math.max(z, floor + (hgt - floor) * Math.exp(-((d / (7 + -w)) ** 2))); }
      }
      return z;
    };
    const prof = H.autoCanvas(cv2, (w) => Math.min(330, Math.max(200, w * 0.4)), (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const X = (x) => 10 + x / 100 * (w - 20), Y = (z) => h - 14 - (z - 20) / 80 * (h - 40);
      const lay = [[capBot, capTop + 20, 'caliza'], [floor - 30, capBot, 'marga']];
      ctx.save(); ctx.beginPath(); ctx.moveTo(X(0), Y(20)); for (let x = 0; x <= 100; x += 0.25) ctx.lineTo(X(x), Y(zAt(x))); ctx.lineTo(X(100), Y(20)); ctx.closePath(); ctx.clip();
      for (const [a, b, k] of lay) { ctx.fillStyle = T7R.pattern(ctx, T8.LITH[k].p); ctx.fillRect(0, Y(b), w, Y(a) - Y(b)); ctx.fillStyle = T8.css(T8.LITH[k].c, 0.55); ctx.fillRect(0, Y(b), w, Y(a) - Y(b)); }
      /* derrubios del talud */
      ctx.restore();
      ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 1.6; ctx.beginPath(); for (let x = 0; x <= 100; x += 0.25) (x ? ctx.lineTo(X(x), Y(zAt(x))) : ctx.moveTo(X(x), Y(zAt(x)))); ctx.stroke();
      /* superficie original (discontinua) */
      ctx.setLineDash([5, 4]); ctx.strokeStyle = 'rgba(28,40,54,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(0), Y(capTop)); ctx.lineTo(X(100), Y(capTop)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#5a6878'; ctx.font = '10.5px system-ui'; ctx.textAlign = 'right'; ctx.fillText('superficie estructural antes de la erosión', X(99), Y(capTop) - 5);
      const [c1, w1] = hills()[1], [c2, w2] = hills()[2];
      const hl = (x0, x1, z0, z1) => { ctx.fillStyle = 'rgba(180,83,29,.28)'; ctx.strokeStyle = '#b4531d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(X(x0), Y(z1), X(x1) - X(x0), Y(z0) - Y(z1)); ctx.fill(); ctx.stroke(); };
      const sel = S2.sel;
      if (sel === 'sup') hl(0, 15, capTop - 2, capTop + 3);
      if (sel === 'cor') hl(15, 16.6, capBot - 1, capTop + 1);
      if (sel === 'tal') hl(16.4, 16.2 + (capBot - floor) / talS, floor, capBot);
      if (sel === 'val') hl(15, c1 - Math.max(w1, 0) - 1, floor - 3, capTop + 3);
      if (sel === 'mes' && w1 > 2.5) hl(c1 - w1 - 1, c1 + w1 + 1, capBot - 2, capTop + 3);
      if (sel === 'cer') { if (w1 > 0 && w1 <= 2.5) hl(c1 - 6, c1 + 6, floor, capTop + 3); else if (w2 > 0) hl(c2 - 6, c2 + 6, floor, capTop + 3); }
      if (sel === 'ant') { if (w2 <= 0) hl(c2 - 9, c2 + 9, floor, capBot); else if (w1 <= 0) hl(c1 - 9, c1 + 9, floor, capBot); }
      /* rótulos automáticos */
      const lab = (x, z, t) => T8.tag(ctx, X(x), Y(z) - 26, t, { line: [X(x), Y(z)], size: 10 });
      lab(7, capTop, 'Páramo');
      lab(c1, Math.max(zAt(c1), 0), w1 > 2.5 ? 'Mesa' : w1 > 0 ? 'Cerro testigo' : 'Antecerro');
      lab(c2, zAt(c2), w2 > 2.5 ? 'Mesa' : w2 > 0 ? 'Cerro testigo' : 'Antecerro');
    });
    c2.append(H.h('h3', {}, 'Cornisa y talud: de la mesa al antecerro (figs. 8.6 y 8.7)'),
      H.h('p', { class: 'sub' }, 'Perfil de una plataforma estructural y de dos relieves separados de ella. Al retroceder las vertientes, la mesa se reduce a cerro testigo y, cuando pierde la capa dura, a antecerro.'),
      s2, H.h('div', { class: 'viz framed', style: { marginTop: '6px' } }, cv2), tbtn, tinfo);
    el.append(c2);

    /* ---------- 3. primitiva y derivada; red fluvial ---------- */
    el.append(H.h('div', { class: 'grid2 even' },
      H.html(`<div class="card"><h3>Superficie estructural primitiva y derivada (fig. 8.4)</h3>
        <p>Una <b>superficie estructural</b> es una superficie llana que coincide con el techo de una capa resistente. Es <b>primitiva</b> si esa capa era la última que se depositó y nunca la cubrió nada; es <b>derivada</b>, el caso más frecuente, si la erosión ha barrido las capas blandas que tenía encima. En el bloque de arriba, la caliza del techo es primitiva; la arenisca que aparece al final es una superficie estructural derivada.</p></div>`),
      H.html(`<div class="card"><h3>La red fluvial (2.1.1)</h3>
        <p>En una estructura horizontal no hay una dirección que la roca imponga a los ríos: la red es <b>dendrítica</b>, ramificada como un árbol, y sigue solo la pendiente general. Su papel es decisivo: los valles que abre son los que individualizan las mesas, los cerros testigo y los antecerros. Activa los ríos en el bloque y fíjate en que se ramifican en todas las direcciones.</p></div>`)));

    /* ---------- 4. relieve real ---------- */
    el.append(T8.realCard(['hita', 'alcarria', 'bardenas'], 'Páramos y cerros testigo reales'));

    el.append(H.selfCheck([
      { q: '¿Qué origina el relieve en una estructura horizontal?', opts: ['La erosión diferencial de rocas de distinta dureza', 'Los pliegues formados por una compresión lateral', 'Las fallas que separan bloques levantados y hundidos', 'Las erupciones volcánicas y sus coladas'], a: 0, ex: ' Las capas no están deformadas: el relieve sale del contraste de resistencia entre las rocas.' },
      { q: 'En un valle en cornisa, la cornisa está labrada en…', opts: ['La capa dura que corona la ladera', 'La roca blanda de la base de la serie', 'Los derrubios caídos al pie', 'Los aluviones del fondo del valle'], a: 0, ex: ' La cornisa es la parte alta y abrupta, en roca dura; el talud, más suave, en roca blanda.' },
      { q: '¿Qué diferencia un cerro testigo de un antecerro?', opts: ['El cerro testigo conserva la capa dura en su cima', 'El antecerro es siempre más alto que el cerro testigo', 'El cerro testigo es de origen volcánico', 'No hay diferencia: son sinónimos'], a: 0, ex: ' El antecerro ha perdido la capa protectora y se rebaja deprisa.' },
      { q: 'Según el manual, ¿qué permite distinguir entre páramo, mesa, muela y cerro testigo?', opts: ['Su tamaño', 'El tipo de roca de su cima', 'La edad de sus estratos', 'Su altitud absoluta'], a: 0, ex: ' Son la misma forma a escalas distintas.' },
      { q: 'Una superficie estructural derivada es la que…', opts: ['Queda al descubierto al erosionarse las capas que la cubrían', 'Se formó al depositarse la última capa de la serie', 'Corta los estratos con cualquier inclinación', 'Se forma por la acumulación de lavas'], a: 0, ex: ' La primitiva es el techo original de la serie, que nunca estuvo cubierto.' },
    ]));
  },
});
