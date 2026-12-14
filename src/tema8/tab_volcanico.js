/* ===================== RELIEVE VOLCÁNICO ===================== */
H.tab({
  id: 'volcanico', nav: 'Volcánico', title: 'Los relieves volcánicos',
  init(el) {
    el.append(H.intro('Volcanes · 3.4', 'Los relieves en estructuras volcánicas',
      'El volcanismo construye relieve muy deprisa: edificios, coladas y calderas. Su forma depende sobre todo de la <b>viscosidad</b> del magma (su contenido en sílice y su temperatura) y de los <b>gases</b> que lleva. Después, la erosión diferencial desmonta los materiales blandos y deja en resalte los duros: necks, diques y coladas colgadas.',
      'Manual: apartado 3.4<br>Figs. 8.27 a 8.33<br>Ilustraciones propias'));
    el.append(H.fix('los relieves volcánicos', [
      '<b>Hawaiano, estromboliano, vulcaniano y peleano son estilos de erupción</b>, no tipos de edificio, y un mismo volcán pasa por varios. El manual asocia el estromboliano al estratovolcán y el vulcaniano al cono de cenizas; es más bien al revés: las explosiones estrombolianas suelen levantar <b>conos de escorias</b> (Tajogaite, Croscat), aunque el propio Estrómboli es un estratovolcán, y las vulcanianas son propias de <b>estratovolcanes</b> de magma viscoso (Sakurajima). Falta además el estilo <b>pliniano</b>, el más explosivo (Vesubio en el año 79, Pinatubo en 1991).',
      'Los <b>domos de lava</b> no salen de erupciones tranquilas de lava fluida: son de lava muy viscosa (andesitas, dacitas y riolitas) y suelen acompañarse de nubes ardientes. Las lavas fluidas forman <b>volcanes en escudo</b>.',
      'Sobre las <b>calderas</b>, el manual dice que no se sabe cómo se forman. Hoy está bien establecido que la mayoría se forma por <b>hundimiento</b> del techo de la cámara magmática al vaciarse; se observó, por ejemplo, en el Pinatubo (1991) y en el Kīlauea (2018).',
      'Que las riolitas sean «mucho más duras que los basaltos» no se cumple en general: buena parte del volcanismo riolítico produce tobas e ignimbritas, fáciles de erosionar. Las coladas basálticas, compactas, son las que suelen quedar en resalte como mesas.',
      'La corteza oceánica, de origen magmático (basaltos y gabros), forma más del 80 % de los fondos marinos y cerca del 60 % de la superficie de la Tierra; el manual da un 70 % «de los fondos marinos».',
    ]));
    el.append(H.html(`<p class="small">La distribución de los volcanes y su relación con las placas está en el tema 7: ${T8.link7('bordes', 'Tema 7a · Bordes de placa', 'a')}.</p>`));

    /* ---------- 1. constructor de volcanes ---------- */
    const S = { si: 50, g: 30 };
    const classify = () => {
      const v = (S.si - 45) / 30, g = S.g / 100;
      const roca = S.si < 52 ? 'Basalto' : S.si < 63 ? 'Andesita' : S.si < 69 ? 'Dacita' : 'Riolita';
      let k;
      if (g > 0.72 && v > 0.5) k = 'pli'; else if (v < 0.28 && g < 0.45) k = 'haw'; else if (v < 0.5) k = 'est'; else if (g < 0.3) k = 'pel'; else k = 'vul';
      return { k, roca, v, g };
    };
    const TY = {
      haw: { n: 'Hawaiano', ed: 'Volcán en escudo', iev: '0–1', sl: 6, h: 0.28, txt: 'Lava basáltica muy fluida que sale tranquila, en fuentes y ríos de lava, por cráteres y fisuras. Las coladas se apilan en un edificio enorme y de pendientes suaves.', ej: 'Mauna Loa y Kīlauea (Hawái), Islandia y los grandes edificios en escudo de La Palma y El Hierro (aunque sus erupciones recientes han sido estrombolianas).' },
      est: { n: 'Estromboliano', ed: 'Cono de escorias', iev: '1–2', sl: 31, h: 0.42, txt: 'Explosiones rítmicas que lanzan bombas, lapilli y escorias a decenas o cientos de metros. Los piroclastos caen cerca de la boca y forman un cono de laderas en ángulo de reposo (unos 30°), con coladas que salen por la base.', ej: 'Stromboli (Italia), Tajogaite (La Palma, 2021), Croscat (Garrotxa), Etna.' },
      vul: { n: 'Vulcaniano', ed: 'Estratovolcán', iev: '2–4', sl: 28, h: 0.75, txt: 'Explosiones violentas y cortas: el magma viscoso tapona la chimenea, la presión de los gases crece y la revienta. Lanzan bloques y nubes de ceniza de varios kilómetros. Alternan capas de piroclastos y coladas: un cono compuesto.', ej: 'Vulcano (islas Eolias), Sakurajima (Japón), Colima (México).' },
      pel: { n: 'Peleano', ed: 'Domo de lava', iev: '1–4', sl: 38, h: 0.32, txt: 'Lava tan viscosa que apenas fluye: se acumula sobre la boca en un domo o una aguja. Cuando el domo se desploma o explota lateralmente, se producen nubes ardientes (coladas piroclásticas) que bajan a más de 100 km/h.', ej: 'Montagne Pelée (Martinica, 1902), Soufrière Hills (Montserrat), Unzen (Japón).' },
      pli: { n: 'Pliniano', ed: 'Estratovolcán y caldera', iev: '4–6 o más', sl: 28, h: 0.7, txt: 'La erupción más explosiva: una columna de gases y piroclastos de 20 a 45 km de altura que se mantiene horas o días. Al vaciarse la cámara magmática, el techo se hunde y forma una caldera.', ej: 'Vesubio (año 79), Pinatubo (Filipinas, 1991), Tambora (1815).' },
    };
    const sSi = H.slider('Sílice del magma (viscosidad)', 45, 75, 1, S.si, (v) => v + ' %', (v) => { S.si = v; upd(); });
    const sG = H.slider('Gases disueltos', 0, 100, 1, S.g, (v) => (v < 30 ? 'pocos' : v < 70 ? 'moderados' : 'muchos') + ` (${v})`, (v) => { S.g = v; upd(); });
    const ro = H.h('div', { class: 'readouts' }); const rE = H.ro('Estilo de erupción', 'hl wide'), rR = H.ro('Roca'), rB = H.ro('Edificio'), rI = H.ro('Índice de explosividad (IEV)');
    ro.append(rE, rR, rB, rI);
    const dsc = H.h('p', { class: 'small', 'aria-live': 'polite' });
    const cvD = H.h('canvas', { role: 'img', 'aria-label': 'Diagrama de viscosidad y gases' }), cvE = H.h('canvas', { role: 'img', 'aria-label': 'Perfil del edificio volcánico' });
    const REG = [['haw', 0.13, 0.2], ['est', 0.33, 0.55], ['vul', 0.75, 0.5], ['pel', 0.8, 0.14], ['pli', 0.78, 0.87]];
    const COL = { haw: '#b4531d', est: '#a33b3b', vul: '#6b4f8f', pel: '#3d6b8f', pli: '#2f5d43' };
    const diag = H.autoCanvas(cvD, (w) => Math.min(300, w * 0.85), (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h); const m = 34, X = (v) => m + v * (w - m - 8), Y = (g) => h - 26 - g * (h - 36);
      const R = 46; const img = ctx.createImageData(R, R);
      const save = [S.si, S.g];
      for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) { S.si = 45 + (i + 0.5) / R * 30; S.g = (1 - (j + 0.5) / R) * 100; const k = classify().k; const hx = COL[k]; const r = parseInt(hx.slice(1, 3), 16), gg = parseInt(hx.slice(3, 5), 16), b = parseInt(hx.slice(5, 7), 16); const q = (j * R + i) * 4; img.data[q] = r + (255 - r) * 0.78; img.data[q + 1] = gg + (255 - gg) * 0.78; img.data[q + 2] = b + (255 - b) * 0.78; img.data[q + 3] = 255; }
      [S.si, S.g] = save;
      const off = document.createElement('canvas'); off.width = R; off.height = R; off.getContext('2d').putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = false; ctx.drawImage(off, X(0), Y(1), X(1) - X(0), Y(0) - Y(1));
      ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 1; ctx.strokeRect(X(0), Y(1), X(1) - X(0), Y(0) - Y(1));
      for (const [k, a, b] of REG) { ctx.font = 'bold 10.5px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = COL[k]; ctx.fillText(TY[k].n, X(a), Y(b)); }
      ctx.fillStyle = '#1c2836'; ctx.font = '10px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Sílice (viscosidad) →', X(0.5), h - 6);
      ctx.save(); ctx.translate(11, Y(0.5)); ctx.rotate(-Math.PI / 2); ctx.fillText('Gases →', 0, 0); ctx.restore();
      const c = classify(); const px = X(c.v), py = Y(c.g);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px, py, 7, 0, 7); ctx.stroke(); ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, 7, 0, 7); ctx.moveTo(px - 11, py); ctx.lineTo(px + 11, py); ctx.moveTo(px, py - 11); ctx.lineTo(px, py + 11); ctx.stroke();
    });
    const edi = H.autoCanvas(cvE, (w) => Math.min(300, Math.max(200, w * 0.5)), (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h); const c = classify(), t = TY[c.k], gy = h - 22;
      const sky = ctx.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, '#eef3f7'); sky.addColorStop(1, '#fbfaf6'); ctx.fillStyle = sky; ctx.fillRect(0, 0, w, gy);
      ctx.fillStyle = T8.css(T8.LITH.zocalo.c, 0.5); ctx.fillRect(0, gy, w, h - gy);
      /* edificio con su pendiente real (sin exagerar) */
      const H0 = (h - 40) * (c.k === 'haw' ? 0.22 : t.h * 0.75), half = Math.min(w * 0.46, H0 / Math.tan(t.sl * Math.PI / 180)), cx = w / 2;
      const crater = c.k === 'pel' ? 0 : c.k === 'pli' ? half * 0.35 : half * 0.1;
      ctx.beginPath(); ctx.moveTo(cx - half, gy);
      if (c.k === 'pel') { for (let a = 0; a <= 40; a++) { const u = a / 40 * 2 - 1; ctx.lineTo(cx + u * half, gy - H0 * Math.sqrt(Math.max(0, 1 - u * u))); } }
      else if (c.k === 'haw') { for (let a = 0; a <= 40; a++) { const u = a / 40 * 2 - 1; ctx.lineTo(cx + u * half, gy - H0 * (1 - Math.abs(u) ** 1.6)); } }
      else { ctx.lineTo(cx - crater, gy - H0); ctx.lineTo(cx - crater * 0.6, gy - H0 + (c.k === 'pli' ? H0 * 0.25 : 8)); ctx.lineTo(cx + crater * 0.6, gy - H0 + (c.k === 'pli' ? H0 * 0.25 : 8)); ctx.lineTo(cx + crater, gy - H0); }
      ctx.lineTo(cx + half, gy); ctx.closePath();
      const lith = c.k === 'haw' ? 'basalto' : c.k === 'est' ? 'ceniza' : c.k === 'pel' ? 'zocalo' : 'ceniza';
      ctx.fillStyle = T7R.pattern(ctx, T8.LITH[lith].p); ctx.fill(); ctx.fillStyle = c.k === 'pel' ? 'rgba(150,140,150,.75)' : T8.css(T8.LITH[lith].c, 0.6); ctx.fill(); ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 1.3; ctx.stroke();
      if (c.k === 'vul' || c.k === 'pli') { ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(60,55,60,.8)'; ctx.lineWidth = 2.2; for (let q = 1; q < 5; q++) { const yy = gy - q * H0 / 5; ctx.beginPath(); ctx.moveTo(cx - half, yy + (H0 / 5) * 0.4); ctx.lineTo(cx, yy - H0 * 0.18); ctx.lineTo(cx + half, yy + (H0 / 5) * 0.4); ctx.stroke(); } ctx.restore(); }
      /* chimenea */
      ctx.fillStyle = '#c0392b'; ctx.fillRect(cx - 3, gy - (c.k === 'pel' ? 0 : H0 - 8), 6, h - gy + (c.k === 'pel' ? 0 : H0 - 8));
      /* la erupción */
      const top = gy - H0;
      if (c.k === 'haw') { ctx.fillStyle = '#e67e22'; ctx.beginPath(); ctx.moveTo(cx - 4, top + 2); ctx.quadraticCurveTo(cx, top - 50, cx + 4, top + 2); ctx.fill(); ctx.strokeStyle = '#d35400'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx + 6, top + 4); ctx.quadraticCurveTo(cx + half * 0.5, top + H0 * 0.4, cx + half * 0.95, gy - 2); ctx.stroke(); }
      if (c.k === 'est') { ctx.fillStyle = '#7a2f10'; for (let q = 0; q < 16; q++) { const a = -Math.PI / 2 + (q / 15 - 0.5) * 1.6, r = 25 + (q * 37) % 50; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, top + Math.sin(a) * r, 2.4, 0, 7); ctx.fill(); } }
      if (c.k === 'vul' || c.k === 'pli') { const ch = c.k === 'pli' ? top - 6 : top - 10, hh = c.k === 'pli' ? ch - 4 : ch * 0.55; ctx.fillStyle = 'rgba(90,86,90,.75)'; ctx.beginPath(); ctx.moveTo(cx - 8, top); ctx.lineTo(cx - 18, top - hh * 0.7); ctx.quadraticCurveTo(cx - (c.k === 'pli' ? 90 : 40), top - hh, cx, top - hh - 4); ctx.quadraticCurveTo(cx + (c.k === 'pli' ? 110 : 45), top - hh, cx + 18, top - hh * 0.7); ctx.lineTo(cx + 8, top); ctx.fill(); T8.tag(ctx, cx + (c.k === 'pli' ? 120 : 60), top - hh, c.k === 'pli' ? 'Columna eruptiva de 20 a 45 km' : 'Nube de ceniza', { size: 10, align: 'left' }); }
      if (c.k === 'pel') { ctx.fillStyle = 'rgba(110,100,105,.7)'; ctx.beginPath(); ctx.moveTo(cx + half * 0.4, top + H0 * 0.35); ctx.quadraticCurveTo(cx + half * 1.1, gy - 30, cx + half * 1.5, gy - 4); ctx.lineTo(cx + half * 0.8, gy); ctx.closePath(); ctx.fill(); T8.tag(ctx, cx + half * 1.15, gy - 48, 'Nube ardiente', { size: 10 }); }
      T8.tag(ctx, cx - half, gy - H0 - 6, `${t.ed} · laderas de unos ${t.sl}°`, { size: 10.5, align: 'right', bold: true });
      ctx.fillStyle = '#1c2836'; ctx.font = '10px system-ui'; ctx.textAlign = 'left'; ctx.fillText('Perfil sin exageración vertical', 6, h - 6);
    });
    const upd = () => {
      const c = classify(), t = TY[c.k];
      rE.v.textContent = t.n; rR.v.textContent = c.roca; rB.v.textContent = t.ed; rI.v.textContent = t.iev;
      dsc.innerHTML = `${t.txt} <b>Ejemplos:</b> ${t.ej}`;
      const lab = `Magma con ${S.si} % de sílice (${c.roca.toLowerCase()}) y gases ${S.g < 30 ? 'escasos' : S.g < 70 ? 'moderados' : 'abundantes'}: estilo ${t.n.toLowerCase()}`;
      cvD.setAttribute('aria-label', `Diagrama de viscosidad y gases con las zonas de cada estilo de erupción. ${lab}.`);
      cvE.setAttribute('aria-label', `Perfil del edificio: ${t.ed.toLowerCase()}, con laderas de unos ${t.sl} grados. ${t.txt}`);
      diag.redraw(); edi.redraw();
    };
    el.append(H.h('div', { class: 'card' }, H.h('h3', {}, 'Construye un volcán (figs. 8.28 a 8.31)'),
      H.h('p', { class: 'sub' }, 'Cuanta más sílice tiene el magma, más viscoso es y más difícil lo tienen los gases para escapar. Mueve los dos controles y mira qué estilo de erupción y qué edificio resultan.'),
      H.h('div', { class: 'grid2 even' }, sSi, sG),
      H.h('style', {}, '.volgrid{display:grid;gap:12px;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);margin-top:6px}@media (max-width:700px){.volgrid{grid-template-columns:1fr}}'), H.h('div', { class: 'volgrid' }, H.h('div', { class: 'viz framed' }, cvD), H.h('div', { class: 'viz framed' }, cvE)),
      dsc, ro,
      H.h('p', { class: 'hint' }, 'Esquema orientativo: en la naturaleza los límites no son netos y un mismo volcán cambia de estilo a lo largo de una erupción. El IEV va de 0 a 8 y mide sobre todo el volumen de piroclastos; a partir de 2, cada punto lo multiplica por diez.')));
    setTimeout(upd, 20);

    /* ---------- 2. partes de un volcán ---------- */
    const PARTS = [
      ['camara', 'Cámara magmática', 'Depósito de magma bajo el volcán, a varios kilómetros de profundidad.'],
      ['chimenea', 'Chimenea', 'Conducto por el que sube el magma hasta el cráter.'],
      ['crater', 'Cráter', 'Boca, en forma de embudo, por la que sale el material. Es pequeño comparado con una caldera.'],
      ['caldera', 'Caldera', 'Gran depresión de kilómetros de diámetro, rodeada por un escarpe, que se forma por hundimiento al vaciarse la cámara magmática (Crater Lake, en EE. UU.; en Las Cañadas del Teide se discute si intervinieron también grandes deslizamientos). En el corte, la línea de trazos marca la parte de la cima que se hundiría.'],
      ['adventicio', 'Cono adventicio', 'Cono secundario en la ladera, alimentado por una rama de la chimenea.'],
      ['colada', 'Colada', 'Lava que sale del cráter o de una fisura y corre ladera abajo.'],
      ['dique', 'Dique', 'Fisura rellena de magma que corta las capas. Si la erosión lo exhuma, forma una muralla.'],
      ['sill', 'Sill o manto', 'Lámina de magma que se intercala entre las capas, paralela a ellas.'],
      ['lacolito', 'Lacolito', 'Intrusión que abomba las capas de encima en forma de cúpula.'],
      ['estratos', 'Estratos de piroclastos y lava', 'En un estratovolcán alternan cenizas y lapilli con coladas. Los barrancos radiales recortan las laderas en planèzes.'],
    ];
    const svg = `<svg viewBox="0 0 640 300" role="img" aria-labelledby="pv-t" style="width:100%;height:auto;display:block"><title id="pv-t">Corte de un estratovolcán con sus partes</title>
      <rect x="0" y="0" width="640" height="300" fill="#fbfaf6"/>
      <rect x="0" y="200" width="640" height="100" fill="#d9d3c3"/><g stroke="#b9b09a" stroke-width="1"><line x1="0" y1="220" x2="640" y2="220"/><line x1="0" y1="245" x2="640" y2="245"/><line x1="0" y1="270" x2="640" y2="270"/></g>
      <path data-p="estratos" d="M140 200 L300 62 L318 70 L336 62 L500 200 Z" fill="#c9a8a0" stroke="#1c2836" stroke-width="1.2"/>
      <g stroke="#6e6a6a" stroke-width="3" fill="none" data-p="estratos"><path d="M170 190 L300 90 M470 190 L336 90"/><path d="M200 175 L304 100 M440 175 L332 100"/><path d="M230 160 L306 112 M410 160 L330 112"/></g>
      <path data-p="crater" d="M296 64 L308 78 L328 78 L340 64" fill="none" stroke="#1c2836" stroke-width="2"/>
      <path data-p="caldera" d="M276 83 L290 120 L346 120 L360 83" fill="rgba(122,47,16,.12)" stroke="#7a2f10" stroke-width="1.5" stroke-dasharray="4 3"/>
      <rect data-p="chimenea" x="313" y="78" width="10" height="187" fill="#c0392b"/>
      <ellipse data-p="camara" cx="318" cy="278" rx="80" ry="18" fill="#e67e22" stroke="#7a2f10"/>
      <path data-p="adventicio" d="M405 140 L420 120 L435 140 Z" fill="#a33b3b" stroke="#1c2836"/><path data-p="adventicio" d="M322 210 L420 128" stroke="#c0392b" stroke-width="4"/>
      <path data-p="colada" d="M438 142 C470 170, 500 192, 560 198 L560 202 C500 200, 466 178, 434 146 Z" fill="#5b5458" stroke="#1c2836"/>
      <path data-p="dique" d="M200 300 L214 200 L222 200 L208 300 Z" fill="#8e44ad" opacity=".85"/>
      <path data-p="sill" d="M323 232 L560 232 L560 238 L323 238 Z" fill="#8e44ad" opacity=".85"/>
      <path data-p="lacolito" d="M60 245 C70 215, 110 215, 120 245 Z" fill="#8e44ad" opacity=".85"/><path d="M40 200 C70 185, 110 185, 140 200" fill="none" stroke="#1c2836" stroke-width="1"/>
    </svg>`;
    const pv = H.html(`<div class="card"><h3>Partes de un volcán</h3><p class="sub">Pulsa un nombre para resaltarlo en el corte.</p><div class="pv-svg viz framed" style="max-width:760px;margin:0 auto">${svg}</div><div class="seg pv-btns" role="group" aria-label="Partes del volcán" style="flex-wrap:wrap"></div><p class="small pv-d" aria-live="polite">Elige una parte.</p></div>`);
    const btns = pv.querySelector('.pv-btns'), pd = pv.querySelector('.pv-d');
    const selPart = (id) => {
      pv.querySelectorAll('[data-p]').forEach((n) => { const on = n.dataset.p === id; if (n.dataset.s0 == null) { n.dataset.s0 = n.getAttribute('stroke') || ''; n.dataset.w0 = n.getAttribute('stroke-width') || ''; } n.style.opacity = id && !on ? '0.25' : ''; if (on && n.tagName !== 'g') { n.setAttribute('stroke', '#111'); n.setAttribute('stroke-width', Math.max(2.5, +n.dataset.w0 || 0)); } else { n.dataset.s0 ? n.setAttribute('stroke', n.dataset.s0) : n.removeAttribute('stroke'); n.dataset.w0 ? n.setAttribute('stroke-width', n.dataset.w0) : n.removeAttribute('stroke-width'); } });
      btns.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id));
      const p = PARTS.find((q) => q[0] === id); pd.innerHTML = p ? `<b>${p[1]}.</b> ${p[2]}` : 'Elige una parte.';
      pv.querySelector('svg title').textContent = p ? `Corte de un estratovolcán; resaltada: ${p[1].toLowerCase()}` : 'Corte de un estratovolcán con sus partes';
    };
    for (const [id, n] of PARTS) btns.append(H.h('button', { type: 'button', 'aria-pressed': 'false', 'data-id': id, onclick: () => selPart(id) }, n));
    el.append(pv);

    /* ---------- 3. coladas ---------- */
    el.append(H.html(`<div class="card"><h3>Las coladas (fig. 8.32)</h3><div style="overflow-x:auto"><table class="t"><thead><tr><th style="width:24%">Forma</th><th>Cómo se forma</th></tr></thead><tbody>
      <tr><td><b>Colada cordada</b> (<i>pahoehoe</i>)</td><td>Lava fluida y caliente: la piel se enfría mientras el interior sigue corriendo y se arruga en cuerdas, estiradas en el sentido del movimiento.</td></tr>
      <tr><td><b>Colada escoriácea</b> (<i>aa</i>, malpaís)</td><td>Lava más fría o más lenta: la costra se rompe en fragmentos escoriáceos, ásperos y espinosos. En Canarias se llama malpaís; en Auvernia, <i>cheire</i>.</td></tr>
      <tr><td><b>Colada en bloques</b></td><td>Lava más viscosa (andesitas, dacitas): se rompe en grandes bloques de caras lisas, con pináculos y agujas.</td></tr>
      <tr><td><b>Lavas almohadilladas</b></td><td>Lava que sale bajo el agua y se enfría en forma de almohadas. Forman buena parte de la capa superior de la corteza oceánica.</td></tr>
      <tr><td><b>Disyunción columnar</b></td><td>Al enfriarse, la colada se contrae y se rompe en prismas, normalmente hexagonales y perpendiculares a la superficie de enfriamiento: «tubos de órgano» (Los Órganos, La Gomera; Punta Baja, Cabo de Gata).</td></tr>
      <tr><td><b>Trapps</b></td><td>Apilamiento de coladas fluidas sobre áreas enormes: mesetas escalonadas como el Decán (India).</td></tr>
      <tr><td><b>Tubo volcánico</b></td><td>Galería que deja una colada cuyo interior sigue fluyendo bajo la costra ya sólida (Cueva de los Verdes, Lanzarote).</td></tr>
      </tbody></table></div><p class="small">Las lavas viscosas forman coladas cortas, gruesas y de frente abombado; las fluidas corren kilómetros y se encajan en los valles.</p></div>`));

    /* ---------- 4. formas de excavación: evolución (fig. 8.33) ---------- */
    const NC = 240, DX = 0.5;
    const geo = (x, z) => {
      if (x >= 39 && x <= 42 && z <= 84) return 'basalto'; // chimenea (neck)
      if (x >= 66 && x <= 68 && z <= 40) return 'basalto'; // dique
      if (x >= 72 && x <= 96 && z > 40 && z <= 46) return 'basalto'; // colada sobre margas
      if (x >= 102 && x <= 120 && z > 40 && z <= 46) return 'basalto'; // colada sobre el zócalo
      const cone = 40 + Math.max(0, 44 - Math.abs(x - 40.5) * 1.6);
      if (z > 40 && z <= cone) return 'ceniza';
      if (z <= 40) return x < 99 ? 'marga' : 'zocalo';
      return null;
    };
    const top0 = (i) => { const x = (i + 0.5) * DX; let z = 100; while (z > 0 && !geo(x, z)) z -= 0.25; return z; };
    const Z0 = Float32Array.from({ length: NC }, (_, i) => top0(i));
    const evo = (f) => {
      const zs = Float32Array.from(Z0), steps = Math.round(f * 120);
      const sc = (l) => (T8.LITH[l].hard ? 5 : 0.6);
      for (let s = 0; s < steps; s++) {
        for (let i = 0; i < NC; i++) { const x = (i + 0.5) * DX, l = geo(x, zs[i] - 0.05) || 'marga'; zs[i] = Math.max(8, zs[i] - (T8.LITH[l].hard ? 0.012 : 0.5)); }
        for (let pass = 0; pass < 3; pass++) for (const dir of [1, -1]) for (let q = 0; q < NC; q++) { const i = dir > 0 ? q : NC - 1 - q; for (const nb of [i - 1, i + 1]) { if (nb < 0 || nb >= NC) continue; const l = geo((i + 0.5) * DX, zs[i] - 0.05) || 'marga', lim = zs[nb] + sc(l) * DX; if (zs[i] > lim) zs[i] = T8.LITH[l].hard ? Math.max(lim, zs[i] - 0.012) : lim; } }
      }
      return zs;
    };
    const S4 = { f: 0 };
    const cv4 = H.h('canvas', { role: 'img', 'aria-label': 'Corte de la evolución de un relieve volcánico' });
    const t4 = H.h('p', { class: 'small', 'aria-live': 'polite' });
    const s4 = H.slider('Erosión', 0, 1, 0.01, 0, (v) => H.f(v * 100) + ' %', (v) => { S4.f = v; ev.redraw(); });
    const ev = H.autoCanvas(cv4, (w) => Math.min(330, Math.max(210, w * 0.4)), (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h); const zs = evo(S4.f); const X = (i) => 6 + i / NC * (w - 12), Y = (z) => h - 8 - z / 92 * (h - 22), cw = (w - 12) / NC + 0.6;
      for (let i = 0; i < NC; i++) { const x = (i + 0.5) * DX; let z0 = 0, l0 = geo(x, 0.1); for (let z = 0.5; z <= zs[i] + 0.5; z += 0.5) { const zz = Math.min(z, zs[i]), l = z > zs[i] ? null : geo(x, z - 0.25); if (l !== l0) { ctx.fillStyle = T7R.pattern(ctx, T8.LITH[l0].p); ctx.fillRect(X(i), Y(zz), cw, Y(z0) - Y(zz)); ctx.fillStyle = T8.css(T8.LITH[l0].c, 0.6); ctx.fillRect(X(i), Y(zz), cw, Y(z0) - Y(zz)); z0 = zz; l0 = l; } } }
      ctx.strokeStyle = '#1c2836'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < NC; i++) (i ? ctx.lineTo(X(i + 0.5), Y(zs[i])) : ctx.moveTo(X(0), Y(zs[0]))); ctx.stroke();
      ctx.strokeStyle = 'rgba(28,40,54,.35)'; ctx.setLineDash([4, 4]); ctx.beginPath(); for (let i = 0; i < NC; i++) (i ? ctx.lineTo(X(i + 0.5), Y(Z0[i])) : ctx.moveTo(X(0), Y(Z0[0]))); ctx.stroke(); ctx.setLineDash([]);
      const at = (x) => zs[Math.round(x / DX)], ix = (x) => X(x / DX);
      const late = S4.f > 0.45;
      T8.tag(ctx, ix(40.5), Y(at(40.5)) - 28, late ? 'Neck (pitón)' : 'Cono de cenizas', { line: [ix(40.5), Y(at(40.5))], bold: true, size: 10.5 });
      if (at(67) > at(62) + 3) T8.tag(ctx, ix(67), Y(at(67)) - 24, 'Dique', { line: [ix(67), Y(at(67))], size: 10.5 });
      T8.tag(ctx, ix(84), Y(at(84)) - 30, late ? 'Mesa de lava (relieve invertido)' : 'Colada sobre margas', { line: [ix(84), Y(at(84))], size: 10.5, bold: late });
      T8.tag(ctx, ix(112), Y(at(112)) - 22, 'Colada sobre el zócalo', { line: [ix(112), Y(at(112))], size: 10.5, align: 'right' });
      ctx.fillStyle = '#1c2836'; ctx.font = '10px system-ui'; ctx.textAlign = 'left'; ctx.fillText('- - relieve inicial', 10, 14);
      const txt = S4.f < 0.05 ? 'Fase A: un cono de cenizas y escorias con su chimenea llena de lava solidificada, un dique en las margas y dos coladas, una sobre margas blandas y otra sobre el zócalo duro.'
        : !late ? 'La erosión desmantela las cenizas del cono y rebaja las margas. Las rocas volcánicas compactas resisten.'
          : 'Fase B: la chimenea queda como un neck o pitón y el dique como una muralla. La colada que reposaba sobre margas ha quedado colgada en una mesa, por encima de los valles: inversión del relieve. La que reposaba sobre el zócalo sigue en su posición original.';
      t4.textContent = txt; cv4.setAttribute('aria-label', 'Corte de la evolución de un relieve volcánico. ' + txt);
    });
    el.append(H.h('div', { class: 'card' }, H.h('h3', {}, 'Formas de excavación: la erosión de un volcán (fig. 8.33)'),
      H.h('p', { class: 'sub' }, 'Cuando el volcanismo se apaga, la erosión diferencial actúa sobre una mezcla de materiales muy duros (lavas) y muy blandos (cenizas, sedimentos). Mueve la erosión.'),
      s4, H.h('div', { class: 'viz framed', style: { marginTop: '6px' } }, cv4), T8.legend(['basalto', 'ceniza', 'marga', 'zocalo']), t4,
      H.html('<p class="small">Las intrusiones exhumadas se nombran con los términos de la geología: los <b>sills</b> forman cornisas a lo largo de las laderas; los <b>lacolitos</b>, cúpulas rodeadas de cuestas en la cobertera; los <b>diques</b>, murallas (rectos) o <i>ring-dykes</i> (circulares).</p>')));

    /* ---------- 5. mapa de volcanes por tipo de edificio ---------- */
    const VT = { E: ['Estratovolcanes', '#6b4f8f', 'tri'], S: ['Volcanes en escudo', '#b4531d', 'semi'], C: ['Calderas', '#1f6f8b', 'ring'], D: ['Domos de lava', '#3d6b8f', 'sq'], P: ['Conos piroclásticos y maares', '#a33b3b', 'tri2'], F: ['Fisuras', '#7a5c1f', 'bar'], K: ['Campos volcánicos', '#2f5d43', 'star'] };
    const on = Object.fromEntries(Object.keys(VT).map((k) => [k, true]));
    const cvM = H.h('canvas', { role: 'img', 'aria-label': 'Mapa del mundo con los volcanes del Holoceno según el tipo de edificio' });
    const sym = (ctx, x, y, k, r = 3.2) => {
      const [, c, s] = VT[k]; ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineWidth = 1.2; ctx.beginPath();
      if (s === 'tri') { ctx.moveTo(x, y - r * 1.2); ctx.lineTo(x + r, y + r * 0.8); ctx.lineTo(x - r, y + r * 0.8); ctx.closePath(); ctx.fill(); }
      else if (s === 'tri2') { ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.9, y + r * 0.7); ctx.lineTo(x - r * 0.9, y + r * 0.7); ctx.closePath(); ctx.stroke(); }
      else if (s === 'semi') { ctx.ellipse(x, y + r * 0.4, r * 1.4, r * 0.8, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); }
      else if (s === 'ring') { ctx.arc(x, y, r, 0, 7); ctx.lineWidth = 1.8; ctx.stroke(); }
      else if (s === 'sq') { ctx.rect(x - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6); ctx.fill(); }
      else if (s === 'bar') { ctx.rect(x - r * 1.4, y - r * 0.4, r * 2.8, r * 0.8); ctx.fill(); }
      else { for (let a = 0; a < 3; a++) { const q = a * Math.PI / 3; ctx.moveTo(x - Math.cos(q) * r, y - Math.sin(q) * r); ctx.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r); } ctx.lineWidth = 1.4; ctx.stroke(); }
    };
    const vmap = T7.map(cvM, { bbox: [-180, 180, -60, 75], grid: 30, rasterW: 720,
      after: (ctx, P) => { for (const v of VOLC8) if (on[v[2]]) sym(ctx, P.X(v[1]), P.Y(v[0]), v[2]); } });
    T7.hover(cvM, vmap, (lat, lon) => { let b = null, bd = 9; for (const v of VOLC8) { if (!on[v[2]]) continue; const d = Math.hypot(v[0] - lat, ((v[1] - lon + 540) % 360) - 180); if (d < bd) { bd = d; b = v; } } return b && bd < 2.5 ? `<b>${b[3]}</b> (${b[4]})<br>${VT[b[2]][0].replace(/s$/, '').replace('Volcanes en escudo', 'Volcán en escudo')}${b[5] != null ? `<br>Última erupción: ${b[5] < 0 ? H.f(-b[5]) + ' a. C.' : b[5]}` : ''}` : null; });
    const cnt = {}; for (const v of VOLC8) cnt[v[2]] = (cnt[v[2]] || 0) + 1;
    const leg = H.h('div', { class: 'legend', role: 'group', 'aria-label': 'Tipos de edificio que se muestran' });
    for (const k of Object.keys(VT)) {
      const c = document.createElement('canvas'); c.width = 18; c.height = 14; c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'width:18px;height:14px;vertical-align:middle;margin-right:4px'; sym(c.getContext('2d'), 9, 7, k, 4);
      leg.append(H.h('label', { class: 'chk' }, H.h('input', { type: 'checkbox', checked: true, onchange: (e) => { on[k] = e.target.checked; vmap.redraw(); } }), c, `${VT[k][0]} (${H.f(cnt[k] || 0)})`));
    }
    const tot = VOLC8.length;
    el.append(H.h('div', { class: 'card' }, H.h('h3', {}, 'Los volcanes del mundo según su edificio'),
      H.h('p', { class: 'sub' }, `Los ${H.f(tot)} volcanes con erupciones en el Holoceno (los últimos 11 700 años) del catálogo del Global Volcanism Program, según su edificio principal. Pasa el puntero por encima para ver el nombre.`),
      leg, H.h('div', { class: 'viz framed', style: { marginTop: '6px' } }, cvM),
      H.html(`<p class="small">Los <b>estratovolcanes</b> (${H.f(Math.round((cnt.E || 0) / tot * 100))} %) dominan y se alinean en los arcos de las zonas de subducción, sobre todo en el cinturón circumpacífico. Los <b>volcanes en escudo</b> abundan en los puntos calientes y las dorsales (Hawái, Islandia, Galápagos). Los <b>campos volcánicos</b> de pequeños conos, como la Garrotxa o el Campo de Calatrava, son propios del interior de las placas y de zonas de rift.</p>
        <p class="hint">Datos: Global Volcanism Program, <i>Volcanoes of the World</i>, Smithsonian Institution (capa de volcanes del Holoceno, descargada en diciembre de 2026).</p>`)));
    cvM.setAttribute('aria-label', `Mapa del mundo con ${H.f(tot)} volcanes del Holoceno según el tipo de edificio: ${Object.keys(VT).map((k) => `${VT[k][0].toLowerCase()}, ${H.f(cnt[k] || 0)}`).join('; ')}.`);

    el.append(T8.realCard(['teide', 'taburiente', 'tajogaite', 'rocacano', 'garrotxa', 'calatrava', 'gata', 'maunaloa', 'etna', 'shiprock'], 'Relieves volcánicos reales'));
    el.append(H.selfCheck([
      { q: 'Un magma con mucha sílice y muchos gases produce…', opts: ['Erupciones muy explosivas, como las plinianas', 'Coladas fluidas que forman volcanes en escudo', 'Fuentes de lava tranquilas, como en Hawái', 'Lavas almohadilladas bajo el mar'], a: 0, ex: ' La viscosidad impide que los gases escapen hasta que revientan.' },
      { q: '¿Qué edificio forman las erupciones de lava basáltica muy fluida?', opts: ['Un volcán en escudo de pendientes suaves', 'Un domo de lava de laderas muy fuertes', 'Un cono de cenizas de unos 30°', 'Una caldera de hundimiento sin cono'], a: 0, ex: ' Como el Mauna Loa o buena parte de El Hierro.' },
      { q: 'Una caldera se forma sobre todo…', opts: ['Por hundimiento al vaciarse la cámara magmática', 'Por la erosión de los ríos en el cráter', 'Por el choque de un meteorito', 'Por la acumulación de lava en la cima'], a: 0, ex: ' Tiene kilómetros de diámetro, mucho más que un cráter.' },
      { q: 'Un neck es…', opts: ['La lava solidificada de una chimenea, exhumada por la erosión', 'Una colada que ha quedado colgada sobre un valle antiguo', 'Una lámina de magma metida entre dos capas de sedimentos', 'Un cono secundario que se abre en la ladera del volcán'], a: 0, ex: ' Como Roque Cano (La Gomera) o Ship Rock (EE. UU.).' },
      { q: 'Una colada que hoy forma una mesa por encima de los valles indica…', opts: ['Una inversión del relieve', 'Que la lava se acumuló en una caldera', 'Que la lava era muy viscosa', 'Que el volcán sigue activo'], a: 0, ex: ' La colada corría por un valle de rocas blandas; la erosión rebajó lo blando y la colada, dura, quedó en alto.' },
    ]));
  },
});
