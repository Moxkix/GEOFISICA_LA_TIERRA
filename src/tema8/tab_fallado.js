/* ===================== RELIEVE FALLADO ===================== */
H.tab({
  id: 'fallado', nav: 'Fallado', title: 'Los relieves fallados',
  init(el) {
    el.append(H.intro('Orógenos · 3.3', 'Los relieves fallados',
      'Cuando las rocas son rígidas, responden a los esfuerzos rompiéndose. La forma básica del relieve fallado es el <b>escarpe de falla</b>, el desnivel entre dos bloques. Según el papel de la tectónica y el de la erosión diferencial, el escarpe es <b>original</b>, <b>de línea de falla</b> (derivado) o <b>compuesto</b>.',
      'Manual: apartado 3.3<br>Figs. 8.20 a 8.26<br>Ilustraciones propias'));
    el.append(H.fix('los relieves fallados', [
      'El manual llama <i>rift valley</i> a una trinchera de las fallas de desgarre. No es así: un <b>rift</b> es una fosa de extensión limitada por fallas normales, como el Rift de África oriental o la fosa del Rin. Las fallas de desgarre forman valles lineales (la falla de San Andrés) y, en sus curvas o relevos de extensión, cuencas de tracción (<i>pull-apart</i>), como el mar Muerto.',
      'En la red concordante, el texto dice que el río corre «paralelo a los dos escarpes que delimitan este valle y que conforman el horst». Los escarpes que limitan el valle son los de la <b>fosa</b> (graben); los horsts quedan a los lados.',
      'En la figura 8.23a, «Côte d’Borgoña» es la <b>Côte-d’Or</b>, en Borgoña (Francia).',
    ]));
    el.append(H.html(`<p class="small">La geometría de las fallas (normales, inversas, de desgarre, salto, horst y graben) está en el tema 7: ${T8.link7('fallas', 'Tema 7b · Fallas')}.</p>`));

    /* ---------- 1. simulador de escarpes ---------- */
    const NC = 240, DX = 0.5, XF = (z) => 60 - (z - 50) * 0.3; // traza del plano de falla (buza hacia la derecha)
    const SOFT = 'marga', HARD = 'caliza';
    const SC = (l) => (T8.LITH[l].hard ? 4 : l === 'aluvion' ? 0.45 : 0.8);
    const SCN = {
      original: { n: 'Escarpe de falla original', stack: (b, s) => (s > 20 ? HARD : SOFT), z0: 80,
        ph: [['tect', 40, 0.6, 'La falla se mueve: el bloque de la derecha se hunde. El escarpe es el propio plano de falla.'], ['eros', 60, 0.25, 0, 'La erosión apenas actúa: la falla es reciente y las rocas del labio levantado son duras. El escarpe se conserva nítido.']] },
      directo: { n: 'Escarpe de línea de falla directo', stack: (b, s) => (s >= 30 && s <= 55 ? HARD : SOFT), z0: 80,
        ph: [['tect', 25, 1, 'La falla desnivela los bloques.'], ['level', 30, 48, 'La erosión arrasa el desnivel: la falla queda nivelada. En el labio levantado aflora la caliza; en el hundido, las margas.'], ['eros', 45, 0.6, 20, 'La erosión diferencial vacía las margas del bloque hundido. Reaparece un escarpe que mira, como la falla, hacia el bloque hundido.']] },
      invertido: { n: 'Escarpe de línea de falla invertido', stack: (b, s) => (s >= 60 && s <= 85 ? HARD : SOFT), z0: 90,
        ph: [['tect', 25, 1, 'La falla desnivela los bloques.'], ['level', 30, 48, 'La erosión arrasa el desnivel. Ahora la caliza aflora en el bloque hundido y las margas en el levantado.'], ['eros', 45, 0.6, 28, 'La erosión diferencial rebaja el bloque levantado, que es blando. El escarpe mira hacia el bloque levantado: el relieve se ha invertido.']] },
      revelado: { n: 'Escarpe de línea de falla revelado', stack: () => 'zocalo', z0: 70,
        ph: [['tectdep', 50, 0.6, 70, 'La falla se mueve mientras se sedimenta: la fosa se rellena a la vez que se hunde y nunca llega a haber escarpe.'], ['eros', 50, 0.8, 0, 'La erosión barre los sedimentos blandos y revela el plano de falla, que no se había visto nunca.']] },
      exhumado: { n: 'Escarpe de línea de falla exhumado', stack: () => 'zocalo', z0: 70,
        ph: [['tect', 30, 0.8, 'La falla crea un escarpe original.'], ['eros', 12, 0.3, 0, 'El escarpe se degrada un poco.'], ['dep', 18, 76, 'Una sedimentación posterior fosiliza el escarpe bajo una cobertera.'], ['eros', 40, 0.9, 0, 'La erosión desmantela la cobertera y exhuma el escarpe antiguo: el salto primitivo resurge.']] },
      rejuego: { n: 'Escarpe compuesto por rejuego de falla', stack: (b, s) => (s >= 30 && s <= 55 ? HARD : SOFT), z0: 80,
        ph: [['tect', 25, 1, 'La falla desnivela los bloques.'], ['level', 25, 48, 'La erosión nivela la falla.'], ['eros', 35, 0.6, 20, 'La erosión diferencial crea un escarpe de línea de falla directo.'], ['tect', 20, 0.75, 'Una nueva fase tectónica mueve otra vez la falla en el mismo sentido (rejuego directo). Al pie del escarpe derivado aparece un tramo de escarpe original.']] },
      exagerado: { n: 'Escarpe compuesto por exageración', stack: (b) => (b === 'U' ? 'zocalo' : SOFT), z0: 60,
        ph: [['tect', 30, 0.67, 'La falla pone en contacto rocas duras (labio levantado) con rocas blandas (labio hundido) y crea un escarpe original.'], ['eros', 70, 0.5, 5, 'La erosión diferencial rehúnde el labio hundido, blando. El escarpe acaba siendo mucho más alto que el salto de falla.']] },
    };
    const S = { k: 'directo', t: 1 };
    const sim = (sc, frac) => {
      const zs = new Float32Array(NC).fill(sc.z0), zb = new Float32Array(NC).fill(sc.z0); let offD = 0;
      const tot = sc.ph.reduce((a, p) => a + p[1], 0), nSteps = Math.round(frac * tot); let n = 0, cur = sc.ph[0];
      const blk = (i, z) => ((i + 0.5) * DX < XF(z) ? 'U' : 'D');
      const lith = (i, z) => (z > zb[i] + 1e-6 ? 'aluvion' : sc.stack(blk(i, z), blk(i, z) === 'D' ? z - offD : z));
      const slope = () => { for (let pass = 0; pass < 4; pass++) for (const dir of [1, -1]) for (let q = 0; q < NC; q++) { const i = dir > 0 ? q : NC - 1 - q; for (const nb of [i - 1, i + 1]) { if (nb < 0 || nb >= NC) continue; const l = lith(i, zs[i] - 0.05), lim = zs[nb] + SC(l) * DX; if (zs[i] > lim) { zs[i] = l === 'aluvion' ? Math.max(lim, zb[i]) : lim; zb[i] = Math.min(zb[i], zs[i]); } } } };
      for (const p of sc.ph) {
        for (let s = 0; s < p[1]; s++) {
          if (n >= nSteps) break; cur = p; n++;
          if (p[0] === 'tect' || p[0] === 'tectdep') { const d = p[2]; for (let i = 0; i < NC; i++) { const zf = 50 + (60 - (i + 0.5) * DX) / 0.3; if (zs[i] > zf) { zs[i] = Math.max(zf, zs[i] - d); zb[i] = Math.max(Math.min(zb[i], zf), zb[i] - d); } } offD -= d; if (p[0] === 'tectdep') for (let i = 0; i < NC; i++) zs[i] = Math.max(zs[i], p[3]); }
          else if (p[0] === 'level') { for (let i = 0; i < NC; i++) { zs[i] = Math.max(p[2], zs[i] - 1.4); zb[i] = Math.min(zb[i], zs[i]); } }
          else if (p[0] === 'dep') { for (let i = 0; i < NC; i++) if (zs[i] < p[2]) zs[i] = Math.min(p[2], zs[i] + 2.5); }
          else if (p[0] === 'eros') { for (let i = 0; i < NC; i++) { const l = lith(i, zs[i] - 0.05), r = p[2] * (T8.LITH[l].hard ? 0.05 : 1); zs[i] = Math.max(Math.min(zs[i], p[3]), zs[i] - r); zb[i] = Math.min(zb[i], zs[i]); } }
          slope();
        }
      }
      return { zs, zb, offD, lith, blk, cur, n };
    };
    const seg = H.h('select', { 'aria-label': 'Tipo de escarpe', class: 'sel', onchange: (e) => { S.k = e.target.value; esc.redraw(); } },
      ...Object.entries(SCN).map(([k, v]) => H.h('option', { value: k, selected: k === S.k }, v.n)));
    const tsl = H.slider('Evolución', 0, 1, 0.01, 1, (v) => H.f(v * 100) + ' %', (v) => { S.t = v; esc.redraw(); });
    const ro = H.h('div', { class: 'readouts' }); const rT = H.ro('Tipo', 'hl wide'), rS = H.ro('Salto de falla'), rD = H.ro('Desnivel topográfico'), rO = H.ro('El escarpe mira hacia'), rP = H.ro('Posición del escarpe');
    ro.append(rT, rS, rD, rO, rP);
    const ph = H.h('p', { class: 'small', 'aria-live': 'polite' });
    const cv = H.h('canvas', { role: 'img', 'aria-label': 'Corte de un escarpe de falla' });
    const esc = H.autoCanvas(cv, (w) => Math.min(360, Math.max(230, w * 0.42)), (ctx, w, h) => {
      const sc = SCN[S.k], R = sim(sc, S.t); ctx.clearRect(0, 0, w, h);
      const ZT = 100, X = (i) => 8 + i / NC * (w - 16), Y = (z) => h - 8 - z / ZT * (h - 30);
      const cw = (w - 16) / NC + 0.6;
      for (let i = 0; i < NC; i++) {
        let z0 = 0, l0 = R.lith(i, 0.25);
        for (let z = 0.5; z <= R.zs[i] + 0.25; z += 0.5) {
          const top = Math.min(z, R.zs[i]), l = z > R.zs[i] ? null : R.lith(i, z - 0.25);
          if (l !== l0 || z + 0.5 > R.zs[i] + 0.25) { const zz = l === l0 ? top : z - 0.5; ctx.fillStyle = T7R.pattern(ctx, T8.LITH[l0].p); ctx.fillRect(X(i), Y(zz), cw, Y(z0) - Y(zz)); ctx.fillStyle = T8.css(T8.LITH[l0].c, 0.55); ctx.fillRect(X(i), Y(zz), cw, Y(z0) - Y(zz)); z0 = zz; l0 = l; }
        }
      }
      /* plano de falla, solo en el sustrato */
      ctx.strokeStyle = '#b4531d'; ctx.lineWidth = 2.2; ctx.setLineDash([7, 4]); ctx.beginPath(); let started = false;
      for (let z = 0; z <= ZT; z += 0.5) { const x = XF(z), i = Math.floor(x / DX); if (i < 0 || i >= NC || z > Math.max(R.zb[Math.max(0, i - 1)], R.zb[i])) break; started ? ctx.lineTo(X(x / DX), Y(z)) : ctx.moveTo(X(x / DX), Y(z)); started = true; }
      ctx.stroke(); ctx.setLineDash([]);
      /* flechas de movimiento */
      const ax = X(XF(12) / DX); ctx.fillStyle = '#7a2f10'; ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center'; ctx.fillText('↑', ax - 14, Y(12)); ctx.fillText('↓', ax + 14, Y(12));
      ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 1.6; ctx.beginPath(); for (let i = 0; i < NC; i++) (i ? ctx.lineTo(X(i + 0.5), Y(R.zs[i])) : ctx.moveTo(X(0), Y(R.zs[0]))); ctx.stroke();
      /* medidas */
      const mean = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += R.zs[i]; return s / (b - a); };
      const zU = mean(20, 70), zD = mean(170, 225), des = zU - zD, salto = -R.offD;
      let gi = 0, gm = 0; for (let i = 60; i < 200; i++) { const g = Math.abs(R.zs[i + 1] - R.zs[i - 1]); if (g > gm) { gm = g; gi = i; } }
      const zm = R.zs[gi], dist = ((gi + 0.5) * DX - XF(zm)) * 20;
      rT.v.textContent = R.n ? (S.t < 0.999 && R.cur !== sc.ph[sc.ph.length - 1] ? `${sc.n} (en formación)` : sc.n) : 'Antes de la falla';
      rS.v.textContent = `${H.f(salto * 10)} m`; rD.v.textContent = `${H.f(Math.abs(des) * 10)} m`;
      rO.v.textContent = Math.abs(des) < 2 ? 'No hay escarpe' : des > 0 ? 'El bloque hundido (como la falla)' : 'El bloque levantado (invertido)';
      rP.v.textContent = Math.abs(des) < 2 || gm < 1 ? '—' : Math.abs(dist) < 60 ? 'Sobre el plano de falla' : `Retrocedido ${H.f(Math.abs(dist), 0)} m`;
      if (Math.abs(des) >= 2 && gm >= 1) T8.tag(ctx, X(gi), Y(zm) - 44, 'Escarpe', { line: [X(gi), Y(zm)], bold: true, size: 10.5 });
      if (S.k === 'rejuego' && R.cur === sc.ph[3]) { let k2 = -1; for (let i = 0; i < NC; i++) { const zf = 50 + (60 - (i + 0.5) * DX) / 0.3; if (Math.abs(R.zs[i] - zf) < 0.6 && R.zs[i] > R.zs[NC - 1] + 1) k2 = i; } if (k2 > 0) T8.tag(ctx, X(k2) + 70, Y(R.zs[k2]) - 30, 'Tramo original (rejuego)', { line: [X(k2), Y(R.zs[k2])], size: 10 }); }
      T8.tag(ctx, X(18), 6, 'Bloque levantado', { align: 'left', size: 10.5 }); T8.tag(ctx, X(NC - 18), 6, 'Bloque hundido', { align: 'right', size: 10.5 });
      ctx.fillStyle = '#b4531d'; ctx.font = '10.5px system-ui'; ctx.textAlign = 'left'; ctx.fillText('- - plano de falla', X(4), h - 14);
      ph.textContent = R.n ? R.cur[R.cur.length - 1] : 'Las capas aún no están falladas. Mueve la evolución.';
      cv.setAttribute('aria-label', `Corte de un ${sc.n.toLowerCase()}. ${ph.textContent} Salto de falla ${rS.v.textContent}, desnivel topográfico ${rD.v.textContent}; el escarpe mira hacia ${rO.v.textContent.toLowerCase()}.`);
    });
    const legKeys = ['caliza', 'marga', 'zocalo', 'aluvion'];
    el.append(H.h('div', { class: 'card' }, H.h('h3', {}, 'Tipos de escarpe de falla (figs. 8.20 a 8.23)'),
      H.h('p', { class: 'sub' }, 'Elige un tipo y mueve la evolución. Compara siempre dos medidas: el salto de falla, que es tectónico, y el desnivel topográfico, que es lo que vemos. Solo coinciden en el escarpe original.'),
      H.h('div', { class: 'grid2 even' }, H.h('div', { class: 'ctrl' }, H.h('label', {}, H.h('span', {}, 'Tipo de escarpe')), seg), tsl),
      H.h('div', { class: 'viz framed', style: { marginTop: '6px' } }, cv), T8.legend(legKeys), ph, ro,
      H.h('p', { class: 'hint' }, 'Corte esquemático: las alturas están exageradas respecto a las distancias.')));
    el.append(H.html(`<div class="card"><h3>Resumen de los escarpes</h3><div style="overflow-x:auto"><table class="t"><thead><tr><th style="width:24%">Tipo</th><th>Quién lo hace</th><th>Rasgo para reconocerlo</th></tr></thead><tbody>
      <tr><td><b>Original o primitivo</b></td><td>La tectónica</td><td>Desnivel = salto de falla; la ladera es el plano de falla. Falla reciente, roca dura en el labio levantado.</td></tr>
      <tr><td><b>De línea de falla directo</b></td><td>La erosión diferencial, tras nivelarse la falla</td><td>Mira hacia el bloque hundido; su altura no tiene por qué coincidir con el salto.</td></tr>
      <tr><td><b>De línea de falla invertido</b></td><td>La erosión diferencial</td><td>Mira hacia el bloque levantado: inversión del relieve.</td></tr>
      <tr><td><b>Revelado</b></td><td>Erosión de sedimentos depositados a la vez que la falla se movía</td><td>La falla nunca tuvo escarpe visible hasta ahora.</td></tr>
      <tr><td><b>Exhumado</b></td><td>Erosión de una cobertera posterior a la falla</td><td>Resurge un escarpe antiguo que estuvo fosilizado.</td></tr>
      <tr><td><b>Compuesto</b></td><td>La tectónica y la erosión, juntas</td><td>Por rejuego de la falla o por exageración del escarpe por erosión diferencial: una parte es original y otra derivada.</td></tr>
      </tbody></table></div></div>`));

    /* ---------- 2. estilo germánico: horsts, fosas y facetas ---------- */
    const NX = 96, NY = 56, LX = 14000, LY = 8000, NZ = T8.noise(NX, NY, 5, 3);
    const BL = [[0, 2800, 0.15, 'Fosa'], [2800, 6200, 2.0, 'Horst'], [6200, 8600, 0, 'Fosa'], [8600, 11200, 1.1, 'Horst'], [11200, 14000, 0.3, 'Bloque escalonado']];
    const rate = (x) => BL.find((b) => x >= b[0] && x < b[1])[2];
    let MG = null;
    const model = () => MG || (MG = T8.lem({ nx: NX, ny: NY, Lx: LX, Ly: LY, steps: 280, save: Array.from({ length: 15 }, (_, i) => i * 20), outlets: ['front'], Kd: 15, K: 1.5,
      z0: (x, y) => 300 + NZ[Math.min(NY - 1, Math.floor(y / LY * NY)) * NX + Math.min(NX - 1, Math.floor(x / LX * NX))] * 4 + y * 0.003, lith: () => 'zocalo', uplift: (x, y, t) => (t < 220 ? rate(x) : 0) }));
    const S2 = { f: 9, lab: true };
    const cv2 = H.h('canvas', { role: 'img', 'aria-label': 'Bloque diagrama de un relieve de estilo germánico' });
    const t2 = H.slider('Tiempo', 0, 14, 0.05, S2.f, (v) => (v < 0.05 ? 'inicio' : v <= 11 ? `fallas activas · fase ${H.f(v, 1)}` : `fallas inactivas · fase ${H.f(v, 1)}`), (v) => { S2.f = v; upd2(); });
    const chk2 = H.h('label', { class: 'chk' }, H.h('input', { type: 'checkbox', checked: true, onchange: (e) => { S2.lab = e.target.checked; b2.redraw(); } }), 'Nombres de las formas');
    const d2 = H.h('p', { class: 'small', 'aria-live': 'polite' });
    let cur2 = null;
    const upd2 = () => {
      const M = model(); cur2 = { M, F: T8.frameAt(M, S2.f) };
      d2.textContent = S2.f < 1 ? 'Una superficie casi plana de rocas cristalinas, fracturada por fallas paralelas.'
        : S2.f <= 11 ? 'Los bloques se mueven a distinto ritmo: horsts que se levantan y fosas que quedan hundidas. Los ríos se instalan en las fosas y corren paralelos a los escarpes (red concordante). En los frentes de los horsts, los barrancos que bajan hacia el labio hundido recortan el escarpe en facetas triangulares.'
          : 'Las fallas ya no se mueven. La erosión retoca los escarpes, que retroceden y pierden nitidez, y las facetas se van borrando.';
      cv2.setAttribute('aria-label', 'Bloque diagrama de un relieve de estilo germánico, con dos horsts, dos fosas y un bloque escalonado. ' + d2.textContent);
      b2.redraw();
    };
    const b2 = T8.block(cv2, () => cur2 && { ...cur2, ve: 2.4, zBot: 100, zTop: 760, rivers: 2.5e6 }, (ctx, P) => {
      if (!S2.lab || !cur2 || S2.f < 1) return; const { M, F } = cur2; const jm = Math.round(NY * 0.6);
      for (const [a, b, , n] of BL) { const x = (a + b) / 2, i = Math.min(NX - 1, Math.round(x / LX * NX - 0.5)); const [px, py] = P(x, M.Y(jm), F.z[jm * NX + i]); T8.tag(ctx, px, py - 40, n, { line: [px, py], bold: true, size: 10.5 }); }
      if (S2.f > 3 && S2.f <= 12) { const x = 6200, j = Math.round(NY * 0.25), i = Math.round(x / LX * NX) - 2; const [px, py] = P(M.X(i), M.Y(j), F.z[j * NX + i]); T8.tag(ctx, px + 40, py + 30, 'Facetas triangulares', { line: [px, py], size: 10 }); }
    }, 0.5);
    el.append(H.h('div', { class: 'card' }, H.h('h3', {}, 'Estilo germánico: horsts, fosas y facetas (figs. 8.21, 8.22e y 8.25)'),
      H.h('p', { class: 'sub' }, 'Un zócalo cristalino roto por fallas normales paralelas: es el estilo de los macizos antiguos rotos en bloques, como la fosa del Rin entre los Vosgos y la Selva Negra. En el Sistema Central los bloques se levantaron por fallas inversas, en la compresión alpina, pero la morfología de horsts (Gredos, Guadarrama) y fosas (Tiétar) es la misma. Los ríos desaguan por el borde delantero.'),
      H.h('div', { class: 'grid2 even' }, t2, H.h('div', { style: { paddingTop: '14px' } }, chk2)),
      H.h('div', { class: 'viz framed', style: { marginTop: '6px' } }, cv2), T8.legend(['zocalo']), d2,
      H.html(`<p class="hint">Modelo simplificado. Exageración vertical × 2,4. El tema 7 tiene el horst y la fosa en corte: ${T8.link7('fallas', 'Tema 7b · Fallas')}.</p>`)));
    setTimeout(upd2, 60);

    /* ---------- 3. la red hidrográfica ---------- */
    el.append(H.html(`<div class="card"><h3>La red hidrográfica en los relieves fallados (3.3.4)</h3>
      <ul>
        <li><b>Concordante</b>: aprovecha las fallas. Los ríos van por las fosas y por los labios hundidos, sobre todo si están basculados hacia el labio levantado: son <b>valles tectónicos</b>. Los que siguen una línea de falla sin escarpe, porque la roca triturada es más fácil de erosionar, son <b>valles erosivos</b> o de línea de falla, y pueden crear escarpes derivados.</li>
        <li><b>Discordante</b>: cruza las fallas sin hacerles caso, por <b>antecedencia</b> (el río ya estaba antes de que se movieran) o por <b>sobreimposición</b> (se instaló sobre una cobertera que las ocultaba). Lo explica la pestaña <a href="#plegado">Relieve plegado</a>.</li>
      </ul>
      <p class="small">Las fallas profundas de los macizos antiguos pueden canalizar magma: por eso hay alineaciones de volcanes sobre fracturas, como el Campo de Calatrava o la Garrotxa (pestaña <a href="#volcanico">Volcánico</a>).</p></div>`));

    el.append(T8.realCard(['gredos', 'alhamamurcia', 'teton', 'cotedor'], 'Relieves fallados reales'));
    el.append(H.selfCheck([
      { q: 'En un escarpe de falla original…', opts: ['El desnivel topográfico es igual al salto de falla', 'El escarpe mira siempre hacia el bloque levantado', 'La falla ha estado fosilizada por sedimentos', 'El desnivel es siempre mayor que el salto'], a: 0, ex: ' Y la ladera coincide con el plano de falla.' },
      { q: 'Un escarpe de línea de falla invertido mira hacia…', opts: ['El bloque levantado, porque allí la roca es más blanda', 'El bloque hundido, porque allí la roca es más dura', 'El bloque hundido, como el plano de la propia falla', 'La dirección en que corren los ríos principales'], a: 0, ex: ' Es una inversión del relieve por erosión diferencial.' },
      { q: '¿Qué diferencia un escarpe revelado de uno exhumado?', opts: ['En el revelado, la cobertera se depositó mientras la falla se movía', 'En el revelado, la falla está en rocas duras y en el exhumado, en blandas', 'En el exhumado, el escarpe es siempre más alto que el salto de falla', 'Solo el revelado tiene facetas triangulares'], a: 0, ex: ' En el exhumado, la cobertera fosilizó un escarpe que ya existía.' },
      { q: 'Las facetas triangulares se forman…', opts: ['Por barrancos perpendiculares al escarpe que bajan al labio hundido', 'Por la intersección de dos fallas de desgarre que se cortan en ángulo', 'Por el plegamiento de las capas del labio levantado', 'Por la meteorización química de los granitos del escarpe'], a: 0, ex: ' Separan los tramos de escarpe que quedan entre barranco y barranco.' },
      { q: 'Un rift, como el de África oriental, es…', opts: ['Una fosa de extensión limitada por fallas normales', 'Una trinchera de una falla de desgarre', 'Un pliegue tumbado erosionado por los ríos', 'Un cabalgamiento con ventanas tectónicas'], a: 0, ex: ' El manual lo atribuye a las fallas de desgarre; es un error: el rift es extensional.' },
    ]));
  },
});
