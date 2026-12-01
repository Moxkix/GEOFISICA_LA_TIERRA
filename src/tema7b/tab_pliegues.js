/* ===================== LOS PLIEGUES ===================== */
H.tab({
  id: 'pliegues', nav: 'Pliegues', title: 'Los pliegues',
  init(el) {
    el.append(H.intro('Las deformaciones · 4.1', 'Los pliegues: partes, tipos y relieve',
      'Cuando una compresión actúa sobre rocas que se deforman sin romperse, los estratos se ondulan. Construye un pliegue cambiando la inclinación de su plano axial y la apertura de sus flancos, erosiónalo para ver qué aflora en superficie y observa cómo la erosión puede invertir el relieve.',
      'Manual: apartado 4.1<br>Figs. 7.9 y 7.10 (R. Coque)<br>Ilustraciones propias'));
    el.append(H.fix('los pliegues', [
      'El manual define el <b>eje</b> como la intersección del plano axial con una superficie horizontal: esa línea es la <b>traza axial</b>. El eje del pliegue es la línea que, desplazándose paralela a sí misma, dibuja la superficie plegada; coincide con la línea de charnela y puede estar inclinado (<b>inmersión</b> del eje), lo que hace que los pliegues se cierren en el mapa.',
      'Los nombres por la inclinación del plano axial siguen a Coque (en francés, <i>droit, déjeté, en genou, déversé, renversé, couché</i>). En muchos textos españoles de Geología, «volcado» o «invertido» designa cualquier pliegue con los dos flancos buzando hacia el mismo lado, y «tumbado» es sinónimo de «acostado» (plano axial casi horizontal). Aquí se usan los nombres del manual con su equivalente.',
      'En rigor, anticlinal y sinclinal se definen por la <b>edad del núcleo</b> (más antiguo o más moderno). La forma (convexa o cóncava hacia arriba) se llama <b>antiforme</b> y <b>sinforme</b>. Coinciden salvo cuando la serie está invertida.',
      'La clasificación internacional por el ángulo entre flancos (Fleuty, 1964) es más fina que «laxo/agudo»: suave (más de 120°), abierto (120°-70°), cerrado (70°-30°), apretado (menos de 30°) e isoclinal (flancos paralelos).',
      'Un diapiro no es un pliegue propiamente dicho: es la sal o el yeso, menos densos (unos 2,2 g/cm³) que las rocas que los cubren (unos 2,5), que ascienden, abomban y perforan las capas de encima. En Álava, el diapiro de Salinas de Añana; en Navarra, el de Estella.',
    ]));

    /* ---------- geometría común: pliegue «similar» en el sistema del plano axial ---------- */
    const D2R = Math.PI / 180;
    const prof = (u, c) => { const p = ((u % 1) + 1) % 1; return (1 - c) * Math.cos(2 * Math.PI * u) + c * (4 * Math.abs(p - 0.5) - 1); };
    const gmax = (c) => (1 - c) * 2 * Math.PI + 4 * c;
    /* devuelve el marco: n (normal al plano axial), a (dirección del plano axial, hacia arriba), amplitud A */
    const frame = (dip, ia, lam, c) => { const d = dip * D2R, th = (180 - ia) / 2 * D2R; return { n: [Math.sin(d), Math.cos(d)], a: [Math.cos(d), -Math.sin(d)], A: lam * Math.tan(th) / gmax(c), lam, c, th }; };
    const toXY = (F, O, u, v) => [O[0] + u * F.n[0] + v * F.a[0], O[1] + u * F.n[1] + v * F.a[1]];
    const toUV = (F, O, x, y) => { const dx = x - O[0], dy = y - O[1]; return [dx * F.n[0] + dy * F.n[1], dx * F.a[0] + dy * F.a[1]]; };
    const layerAt = (F, O, t, x, y) => { const [u, v] = toUV(F, O, x, y); return Math.floor((v - F.A * prof(u / F.lam, F.c)) / t); };
    /* paleta por edades, de más antiguo (morado) a más moderno (amarillo), con escalones bien visibles */
    const PAL = ['#5b3a6e', '#7a4a86', '#8f6aa8', '#5f7fb0', '#4f9bb3', '#5fb39a', '#86c27a', '#b5cf6b', '#dcd36a', '#efd98a', '#f6e6b0', '#fbf1d2'], NL = 6;
    const KR = 11, PRGB = PAL.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
    /* color por edad: degradado continuo entre los colores de la paleta, con estratos contiguos algo más claros u oscuros */
    const ageCol = (k) => { const kk = Math.round(k), q = H.clamp((kk + KR) / (2 * KR), 0, 1) * (PAL.length - 1), i = Math.min(PAL.length - 2, Math.floor(q)); let c = H.mix(PRGB[i], PRGB[i + 1], q - i); if (kk % 2) c = H.mix(c, [255, 255, 255], 0.13); return `rgb(${c.map(Math.round)})`; };
    /* dibuja los estratos k0..k1 como polígonos entre las superficies k y k+1 */
    const drawLayers = (ctx, F, O, t, w, h, opt = {}) => {
      const R = Math.hypot(w, h) * 1.2, uMin = -R, uMax = R, N = 360;
      const [, vC] = toUV(F, O, w / 2, h / 2); const k0 = Math.floor((vC - R - F.A) / t) - 1, k1 = Math.ceil((vC + R + F.A) / t) + 1;
      const thick = opt.thick || (() => 1);
      const surf = (k) => { const pts = []; for (let i = 0; i <= N; i++) { const u = uMin + (uMax - uMin) * i / N; pts.push(toXY(F, O, u, k * t * thick(u) + F.A * prof(u / F.lam, F.c))); } return pts; };
      let prev = surf(k0);
      const ka = opt.pack ? opt.pack[0] : k0, kb = opt.pack ? opt.pack[1] : k1; if (opt.pack) prev = surf(ka);
      for (let k = ka; k < kb; k++) {
        const nx = surf(k + 1); ctx.beginPath(); prev.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); for (let i = nx.length - 1; i >= 0; i--) ctx.lineTo(nx[i][0], nx[i][1]); ctx.closePath();
        ctx.fillStyle = opt.color ? opt.color(k) : ageCol(k); ctx.fill(); ctx.strokeStyle = 'rgba(40,30,30,.35)'; ctx.lineWidth = 0.8; ctx.stroke(); prev = nx;
      }
    };
    const limbs = (F) => [1, -1].map((s) => { const d = [F.n[0] + s * Math.tan(F.th) * F.a[0], F.n[1] + s * Math.tan(F.th) * F.a[1]]; const dip = Math.atan2(Math.abs(d[1]), Math.abs(d[0])) / D2R; return { dip, dir: Math.abs(d[0]) < 1e-6 ? 0 : Math.sign(d[0] * d[1]) }; });
    const TYPES = {
      recto: ['Recto o vertical', 'Pliegue recto (<i>upright</i>)', 'El plano axial es vertical y los flancos buzan en sentidos opuestos.'],
      inclinado: ['Inclinado', 'Pliegue inclinado (<i>inclined</i>)', 'El plano axial está inclinado y los flancos buzan en sentidos opuestos, uno más que otro.'],
      rodilla: ['En rodilla', 'Pliegue inclinado con un flanco vertical (<i>pli en genou</i>)', 'Variante del inclinado: un flanco es vertical.'],
      tumbado: ['Tumbado', 'Pliegue volcado o invertido (<i>overturned</i>), con plano axial de más de 45°', 'Los dos flancos buzan hacia el mismo lado: un flanco está invertido. El plano axial tiene más de 45°.'],
      volcado: ['Volcado', 'Pliegue volcado o invertido (<i>overturned</i>), con plano axial de menos de 45°', 'Caso extremo del tumbado: el plano axial tiene menos de 45°.'],
      acostado: ['Acostado', 'Pliegue acostado o tumbado (<i>recumbent</i>)', 'El plano axial y los flancos están casi horizontales.'],
    };
    const classify = (dip, F) => {
      const [L, R] = limbs(F);
      if (dip < 10) return 'acostado';
      if (L.dir === R.dir && L.dir !== 0 && L.dip < 89 && R.dip < 89) return dip >= 45 ? 'tumbado' : 'volcado';
      if (dip >= 80) return 'recto';
      if (Math.max(L.dip, R.dip) >= 85) return 'rodilla';
      return 'inclinado';
    };
    const fleuty = (ia) => (ia < 5 ? 'isoclinal' : ia < 30 ? 'apretado' : ia < 70 ? 'cerrado' : ia < 120 ? 'abierto' : 'suave');
    const manualTight = (ia) => (ia < 30 ? 'agudo' : ia > 45 ? 'laxo' : 'en el límite entre laxo y agudo (30°-45°)');

    /* ---------- simulador de pliegues ---------- */
    const S = { dip: 90, ia: 100, c: 0.15, ero: 35, parts: true };
    const card = H.h('div', { class: 'card' });
    const cvP = H.h('canvas'), cv = H.h('canvas');
    const PRE = [['recto', 'Recto', 90, 100], ['inclinado', 'Inclinado', 68, 80], ['rodilla', 'En rodilla', 62, 56], ['tumbado', 'Tumbado', 60, 40], ['volcado', 'Volcado', 30, 35], ['acostado', 'Acostado', 4, 30]];
    const pseg = H.seg(PRE.map((p) => [p[0], p[1]]), 'recto', (v) => { const p = PRE.find((q) => q[0] === v); S.dip = p[2]; S.ia = p[3]; s1.set(S.dip); s2.set(S.ia); upd(); });
    const s1 = H.slider('Buzamiento del plano axial', 0, 90, 1, S.dip, (v) => v + '°', (v) => { S.dip = v; upd(); });
    const s2 = H.slider('Ángulo entre los flancos', 3, 160, 1, S.ia, (v) => v + '°', (v) => { S.ia = v; upd(); });
    const s3 = H.slider('Forma de la charnela', 0, 1, 0.05, S.c, (v) => (v < 0.3 ? 'redondeada' : v < 0.7 ? 'intermedia' : 'angulosa (en zigzag)'), (v) => { S.c = v; upd(); });
    const s4 = H.slider('Erosión', 0, 100, 1, S.ero, (v) => v + ' %', (v) => { S.ero = v; upd(); });
    const pchk = H.h('label', { class: 'chk' }, H.h('input', { type: 'checkbox', checked: true, onchange: (e) => { S.parts = e.target.checked; upd(); } }), 'Mostrar las partes del pliegue');
    const ro = H.h('div', { class: 'readouts' });
    const r1 = H.ro('Tipo según el plano axial (manual)', 'hl wide'), r2 = H.ro('Flancos'), r3 = H.ro('Apertura'), r4 = H.ro('Bajo el puntero', 'wide');
    ro.append(r1, r2, r3, r4);
    card.append(H.h('h3', {}, 'Construye un pliegue'), H.h('p', { class: 'sub' }, 'Corte de una serie de estratos plegada: los colores oscuros son los más antiguos y los claros, los más modernos. La superficie actual es una superficie de erosión: súbela o bájala y mira qué estratos afloran en el mapa de arriba. Pasa el puntero por el corte para identificar anticlinales y sinclinales.'),
      pseg, H.h('div', { class: 'grid2 even', style: { marginTop: '6px' } }, H.h('div', {}, s1, s2), H.h('div', {}, s3, s4)), pchk,
      H.h('div', { class: 'small', style: { margin: '8px 0 2px' } }, 'Mapa geológico (vista desde arriba): lo que aflora en la superficie'), H.h('div', { class: 'viz framed' }, cvP),
      H.h('div', { class: 'small', style: { margin: '8px 0 2px' } }, 'Corte geológico'), H.h('div', { class: 'viz framed' }, cv), ro);
    el.append(card);
    const geo = () => { const w = sec.w, h = sec.h, th = (180 - S.ia) / 2 * D2R, lam = Math.min(w * 0.55, 460, 0.42 * h * gmax(S.c) / Math.tan(th)), t = Math.max(lam / 7, h / 11); const F = frame(S.dip, S.ia, lam, S.c); return { F, O: [w * 0.42, h * 0.58], t, w, h, yE: h * (0.06 + 0.6 * S.ero / 100) }; };
    const sec = H.autoCanvas(cv, (w) => Math.min(420, Math.max(280, w * 0.42)), (ctx, w, h) => {
      const G = geo(), { F, O, t, yE } = G;
      ctx.clearRect(0, 0, w, h); drawLayers(ctx, F, O, t, w, h);
      // partes del pliegue
      if (S.parts) {
        ctx.save(); ctx.setLineDash([6, 4]); ctx.strokeStyle = '#b0393a'; ctx.lineWidth = 1.6;
        for (const u0 of [0, F.lam / 2, -F.lam / 2]) { const p = toXY(F, O, u0, -h * 3), q = toXY(F, O, u0, h * 3); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
        ctx.restore();
        const kref = 0, hinge = (u0) => toXY(F, O, u0, kref * t + F.A * prof(u0 / F.lam, F.c));
        const lab = (x, y, txt, col = '#1c2836', left = false) => { ctx.font = 'bold 11px system-ui'; const tw = ctx.measureText(txt).width; let bx = left ? x - 15 - tw : x + 7; if (bx + tw + 10 > w) bx = x - 15 - tw; if (bx < 2) bx = 2; ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.fillRect(bx, y - 9, tw + 8, 17); ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.fillText(txt, bx + 4, y + 4); };
        const dot = ([x, y], txt) => { ctx.fillStyle = '#b0393a'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); ctx.stroke(); lab(x, y, txt); };
        dot(hinge(0), 'Charnela anticlinal'); dot(hinge(F.lam / 2), 'Charnela sinclinal');
        const fl = toXY(F, O, -F.lam / 4, kref * t + F.A * prof(-0.25, F.c)); ctx.fillStyle = '#1c2836'; ctx.beginPath(); ctx.arc(fl[0], fl[1], 3.5, 0, 7); ctx.fill(); lab(fl[0], fl[1], 'Flanco', '#1c2836', true);
        const pa = toXY(F, O, 0, kref * t + F.A + 3.2 * t); lab(pa[0] - 4, pa[1], 'Plano axial', '#b0393a');
        const core = toXY(F, O, 0, kref * t + F.A - 1.5 * t); lab(core[0] - 4, core[1], 'Núcleo del anticlinal: rocas más antiguas'); const cs2 = toXY(F, O, F.lam / 2, kref * t - F.A + 1.5 * t); lab(cs2[0] - 4, cs2[1], 'Núcleo del sinclinal: rocas más modernas');
      }
      // superficie de erosión: lo que queda por encima, aire
      const sky = ctx.createLinearGradient(0, 0, 0, yE); sky.addColorStop(0, '#dcebf5'); sky.addColorStop(1, '#f3f8fb');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, w, yE); ctx.strokeStyle = '#7a4b2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, yE); ctx.lineTo(w, yE); ctx.stroke();
      ctx.fillStyle = '#7a4b2a'; ctx.font = '11px system-ui'; ctx.textAlign = 'right'; ctx.fillText('superficie actual (de erosión)', w - 8, yE - 5);
      // leyenda de edades
      const lw = Math.max(160, Math.min(200, w * 0.4)); for (let i = 0; i < lw; i++) { ctx.fillStyle = ageCol(-KR + 2 * KR * i / lw); ctx.fillRect(10 + i, h - 22, 1, 10); }
      ctx.fillStyle = '#1c2836'; ctx.textAlign = 'left'; ctx.fillText('más antiguo', 10, h - 27); ctx.textAlign = 'right'; ctx.fillText('más moderno', 10 + lw, h - 27);
    });
    const plan = H.autoCanvas(cvP, () => 46, (ctx, w, h) => {
      if (!sec.w) return; const G = geo(); const yE = G.yE * w / sec.w;
      for (let x = 0; x < w; x++) { const X = x * sec.w / w; ctx.fillStyle = ageCol(layerAt(G.F, G.O, G.t, X, G.yE + 0.5)); ctx.fillRect(x, 0, 1.2, h); } void yE;
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(w - 30, 4, 24, 36); ctx.fillStyle = '#1c2836'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText('N', w - 18, 16);
      ctx.beginPath(); ctx.moveTo(w - 18, 20); ctx.lineTo(w - 22, 30); ctx.lineTo(w - 14, 30); ctx.closePath(); ctx.fill();
    });
    const upd = () => {
      const G = geo(), ty = classify(S.dip, G.F), T = TYPES[ty], [L, R] = limbs(G.F);
      const dd = (l) => (l.dir === 0 || l.dip > 89.5 ? 'vertical' : `${H.f(l.dip)}° hacia ${l.dir > 0 ? 'la derecha' : 'la izquierda'}`);
      r1.v.innerHTML = `${T[0]} <small>· ${T[1]}. ${T[2]}</small>`;
      r2.v.innerHTML = `<small>izquierdo: ${dd(L)}<br>derecho: ${dd(R)}</small>`;
      r3.v.innerHTML = `${S.ia}° <small>· manual: ${manualTight(S.ia)}; internacional: ${fleuty(S.ia)}</small>`;
      sec.redraw(); plan.redraw();
    };
    cv.addEventListener('mousemove', (e) => {
      const [x, y] = sec.pos(e), G = geo(); if (y < G.yE) { r4.v.innerHTML = '<small>Aire: estos estratos ya se han erosionado.</small>'; return; }
      const [u] = toUV(G.F, G.O, x, y), p = (((u / G.F.lam) % 1) + 1) % 1, k = layerAt(G.F, G.O, G.t, x, y);
      const zone = p < 0.18 || p > 0.82 ? 'cerca de la charnela de un <b>anticlinal</b>: hacia su núcleo, los estratos son cada vez más antiguos' : p > 0.32 && p < 0.68 ? 'cerca de la charnela de un <b>sinclinal</b>: hacia su núcleo, los estratos son cada vez más modernos' : 'en un <b>flanco</b>, entre un anticlinal y un sinclinal';
      r4.v.innerHTML = `<small>Estrato ${k + KR + 1 > 0 ? k + KR + 1 : '1 o anterior'} de la serie (cuanto mayor, más moderno); ${zone}.</small>`;
    });
    upd();

    /* ---------- relieve conforme e invertido ---------- */
    const c2 = H.h('div', { class: 'card' });
    const cvR = H.h('canvas');
    const SEQ = (k) => (k === 1 || k === 2 || k === 14 || k === 15 ? 'caliza' : 'marga'); // techo margoso, una caliza gruesa y un núcleo de margas
    const NS = 240, NT = 260; let hist = null, geoR = null; const rs = { i: 0 };
    const tsl = H.slider('Tiempo transcurrido', 0, NT, 1, 0, (v) => H.f(v / NT * 10, 1) + ' millones de años (orientativo)', (v) => { rs.i = v; relief.redraw(); rro(); });
    const play2 = H.h('button', { class: 'btn acc sm', type: 'button' }, '▶ Erosionar'); let anim2 = null;
    play2.onclick = () => {
      if (anim2) { cancelAnimationFrame(anim2); anim2 = null; play2.textContent = '▶ Erosionar'; return; }
      if (rs.i >= NT) rs.i = 0; play2.textContent = '■ Parar'; let last = 0;
      const step = (ts) => { if (ts - last > 40) { last = ts; rs.i = Math.min(NT, rs.i + 2); tsl.set(rs.i); relief.redraw(); rro(); } if (rs.i < NT && c2.isConnected) anim2 = requestAnimationFrame(step); else { anim2 = null; play2.textContent = '▶ Erosionar'; } };
      anim2 = requestAnimationFrame(step);
    };
    const rro1 = H.h('div', { class: 'info' });
    c2.append(H.h('h3', {}, 'De un relieve conforme a un relieve invertido'), H.h('p', { class: 'sub' }, 'Una serie de calizas (duras) y margas (blandas) plegada en anticlinales y sinclinales rectos. Al principio el relieve copia la estructura: los anticlinales son montes y los sinclinales, valles (relieve conforme o «jurásico»). Pon en marcha la erosión: las margas se desgastan mucho más deprisa que las calizas.'),
      H.h('div', { class: 'row', style: { justifyContent: 'flex-start', gap: '12px', alignItems: 'flex-end' } }, H.h('div', { style: { flex: '1 1 260px' } }, tsl), play2), H.h('div', { class: 'viz framed', style: { marginTop: '6px' } }, cvR), rro1);
    el.append(c2);
    const relief = H.autoCanvas(cvR, (w) => Math.min(340, Math.max(240, w * 0.34)), (ctx, w, h, st) => {
      if (!geoR || geoR.w !== w || geoR.h !== h) {
        const lam = w / 2.1, A = h * 0.2, t = h * 0.055, y0 = h * 0.32, x0 = w * 0.26, base = h * 0.9;
        const yk = (k, x) => y0 + k * t - A * Math.cos(2 * Math.PI * (x - x0) / lam); // techo del estrato k (k = 0, el más moderno)
        const rock = (x, y) => { const k = Math.floor((y - y0 + A * Math.cos(2 * Math.PI * (x - x0) / lam)) / t); return k < 0 ? null : SEQ(k); };
        let z = Array.from({ length: NS + 1 }, (_, i) => yk(0, i * w / NS) + 0.01);
        hist = [z.slice()];
        const dx = w / NS;
        for (let n = 1; n <= NT; n++) {
          const nz = z.slice();
          for (let i = 0; i <= NS; i++) {
            const r = rock(i * dx, z[i] + 1), K = r === 'caliza' ? 0.09 : 1;
            const lap = i > 0 && i < NS ? (z[i - 1] - 2 * z[i] + z[i + 1]) : 0;
            nz[i] = Math.min(base, z[i] + K * 3.5 * Math.max(0, base - z[i]) / (base - y0 + A) + 0.22 * lap);
          }
          z = nz; hist.push(z.slice());
        }
        geoR = { w, h, lam, A, t, y0, x0, yk, rock, base };
      }
      const { lam, t, x0, yk, base } = geoR, z = hist[rs.i], dx = w / NS;
      ctx.clearRect(0, 0, w, h);
      // aire
      const sky = ctx.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#dcebf5'); sky.addColorStop(1, '#f3f8fb'); ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
      // estratos recortados bajo la topografía
      ctx.save(); ctx.beginPath(); ctx.moveTo(0, h); z.forEach((y, i) => ctx.lineTo(i * dx, y)); ctx.lineTo(w, h); ctx.closePath(); ctx.clip();
      for (let k = 0; k < 40; k++) {
        ctx.beginPath(); for (let i = 0; i <= NS; i++) ctx.lineTo(i * dx, yk(k, i * dx)); for (let i = NS; i >= 0; i--) ctx.lineTo(i * dx, yk(k + 1, i * dx)); ctx.closePath();
        ctx.fillStyle = T7R.pattern(ctx, SEQ(k)); ctx.fill(); ctx.strokeStyle = 'rgba(40,40,40,.3)'; ctx.lineWidth = 0.7; ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = '#4b3a28'; ctx.lineWidth = 2; ctx.beginPath(); z.forEach((y, i) => (i ? ctx.lineTo(i * dx, y) : ctx.moveTo(i * dx, y))); ctx.stroke();
      ctx.strokeStyle = 'rgba(31,111,139,.6)'; ctx.setLineDash([5, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, base); ctx.lineTo(w, base); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = '11px system-ui'; ctx.textAlign = 'left'; { const tx = 'nivel de base (los ríos no erosionan más abajo)', tw = ctx.measureText(tx).width; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(6, base + 3, tw + 8, 15); ctx.fillStyle = '#1f6f8b'; ctx.fillText(tx, 10, base + 14); }
      // ejes y rótulos
      const zAt = (x) => z[H.clamp(Math.round(x / dx), 0, NS)];
      ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
      for (let j = -1; j < 4; j++) {
        const xa = x0 + j * lam, xs = xa + lam / 2;
        for (const [x, nm] of [[xa, 'anticlinal'], [xs, 'sinclinal']]) { if (x < 45 || x > w - 45) continue; ctx.strokeStyle = 'rgba(176,57,58,.55)'; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, h); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#b0393a'; ctx.fillText('eje ' + nm, x, 14); }
      }
      void t; void st;
    });
    const rro = () => {
      if (!geoR) return; const { lam, x0, w, rock } = geoR, z = hist[rs.i], dx = w / NS, zAt = (x) => z[H.clamp(Math.round(x / dx), 0, NS)];
      const xa = x0 + lam, xs = x0 + lam / 2, dz = zAt(xs) - zAt(xa); // y hacia abajo: dz > 0, el anticlinal está más alto
      const capA = rock(xa, zAt(xa) + 1), capS = rock(xs, zAt(xs) + 1);
      const k0 = (x) => { const k = Math.floor((zAt(x) + 1 - geoR.y0 + geoR.A * Math.cos(2 * Math.PI * (x - x0) / lam)) / geoR.t); return k; };
      let txt;
      if (rs.i === 0) txt = '<b>Relieve conforme («jurásico»).</b> La topografía copia la estructura: cada anticlinal es un <b>monte</b> y cada sinclinal, un <b>val</b> (valle sinclinal).';
      else if (dz > 6 && k0(xa) < 3) txt = '<b>Relieve conforme.</b> La erosión rebaja todo, pero la caliza del techo protege aún las charnelas anticlinales.';
      else if (dz > 6) txt = `<b>Anticlinal desventrado.</b> La erosión ha perforado la caliza de la charnela anticlinal y excava las margas del núcleo: se abre una <b>combe</b> (valle anticlinal) entre dos <b>crestas</b> de caliza. Afloran en el eje: ${T7R.KIND_NAME[capA].toLowerCase()}.`;
      else if (dz < -6) txt = `<b>Relieve invertido.</b> Ahora el anticlinal es un valle y el sinclinal, que conserva su caliza dura (${T7R.KIND_NAME[capS].toLowerCase()} en el eje), queda en alto: es un <b>sinclinal colgado</b>. Ejemplos: Peña Oroel (Huesca) y las sierras de Urbasa y Andía (Navarra).`;
      else txt = '<b>Transición.</b> El anticlinal y el sinclinal están casi a la misma altura: la inversión del relieve está en marcha.';
      rro1.innerHTML = txt;
    };
    requestAnimationFrame(() => { relief.redraw(); rro(); });

    /* ---------- clasificaciones del manual (fig. 7.10 redibujada) ---------- */
    const c3 = H.h('div', { class: 'card' });
    const CRIT = {
      axial: ['Inclinación del plano axial', PRE.map(([k, , dip, ia]) => ({ k, n: TYPES[k][0], eq: TYPES[k][1], d: TYPES[k][2], draw: (ctx, w, h) => sketchFold(ctx, w, h, dip, ia, 0.15) }))],
      apertura: ['Separación de los flancos', [
        { n: 'Laxo', eq: 'Suave o abierto (<i>gentle, open</i>)', d: 'Los flancos forman un ángulo de más de 30°-45°.', draw: (ctx, w, h) => sketchFold(ctx, w, h, 90, 110, 0.1) },
        { n: 'Agudo', eq: 'Cerrado o apretado (<i>close, tight</i>)', d: 'Los flancos forman un ángulo de menos de 30°-45°.', draw: (ctx, w, h) => sketchFold(ctx, w, h, 90, 22, 0.3) },
        { n: 'En cofre', eq: 'Pliegue en caja (<i>box fold</i>)', d: 'Charnela ancha y plana, con flancos casi verticales.', draw: (ctx, w, h) => sketchParam(ctx, w, h, (s) => [s, H.clamp(2.2 * Math.cos(2 * Math.PI * s), -1, 1)]) },
        { n: 'En hongo', eq: 'Pliegue en hongo (<i>mushroom fold</i>)', d: 'Variante del pliegue en cofre: la charnela, ancha, suele hundirse en el centro.', draw: (ctx, w, h) => sketchParam(ctx, w, h, (s) => { const v = H.clamp(2.2 * Math.cos(2 * Math.PI * s), -1, 1), ds = s - Math.round(s); return [s + 0.05 * Math.sin(2 * Math.PI * s) * ((v + 1) / 2) ** 2, v - 0.5 * Math.exp(-((ds / 0.07) ** 2))]; }) },

      ]],
      espesor: ['Variación de espesor', [
        { n: 'Isópaco', eq: 'Paralelo o concéntrico (<i>parallel fold</i>)', d: 'Cada estrato conserva su espesor en todo el pliegue.', draw: (ctx, w, h) => sketchParallel(ctx, w, h) },
        { n: 'Estirado', eq: 'Anisópaco, flanco adelgazado', d: 'El flanco invertido es más delgado que el normal.', draw: (ctx, w, h) => sketchFold(ctx, w, h, 55, 25, 0.2, { thin: 0.5 }) },
        { n: 'Laminado', eq: 'Anisópaco, flanco laminado', d: 'El flanco invertido queda reducido a una lámina.', draw: (ctx, w, h) => sketchFold(ctx, w, h, 55, 25, 0.2, { thin: 0.88 }) },
        { n: 'Pliegue-falla', eq: '<i>Fault-propagation fold</i>, en sentido amplio', d: 'El flanco invertido se ha roto y es una falla.', draw: (ctx, w, h) => sketchFold(ctx, w, h, 55, 25, 0.2, { thin: 0.9, fault: 0 }) },
        { n: 'Cabalgante', eq: 'Cabalgamiento (<i>thrust</i>)', d: 'El bloque superior se ha desplazado sobre el inferior a lo largo de la falla.', draw: (ctx, w, h) => sketchFold(ctx, w, h, 55, 25, 0.2, { thin: 0.9, fault: 1 }) },
      ]],
      longitud: ['Longitud (vista en planta)', [
        { n: 'Pliegue largo', eq: 'Pliegue cilíndrico', d: 'Más de 10 km de longitud.', draw: (ctx, w, h) => sketchPlan(ctx, w, h, 6, true, '10 km') },
        { n: 'Braquipliegue', eq: '<i>Periclinal</i>', d: 'Anchura entre la mitad y la tercera parte de la longitud, que es menor de 10 km.', draw: (ctx, w, h) => sketchPlan(ctx, w, h, 2.5, true, '2 km') },
        { n: 'Domo anticlinal', eq: 'Domo (<i>dome</i>)', d: 'Casi circular (anchura/longitud cerca de 1/1,5); el núcleo, más antiguo.', draw: (ctx, w, h) => sketchPlan(ctx, w, h, 1.5, true, '2 km') },
        { n: 'Cubeta sinclinal', eq: 'Cubeta (<i>basin</i>)', d: 'Casi circular; el núcleo, más moderno. Ejemplo: la cubeta de Miranda-Treviño.', draw: (ctx, w, h) => sketchPlan(ctx, w, h, 1.5, false, '10 km') },
      ]],
      armonia: ['Paralelismo en profundidad', [
        { n: 'Armónico', eq: '<i>Harmonic fold</i>', d: 'Todos los estratos se pliegan con la misma forma: rocas de competencia parecida.', draw: (ctx, w, h) => sketchFold(ctx, w, h, 90, 80, 0.1) },
        { n: 'Disarmónico', eq: '<i>Disharmonic fold</i>', d: 'Una capa blanda (incompetente) se pliega en ondas pequeñas bajo capas rígidas con pliegues amplios.', draw: (ctx, w, h) => sketchDisharm(ctx, w, h) },
        { n: 'Diapiro', eq: 'Diapiro salino (<i>salt diapir</i>)', d: 'La sal o el yeso ascienden, abomban y perforan las capas de encima. Ejemplo: Salinas de Añana (Álava).', draw: (ctx, w, h) => sketchDiapir(ctx, w, h) },
      ]],
    };
    const sketchFold = (ctx, w, h, dip, ia, c, o = {}) => {
      const thf = (180 - ia) / 2 * D2R, m = Math.min(w, h) * 0.92, t = m / 14, lam = Math.min(w * 0.8, ((m - 6 * t) / 2) * gmax(c) / Math.tan(thf)), F = frame(dip, ia, lam, c), O = [w * 0.5, h * 0.5];
      const thick = o.thin ? (u) => { const p = (((u / lam) % 1) + 1) % 1; return p > 0 && p < 0.5 ? 1 - o.thin * Math.sin(2 * Math.PI * p) ** 2 : 1; } : null;
      if (o.fault != null) {
        const fp = toXY(F, O, lam / 4, 0), L = limbs(F)[1]; const ang = Math.atan2(F.n[1] - Math.tan(F.th) * F.a[1], F.n[0] - Math.tan(F.th) * F.a[0]); const fd = [Math.cos(ang), Math.sin(ang)]; void L;
        const side = (sgn) => { ctx.save(); ctx.beginPath(); const p1 = [fp[0] - fd[0] * 2 * w, fp[1] - fd[1] * 2 * w], p2 = [fp[0] + fd[0] * 2 * w, fp[1] + fd[1] * 2 * w]; const nrm = [-fd[1] * sgn, fd[0] * sgn]; ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p2[0] + nrm[0] * 3 * w, p2[1] + nrm[1] * 3 * w); ctx.lineTo(p1[0] + nrm[0] * 3 * w, p1[1] + nrm[1] * 3 * w); ctx.closePath(); ctx.clip(); return nrm; };
        const n1 = side(1); drawLayers(ctx, F, O, t, w, h, { thick, pack: [-3, 3] }); ctx.restore();
        side(-1); const sh = o.fault ? 0.22 * w : 0; const s = Math.sign(fd[0]) || 1; drawLayers(ctx, F, [O[0] - fd[0] * sh * s, O[1] - fd[1] * sh * s], t, w, h, { thick, pack: [-3, 3] }); ctx.restore(); void n1;
        ctx.strokeStyle = '#b0393a'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(fp[0] - fd[0] * 2 * w, fp[1] - fd[1] * 2 * w); ctx.lineTo(fp[0] + fd[0] * 2 * w, fp[1] + fd[1] * 2 * w); ctx.stroke();
      } else drawLayers(ctx, F, O, t, w, h, { thick, pack: [-3, 3] });
      if (o.fault == null) { ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = '#b0393a'; ctx.lineWidth = 1.3; const p = toXY(F, O, 0, -h * 2), q = toXY(F, O, 0, h * 2); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.restore(); }
    };
    const sketchParam = (ctx, w, h, fn) => {
      const lam = w * 0.7, A = h * 0.2, t = h * 0.09, N = 240, x0 = w * 0.5, y0 = h * 0.5;
      const surf = (k) => { const p = []; for (let i = 0; i <= N; i++) { const s = -1.2 + 2.4 * i / N, [u, v] = fn(s); p.push([x0 + u * lam, y0 - v * A + k * t]); } return p; };
      for (let k = -3; k < 3; k++) { const a = surf(k), b = surf(k + 1); ctx.beginPath(); a.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); for (let i = b.length - 1; i >= 0; i--) ctx.lineTo(b[i][0], b[i][1]); ctx.closePath(); ctx.fillStyle = ageCol(-k); ctx.fill(); ctx.strokeStyle = 'rgba(40,30,30,.35)'; ctx.stroke(); }
    };
    const sketchParallel = (ctx, w, h) => {
      /* pliegue paralelo: cada superficie es la paralela (a distancia constante) de la anterior */
      const lam = w * 0.95, A = h * 0.16, t = h * 0.085, x0 = w * 0.5, y0 = h * 0.5, N = 300;
      const base = (x) => [x, y0 - A * Math.cos(2 * Math.PI * (x - x0) / lam)];
      const off = (d) => { const p = []; for (let i = 0; i <= N; i++) { const x = -0.1 * w + 1.2 * w * i / N, sl = A * 2 * Math.PI / lam * Math.sin(2 * Math.PI * (x - x0) / lam), nn = Math.hypot(1, sl); const [bx, by] = base(x); p.push([bx + d * sl / nn, by + d / nn]); } return p; };
      for (let k = -3; k < 3; k++) { const a = off(k * t), b = off((k + 1) * t); ctx.beginPath(); a.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); for (let i = b.length - 1; i >= 0; i--) ctx.lineTo(b[i][0], b[i][1]); ctx.closePath(); ctx.fillStyle = ageCol(-k); ctx.fill(); ctx.strokeStyle = 'rgba(40,30,30,.35)'; ctx.stroke(); }
    };
    const sketchPlan = (ctx, w, h, ratio, dome, scale) => {
      ctx.fillStyle = ageCol(dome ? 8 : -8); ctx.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, ry = Math.min(h * 0.42, w * 0.46 / ratio), rx = Math.min(w * 0.46, ry * ratio);
      for (let k = 6; k >= 1; k--) { const f = k / 6; ctx.beginPath(); ctx.ellipse(cx, cy, rx * f, ry * f, 0, 0, 7); ctx.fillStyle = ageCol(dome ? -9 + k * 2.6 : 9 - k * 2.6); ctx.fill(); ctx.strokeStyle = 'rgba(40,30,30,.4)'; ctx.stroke(); }
      ctx.fillStyle = '#1c2836'; ctx.fillRect(8, h - 12, w * 0.25, 3); ctx.font = '10px system-ui'; ctx.textAlign = 'left'; ctx.fillText(scale, 8, h - 16);
    };
    const sketchDisharm = (ctx, w, h) => {
      for (let k = 0; k < 12; k++) {
        const top = (x) => (k < 5 ? h * 0.08 + k * h * 0.07 - h * 0.12 * Math.cos(2 * Math.PI * x / (w * 0.9)) : k < 8 ? h * 0.43 + (k - 5) * h * 0.06 + h * 0.03 * Math.sin(2 * Math.PI * x / (w * 0.12) + k) - h * 0.06 * Math.cos(2 * Math.PI * x / (w * 0.9)) : h * 0.62 + (k - 8) * h * 0.1);
        const bot = (x) => (k === 11 ? h : k === 4 ? h * 0.43 - h * 0.06 * Math.cos(2 * Math.PI * x / (w * 0.9)) + h * 0.03 * Math.sin(2 * Math.PI * x / (w * 0.12) + 5) : k === 7 ? h * 0.62 : NaN);
        ctx.beginPath(); for (let x = 0; x <= w; x += 2) ctx.lineTo(x, top(x));
        const nb = Number.isNaN(bot(0)) ? null : bot; for (let x = w; x >= 0; x -= 2) ctx.lineTo(x, nb ? nb(x) : (() => { const k2 = k + 1; return k2 < 5 ? h * 0.08 + k2 * h * 0.07 - h * 0.12 * Math.cos(2 * Math.PI * x / (w * 0.9)) : k2 < 8 ? h * 0.43 + (k2 - 5) * h * 0.06 + h * 0.03 * Math.sin(2 * Math.PI * x / (w * 0.12) + k2) - h * 0.06 * Math.cos(2 * Math.PI * x / (w * 0.9)) : h * 0.62 + (k2 - 8) * h * 0.1; })());
        ctx.closePath(); ctx.fillStyle = k >= 5 && k < 8 ? T7R.pattern(ctx, 'lutita') : ageCol(5 - k * 1.3); ctx.fill(); ctx.strokeStyle = 'rgba(40,30,30,.35)'; ctx.stroke();
      }
    };
    const sketchDiapir = (ctx, w, h) => {
      const cx = w / 2, sw = (y) => { const q = (y - h * 0.15) / (h * 0.65); return y < h * 0.15 ? 0 : w * (0.06 + 0.13 * Math.exp(-(((q - 0.12) / 0.14) ** 2))) * (y < h * 0.2 ? Math.sqrt((y - h * 0.15) / (h * 0.05)) : 1); };
      for (let k = 0; k < 9; k++) {
        const yb = h * (0.12 + k * 0.09); const dome = (x) => yb - h * 0.16 * Math.exp(-(((x - cx) / (w * 0.22)) ** 2)) * (1 - k * 0.04);
        ctx.beginPath(); for (let x = 0; x <= w; x += 2) ctx.lineTo(x, dome(x)); for (let x = w; x >= 0; x -= 2) ctx.lineTo(x, dome(x) + h * 0.09); ctx.closePath(); ctx.fillStyle = ageCol(6 - k * 1.6); ctx.fill(); ctx.strokeStyle = 'rgba(40,30,30,.35)'; ctx.stroke();
      }
      ctx.fillStyle = T7R.pattern(ctx, 'sal'); ctx.fillRect(0, h * 0.86, w, h * 0.14);
      ctx.beginPath(); for (let y = h * 0.15; y <= h * 0.87; y += 2) ctx.lineTo(cx + sw(y), y); for (let y = h * 0.87; y >= h * 0.15; y -= 2) ctx.lineTo(cx - sw(y), y); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#7a4b2a'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillStyle = '#1c2836'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center'; ctx.fillText('sal', cx, h * 0.55);
    };
    const gal = H.h('div', { class: 'galeria' });
    const gseg = H.seg(Object.entries(CRIT).map(([k, v]) => [k, v[0]]), 'axial', (v) => buildGal(v));
    const buildGal = (key) => {
      gal.innerHTML = '';
      for (const it of CRIT[key][1]) {
        const cvs = H.h('canvas'); const box = H.h('div', { class: 'gcell' }, H.h('div', { class: 'viz framed' }, cvs), H.h('div', { class: 'gcap', html: `<b>${it.n}</b> · ${it.eq}<br><span class="small">${it.d}</span>` }));
        gal.append(box);
        H.autoCanvas(cvs, (w) => w * 0.62, (ctx, w, h) => { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); ctx.fillStyle = '#f3f8fb'; ctx.fillRect(0, 0, w, h); it.draw(ctx, w, h); ctx.restore(); });
      }
    };
    c3.append(H.h('h3', {}, 'Las clasificaciones del manual'), H.h('p', { class: 'sub' }, 'Los cinco criterios del manual (fig. 7.10, según R. Coque), dibujados de nuevo, con el nombre del manual y su equivalente en la terminología internacional. Elige un criterio.'),
      gseg, H.h('style', {}, '.galeria{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px;margin-top:10px}.gcap{font-size:.88rem;margin-top:6px;line-height:1.35}'), gal);
    el.append(c3);
    buildGal('axial');

    el.append(H.selfCheck([
      { q: 'En el núcleo de un anticlinal afloran…', opts: ['Las rocas más antiguas de la serie plegada', 'Las rocas más modernas de la serie plegada', 'Siempre rocas de origen volcánico', 'Rocas de cualquier edad, sin orden fijo'], a: 0, ex: ' En el sinclinal es al revés: su núcleo tiene las rocas más modernas.' },
      { q: 'Un pliegue con los dos flancos buzando hacia el mismo lado y el plano axial a 60° es, según el manual…', opts: ['Tumbado', 'Recto', 'Inclinado', 'Acostado'], a: 0, ex: ' Con menos de 45° sería volcado, y con el plano axial casi horizontal, acostado.' },
      { q: '¿Qué es un sinclinal colgado?', opts: ['Un sinclinal que queda en alto al erosionarse los anticlinales vecinos', 'Un sinclinal cuyo flanco invertido se ha roto y se ha desplazado', 'Un sinclinal formado en lo alto de un acantilado, sobre el mar', 'Un sinclinal cuyo plano axial y cuyo eje son verticales'], a: 0, ex: ' Es un caso de relieve invertido: la capa dura del sinclinal protege su núcleo mientras se erosionan los núcleos blandos de los anticlinales.' },
      { q: 'Un pliegue casi circular en planta, con las rocas más antiguas en el centro, es…', opts: ['Un domo anticlinal', 'Una cubeta sinclinal', 'Un braquipliegue sinclinal', 'Un pliegue largo'], a: 0, ex: ' Si el centro tuviera las rocas más modernas, sería una cubeta sinclinal.' },
      { q: '¿Por qué asciende un diapiro de sal?', opts: ['Porque la sal es menos densa y más plástica que las rocas de encima', 'Porque la sal se funde con el calor interno de la Tierra', 'Porque el agua subterránea la arrastra hacia la superficie', 'Porque la compresión de las placas la empuja siempre hacia arriba'], a: 0, ex: ' La sal (unos 2,2 g/cm³) fluye como un material plástico y asciende entre rocas más densas, como un globo en el agua.' },
    ]));
  },
});
