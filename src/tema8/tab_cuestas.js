/* ===================== RELIEVE MONOCLINAL: CUESTAS ===================== */
H.tab({
  id: 'cuestas', nav: 'Cuestas', title: 'Relieve monoclinal: las cuestas',
  init(el) {
    el.append(H.intro('Cuencas sedimentarias · 2.2', 'Cuestas, crestas y hog-backs: el relieve monoclinal',
      'En los bordes de las cuencas, o donde la tectónica ha inclinado la serie hacia un solo lado, las capas duras forman relieves <b>disimétricos</b>: un frente abrupto y un dorso suave que sigue la inclinación de los estratos. Cambia el buzamiento y verás pasar la cuesta a cresta y a barra; después erosiona una serie inclinada y clasifica los ríos de su red en enrejado.',
      'Manual: apartado 2.2<br>Figs. 8.8 a 8.10<br>Ilustraciones propias'));
    el.append(H.fix('las cuestas', [
      'Los límites de buzamiento (cuesta de 2° a 20°, cresta monoclinal de más de 20° y barra o hog-back cerca de 90°) son los del manual. Otros autores llaman <i>hog-back</i> a cualquier cresta de buzamiento fuerte, desde unos 30°-45°, y reservan «barra» para las capas casi verticales.',
    ]));

    el.append(H.html(`<p class="small">El dorso o reverso de la cuesta solo coincide con la superficie de la capa dura (superficie estructural) si la erosión no la ha rebajado. En las cuestas de bajo buzamiento, el dorso puede ser casi una superficie de erosión que corta la capa en bisel.</p>`));
    /* ---------- 1. perfil de una cuesta según el buzamiento ---------- */
    const c1 = H.h('div', { class: 'card' });
    const cv1 = H.h('canvas', { role: 'img', 'aria-label': 'Perfil de un relieve monoclinal' });
    const S = { dip: 8, r: 0.3, lab: true };
    const sDip = H.slider('Buzamiento de los estratos', 0, 90, 1, S.dip, (v) => v + '°', (v) => { S.dip = v; prof.redraw(); });
    const sR = H.slider('Retroceso del frente por la erosión', 0, 1, 0.01, S.r, (v) => H.f(v * 100) + ' %', (v) => { S.r = v; prof.redraw(); });
    const chk = H.h('label', { class: 'chk' }, H.h('input', { type: 'checkbox', checked: true, onchange: (e) => { S.lab = e.target.checked; prof.redraw(); } }), 'Nombres de las partes');
    const ro = H.h('div', { class: 'readouts' }); const rT = H.ro('Forma (criterio del manual)', 'hl wide'), rD = H.ro('Pendiente del dorso'), rF = H.ro('Pendiente del frente (talud)');
    ro.append(rT, rD, rF);
    const kind = (d) => (d < 2 ? ['Estructura horizontal', 'Con menos de 2° la capa dura forma mesas y páramos, no cuestas.'] : d <= 20 ? ['Cuesta', 'Frente abrupto y dorso largo y suave: la forma más disimétrica.'] : d < 80 ? ['Cresta monoclinal', 'El dorso es tan empinado como el frente: una sierra alargada y estrecha.'] : ['Barra monoclinal u hog-back', 'La capa dura está casi vertical: forma una muralla estrecha con las dos vertientes empinadas.']);
    const prof = H.autoCanvas(cv1, (w) => Math.min(360, Math.max(220, w * 0.42)), (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const d = H.clamp(S.dip, 0, 90), dr = Math.max(0.5, Math.min(89.3, d)) * Math.PI / 180, tn = Math.tan(dr), sn = Math.sin(dr), cs = Math.cos(dr);
      const P0 = 13, TH = 3.2, floor = 8, Zcap = 34, tal = 0.36, ZB = 0, ZT = 46;
      /* anchura del corte según el buzamiento, para que quepa una cuesta entera (con exageración vertical) */
      const XW = Math.max((ZT - ZB) * (w - 16) / (h - 26), d < 2 ? 100 : H.clamp(1.15 * (Zcap - floor) / tn + 45, 70, 300)), ve = XW / 100 * (w - 16) / (h - 26) * (ZT - ZB) / 100 * 100 / 46 * 0.46;
      const X = (x) => 8 + x / XW * (w - 16), Y = (z) => h - 10 - (z - ZB) / (ZT - ZB) * (h - 26);
      /* capas: distancia normal u = x·sen + z·cos (buzan hacia la derecha); una capa dura corta el nivel de cumbres en x = 0,3·XW */
      const u0 = 0.3 * XW * sn + Zcap * cs - TH;
      const uOf = (x, z) => x * sn + z * cs;
      const hardAt = (x, z) => { const u = uOf(x, z) - u0; const m = ((u % P0) + P0) % P0; return m < TH; };
      const prof = new Float64Array(801), xs = (i) => i / 800 * XW; prof.fill(floor);
      const labs = [];
      if (d < 2) { for (let i = 0; i <= 800; i++) prof[i] = Zcap; }
      else {
        const kMin = Math.floor((uOf(0, floor) - u0) / P0) - 1, kMax = Math.ceil((uOf(XW, Zcap) - u0) / P0) + 1;
        for (let k = kMin; k <= kMax; k++) {
          const uTop = u0 + k * P0 + TH; // techo de la capa dura (distancia normal)
          const xCap = (uTop - Zcap * cs) / sn; // donde el techo corta el nivel de cumbres
          const run = (Zcap - floor) / tn; // longitud del dorso hasta el fondo
          const xc = xCap + S.r * run * 0.85, zc = Zcap - (xc - xCap) * tn; if (zc < floor + 1.2) continue;
          const zb = Math.max(floor, zc - Math.min(TH / cs, Math.max(1.6, (zc - floor) * 0.35)));
          for (let i = 0; i <= 800; i++) {
            const x = xs(i); let z;
            if (x >= xc) z = Math.min(zc, (uTop - x * sn) / cs);
            else if (x >= xc - 0.3) z = zb + (zc - zb) * (x - (xc - 0.3)) / (0.3);
            else z = zb - (xc - 0.3 - x) * tal;
            prof[i] = Math.max(prof[i], Math.min(Zcap, z));
          }
          if (xc > XW * 0.08 && xc < XW * 0.92) labs.push({ xc, zc, zb, xDor: Math.min(XW * 0.94, xc + Math.min(XW * 0.3, (zc - floor) / tn * 0.5)), xTal: Math.max(XW * 0.03, xc - (zb - floor) / tal * 0.5) });
        }
      }
      void ve;
      /* estratos recortados por el perfil */
      ctx.save(); ctx.beginPath(); ctx.moveTo(X(0), Y(ZB)); for (let i = 0; i <= 800; i++) ctx.lineTo(X(xs(i)), Y(prof[i])); ctx.lineTo(X(XW), Y(ZB)); ctx.closePath(); ctx.clip();
      const sx = XW / 180, sz = 0.5;
      for (let x = 0; x < XW; x += sx) for (let z = ZB; z < ZT; z += sz) {
        const hd = hardAt(x + sx / 2, z + sz / 2); ctx.fillStyle = hd ? '#c4d0de' : '#bec4a8'; ctx.fillRect(X(x), Y(z + sz), X(x + sx) - X(x) + 0.6, Y(z) - Y(z + sz) + 0.6);
      }
      /* trama de la caliza: líneas de estratificación */
      ctx.strokeStyle = 'rgba(40,40,40,.35)'; ctx.lineWidth = 0.8;
      for (let kk = -40; kk < 40; kk++) for (const du of [0, TH]) { const uu = u0 + kk * P0 + du; ctx.beginPath(); ctx.moveTo(X(0), Y((uu - 0 * sn) / cs)); ctx.lineTo(X(XW), Y((uu - XW * sn) / cs)); ctx.stroke(); }
      ctx.restore();
      ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 1.7; ctx.beginPath(); for (let i = 0; i <= 800; i++) (i ? ctx.lineTo(X(xs(i)), Y(prof[i])) : ctx.moveTo(X(xs(i)), Y(prof[i]))); ctx.stroke();
      /* lecturas */
      const [k, txt] = kind(d); rT.v.innerHTML = `${k} <small>· ${txt}</small>`;
      rD.v.innerHTML = d < 2 ? '—' : `${H.f(d)}° <small>(= buzamiento)</small>`; rF.v.innerHTML = d < 2 ? '—' : `${H.f(Math.atan(tal) * 180 / Math.PI)}° <small>en la roca blanda</small>`;
      const veR = (XW / (w - 16)) / ((ZT - ZB) / (h - 26));
      cv1.setAttribute('aria-label', `Perfil de un relieve monoclinal con estratos que buzan ${d}°: ${k}.`);
      if (S.lab && labs.length) {
        const L = labs.sort((a, b) => Math.abs(a.xc - 45) - Math.abs(b.xc - 45))[0];
        T8.tag(ctx, X(L.xc), Y(L.zc) - 40, d > 20 ? 'Cumbre' : 'Cornisa', { line: [X(L.xc), Y(L.zc)], size: 10 });
        if (d <= 70) T8.tag(ctx, X(L.xDor), Y(L.zc - (L.xDor - L.xc) * tn) - 30, d > 20 ? 'Dorso empinado' : 'Dorso o reverso', { line: [X(L.xDor), Y(L.zc - (L.xDor - L.xc) * tn)], size: 10 });
        T8.tag(ctx, X(L.xTal), Y((L.zb + floor) / 2) - 34, 'Talud (frente)', { line: [X(L.xTal), Y((L.zb + floor) / 2)], size: 10 });
        T8.tag(ctx, X(Math.max(XW * 0.04, L.xc - (L.zb - floor) / tal - XW * 0.03)), Y(floor) + 4, 'Depresión al pie del frente', { size: 10 });
      }
      ctx.fillStyle = '#5a6878'; ctx.font = '10.5px system-ui'; ctx.textAlign = 'right'; ctx.fillText(`buzamiento ${d}° → · exageración vertical × ${H.f(veR, 1)} (los ángulos de las lecturas son los reales)`, w - 10, 14);
    });
    c1.append(H.h('h3', {}, 'Del buzamiento a la forma (fig. 8.8)'),
      H.h('p', { class: 'sub' }, 'Serie de calizas duras (azuladas) y margas blandas (verdosas) que buzan hacia la derecha. El dorso sigue la capa dura; el frente la corta: arriba, la cornisa; abajo, el talud en la roca blanda. Al retroceder el frente, la cuesta pierde altura y se desplaza en el sentido del buzamiento.'),
      H.h('div', { class: 'grid2 even' }, H.h('div', {}, sDip), H.h('div', {}, sR, chk)), H.h('div', { class: 'viz framed', style: { marginTop: '6px' } }, cv1), ro,
      T8.legend(['caliza', 'marga']));
    el.append(c1);

    /* ---------- 2. bloque con la red en enrejado ---------- */
    const c2 = H.h('div', { class: 'card' });
    const cv2 = H.h('canvas', { role: 'img', 'aria-label': 'Bloque diagrama de un relieve en cuestas con su red fluvial' });
    const S2 = { f: 10, cls: true };
    const NX = 84, NY = 60, LX = 12000, LY = 8600, NZ = T8.noise(NX, NY, 21, 3), DIP = 0.065, PER = 120;
    const cell = (x, y) => Math.min(NY - 1, Math.max(0, Math.floor(y / LY * NY))) * NX + Math.min(NX - 1, Math.max(0, Math.floor(x / LX * NX)));
    /* capas que buzan hacia la derecha (x creciente): u = z + x·DIP */
    const lith = (x, y, z) => { const u = z + x * DIP; const m = ((u % PER) + PER) % PER; return m < 34 ? 'caliza' : 'marga'; };
    let M2 = null;
    const model = () => M2 || (M2 = T8.lem({ nx: NX, ny: NY, Lx: LX, Ly: LY, steps: 260, save: Array.from({ length: 14 }, (_, i) => i * 20), Kd: 18, K: 2.2,
      outlets: [], outletMask: (i, j) => i === NX - 1 && (Math.abs(j - NY * 0.3) < 1.5 || Math.abs(j - NY * 0.72) < 1.5),
      z0: (x, y) => 700 - x * 0.022 + NZ[cell(x, y)] * 6, lith, base: (t) => Math.max(150, 455 - t * 1.4) }));
    const CL = { con: ['Cataclinal o consecuente', '#1f4e8b', []], sub: ['Ortoclinal o subsecuente', '#0e7a6b', [7, 4]], obs: ['Anaclinal u obsecuente', '#b4531d', [2, 3]], pen: ['Peneconsecuente', '#6b4b9a', [9, 3, 2, 3]] };
    let cur2 = null, segs = [];
    const classify = (F, M) => {
      segs = []; const thr = 1.2e6, big = 1.6e7;
      for (let k = 0; k < F.z.length; k++) {
        if (F.A[k] < thr) continue; const r = F.rec[k]; if (r === k) continue; const i = k % M.nx, j = (k - i) / M.nx, i2 = r % M.nx, j2 = (r - i2) / M.nx;
        /* sentido medio en 3 celdas aguas abajo */
        let q = k, n = 0; while (n < 3 && F.rec[q] !== q) { q = F.rec[q]; n++; } const qi = q % M.nx, qj = (q - qi) / M.nx; const dx = qi - i, dy = qj - j, ang = Math.atan2(dy, dx) * 180 / Math.PI;
        let c; if (Math.abs(dx) >= Math.abs(dy) * 0.9) c = dx > 0 ? (F.A[k] > big ? 'con' : 'pen') : 'obs'; else c = 'sub';
        segs.push([k, r, c, F.A[k]]); void ang; void i2; void j2;
      }
    };
    const blk2 = T8.block(cv2, () => cur2 && { ...cur2, ve: 2.6, zBot: 80, rivers: 0 }, (ctx, P) => {
      if (!cur2) return; const { M, F } = cur2;
      for (const [k, r, c, A] of segs) {
        const i = k % M.nx, j = (k - i) / M.nx, i2 = r % M.nx, j2 = (r - i2) / M.nx;
        ctx.strokeStyle = S2.cls ? CL[c][1] : '#1f6f8b'; ctx.setLineDash(S2.cls ? CL[c][2] : []); ctx.lineWidth = H.clamp(Math.log10(A / 1.2e6) * 2 + 1.4, 1.4, 4.5); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(...P(M.X(i), M.Y(j), F.z[k] + 2)); ctx.lineTo(...P(M.X(i2), M.Y(j2), F.z[r] + 2)); ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.fillStyle = '#1c2836'; ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillText('Los estratos buzan hacia la derecha →', 10, 16);
    });
    const tsl = H.slider('Tiempo de erosión', 0, 13, 0.05, S2.f, (v) => `fase ${H.f(v, 1)} de 13`, (v) => { S2.f = v; upd2(); });
    const chk2 = H.h('label', { class: 'chk' }, H.h('input', { type: 'checkbox', checked: true, onchange: (e) => { S2.cls = e.target.checked; blk2.redraw(); } }), 'Clasificar los ríos por su relación con el buzamiento');
    const leg = H.h('div', { class: 'legend', role: 'list', 'aria-label': 'Tipos de río' });
    for (const [, [n, c, dsh]] of Object.entries(CL)) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('width', '34'); s.setAttribute('height', '10'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<line x1="2" y1="5" x2="32" y2="5" stroke="${c}" stroke-width="3" stroke-dasharray="${dsh.join(' ')}"/>`; leg.append(H.h('span', { role: 'listitem' }, s, ' ' + n)); }
    const ro2 = H.h('div', { class: 'readouts' }); const rc = {}; for (const k of Object.keys(CL)) { rc[k] = H.ro(CL[k][0]); ro2.append(rc[k]); }
    const upd2 = () => {
      const M = model(); cur2 = { M, F: T8.frameAt(M, S2.f) }; classify(cur2.F, M);
      for (const k of Object.keys(CL)) rc[k].v.innerHTML = `${H.f(segs.filter((s) => s[2] === k).length * M.dx / 1000, 1)} <small>km</small>`;
      blk2.redraw();
    };
    c2.append(H.h('h3', {}, 'Erosiona una serie inclinada: la red en enrejado (fig. 8.10)'),
      H.h('p', { class: 'sub' }, 'Serie de calizas y margas que buza unos 4° hacia la derecha: en la cara delantera del bloque se ven las cuestas de perfil, con el frente a la izquierda y el dorso a la derecha. Los ríos principales bajan siguiendo el buzamiento y cortan las cuestas; sus afluentes se instalan en las depresiones de roca blanda, al pie de los frentes. El programa clasifica cada tramo según su dirección respecto al buzamiento (color y tipo de línea).'),
      H.h('div', { class: 'grid2 even' }, tsl, H.h('div', { style: { paddingTop: '14px' } }, chk2)), H.h('div', { class: 'viz framed', style: { marginTop: '6px' } }, cv2), leg, T8.legend(['caliza', 'marga']), ro2,
      H.h('p', { class: 'hint' }, 'Criterio: cataclinal, si el tramo baja en el sentido del buzamiento (consecuente si es un río principal; peneconsecuente si es un subafluente que baja por un dorso); anaclinal u obsecuente, si va en sentido contrario, bajando por un frente; ortoclinal o subsecuente, si corre paralelo a los frentes. Es una clasificación automática y aproximada.'));
    el.append(c2);
    upd2();

    /* ---------- 3. ejercicio: clasifica los ríos ---------- */
    const c3 = H.h('div', { class: 'card' });
    const RIV = [['A', 'con'], ['B', 'sub'], ['C', 'obs'], ['D', 'pen'], ['E', 'sub']];
    const svg = `<svg viewBox="0 0 560 300" role="img" aria-label="Mapa esquemático de un relieve en cuestas con cinco ríos señalados con las letras A a E. Las cuestas tienen el frente hacia abajo del mapa y el buzamiento hacia arriba. El río A baja hacia arriba cruzando las cuestas; B y E corren de izquierda a derecha al pie de los frentes; C baja por un frente hacia abajo; D baja por un dorso hacia arriba.">
      <rect width="560" height="300" fill="#f7f3ea"/>
      ${[70, 160, 245].map((y, i) => `<path d="M0 ${y} C 140 ${y - 8}, 420 ${y + 8}, 560 ${y}" fill="none" stroke="#5a6878" stroke-width="3"/><path d="M0 ${y} C 140 ${y - 8}, 420 ${y + 8}, 560 ${y} L 560 ${y - 34} C 420 ${y - 26}, 140 ${y - 42}, 0 ${y - 34}z" fill="#c4d0de" opacity=".85"/>${Array.from({ length: 22 }, (_, k) => `<line x1="${12 + k * 25}" y1="${y + 1}" x2="${12 + k * 25}" y2="${y + 9}" stroke="#5a6878" stroke-width="1.4"/>`).join('')}<text x="8" y="${y - 40}" font-size="11" fill="#1c2836">${i === 0 ? 'dorso ↑ (buzamiento)' : ''}</text>`).join('')}
      <path d="M280 300 C 290 240, 270 170, 285 100 S 290 30, 300 0" fill="none" stroke="#1f4e8b" stroke-width="4"/>
      <path d="M30 186 C 120 184, 200 182, 282 180" fill="none" stroke="#1f6f8b" stroke-width="2.6"/>
      <path d="M520 98 C 440 94, 360 92, 287 90" fill="none" stroke="#1f6f8b" stroke-width="2.6"/>
      <path d="M150 168 C 152 175, 150 180, 152 184" fill="none" stroke="#1f6f8b" stroke-width="2.2"/>
      <path d="M420 120 C 424 108, 426 100, 430 95" fill="none" stroke="#1f6f8b" stroke-width="2.2"/>
      ${[[300, 270, 'A'], [60, 200, 'B'], [138, 174, 'C'], [436, 128, 'D'], [480, 84, 'E']].map(([x, y, t]) => `<circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="#1c2836"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="12" font-weight="bold" fill="#1c2836">${t}</text>`).join('')}
      <text x="552" y="294" text-anchor="end" font-size="11" fill="#1c2836">frentes de cuesta: línea gruesa con trazos</text>
    </svg>`;
    const OPTS = [['', 'Elige…'], ['con', 'Cataclinal o consecuente'], ['sub', 'Ortoclinal o subsecuente'], ['obs', 'Anaclinal u obsecuente'], ['pen', 'Peneconsecuente']];
    const form = H.h('div', { class: 'grid2 even' });
    const sels = RIV.map(([l]) => { const s = H.h('select', { 'aria-label': `Tipo del río ${l}` }, ...OPTS.map(([v, t]) => H.h('option', { value: v }, t))); form.append(H.h('div', { class: 'ctrl' }, H.h('label', {}, H.h('span', {}, `Río ${l}`)), s)); return s; });
    const out = H.h('div', { 'aria-live': 'polite' });
    const btn = H.h('button', { class: 'btn acc sm', type: 'button' }, 'Comprobar');
    btn.onclick = () => {
      let ok = 0; const EX = { A: 'baja en el sentido del buzamiento y atraviesa las cuestas: es el río principal.', B: 'corre al pie de un frente, paralelo a él, sobre la roca blanda.', C: 'nace en un frente de cuesta y baja por él, contra el buzamiento.', D: 'baja por un dorso, a favor del buzamiento, pero es un subafluente.', E: 'corre al pie de un frente, paralelo a él.' };
      out.innerHTML = '<ul class="small">' + RIV.map(([l, c], i) => { const g = sels[i].value === c; if (g) ok++; return `<li><b>${l}: ${g ? 'correcto' : 'no'}</b> · es ${CL[c][0].toLowerCase()}: ${EX[l]}</li>`; }).join('') + `</ul><p><b>${ok} de ${RIV.length}</b> aciertos.</p>`;
    };
    c3.append(H.h('h3', {}, 'Ejercicio: clasifica los ríos de la red en enrejado'), H.h('p', { class: 'sub' }, 'Tres cuestas vistas en planta. Los frentes miran hacia abajo del mapa y las capas buzan hacia arriba.'),
      H.h('div', { class: 'viz framed', html: svg, style: { maxWidth: '640px' } }), form, H.h('div', { style: { marginTop: '8px' } }, btn), out);
    el.append(c3);

    el.append(T8.realCard(['loras', 'sepulveda'], 'Cuestas reales'));
    el.append(H.selfCheck([
      { q: 'Una cuesta es una forma…', opts: ['Disimétrica, con frente abrupto y dorso suave', 'Simétrica, con dos vertientes iguales', 'Plana, limitada por cornisas por todos los lados', 'Hundida entre dos fallas paralelas'], a: 0, ex: ' El dorso sigue la capa dura inclinada; el frente la corta.' },
      { q: 'Según el manual, con estratos que buzan 25° se forma…', opts: ['Una cresta monoclinal', 'Una cuesta de dorso suave', 'Una barra u hog-back', 'Una mesa o muela'], a: 0, ex: ' Cuesta, de 2° a 20°; cresta, por encima de 20°; barra, cerca de la vertical.' },
      { q: 'Un río que corre paralelo al frente de una cuesta, sobre la roca blanda, es…', opts: ['Ortoclinal o subsecuente', 'Cataclinal o consecuente', 'Anaclinal u obsecuente', 'Antecedente'], a: 0, ex: ' Los consecuentes siguen el buzamiento; los obsecuentes bajan por el frente.' },
      { q: '¿Hacia dónde se desplaza una cuesta al retroceder su frente?', opts: ['En el sentido del buzamiento', 'En sentido contrario al buzamiento', 'No se desplaza: solo pierde altura', 'Hacia el río principal'], a: 0, ex: ' La cornisa se desploma y el frente avanza sobre el dorso, que baja.' },
      { q: 'La red de drenaje característica de un relieve en cuestas es…', opts: ['En enrejado', 'Dendrítica', 'Radial', 'Centrípeta'], a: 0, ex: ' Ríos consecuentes y subsecuentes que se cortan casi en ángulo recto.' },
    ]));
  },
});
