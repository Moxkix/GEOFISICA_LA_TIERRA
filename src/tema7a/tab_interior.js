/* ===================== INTERIOR DE LA TIERRA ===================== */
const T7I = (() => {
  const I = {};
  I.prem = () => T7.D.INTERIOR.prem; // [prof. km, Vp, Vs (km/s), densidad (g/cm³), presión (GPa), gravedad (m/s²)]
  /* valor del PREM a la profundidad z (por debajo de una discontinuidad se toma el valor de abajo) */
  I.at = (z) => {
    const P = I.prem(); let i = 0;
    while (i < P.length - 2 && P[i + 1][0] <= z) i++;
    const a = P[i], b = P[i + 1]; const t = b[0] === a[0] ? 0 : H.clamp((z - a[0]) / (b[0] - a[0]), 0, 1);
    return { vp: a[1] + t * (b[1] - a[1]), vs: a[2] + t * (b[2] - a[2]), rho: a[3] + t * (b[3] - a[3]), p: a[4] + t * (b[4] - a[4]), g: a[5] + t * (b[5] - a[5]) };
  };
  I.temp = (z) => {
    const G = T7.D.INTERIOR.geo; let i = 0; while (i < G.length - 2 && G[i + 1][0] <= z) i++;
    const a = G[i], b = G[i + 1], t = H.clamp((z - a[0]) / (b[0] - a[0]), 0, 1); return [a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2])];
  };
  I.SET = { con: { moho: 35, lab: 150, n: 'bajo un continente' }, oce: { moho: 7, lab: 90, n: 'bajo un océano antiguo' } };
  I.chem = (z, s) => z < s.moho ? ['Corteza', s.moho > 20 ? 'continental: rocas graníticas y metamórficas arriba, más básicas abajo' : 'oceánica: basalto y gabro']
    : z < 410 ? ['Manto superior', 'peridotita: olivino, piroxenos y granate'] : z < 660 ? ['Zona de transición del manto', 'el olivino pasa a wadsleyita y ringwoodita, más densas']
      : z < 2891 ? [z > 2700 ? 'Manto inferior · capa D″' : 'Manto inferior', 'bridgmanita y ferropericlasa, minerales de alta presión'] : z < 5150 ? ['Núcleo externo', 'hierro y níquel con elementos ligeros']
        : ['Núcleo interno', 'hierro y níquel'];
  I.mech = (z, s) => z < s.lab ? ['Litosfera', 'rígida: se rompe'] : z < 350 ? ['Astenosfera', 'sólida y dúctil: fluye muy despacio'] : z < 2891 ? ['Mesosfera', 'manto sólido, más rígido']
    : z < 5150 ? ['Núcleo externo', 'líquido'] : ['Núcleo interno', 'sólido'];
  I.COL = { ic: '#f0c457', oc: '#e8913a', lm: '#a94f2d', tz: '#c0643a', um: '#d58552', lit: '#6e5238', cr: '#8b6e4e' };
  return I;
})();

