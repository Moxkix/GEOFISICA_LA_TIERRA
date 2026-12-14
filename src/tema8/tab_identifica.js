/* ===================== IDENTIFICA: RELIEVES DE ESPAÑA ===================== */
H.tab({
  id: 'identifica', nav: 'Identifica', title: 'Identifica',
  init(el) {
    el.append(H.intro('Síntesis', 'Relieves estructurales de España',
      'Localiza en el mapa los relieves del tema: páramos y cerros testigo, cuestas, cluses y sinclinales colgados, crestas apalachenses, escarpes de falla y volcanes. Después, pon a prueba si sabes qué tipo de relieve hay en cada lugar.',
      'Todo el tema<br>Ilustraciones propias'));

    const SY = { hor: 'sq', cue: 'tri', ple: 'circ', apa: 'dia', fal: 'bar', vol: 'tri2' };
    const sym = (ctx, x, y, k, r = 6.5) => {
      const c = T8.CAT[k][1], s = SY[k]; ctx.save(); ctx.fillStyle = c; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath();
      if (s === 'sq') ctx.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7);
      else if (s === 'tri') { ctx.moveTo(x, y - r); ctx.lineTo(x + r, y + r * 0.8); ctx.lineTo(x - r, y + r * 0.8); ctx.closePath(); }
      else if (s === 'tri2') { ctx.moveTo(x - r, y - r * 0.8); ctx.lineTo(x + r, y - r * 0.8); ctx.lineTo(x, y + r); ctx.closePath(); }
      else if (s === 'dia') { ctx.moveTo(x, y - r * 1.1); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r * 1.1); ctx.lineTo(x - r, y); ctx.closePath(); }
      else if (s === 'bar') ctx.rect(x - r * 1.1, y - r * 0.55, r * 2.2, r * 1.1);
      else ctx.arc(x, y, r, 0, 7);
      ctx.stroke(); ctx.fill(); ctx.restore();
    };
    const swatch = (k) => { const c = document.createElement('canvas'); c.width = 18; c.height = 16; c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'width:18px;height:16px;vertical-align:middle;margin-right:5px'; sym(c.getContext('2d'), 9, 8, k, 5.5); return c; };

    /* ---------- mapa ---------- */
    const c2 = H.h('div', { class: 'card' });
    const cvM = H.h('canvas', { role: 'img', 'aria-label': 'Mapa de España con los relieves estructurales del tema' });
    const on = new Set(Object.keys(T8.CAT));
    const chips = H.h('div', { class: 'legend', role: 'group', 'aria-label': 'Tipos de relieve que se muestran' });
    for (const [k, [n]] of Object.entries(T8.CAT)) chips.append(H.h('label', { class: 'chk' }, H.h('input', { type: 'checkbox', checked: true, onchange: (e) => { e.target.checked ? on.add(k) : on.delete(k); map.redraw(); } }), swatch(k), n));
    const info = H.h('div', { class: 'info', 'aria-live': 'polite' });
    const near = H.h('div', { class: 'readouts' });
    const list = H.html(`<details><summary>Lista de lugares (texto)</summary>${Object.entries(T8.CAT).map(([k, [n, , tab]]) => `<h4 style="margin:.8em 0 .2em">${n} · <a href="#${tab}">ver la pestaña</a></h4><ul class="small">${T8.SITES.filter((s) => s[3] === k).map((s) => `<li><b>${s[0]}.</b> ${s[4]}</li>`).join('')}</ul>`).join('')}</details>`);
    c2.append(H.h('h3', {}, 'Dónde verlo en España'), H.h('p', { class: 'sub' }, 'Pulsa un símbolo para leer qué se ve allí; las casillas muestran u ocultan cada tipo. Las Canarias, en el recuadro. Debajo tienes la misma información en forma de lista.'),
      chips, H.h('div', { class: 'viz framed', style: { marginTop: '8px', maxWidth: '860px' } }, cvM), info, H.h('div', { class: 'small', style: { margin: '8px 0 4px' } }, 'Lo más cercano a tu municipio'), near, list);
    el.append(c2);
    const BB = [-9.6, 4.6, 35.6, 44.0], BC = [-18.3, -13.2, 27.5, 29.5];
    let hits = [];
    const map = H.autoCanvas(cvM, (w) => w * T7.aspect(BB, true), (ctx, w, h) => {
      const P = T7.proj(BB, w, h); ctx.drawImage(T7.landRaster(P, w, h, (la, lo) => (H.land(la, lo) > 0.5 ? T7.LAND : T7.SEA), 520), 0, 0, w, h); T7.drawCoast(ctx, P);
      const iw = w * 0.3, ih = iw * T7.aspect(BC, true), ix = 6, iy = h - ih - 6; const Pc0 = T7.proj(BC, iw, ih), Pc = { ...Pc0, X: (lo) => ix + Pc0.X(lo), Y: (la) => iy + Pc0.Y(la) };
      ctx.drawImage(T7.landRaster(Pc0, iw, ih, (la, lo) => (H.land(la, lo) > 0.5 ? T7.LAND : T7.SEA), 260), ix, iy, iw, ih);
      ctx.save(); ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip(); ctx.translate(ix, iy); T7.drawCoast(ctx, Pc0);
      for (const [la, lo, rx, ry, rot] of [[28.29, -16.6, 0.4, 0.17, -0.6], [27.96, -15.6, 0.22, 0.2, 0], [28.66, -17.86, 0.12, 0.24, 0], [28.11, -17.22, 0.12, 0.1, 0], [27.74, -18.02, 0.15, 0.09, 0.3], [28.38, -14.05, 0.42, 0.13, -0.75], [29.03, -13.64, 0.3, 0.1, -0.7]]) { const sx = iw / (BC[1] - BC[0]), sy = ih / (BC[3] - BC[2]); ctx.beginPath(); ctx.ellipse(Pc0.X(lo), Pc0.Y(la), rx * sx, ry * sy, rot, 0, 7); ctx.fillStyle = T7.css(T7.LAND); ctx.fill(); ctx.strokeStyle = 'rgba(28,40,54,.55)'; ctx.lineWidth = 0.7; ctx.stroke(); }
      ctx.restore(); ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 1; ctx.strokeRect(ix, iy, iw, ih); ctx.fillStyle = '#1c2836'; ctx.font = '10px system-ui'; ctx.textAlign = 'left'; ctx.fillText('Canarias', ix + 5, iy + 13);
      hits = [];
      for (const s of T8.SITES) { if (!on.has(s[3])) continue; const PP = s[1] < 30 ? Pc : P, x = PP.X(s[2]), y = PP.Y(s[1]); sym(ctx, x, y, s[3]); hits.push([x, y, s]); }
      const p = H.place, PP = p.lat < 30 ? Pc : P; T7.marker(ctx, PP.X(p.lon), PP.Y(p.lat), '', '#1c2836');
    });
    const show = (s) => { const c = T8.CAT[s[3]]; info.innerHTML = `<b>${s[0]}</b> · ${c[0]}. ${s[4]} `; info.append(H.h('a', { href: '#' + c[2] }, 'Ver la pestaña →')); };
    cvM.addEventListener('click', (e) => { const [x, y] = map.pos(e); let best = null, bd = 14; for (const [hx, hy, s] of hits) { const d = Math.hypot(hx - x, hy - y); if (d < bd) { bd = d; best = s; } } if (best) show(best); });
    const upn = () => {
      const p = H.place; near.innerHTML = '';
      T8.SITES.map((s) => [H.haversine(p.lat, p.lon, s[1], s[2]), s]).sort((a, b) => a[0] - b[0]).slice(0, 3).forEach(([d, s]) => { const r = H.ro(T8.CAT[s[3]][0], 'wide'); r.v.innerHTML = `${s[0]} <small>· a ${H.f(d, 0)} km</small>`; near.append(r); });
      map.redraw();
    };
    show(T8.SITES.find((s) => s[5] === 'sandonato') || T8.SITES[0]); upn(); H.onPlace(upn);

    /* ---------- prueba: ¿qué relieve hay aquí? ---------- */
    const qc = H.h('div', { class: 'card' });
    const qn = H.h('p', { style: { fontFamily: 'var(--serif)', fontSize: '1.15rem', margin: '.3em 0' } });
    const cvQ = H.h('canvas', { role: 'img', 'aria-label': 'Relieve real del lugar' }); const vQ = H.h('div', { class: 'viz framed', style: { margin: '6px 0', display: 'none' } }, cvQ);
    const opts = H.h('div', { class: 'opts' }); const fb = H.h('div', { class: 'fb', 'aria-live': 'polite' }); const sc = H.h('span', { class: 'small' });
    const nx = H.h('button', { class: 'btn acc sm', type: 'button', style: { flex: 'none' } }, 'Otro lugar');
    qc.append(H.h('h3', {}, '¿Qué relieve hay aquí?'), H.h('p', { class: 'sub' }, 'Te damos un lugar de España; elige el tipo de relieve estructural que lo caracteriza. Si tenemos su relieve real, lo verás en un bloque diagrama.'), qn, vQ, opts, fb, H.h('div', { class: 'row', style: { justifyContent: 'space-between', marginTop: '8px' } }, sc, nx));
    el.append(qc);
    const st = { s: null, n: 0, ok: 0, done: false }; let bag = []; let R = null;
    const blkQ = T8.block(cvQ, () => R && { M: R.M, F: R.F, ve: 1.5, zBot: R.lo - (R.hi - R.lo) * 0.15 - 20, rivers: 0, faces: false, color: (k, z) => T8.elevMar(z, R.lo, R.hi) });
    const ask = () => {
      if (!bag.length) bag = T8.SITES.slice().sort(() => Math.random() - 0.5); st.s = bag.pop(); st.done = false; fb.className = 'fb'; fb.innerHTML = '';
      qn.textContent = st.s[0].replace(/\s*\(.*\)$/, '') + (st.s[0].match(/\(.*\)$/) ? ' ' + st.s[0].match(/\(.*\)$/)[0] : '');
      R = st.s[5] ? T8.realModel(st.s[5], 100) : null; vQ.style.display = R ? '' : 'none'; if (R) { cvQ.setAttribute('aria-label', `Relieve real de ${st.s[0]}, de ${H.f(R.lo)} a ${H.f(R.hi)} m`); blkQ.redraw(); }
      opts.innerHTML = '';
      for (const [k, [n]] of Object.entries(T8.CAT)) { const b = H.h('button', { class: 'opt', type: 'button', 'aria-pressed': 'false' }, swatch(k), H.h('span', {}, n)); b.onclick = () => { if (st.done) return; st.done = true; const good = k === st.s[3]; st.n++; if (good) st.ok++; b.setAttribute('aria-pressed', 'true'); H.$$('.opt', opts).forEach((x, i) => { x.disabled = true; if (Object.keys(T8.CAT)[i] === st.s[3]) x.classList.add('ok'); else if (x === b) x.classList.add('ko'); }); fb.className = 'fb show ' + (good ? 'ok' : 'ko'); fb.innerHTML = `<b>${good ? 'Correcto.' : `No: es ${T8.CAT[st.s[3]][0].toLowerCase()}.`}</b> ${st.s[4]} <a href="#${T8.CAT[st.s[3]][2]}">Repasar →</a>`; sc.textContent = `Aciertos: ${st.ok} de ${st.n}`; }; opts.append(b); }
    };
    nx.onclick = ask; ask();

    el.append(H.selfCheck([
      { q: 'El sinclinal colgado de San Donato, sobre la Barranca navarra, es un ejemplo de relieve…', opts: ['Invertido', 'Conforme', 'Apalachense', 'Volcánico'], a: 0, ex: ' El sinclinal queda más alto que los anticlinales vaciados.' },
      { q: 'Las hoces de Lumbier y Arbayún son…', opts: ['Cluses que cortan la sierra de Leire', 'Escarpes de falla originales', 'Coladas de lava encajadas', 'Valles en cornisa de un páramo'], a: 0, ex: ' Los ríos Irati y Salazar atraviesan las crestas calizas.' },
      { q: 'Las crestas de las Villuercas son de…', opts: ['Cuarcita armoricana del Ordovícico', 'Caliza marina del Cretácico', 'Basalto del Cuaternario reciente', 'Yeso de los lagos del Mioceno'], a: 0, ex: ' Es el relieve apalachense clásico de la península.' },
      { q: 'El cerro testigo de Hita queda delante de…', opts: ['El frente de los páramos de la Alcarria', 'Las crestas de las Villuercas', 'El escarpe de la falla de Alhama', 'La caldera de Las Cañadas'], a: 0, ex: ' Su cima conserva la caliza del páramo.' },
    ]));
  },
});
