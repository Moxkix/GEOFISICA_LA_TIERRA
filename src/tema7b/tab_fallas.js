/* ===================== LAS FALLAS ===================== */
H.tab({
  id: 'fallas', nav: 'Fallas', title: 'Las fallas',
  init(el) {
    el.append(H.intro('Las deformaciones · 4.2', 'Las fallas: partes, tipos y asociaciones',
      'Cuando los esfuerzos superan la resistencia de rocas rígidas, estas se rompen y los bloques se desplazan a lo largo de la fractura. Mueve los bloques de un diagrama, mide los saltos y construye horsts y grabens.',
      'Manual: apartado 4.2<br>Figs. 7.11, 7.12 y 7.13 (R. Coque)<br>Ilustraciones propias'));
    el.append(H.fix('las fallas', [
      'Una rotura sin desplazamiento no se llama «fractura» frente a «falla»: «fractura» es el término general, y las roturas sin desplazamiento apreciable son <b>diaclasas</b>.',
      'Una falla no produce una «discordancia»: la discordancia es una superficie de erosión o de interrupción de la sedimentación. El contacto que crea una falla es un <b>contacto mecánico</b> o tectónico.',
      'El salto de falla no es la diferencia de altura actual entre los labios, sino el desplazamiento de un mismo nivel de referencia (un estrato) a un lado y otro de la falla. La erosión puede rebajar el escarpe hasta borrarlo, y el salto sigue ahí, en las rocas.',
      'Según la teoría de Anderson, el tipo de falla depende de cómo se orienten los esfuerzos: si el mayor es vertical (el peso de las rocas) y el menor horizontal, se forman fallas normales; si el mayor es horizontal y el menor vertical, inversas; si el mayor y el menor son horizontales, de desgarre.',
      'Las fallas de desgarre se describen por el sentido del movimiento: <b>dextral</b> si, mirando desde un bloque, el otro se desplaza hacia la derecha, y <b>sinistral</b> si se desplaza hacia la izquierda. Las fallas transformantes de las dorsales (tema 7a) son un tipo especial de falla de desgarre.',
    ]));

    /* ---------- diagrama de bloques ---------- */
    const D2R = Math.PI / 180, L = 12, W = 6, D = 5, X0 = 5.6, C30 = Math.cos(30 * D2R) * 0.5, S30 = Math.sin(30 * D2R) * 0.5;
    const KINDS = ['arenisca', 'caliza', 'lutita', 'marga', 'conglomerado', 'caliza2', 'arenisca', 'lutita', 'caliza', 'marga'];
    const PRE = [['normal', 'Normal o directa', 60, 1.6, 0], ['inversa', 'Inversa', 35, -1.6, 0], ['vertical', 'Vertical', 90, 1.4, 0], ['desgarre', 'De desgarre', 90, 0, -2.2], ['oblicua', 'Oblicua', 65, 1.1, 1.6]];
    const S = { dip: 60, sl: 1.6, st: 0, lev: false, parts: true };
    const card = H.h('div', { class: 'card' });
    const cv = H.h('canvas');
    const tseg = H.seg(PRE.map((p) => [p[0], p[1]]), 'normal', (v) => { const p = PRE.find((q) => q[0] === v); S.dip = p[2]; S.sl = p[3]; S.st = p[4]; s1.set(S.dip); s2.set(S.sl); s3.set(S.st); upd(); });
    const s1 = H.slider('Buzamiento del plano de falla', 20, 90, 1, S.dip, (v) => v + '°', (v) => { S.dip = v; upd(); });
    const s2 = H.slider('Movimiento del bloque de la derecha según el buzamiento', -2.5, 2.5, 0.1, S.sl, (v) => (Math.abs(v) < 0.05 ? 'ninguno' : v > 0 ? 'baja ' + H.f(v * 100) + ' m' : 'sube ' + H.f(-v * 100) + ' m'), (v) => { S.sl = v; upd(); });
    const s3 = H.slider('Desplazamiento horizontal a lo largo de la falla', -2.5, 2.5, 0.1, S.st, (v) => (Math.abs(v) < 0.05 ? 'ninguno' : H.f(Math.abs(v) * 100) + ' m ' + (v > 0 ? 'hacia el fondo' : 'hacia delante')), (v) => { S.st = v; upd(); });
    const lchk = H.h('label', { class: 'chk' }, H.h('input', { type: 'checkbox', onchange: (e) => { S.lev = e.target.checked; upd(); } }), 'Arrasar el relieve por erosión');
    const pchk = H.h('label', { class: 'chk' }, H.h('input', { type: 'checkbox', checked: true, onchange: (e) => { S.parts = e.target.checked; upd(); } }), 'Mostrar los elementos de la falla (fig. 7.11)');
    const ro = H.h('div', { class: 'readouts' });
    const r1 = H.ro('Tipo de falla', 'hl wide'), r2 = H.ro('Salto vertical (Sv)'), r3 = H.ro('Salto horizontal transversal (Sht)'), r4 = H.ro('Salto horizontal lateral (Shl)'), r5 = H.ro('Salto resultante (S)'), r6 = H.ro('Esfuerzos y efecto', 'wide');
    ro.append(r1, r2, r3, r4, r5, r6);
    card.append(H.h('h3', {}, 'Diagrama de bloques: mueve una falla'), H.h('p', { class: 'sub' }, 'Una serie de estratos horizontales cortada por una falla que buza hacia la derecha. El bloque de la derecha, por encima del plano (bloque de techo), puede bajar, subir o desplazarse en horizontal. El camino de la superficie permite ver el desplazamiento lateral.'),
      tseg, H.h('div', { class: 'grid2 even', style: { marginTop: '6px' } }, H.h('div', {}, s1, s2), H.h('div', {}, s3, H.h('div', { style: { marginTop: '10px' } }, lchk, pchk))),
      H.h('div', { class: 'viz framed', style: { marginTop: '8px' } }, cv), ro);
    el.append(card);
    const xf = (z) => X0 + (S.dip >= 89.5 ? 0 : -z / Math.tan(S.dip * D2R)); // traza del plano (x) a la cota z
    const disp = () => { const d = S.dip * D2R; return [S.sl * Math.cos(d), S.st, -S.sl * Math.sin(d)]; };
    const blk = H.autoCanvas(cv, (w) => Math.min(470, Math.max(200, w * 0.58)), (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const [dx, dy, dz] = disp();
      const s = Math.min(w / (L + C30 * W + 5), h / (D + S30 * W + 4)), ox = (w - (L + C30 * W + dx) * s) / 2, oy = h - 0.5 * s;
      const P = (x, y, z) => [ox + (x + y * C30) * s, oy - (z + D + y * S30) * s];
      const poly = (pts, fill, stroke = 'rgba(28,40,54,.7)') => { ctx.beginPath(); pts.forEach((p, i) => { const q = P(...p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); } };
      const kindAt = (z) => KINDS[H.clamp(Math.floor(-z + 1e-6), 0, KINDS.length - 1)];
      const bandsFront = (pts, y, sh, zTop, zBot) => { ctx.save(); poly(pts, null, null); ctx.clip(); for (let j = Math.floor(-zTop); j <= Math.ceil(-zBot); j++) { const za = -j + sh, zb = -j - 1 + sh; const A = P(0, y, za), B = P(0, y, zb); ctx.fillStyle = T7R.pattern(ctx, KINDS[H.clamp(j, 0, KINDS.length - 1)]); ctx.fillRect(0, A[1], w, B[1] - A[1]); ctx.strokeStyle = 'rgba(40,40,40,.4)'; ctx.beginPath(); ctx.moveTo(0, A[1]); ctx.lineTo(w, A[1]); ctx.stroke(); } ctx.restore(); poly(pts, null); };
      const lev = S.lev ? Math.min(0, dz) : null;
      /* recorte de un polígono plano por el semiespacio x <= L (Sutherland-Hodgman) */
      const clipL = (pts, LL = L) => { const out = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], ia = a[0] <= LL + 1e-9, ib = b[0] <= LL + 1e-9; if (ia) out.push(a); if (ia !== ib) { const t = (LL - a[0]) / (b[0] - a[0]); out.push(a.map((v, k) => v + (b[k] - v) * t)); } } return out; };
      const zL = S.dip >= 89.5 ? -1e9 : -(L - X0) * Math.tan(S.dip * D2R); // cota a la que el plano llega al borde derecho
      // bloque de muro (izquierda)
      const zt = lev ?? 0;
      bandsFront(clipL([[0, 0, zt], [xf(zt), 0, zt], [xf(-D), 0, -D], [0, 0, -D]]), 0, 0, zt, -D);
      poly(clipL([[0, 0, zt], [xf(zt), 0, zt], [xf(zt), W, zt], [0, W, zt]]), T7R.pattern(ctx, kindAt(zt - 0.01)));
      if (zL > -D) { const rf = [[L, 0, Math.min(zt, zL)], [L, W, Math.min(zt, zL)], [L, W, -D], [L, 0, -D]]; ctx.save(); poly(rf, null, null); ctx.clip(); for (let j = Math.floor(-zt); j <= D; j++) poly([[L, 0, -j], [L, W, -j], [L, W, -j - 1], [L, 0, -j - 1]], T7R.pattern(ctx, KINDS[H.clamp(j, 0, KINDS.length - 1)]), 'rgba(40,40,40,.4)'); ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(0, 0, w, h); ctx.restore(); poly(rf, null); }
      // plano de falla del muro (espejo de falla), visible donde no lo tapa el bloque de techo
      const zpb = Math.max(-D, zL), fpl = [[xf(zt), 0, zt], [xf(zt), W, zt], [xf(zpb), W, zpb], [xf(zpb), 0, zpb]];
      if (zt > zpb) poly(fpl, '#a49a8c');
      ctx.save(); poly(fpl, null, null); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1;
      const nrm = Math.hypot(dx, dy, dz) || 1; for (let i = -12; i <= 12; i++) { const a = P(xf(zt) + i * 0.5 * dx / nrm, W / 2 + i * 0.5 + (dy / nrm) * -6, zt + (dz / nrm) * -6), b = P(xf(zt) + (i * 0.5 + 12) * dx / nrm, W / 2 + i * 0.5 + (dy / nrm) * 6, zt + (dz / nrm) * 6); if (nrm > 0.01) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
      ctx.restore();
      // camino en la superficie del muro
      const road = (pts) => { ctx.strokeStyle = '#7a4b2a'; ctx.lineWidth = 3; ctx.beginPath(); pts.forEach((p, i) => { const q = P(...p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); ctx.strokeStyle = '#e8d9b0'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]); };
      road([[0, W / 2, zt], [xf(zt), W / 2, zt]]);
      // bloque de techo (derecha), en sus coordenadas originales y desplazado por (dx, dy, dz)
      const T = ([x, y, z]) => [x + dx, y + dy, z + dz];
      const zt2 = lev != null ? lev - dz : 0, zb2 = -D - dz;
      const Lh = L - Math.min(0, dx), zLh = S.dip >= 89.5 ? -1e9 : -(Lh - X0) * Math.tan(S.dip * D2R); // el techo se prolonga para que su cara derecha quede alineada si se desplaza hacia la izquierda
      const front = clipL([[xf(zt2), 0, zt2], [Lh, 0, zt2], [Lh, 0, zb2], [xf(zb2), 0, zb2]], Lh).map(T);
      bandsFront(front, dy, dz, zt2, zb2);
      poly([[xf(zt2), 0, zt2], [Lh, 0, zt2], [Lh, W, zt2], [xf(zt2), W, zt2]].map(T), T7R.pattern(ctx, kindAt(zt2 - 0.01)));
      // cara lateral derecha
      const zb3 = Math.max(zb2, zLh), rp = [[Lh, 0, zt2], [Lh, W, zt2], [Lh, W, zb3], [Lh, 0, zb3]].map(T);
      ctx.save(); poly(rp, null, null); ctx.clip();
      for (let j = Math.floor(-zt2); j <= Math.ceil(-zb3); j++) { poly([[Lh, 0, -j], [Lh, W, -j], [Lh, W, -j - 1], [Lh, 0, -j - 1]].map(T), T7R.pattern(ctx, KINDS[H.clamp(j, 0, KINDS.length - 1)]), 'rgba(40,40,40,.4)'); }
      ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(0, 0, w, h); ctx.restore(); poly(rp, null);
      road([[xf(zt2), W / 2, zt2], [Lh, W / 2, zt2]].map(T));
      // elementos de la falla
      const lab = (q, txt, col = '#1c2836', al = 'left') => { ctx.font = 'bold 11px system-ui'; const tw = ctx.measureText(txt).width, bx = al === 'left' ? q[0] + 6 : al === 'right' ? q[0] - tw - 14 : q[0] - tw / 2 - 4; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(bx, q[1] - 9, tw + 8, 17); ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.fillText(txt, bx + 4, q[1] + 4); };
      if (S.parts) {
        const up = Math.abs(dz) < 0.05 ? null : dz < 0 ? 'muro' : 'techo';
        lab(P(xf(zt) * 0.45, W * 0.75, zt), up === 'muro' ? 'L1 · labio levantado' : up === 'techo' ? 'L2 · labio hundido' : 'L · labio', '#1c2836', 'center');
        lab(P((xf(zt2) + L) / 2 + dx, W * 0.75 + dy, zt2 + dz), up === 'techo' ? 'L1 · labio levantado' : up === 'muro' ? 'L2 · labio hundido' : 'L · labio', '#1c2836', 'center');
        lab(P(xf(-D * 0.55), W * 0.55, -D * 0.55), 'P · plano de falla', '#7a4b2a', 'center');
        // vector de desplazamiento a partir de una esquina del techo de un estrato
        const A = [xf(-1), 0, -1], B = [A[0] + dx, dy, -1 + dz], ar = (a, b, col, txt) => { const p = P(...a), q = P(...b); if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 3) return; T7.arrow(ctx, p[0], p[1], q[0] - p[0], q[1] - p[1], col, 6, 2.2); if (txt) lab([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], txt, col, 'left'); };
        const pA = P(...A); ctx.fillStyle = '#b0393a'; ctx.beginPath(); ctx.arc(pA[0], pA[1], 4, 0, 7); ctx.fill();
        ar(A, [A[0] + dx, 0, -1], '#1f6f8b', 'Sht'); ar([A[0] + dx, 0, -1], [A[0] + dx, dy, -1], '#2d7a4c', 'Shl'); ar([A[0] + dx, dy, -1], B, '#b4531d', 'Sv'); ar(A, B, '#b0393a', 'S');
      }
      // esfuerzos
      const regime = Math.abs(S.sl) < 0.05 ? (Math.abs(S.st) < 0.05 ? null : 'c') : S.sl > 0 ? 't' : 'p';
      const mid = P(-0.2, 0, -D / 2), mid2 = P(L + Math.max(0, dx), W, -D / 2);
      if (regime === 't' || regime === 'p') {
        const k = regime === 't' ? 1 : -1, l = 0.9 * s;
        T7.arrow(ctx, regime === 't' ? mid[0] - 4 : mid[0] - l - 4, mid[1], -k * l, 0, '#b0393a', 7, 2.4);
        T7.arrow(ctx, regime === 't' ? mid2[0] + 6 : mid2[0] + l + 6, mid2[1], k * l, 0, '#b0393a', 7, 2.4);
        ctx.fillStyle = '#b0393a'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText(regime === 't' ? 'tensión' : 'compresión', mid[0] - l / 2, mid[1] - 10);
      } else if (regime === 'c') {
        const a = P(1.5, W * 0.2, zt), b = P(L - 1.5 + dx, W * 0.8 + dy, zt2 + dz), l = 1.4 * s, sg = Math.sign(S.st);
        T7.arrow(ctx, a[0], a[1], -sg * l * C30 * 1.6, sg * l * S30 * 1.6, '#b0393a', 7, 2.4); T7.arrow(ctx, b[0], b[1], sg * l * C30 * 1.6, -sg * l * S30 * 1.6, '#b0393a', 7, 2.4);
      }
    });
    const upd = () => {
      const [dx, dy, dz] = disp(), sv = Math.abs(dz), sh = Math.abs(dx), sl = Math.abs(dy), S3 = Math.hypot(dx, dy, dz);
      const ds = Math.abs(S.sl) >= 0.05, ss = Math.abs(S.st) >= 0.05;
      const sense = ss ? (S.st > 0 ? 'sinistral' : 'dextral') : '';
      let ty;
      if (!ds && !ss) ty = 'Sin desplazamiento: sería una <b>diaclasa</b>';
      else if (!ds) ty = `<b>Falla de desgarre</b> ${sense} <small>(desenganche o de desplazamiento horizontal: no hay labio levantado ni hundido)</small>`;
      else {
        const base = S.dip >= 85 ? '<b>Falla vertical</b>' : S.sl > 0 ? '<b>Falla normal o directa</b> <small>(el plano buza hacia el bloque hundido)</small>' : '<b>Falla inversa</b> <small>(el plano buza hacia el bloque levantado)</small>';
        ty = ss ? `${base.replace('</b>', '</b>')} con componente de desgarre ${sense}: <b>falla oblicua</b>` : base;
        if (!ss && S.sl < 0 && S.dip < 30) ty += ' <small>· con un plano tan tendido, si el desplazamiento es grande, es un <b>cabalgamiento</b></small>';
      }
      r1.v.innerHTML = ty;
      const m = (v) => `${H.f(v * 100)} <small>m</small>`;
      r2.v.innerHTML = m(sv); r3.v.innerHTML = m(sh); r4.v.innerHTML = m(sl); r5.v.innerHTML = m(S3);
      r6.v.innerHTML = `<small>${!ds && ss ? 'Esfuerzo mayor y menor horizontales (cizalla). La corteza ni se alarga ni se acorta: los bloques se deslizan uno junto a otro.' : !ds ? '—' : S.sl > 0 ? 'Esfuerzo mayor vertical (el peso), menor horizontal: <b>tensión</b>. La corteza se <b>alarga</b> ' + H.f(sh * 100) + ' m.' : 'Esfuerzo mayor horizontal (<b>compresión</b>), menor vertical. La corteza se <b>acorta</b> ' + H.f(sh * 100) + ' m.'}${S.lev ? ' <b>Relieve arrasado:</b> ya no hay escarpe, pero a cada lado de la falla afloran estratos distintos: el salto sigue en las rocas.' : ''}</small>`;
      blk.redraw();
    };
    upd();

    /* ---------- horst y graben ---------- */
    const c2 = H.h('div', { class: 'card' });
    const cvH = H.h('canvas');
    const hs = { e: 0.6, fill: false };
    const sE = H.slider('Extensión de la corteza', 0, 1, 0.01, hs.e, (v) => 'salto de ' + H.f(v * 600) + ' m', (v) => { hs.e = v; hg.redraw(); });
    const fchk = H.h('label', { class: 'chk' }, H.h('input', { type: 'checkbox', onchange: (e) => { hs.fill = e.target.checked; hg.redraw(); } }), 'Rellenar las fosas con sedimentos');
    c2.append(H.h('h3', {}, 'Asociaciones de fallas: horst y graben'), H.h('p', { class: 'sub' }, 'Varias fallas normales que buzan en sentidos opuestos dividen la corteza en bloques. Al estirarse, unos bloques se hunden entre fallas (fosa tectónica o graben) y otros quedan en alto (pilar tectónico u horst). Fig. 7.13.'),
      H.h('div', { class: 'grid2 even' }, sE, H.h('div', { style: { paddingTop: '18px' } }, fchk)), H.h('div', { class: 'viz framed', style: { marginTop: '6px' } }, cvH),
      H.info('Ejemplos: la fosa del Rin, entre los horsts de los Vosgos y la Selva Negra; el rift de África oriental (tema 7a); en España, la fosa del Vallès-Penedès (Barcelona) y la depresión del Guadalentín (Murcia), limitada por la falla de Alhama de Murcia, que causó el terremoto de Lorca de 2011.'));
    el.append(c2);
    const hg = H.autoCanvas(cvH, (w) => Math.min(340, Math.max(230, w * 0.32)), (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h); const sky = ctx.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#dcebf5'); sky.addColorStop(1, '#f3f8fb'); ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
      const dip = 60 * D2R, top = h * 0.3, d = hs.e * h * 0.22, hv = d / Math.tan(dip), th = h * 0.11;
      const F = [w * 0.2, w * 0.4, w * 0.6, w * 0.8], sg = [1, -1, 1, -1]; // buzamiento: +1 hacia la derecha
      const fx = (i, y) => F[i] + sg[i] * (y - top) / Math.tan(dip);
      const shift = [[-2 * hv, 0], [-hv, d], [0, 0], [hv, d], [2 * hv, 0]];
      const blocks = [0, 1, 2, 3, 4].map((b) => { const yb = h + 2 * d + 10, L0 = (y) => (b === 0 ? -w : fx(b - 1, y)), R0 = (y) => (b === 4 ? 2 * w : fx(b, y)); return [[L0(top), top], [R0(top), top], [R0(yb), yb], [L0(yb), yb]].map(([x, y]) => [x + shift[b][0], y + shift[b][1]]); });
      const KS = ['caliza', 'marga', 'arenisca', 'caliza2', 'lutita', 'conglomerado', 'marga'];
      blocks.forEach((pg, b) => {
        ctx.save(); ctx.beginPath(); pg.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip();
        for (let j = 0; j < 8; j++) { const y0 = top + j * th + shift[b][1]; ctx.fillStyle = T7R.pattern(ctx, KS[j % KS.length]); ctx.fillRect(0, y0, w, th); ctx.strokeStyle = 'rgba(40,40,40,.4)'; ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(w, y0); ctx.stroke(); }
        ctx.restore(); ctx.strokeStyle = 'rgba(28,40,54,.8)'; ctx.lineWidth = 1; ctx.beginPath(); pg.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.stroke();
      });
      // fallas
      ctx.strokeStyle = '#b0393a'; ctx.lineWidth = 2.2; for (let i = 0; i < 4; i++) { const b = i + (sg[i] > 0 ? 1 : 0), dxs = shift[b][0], dys = shift[b][1]; ctx.beginPath(); ctx.moveTo(fx(i, top) + dxs, top + dys); ctx.lineTo(fx(i, h + 2 * d) + dxs, h + 2 * d + dys); ctx.stroke(); }
      // relleno sedimentario
      if (hs.fill && d > 2) for (const b of [1, 3]) { const pg = blocks[b]; ctx.beginPath(); ctx.moveTo(pg[0][0], pg[0][1]); ctx.lineTo(pg[0][0] - sg[b - 1] * 0 - (d / Math.tan(dip)) * sg[b - 1] * 0, top); ctx.lineTo(pg[1][0], top); ctx.lineTo(pg[1][0], pg[1][1]); ctx.closePath(); ctx.fillStyle = T7R.pattern(ctx, 'conglomerado'); ctx.fill(); ctx.fillStyle = 'rgba(214,170,90,.35)'; ctx.fill(); }
      // rótulos
      ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center';
      const tag = (x, y, t, col) => { const tw = ctx.measureText(t).width; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(x - tw / 2 - 5, y - 13, tw + 10, 18); ctx.fillStyle = col; ctx.fillText(t, x, y); };
      if (d > 4) { tag(w * 0.5, top - 10, 'Horst (pilar tectónico)', '#1c2836'); tag(w * 0.3 - hv, top + d - 10, 'Graben (fosa)', '#1f6f8b'); tag(w * 0.7 + hv, top + d - 10, 'Graben (fosa)', '#1f6f8b'); }
      const l = Math.min(70, w * 0.08); T7.arrow(ctx, w * 0.1 - 2 * hv, h * 0.62, -l, 0, '#b0393a', 7, 2.4); T7.arrow(ctx, w * 0.9 + 2 * hv, h * 0.62, l, 0, '#b0393a', 7, 2.4);
      ctx.fillStyle = '#b0393a'; ctx.font = 'bold 11px system-ui'; ctx.fillText('tensión', w * 0.1 - 2 * hv - l / 2, h * 0.62 - 10); ctx.fillText('tensión', w * 0.9 + 2 * hv + l / 2, h * 0.62 - 10);
    });

    /* ---------- falla y estratos: conforme/contraria, direccional/transversal ---------- */
    const c3 = H.h('div', { class: 'card' });
    const cvA = H.h('canvas'), cvB = H.h('canvas');
    const rel = { a: 'conforme', b: 'direccional' };
    const aseg = H.seg([['conforme', 'Conforme'], ['contraria', 'Contraria']], 'conforme', (v) => { rel.a = v; ca.redraw(); infA.innerHTML = TXT[v]; });
    const bseg = H.seg([['direccional', 'Direccional'], ['transversal', 'Transversal']], 'direccional', (v) => { rel.b = v; cb.redraw(); infB.innerHTML = TXT[v]; });
    const TXT = { conforme: '<b>Falla conforme:</b> el plano de falla buza hacia el mismo lado que los estratos.', contraria: '<b>Falla contraria:</b> el plano de falla y los estratos buzan en sentidos opuestos.',
      direccional: '<b>Falla direccional:</b> la falla sigue la dirección de los estratos (su traza es paralela a las capas en el mapa).', transversal: '<b>Falla transversal:</b> la falla corta las capas atravesando su dirección.' };
    const infA = H.h('p', { class: 'small', html: TXT.conforme }), infB = H.h('p', { class: 'small', html: TXT.direccional });
    c3.append(H.h('h3', {}, 'La falla y los estratos'), H.h('p', { class: 'sub' }, 'Dos clasificaciones del manual que solo se aplican a rocas estratificadas: en las rocas masivas, como el granito, no hay estratos de referencia.'),
      H.h('div', { class: 'grid2 even' }, H.h('div', {}, H.h('div', { class: 'small', style: { marginBottom: '4px' } }, 'En corte: buzamiento del plano y de los estratos'), aseg, H.h('div', { class: 'viz framed', style: { marginTop: '6px' } }, cvA), infA),
        H.h('div', {}, H.h('div', { class: 'small', style: { marginBottom: '4px' } }, 'En mapa: dirección de la falla y de los estratos'), bseg, H.h('div', { class: 'viz framed', style: { marginTop: '6px' } }, cvB), infB)));
    el.append(c3);
    const KS2 = ['caliza', 'marga', 'arenisca', 'lutita', 'caliza2', 'conglomerado'];
    const ca = H.autoCanvas(cvA, (w) => w * 0.6, (ctx, w, h) => {
      ctx.fillStyle = '#f3f8fb'; ctx.fillRect(0, 0, w, h);
      const ang = 25 * D2R, fdip = (rel.a === 'conforme' ? 60 : 120) * D2R, fx0 = w * 0.5, top = h * 0.12, th = h * 0.13, off = h * 0.12;
      const fX = (y) => fx0 + (y - top) / Math.tan(fdip);
      for (const side of [0, 1]) {
        ctx.save(); ctx.beginPath(); if (side === 0) { ctx.moveTo(-10, top); ctx.lineTo(fX(top), top); ctx.lineTo(fX(h), h); ctx.lineTo(-10, h); } else { ctx.moveTo(fX(top), top); ctx.lineTo(w + 10, top); ctx.lineTo(w + 10, h); ctx.lineTo(fX(h), h); } ctx.closePath(); ctx.clip();
        ctx.translate(w / 2, h / 2); ctx.rotate(ang); ctx.translate(-w / 2, -h / 2 + (side ? off : 0));
        for (let j = -6; j < 10; j++) { ctx.fillStyle = T7R.pattern(ctx, KS2[(j + 12) % KS2.length]); ctx.fillRect(-w, j * th, 3 * w, th); ctx.strokeStyle = 'rgba(40,40,40,.45)'; ctx.strokeRect(-w, j * th, 3 * w, th); }
        ctx.restore();
      }
      ctx.fillStyle = '#f3f8fb'; ctx.fillRect(0, 0, w, top);
      ctx.strokeStyle = '#b0393a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(fX(top), top); ctx.lineTo(fX(h), h); ctx.stroke();
      ctx.font = 'bold 11px system-ui'; ctx.fillStyle = '#1c2836'; ctx.textAlign = 'left'; ctx.fillText('estratos: buzan a la derecha', 8, top - 8);
      ctx.fillStyle = '#b0393a'; ctx.textAlign = 'right'; ctx.fillText(`falla: buza a la ${rel.a === 'conforme' ? 'derecha' : 'izquierda'}`, w - 8, top - 8);
    });
    const cb = H.autoCanvas(cvB, (w) => w * 0.6, (ctx, w, h) => {
      const ang = -30 * D2R, bw = h * 0.13;
      ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(ang);
      for (let j = -12; j < 12; j++) { ctx.fillStyle = T7R.pattern(ctx, KS2[(j + 24) % KS2.length]); ctx.fillRect(-w, j * bw, 2 * w, bw); ctx.strokeStyle = 'rgba(40,40,40,.45)'; ctx.strokeRect(-w, j * bw, 2 * w, bw); }
      ctx.restore();
      // falla: desplaza la mitad del mapa
      ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(rel.b === 'direccional' ? ang : ang + Math.PI / 2 * 0.95);
      ctx.beginPath(); ctx.rect(-w, 0.3 * bw, 2 * w, w); ctx.clip(); ctx.rotate(-(rel.b === 'direccional' ? 0 : Math.PI / 2 * 0.95));
      ctx.translate(rel.b === 'direccional' ? 0 : bw * 1.4, rel.b === 'direccional' ? bw * 0.5 : 0);
      for (let j = -14; j < 14; j++) { ctx.fillStyle = T7R.pattern(ctx, KS2[(j + 28) % KS2.length]); ctx.fillRect(-w, j * bw, 2 * w, bw); ctx.strokeStyle = 'rgba(40,40,40,.45)'; ctx.strokeRect(-w, j * bw, 2 * w, bw); }
      ctx.restore();
      ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(rel.b === 'direccional' ? ang : ang + Math.PI / 2 * 0.95); ctx.strokeStyle = '#b0393a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w, 0.3 * bw); ctx.lineTo(w, 0.3 * bw); ctx.stroke(); ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.fillRect(w - 30, 6, 24, 34); ctx.fillStyle = '#1c2836'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText('N', w - 18, 18); ctx.beginPath(); ctx.moveTo(w - 18, 22); ctx.lineTo(w - 22, 34); ctx.lineTo(w - 14, 34); ctx.closePath(); ctx.fill();
    });

    el.append(H.selfCheck([
      { q: 'En una falla normal o directa, el plano de falla buza hacia…', opts: ['El bloque hundido', 'El bloque levantado', 'Ninguno: siempre es vertical', 'El bloque que se desplaza en horizontal'], a: 0, ex: ' Las fuerzas de tensión alargan la corteza y el bloque de techo baja por el plano. En la inversa, el plano buza hacia el bloque levantado.' },
      { q: '¿Qué tipo de esfuerzo origina una falla inversa?', opts: ['Compresión: el esfuerzo mayor es horizontal', 'Tensión: el esfuerzo mayor es horizontal', 'El peso de las rocas, que es vertical', 'Ninguno: las fallas inversas son fallas antiguas que se han invertido'], a: 0, ex: ' Las fallas inversas acortan la corteza. Si su plano es muy tendido y el desplazamiento grande, se llaman cabalgamientos.' },
      { q: 'La erosión ha borrado el escarpe de una falla. ¿Ha desaparecido el salto de falla?', opts: ['No: los mismos estratos siguen desplazados a un lado y otro', 'Sí: el salto es la diferencia de altura entre los labios', 'Solo si la falla era de desgarre', 'Sí, porque la erosión rellena el plano de falla'], a: 0, ex: ' El salto se mide con un nivel de referencia en las rocas, no con la topografía.' },
      { q: 'Un bloque hundido entre dos fallas normales que buzan una hacia la otra es…', opts: ['Un graben o fosa tectónica', 'Un horst o pilar tectónico', 'Un cabalgamiento', 'Un anticlinal'], a: 0, ex: ' Un bloque elevado entre fallas que buzan hacia fuera es un horst o pilar.' },
      { q: 'En una falla de desgarre…', opts: ['Los bloques se desplazan en horizontal, sin labio hundido', 'Un bloque sube y el otro baja en vertical, sin moverse de lado', 'El plano de falla es casi horizontal y los bloques se superponen', 'Los bloques se separan y dejan un hueco abierto entre ellos'], a: 0, ex: ' Por eso los ríos y caminos que la cruzan aparecen desplazados en el mapa.' },
    ]));
  },
});