H.tab({
  id: 'interior', nav: 'Interior', title: 'El interior de la Tierra',
  init(el) {
    el.append(H.intro('Estructura interna · 1.1', 'El interior de la Tierra: capas, discontinuidades y ondas sísmicas',
      'Nadie ha visto el interior de la Tierra: el sondeo más profundo (Kola, 12,3 km) no llega al 0,2 % del radio. Lo conocemos por cómo viajan las ondas sísmicas. Recorre el modelo de referencia PREM desde la superficie hasta el centro y lanza un terremoto para ver qué ondas llegan a cada lugar.',
      'Manual: apartado 1.1<br>Fig. 7.1 (Bullen, 1963)<br>Datos: PREM y TauP'));

    if (!T7.D.INTERIOR) { el.append(H.info('Faltan los datos del interior (interior.json).')); return; }
    el.append(H.fix('el interior', [
      'La discontinuidad de Lehmann (1936) no está «a algo más de 5.000 km» ni es una «zona de transición»: es un límite neto a <b>5150 km</b> entre el núcleo externo líquido y el interno sólido. El núcleo tiene dos partes, no tres.',
      'En la base del manto, las ondas P viajan a <b>13,7 km/s</b>, no a 14.',
      'En el esquema de Bullen el manto superior no va «de 200 a 400 km», sino del Moho a unos 410 km. Hoy se distinguen el <b>manto superior</b> (hasta 410 km), la <b>zona de transición</b> (410-660 km) y el <b>manto inferior</b> (660-2891 km).',
      'El manto es de <b>peridotita</b>: el gabro no forma parte del manto, es una roca de la corteza oceánica.',
      'El núcleo no tiene «un 20 % de silicio y azufre»: es hierro con un 5 % de níquel y en torno a un 10 % en masa de elementos ligeros (oxígeno, silicio, azufre, carbono, hidrógeno), deducido porque es un 10 % menos denso que el hierro puro a esa presión.',
      'Oldham (1906) detectó el núcleo, pero su carácter líquido no se demostró hasta 1926: Jeffreys comprobó con las mareas terrestres que la Tierra en conjunto es menos rígida que el manto, de modo que el núcleo debía ser fluido. La ausencia de ondas S que lo atraviesen lo confirma.',
    ]));

    /* ---------- sonda ---------- */
    const S = { z: 0, set: 'con' };
    const card = H.h('div', { class: 'card' });
    card.append(H.h('h3', {}, 'Viaje al centro de la Tierra'), H.h('p', { class: 'sub' }, 'Mueve la sonda o salta a una discontinuidad. Los valores son los del PREM (Dziewonski y Anderson, 1981), un modelo medio de toda la Tierra; la temperatura es una estimación con su incertidumbre.'));
    const cvD = H.h('canvas'), cvZ = H.h('canvas');
    const ro = { z: H.ro('Profundidad', 'hl'), r: H.ro('Distancia al centro'), ch: H.ro('Capa por su composición', 'wide'), me: H.ro('Capa por su comportamiento', 'wide'),
      vp: H.ro('Ondas P'), vs: H.ro('Ondas S'), rho: H.ro('Densidad'), p: H.ro('Presión'), g: H.ro('Gravedad'), t: H.ro('Temperatura ≈') };
    const sl = H.slider('Profundidad (km)', 0, 6371, 1, 0, (v) => H.f(v) + ' km', (v) => { S.z = v; upd(); });
    const jumps = H.h('div', { class: 'row', style: { gap: '6px', margin: '0 0 10px' } });
    const J = [['Superficie', 0], ['Moho', () => I.SET[S.set].moho], ['Base de la litosfera', () => I.SET[S.set].lab], ['410 km', 410], ['660 km', 660], ['Núcleo (Gutenberg)', 2891], ['Núcleo interno (Lehmann)', 5150], ['Centro', 6371]];
    const I = T7I;
    for (const [l, v] of J) { const b = H.h('button', { class: 'btn ghost sm', type: 'button', style: { flex: 'none' } }, l); b.onclick = () => { const z = typeof v === 'function' ? v() : v; S.z = z; sl.set(z); upd(); }; jumps.append(b); }
    const seg = H.seg([['con', 'Bajo un continente'], ['oce', 'Bajo un océano']], 'con', (v) => { S.set = v; upd(); });
    const left = H.h('div', {}, H.h('div', { class: 'viz' }, cvD));
    const right = H.h('div', {}, sl, jumps, H.h('div', { style: { margin: '0 0 10px' } }, seg), H.h('div', { class: 'readouts' }, ...Object.values(ro)),
      H.h('div', { class: 'viz framed', style: { marginTop: '10px' } }, cvZ), H.h('p', { class: 'hint' }, 'Los primeros 1000 km, ampliados: en el corte a escala la corteza es apenas una raya.'));
    card.append(H.h('div', { class: 'grid2 even' }, left, right));
    el.append(card);

    const disc = H.autoCanvas(cvD, (w) => Math.min(w, 460), (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) / 2 - 18, cx = w / 2, cy = h / 2 + 6, k = R / 6371, s = I.SET[S.set];
      const ring = (z, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, Math.max(0, (6371 - z) * k), 0, 7); ctx.fill(); };
      ring(0, I.COL.cr); ring(s.moho, I.COL.lit); ring(s.lab, I.COL.um); ring(410, I.COL.tz); ring(660, I.COL.lm); ring(2891, I.COL.oc); ring(5150, I.COL.ic);
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1; for (const z of [410, 660, 2891, 5150]) { ctx.beginPath(); ctx.arc(cx, cy, (6371 - z) * k, 0, 7); ctx.stroke(); }
      ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
      // rótulos
      ctx.font = '11px system-ui'; ctx.fillStyle = '#1c2836'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      const lab = (txt, z0, z1, ang) => { const r = (6371 - (z0 + z1) / 2) * k, a = ang * Math.PI / 180; const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a); ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.92)'; const tw = ctx.measureText(txt).width; ctx.fillRect(x - tw / 2 - 3, y - 8, tw + 6, 16); ctx.fillStyle = '#1c2836'; ctx.textAlign = 'center'; ctx.fillText(txt, x, y); ctx.restore(); };
      lab('Núcleo interno', 5150, 6371, 90); lab('Núcleo externo', 2891, 5150, 120); lab('Manto inferior', 660, 2891, 150); lab('Manto superior', 0, 660, 200);
      // sonda
      const y = cy - (6371 - S.z) * k;
      ctx.strokeStyle = '#1c2836'; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(cx, cy - R - 12); ctx.lineTo(cx, cy); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#b4531d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, y, 6, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#b4531d'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'left'; ctx.fillText(H.f(S.z) + ' km', cx + 10, y);
      ctx.fillStyle = '#5a6878'; ctx.font = '10.5px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Corte a escala · radio 6371 km', cx, h - 6);
    });
    const zoom = H.autoCanvas(cvZ, (w) => Math.min(170, w * 0.34), (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h); const s = I.SET[S.set], Z = 1000, X = (z) => 8 + z / Z * (w - 16);
      const band = (z0, z1, col, txt) => { ctx.fillStyle = col; ctx.fillRect(X(z0), 22, X(z1) - X(z0), h - 44); if (txt && X(z1) - X(z0) > 40) { ctx.fillStyle = '#fff'; ctx.font = '11px system-ui'; ctx.textAlign = 'center'; ctx.fillText(txt, (X(z0) + X(z1)) / 2, h / 2); } };
      band(0, s.moho, I.COL.cr, ''); band(s.moho, s.lab, I.COL.lit, 'Litosfera'); band(s.lab, 350, I.COL.um, 'Astenosfera'); band(350, 410, I.COL.um, ''); band(410, 660, I.COL.tz, 'Zona de transición'); band(660, 1000, I.COL.lm, 'Manto inferior');
      ctx.fillStyle = '#1c2836'; ctx.font = '10px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      for (const z of [0, 200, 400, 600, 800, 1000]) ctx.fillText(H.f(z), X(z), h - 18);
      ctx.textBaseline = 'bottom'; ctx.fillText('Moho', X(s.moho), 20); ctx.fillText('410', X(410), 20); ctx.fillText('660', X(660), 20); ctx.fillText('km', w - 10, h - 4);
      if (S.z <= 1000) { ctx.strokeStyle = '#b4531d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(S.z), 16); ctx.lineTo(X(S.z), h - 20); ctx.stroke(); }
    });
    const upd = () => {
      const s = I.SET[S.set], v = I.at(S.z), [T, dT] = I.temp(S.z), c = I.chem(S.z, s), m = I.mech(S.z, s);
      ro.z.v.textContent = H.f(S.z) + ' km'; ro.r.v.textContent = H.f(6371 - S.z) + ' km';
      ro.ch.v.innerHTML = `${c[0]} <small>· ${c[1]}</small>`; ro.me.v.innerHTML = `${m[0]} <small>· ${m[1]}</small>`;
      ro.vp.v.innerHTML = `${H.f(v.vp, 1)} <small>km/s</small>`; ro.vs.v.innerHTML = v.vs > 0.01 ? `${H.f(v.vs, 1)} <small>km/s</small>` : '0 <small>· no pasan</small>';
      ro.rho.v.innerHTML = `${H.f(v.rho, 1)} <small>g/cm³</small>`;
      ro.p.v.innerHTML = S.z < 0.5 ? '1 <small>atm</small>' : `${H.f(v.p, v.p < 10 ? 1 : 0)} <small>GPa · ${H.f(v.p * 9869, 0)} atm</small>`;
      ro.g.v.innerHTML = `${H.f(v.g, 1)} <small>m/s²</small>`;
      ro.t.v.innerHTML = `${H.f(T < 100 ? Math.round(T) : Math.round(T / 10) * 10)} <small>°C${dT ? ' ± ' + H.f(dT) : ''}</small>`;
      disc.redraw(); zoom.redraw(); prof.draw(profOpts());
    };

    /* ---------- perfiles ---------- */
    const pc = H.h('div', { class: 'card' });
    const cvP = H.h('canvas'); const prof = H.chart(cvP, 0.42);
    let pv = 'v', bullen = false;
    const pseg = H.seg([['v', 'Velocidades y densidad'], ['p', 'Presión'], ['t', 'Temperatura']], 'v', (x) => { pv = x; prof.draw(profOpts()); });
    const bchk = H.h('label', { class: 'chk' }, H.h('input', { type: 'checkbox', onchange: (e) => { bullen = e.target.checked; prof.draw(profOpts()); } }), 'Capas A-G de Bullen (fig. 7.1)');
    pc.append(H.h('h3', {}, 'Las discontinuidades en los perfiles del PREM'),
      H.h('p', { class: 'sub' }, 'Cada discontinuidad es un salto brusco de la velocidad de las ondas o de la densidad. Fíjate en el núcleo externo: las ondas S desaparecen (no atraviesan líquidos) y las P se frenan de golpe.'),
      H.h('div', { class: 'row', style: { justifyContent: 'space-between' } }, pseg, bchk), H.h('div', { class: 'viz', style: { marginTop: '8px' } }, cvP));
    el.append(pc);
    const BUL = [['A', 0, 33], ['B', 33, 413], ['C', 413, 984], ['D', 984, 2898], ['E', 2898, 4982], ['F', 4982, 5121], ['G', 5121, 6371]];
    const profOpts = () => {
      const P = I.prem(); const xs = P.map((r) => r[0]);
      const ser = pv === 'v' ? [{ pts: P.map((r) => [r[0], r[1]]), color: '#1f6f8b' }, { pts: P.map((r) => [r[0], r[2] > 0 ? r[2] : null]), color: '#b0393a' }, { pts: P.map((r) => [r[0], r[3]]), color: '#6b7a3a', dash: [5, 4] }]
        : pv === 'p' ? [{ pts: P.map((r) => [r[0], r[4]]), color: '#6b3fa0' }]
          : [{ pts: T7.D.INTERIOR.geo.map((r) => [r[0], r[1]]), color: '#b4531d' }, { pts: T7.D.INTERIOR.geo.map((r) => [r[0], r[1] + r[2]]), color: 'rgba(180,83,29,.35)', width: 1, dash: [3, 3] }, { pts: T7.D.INTERIOR.geo.map((r) => [r[0], r[1] - r[2]]), color: 'rgba(180,83,29,.35)', width: 1, dash: [3, 3] }];
      const yMax = pv === 'v' ? 14 : pv === 'p' ? 380 : 6500;
      const yt = pv === 'v' ? [0, 2, 4, 6, 8, 10, 12, 14] : pv === 'p' ? [0, 50, 100, 150, 200, 250, 300, 350] : [0, 1000, 2000, 3000, 4000, 5000, 6000];
      void xs;
      return {
        xMin: 0, xMax: 6371, yMin: 0, yMax, pad: { l: 50, b: 40 },
        xTicks: [0, 1000, 2000, 2891, 4000, 5150, 6371].map((v) => ({ v, label: H.f(v) })), yTicks: yt.map((v) => ({ v, label: H.f(v) })),
        xLabel: 'Profundidad (km)', yLabel: pv === 'v' ? 'km/s · g/cm³' : pv === 'p' ? 'Presión (GPa)' : 'Temperatura (°C)',
        bands: bullen ? BUL.map(([, a, b], i) => ({ x0: a, x1: b, color: i % 2 ? 'rgba(31,111,139,.07)' : 'rgba(180,83,29,.07)' })) : [{ x0: 2891, x1: 5150, color: 'rgba(232,145,58,.12)' }, { x0: 5150, x1: 6371, color: 'rgba(240,196,87,.16)' }],
        vlines: [{ x: S.z, color: '#b4531d', dash: [] }, ...(bullen ? [] : [{ x: 2891, color: '#888', label: 'Gutenberg' }, { x: 5150, color: '#888', label: 'Lehmann' }, { x: 660, color: '#bbb', label: '660' }])],
        series: ser,
        after: (ctx, X, Y) => {
          if (bullen) { ctx.fillStyle = '#1f6f8b'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; for (const [l, a, b] of BUL) if (X(b) - X(a) > 10) ctx.fillText(l, (X(a) + X(b)) / 2, 18); }
          if (pv === 'v') { ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillStyle = '#1f6f8b'; ctx.fillText('Vp', X(600), Y(11.3)); ctx.fillStyle = '#b0393a'; ctx.fillText('Vs', X(600), Y(6.6)); ctx.fillStyle = '#6b7a3a'; ctx.fillText('densidad', X(3300), Y(11.6)); }
        },
      };
    };
    pc.append(H.h('div', { class: 'legend' }, ...(() => [H.html('<span><i style="background:#1f6f8b"></i>Ondas P (km/s)</span>'), H.html('<span><i style="background:#b0393a"></i>Ondas S (km/s)</span>'), H.html('<span><i style="background:#6b7a3a"></i>Densidad (g/cm³)</span>')])()));
    pc.append(H.html(`<p class="small">El PREM sitúa las discontinuidades del manto a 400 y 670 km; los estudios actuales las afinan en unos 410 y 660 km. La corteza del PREM (24,4 km) es una media de océanos y continentes. Con las capas de Bullen activadas se ven sus siete zonas (fig. 7.1): la F, «zona de transición» del núcleo, ya no se reconoce.</p>`));

    /* ---------- ondas sísmicas ---------- */
    const wc = H.h('div', { class: 'card' });
    wc.append(H.h('h3', {}, 'Lanza un terremoto: zonas de sombra'), H.h('p', { class: 'sub' }, 'Trayectorias reales de las ondas en el PREM para un terremoto superficial (calculadas con TauP). Mueve el sismógrafo por la superficie y mira qué ondas le llegan y cuándo.'));
    const cvW = H.h('canvas'), cvT = H.h('canvas');
    const PH = { P: ['P', '#1f6f8b', 'directa por el manto'], Pdiff: ['P difractada', '#7fb2c6', 'roza el núcleo: muy débil'], PKP: ['PKP', '#6b3fa0', 'atraviesa el núcleo externo'], PKIKP: ['PKIKP', '#2d7a4c', 'atraviesa el núcleo interno'],
      S: ['S', '#b0393a', 'directa por el manto'], Sdiff: ['S difractada', '#e4a1a1', 'roza el núcleo: muy débil'], SKS: ['SKS', '#d88a2c', 'cruza el núcleo como onda P'] };
    const on = { P: true, Pdiff: false, PKP: true, PKIKP: true, S: false, Sdiff: false, SKS: false };
    const chks = H.h('div', { class: 'row', style: { gap: '4px 12px', justifyContent: 'flex-start', margin: '0 0 8px' } });
    for (const k of Object.keys(PH)) { const c = H.h('input', { type: 'checkbox' }); c.checked = on[k]; c.onchange = () => { on[k] = c.checked; wave.redraw(); }; chks.append(H.h('label', { class: 'chk', style: { flex: 'none' } }, c, H.html(`<span><i aria-hidden="true" style="display:inline-block;width:.8em;height:.8em;border-radius:2px;margin-right:.35em;vertical-align:-.05em;background:${PH[k][1]}"></i><b>${PH[k][0]}</b></span>`))); }
    let dist = 60;
    const dsl = H.slider('Distancia del sismógrafo al epicentro', 0, 180, 1, dist, (v) => H.f(v) + '° · ' + H.f(v * 111.2) + ' km', (v) => { dist = v; wave.redraw(); tt.draw(ttOpts()); arr(); });
    const pre = H.h('div', { class: 'row', style: { gap: '6px', margin: '0 0 8px', justifyContent: 'flex-start' } });
    for (const [l, ks] of [['Solo P', ['P', 'PKP', 'PKIKP']], ['Solo S', ['S', 'SKS']], ['Difractadas', ['Pdiff', 'Sdiff']], ['Todas', Object.keys(PH)]]) {
      const b = H.h('button', { class: 'btn ghost sm', type: 'button', style: { flex: 'none' } }, l);
      b.onclick = () => { for (const k of Object.keys(on)) on[k] = ks.includes(k); H.$$('input', chks).forEach((c, i) => { c.checked = on[Object.keys(PH)[i]]; }); wave.redraw(); };
      pre.append(b);
    }
    const arrBox = H.h('div', { class: 'readouts', style: { marginTop: '8px' } });
    wc.append(H.h('div', { class: 'grid2' }, H.h('div', {}, H.h('div', { class: 'viz' }, cvW)), H.h('div', {}, pre, chks, dsl, arrBox, H.h('div', { class: 'viz framed', style: { marginTop: '10px' } }, cvT),
      H.h('p', { class: 'hint' }, 'Dromocronas: tiempo de llegada de cada onda según la distancia. La separación S − P crece con la distancia: así se calcula a qué distancia ocurrió un terremoto.'))));
    el.append(wc);
    const D = T7.D.INTERIOR;
    const last = (k) => { const a = D.tt[k]; return a.length ? a[a.length - 1][0] : null; }, first = (k) => { const a = D.tt[k]; return a.length ? a[0][0] : null; };
    const pMax = last('P'), pkpMin = first('PKP'), sMax = last('S');
    const wave = H.autoCanvas(cvW, (w) => Math.min(w, 470), (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) / 2 - 22, cx = w / 2, cy = h / 2, k = R / 6371;
      const disc = (z, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, (6371 - z) * k, 0, 7); ctx.fill(); };
      disc(0, '#f1e3cf'); disc(2891, '#f6cf9c'); disc(5150, '#f7e2a3');
      ctx.strokeStyle = 'rgba(28,40,54,.4)'; ctx.lineWidth = 1; for (const z of [0, 2891, 5150]) { ctx.beginPath(); ctx.arc(cx, cy, (6371 - z) * k, 0, 7); ctx.stroke(); }
      const pos = (d, z) => { const a = d * Math.PI / 180 - Math.PI / 2, r = (6371 - z) * k; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
      /* zonas de sombra en la superficie */
      const arcS = (d0, d1, col, off) => { ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.beginPath(); for (const sg of [1, -1]) { const a0 = sg * d0 * Math.PI / 180 - Math.PI / 2, a1 = sg * d1 * Math.PI / 180 - Math.PI / 2; ctx.moveTo(cx + (R + off) * Math.cos(a0), cy + (R + off) * Math.sin(a0)); ctx.arc(cx, cy, R + off, a0, a1, sg < 0); } ctx.stroke(); };
      if (on.P || on.PKP || on.PKIKP) arcS(pMax, pkpMin, 'rgba(31,111,139,.45)', 5);
      if (on.S || on.SKS) arcS(sMax, 180, 'rgba(176,57,58,.4)', 12);
      ctx.lineWidth = 1.1;
      for (const ph of Object.keys(PH)) {
        if (!on[ph]) continue; ctx.strokeStyle = PH[ph][1]; ctx.globalAlpha = ph.endsWith('diff') ? 0.6 : 0.85; ctx.setLineDash(ph.endsWith('diff') ? [3, 3] : []);
        for (const p of D.paths[ph]) for (const sg of [1, -1]) { ctx.beginPath(); p.p.forEach(([d, z], i) => { const [x, y] = pos(sg * d, z); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); }
      }
      ctx.globalAlpha = 1; ctx.setLineDash([]);
      /* epicentro y sismógrafo */
      const [ex, ey] = pos(0, 0); ctx.fillStyle = '#b4531d'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 4 : 10; ctx.lineTo(ex + r * Math.cos(a), ey - 4 + r * Math.sin(a)); } ctx.closePath(); ctx.fill();
      const [sx, sy] = pos(dist, -180); ctx.fillStyle = '#1c2836'; ctx.beginPath(); ctx.moveTo(sx, sy - 7); ctx.lineTo(sx + 6, sy + 5); ctx.lineTo(sx - 6, sy + 5); ctx.closePath(); ctx.fill();
      ctx.font = '10.5px system-ui'; ctx.fillStyle = '#1c2836'; ctx.textAlign = 'center';
      ctx.fillText('Epicentro', ex, ey - 18);
      const [lx, ly] = pos((pMax + pkpMin) / 2, -420); ctx.fillStyle = '#1f6f8b'; ctx.fillText('sombra P', lx, ly);
      if (on.S || on.SKS) { const [mx, my] = pos(160, -650); ctx.fillStyle = '#b0393a'; ctx.fillText('sombra S', mx, my); }
      ctx.fillStyle = '#5a6878'; ctx.fillText('Manto', cx, cy - (6371 - 1300) * k); ctx.fillText('Núcleo externo (líquido)', cx, cy - (6371 - 3600) * k); ctx.fillText('Núcleo interno', cx, cy);
    });
    const tt = H.chart(cvT, 0.55);
    const ttOpts = () => ({
      xMin: 0, xMax: 180, yMin: 0, yMax: 36, pad: { l: 44, b: 36 }, xLabel: 'Distancia (°)', yLabel: 'Minutos',
      xTicks: [0, 30, 60, 90, 120, 150, 180].map((v) => ({ v, label: v + '°' })), yTicks: [0, 10, 20, 30].map((v) => ({ v })),
      vlines: [{ x: dist, color: '#1c2836', dash: [] }], bands: [{ x0: pMax, x1: pkpMin, color: 'rgba(31,111,139,.08)' }],
      series: Object.keys(PH).filter((k) => D.tt[k].length).map((k) => ({ pts: D.tt[k], color: PH[k][1], width: k.endsWith('diff') ? 1 : 2, dash: k.endsWith('diff') ? [3, 3] : [] })),
    });
    const interp = (k, d) => { const a = D.tt[k]; if (!a.length || d < a[0][0] || d > a[a.length - 1][0]) return null; for (let i = 1; i < a.length; i++) if (a[i][0] >= d) { const t = (d - a[i - 1][0]) / ((a[i][0] - a[i - 1][0]) || 1); return a[i - 1][1] + t * (a[i][1] - a[i - 1][1]); } return a[a.length - 1][1]; };
    const mmss = (m) => `${Math.floor(m)} min ${String(Math.round((m % 1) * 60)).padStart(2, '0')} s`;
    const arr = () => {
      arrBox.innerHTML = '';
      const got = Object.keys(PH).map((k) => [k, interp(k, dist)]).filter(([, t]) => t != null).sort((a, b) => a[1] - b[1]);
      if (!got.length) arrBox.append(H.h('div', { class: 'ro wide' }, H.h('div', { class: 'k' }, 'Llegadas'), H.h('div', { class: 'v' }, 'Ninguna')));
      for (const [k, t] of got) { const r = H.ro(PH[k][0]); r.v.innerHTML = `${mmss(t)} <small>· ${PH[k][2]}</small>`; r.classList.add('wide'); arrBox.append(r); }
      const p = interp('P', dist), s = interp('S', dist);
      if (p != null && s != null && dist > 0) { const r = H.ro('S − P', 'hl wide'); r.v.innerHTML = `${mmss(s - p)}`; arrBox.append(r); }
      if (dist > pMax && dist < pkpMin) { const r = H.ro('Zona de sombra', 'bl wide'); r.v.innerHTML = '<small>No llegan ondas P directas: el núcleo las desvía. Solo se registran la PKIKP (que delató el núcleo interno a Inge Lehmann en 1936) y la P difractada, muy débiles.</small>'; arrBox.append(r); }
      if (dist > sMax) { const r = H.ro('Sin ondas S', 'bl wide'); r.v.innerHTML = '<small>Más allá de unos 100° no llega ninguna onda S directa: no atraviesan el núcleo externo porque es líquido.</small>'; arrBox.append(r); }
    };

    /* ---------- P y S ---------- */
    const ps = H.h('div', { class: 'card' });
    const cvPS = H.h('canvas'); let liquid = false;
    const lchk = H.h('label', { class: 'chk' }, H.h('input', { type: 'checkbox', onchange: (e) => { liquid = e.target.checked; } }), 'El medio es líquido');
    ps.append(H.h('h3', {}, 'Por qué las ondas S no cruzan el núcleo externo'), H.h('p', { class: 'sub' }, 'Las ondas P empujan y estiran el material en la dirección en que avanzan; las S lo sacuden de lado. Un líquido no resiste que lo deformen de lado (no tiene rigidez), así que no transmite las ondas S.'),
      lchk, H.h('div', { class: 'viz framed' }, cvPS));
    el.append(ps);
    let t0 = performance.now();
    const psSt = H.autoCanvas(cvPS, (w) => Math.min(190, w * 0.3), (ctx, w, h) => {
      const t = (performance.now() - t0) / 1000; ctx.clearRect(0, 0, w, h);
      const rows = [['Ondas P (longitudinales)', h * 0.3, 'p'], ['Ondas S (transversales)', h * 0.75, 's']];
      for (const [lab, y0, k] of rows) {
        ctx.fillStyle = '#5a6878'; ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillText(lab, 8, y0 - 26);
        const N = Math.floor((w - 20) / 9);
        for (let i = 0; i < N; i++) {
          const x0 = 10 + i * 9, ph = x0 / 60 - t * 2.2; let dx = 0, dy = 0;
          if (k === 'p') dx = 4 * Math.sin(ph * 2 * Math.PI); else if (!liquid) dy = 11 * Math.sin(ph * 2 * Math.PI) * Math.exp(0);
          for (let j = -1; j <= 1; j++) { ctx.fillStyle = k === 'p' ? '#1f6f8b' : liquid ? '#c7a8a8' : '#b0393a'; ctx.beginPath(); ctx.arc(x0 + dx, y0 + j * 8 + dy, 2.2, 0, 7); ctx.fill(); }
        }
        if (k === 's' && liquid) { ctx.fillStyle = '#b0393a'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center'; ctx.fillText('En un líquido no hay onda S', w / 2, y0 + 3); }
      }
    });
    const loop = () => { if (cvPS.isConnected && el.classList.contains('active')) psSt.redraw(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);

    upd(); tt.draw(ttOpts()); arr();
    H.onAnswer = H.onAnswer || null;
    el.append(H.selfCheck([
      { q: '¿Cómo se sabe que el núcleo externo es líquido?', opts: ['Porque las ondas S no lo atraviesan y hay una zona de sombra de las S', 'Porque se ha perforado hasta el núcleo y se han sacado muestras de hierro', 'Porque las ondas P viajan más deprisa en él que en el manto inferior', 'Porque la temperatura del núcleo supera los 5000 °C en todos sus puntos'], a: 0, ex: ' Las ondas S son de cizalla y un líquido no tiene rigidez. Más allá de unos 100° del epicentro no llega ninguna S directa.' },
      { q: '¿A qué profundidad está la discontinuidad de Gutenberg, entre el manto y el núcleo?', opts: ['A unos 2890 km', 'A unos 660 km', 'A unos 5150 km', 'A unos 35 km bajo los continentes'], a: 0, ex: ' 2891 km en el PREM. A 660 km está la base de la zona de transición del manto; a 5150 km, el límite del núcleo interno (Lehmann).' },
      { q: '¿Qué les ocurre a las ondas P al pasar del manto al núcleo externo?', opts: ['Se frenan bruscamente (de 13,7 a 8,1 km/s) y se desvían', 'Se aceleran y siguen en línea recta hasta el otro lado', 'Desaparecen por completo, igual que las ondas S', 'Mantienen la velocidad porque el hierro es más denso'], a: 0, ex: ' La caída de velocidad las refracta hacia dentro: por eso hay una zona de sombra de las P entre unos 100° y 145° del epicentro.' },
      { q: '¿Por qué descubrió Inge Lehmann el núcleo interno?', opts: ['Registró ondas P débiles dentro de la zona de sombra', 'Midió la temperatura de las lavas más profundas', 'Comprobó que las ondas S cruzaban todo el núcleo', 'Calculó la masa de la Tierra a partir de la gravedad'], a: 0, ex: ' Unas llegadas P débiles en la zona de sombra solo se explicaban con un núcleo interno más rápido que las refractara (las que hoy llamamos PKIKP).' },
      { q: '¿Qué roca forma el manto?', opts: ['La peridotita, rica en olivino y piroxenos', 'El gabro, el mismo de la corteza oceánica', 'El granito, con cuarzo, feldespato y mica', 'El basalto que sale por las dorsales'], a: 0, ex: ' El manto es peridotítico. El gabro y el basalto son rocas de la corteza oceánica que salen de fundir en parte esa peridotita.' },
      { q: '¿Cuánta presión hay en el centro de la Tierra?', opts: ['Unos 360 GPa, más de tres millones de atmósferas', 'Unos 36 GPa, como en la base de la litosfera', 'Unas 3600 atmósferas, como a 36 km de profundidad', 'La misma que en la superficie, porque la gravedad allí es cero'], a: 0, ex: ' La gravedad se anula en el centro, pero la presión es máxima: es el peso de todo lo que hay encima.' },
    ]));
  },
});
